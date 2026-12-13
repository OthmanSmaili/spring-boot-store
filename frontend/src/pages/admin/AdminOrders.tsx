import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getOrders } from '../../api/orders'
import { useSettings } from '../../hooks/useSettings'
import Spinner from '../../components/ui/Spinner'
import Badge from '../../components/ui/Badge'

const statusVariant = (s: string) => {
  if (s === 'PAID') return 'success'
  if (s === 'FAILED') return 'danger'
  return 'warning'
}

export default function AdminOrders() {
  const { data: orders, isLoading } = useQuery({ queryKey: ['orders'], queryFn: getOrders })
  const { data: settings } = useSettings()
  const symbol = settings?.currencySymbol ?? '$'

  if (isLoading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Orders</h1>
      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-3 text-left">Order</th>
              <th className="px-4 py-3 text-left">Date</th>
              <th className="px-4 py-3 text-left">Items</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {(orders ?? []).map((order) => (
              <tr key={order.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">#{order.id}</td>
                <td className="px-4 py-3 text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-gray-500">{order.items?.length ?? 0}</td>
                <td className="px-4 py-3"><Badge variant={statusVariant(order.status)}>{order.status}</Badge></td>
                <td className="px-4 py-3 text-right font-semibold">{symbol}{Number(order.totalPrice).toFixed(2)}</td>
                <td className="px-4 py-3 text-right">
                  <Link to={`/account/orders/${order.id}`} className="text-[var(--color-primary)] hover:underline">
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(!orders || orders.length === 0) && (
          <p className="py-12 text-center text-gray-400">No orders yet</p>
        )}
      </div>
    </div>
  )
}
