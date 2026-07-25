import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { useState } from 'react'
import { 
  ChevronLeftIcon, ChevronRightIcon, XMarkIcon, 
  ShoppingBagIcon, HeartIcon, ShareIcon,
  StarIcon, TruckIcon, RotateCcwIcon, ShieldCheckIcon
} from '@heroicons/react/24/outline'
import api from '../lib/api'
import { Button, Badge, Input, Select } from '../components/ui'
import { useCart } from '../contexts/CartContext'
import { cn, formatPrice } from '../lib/utils'

export default function ProductDetail() {
  const { slug } = useParams()
  const { addItem } = useCart()
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [selectedVariant, setSelectedVariant] = useState(null)

  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => api.get(`/products/${slug}`).then(res => res.data.data),
  })

  if (isLoading) return <ProductSkeleton />
  if (error) return <div className="text-center py-16">Product not found</div>

  const images = product.images?.length ? product.images : [{ url: product.primary_image }]
  const variants = product.variants || []
  const options = product.options || []

  const handleAddToCart = async () => {
    try {
      await addItem(product.id, quantity, selectedVariant?.id)
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <nav className="mb-8" aria-label="Breadcrumb">
        <ol className="flex items-center gap-2 text-sm text-gray-500">
          <li><a href="/" className="hover:text-gray-700">Home</a></li>
          <li><span className="mx-2">/</span></li>
          <li><a href="/products" className="hover:text-gray-700">Products</a></li>
          <li><span className="mx-2">/</span></li>
          <li className="text-gray-900 font-medium truncate">{product.name}</li>
        </ol>
      </nav>

      <div className="grid lg:grid-cols-2 gap-12">
        <div className="space-y-4">
          <div className="relative aspect-square rounded-xl overflow-hidden bg-gray-100">
            {images[selectedImage]?.url ? (
              <img
                src={images[selectedImage].url}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                <ShoppingBagIcon className="h-24 w-24" />
              </div>
            )}
            {images.length > 1 && (
              <>
                <button
                  onClick={() => setSelectedImage((selectedImage - 1 + images.length) % images.length)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-white shadow-lg"
                  aria-label="Previous image"
                >
                  <ChevronLeftIcon className="h-6 w-6" />
                </button>
                <button
                  onClick={() => setSelectedImage((selectedImage + 1) % images.length)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-white shadow-lg"
                  aria-label="Next image"
                >
                  <ChevronRightIcon className="h-6 w-6" />
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              {images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={cn(
                    'flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors',
                    selectedImage === index ? 'border-primary-600' : 'border-transparent hover:border-gray-300'
                  )}
                >
                  <img src={image.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          {product.category && (
            <Badge variant="primary">{product.category.name}</Badge>
          )}

          <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <StarIcon className="h-5 w-5 text-yellow-400 fill-current" />
              <span className="font-medium">{product.average_rating?.toFixed(1) || '—'}</span>
              <span className="text-gray-500">({product.review_count} reviews)</span>
            </div>
            <span className="h-6 w-px bg-gray-200" />
            <span className="text-sm text-gray-500">SKU: {product.sku}</span>
          </div>

          <div className="flex items-baseline gap-4">
            <span className="text-3xl font-bold text-primary-600">${formatPrice(product.price)}</span>
            {product.compare_at_price && (
              <span className="text-xl text-gray-400 line-through">${formatPrice(product.compare_at_price)}</span>
            )}
            {product.discount_percentage && (
              <Badge variant="danger">-{product.discount_percentage}%</Badge>
            )}
          </div>

          <p className="text-gray-600 whitespace-pre-wrap">{product.description}</p>

          {options.length > 0 && (
            <div className="space-y-4 border-t pt-6">
              <h3 className="font-semibold">Select Options</h3>
              {options.map((option) => (
                <div key={option.id}>
                  <label className="label">{option.name}</label>
                  <Select
                    value={selectedVariant?.[option.id] || ''}
                    onChange={(e) => setSelectedVariant({ ...selectedVariant, [option.id]: e.target.value })}
                    options={option.values.map(v => ({ value: v, label: v }))}
                    placeholder={`Choose ${option.name}`}
                  />
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center gap-4 border-t pt-6">
            <div className="flex items-center border border-gray-300 rounded-lg">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-4 py-2 hover:bg-gray-100 rounded-l-lg"
                aria-label="Decrease quantity"
              >
                <ChevronLeftIcon className="h-5 w-5" />
              </button>
              <span className="px-4 py-2 text-center w-12 border-x border-gray-300">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="px-4 py-2 hover:bg-gray-100 rounded-r-lg"
                aria-label="Increase quantity"
              >
                <ChevronRightIcon className="h-5 w-5" />
              </button>
            </div>
            <Button 
              className="flex-1" 
              onClick={handleAddToCart}
              loading={addItem.isLoading}
            >
              <ShoppingBagIcon className="h-5 w-5 mr-2" />
              Add to Cart
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t pt-6 text-center">
            <div>
              <TruckIcon className="mx-auto h-8 w-8 text-gray-400" />
              <p className="mt-2 text-sm font-medium">Free Shipping</p>
              <p className="text-xs text-gray-500">On orders $100+</p>
            </div>
            <div>
              <RotateCcwIcon className="mx-auto h-8 w-8 text-gray-400" />
              <p className="mt-2 text-sm font-medium">Easy Returns</p>
              <p className="text-xs text-gray-500">30-day policy</p>
            </div>
            <div>
              <ShieldCheckIcon className="mx-auto h-8 w-8 text-gray-400" />
              <p className="mt-2 text-sm font-medium">Secure Checkout</p>
              <p className="text-xs text-gray-500">SSL encrypted</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-16">
        <div className="border-b border-gray-200">
          <nav className="flex gap-8" aria-label="Product tabs">
            <TabButton isActive={true}>Description</TabButton>
            <TabButton isActive={false}>Reviews ({product.review_count})</TabButton>
            <TabButton isActive={false}>Shipping & Returns</TabButton>
          </nav>
        </div>

        <div className="mt-8 prose max-w-none">
          <p>{product.description}</p>
        </div>
      </div>
    </div>
  )
}

function TabButton({ isActive, children }) {
  return (
    <button
      className={cn(
        'pb-4 px-1 border-b-2 font-medium text-sm transition-colors',
        isActive ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
      )}
    >
      {children}
    </button>
  )
}

function ProductSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-pulse">
      <div className="grid lg:grid-cols-2 gap-12">
        <div className="space-y-4">
          <div className="aspect-square rounded-xl bg-gray-200" />
          <div className="flex gap-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="w-20 h-20 rounded-lg bg-gray-200" />
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <div className="h-6 bg-gray-200 rounded w-1/4" />
          <div className="h-8 bg-gray-200 rounded w-3/4" />
          <div className="h-10 bg-gray-200 rounded w-1/2" />
          <div className="h-4 bg-gray-200 rounded w-full" />
          <div className="h-4 bg-gray-200 rounded w-3/4" />
          <div className="h-12 bg-gray-200 rounded w-1/3" />
          <div className="grid grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 rounded" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}