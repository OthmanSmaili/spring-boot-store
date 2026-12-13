import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ChevronLeft } from 'lucide-react'
import { getOrder } from '../api/orders'
import { useSettings } from '../hooks/useSettings'
import Spinner from '../components/ui/Spinner'
import Badge from '../components/ui/Badge'

const statusVariant = (s: string) => {
  if (s === 'PAID') return 'success'
  if (s === 'FAILED') return 'danger'
  return 'warning'
}

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>()
  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => getOrder(Number(id)),
    enabled: !!id,
  })
  const { data: settings } = useSettings()
  const symbol = settings?.currencySymbol ?? '$'

  if (isLoading) return <div className="flex justify-center py-24"><Spinner size="lg" /></div>
  if (!order) return <div className="py-24 text-center text-gray-500">Order not found.</div>

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link to="/account/orders" className="mb-6 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900">
        <ChevronLeft size={16} /> Back to Orders
      </Link>

      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Order #{order.id}</h1>
          <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <Badge variant={statusVariant(order.status)} className="text-sm px-3 py-1">
          {order.status}
        </Badge>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-3 text-left">Product</th>
              <th className="px-4 py-3 text-right">Unit Price</th>
              <th className="px-4 py-3 text-right">Qty</th>
              <th className="px-4 py-3 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {order.items.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-3 font-medium text-gray-900">{item.product.name}</td>
                <td className="px-4 py-3 text-right text-gray-500">
                  {symbol}{Number(item.product.price).toFixed(2)}
                </td>
                <td className="px-4 py-3 text-right text-gray-500">{item.quantity}</td>
                <td className="px-4 py-3 text-right font-semibold text-gray-900">
                  {symbol}{(Number(item.product.price) * item.quantity).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t-2 border-gray-200 bg-gray-50">
            <tr>
              <td colSpan={3} className="px-4 py-3 text-right font-bold text-gray-900">Order Total</td>
              <td className="px-4 py-3 text-right text-lg font-bold text-[var(--color-primary)]">
                {symbol}{Number(order.totalPrice).toFixed(2)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}
