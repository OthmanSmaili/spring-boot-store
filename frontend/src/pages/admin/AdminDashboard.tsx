import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Package, ShoppingBag, Users, DollarSign } from 'lucide-react'
import { getProducts } from '../../api/products'
import { getAllOrders } from '../../api/orders'
import { getAllUsers } from '../../api/users'
import { useFormatPrice } from '../../hooks/useFormatPrice'
import Spinner from '../../components/ui/Spinner'

export default function AdminDashboard() {
  const products = useQuery({ queryKey: ['products'], queryFn: getProducts })
  const orders = useQuery({ queryKey: ['admin-orders'], queryFn: getAllOrders })
  const users = useQuery({ queryKey: ['users'], queryFn: getAllUsers })
  const formatPrice = useFormatPrice()

  const revenue = (orders.data ?? [])
    .filter((o) => o.status === 'PAID')
    .reduce((sum, o) => sum + Number(o.totalPrice), 0)

  const stats = [
    { label: 'Revenue (paid)', value: formatPrice(revenue), icon: DollarSign, to: '/admin/orders', color: 'bg-amber-50 text-amber-600', loading: orders.isLoading },
    { label: 'Orders', value: orders.data?.length ?? 0, icon: ShoppingBag, to: '/admin/orders', color: 'bg-green-50 text-green-600', loading: orders.isLoading },
    { label: 'Products', value: products.data?.length ?? 0, icon: Package, to: '/admin/products', color: 'bg-blue-50 text-blue-600', loading: products.isLoading },
    { label: 'Users', value: users.data?.length ?? 0, icon: Users, to: '/admin/users', color: 'bg-purple-50 text-purple-600', loading: users.isLoading },
  ]

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Dashboard</h1>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, to, color, loading }) => (
          <Link key={label} to={to} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md">
            <div className={`mb-4 inline-flex rounded-lg p-3 ${color}`}>
              <Icon size={24} />
            </div>
            <p className="text-sm text-gray-500">{label}</p>
            {loading ? (
              <Spinner size="sm" className="mt-1" />
            ) : (
              <p className="mt-1 text-3xl font-bold text-gray-900">{value}</p>
            )}
          </Link>
        ))}
      </div>
    </div>
  )
}
