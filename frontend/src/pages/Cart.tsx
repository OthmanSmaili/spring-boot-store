import { Link, useNavigate } from 'react-router-dom'
import { Trash2, Minus, Plus, ShoppingCart } from 'lucide-react'
import { useCart } from '../hooks/useCart'
import { useSettings } from '../hooks/useSettings'
import { useAuthStore } from '../store/authStore'
import { useCartStore } from '../store/cartStore'
import { useToast } from '../components/ui/Toast'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import { useState } from 'react'
import client from '../api/client'

export default function Cart() {
  const { cart, isLoading, updateItem, removeItem } = useCart()
  const { data: settings } = useSettings()
  const { token } = useAuthStore()
  const { cartId } = useCartStore()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [checkingOut, setCheckingOut] = useState(false)

  const symbol = settings?.currencySymbol ?? '$'

  const handleCheckout = async () => {
    if (!token) {
      navigate('/login')
      return
    }
    if (!cartId) return
    setCheckingOut(true)
    try {
      const { data } = await client.post<{ orderId: number; checkoutUrl: string }>('/checkout', { cartId })
      window.location.href = data.checkoutUrl
    } catch {
      showToast('Failed to initiate checkout', 'error')
      setCheckingOut(false)
    }
  }

  if (isLoading) {
    return <div className="flex justify-center py-24"><Spinner size="lg" /></div>
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-6 py-24 text-center text-gray-400">
        <ShoppingCart size={64} />
        <div>
          <p className="text-xl font-semibold text-gray-700">Your cart is empty</p>
          <p className="mt-1 text-sm">Start shopping to add items to your cart</p>
        </div>
        <Link to="/products">
          <Button>Continue Shopping</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Shopping Cart</h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Items */}
        <div className="lg:col-span-2">
          <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
            {cart.items.map((item) => (
              <div key={item.id} className="flex items-center gap-4 p-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-300">
                  <ShoppingCart size={24} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{item.product.name}</p>
                  <p className="text-sm text-gray-500">
                    {symbol}{Number(item.product.price).toFixed(2)} each
                  </p>
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-gray-200 p-1">
                  <button
                    onClick={() => updateItem(item.product.id, Math.max(1, item.quantity - 1))}
                    className="rounded p-1 hover:bg-gray-100"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                  <button
                    onClick={() => updateItem(item.product.id, item.quantity + 1)}
                    className="rounded p-1 hover:bg-gray-100"
                  >
                    <Plus size={12} />
                  </button>
                </div>
                <p className="w-20 text-right font-semibold text-gray-900">
                  {symbol}{Number(item.totalPrice).toFixed(2)}
                </p>
                <button
                  onClick={() => removeItem(item.product.id)}
                  className="p-1 text-gray-400 hover:text-red-600"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 self-start">
          <h2 className="mb-4 font-bold text-gray-900">Order Summary</h2>
          <div className="space-y-3 text-sm">
            {cart.items.map((item) => (
              <div key={item.id} className="flex justify-between text-gray-600">
                <span>{item.product.name} ×{item.quantity}</span>
                <span>{symbol}{Number(item.totalPrice).toFixed(2)}</span>
              </div>
            ))}
            <hr />
            <div className="flex justify-between font-bold text-gray-900 text-base">
              <span>Total</span>
              <span>{symbol}{Number(cart.totalPrice).toFixed(2)}</span>
            </div>
          </div>
          <Button
            className="mt-6 w-full"
            size="lg"
            isLoading={checkingOut}
            onClick={handleCheckout}
          >
            {token ? 'Proceed to Checkout' : 'Login to Checkout'}
          </Button>
        </div>
      </div>
    </div>
  )
}
