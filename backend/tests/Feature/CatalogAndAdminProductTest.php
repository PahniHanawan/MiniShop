<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CatalogAndAdminProductTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_catalog_supports_search_and_category_filter(): void
    {
        $elec = Category::create(['name' => 'Elektronik', 'slug' => 'elektronik']);
        $home = Category::create(['name' => 'Rumah', 'slug' => 'rumah']);

        Product::create([
            'category_id' => $elec->id,
            'name' => 'Keyboard Mekanikal',
            'short_description' => 'Tactile switches',
            'price' => 500000,
            'stock' => 10,
            'image_path' => 'products/kb.png',
        ]);

        Product::create([
            'category_id' => $home->id,
            'name' => 'Tumbler Keramik',
            'short_description' => '350ml ceramic lined',
            'price' => 200000,
            'stock' => 5,
            'image_path' => 'products/tumbler.png',
        ]);

        $this->getJson('/api/products?search=keyboard')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Keyboard Mekanikal');

        $this->getJson('/api/products?category_id='.$home->id)
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Tumbler Keramik');
    }

    public function test_admin_can_crud_product_with_image_upload_and_soft_delete(): void
    {
        Storage::fake('public');
        config(['filesystems.default' => 'public']);

        $admin = User::factory()->create(['role' => 'admin']);
        $customer = User::factory()->create(['role' => 'customer']);
        $category = Category::create(['name' => 'Aksesoris', 'slug' => 'aksesoris']);

        $image = UploadedFile::fake()->image('deskmat.png', 600, 400);

        $createRes = $this->actingAs($admin, 'sanctum')
            ->post('/api/admin/products', [
                'name' => 'Desk Mat Wool',
                'category_id' => $category->id,
                'short_description' => 'Alas meja kerja felt',
                'price' => 150000,
                'stock' => 8,
                'image' => $image,
            ]);

        $createRes->assertCreated()
            ->assertJsonPath('data.name', 'Desk Mat Wool');

        $productId = $createRes->json('data.id');
        $firstImagePath = $createRes->json('data.image_path');
        Storage::disk('public')->assertExists($firstImagePath);

        // Update with a new image and verify old image is deleted after success
        $newImage = UploadedFile::fake()->image('deskmat-v2.png', 600, 400);
        $updateRes = $this->actingAs($admin, 'sanctum')
            ->post('/api/admin/products/'.$productId, [
                '_method' => 'PUT',
                'name' => 'Desk Mat Wool Pro',
                'category_id' => $category->id,
                'short_description' => 'Updated description',
                'price' => 175000,
                'stock' => 12,
                'image' => $newImage,
            ]);

        $updateRes->assertOk()
            ->assertJsonPath('data.name', 'Desk Mat Wool Pro');

        $secondImagePath = $updateRes->json('data.image_path');
        Storage::disk('public')->assertMissing($firstImagePath);
        Storage::disk('public')->assertExists($secondImagePath);

        // Create an order referencing this product before soft deleting it
        $order = Order::create([
            'order_number' => 'ORD-TEST-001',
            'user_id' => $customer->id,
            'recipient_name' => 'Rina',
            'phone' => '08123456789',
            'shipping_address' => 'Jakarta',
            'status' => 'placed',
            'total_amount' => 175000,
        ]);
        OrderItem::create([
            'order_id' => $order->id,
            'product_id' => $productId,
            'product_name_snapshot' => 'Desk Mat Wool Pro',
            'unit_price_snapshot' => 175000,
            'quantity' => 1,
            'subtotal' => 175000,
        ]);

        // Soft delete product
        $this->actingAs($admin, 'sanctum')
            ->deleteJson('/api/admin/products/'.$productId)
            ->assertOk();

        // Excluded from public catalog & detail returns 404
        $this->getJson('/api/products')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson('/api/products/'.$productId)->assertNotFound();

        // Admin order detail still intact with snapshot
        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/admin/orders/'.$order->id)
            ->assertOk()
            ->assertJsonPath('data.items.0.product_name_snapshot', 'Desk Mat Wool Pro')
            ->assertJsonPath('data.items.0.unit_price_snapshot', 175000);
    }

    public function test_admin_rejects_invalid_image_mime_type(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $category = Category::create(['name' => 'Elektronik', 'slug' => 'elektronik']);

        $badFile = UploadedFile::fake()->create('script.pdf', 100, 'application/pdf');

        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/admin/products', [
                'name' => 'Invalid Product',
                'category_id' => $category->id,
                'short_description' => 'Should fail',
                'price' => 10000,
                'stock' => 5,
                'image' => $badFile,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['image']);
    }
}
