import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle } from 'lucide-react'
import { useCartStore } from '../store/cartStore'
import Button from '../components/ui/Button'

export default function CheckoutSuccess() {
  const [params] = useSearchParams()
  const orderId = params.get('orderId')
  const { clearCartId } = useCartStore()

  useEffect(() => {
    clearCartId()
  }, [clearCartId])

  return (
    <div className="flex flex-col items-center gap-6 py-24 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
        <CheckCircle size={48} className="text-green-600" />
      </div>
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Order Placed Successfully!</h1>
        {orderId && <p className="mt-1 text-gray-500">Order #{orderId}</p>}
        <p className="mt-2 text-gray-600">Thank you for your purchase. You'll receive a confirmation soon.</p>
      </div>
      <div className="flex gap-4">
        <Link to="/account/orders">
          <Button variant="secondary">View Orders</Button>
        </Link>
        <Link to="/products">
          <Button>Continue Shopping</Button>
        </Link>
      </div>
    </div>
  )
}
