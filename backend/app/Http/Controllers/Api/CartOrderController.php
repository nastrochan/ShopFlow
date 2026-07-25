<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CartResource;
use App\Http\Resources\OrderResource;
use App\Models\Cart;
use App\Models\Order;
use App\Models\Payment;
use App\Services\CartService;
use App\Services\OrderService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CartController extends Controller
{
    protected CartService $cartService;

    public function __construct(CartService $cartService)
    {
        $this->cartService = $cartService;
    }

    public function show(Request $request): CartResource
    {
        $cart = $this->cartService->getCart($request->user(), $request->header('X-Session-ID'));
        return new CartResource($cart->load('items.product.images', 'items.variant'));
    }

    public function add(Request $request): CartResource
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'variant_id' => 'nullable|exists:product_variants,id',
            'quantity' => 'required|integer|min:1|max:99',
        ]);

        $cart = $this->cartService->addItem(
            $request->user(),
            $request->header('X-Session-ID'),
            $request->product_id,
            $request->variant_id,
            $request->quantity
        );

        return new CartResource($cart->load('items.product.images', 'items.variant'));
    }

    public function update(Request $request, string $itemId): CartResource
    {
        $request->validate([
            'quantity' => 'required|integer|min:0|max:99',
        ]);

        $cart = $this->cartService->updateItem(
            $request->user(),
            $request->header('X-Session-ID'),
            $itemId,
            $request->quantity
        );

        return new CartResource($cart->load('items.product.images', 'items.variant'));
    }

    public function remove(Request $request, string $itemId): CartResource
    {
        $cart = $this->cartService->removeItem(
            $request->user(),
            $request->header('X-Session-ID'),
            $itemId
        );

        return new CartResource($cart->load('items.product.images', 'items.variant'));
    }

    public function clear(Request $request): \Illuminate\Http\JsonResponse
    {
        $this->cartService->clearCart($request->user(), $request->header('X-Session-ID'));
        return response()->json(['message' => 'Cart cleared']);
    }

    public function applyCoupon(Request $request): CartResource
    {
        $request->validate([
            'code' => 'required|string',
        ]);

        $cart = $this->cartService->applyCoupon(
            $request->user(),
            $request->header('X-Session-ID'),
            $request->code
        );

        return new CartResource($cart->load('items.product.images', 'items.variant'));
    }

    public function removeCoupon(Request $request): CartResource
    {
        $cart = $this->cartService->removeCoupon(
            $request->user(),
            $request->header('X-Session-ID')
        );

        return new CartResource($cart->load('items.product.images', 'items.variant'));
    }
}

class OrderController extends Controller
{
    protected OrderService $orderService;

    public function __construct(OrderService $orderService)
    {
        $this->orderService = $orderService;
    }

    public function index(Request $request): \Illuminate\Http\Resources\Json\AnonymousResourceCollection
    {
        $orders = Order::query()
            ->where('user_id', $request->user()->id)
            ->with(['items.product.images', 'payments'])
            ->latest()
            ->paginate($request->get('per_page', 10));

        return OrderResource::collection($orders);
    }

    public function show(Request $request, string $id): OrderResource
    {
        $order = Order::where('user_id', $request->user()->id)
            ->with(['items.product.images', 'items.variant', 'payments', 'user.addresses'])
            ->findOrFail($id);

        return new OrderResource($order);
    }

    public function store(Request $request): OrderResource
    {
        $request->validate([
            'shipping_address_id' => 'required|exists:addresses,id',
            'billing_address_id' => 'nullable|exists:addresses,id',
            'shipping_method' => 'required|string',
            'payment_method' => 'required|string',
            'notes' => 'nullable|string',
        ]);

        $order = DB::transaction(function () use ($request) {
            return $this->orderService->createFromCart(
                $request->user(),
                $request->header('X-Session-ID'),
                $request->validated()
            );
        });

        return new OrderResource($order->load('items.product.images', 'payments'));
    }

    public function cancel(Request $request, string $id): \Illuminate\Http\JsonResponse
    {
        $order = Order::where('user_id', $request->user()->id)->findOrFail($id);
        
        if (!$order->canBeCancelled()) {
            return response()->json(['message' => 'Order cannot be cancelled'], 422);
        }

        $this->orderService->cancel($order);

        return response()->json(['message' => 'Order cancelled']);
    }
}