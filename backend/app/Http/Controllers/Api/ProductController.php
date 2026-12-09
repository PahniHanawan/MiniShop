<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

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
            ->limit(100)
            ->get();

        return response()->json([
            'data' => $products,
        ]);
    }

    public function show(Product $product): JsonResponse
    {
        $product->load('category:id,name,slug');

        return response()->json([
            'data' => $product,
        ]);
    }
}
