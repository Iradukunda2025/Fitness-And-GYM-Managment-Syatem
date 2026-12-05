<?php

namespace Tests\Feature;

use App\Models\Conversation;
use App\Models\MemberProfile;
use App\Models\Message;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MessagingTest extends TestCase
{
    use RefreshDatabase;

    public function test_member_can_start_a_private_conversation_and_send_a_message(): void
    {
        $member = $this->createUser('member');
        $trainer = $this->createUser('trainer');

        $conversation = $this->actingAs($member, 'sanctum')
            ->postJson('/api/conversations', ['trainer_id' => $trainer->id])
            ->assertCreated()
            ->json();

        $this->postJson("/api/conversations/{$conversation['id']}/messages", [
            'message' => 'Can you review my workout plan?',
        ])->assertCreated()
            ->assertJsonPath('data.message', 'Can you review my workout plan?');

        $this->assertDatabaseHas('conversations', [
            'id' => $conversation['id'],
            'member_id' => $member->id,
            'trainer_id' => $trainer->id,
        ]);
        $this->assertDatabaseHas('messages', [
            'conversation_id' => $conversation['id'],
            'sender_id' => $member->id,
            'receiver_id' => $trainer->id,
            'message' => 'Can you review my workout plan?',
        ]);
        $this->assertDatabaseHas('notifications', [
            'user_id' => $trainer->id,
            'type' => 'message',
            'link_url' => "/messages?conversation_id={$conversation['id']}",
        ]);
    }

    public function test_trainer_can_start_a_conversation_with_an_assigned_member(): void
    {
        $trainer = $this->createUser('trainer');
        $member = $this->createUser('member');
        $this->assignMemberToTrainer($member, $trainer);

        $response = $this->actingAs($trainer, 'sanctum')
            ->postJson('/api/conversations', ['member_id' => $member->id]);

        $response->assertCreated()
            ->assertJsonPath('member_id', $member->id)
            ->assertJsonPath('trainer_id', $trainer->id);

        $this->assertDatabaseHas('conversations', [
            'member_id' => $member->id,
            'trainer_id' => $trainer->id,
        ]);
    }

    public function test_trainer_cannot_start_a_conversation_with_an_unassigned_member(): void
    {
        $trainer = $this->createUser('trainer');
        $member = $this->createUser('member');

        $this->actingAs($trainer, 'sanctum')
            ->postJson('/api/conversations', ['member_id' => $member->id])
            ->assertForbidden()
            ->assertJsonPath('message', 'You can only message members assigned to you.');

        $this->assertDatabaseCount('conversations', 0);
    }

    public function test_trainer_group_message_creates_separate_private_conversations(): void
    {
        $trainer = $this->createUser('trainer');
        $members = collect([
            $this->createUser('member'),
            $this->createUser('member'),
        ]);

        foreach ($members as $member) {
            $this->assignMemberToTrainer($member, $trainer);
        }

        $response = $this->actingAs($trainer, 'sanctum')
            ->postJson('/api/conversations/group-messages', [
                'member_ids' => $members->pluck('id')->all(),
                'message' => 'The evening class starts at 6 PM.',
            ]);

        $response->assertCreated()
            ->assertJsonPath('message', 'Private messages sent to the selected members.');

        $this->assertDatabaseCount('conversations', 2);
        $this->assertDatabaseCount('messages', 2);
        $this->assertDatabaseCount('notifications', 2);

        foreach ($members as $member) {
            $conversation = Conversation::where('member_id', $member->id)
                ->where('trainer_id', $trainer->id)
                ->firstOrFail();

            $this->assertDatabaseHas('messages', [
                'conversation_id' => $conversation->id,
                'sender_id' => $trainer->id,
                'receiver_id' => $member->id,
                'message' => 'The evening class starts at 6 PM.',
            ]);
            $this->assertDatabaseHas('notifications', [
                'user_id' => $member->id,
                'type' => 'message',
                'link_url' => "/messages?conversation_id={$conversation->id}",
            ]);
        }
    }

    public function test_trainer_cannot_send_a_group_message_to_an_unassigned_member(): void
    {
        $trainer = $this->createUser('trainer');
        $assignedMember = $this->createUser('member');
        $unassignedMember = $this->createUser('member');
        $this->assignMemberToTrainer($assignedMember, $trainer);

        $this->actingAs($trainer, 'sanctum')
            ->postJson('/api/conversations/group-messages', [
                'member_ids' => [$assignedMember->id, $unassignedMember->id],
                'message' => 'Private update',
            ])
            ->assertForbidden();

        $this->assertDatabaseCount('conversations', 0);
        $this->assertDatabaseCount('messages', 0);
        $this->assertDatabaseCount('notifications', 0);
    }

    public function test_member_cannot_send_a_group_message(): void
    {
        $member = $this->createUser('member');

        $this->actingAs($member, 'sanctum')
            ->postJson('/api/conversations/group-messages', [
                'member_ids' => [$member->id],
                'message' => 'This should not be sent.',
            ])
            ->assertForbidden();

        $this->assertDatabaseCount('conversations', 0);
        $this->assertDatabaseCount('messages', 0);
    }

    public function test_opening_a_conversation_marks_its_messages_and_notifications_as_read(): void
    {
        $trainer = $this->createUser('trainer');
        $member = $this->createUser('member');
        $this->assignMemberToTrainer($member, $trainer);

        $conversation = $this->actingAs($trainer, 'sanctum')
            ->postJson('/api/conversations', ['member_id' => $member->id])
            ->assertCreated()
            ->json();

        $this->postJson("/api/conversations/{$conversation['id']}/messages", [
            'message' => 'Your updated plan is ready.',
        ])->assertCreated();

        $message = Message::where('conversation_id', $conversation['id'])->firstOrFail();
        $notification = Notification::where('user_id', $member->id)->firstOrFail();

        $this->actingAs($member, 'sanctum')
            ->getJson('/api/conversations')
            ->assertOk()
            ->assertJsonPath('0.unread_count', 1);

        $this->actingAs($member, 'sanctum')
            ->getJson("/api/conversations/{$conversation['id']}/messages")
            ->assertOk();

        $this->assertDatabaseHas('messages', [
            'id' => $message->id,
            'is_read' => true,
        ]);
        $this->assertDatabaseHas('notifications', [
            'id' => $notification->id,
            'is_read' => true,
        ]);
    }

    public function test_user_cannot_read_or_send_messages_in_another_users_conversation(): void
    {
        $trainer = $this->createUser('trainer');
        $member = $this->createUser('member');
        $otherMember = $this->createUser('member');
        $this->assignMemberToTrainer($member, $trainer);

        $conversation = Conversation::create([
            'member_id' => $member->id,
            'trainer_id' => $trainer->id,
        ]);

        $this->actingAs($otherMember, 'sanctum')
            ->getJson("/api/conversations/{$conversation->id}/messages")
            ->assertForbidden();

        $this->postJson("/api/conversations/{$conversation->id}/messages", [
            'message' => 'This message must not be stored.',
        ])->assertForbidden();

        $this->assertDatabaseCount('messages', 0);
    }

    public function test_admin_approval_notifies_a_pending_trainer(): void
    {
        $admin = $this->createUser('admin');
        $trainer = $this->createUser('trainer', 'pending');

        $this->actingAs($admin, 'sanctum')
            ->patchJson("/api/admin/users/{$trainer->id}/status", ['status' => 'active'])
            ->assertOk();

        $this->assertDatabaseHas('notifications', [
            'user_id' => $trainer->id,
            'title' => 'Trainer account approved',
            'message' => 'Your trainer application was approved. You can now sign in.',
            'link_url' => '/profile',
        ]);
    }

    public function test_trainer_assignment_notifies_the_member_and_both_trainers(): void
    {
        $admin = $this->createUser('admin');
        $member = $this->createUser('member');
        $previousTrainer = $this->createUser('trainer');
        $newTrainer = $this->createUser('trainer');
        $this->assignMemberToTrainer($member, $previousTrainer);

        $this->actingAs($admin, 'sanctum')
            ->postJson("/api/admin/members/{$member->id}/assign-trainer", [
                'trainer_id' => $newTrainer->id,
            ])
            ->assertOk();

        $this->assertDatabaseHas('member_profiles', [
            'user_id' => $member->id,
            'assigned_trainer_id' => $newTrainer->id,
        ]);
        $this->assertDatabaseHas('notifications', [
            'user_id' => $member->id,
            'title' => 'Trainer assignment updated',
        ]);
        $this->assertDatabaseHas('notifications', [
            'user_id' => $previousTrainer->id,
            'title' => 'Member assignment updated',
        ]);
        $this->assertDatabaseHas('notifications', [
            'user_id' => $newTrainer->id,
            'title' => 'New member assigned',
        ]);
    }

    public function test_partial_user_update_preserves_the_trainer_assignment(): void
    {
        $admin = $this->createUser('admin');
        $member = $this->createUser('member');
        $trainer = $this->createUser('trainer');
        $this->assignMemberToTrainer($member, $trainer);

        $this->actingAs($admin, 'sanctum')
            ->putJson("/api/admin/users/{$member->id}", ['name' => 'Updated Member'])
            ->assertOk();

        $this->assertDatabaseHas('member_profiles', [
            'user_id' => $member->id,
            'assigned_trainer_id' => $trainer->id,
        ]);
    }

    public function test_admin_user_edit_notifies_users_when_trainer_assignment_changes(): void
    {
        $admin = $this->createUser('admin');
        $member = $this->createUser('member');
        $previousTrainer = $this->createUser('trainer');
        $newTrainer = $this->createUser('trainer');
        $this->assignMemberToTrainer($member, $previousTrainer);

        $this->actingAs($admin, 'sanctum')
            ->putJson("/api/admin/users/{$member->id}", [
                'assigned_trainer_id' => $newTrainer->id,
            ])
            ->assertOk();

        $this->assertDatabaseHas('member_profiles', [
            'user_id' => $member->id,
            'assigned_trainer_id' => $newTrainer->id,
        ]);
        $this->assertDatabaseHas('notifications', [
            'user_id' => $member->id,
            'title' => 'Trainer assignment updated',
        ]);
        $this->assertDatabaseHas('notifications', [
            'user_id' => $previousTrainer->id,
            'title' => 'Member assignment updated',
        ]);
        $this->assertDatabaseHas('notifications', [
            'user_id' => $newTrainer->id,
            'title' => 'New member assigned',
        ]);
    }

    public function test_unauthenticated_user_cannot_access_conversations(): void
    {
        $this->getJson('/api/conversations')->assertUnauthorized();
    }

    private function createUser(string $role, string $status = 'active'): User
    {
        return User::factory()->create([
            'role' => $role,
            'status' => $status,
        ]);
    }

    private function assignMemberToTrainer(User $member, User $trainer): void
    {
        MemberProfile::create([
            'user_id' => $member->id,
            'assigned_trainer_id' => $trainer->id,
        ]);
    }
}
