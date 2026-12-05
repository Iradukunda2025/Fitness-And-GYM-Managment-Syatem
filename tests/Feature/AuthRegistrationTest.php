<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthRegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_web_entry_points_serve_html_instead_of_posting_forms_directly_to_the_api(): void
    {
        $this->get('/')->assertOk();
        $this->get('/login')->assertOk()->assertDontSee('action="/api/login"', false);
        $this->get('/register')->assertOk()->assertDontSee('action="/api/register"', false);
        $this->get('/member/dashboard')->assertOk();
    }

    public function test_member_registration_creates_an_active_member_without_signing_them_in(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Member Example',
            'email' => 'member@example.com',
            'phone' => '+250788123456',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
            'role' => 'member',
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('user.role', 'member')
            ->assertJsonPath('user.status', 'active')
            ->assertJsonPath('message', 'Registration successful. Please sign in to continue.')
            ->assertJsonMissingPath('access_token');

        $this->assertDatabaseHas('member_profiles', [
            'user_id' => $response->json('user.id'),
        ]);
    }

    public function test_trainer_registration_requires_approval_before_login(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Trainer Example',
            'email' => 'trainer@example.com',
            'phone' => '+250788123457',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
            'role' => 'trainer',
            'specialties' => 'Strength training',
        ]);

        $response
            ->assertStatus(202)
            ->assertJsonPath('message', 'Registration successful. Your trainer application is pending administrator approval. You can sign in once approved.')
            ->assertJsonPath('user.role', 'trainer')
            ->assertJsonPath('user.status', 'pending')
            ->assertJsonMissingPath('access_token');

        $this->assertDatabaseHas('trainer_profiles', [
            'user_id' => $response->json('user.id'),
            'specialties' => 'Strength training',
        ]);

        $this->postJson('/api/login', [
            'email' => 'trainer@example.com',
            'password' => 'secret123',
            ...$this->loginChallenge(),
        ])->assertForbidden();
    }

    public function test_public_registration_cannot_create_an_administrator(): void
    {
        $this->postJson('/api/register', [
            'name' => 'Admin Example',
            'email' => 'admin@example.com',
            'phone' => '+250788123458',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
            'role' => 'admin',
        ])->assertUnprocessable();

        $this->assertDatabaseMissing('users', ['email' => 'admin@example.com']);
    }

    public function test_registration_requires_an_explicit_member_or_trainer_role(): void
    {
        $this->postJson('/api/register', [
            'name' => 'Role Missing',
            'email' => 'role-missing@example.com',
            'phone' => '+250788123459',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
        ])->assertUnprocessable()->assertJsonValidationErrors('role');

        $this->assertDatabaseMissing('users', ['email' => 'role-missing@example.com']);
    }

    public function test_login_requires_a_correct_human_verification_challenge(): void
    {
        $this->postJson('/api/register', [
            'name' => 'Verification Member',
            'email' => 'verification@example.com',
            'phone' => '+250788123460',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
            'role' => 'member',
        ])->assertCreated();

        $credentials = [
            'email' => 'verification@example.com',
            'password' => 'secret123',
        ];

        $this->postJson('/api/login', $credentials)
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['captcha_challenge_id', 'captcha_answer']);

        $challenge = $this->loginChallenge();

        $this->postJson('/api/login', [
            ...$credentials,
            'captcha_challenge_id' => $challenge['captcha_challenge_id'],
            'captcha_answer' => '0',
        ])->assertUnprocessable()->assertJsonValidationErrors('captcha_answer');

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_successful_login_consumes_the_human_verification_challenge(): void
    {
        $this->postJson('/api/register', [
            'name' => 'Login Member',
            'email' => 'login@example.com',
            'phone' => '+250788123461',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
            'role' => 'member',
        ])->assertCreated();

        $credentials = [
            'email' => 'login@example.com',
            'password' => 'secret123',
        ];
        $challenge = $this->loginChallenge();
        $loginPayload = [...$credentials, ...$challenge];

        $this->postJson('/api/login', $loginPayload)
            ->assertOk()
            ->assertJsonStructure(['access_token', 'user']);

        $this->postJson('/api/login', $loginPayload)
            ->assertUnprocessable()
            ->assertJsonValidationErrors('captcha_answer');

        $this->assertDatabaseCount('personal_access_tokens', 1);
    }

    /**
     * @return array{captcha_challenge_id: string, captcha_answer: string}
     */
    private function loginChallenge(): array
    {
        $challenge = $this->getJson('/api/login-challenge')
            ->assertOk()
            ->json();

        if (preg_match('/What is (\d+) \+ (\d+)\?/', $challenge['question'], $numbers) !== 1) {
            $this->fail('The login challenge did not include a solvable addition question.');
        }

        return [
            'captcha_challenge_id' => $challenge['challenge_id'],
            'captcha_answer' => (string) ((int) $numbers[1] + (int) $numbers[2]),
        ];
    }
}
