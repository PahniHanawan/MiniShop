<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Symfony\Component\Process\Process;
use Tests\TestCase;

class CheckoutAndConcurrencyTest extends TestCase
{
    use RefreshDatabase;

    public function test_checkout_recalculates_total_decrements_stock_and_snapshots_items(): void
    {
        $customer = User::factory()->create(['role' => 'customer', 'name' => 'Rina']);
        $cat = Category::create(['name' => 'Elektronik', 'slug' => 'elektronik']);
        $product = Product::create([
            'category_id' => $cat->id,
            'name' => 'Mouse Silent',
            'short_description' => 'Wireless mouse',
            'price' => 250000,
            'stock' => 5,
            'image_path' => 'products/mouse.png',
        ]);

        $response = $this->actingAs($customer, 'sanctum')
            ->postJson('/api/orders', [
                'recipient_name' => 'Rina Wijaya',
                'phone' => '08123456789',
                'shipping_address' => 'Jl. Merdeka No. 1',
                'items' => [
                    ['product_id' => $product->id, 'quantity' => 2],
                ],
            ]);

        $response->assertCreated()
            ->assertJsonPath('data.total_amount', 500000)
            ->assertJsonPath('data.status', 'placed')
            ->assertJsonPath('data.items.0.unit_price_snapshot', 250000);

        $this->assertSame(3, $product->fresh()->stock);
    }

    public function test_checkout_rolls_back_all_items_when_one_item_has_insufficient_stock(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);
        $cat = Category::create(['name' => 'Elektronik', 'slug' => 'elektronik']);

        $okProduct = Product::create([
            'category_id' => $cat->id,
            'name' => 'Item Aman',
            'short_description' => 'Ready',
            'price' => 100000,
            'stock' => 10,
            'image_path' => 'products/a.png',
        ]);

        $lowProduct = Product::create([
            'category_id' => $cat->id,
            'name' => 'Item Terbatas',
            'short_description' => 'Low',
            'price' => 200000,
            'stock' => 1,
            'image_path' => 'products/b.png',
        ]);

        $this->actingAs($customer, 'sanctum')
            ->postJson('/api/orders', [
                'recipient_name' => 'Rina',
                'phone' => '08123456789',
                'shipping_address' => 'Jakarta',
                'items' => [
                    ['product_id' => $okProduct->id, 'quantity' => 3],
                    ['product_id' => $lowProduct->id, 'quantity' => 2],
                ],
            ])
            ->assertUnprocessable()
            ->assertJsonPath('conflicts.0.product_id', $lowProduct->id)
            ->assertJsonPath('conflicts.0.available_stock', 1);

        // Ensure first item stock was NOT decremented
        $this->assertSame(10, $okProduct->fresh()->stock);
        $this->assertSame(1, $lowProduct->fresh()->stock);
        $this->assertDatabaseCount('orders', 0);
    }

    public function test_checkout_rejects_soft_deleted_product(): void
    {
        $customer = User::factory()->create(['role' => 'customer']);
        $cat = Category::create(['name' => 'Elektronik', 'slug' => 'elektronik']);
        $product = Product::create([
            'category_id' => $cat->id,
            'name' => 'Deleted Item',
            'short_description' => 'Gone',
            'price' => 50000,
            'stock' => 5,
            'image_path' => 'products/deleted.png',
        ]);
        $product->delete();

        $this->actingAs($customer, 'sanctum')
            ->postJson('/api/orders', [
                'recipient_name' => 'Rina',
                'phone' => '08123456789',
                'shipping_address' => 'Jakarta',
                'items' => [
                    ['product_id' => $product->id, 'quantity' => 1],
                ],
            ])
            ->assertUnprocessable()
            ->assertJsonPath('conflicts.0.reason', 'unavailable');
    }

    public function test_concurrent_checkouts_on_last_stock_allow_only_one_winner(): void
    {
        // Commit isolated test records so separate OS processes can race against PostgreSQL.
        $this->beforeApplicationDestroyed(function () {
            \Illuminate\Support\Facades\DB::table('order_items')->delete();
            \Illuminate\Support\Facades\DB::table('orders')->delete();
            \Illuminate\Support\Facades\DB::table('products')->delete();
            \Illuminate\Support\Facades\DB::table('categories')->delete();
            \Illuminate\Support\Facades\DB::table('personal_access_tokens')->delete();
            \Illuminate\Support\Facades\DB::table('users')->delete();
        });

        // Roll back RefreshDatabase's outer transaction so child processes see committed rows.
        \Illuminate\Support\Facades\DB::rollBack();

        $customer1 = User::factory()->create(['role' => 'customer', 'email' => 'c1@test.local']);
        $customer2 = User::factory()->create(['role' => 'customer', 'email' => 'c2@test.local']);
        $cat = Category::create(['name' => 'Race Cat', 'slug' => 'race-cat']);
        $product = Product::create([
            'category_id' => $cat->id,
            'name' => 'Last Unit Item',
            'short_description' => 'Only 1 unit',
            'price' => 300000,
            'stock' => 1,
            'image_path' => 'products/race.png',
        ]);

        $token1 = $customer1->createToken('p1')->plainTextToken;
        $token2 = $customer2->createToken('p2')->plainTextToken;

        $script = <<<'PHP'
require getcwd() . '/vendor/autoload.php';
$app = require getcwd() . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);
$payload = json_encode([
    'recipient_name' => 'Buyer',
    'phone' => '0812000000',
    'shipping_address' => 'Jakarta',
    'items' => [['product_id' => (int) $argv[2], 'quantity' => 1]],
]);
$request = Illuminate\Http\Request::create(
    '/api/orders',
    'POST',
    [],
    [],
    [],
    [
        'HTTP_AUTHORIZATION' => 'Bearer ' . $argv[1],
        'HTTP_ACCEPT' => 'application/json',
        'CONTENT_TYPE' => 'application/json',
    ],
    $payload
);
$response = $kernel->handle($request);
echo $response->getStatusCode();
$kernel->terminate($request, $response);
PHP;

        $base = base_path();
        $env = array_merge($_ENV, [
            'APP_ENV' => 'testing',
            'DB_CONNECTION' => 'pgsql',
            'DB_HOST' => '127.0.0.1',
            'DB_PORT' => '5432',
            'DB_DATABASE' => 'minishop_test',
            'DB_USERNAME' => 'postgres',
            'DB_PASSWORD' => '',
        ]);
        $p1 = new Process([PHP_BINARY, '-r', $script, $token1, (string) $product->id], $base, $env);
        $p2 = new Process([PHP_BINARY, '-r', $script, $token2, (string) $product->id], $base, $env);

        $p1->start();
        $p2->start();
        $p1->wait();
        $p2->wait();

        $statuses = [(int) trim($p1->getOutput()), (int) trim($p2->getOutput())];
        sort($statuses);

        $this->assertSame(
            [201, 422],
            $statuses,
            'Expected one 201 winner and one 422 stock conflict. Err1: '.$p1->getErrorOutput().' Err2: '.$p2->getErrorOutput()
        );
        $this->assertSame(0, $product->fresh()->stock);
        $this->assertDatabaseCount('orders', 1);

        // Re-open transaction for RefreshDatabase tearDown symmetry.
        \Illuminate\Support\Facades\DB::beginTransaction();
    }
}
