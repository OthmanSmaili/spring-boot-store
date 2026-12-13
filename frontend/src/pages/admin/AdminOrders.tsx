import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getAllOrders } from '../../api/orders'
import { useFormatPrice } from '../../hooks/useFormatPrice'
import Spinner from '../../components/ui/Spinner'
import OrderStatusBadge from '../../components/ui/OrderStatusBadge'

export default function AdminOrders() {
  const { data: orders, isLoading } = useQuery({ queryKey: ['admin-orders'], queryFn: getAllOrders })
  const formatPrice = useFormatPrice()

  if (isLoading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Orders</h1>
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-3 text-left">Order</th>
              <th className="px-4 py-3 text-left">Customer</th>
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
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-900">{order.customerName}</p>
                  <p className="text-xs text-gray-500">{order.customerEmail}</p>
                </td>
                <td className="px-4 py-3 text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-gray-500">{order.items.reduce((n, i) => n + i.quantity, 0)}</td>
                <td className="px-4 py-3"><OrderStatusBadge status={order.status} /></td>
                <td className="px-4 py-3 text-right font-semibold">{formatPrice(order.totalPrice)}</td>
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
