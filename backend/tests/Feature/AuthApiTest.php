<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_register_and_fetch_profile(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'name' => 'Rina Test',
            'email' => 'rina.test@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertCreated()
            ->assertJsonStructure(['token', 'user' => ['id', 'name', 'email', 'role']])
            ->assertJsonPath('user.role', 'customer');

        $token = $response->json('token');

        $this->withToken($token)
            ->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('user.email', 'rina.test@example.com');
    }

    public function test_login_and_logout_flow(): void
    {
        User::factory()->create([
            'email' => 'buyer@example.com',
            'password' => 'secret123',
            'role' => 'customer',
        ]);

        $login = $this->postJson('/api/auth/login', [
            'email' => 'buyer@example.com',
            'password' => 'secret123',
        ]);

        $login->assertOk()->assertJsonStructure(['token', 'user']);
        $token = $login->json('token');

        $this->withToken($token)
            ->postJson('/api/auth/logout')
            ->assertOk();
    }

    public function test_customer_cannot_access_admin_endpoints(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);

        $this->actingAs($customer, 'sanctum')
            ->getJson('/api/admin/products')
            ->assertForbidden();

        $this->actingAs($customer, 'sanctum')
            ->getJson('/api/admin/orders')
            ->assertForbidden();
    }

    public function test_guest_cannot_access_protected_endpoints(): void
    {
        $this->postJson('/api/orders', [])->assertUnauthorized();
        $this->getJson('/api/admin/products')->assertUnauthorized();
    }
}
