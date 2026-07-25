<?php

namespace App\Services;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Cart;
use App\Models\Address;
use App\Services\PaymentService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OrderService
{
    protected PaymentService $paymentService;

    public function __construct(PaymentService $paymentService)
    {
        $this->paymentService = $paymentService;
    }

    public function createFromCart($user, $sessionId, array $data): Order
    {
        $cart = Cart::where('user_id', $user?->id)
            ->orWhere('session_id', $sessionId)
            ->with(['items.product', 'items.variant'])
            ->firstOrFail();

        if ($cart->items->isEmpty()) {
            throw new \InvalidArgumentException('Cart is empty');
        }

        $this->validateStock($cart);

        $shippingAddress = Address::findOrFail($data['shipping_address_id']);
        $billingAddress = isset($data['billing_address_id']) 
            ? Address::findOrFail($data['billing_address_id'])
            : $shippingAddress;

        $order = DB::transaction(function () use ($cart, $user, $shippingAddress, $billingAddress, $data) {
            $subtotal = $cart->items->sum(fn($item) => $item->unit_price * $item->quantity);
            $taxAmount = $this->calculateTax($subtotal, $shippingAddress);
            $shippingAmount = $this->calculateShipping($data['shipping_method'], $cart);
            $discountAmount = $this->calculateDiscount($cart);
            $total = $subtotal + $taxAmount + $shippingAmount - $discountAmount;

            $order = Order::create([
                'order_number' => $this->generateOrderNumber(),
                'user_id' => $user?->id,
                'status' => 'pending',
                'payment_status' => 'pending',
                'subtotal' => $subtotal,
                'tax_amount' => $taxAmount,
                'shipping_amount' => $shippingAmount,
                'discount_amount' => $discountAmount,
                'total' => $total,
                'currency' => 'USD',
                'billing_address' => $billingAddress->toArray(),
                'shipping_address' => $shippingAddress->toArray(),
                'shipping_method' => $data['shipping_method'],
                'notes' => $data['notes'] ?? null,
            ]);

            foreach ($cart->items as $item) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item->product_id,
                    'product_variant_id' => $item->product_variant_id,
                    'name' => $item->product->name,
                    'sku' => $item->variant?->sku ?? $item->product->sku,
                    'quantity' => $item->quantity,
                    'unit_price' => $item->unit_price,
                    'total_price' => $item->unit_price * $item->quantity,
                    'product_data' => [
                        'attributes' => $item->variant?->attributes,
                    ],
                ]);

                $this->decrementStock($item);
            }

            $cart->items()->delete();
            $cart->update(['coupon_code' => null]);

            return $order;
        });

        return $order->load('items');
    }

    public function cancel(Order $order): void
    {
        DB::transaction(function () use ($order) {
            $order->update(['status' => 'cancelled']);

            foreach ($order->items as $item) {
                $this->incrementStock($item);
            }

            if ($order->payment_status === 'paid') {
                $this->paymentService->refund($order);
            }
        });
    }

    protected function validateStock(Cart $cart): void
    {
        foreach ($cart->items as $item) {
            $stock = $item->variant?->quantity ?? $item->product->quantity;
            $trackQuantity = $item->variant?->track_quantity ?? $item->product->track_quantity;
            $allowBackorder = $item->variant?->allow_backorder ?? $item->product->allow_backorder;

            if ($trackQuantity && !$allowBackorder && $item->quantity > $stock) {
                throw new \InvalidArgumentException(
                    "Insufficient stock for {$item->product->name}. Available: {$stock}"
                );
            }
        }
    }

    protected function decrementStock(CartItem $item): void
    {
        if ($item->variant) {
            $item->variant->decrement('quantity', $item->quantity);
        } else {
            $item->product->decrement('quantity', $item->quantity);
        }
    }

    protected function incrementStock(OrderItem $item): void
    {
        if ($item->product_variant_id) {
            $item->variant->increment('quantity', $item->quantity);
        } else {
            $item->product->increment('quantity', $item->quantity);
        }
    }

    protected function calculateTax(float $subtotal, Address $address): float
    {
        $taxRate = match ($address->country) {
            'US' => 0.08,
            'CA' => 0.05,
            default => 0,
        };
        return round($subtotal * $taxRate, 2);
    }

    protected function calculateShipping(string $method, Cart $cart): float
    {
        return match ($method) {
            'standard' => $cart->subtotal >= 100 ? 0 : 9.99,
            'express' => 19.99,
            'overnight' => 39.99,
            default => 9.99,
        };
    }

    protected function calculateDiscount(Cart $cart): float
    {
        if (!$cart->coupon_code) return 0;
        
        $coupon = \App\Models\Coupon::where('code', $cart->coupon_code)->first();
        if (!$coupon) return 0;

        return match ($coupon->type) {
            'percentage' => round($cart->subtotal * ($coupon->value / 100), 2),
            'fixed' => min($coupon->value, $cart->subtotal),
            'free_shipping' => 0,
            default => 0,
        };
    }

    protected function generateOrderNumber(): string
    {
        $prefix = 'ORD';
        $timestamp = now()->format('YmdHis');
        $random = Str::upper(Str::random(4));
        return "{$prefix}-{$timestamp}-{$random}";
    }
}