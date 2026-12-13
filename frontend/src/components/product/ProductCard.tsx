import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Package } from 'lucide-react'
import type { Product } from '../../types'
import { useCart } from '../../hooks/useCart'
import { useFormatPrice } from '../../hooks/useFormatPrice'
import { useToast } from '../ui/Toast'
import Badge from '../ui/Badge'
import Button from '../ui/Button'

export default function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart()
  const formatPrice = useFormatPrice()
  const { showToast } = useToast()
  const [loading, setLoading] = useState(false)

  const handleAddToCart = async () => {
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

  // The title link is stretched over the whole card so the card is a real, keyboard-focusable link,
  // while the Add to Cart button sits above it and stays independently clickable.
  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md focus-within:ring-2 focus-within:ring-[var(--color-primary)]">
      <div className="flex h-48 items-center justify-center bg-gray-100">
        <Package size={48} className="text-gray-300" aria-hidden />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Badge variant="default" className="self-start">{product.category.name}</Badge>
        <h3 className="line-clamp-2 font-semibold text-gray-900 group-hover:text-[var(--color-primary)]">
          <Link to={`/products/${product.id}`} className="after:absolute after:inset-0 focus:outline-none">
            {product.name}
          </Link>
        </h3>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-lg font-bold text-[var(--color-primary)]">{formatPrice(product.price)}</span>
          <Button size="sm" isLoading={loading} onClick={handleAddToCart} className="relative z-10">
            Add to Cart
          </Button>
        </div>
      </div>
    </div>
  )
}
