import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Trash2, Minus, Plus, ShoppingCart } from 'lucide-react'
import { useCart } from '../hooks/useCart'
import { useFormatPrice } from '../hooks/useFormatPrice'
import { useAuthStore } from '../store/authStore'
import { useToast } from '../components/ui/Toast'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'

export default function Cart() {
  const { cart, isLoading, updateItem, removeItem } = useCart()
  const formatPrice = useFormatPrice()
  const isLoggedIn = useAuthStore((s) => !!s.token)
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [busyProductId, setBusyProductId] = useState<number | null>(null)

  const run = async (productId: number, action: () => Promise<void>) => {
    setBusyProductId(productId)
    try {
      await action()
    } catch {
      showToast('Could not update your cart', 'error')
    } finally {
      setBusyProductId(null)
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
        <div className="lg:col-span-2">
          <ul className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
            {cart.items.map((item) => {
              const busy = busyProductId === item.product.id
              return (
                <li key={item.product.id} className={`flex items-center gap-4 p-4 ${busy ? 'opacity-60' : ''}`}>
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-300">
                    <ShoppingCart size={24} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link to={`/products/${item.product.id}`} className="block truncate font-medium text-gray-900 hover:underline">
                      {item.product.name}
                    </Link>
                    <p className="text-sm text-gray-500">{formatPrice(item.product.price)} each</p>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-gray-200 p-1">
                    <button
                      aria-label={`Decrease quantity of ${item.product.name}`}
                      disabled={busy || item.quantity <= 1}
                      onClick={() => run(item.product.id, () => updateItem(item.product.id, item.quantity - 1))}
                      className="rounded p-1 hover:bg-gray-100 disabled:opacity-40"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="w-6 text-center text-sm font-medium" aria-live="polite">{item.quantity}</span>
                    <button
                      aria-label={`Increase quantity of ${item.product.name}`}
                      disabled={busy}
                      onClick={() => run(item.product.id, () => updateItem(item.product.id, item.quantity + 1))}
                      className="rounded p-1 hover:bg-gray-100 disabled:opacity-40"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                  <p className="w-20 text-right font-semibold text-gray-900">{formatPrice(item.totalPrice)}</p>
                  <button
                    aria-label={`Remove ${item.product.name}`}
                    disabled={busy}
                    onClick={() => run(item.product.id, () => removeItem(item.product.id))}
                    className="p-1 text-gray-400 hover:text-red-600"
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              )
            })}
          </ul>
          <Link to="/products" className="mt-4 inline-block text-sm text-gray-500 hover:text-gray-900">
            ← Continue shopping
          </Link>
        </div>

        <div className="self-start rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-4 font-bold text-gray-900">Order Summary</h2>
          <div className="space-y-3 text-sm">
            {cart.items.map((item) => (
              <div key={item.product.id} className="flex justify-between gap-4 text-gray-600">
                <span className="truncate">{item.product.name} ×{item.quantity}</span>
                <span>{formatPrice(item.totalPrice)}</span>
              </div>
            ))}
            <hr />
            <div className="flex justify-between text-base font-bold text-gray-900">
              <span>Total</span>
              <span>{formatPrice(cart.totalPrice)}</span>
            </div>
          </div>
          <Button className="mt-6 w-full" size="lg" onClick={() => navigate('/checkout')}>
            {isLoggedIn ? 'Proceed to Checkout' : 'Sign in to Checkout'}
          </Button>
        </div>
      </div>
    </div>
  )
}
