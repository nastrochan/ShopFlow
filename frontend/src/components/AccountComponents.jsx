import { CalendarIcon, MapPinIcon, CreditCardIcon, TicketIcon, ChevronRightIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { Link } from 'react-router-dom'
import { formatDate, formatPrice, cn } from '../lib/utils'
import { Badge, Button } from '../components/ui'

export function OrderCard({ order }) {
  const statusColors = {
    pending: 'warning',
    confirmed: 'info',
    processing: 'info',
    shipped: 'primary',
    delivered: 'success',
    cancelled: 'danger',
    refunded: 'gray',
  }

  const statusLabels = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    processing: 'Processing',
    shipped: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    refunded: 'Refunded',
  }

  return (
    <Card className="p-6 hover:border-primary-200 transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
        <div className="flex items-center gap-4">
          <div>
            <p className="font-semibold text-gray-900">Order {order.order_number}</p>
            <p className="text-sm text-gray-500">Placed {formatDate(order.created_at)}</p>
          </div>
          <Badge variant={statusColors[order.status] || 'default'}>
            {statusLabels[order.status] || order.status}
          </Badge>
        </div>
        <div className="flex items-center gap-4 text-right sm:text-left">
          <div>
            <p className="text-sm text-gray-500">Total</p>
            <p className="font-bold text-lg text-gray-900">${formatPrice(order.total)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Items</p>
            <p className="font-medium text-gray-900">{order.items?.length || 0}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        {order.items?.slice(0, 3).map((item) => (
          <div key={item.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
            {item.product?.images?.[0]?.url ? (
              <img src={item.product.images[0].url} alt={item.product.name} className="h-12 w-12 object-cover rounded" />
            ) : (
              <div className="h-12 w-12 bg-gray-200 rounded flex items-center justify-center">
                <ShoppingBagIcon className="h-6 w-6 text-gray-400" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{item.product?.name || item.name}</p>
              <p className="text-xs text-gray-500">Qty: {item.quantity} × ${formatPrice(item.unit_price)}</p>
            </div>
          </div>
        ))}
        {order.items?.length > 3 && (
          <div className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg text-sm text-gray-500">
            +{order.items.length - 3} more items
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-100">
        <Link
          to={`/account/orders/${order.id}`}
          className="btn-secondary text-sm flex-1 sm:flex-initial justify-center"
        >
          View Details
          <ChevronRightIcon className="h-4 w-4 ml-2" />
        </Link>
        {order.status === 'delivered' && (
          <button className="btn-ghost text-sm flex-1 sm:flex-initial justify-center">
            Buy Again
          </button>
        )}
        {order.status === 'shipped' && order.tracking_number && (
          <a
            href={`https://tracking.example.com/${order.tracking_number}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost text-sm flex-1 sm:flex-initial justify-center"
          >
            Track Package
          </a>
        )}
      </div>
    </Card>
  )
}

export function AddressCard({ address, onEdit, onDelete, onSetDefault }) {
  return (
    <Card className="p-6 hover:border-primary-200 transition-colors relative">
      {address.is_default && (
        <Badge variant="primary" className="absolute top-4 right-4">
          Default
        </Badge>
      )}
      <address className="not-italic mb-4">
        <p className="font-medium text-gray-900">
          {address.first_name} {address.last_name}
        </p>
        {address.company && <p className="text-gray-600">{address.company}</p>}
        <p className="text-gray-600">{address.address_line_1}</p>
        {address.address_line_2 && <p className="text-gray-600">{address.address_line_2}</p>}
        <p className="text-gray-600">
          {address.city}, {address.state} {address.postal_code}
        </p>
        <p className="text-gray-600 capitalize">{address.country}</p>
        {address.phone && <p className="text-gray-600">{address.phone}</p>}
      </address>
      <div className="flex items-center gap-2">
        {!address.is_default && (
          <Button variant="ghost" size="sm" onClick={() => onSetDefault(address.id)}>
            Set as Default
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={() => onEdit(address)}>
          <PencilIcon className="h-4 w-4 mr-1" /> Edit
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onDelete(address.id)} className="text-red-600 hover:text-red-700">
          <XMarkIcon className="h-4 w-4 mr-1" /> Delete
        </Button>
      </div>
    </Card>
  )
}

import { ShoppingBagIcon, PencilIcon } from '@heroicons/react/24/outline'