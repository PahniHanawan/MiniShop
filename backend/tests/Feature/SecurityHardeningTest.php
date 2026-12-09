<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\RateLimiter;
use Tests\TestCase;

class SecurityHardeningTest extends TestCase
{
    use RefreshDatabase;

    public function test_api_responses_include_security_headers(): void
    {
        $response = $this->getJson('/api/health');

        $response->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    }

    public function test_login_is_rate_limited_after_five_attempts(): void
    {
        $email = 'ratelimit@example.com';
        RateLimiter::clear(strtolower($email).'|127.0.0.1');

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/auth/login', [
                'email' => $email,
                'password' => 'wrong-password',
            ])->assertUnprocessable();
        }

        $this->postJson('/api/auth/login', [
            'email' => $email,
            'password' => 'wrong-password',
        ])->assertTooManyRequests();
    }

    public function test_email_is_normalized_to_lowercase_and_tokens_have_expiration(): void
    {
        $register = $this->postJson('/api/auth/register', [
            'name' => 'Case Test',
            'email' => '  Rina.Case@Example.COM ',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $register->assertCreated()
            ->assertJsonPath('user.email', 'rina.case@example.com');

        $this->postJson('/api/auth/login', [
            'email' => 'RINA.CASE@EXAMPLE.COM',
            'password' => 'password123',
        ])->assertOk();

        $user = User::where('email', 'rina.case@example.com')->firstOrFail();
        $token = $user->tokens()->latest('id')->firstOrFail();
        $this->assertNotNull($token->expires_at);
    }

    public function test_product_search_escapes_sql_wildcards(): void
    {
        $cat = Category::create(['name' => 'Elektronik', 'slug' => 'elektronik']);
        Product::create([
            'category_id' => $cat->id,
            'name' => 'Keyboard Mekanikal',
            'short_description' => 'Keyboard',
            'price' => 500000,
            'stock' => 5,
            'image_path' => 'products/kb.png',
        ]);

        $this->getJson('/api/products?search=%')
            ->assertOk()
            ->assertJsonCount(0, 'data');
    }

    public function test_checkout_rejects_invalid_phone_format(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);
        $cat = Category::create(['name' => 'Elektronik', 'slug' => 'elektronik']);
        $product = Product::create([
            'category_id' => $cat->id,
            'name' => 'Mouse',
            'short_description' => 'Mouse',
            'price' => 100000,
            'stock' => 5,
            'image_path' => 'products/m.png',
        ]);

        $this->actingAs($customer, 'sanctum')
            ->postJson('/api/orders', [
                'recipient_name' => 'Rina',
                'phone' => 'invalid-phone!!',
                'shipping_address' => 'Jakarta',
                'items' => [['product_id' => $product->id, 'quantity' => 1]],
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['phone']);
    }
}
