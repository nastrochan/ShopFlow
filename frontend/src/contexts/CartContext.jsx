import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../lib/api'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sessionId] = useState(() => {
    let id = localStorage.getItem('cart_session_id')
    if (!id) {
      id = crypto.randomUUID()
      localStorage.setItem('cart_session_id', id)
    }
    return id
  })

  const fetchCart = useCallback(async () => {
    try {
      const headers = {}
      const token = localStorage.getItem('auth_token')
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }
      headers['X-Session-ID'] = sessionId
      
      const response = await api.get('/cart', { headers })
      setCart(response.data.data)
    } catch {
      setCart({ items: [], subtotal: 0, total_quantity: 0 })
    } finally {
      setLoading(false)
    }
  }, [sessionId])

  useEffect(() => {
    fetchCart()
  }, [fetchCart])

  const addItem = async (productId, quantity = 1, variantId = null) => {
    const token = localStorage.getItem('auth_token')
    const headers = { 'X-Session-ID': sessionId }
    if (token) headers['Authorization'] = `Bearer ${token}`
    
    const response = await api.post('/cart/add', { product_id: productId, quantity, variant_id: variantId }, { headers })
    setCart(response.data.data)
    return response.data
  }

  const updateItem = async (itemId, quantity) => {
    const token = localStorage.getItem('auth_token')
    const headers = { 'X-Session-ID': sessionId }
    if (token) headers['Authorization'] = `Bearer ${token}`
    
    const response = await api.put(`/cart/${itemId}`, { quantity }, { headers })
    setCart(response.data.data)
    return response.data
  }

  const removeItem = async (itemId) => {
    const token = localStorage.getItem('auth_token')
    const headers = { 'X-Session-ID': sessionId }
    if (token) headers['Authorization'] = `Bearer ${token}`
    
    const response = await api.delete(`/cart/${itemId}`, { headers })
    setCart(response.data.data)
    return response.data
  }

  const clearCart = async () => {
    const token = localStorage.getItem('auth_token')
    const headers = { 'X-Session-ID': sessionId }
    if (token) headers['Authorization'] = `Bearer ${token}`
    
    await api.delete('/cart', { headers })
    setCart({ items: [], subtotal: 0, total_quantity: 0 })
  }

  const applyCoupon = async (code) => {
    const token = localStorage.getItem('auth_token')
    const headers = { 'X-Session-ID': sessionId }
    if (token) headers['Authorization'] = `Bearer ${token}`
    
    const response = await api.post('/cart/coupon', { code }, { headers })
    setCart(response.data.data)
    return response.data
  }

  const removeCoupon = async () => {
    const token = localStorage.getItem('auth_token')
    const headers = { 'X-Session-ID': sessionId }
    if (token) headers['Authorization'] = `Bearer ${token}`
    
    const response = await api.delete('/cart/coupon', { headers })
    setCart(response.data.data)
    return response.data
  }

  const value = {
    cart,
    loading,
    sessionId,
    addItem,
    updateItem,
    removeItem,
    clearCart,
    applyCoupon,
    removeCoupon,
    refreshCart: fetchCart,
    itemCount: cart?.total_quantity || 0,
    subtotal: cart?.subtotal || 0,
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}