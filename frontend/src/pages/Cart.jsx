import { useCart } from '../contexts/CartContext'
import { useAuth } from '../contexts/AuthContext'
import { Link, useNavigate } from 'react-router-dom'
import { 
  TrashIcon, PlusIcon, MinusIcon, ArrowRightIcon,
  ChevronLeftIcon, ChevronRightIcon
} from '@heroicons/react/24/outline'
import { Button, Input, Badge } from '../components/ui'
import { cn, formatPrice } from '../lib/utils'
import { useState } from 'react'

export default function Cart() {
  const { cart, updateItem, removeItem, clearCart, applyCoupon, removeCoupon, loading } = useCart()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [couponCode, setCouponCode] = useState('')

  if (loading) {
    return <CartSkeleton />
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <svg className="mx-auto h-16 w-16 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a2 2 0 00-2-2H6a2 2 0 00-2 2v18a2 2 0 002 2h12a2 2 0 002-2v-4" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 3h6l1 12H8l1-12z" />
        </svg>
        <h1 className="mt-4 text-2xl font-bold text-gray-900">Your cart is empty</h1>
        <p className="mt-2 text-gray-500">Looks like you haven't added any products yet.</p>
        <Link to="/products" className="mt-6 inline-block btn-primary">
          <ArrowRightIcon className="ml-2 h-5 w-5" />
          Continue Shopping
        </Link>
      </div>
    )
  }

  const subtotal = cart.subtotal || cart.items.reduce((sum, item) => sum + item.total_price, 0)
  const shipping = subtotal >= 100 ? 0 : 9.99
  const tax = subtotal * 0.08
  const discount = cart.coupon_discount || 0
  const total = subtotal + shipping + tax - discount

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {cart.items.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                            {item.product?.images?.[0]?.url ? (
                              <img src={item.product.images[0].url} alt={item.product.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-400">
                                <ShoppingBagIcon className="h-8 w-8" />
                              </div>
                            )}
                          </div>
                          <div>
                            <Link to={`/products/${item.product?.slug}`} className="font-medium text-gray-900 hover:text-primary-600">
                              {item.product?.name}
                            </Link>
                            {item.variant && (
                              <p className="text-sm text-gray-500">{Object.values(item.variant.attributes).join(' / ')}</p>
                            )}
                            <p className="text-sm text-gray-500">SKU: {item.product?.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                        ${formatPrice(item.unit_price)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center border border-gray-300 rounded-lg w-32">
                          <button
                            onClick={() => updateItem(item.id, item.quantity - 1)}
                            className="px-3 py-1 hover:bg-gray-100 rounded-l-lg"
                            disabled={item.quantity <= 1}
                          >
                            <MinusIcon className="h-5 w-5" />
                          </button>
                          <span className="px-4 text-center w-12 border-x border-gray-300">{item.quantity}</span>
                          <button
                            onClick={() => updateItem(item.id, item.quantity + 1)}
                            className="px-3 py-1 hover:bg-gray-100 rounded-r-lg"
                          >
                            <PlusIcon className="h-5 w-5" />
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                        ${formatPrice(item.total_price)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-gray-400 hover:text-red-600 p-2"
                          aria-label="Remove item"
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-6 py-4 border-t border-gray-100 flex justify-between">
              <button onClick={clearCart} className="text-gray-500 hover:text-gray-700 text-sm font-medium">
                Clear Cart
              </button>
              <Link to="/products" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                <ChevronLeftIcon className="h-4 w-4 inline mr-1" />
                Continue Shopping
              </Link>
            </div>
          </div>

          <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Apply Coupon</h2>
            <div className="flex gap-3">
              <Input
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Enter coupon code"
                className="flex-1"
              />
              <Button 
                variant={cart.coupon_code ? 'secondary' : 'primary'}
                onClick={cart.coupon_code ? removeCoupon : () => applyCoupon(couponCode)}
                disabled={!couponCode.trim() && !cart.coupon_code}
              >
                {cart.coupon_code ? 'Remove' : 'Apply'}
              </Button>
            </div>
            {cart.coupon_code && (
              <p className="mt-2 text-sm text-green-600">Coupon "{cart.coupon_code}" applied!</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Order Summary</h2>
            
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500">Subtotal</dt>
                <dd className="font-medium text-gray-900">${formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Shipping</dt>
                <dd className="font-medium text-gray-900">
                  {shipping === 0 ? 'Free' : `$${formatPrice(shipping)}`}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Estimated Tax</dt>
                <dd className="font-medium text-gray-900">${formatPrice(tax)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <dt className="text-gray-500">Discount ({cart.coupon_code})</dt>
                  <dd className="font-medium">-${formatPrice(discount)}</dd>
                </div>
              )}
            </dl>

            <div className="border-t border-gray-200 pt-4 mt-4">
              <div className="flex justify-between text-lg font-bold">
                <dt>Total</dt>
                <dd>${formatPrice(total)}</dd>
              </div>
              <p className="mt-2 text-xs text-gray-500 text-center">
                Shipping, taxes, and discount codes calculated at checkout.
              </p>
            </div>

            <Button 
              className="w-full mt-6 py-3 text-lg"
              onClick={() => navigate('/checkout')}
              disabled={!isAuthenticated}
            >
              {isAuthenticated ? 'Proceed to Checkout' : 'Sign in to Checkout'}
            </Button>

            {!isAuthenticated && (
              <p className="mt-4 text-center text-sm text-gray-500">
                <Link to="/login" className="text-primary-600 hover:underline">Sign in</Link> or{' '}
                <Link to="/register" className="text-primary-600 hover:underline">create an account</Link> to checkout
              </p>
            )}

            <div className="mt-6 flex items-center justify-center gap-4 text-sm text-gray-500">
              <div className="flex items-center gap-1">
                <ShieldCheckIcon className="h-4 w-4" />
                <span>Secure Checkout</span>
              </div>
              <div className="flex items-center gap-1">
                <RotateCcwIcon className="h-4 w-4" />
                <span>Easy Returns</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function CartSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-pulse">
      <div className="h-8 bg-gray-200 rounded w-1/4 mb-8" />
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-gray-100">
            <div className="divide-y divide-gray-100">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="h-20 w-20 bg-gray-200 rounded-lg" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-4 bg-gray-200 rounded w-1/2" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-white rounded-xl border border-gray-100 p-6 h-64">
            <div className="h-6 bg-gray-200 rounded w-1/3 mb-4" />
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="flex justify-between">
                  <div className="h-4 bg-gray-200 rounded w-1/3" />
                  <div className="h-4 bg-gray-200 rounded w-1/4" />
                </div>
              ))}
            </div>
            <div className="mt-6 h-10 bg-gray-200 rounded w-full" />
          </div>
        </div>
      </div>
    </div>
  )
}

import { ShoppingBagIcon, ShieldCheckIcon, RotateCcwIcon } from '@heroicons/react/24/outline'