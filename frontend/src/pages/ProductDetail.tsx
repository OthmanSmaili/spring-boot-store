import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ChevronLeft, Package, Minus, Plus } from 'lucide-react'
import { getProduct } from '../api/products'
import { useCart } from '../hooks/useCart'
import { useFormatPrice } from '../hooks/useFormatPrice'
import { useToast } from '../components/ui/Toast'
import Spinner from '../components/ui/Spinner'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: () => getProduct(Number(id)),
    enabled: !!id,
  })
  const { addItem } = useCart()
  const formatPrice = useFormatPrice()
  const { showToast } = useToast()
  const [qty, setQty] = useState(1)
  const [loading, setLoading] = useState(false)

  const handleAdd = async () => {
    if (!product) return
    setLoading(true)
    try {
      await addItem(product.id, qty)
      showToast(`${qty}× ${product.name} added to cart`, 'success')
    } catch {
      showToast('Failed to add to cart', 'error')
    } finally {
      setLoading(false)
    }
  }

  if (isLoading) {
    return <div className="flex justify-center py-24"><Spinner size="lg" /></div>
  }

  if (!product) {
    return (
      <div className="py-24 text-center text-gray-500">
        <p className="text-lg">Product not found.</p>
        <Link to="/products" className="mt-4 inline-block text-[var(--color-primary)] hover:underline">
          Back to products
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link to="/products" className="mb-6 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900">
        <ChevronLeft size={16} /> Back to Products
      </Link>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        {/* Image */}
        <div className="flex aspect-square items-center justify-center rounded-2xl bg-gray-100">
          <Package size={96} className="text-gray-300" />
        </div>

        {/* Info */}
        <div className="flex flex-col gap-4">
          <Badge variant="default">{product.category.name}</Badge>
          <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
          <p className="text-3xl font-bold text-[var(--color-primary)]">
            {formatPrice(product.price)}
          </p>
          <p className="leading-relaxed text-gray-600">{product.description}</p>

          {/* Quantity */}
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-700">Quantity</span>
            <div className="flex items-center gap-2 rounded-lg border border-gray-300 p-1">
              <button
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="rounded p-1 hover:bg-gray-100"
              >
                <Minus size={14} />
              </button>
              <span className="w-8 text-center text-sm font-medium">{qty}</span>
              <button
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(99, q + 1))}
                className="rounded p-1 hover:bg-gray-100"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          <Button size="lg" isLoading={loading} onClick={handleAdd} className="mt-2">
            Add to Cart
          </Button>
        </div>
      </div>
    </div>
  )
}
