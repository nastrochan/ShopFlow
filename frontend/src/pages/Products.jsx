import { useQuery, useInfiniteQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { ChevronLeftIcon, ChevronRightIcon, XMarkIcon, FunnelIcon } from '@heroicons/react/24/outline'
import { useState } from 'react'
import api from '../lib/api'
import { Button, Card, Badge, Input, Select } from '../components/ui'
import { cn } from '../lib/utils'

const sortOptions = [
  { value: 'created_at_desc', label: 'Newest' },
  { value: 'created_at_asc', label: 'Oldest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'name_asc', label: 'Name: A-Z' },
  { value: 'name_desc', label: 'Name: Z-A' },
]

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [showFilters, setShowFilters] = useState(false)
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'created_at_desc')

  const category = searchParams.get('category') || ''
  const search = searchParams.get('search') || ''
  const minPrice = searchParams.get('min_price') || ''
  const maxPrice = searchParams.get('max_price') || ''

  const fetchProducts = async ({ pageParam = 1 }) => {
    const params = new URLSearchParams({
      page: pageParam.toString(),
      per_page: '12',
      sort_by: sortBy.split('_')[0],
      sort_order: sortBy.split('_')[1],
    })
    if (category) params.append('category', category)
    if (search) params.append('search', search)
    if (minPrice) params.append('min_price', minPrice)
    if (maxPrice) params.append('max_price', maxPrice)

    const response = await api.get(`/products?${params.toString()}`)
    return response.data
  }

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useInfiniteQuery({
    queryKey: ['products', { category, search, minPrice, maxPrice, sortBy }],
    queryFn: fetchProducts,
    getNextPageParam: (lastPage) => {
      if (lastPage.meta.current_page < lastPage.meta.last_page) {
        return lastPage.meta.current_page + 1
      }
      return undefined
    },
  })

  const products = data?.pages.flatMap(page => page.data) || []

  const handleSortChange = (value) => {
    setSortBy(value)
    const params = new URLSearchParams(searchParams)
    params.set('sort', value)
    setSearchParams(params)
  }

  const handleFilterChange = (key, value) => {
    const params = new URLSearchParams(searchParams)
    if (value) params.set(key, value)
    else params.delete(key)
    params.delete('page')
    setSearchParams(params)
  }

  const clearFilters = () => {
    setSearchParams({})
    setSortBy('created_at_desc')
  }

  const hasActiveFilters = category || search || minPrice || maxPrice

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <div className="aspect-square bg-gray-200 rounded-lg mb-4" />
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
            <div className="h-4 bg-gray-200 rounded w-1/2" />
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          {category ? `Category: ${category}` : search ? `Search: "${search}"` : 'All Products'}
        </h1>
        <p className="mt-1 text-gray-500">{products.length} products found</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="lg:w-64 flex-shrink-0">
          <div className="sticky top-24 space-y-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900">Filters</h2>
                {hasActiveFilters && (
                  <button onClick={clearFilters} className="text-sm text-primary-600 hover:text-primary-700">
                    Clear all
                  </button>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <label className="label">Price Range</label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      placeholder="Min"
                      value={minPrice}
                      onChange={(e) => handleFilterChange('min_price', e.target.value)}
                      className="w-24"
                    />
                    <span className="text-gray-400">-</span>
                    <Input
                      type="number"
                      placeholder="Max"
                      value={maxPrice}
                      onChange={(e) => handleFilterChange('max_price', e.target.value)}
                      className="w-24"
                    />
                  </div>
                </div>

                <div>
                  <label className="label">Sort By</label>
                  <Select
                    value={sortBy}
                    onChange={(e) => handleSortChange(e.target.value)}
                    options={sortOptions}
                  />
                </div>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex-1">
          {products.length === 0 ? (
            <div className="text-center py-16">
              <FunnelIcon className="mx-auto h-12 w-12 text-gray-300" />
              <h3 className="mt-4 text-lg font-medium text-gray-900">No products found</h3>
              <p className="mt-2 text-gray-500">Try adjusting your filters or search terms</p>
              <Button onClick={clearFilters} className="mt-4">Clear Filters</Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {hasNextPage && (
                <div className="mt-8 text-center">
                  <Button
                    variant="secondary"
                    onClick={() => fetchNextPage()}
                    disabled={isFetchingNextPage}
                    loading={isFetchingNextPage}
                  >
                    Load More
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function ProductCard({ product }) {
  return (
    <Link to={`/products/${product.slug}`} className="group">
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
  )
}

import Link from 'react-router-dom'
import { SparklesIcon } from '@heroicons/react/24/outline'