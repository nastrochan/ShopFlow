import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { 
  CreditCardIcon, HomeIcon, UserIcon, MapPinIcon,
  LockClosedIcon, CheckCircleIcon, ChevronRightIcon
} from '@heroicons/react/24/outline'
import { useCart } from '../contexts/CartContext'
import { useAuth } from '../contexts/AuthContext'
import api from '../lib/api'
import { Button, Input, Select, Card, Badge } from '../components/ui'
import { formatPrice } from '../lib/utils'
import { cn } from '../lib/utils'

const shippingMethods = [
  { id: 'standard', name: 'Standard Shipping', price: 9.99, days: '5-7 business days', freeThreshold: 100 },
  { id: 'express', name: 'Express Shipping', price: 19.99, days: '2-3 business days' },
  { id: 'overnight', name: 'Overnight Shipping', price: 39.99, days: 'Next business day' },
]

const paymentMethods = [
  { id: 'stripe', name: 'Credit/Debit Card', icon: CreditCardIcon },
  { id: 'paypal', name: 'PayPal', icon: CreditCardIcon },
]

export default function Checkout() {
  const { cart, clearCart, loading: cartLoading } = useCart()
  const { isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [processing, setProcessing] = useState(false)
  const [shippingMethod, setShippingMethod] = useState('standard')
  const [paymentMethod, setPaymentMethod] = useState('stripe')
  const [sameAsShipping, setSameAsShipping] = useState(true)

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: {
      // Shipping
      shipping_first_name: user?.name?.split(' ')[0] || '',
      shipping_last_name: user?.name?.split(' ').slice(1).join(' ') || '',
      shipping_email: user?.email || '',
      shipping_phone: '',
      shipping_address_line_1: '',
      shipping_address_line_2: '',
      shipping_city: '',
      shipping_state: '',
      shipping_postal_code: '',
      shipping_country: 'US',
      // Billing
      billing_first_name: '',
      billing_last_name: '',
      billing_address_line_1: '',
      billing_address_line_2: '',
      billing_city: '',
      billing_state: '',
      billing_postal_code: '',
      billing_country: 'US',
      // Payment
      card_number: '',
      card_expiry: '',
      card_cvc: '',
      card_name: '',
    }
  })

  if (!isAuthenticated) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <LockClosedIcon className="mx-auto h-16 w-16 text-gray-300" />
        <h1 className="mt-4 text-2xl font-bold text-gray-900">Sign in to Checkout</h1>
        <p className="mt-2 text-gray-500">Please sign in or create an account to complete your purchase.</p>
        <div className="mt-6 flex justify-center gap-4">
          <Button variant="secondary" onClick={() => navigate('/login')}>Sign In</Button>
          <Button onClick={() => navigate('/register')}>Create Account</Button>
        </div>
      </div>
    )
  }

  if (cartLoading || !cart || cart.items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <svg className="mx-auto h-16 w-16 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a2 2 0 00-2-2H6a2 2 0 00-2 2v18a2 2 0 002 2h12a2 2 0 002-2v-4" />
        </svg>
        <h1 className="mt-4 text-2xl font-bold text-gray-900">Your cart is empty</h1>
        <Button onClick={() => navigate('/products')} className="mt-6">Continue Shopping</Button>
      </div>
    )
  }

  const subtotal = cart.subtotal
  const shippingCost = shippingMethod === 'standard' && subtotal >= 100 ? 0 : shippingMethods.find(m => m.id === shippingMethod)?.price || 9.99
  const tax = subtotal * 0.08
  const discount = cart.coupon_discount || 0
  const total = subtotal + shippingCost + tax - discount

  const steps = [
    { number: 1, title: 'Shipping', href: '#' },
    { number: 2, title: 'Payment', href: '#' },
    { number: 3, title: 'Review', href: '#' },
  ]

  const onSubmit = async (data) => {
    setProcessing(true)
    try {
      const orderData = {
        shipping_address_id: 'new', // Would create address first
        billing_address_id: sameAsShipping ? 'new' : 'new',
        shipping_method: shippingMethod,
        payment_method: paymentMethod,
        payment_details: paymentMethod === 'stripe' ? {
          // Stripe payment method ID would come from Stripe Elements
        } : {},
      }
      
      const response = await api.post('/orders', orderData)
      clearCart()
      navigate(`/account/orders/${response.data.data.id}?success=true`)
    } catch (err) {
      console.error(err)
      alert('Failed to place order. Please try again.')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center">
          {steps.map((s, i) => (
            <React.Fragment key={s.number}>
              <div className={cn(
                'flex items-center justify-center w-10 h-10 rounded-full text-sm font-medium',
                step >= s.number ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-500'
              )}>
                {step > s.number ? <CheckCircleIcon className="h-5 w-5" /> : s.number}
              </div>
              <span className={cn(
                'ml-2 text-sm font-medium',
                step >= s.number ? 'text-gray-900' : 'text-gray-500'
              )}>{s.title}</span>
              {i < steps.length - 1 && (
                <div className={cn(
                  'flex-1 h-1 mx-4',
                  step > s.number ? 'bg-primary-600' : 'bg-gray-200'
                )} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Step 1: Shipping */}
        {step === 1 && (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <TruckIcon className="h-5 w-5 text-primary-600" />
                  Shipping Address
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input label="First Name" error={errors.shipping_first_name?.message} {...register('shipping_first_name', { required: true })} />
                  <Input label="Last Name" error={errors.shipping_last_name?.message} {...register('shipping_last_name', { required: true })} />
                  <Input label="Email" type="email" error={errors.shipping_email?.message} {...register('shipping_email', { required: true })} />
                  <Input label="Phone" type="tel" error={errors.shipping_phone?.message} {...register('shipping_phone', { required: true })} />
                  <Input label="Address Line 1" error={errors.shipping_address_line_1?.message} {...register('shipping_address_line_1', { required: true })} className="sm:col-span-2" />
                  <Input label="Address Line 2 (Optional)" {...register('shipping_address_line_2')} className="sm:col-span-2" />
                  <Input label="City" error={errors.shipping_city?.message} {...register('shipping_city', { required: true })} />
                  <Input label="State" error={errors.shipping_state?.message} {...register('shipping_state', { required: true })} />
                  <Input label="ZIP Code" error={errors.shipping_postal_code?.message} {...register('shipping_postal_code', { required: true })} />
                  <Select
                    label="Country"
                    error={errors.shipping_country?.message}
                    {...register('shipping_country', { required: true })}
                    options={[
                      { value: 'US', label: 'United States' },
                      { value: 'CA', label: 'Canada' },
                      { value: 'UK', label: 'United Kingdom' },
                      { value: 'AU', label: 'Australia' },
                    ]}
                  />
                </div>
              </Card>

              <Card>
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <CreditCardIcon className="h-5 w-5 text-primary-600" />
                  Shipping Method
                </h2>
                <div className="space-y-3">
                  {shippingMethods.map((method) => {
                    const price = method.id === 'standard' && subtotal >= 100 ? 0 : method.price
                    return (
                      <label key={method.id} className={cn(
                        'relative flex items-center p-4 border rounded-lg cursor-pointer transition-colors',
                        shippingMethod === method.id ? 'border-primary-600 bg-primary-50' : 'border-gray-200 hover:border-gray-300'
                      )}>
                        <input
                          type="radio"
                          name="shipping_method"
                          value={method.id}
                          checked={shippingMethod === method.id}
                          onChange={(e) => setShippingMethod(e.target.value)}
                          className="sr-only"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-gray-900">{method.name}</span>
                            <span className="text-sm font-medium text-gray-900">
                              {price === 0 ? 'FREE' : `$${formatPrice(price)}`}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500">{method.days}</p>
                        </div>
                        <div className={cn(
                          'w-5 h-5 rounded-full border-2 flex items-center justify-center',
                          shippingMethod === method.id ? 'border-primary-600' : 'border-gray-300'
                        )}>
                          {shippingMethod === method.id && (
                            <div className="w-2.5 h-2.5 rounded-full bg-primary-600" />
                          )}
                        </div>
                      </label>
                    )
                  })}
                </div>
              </Card>
            </div>

            <div className="lg:col-span-1">
              <OrderSummaryCard 
                subtotal={subtotal}
                shipping={shippingCost}
                tax={tax}
                discount={discount}
                total={total}
                items={cart.items}
              />
            </div>
          </div>
        )}

        {/* Step 2: Payment */}
        {step === 2 && (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <CreditCardIcon className="h-5 w-5 text-primary-600" />
                  Payment Method
                </h2>
                <div className="space-y-3">
                  {paymentMethods.map((method) => (
                    <label key={method.id} className={cn(
                      'relative flex items-center p-4 border rounded-lg cursor-pointer transition-colors',
                      paymentMethod === method.id ? 'border-primary-600 bg-primary-50' : 'border-gray-200 hover:border-gray-300'
                    )}>
                      <input
                        type="radio"
                        name="payment_method"
                        value={method.id}
                        checked={paymentMethod === method.id}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="sr-only"
                      />
                      <div className="flex items-center gap-3">
                        <method.icon className="h-6 w-6 text-gray-500" />
                        <span className="font-medium text-gray-900">{method.name}</span>
                      </div>
                      <div className={cn(
                        'w-5 h-5 rounded-full border-2 flex items-center justify-center ml-auto',
                        paymentMethod === method.id ? 'border-primary-600' : 'border-gray-300'
                      )}>
                        {paymentMethod === method.id && (
                          <div className="w-2.5 h-2.5 rounded-full bg-primary-600" />
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              </Card>

              {paymentMethod === 'stripe' && (
                <Card>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Card Details</h2>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input label="Card Number" placeholder="4242 4242 4242 4242" error={errors.card_number?.message} {...register('card_number', { required: true })} />
                      <Input label="Expiry (MM/YY)" placeholder="12/25" error={errors.card_expiry?.message} {...register('card_expiry', { required: true })} />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input label="CVC" placeholder="123" type="password" error={errors.card_cvc?.message} {...register('card_cvc', { required: true })} />
                      <Input label="Name on Card" error={errors.card_name?.message} {...register('card_name', { required: true })} />
                    </div>
                  </div>
                </Card>
              )}

              {!sameAsShipping && (
                <Card>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <HomeIcon className="h-5 w-5 text-primary-600" />
                      Billing Address
                    </h2>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={sameAsShipping}
                        onChange={(e) => setSameAsShipping(e.target.checked)}
                        className="h-4 w-4 text-primary-600 rounded"
                      />
                      <span className="text-sm text-gray-600">Same as shipping</span>
                    </label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input label="First Name" {...register('billing_first_name')} />
                    <Input label="Last Name" {...register('billing_last_name')} />
                    <Input label="Address Line 1" {...register('billing_address_line_1')} className="sm:col-span-2" />
                    <Input label="Address Line 2 (Optional)" {...register('billing_address_line_2')} className="sm:col-span-2" />
                    <Input label="City" {...register('billing_city')} />
                    <Input label="State" {...register('billing_state')} />
                    <Input label="ZIP Code" {...register('billing_postal_code')} />
                    <Select
                      label="Country"
                      {...register('billing_country')}
                      options={[
                        { value: 'US', label: 'United States' },
                        { value: 'CA', label: 'Canada' },
                        { value: 'UK', label: 'United Kingdom' },
                        { value: 'AU', label: 'Australia' },
                      ]}
                    />
                  </div>
                </Card>
              )}
            </div>

            <div className="lg:col-span-1">
              <OrderSummaryCard 
                subtotal={subtotal}
                shipping={shippingCost}
                tax={tax}
                discount={discount}
                total={total}
                items={cart.items}
              />
            </div>
          </div>
        )}

        {/* Step 3: Review */}
        {step === 3 && (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Shipping Address</h2>
                <address className="text-gray-600 not-italic">
                  <p>{watch('shipping_first_name')} {watch('shipping_last_name')}</p>
                  <p>{watch('shipping_address_line_1')}</p>
                  {watch('shipping_address_line_2') && <p>{watch('shipping_address_line_2')}</p>}
                  <p>{watch('shipping_city')}, {watch('shipping_state')} {watch('shipping_postal_code')}</p>
                  <p>{watch('shipping_country')}</p>
                  <p>{watch('shipping_phone')}</p>
                  <p>{watch('shipping_email')}</p>
                </address>
              </Card>

              <Card>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Shipping Method</h2>
                <p className="text-gray-600">
                  {shippingMethods.find(m => m.id === shippingMethod)?.name} - 
                  {shippingCost === 0 ? 'FREE' : `$${formatPrice(shippingCost)}`}
                </p>
              </Card>

              <Card>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment Method</h2>
                <p className="text-gray-600">
                  {paymentMethods.find(m => m.id === paymentMethod)?.name}
                  {paymentMethod === 'stripe' && ` ending in ${watch('card_number')?.slice(-4)}`}
                </p>
              </Card>

              <Card>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Items</h2>
                <div className="space-y-4">
                  {cart.items.map((item) => (
                    <div key={item.id} className="flex gap-4">
                      <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                        {item.product?.images?.[0]?.url ? (
                          <img src={item.product.images[0].url} alt={item.product.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <ShoppingBagIcon className="h-8 w-8" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">{item.product?.name}</p>
                        {item.variant && <p className="text-sm text-gray-500">{Object.values(item.variant.attributes).join(' / ')}</p>}
                        <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-medium text-gray-900">${formatPrice(item.total_price)}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            <div className="lg:col-span-1">
              <OrderSummaryCard 
                subtotal={subtotal}
                shipping={shippingCost}
                tax={tax}
                discount={discount}
                total={total}
                items={cart.items}
                showBreakdown={true}
              />
              
              <div className="mt-6 space-y-3">
                <Button 
                  variant="secondary" 
                  className="w-full"
                  onClick={() => setStep(2)}
                  disabled={processing}
                >
                  <ChevronLeftIcon className="h-5 w-5 mr-2" />
                  Back to Payment
                </Button>
                <Button 
                  className="w-full py-3 text-lg"
                  onClick={handleSubmit(onSubmit)}
                  loading={processing}
                >
                  Place Order - ${formatPrice(total)}
                </Button>
                <p className="text-center text-xs text-gray-500">
                  By placing your order, you agree to our <a href="#" className="text-primary-600 hover:underline">Terms of Service</a> and <a href="#" className="text-primary-600 hover:underline">Privacy Policy</a>.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        {step < 3 && (
          <div className="flex justify-end gap-4 border-t pt-6">
            {step > 1 && (
              <Button variant="secondary" type="button" onClick={() => setStep(step - 1)}>
                <ChevronLeftIcon className="h-5 w-5 mr-2" />
                Back
              </Button>
            )}
            <Button type="button" onClick={() => setStep(step + 1)}>
              Continue
              <ChevronRightIcon className="h-5 w-5 ml-2" />
            </Button>
          </div>
        )}
      </form>
    </div>
  )
}

function OrderSummaryCard({ subtotal, shipping, tax, discount, total, items, showBreakdown = false }) {
  return (
    <Card className="sticky top-24">
      <h2 className="font-semibold text-gray-900 mb-4">Order Summary</h2>
      
      <dl className="space-y-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-gray-500">Subtotal ({items?.length || 0} items)</dt>
          <dd className="font-medium text-gray-900">${formatPrice(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-gray-500">Shipping</dt>
          <dd className="font-medium text-gray-900">{shipping === 0 ? 'Free' : `$${formatPrice(shipping)}`}</dd>
        </div>
        {showBreakdown && (
          <>
            <div className="flex justify-between">
              <dt className="text-gray-500">Estimated Tax</dt>
              <dd className="font-medium text-gray-900">${formatPrice(tax)}</dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-600">
                <dt className="text-gray-500">Discount</dt>
                <dd className="font-medium">-${formatPrice(discount)}</dd>
              </div>
            )}
          </>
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
    </Card>
  )
}

import React from 'react'
import { TruckIcon, CreditCardIcon, ShoppingBagIcon, HomeIcon, CheckCircleIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline'