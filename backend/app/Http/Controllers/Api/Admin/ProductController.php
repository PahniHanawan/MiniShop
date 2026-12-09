<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Throwable;

class ProductController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $search = $request->query('search');
        $categoryId = $request->integer('category_id') ?: null;

        $products = Product::query()
            ->with('category:id,name,slug')
            ->filter($search, $categoryId)
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit(200)
            ->get();

        return response()->json([
            'data' => $products,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validateProduct($request, isCreate: true);
        $disk = Storage::disk(config('filesystems.default', 'public'));
        $imagePath = $disk->putFile('products', $request->file('image'), 'public');

        try {
            $product = Product::create([
                'name' => trim($validated['name']),
                'category_id' => $validated['category_id'],
                'short_description' => trim($validated['short_description']),
                'price' => $validated['price'],
                'stock' => $validated['stock'],
                'image_path' => $imagePath,
            ]);
        } catch (Throwable $e) {
            $disk->delete($imagePath);
            throw $e;
        }

        $product->load('category:id,name,slug');

        return response()->json([
            'message' => 'Produk berhasil ditambahkan.',
            'data' => $product,
        ], 201);
    }

    public function show(Product $product): JsonResponse
    {
        $product->load('category:id,name,slug');

        return response()->json([
            'data' => $product,
        ]);
    }

    public function update(Request $request, Product $product): JsonResponse
    {
        $validated = $this->validateProduct($request, isCreate: false);
        $disk = Storage::disk(config('filesystems.default', 'public'));

        $oldImagePath = $product->image_path;
        $newImagePath = null;

        if ($request->hasFile('image')) {
            $newImagePath = $disk->putFile('products', $request->file('image'), 'public');
        }

        try {
            $product->update([
                'name' => trim($validated['name']),
                'category_id' => $validated['category_id'],
                'short_description' => trim($validated['short_description']),
                'price' => $validated['price'],
                'stock' => $validated['stock'],
                'image_path' => $newImagePath ?? $oldImagePath,
            ]);
        } catch (Throwable $e) {
            if ($newImagePath !== null) {
                $disk->delete($newImagePath);
            }
            throw $e;
        }

        // Remove the replaced image only after the database update succeeds.
        if ($newImagePath !== null && $oldImagePath && $oldImagePath !== $newImagePath) {
            $disk->delete($oldImagePath);
        }

        $product->load('category:id,name,slug');

        return response()->json([
            'message' => 'Produk berhasil diperbarui.',
            'data' => $product,
        ]);
    }

    public function destroy(Product $product): JsonResponse
    {
        $product->delete();

        return response()->json([
            'message' => 'Produk dihapus dari katalog (soft delete).',
        ]);
    }

    /**
     * @return array{name: string, category_id: int, short_description: string, price: int, stock: int}
     */
    private function validateProduct(Request $request, bool $isCreate): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'short_description' => ['required', 'string', 'max:2000'],
            'price' => ['required', 'integer', 'min:0'],
            'stock' => ['required', 'integer', 'min:0'],
            'image' => [
                $isCreate ? 'required' : 'nullable',
                'file',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048',
            ],
        ]);
    }
}
