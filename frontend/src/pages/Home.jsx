import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRightIcon, SparklesIcon, TruckIcon, ShieldCheckIcon, CurrencyDollarIcon } from '@heroicons/react/24/outline'
import api from '../lib/api'
import { Button, Card, Badge } from '../components/ui'

const features = [
  { name: 'Free Shipping', description: 'On orders over $100', icon: TruckIcon },
  { name: 'Secure Payment', description: '100% secure checkout', icon: ShieldCheckIcon },
  { name: 'Best Prices', description: 'Guaranteed low prices', icon: CurrencyDollarIcon },
  { name: 'Easy Returns', description: '30-day return policy', icon: ArrowRightIcon },
]

const categories = [
  { name: 'Electronics', slug: 'electronics', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400', productCount: 120 },
  { name: 'Fashion', slug: 'fashion', image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400', productCount: 340 },
  { name: 'Home & Garden', slug: 'home-garden', image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400', productCount: 89 },
  { name: 'Sports', slug: 'sports', image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=400', productCount: 56 },
  { name: 'Beauty', slug: 'beauty', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400', productCount: 78 },
  { name: 'Toys', slug: 'toys', image: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=400', productCount: 45 },
]

export default function Home() {
  const { data: featuredProducts } = useQuery({
    queryKey: ['featuredProducts'],
    queryFn: () => api.get('/products/featured?limit=8').then(res => res.data.data),
  })

  return (
    <div className="space-y-16">
      <section className="relative bg-gradient-to-br from-primary-600 to-primary-800 text-white rounded-2xl overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200')] bg-cover bg-center opacity-10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="max-w-2xl">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
              Shop Smart, <span className="text-primary-100">Save More</span>
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-primary-100">
              Discover thousands of products at unbeatable prices. Fast shipping, easy returns, and exceptional customer service.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <Link to="/products" className="btn bg-white text-primary-600 hover:bg-primary-50 text-lg px-8 py-3">
                Shop Now
                <ArrowRightIcon className="ml-2 h-5 w-5" />
              </Link>
              <Link to="/products?category=new" className="btn border-2 border-white text-white hover:bg-primary-700 text-lg px-8 py-3">
                New Arrivals
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Featured Products</h2>
            <p className="text-gray-500">Handpicked just for you</p>
          </div>
          <Link to="/products" className="text-primary-600 hover:text-primary-700 font-medium">
            View All <ArrowRightIcon className="ml-1 h-4 w-4 inline" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts?.map((product) => (
            <Link key={product.id} to={`/products/${product.slug}`} className="group">
              <Card className="h-full hover:border-primary-300 transition-colors">
                <div className="aspect-square relative overflow-hidden rounded-lg bg-gray-100">
                  {product.primary_image ? (
                    <img
                      src={product.primary_image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <SparklesIcon className="h-12 w-12" />
                    </div>
                  )}
                  {product.discount_percentage && (
                    <Badge className="absolute top-3 left-3 bg-red-600 text-white">
                      -{product.discount_percentage}%
                    </Badge>
                  )}
                </div>
                <div className="mt-4">
                  <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 line-clamp-1">
                    {product.name}
                  </h3>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-lg font-bold text-primary-600">${product.price}</span>
                    {product.compare_at_price && (
                      <span className="text-sm text-gray-400 line-through">${product.compare_at_price}</span>
                    )}
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-gray-900">Shop by Category</h2>
            <p className="mt-2 text-gray-500">Explore our wide range of products</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category) => (
              <Link key={category.slug} to={`/products?category=${category.slug}`} className="group">
                <div className="aspect-square relative overflow-hidden rounded-xl bg-gray-100">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                    <h3 className="font-semibold">{category.name}</h3>
                    <p className="text-sm opacity-90">{category.productCount} products</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {features.map((feature) => (
            <div key={feature.name} className="text-center p-6">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-100 text-primary-600">
                <feature.icon className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-semibold text-gray-900">{feature.name}</h3>
              <p className="mt-1 text-sm text-gray-500">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-primary-600 rounded-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-white">
          <h2 className="text-3xl font-bold">Join Our Newsletter</h2>
          <p className="mt-2 text-primary-100 max-w-xl mx-auto">
            Get the latest updates on new products and upcoming sales
          </p>
          <form className="mt-8 flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-primary-200 focus:outline-none focus:ring-2 focus:ring-white"
            />
            <Button className="bg-white text-primary-600 hover:bg-primary-50 whitespace-nowrap">
              Subscribe
            </Button>
          </form>
        </div>
      </section>
    </div>
  )
}