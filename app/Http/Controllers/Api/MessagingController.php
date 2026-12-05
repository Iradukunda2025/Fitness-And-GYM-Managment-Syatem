<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Conversation;
use App\Models\Message;
use App\Models\Notification;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class MessagingController extends Controller
{
    public function conversations(Request $request): JsonResponse
    {
        $user = $request->user();
        if ($user->status !== 'active') {
            return response()->json(['message' => 'Your account is not active.'], 403);
        }

        $conversations = Conversation::query()
            ->where(function ($query) use ($user) {
                $query->where('member_id', $user->id)
                    ->orWhere('trainer_id', $user->id);
            })
            ->with([
                'member:id,name,role,profile_picture',
                'trainer:id,name,role,profile_picture',
                'latestMessage',
            ])
            ->withCount([
                'messages as unread_count' => fn ($query) => $query
                    ->where('receiver_id', $user->id)
                    ->where('is_read', false),
            ])
            ->orderBy('last_message_at', 'desc')
            ->get();

        return response()->json($conversations);
    }

    public function startConversation(Request $request): JsonResponse
    {
        $user = $request->user();
        if ($user->status !== 'active' || (! $user->isMember() && ! $user->isTrainer())) {
            return response()->json(['message' => 'Only active members and trainers can start conversations.'], 403);
        }

        if ($user->isMember()) {
            $validated = $request->validate([
                'trainer_id' => 'required|integer|exists:users,id',
            ]);

            $trainer = User::whereKey($validated['trainer_id'])
                ->where('role', 'trainer')
                ->where('status', 'active')
                ->firstOrFail();
            $member = $user;
        } else {
            $validated = $request->validate([
                'member_id' => 'required|integer|exists:users,id',
            ]);

            $member = User::whereKey($validated['member_id'])
                ->where('role', 'member')
                ->where('status', 'active')
                ->firstOrFail();

            if (! $user->assignedMembers()->whereKey($member->id)->exists()) {
                return response()->json(['message' => 'You can only message members assigned to you.'], 403);
            }

            $trainer = $user;
        }

        $conversation = Conversation::firstOrCreate(
            ['member_id' => $member->id, 'trainer_id' => $trainer->id],
            ['last_message_at' => Carbon::now()]
        );

        return response()->json(
            $conversation->load($this->participantRelations()),
            $conversation->wasRecentlyCreated ? 201 : 200
        );
    }

    public function messages(Request $request, int $conversationId): JsonResponse
    {
        $user = $request->user();
        $conversation = Conversation::findOrFail($conversationId);

        if ($user->status !== 'active' || (
            $user->id !== $conversation->member_id
            && $user->id !== $conversation->trainer_id
            && ! $user->isAdmin()
        )) {
            return response()->json(['message' => 'Unauthorized conversation.'], 403);
        }

        Message::where('conversation_id', $conversationId)
            ->where('receiver_id', $user->id)
            ->where('is_read', false)
            ->update([
                'is_read' => true,
                'read_at' => Carbon::now(),
            ]);

        Notification::where('user_id', $user->id)
            ->where('type', 'message')
            ->where('link_url', $this->conversationUrl($conversation->id))
            ->where('is_read', false)
            ->update([
                'is_read' => true,
                'read_at' => Carbon::now(),
            ]);

        $messages = Message::where('conversation_id', $conversationId)
            ->with(['sender:id,name,role,profile_picture'])
            ->orderBy('created_at', 'asc')
            ->get();

        return response()->json([
            'conversation' => $conversation->load($this->participantRelations()),
            'messages' => $messages,
        ]);
    }

    public function sendMessage(Request $request, int $conversationId): JsonResponse
    {
        $validated = $request->validate([
            'message' => 'required|string|max:3000',
        ]);

        $user = $request->user();
        $conversation = Conversation::findOrFail($conversationId);

        if ($user->status !== 'active' || (
            $user->id !== $conversation->member_id
            && $user->id !== $conversation->trainer_id
            && ! $user->isAdmin()
        )) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $receiverId = ($user->id === $conversation->member_id) ? $conversation->trainer_id : $conversation->member_id;
        $receiver = User::findOrFail($receiverId);

        $message = DB::transaction(
            fn () => $this->deliverMessage($user, $receiver, $conversation, $validated['message'])
        );

        return response()->json([
            'message' => 'Message sent.',
            'data' => $message->load('sender:id,name,role,profile_picture'),
        ], 201);
    }

    public function sendGroupMessage(Request $request): JsonResponse
    {
        $user = $request->user();
        if ($user->status !== 'active' || ! $user->isTrainer()) {
            return response()->json(['message' => 'Only active trainers can send messages to groups.'], 403);
        }

        $validated = $request->validate([
            'member_ids' => ['required', 'array', 'min:1'],
            'member_ids.*' => ['required', 'integer', 'distinct', 'exists:users,id'],
            'message' => ['required', 'string', 'max:3000'],
        ]);

        $members = User::whereIn('id', $validated['member_ids'])
            ->where('role', 'member')
            ->where('status', 'active')
            ->whereHas('memberProfile', fn ($query) => $query->where('assigned_trainer_id', $user->id))
            ->orderBy('name')
            ->get(['id', 'name']);

        if ($members->count() !== count($validated['member_ids'])) {
            return response()->json([
                'message' => 'You can only message active members assigned to you.',
            ], 403);
        }

        $conversations = DB::transaction(function () use ($members, $user, $validated) {
            $conversations = [];

            foreach ($members as $member) {
                $conversation = Conversation::firstOrCreate(
                    ['member_id' => $member->id, 'trainer_id' => $user->id],
                    ['last_message_at' => Carbon::now()]
                );

                $this->deliverMessage($user, $member, $conversation, $validated['message']);
                $conversations[] = $conversation->fresh()->load($this->participantRelations());
            }

            return $conversations;
        });

        return response()->json([
            'message' => 'Private messages sent to the selected members.',
            'conversations' => $conversations,
        ], 201);
    }

    /**
     * @return array<string, string>
     */
    private function participantRelations(): array
    {
        return [
            'member:id,name,role,profile_picture',
            'trainer:id,name,role,profile_picture',
            'latestMessage',
        ];
    }

    private function deliverMessage(User $sender, User $receiver, Conversation $conversation, string $body): Message
    {
        $message = Message::create([
            'conversation_id' => $conversation->id,
            'sender_id' => $sender->id,
            'receiver_id' => $receiver->id,
            'message' => $body,
            'is_read' => false,
        ]);

        $conversation->update(['last_message_at' => Carbon::now()]);

        Notification::create([
            'user_id' => $receiver->id,
            'title' => "New message from {$sender->name}",
            'message' => Str::limit($body, 100),
            'type' => 'message',
            'link_url' => $this->conversationUrl($conversation->id),
        ]);

        return $message;
    }

    private function conversationUrl(int $conversationId): string
    {
        return "/messages?conversation_id={$conversationId}";
    }
}
