import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { 
  HomeIcon, UserIcon, ShoppingBagIcon, HeartIcon, Cog6ToothIcon,
  ArrowRightOnRectangleIcon, ChevronRightIcon, CalendarIcon, 
  MapPinIcon, CreditCardIcon, TicketIcon, XMarkIcon, PencilIcon
} from '@heroicons/react/24/outline'
import { useAuth } from '../contexts/AuthContext'
import api from '../lib/api'
import { Button, Card, Badge, Avatar, Modal, Input } from '../components/ui'
import { formatDate, formatPrice } from '../lib/utils'
import { cn } from '../lib/utils'

const tabs = [
  { id: 'orders', name: 'Orders', icon: ShoppingBagIcon },
  { id: 'addresses', name: 'Addresses', icon: MapPinIcon },
  { id: 'wishlist', name: 'Wishlist', icon: HeartIcon },
  { id: 'settings', name: 'Settings', icon: Cog6ToothIcon },
]

export default function Account() {
  const { user, updateUser, logout } = useAuth()
  const [activeTab, setActiveTab] = useState('orders')
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [editProfileOpen, setEditProfileOpen] = useState(false)

  const { data: orders, isLoading: ordersLoading } = useQuery({
    queryKey: ['userOrders'],
    queryFn: () => api.get('/orders').then(res => res.data.data),
    enabled: !!user,
  })

  const { data: addresses, isLoading: addressesLoading } = useQuery({
    queryKey: ['userAddresses'],
    queryFn: () => api.get('/addresses').then(res => res.data.data),
    enabled: !!user,
  })

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const handleDeleteAccount = async () => {
    try {
      await api.delete('/user')
      logout()
      navigate('/')
    } catch (err) {
      console.error(err)
      alert('Failed to delete account')
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="lg:w-64 flex-shrink-0">
          <Card className="p-6">
            <div className="flex items-center gap-4 mb-6">
              <Avatar size="xl" name={user?.name} src={user?.avatar} />
              <div>
                <h2 className="font-semibold text-gray-900">{user?.name}</h2>
                <p className="text-sm text-gray-500">{user?.email}</p>
              </div>
            </div>

            <nav className="space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    activeTab === tab.id
                      ? 'bg-primary-50 text-primary-600'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  )}
                >
                  <tab.icon className="h-5 w-5" />
                  {tab.name}
                </button>
              ))}
            </nav>

            <div className="mt-6 pt-6 border-t border-gray-100">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
              >
                <ArrowRightOnRectangleIcon className="h-5 w-5" />
                Sign Out
              </button>
            </div>
          </Card>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-6">My Orders</h1>
              {ordersLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <Card key={i} className="animate-pulse">
                      <div className="h-20 bg-gray-200 rounded" />
                    </Card>
                  ))}
                </div>
              ) : orders?.length === 0 ? (
                <Card className="py-12 text-center">
                  <ShoppingBagIcon className="mx-auto h-12 w-12 text-gray-300" />
                  <h3 className="mt-4 text-lg font-medium text-gray-900">No orders yet</h3>
                  <p className="mt-2 text-gray-500">When you place an order, it will appear here.</p>
                  <Button className="mt-6" onClick={() => navigate('/products')}>
                    Start Shopping
                  </Button>
                </Card>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <OrderCard key={order.id} order={order} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Addresses Tab */}
          {activeTab === 'addresses' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Addresses</h1>
                <Button onClick={() => setShowAddressModal(true)}>Add Address</Button>
              </div>
              {addressesLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <Card key={i} className="animate-pulse"><div className="h-24 bg-gray-200 rounded" /></Card>
                  ))}
                </div>
              ) : addresses?.length === 0 ? (
                <Card className="py-12 text-center">
                  <MapPinIcon className="mx-auto h-12 w-12 text-gray-300" />
                  <h3 className="mt-4 text-lg font-medium text-gray-900">No saved addresses</h3>
                  <p className="mt-2 text-gray-500">Add an address to speed up checkout.</p>
                  <Button className="mt-6" onClick={() => setShowAddressModal(true)}>Add Address</Button>
                </Card>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {addresses.map((address) => (
                    <AddressCard key={address.id} address={address} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Wishlist Tab */}
          {activeTab === 'wishlist' && (
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-6">My Wishlist</h1>
              <Card className="py-12 text-center">
                <HeartIcon className="mx-auto h-12 w-12 text-gray-300" />
                <h3 className="mt-4 text-lg font-medium text-gray-900">Your wishlist is empty</h3>
                <p className="mt-2 text-gray-500">Save items you love for later.</p>
                <Button className="mt-6" onClick={() => navigate('/products')}>Browse Products</Button>
              </Card>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-6">Account Settings</h1>
              
              <Card className="mb-6 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Profile</h2>
                <div className="space-y-4 max-w-md">
                  <Input label="Full Name" value={user?.name} onChange={(e) => updateUser({ name: e.target.value })} />
                  <Input label="Email" type="email" value={user?.email} disabled />
                  <Input label="Phone" value={user?.phone} onChange={(e) => updateUser({ phone: e.target.value })} />
                </div>
              </Card>

              <Card className="mb-6 p-6 border-red-200">
                <h2 className="text-lg font-semibold text-red-600 mb-4">Danger Zone</h2>
                <p className="text-gray-600 mb-4">Once you delete your account, there is no going back. Please be certain.</p>
                <Button variant="danger" onClick={() => setDeleteModalOpen(true)}>
                  Delete Account
                </Button>
              </Card>
            </div>
          )}
        </main>
      </div>

      {/* Delete Account Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Account"
        size="md"
      >
        <p className="text-gray-600 mb-6">Are you sure you want to delete your account? This action cannot be undone.</p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setDeleteModalOpen(false)}>Cancel</Button>
          <Button variant="danger" onClick={handleDeleteAccount}>Delete Account</Button>
        </div>
      </Modal>
    </div>
  )
}

function OrderCard({ order }) {
  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700',
    confirmed: 'bg-blue-100 text-blue-700',
    processing: 'bg-purple-100 text-purple-700',
    shipped: 'bg-indigo-100 text-indigo-700',
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-gray-100 text-gray-700',
    refunded: 'bg-red-100 text-red-700',
  }

  return (
    <Card className="p-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div>
            <p className="font-semibold text-gray-900">Order #{order.order_number}</p>
            <p className="text-sm text-gray-500">Placed on {formatDate(order.created_at)}</p>
          </div>
          <span className={cn('badge', statusColors[order.status] || 'bg-gray-100 text-gray-700')}>
            {order.status}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="font-semibold text-gray-900">${formatPrice(order.total)}</p>
            <p className="text-sm text-gray-500">{order.items?.length} items</p>
          </div>
          <Button variant="outline" size="sm">View Details</Button>
        </div>
      </div>
    </Card>
  )
}

function AddressCard({ address }) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <p className="font-medium text-gray-900">{address.first_name} {address.last_name}</p>
            {address.is_default && <Badge variant="primary">Default</Badge>}
          </div>
          <address className="mt-2 text-sm text-gray-600 not-italic">
            <p>{address.address_line_1}</p>
            {address.address_line_2 && <p>{address.address_line_2}</p>}
            <p>{address.city}, {address.state} {address.postal_code}</p>
            <p>{address.country}</p>
            {address.phone && <p>Phone: {address.phone}</p>}
          </address>
        </div>
        <div className="flex flex-col gap-2 ml-4">
          <Button variant="ghost" size="sm"><PencilIcon className="h-4 w-4" /> Edit</Button>
          <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
            <XMarkIcon className="h-4 w-4" /> Delete
          </Button>
        </div>
      </div>
    </Card>
  )
}

import { navigate } from 'react-router-dom'