import { useState, useMemo } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plus, Pencil, Trash2, X } from 'lucide-react'
import { getProducts, createProduct, updateProduct, deleteProduct } from '../../api/products'
import { useSettings } from '../../hooks/useSettings'
import { useToast } from '../../components/ui/Toast'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Spinner from '../../components/ui/Spinner'
import type { Product } from '../../types'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().min(1, 'Description is required'),
  price: z.coerce.number().min(0.01, 'Price must be greater than 0'),
  categoryId: z.coerce.number().min(1, 'Category is required'),
})
type FormData = z.infer<typeof schema>

export default function AdminProducts() {
  const { data: products, isLoading } = useQuery({ queryKey: ['products'], queryFn: () => getProducts() })
  const { data: settings } = useSettings()
  const { showToast } = useToast()
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState<Product | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const symbol = settings?.currencySymbol ?? '$'

  const categories = useMemo(
    () => Array.from(new Map((products ?? []).map((p) => [p.category.id, p.category])).values()),
    [products]
  )

  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const openAdd = () => {
    setEditing(null)
    reset()
    setModalOpen(true)
  }

  const openEdit = (p: Product) => {
    setEditing(p)
    setValue('name', p.name)
    setValue('description', p.description)
    setValue('price', p.price)
    setValue('categoryId', p.category.id)
    setModalOpen(true)
  }

  const onSubmit = async (data: FormData) => {
    try {
      if (editing) {
        await updateProduct(editing.id, data)
        showToast('Product updated', 'success')
      } else {
        await createProduct(data)
        showToast('Product created', 'success')
      }
      queryClient.invalidateQueries({ queryKey: ['products'] })
      setModalOpen(false)
    } catch {
      showToast('Failed to save product', 'error')
    }
  }

  const handleDelete = async (p: Product) => {
    if (!confirm(`Delete "${p.name}"?`)) return
    try {
      await deleteProduct(p.id)
      showToast('Product deleted', 'success')
      queryClient.invalidateQueries({ queryKey: ['products'] })
    } catch {
      showToast('Failed to delete product', 'error')
    }
  }

  if (isLoading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Products</h1>
        <Button onClick={openAdd} size="sm">
          <Plus size={16} /> Add Product
        </Button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-3 text-left">ID</th>
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-right">Price</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {(products ?? []).map((p) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-500">#{p.id}</td>
                <td className="px-4 py-3 font-medium text-gray-900">{p.name}</td>
                <td className="px-4 py-3 text-gray-500">{p.category.name}</td>
                <td className="px-4 py-3 text-right font-semibold">{symbol}{Number(p.price).toFixed(2)}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => openEdit(p)} className="p-1 text-gray-400 hover:text-[var(--color-primary)]">
                      <Pencil size={16} />
                    </button>
                    <button onClick={() => handleDelete(p)} className="p-1 text-gray-400 hover:text-red-600">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">{editing ? 'Edit Product' : 'Add Product'}</h2>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
              <Input label="Name" error={errors.name?.message} {...register('name')} />
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">Description</label>
                <textarea
                  rows={3}
                  className={`rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] ${errors.description ? 'border-red-500' : 'border-gray-300'}`}
                  {...register('description')}
                />
                {errors.description && <p className="text-xs text-red-600">{errors.description.message}</p>}
              </div>
              <Input label="Price" type="number" step="0.01" error={errors.price?.message} {...register('price')} />
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-gray-700">Category</label>
                <select
                  className={`rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] ${errors.categoryId ? 'border-red-500' : 'border-gray-300'}`}
                  {...register('categoryId')}
                >
                  <option value="">Select category…</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                {errors.categoryId && <p className="text-xs text-red-600">{errors.categoryId.message}</p>}
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="secondary" className="flex-1" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="flex-1" isLoading={isSubmitting}>
                  {editing ? 'Save Changes' : 'Create Product'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
