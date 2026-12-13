import { useEffect, useRef, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import Spinner from '../components/ui/Spinner'
import client, { apiErrorMessage } from '../api/client'

export default function Checkout() {
  const cartId = useCartStore((s) => s.cartId)
  const [error, setError] = useState<string | null>(null)
  // Each POST creates an order, so never send it twice (StrictMode double-runs effects in dev).
  const started = useRef(false)

  useEffect(() => {
    if (!cartId || started.current) return
    started.current = true
    client
      .post<{ orderId: number; checkoutUrl: string }>('/checkout', { cartId })
      .then(({ data }) => window.location.assign(data.checkoutUrl))
      .catch((e) => setError(apiErrorMessage(e, 'Failed to create checkout session. Please try again.')))
  }, [cartId])

  if (!cartId) return <Navigate to="/cart" replace />

  if (error) {
    return (
      <div className="flex flex-col items-center gap-4 py-24 text-center">
        <p className="text-red-600">{error}</p>
        <Link to="/cart" className="text-[var(--color-primary)] underline">
          Back to Cart
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-4 py-24">
      <Spinner size="lg" />
      <p className="text-gray-600">Redirecting to secure checkout…</p>
    </div>
  )
}
