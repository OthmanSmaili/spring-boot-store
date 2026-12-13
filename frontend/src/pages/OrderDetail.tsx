import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ChevronLeft } from 'lucide-react'
import { getOrder } from '../api/orders'
import { useFormatPrice } from '../hooks/useFormatPrice'
import Spinner from '../components/ui/Spinner'
import OrderStatusBadge from '../components/ui/OrderStatusBadge'
import ProductImage from '../components/product/ProductImage'

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>()
  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => getOrder(Number(id)),
    enabled: !!id,
  })
  const formatPrice = useFormatPrice()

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
        <OrderStatusBadge status={order.status} className="px-3 py-1 text-sm" />
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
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
              <tr key={item.product.id}>
                <td className="px-4 py-3 font-medium text-gray-900">
                  <div className="flex items-center gap-3">
                    <ProductImage src={item.product.mainImageUrl} alt="" iconSize={20} className="h-10 w-10 rounded-md" />
                    <Link to={`/products/${item.product.id}`} className="hover:underline">{item.product.name}</Link>
                  </div>
                </td>
                <td className="px-4 py-3 text-right text-gray-500">{formatPrice(item.product.price)}</td>
                <td className="px-4 py-3 text-right text-gray-500">{item.quantity}</td>
                <td className="px-4 py-3 text-right font-semibold text-gray-900">{formatPrice(item.totalPrice)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t-2 border-gray-200 bg-gray-50">
            <tr>
              <td colSpan={3} className="px-4 py-3 text-right font-bold text-gray-900">Order Total</td>
              <td className="px-4 py-3 text-right text-lg font-bold text-[var(--color-primary)]">
                {formatPrice(order.totalPrice)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}
