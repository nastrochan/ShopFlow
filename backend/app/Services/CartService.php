<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Coupon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

class CartService
{
    public function getCart($user = null, $sessionId = null): Cart
    {
        if ($user) {
            return Cart::firstOrCreate(['user_id' => $user->id]);
        }

        if ($sessionId) {
            return Cart::firstOrCreate(['session_id' => $sessionId]);
        }

        $newSessionId = Str::random(40);
        return Cart::create(['session_id' => $newSessionId]);
    }

    public function addItem($user = null, $sessionId = null, int $productId, ?int $variantId = null, int $quantity = 1): Cart
    {
        $cart = $this->getCart($user, $sessionId);
        
        $product = Product::findOrFail($productId);
        $variant = $variantId ? ProductVariant::findOrFail($variantId) : null;

        if ($variant && $variant->product_id !== $product->id) {
            throw new \InvalidArgumentException('Variant does not belong to product');
        }

        $existingItem = CartItem::where('cart_id', $cart->id)
            ->where('product_id', $productId)
            ->where('product_variant_id', $variantId)
            ->first();

        if ($existingItem) {
            $newQuantity = $existingItem->quantity + $quantity;
            $this->validateQuantity($product, $variant, $newQuantity);
            $existingItem->update(['quantity' => $newQuantity]);
        } else {
            $this->validateQuantity($product, $variant, $quantity);
            CartItem::create([
                'cart_id' => $cart->id,
                'product_id' => $productId,
                'product_variant_id' => $variantId,
                'quantity' => $quantity,
            ]);
        }

        return $cart->fresh(['items.product', 'items.variant']);
    }

    public function updateItem($user = null, $sessionId = null, string $itemId, int $quantity): Cart
    {
        $cart = $this->getCart($user, $sessionId);
        
        $item = CartItem::where('cart_id', $cart->id)->findOrFail($itemId);

        if ($quantity === 0) {
            $item->delete();
        } else {
            $this->validateQuantity($item->product, $item->variant, $quantity);
            $item->update(['quantity' => $quantity]);
        }

        return $cart->fresh(['items.product', 'items.variant']);
    }

    public function removeItem($user = null, $sessionId = null, string $itemId): Cart
    {
        $cart = $this->getCart($user, $sessionId);
        
        CartItem::where('cart_id', $cart->id)->where('id', $itemId)->delete();

        return $cart->fresh(['items.product', 'items.variant']);
    }

    public function clearCart($user = null, $sessionId = null): void
    {
        $cart = $this->getCart($user, $sessionId);
        $cart->items()->delete();
    }

    public function applyCoupon($user = null, $sessionId = null, string $code): Cart
    {
        $cart = $this->getCart($user, $sessionId);
        
        $coupon = Coupon::where('code', strtoupper($code))
            ->where('is_active', true)
            ->where(function ($q) {
                $q->whereNull('starts_at')->orWhere('starts_at', '<=', now());
            })
            ->where(function ($q) {
                $q->whereNull('expires_at')->orWhere('expires_at', '>=', now());
            })
            ->firstOrFail();

        if ($coupon->usage_limit && $coupon->used_count >= $coupon->usage_limit) {
            throw new \InvalidArgumentException('Coupon usage limit reached');
        }

        if ($coupon->min_amount && $cart->subtotal < $coupon->min_amount) {
            throw new \InvalidArgumentException("Minimum order amount is {$coupon->min_amount}");
        }

        $userCoupon = $coupon->users()->where('user_id', $user?->id)->first();
        if ($userCoupon && $userCoupon->usage_count >= $coupon->per_user_limit) {
            throw new \InvalidArgumentException('Coupon usage limit per user reached');
        }

        $cart->items()->update(['coupon_code' => $coupon->code]);
        $cart->update(['coupon_code' => $coupon->code]);

        return $cart->fresh(['items.product', 'items.variant']);
    }

    public function removeCoupon($user = null, $sessionId = null): Cart
    {
        $cart = $this->getCart($user, $sessionId);
        $cart->items()->update(['coupon_code' => null]);
        $cart->update(['coupon_code' => null]);

        return $cart->fresh(['items.product', 'items.variant']);
    }

    protected function validateQuantity(Product $product, ?ProductVariant $variant, int $quantity): void
    {
        $stock = $variant ? $variant->quantity : $product->quantity;
        $trackQuantity = $variant ? $variant->track_quantity : $product->track_quantity;
        $allowBackorder = $variant ? $variant->allow_backorder : $product->allow_backorder;

        if ($trackQuantity && !$allowBackorder && $quantity > $stock) {
            throw new \InvalidArgumentException("Only {$stock} items available");
        }
    }
}