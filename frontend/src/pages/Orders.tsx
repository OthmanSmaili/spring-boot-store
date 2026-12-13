import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ShoppingBag } from 'lucide-react'
import { getOrders } from '../api/orders'
import { useSettings } from '../hooks/useSettings'
import Spinner from '../components/ui/Spinner'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'

const statusVariant = (s: string) => {
  if (s === 'PAID') return 'success'
  if (s === 'FAILED') return 'danger'
  return 'warning'
}

export default function Orders() {
  const { data: orders, isLoading } = useQuery({ queryKey: ['orders'], queryFn: getOrders })
  const { data: settings } = useSettings()
  const symbol = settings?.currencySymbol ?? '$'

  if (isLoading) return <div className="flex justify-center py-24"><Spinner size="lg" /></div>

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="mb-8 text-2xl font-bold text-gray-900">My Orders</h1>

      {!orders || orders.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-16 text-center text-gray-400">
          <ShoppingBag size={48} />
          <p className="text-lg font-medium text-gray-700">No orders yet</p>
          <Link to="/products"><Button>Start Shopping</Button></Link>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3 text-left">Order</th>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">#{order.id}</td>
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={statusVariant(order.status)}>{order.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-gray-900">
                    {symbol}{Number(order.totalPrice).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/account/orders/${order.id}`}
                      className="text-[var(--color-primary)] hover:underline"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
