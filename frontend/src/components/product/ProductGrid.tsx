import type { Product } from '../../types'
import ProductCard from './ProductCard'
import Spinner from '../ui/Spinner'
import { Package } from 'lucide-react'

interface Props {
  products?: Product[]
  isLoading?: boolean
}

export default function ProductGrid({ products, isLoading }: Props) {
  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size="lg" />
      </div>
    )
  }

  if (!products || products.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-gray-400">
        <Package size={48} />
        <p className="text-lg font-medium">No products found</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  )
}
