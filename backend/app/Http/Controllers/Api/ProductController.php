<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Http\Resources\CategoryResource;
use App\Models\Product;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProductController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Product::query()
            ->with(['category', 'variants', 'images', 'reviews'])
            ->where('status', 'active')
            ->where('is_visible', true);

        if ($request->has('category')) {
            $query->whereHas('category', fn($q) => $q->where('slug', $request->category));
        }

        if ($request->has('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                  ->orWhere('description', 'like', "%{$request->search}%")
                  ->orWhere('sku', 'like', "%{$request->search}%");
            });
        }

        if ($request->has('min_price')) {
            $query->where('price', '>=', $request->min_price);
        }

        if ($request->has('max_price')) {
            $query->where('price', '<=', $request->max_price);
        }

        if ($request->has('on_sale')) {
            $query->whereNotNull('sale_price')
                  ->where('sale_price', '<', 'price')
                  ->where(function ($q) {
                      $q->whereNull('sale_starts_at')
                        ->orWhere('sale_starts_at', '<=', now());
                  })
                  ->where(function ($q) {
                      $q->whereNull('sale_ends_at')
                        ->orWhere('sale_ends_at', '>=', now());
                  });
        }

        if ($request->has('featured')) {
            $query->where('is_featured', true);
        }

        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $allowedSorts = ['name', 'price', 'created_at', 'sale_price', 'rating'];
        
        if (in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortOrder);
        }

        $perPage = min($request->get('per_page', 15), 50);
        $products = $query->paginate($perPage);

        return ProductResource::collection($products);
    }

    public function show(Request $request, string $slug): ProductResource
    {
        $product = Product::query()
            ->with(['category', 'variants.attributes.values', 'images', 'reviews.user', 'relatedProducts.category'])
            ->where('slug', $slug)
            ->where('status', 'active')
            ->where('is_visible', true)
            ->firstOrFail();

        return new ProductResource($product);
    }

    public function featured(Request $request): AnonymousResourceCollection
    {
        $products = Product::query()
            ->with(['category', 'variants', 'images'])
            ->where('is_featured', true)
            ->where('status', 'active')
            ->where('is_visible', true)
            ->limit($request->get('limit', 8))
            ->get();

        return ProductResource::collection($products);
    }

    public function related(Request $request, string $slug): AnonymousResourceCollection
    {
        $product = Product::where('slug', $slug)->firstOrFail();

        $products = Product::query()
            ->with(['category', 'variants', 'images'])
            ->where('status', 'active')
            ->where('is_visible', true)
            ->where('id', '!=', $product->id)
            ->whereHas('category', fn($q) => $q->where('id', $product->category_id))
            ->limit($request->get('limit', 4))
            ->inRandomOrder()
            ->get();

        return ProductResource::collection($products);
    }
}