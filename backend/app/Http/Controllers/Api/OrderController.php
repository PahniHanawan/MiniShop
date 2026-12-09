<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    /**
     * Create an order atomically while locking product rows to prevent stock race conditions.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'recipient_name' => ['required', 'string', 'max:255'],
            'phone' => ['required', 'string', 'regex:/^[0-9+\-\s()]{8,20}$/'],
            'shipping_address' => ['required', 'string', 'max:1000'],
            'items' => ['required', 'array', 'min:1', 'max:50'],
            'items.*.product_id' => ['required', 'integer', 'min:1'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:999'],
        ]);

        // Aggregate duplicate product_id entries so total requested quantity is validated accurately.
        $requestedQuantities = [];
        foreach ($validated['items'] as $item) {
            $pid = (int) $item['product_id'];
            $requestedQuantities[$pid] = ($requestedQuantities[$pid] ?? 0) + (int) $item['quantity'];
        }

        // Lock rows in ascending product_id order inside a transaction to prevent deadlocks and overselling.
        $sortedProductIds = array_keys($requestedQuantities);
        sort($sortedProductIds, SORT_NUMERIC);

        $result = DB::transaction(function () use ($request, $validated, $requestedQuantities, $sortedProductIds) {
            $lockedProducts = Product::query()
                ->whereIn('id', $sortedProductIds)
                ->whereNull('deleted_at')
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $conflicts = [];
            foreach ($sortedProductIds as $productId) {
                $qty = $requestedQuantities[$productId];
                $product = $lockedProducts->get($productId);

                if (! $product) {
                    $conflicts[] = [
                        'product_id' => $productId,
                        'product_name' => null,
                        'requested_quantity' => $qty,
                        'available_stock' => 0,
                        'reason' => 'unavailable',
                        'message' => 'Produk sudah tidak tersedia di katalog.',
                    ];

                    continue;
                }

                if ($product->stock < $qty) {
                    $conflicts[] = [
                        'product_id' => $product->id,
                        'product_name' => $product->name,
                        'requested_quantity' => $qty,
                        'available_stock' => $product->stock,
                        'reason' => 'insufficient_stock',
                        'message' => $product->stock === 0
                            ? "Stok {$product->name} sudah habis."
                            : "Stok {$product->name} hanya tersisa {$product->stock}.",
                    ];
                }
            }

            if ($conflicts !== []) {
                return ['conflicts' => $conflicts];
            }

            $totalAmount = 0;
            $orderItemsPayload = [];

            foreach ($sortedProductIds as $productId) {
                $qty = $requestedQuantities[$productId];
                $product = $lockedProducts->get($productId);

                $product->decrement('stock', $qty);
                $subtotal = $product->price * $qty;
                $totalAmount += $subtotal;

                $orderItemsPayload[] = [
                    'product_id' => $product->id,
                    'product_name_snapshot' => $product->name,
                    'unit_price_snapshot' => $product->price,
                    'quantity' => $qty,
                    'subtotal' => $subtotal,
                ];
            }

            $order = Order::create([
                'order_number' => $this->generateOrderNumber(),
                'user_id' => $request->user()->id,
                'recipient_name' => trim($validated['recipient_name']),
                'phone' => trim($validated['phone']),
                'shipping_address' => trim($validated['shipping_address']),
                'status' => 'placed',
                'total_amount' => $totalAmount,
            ]);

            foreach ($orderItemsPayload as $itemPayload) {
                $order->items()->create($itemPayload);
            }

            $order->load('items');

            return ['order' => $order];
        });

        if (isset($result['conflicts'])) {
            return response()->json([
                'message' => 'Checkout gagal karena perubahan stok atau ketersediaan produk.',
                'conflicts' => $result['conflicts'],
            ], 422);
        }

        return response()->json([
            'message' => 'Order berhasil dibuat.',
            'data' => $result['order'],
        ], 201);
    }

    private function generateOrderNumber(): string
    {
        return 'ORD-'.now()->format('Ymd').'-'.strtoupper(Str::random(5));
    }
}
