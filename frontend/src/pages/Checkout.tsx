import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import { useToast } from '../components/ui/Toast'
import Spinner from '../components/ui/Spinner'
import client from '../api/client'

export default function Checkout() {
  const { cartId } = useCartStore()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!cartId) {
      navigate('/cart')
      return
    }

    client
      .post<{ orderId: number; checkoutUrl: string }>('/checkout', { cartId })
      .then(({ data }) => {
        window.location.href = data.checkoutUrl
      })
      .catch(() => {
        setError('Failed to create checkout session. Please try again.')
        showToast('Checkout failed', 'error')
      })
  }, [cartId, navigate, showToast])

  if (error) {
    return (
      <div className="flex flex-col items-center gap-4 py-24 text-center">
        <p className="text-red-600">{error}</p>
        <button onClick={() => navigate('/cart')} className="text-[var(--color-primary)] underline">
          Back to Cart
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-4 py-24">
      <Spinner size="lg" />
      <p className="text-gray-600">Redirecting to checkout…</p>
    </div>
  )
}
