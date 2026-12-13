import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Package, ShoppingBag, Users } from 'lucide-react'
import { getProducts } from '../../api/products'
import { getOrders } from '../../api/orders'
import { getAllUsers } from '../../api/users'
import Spinner from '../../components/ui/Spinner'

export default function AdminDashboard() {
  const { data: products, isLoading: loadingProducts } = useQuery({ queryKey: ['products'], queryFn: () => getProducts() })
  const { data: orders, isLoading: loadingOrders } = useQuery({ queryKey: ['orders'], queryFn: getOrders })
  const { data: users, isLoading: loadingUsers } = useQuery({ queryKey: ['users'], queryFn: getAllUsers })

  const stats = [
    { label: 'Total Products', value: products?.length, icon: Package, to: '/admin/products', color: 'bg-blue-50 text-blue-600', loading: loadingProducts },
    { label: 'Total Orders', value: orders?.length, icon: ShoppingBag, to: '/admin/orders', color: 'bg-green-50 text-green-600', loading: loadingOrders },
    { label: 'Total Users', value: users?.length, icon: Users, to: '/admin/users', color: 'bg-purple-50 text-purple-600', loading: loadingUsers },
  ]

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Dashboard</h1>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, to, color, loading }) => (
          <Link key={label} to={to} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md transition">
            <div className={`mb-4 inline-flex rounded-lg p-3 ${color}`}>
              <Icon size={24} />
            </div>
            <p className="text-sm text-gray-500">{label}</p>
            {loading ? (
              <Spinner size="sm" className="mt-1" />
            ) : (
              <p className="mt-1 text-3xl font-bold text-gray-900">{value ?? 0}</p>
            )}
          </Link>
        ))}
      </div>
    </div>
  )
}
