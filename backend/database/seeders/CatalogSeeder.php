<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class CatalogSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->isProduction() && ! env('ALLOW_PRODUCTION_SEED', false)) {
            $this->command?->warn('CatalogSeeder skipped in production. Set ALLOW_PRODUCTION_SEED=true and SEED_ADMIN_PASSWORD if intended.');

            return;
        }

        $adminPassword = (string) env('SEED_ADMIN_PASSWORD', 'password');
        $customerPassword = (string) env('SEED_CUSTOMER_PASSWORD', 'password');

        $admin = User::updateOrCreate(
            ['email' => 'admin@minishop.test'],
            [
                'name' => 'Budi Santoso',
                'password' => $adminPassword,
                'role' => User::ROLE_ADMIN,
            ]
        );

        $customer = User::updateOrCreate(
            ['email' => 'rina@minishop.test'],
            [
                'name' => 'Rina Wijaya',
                'password' => $customerPassword,
                'role' => User::ROLE_CUSTOMER,
            ]
        );

        $categoriesData = [
            ['name' => 'Elektronik', 'slug' => 'elektronik'],
            ['name' => 'Fashion & Tas', 'slug' => 'fashion-tas'],
            ['name' => 'Aksesoris Meja', 'slug' => 'aksesoris-meja'],
            ['name' => 'Rumah & Dapur', 'slug' => 'rumah-dapur'],
        ];

        $categories = [];
        foreach ($categoriesData as $cat) {
            $categories[$cat['slug']] = Category::updateOrCreate(
                ['slug' => $cat['slug']],
                ['name' => $cat['name']]
            );
        }

        $productsData = [
            [
                'slug' => 'keyboard-mekanikal-65',
                'category_slug' => 'elektronik',
                'name' => 'Keyboard Mekanikal Compact 65%',
                'short_description' => 'Keyboard wireless dual-mode dengan tactile brown switch dan keycaps PBT matte.',
                'price' => 649000,
                'stock' => 12,
                'palette' => [[240, 236, 229], [42, 42, 46], [185, 56, 21]],
                'shape' => 'keyboard',
            ],
            [
                'slug' => 'mouse-ergonomis-silent',
                'category_slug' => 'elektronik',
                'name' => 'Mouse Ergonomis Silent Wireless',
                'short_description' => 'Mouse vertikal ringan dengan klik senyap, baterai isi ulang USB-C tahan 60 hari.',
                'price' => 275000,
                'stock' => 18,
                'palette' => [[236, 239, 236], [35, 45, 42], [20, 83, 45]],
                'shape' => 'mouse',
            ],
            [
                'slug' => 'lampu-meja-arsitek-led',
                'category_slug' => 'aksesoris-meja',
                'name' => 'Lampu Meja Arsitek LED Hangat',
                'short_description' => 'Lampu baca aluminium dengan 3 tingkat kecerahan dan suhu warna 3000K–5000K.',
                'price' => 385000,
                'stock' => 3,
                'palette' => [[246, 239, 228], [54, 48, 42], [180, 83, 9]],
                'shape' => 'lamp',
            ],
            [
                'slug' => 'desk-mat-felt-merino',
                'category_slug' => 'aksesoris-meja',
                'name' => 'Desk Mat Wool Felt 80x40 cm',
                'short_description' => 'Alas meja kerja berbahan wool felt tebal 4mm yang meredam suara dan anti-selip.',
                'price' => 145000,
                'stock' => 25,
                'palette' => [[238, 235, 230], [82, 82, 91], [185, 56, 21]],
                'shape' => 'mat',
            ],
            [
                'slug' => 'tote-bag-kanvas-tebal',
                'category_slug' => 'fashion-tas',
                'name' => 'Tote Bag Kanvas 14oz Natural',
                'short_description' => 'Tas harian muat laptop 14 inci dengan saku botol dalam dan jahitan bartack kuat.',
                'price' => 189000,
                'stock' => 15,
                'palette' => [[244, 240, 232], [168, 146, 120], [147, 43, 15]],
                'shape' => 'tote',
            ],
            [
                'slug' => 'sleeve-laptop-kulit-sintetis',
                'category_slug' => 'fashion-tas',
                'name' => 'Laptop Sleeve Minimalis 14 Inci',
                'short_description' => 'Pelindung laptop anti-cipratan dengan lapisan microfiber lembut di bagian dalam.',
                'price' => 215000,
                'stock' => 0,
                'palette' => [[236, 234, 232], [68, 52, 44], [185, 56, 21]],
                'shape' => 'sleeve',
            ],
            [
                'slug' => 'tumbler-keramik-350ml',
                'category_slug' => 'rumah-dapur',
                'name' => 'Tumbler Lapis Keramik 350ml',
                'short_description' => 'Botol kopi insulated berlapis keramik bagian dalam agar rasa kopi tetap murni.',
                'price' => 235000,
                'stock' => 9,
                'palette' => [[241, 237, 231], [48, 56, 52], [185, 56, 21]],
                'shape' => 'tumbler',
            ],
            [
                'slug' => 'manual-coffee-grinder-burr',
                'category_slug' => 'rumah-dapur',
                'name' => 'Manual Coffee Grinder Steel Burr',
                'short_description' => 'Penggiling biji kopi portabel dengan 24 klik pengaturan gilingan presisi CNC.',
                'price' => 420000,
                'stock' => 7,
                'palette' => [[235, 236, 238], [39, 39, 42], [147, 43, 15]],
                'shape' => 'grinder',
            ],
        ];

        $disk = Storage::disk(config('filesystems.default', 'public'));
        $createdProducts = [];

        foreach ($productsData as $item) {
            $imagePath = 'products/'.$item['slug'].'.png';
            if (! $disk->exists($imagePath)) {
                $pngData = $this->generateProductImage($item['palette'], $item['shape']);
                $disk->put($imagePath, $pngData, 'public');
            }

            $createdProducts[$item['slug']] = Product::updateOrCreate(
                ['name' => $item['name']],
                [
                    'category_id' => $categories[$item['category_slug']]->id,
                    'short_description' => $item['short_description'],
                    'price' => $item['price'],
                    'stock' => $item['stock'],
                    'image_path' => $imagePath,
                ]
            );
        }

        if (Order::count() === 0) {
            $firstProduct = $createdProducts['tumbler-keramik-350ml'];
            $secondProduct = $createdProducts['desk-mat-felt-merino'];
            $total = ($firstProduct->price * 1) + ($secondProduct->price * 2);

            $order = Order::create([
                'order_number' => 'ORD-20261209-1001',
                'user_id' => $customer->id,
                'recipient_name' => $customer->name,
                'phone' => '081234567890',
                'shipping_address' => 'Jl. Jend. Sudirman Kav. 52, Jakarta Selatan',
                'status' => 'placed',
                'total_amount' => $total,
            ]);

            OrderItem::create([
                'order_id' => $order->id,
                'product_id' => $firstProduct->id,
                'product_name_snapshot' => $firstProduct->name,
                'unit_price_snapshot' => $firstProduct->price,
                'quantity' => 1,
                'subtotal' => $firstProduct->price,
            ]);

            OrderItem::create([
                'order_id' => $order->id,
                'product_id' => $secondProduct->id,
                'product_name_snapshot' => $secondProduct->name,
                'unit_price_snapshot' => $secondProduct->price,
                'quantity' => 2,
                'subtotal' => $secondProduct->price * 2,
            ]);
        }
    }

    /**
     * Generate a clean 800x600 studio-style PNG product illustration using PHP GD.
     *
     * @param  array{0: array{int,int,int}, 1: array{int,int,int}, 2: array{int,int,int}}  $palette
     */
    private function generateProductImage(array $palette, string $shape): string
    {
        $w = 800;
        $h = 600;
        $img = imagecreatetruecolor($w, $h);
        imageantialias($img, true);

        [$bgRgb, $mainRgb, $accentRgb] = $palette;
        $bg = imagecolorallocate($img, $bgRgb[0], $bgRgb[1], $bgRgb[2]);
        $main = imagecolorallocate($img, $mainRgb[0], $mainRgb[1], $mainRgb[2]);
        $accent = imagecolorallocate($img, $accentRgb[0], $accentRgb[1], $accentRgb[2]);
        $soft = imagecolorallocate($img, max(0, $bgRgb[0] - 18), max(0, $bgRgb[1] - 18), max(0, $bgRgb[2] - 18));
        $light = imagecolorallocate($img, 250, 249, 246);

        imagefill($img, 0, 0, $bg);
        imagefilledellipse($img, 400, 470, 420, 72, $soft);

        switch ($shape) {
            case 'keyboard':
                $this->drawRoundedRect($img, 150, 220, 650, 420, 18, $main);
                for ($row = 0; $row < 4; $row++) {
                    for ($col = 0; $col < 11; $col++) {
                        $x1 = 175 + ($col * 41);
                        $y1 = 245 + ($row * 40);
                        $c = ($row === 0 && $col === 0) || ($row === 3 && $col === 10) ? $accent : $light;
                        $this->drawRoundedRect($img, $x1, $y1, $x1 + 33, $y1 + 30, 5, $c);
                    }
                }
                break;

            case 'mouse':
                imagefilledellipse($img, 400, 315, 200, 290, $main);
                imagefilledrectangle($img, 396, 175, 404, 280, $bg);
                $this->drawRoundedRect($img, 392, 210, 408, 250, 6, $accent);
                break;

            case 'lamp':
                imagefilledrectangle($img, 310, 440, 490, 465, $main);
                imagesetthickness($img, 14);
                imageline($img, 400, 445, 340, 300, $main);
                imageline($img, 340, 300, 455, 195, $main);
                imagefilledpolygon($img, [425, 165, 515, 225, 460, 255, 410, 205], 4, $accent);
                imagefilledellipse($img, 485, 240, 40, 24, $light);
                break;

            case 'mat':
                $this->drawRoundedRect($img, 130, 210, 670, 430, 20, $main);
                $this->drawRoundedRect($img, 150, 230, 650, 410, 14, $soft);
                $this->drawRoundedRect($img, 555, 365, 625, 392, 6, $accent);
                break;

            case 'tote':
                imagearc($img, 400, 210, 170, 190, 180, 360, $main);
                imagesetthickness($img, 16);
                imagearc($img, 400, 210, 170, 190, 180, 360, $main);
                $this->drawRoundedRect($img, 255, 205, 545, 455, 14, $main);
                $this->drawRoundedRect($img, 345, 285, 455, 330, 8, $accent);
                break;

            case 'sleeve':
                $this->drawRoundedRect($img, 185, 195, 615, 435, 16, $main);
                imagefilledpolygon($img, [185, 205, 400, 315, 615, 205, 615, 195, 185, 195], 5, $accent);
                imagefilledellipse($img, 400, 315, 22, 22, $light);
                break;

            case 'tumbler':
                $this->drawRoundedRect($img, 325, 180, 475, 455, 24, $main);
                $this->drawRoundedRect($img, 335, 150, 465, 195, 10, $accent);
                imagefilledrectangle($img, 325, 260, 475, 290, $light);
                break;

            default:
                $this->drawRoundedRect($img, 345, 200, 455, 455, 16, $main);
                $this->drawRoundedRect($img, 360, 185, 440, 210, 6, $accent);
                imagesetthickness($img, 10);
                imageline($img, 400, 185, 400, 140, $main);
                imageline($img, 400, 140, 515, 140, $main);
                imagefilledellipse($img, 520, 140, 34, 34, $accent);
                break;
        }

        ob_start();
        imagepng($img);
        $data = (string) ob_get_clean();
        imagedestroy($img);

        return $data;
    }

    private function drawRoundedRect(\GdImage $img, int $x1, int $y1, int $x2, int $y2, int $radius, int $color): void
    {
        imagefilledrectangle($img, $x1 + $radius, $y1, $x2 - $radius, $y2, $color);
        imagefilledrectangle($img, $x1, $y1 + $radius, $x2, $y2 - $radius, $color);
        imagefilledellipse($img, $x1 + $radius, $y1 + $radius, $radius * 2, $radius * 2, $color);
        imagefilledellipse($img, $x2 - $radius, $y1 + $radius, $radius * 2, $radius * 2, $color);
        imagefilledellipse($img, $x1 + $radius, $y2 - $radius, $radius * 2, $radius * 2, $color);
        imagefilledellipse($img, $x2 - $radius, $y2 - $radius, $radius * 2, $radius * 2, $color);
    }
}
