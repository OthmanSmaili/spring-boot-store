import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Package } from 'lucide-react'
import type { Product } from '../../types'
import { useCart } from '../../hooks/useCart'
import { useSettings } from '../../hooks/useSettings'
import { useToast } from '../ui/Toast'
import Badge from '../ui/Badge'
import Button from '../ui/Button'

interface Props {
  product: Product
}

export default function ProductCard({ product }: Props) {
  const navigate = useNavigate()
  const { addItem } = useCart()
  const { data: settings } = useSettings()
  const { showToast } = useToast()
  const [loading, setLoading] = useState(false)

  const symbol = settings?.currencySymbol ?? '$'

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation()
    setLoading(true)
    try {
      await addItem(product.id)
      showToast(`${product.name} added to cart`, 'success')
    } catch {
      showToast('Failed to add to cart', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
      onClick={() => navigate(`/products/${product.id}`)}
    >
      <div className="flex h-48 items-center justify-center bg-gray-100">
        <Package size={48} className="text-gray-300" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Badge variant="default">{product.category.name}</Badge>
        <h3 className="line-clamp-2 font-semibold text-gray-900 group-hover:text-[var(--color-primary)]">
          {product.name}
        </h3>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-lg font-bold text-[var(--color-primary)]">
            {symbol}{Number(product.price).toFixed(2)}
          </span>
          <Button size="sm" isLoading={loading} onClick={handleAddToCart}>
            Add to Cart
          </Button>
        </div>
      </div>
    </div>
  )
}
