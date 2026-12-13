import { Link } from 'react-router-dom'
import { AlertCircle } from 'lucide-react'
import Button from '../components/ui/Button'

export default function CheckoutCancel() {
  return (
    <div className="flex flex-col items-center gap-6 py-24 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-yellow-100">
        <AlertCircle size={48} className="text-yellow-600" />
      </div>
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Payment Cancelled</h1>
        <p className="mt-2 text-gray-600">Your payment was not completed and you have not been charged.</p>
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
