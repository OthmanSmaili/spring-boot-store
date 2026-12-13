import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plus, Pencil, Trash2, X } from 'lucide-react'
import {
  getProducts, createProduct, updateProduct, deleteProduct, getCategories, createCategory, uploadProductImage,
} from '../../api/products'
import { apiErrorMessage } from '../../api/client'
import { useFormatPrice } from '../../hooks/useFormatPrice'
import { useToast } from '../../components/ui/Toast'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Spinner from '../../components/ui/Spinner'
import ProductImage from '../../components/product/ProductImage'
import ProductImagesField, { type QueuedImage } from '../../components/admin/ProductImagesField'
import type { Product, ProductImage as SavedImage } from '../../types'

const schema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(255),
  description: z.string().trim().min(1, 'Description is required'),
  price: z.coerce.number().min(0.01, 'Price must be greater than 0'),
  categoryId: z.coerce.number({ invalid_type_error: 'Category is required' }).min(1, 'Category is required'),
})
type FormData = z.infer<typeof schema>

export default function AdminProducts() {
  const { data: products, isLoading } = useQuery({ queryKey: ['products'], queryFn: getProducts })
  const { data: categories = [] } = useQuery({ queryKey: ['categories'], queryFn: getCategories })
  const formatPrice = useFormatPrice()
  const { showToast } = useToast()
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState<Product | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [newCategory, setNewCategory] = useState('')
  const [addingCategory, setAddingCategory] = useState(false)
  const [images, setImages] = useState<SavedImage[]>([])
  const [queued, setQueued] = useState<QueuedImage[]>([])

  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  // Select a newly created category once its <option> has rendered.
  const [pendingCategoryId, setPendingCategoryId] = useState<number | null>(null)
  useEffect(() => {
    if (pendingCategoryId && categories.some((c) => c.id === pendingCategoryId)) {
      setValue('categoryId', pendingCategoryId, { shouldValidate: true })
      setPendingCategoryId(null)
    }
  }, [categories, pendingCategoryId, setValue])

  const discardQueued = () => {
    queued.forEach((q) => URL.revokeObjectURL(q.previewUrl))
    setQueued([])
  }

  const openAdd = () => {
    setEditing(null)
    discardQueued()
    reset({ name: '', description: '', price: undefined, categoryId: undefined })
    setModalOpen(true)
  }

  const openEdit = (p: Product) => {
    setEditing(p)
    setImages(p.images)
    reset({ name: p.name, description: p.description ?? '', price: Number(p.price), categoryId: p.category.id })
    setModalOpen(true)
  }

  const closeModal = () => {
    discardQueued()
    setModalOpen(false)
  }

  // Upload images picked before the product existed, in order. Returns how many failed.
  const uploadQueued = async (productId: number) => {
    let failed = 0
    for (const q of queued) {
      try {
        await uploadProductImage(productId, q.image.blob, q.image.filename)
      } catch {
        failed++
      }
    }
    return failed
  }

  const onSubmit = async (data: FormData) => {
    try {
      if (editing) {
        await updateProduct(editing.id, data)
        showToast('Product updated', 'success')
      } else {
        const created = await createProduct(data)
        const failed = await uploadQueued(created.id)
        if (failed > 0) {
          showToast(`Product created, but ${failed} image${failed > 1 ? 's' : ''} failed to upload`, 'error')
        } else {
          showToast('Product created', 'success')
        }
      }
      await queryClient.invalidateQueries({ queryKey: ['products'] })
      closeModal()
    } catch (e) {
      showToast(apiErrorMessage(e, 'Failed to save product'), 'error')
    }
  }

  const handleAddCategory = async () => {
    const name = newCategory.trim()
    if (!name) return
    setAddingCategory(true)
    try {
      const category = await createCategory(name)
      setPendingCategoryId(category.id)
      await queryClient.invalidateQueries({ queryKey: ['categories'] })
      setNewCategory('')
    } catch (e) {
      showToast(apiErrorMessage(e, 'Failed to create category'), 'error')
    } finally {
      setAddingCategory(false)
    }
  }

  const handleDelete = async (p: Product) => {
    if (!confirm(`Delete "${p.name}"?`)) return
    try {
      await deleteProduct(p.id)
      showToast('Product deleted', 'success')
      await queryClient.invalidateQueries({ queryKey: ['products'] })
    } catch (e) {
      showToast(apiErrorMessage(e, 'Failed to delete product'), 'error')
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

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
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
                <td className="px-4 py-3 font-medium text-gray-900">
                  <div className="flex items-center gap-3">
                    <ProductImage src={p.images[0]?.url} alt="" iconSize={18} className="h-10 w-10 rounded-md" />
                    {p.name}
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-500">{p.category.name}</td>
                <td className="px-4 py-3 text-right font-semibold">{formatPrice(p.price)}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => openEdit(p)} aria-label={`Edit ${p.name}`} className="p-1 text-gray-400 hover:text-[var(--color-primary)]">
                      <Pencil size={16} />
                    </button>
                    <button onClick={() => handleDelete(p)} aria-label={`Delete ${p.name}`} className="p-1 text-gray-400 hover:text-red-600">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(!products || products.length === 0) && (
          <p className="py-12 text-center text-gray-400">No products yet. Add your first one.</p>
        )}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={(e) => e.target === e.currentTarget && closeModal()}
        >
          <div role="dialog" aria-modal="true" aria-labelledby="product-modal-title" className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 id="product-modal-title" className="text-lg font-bold text-gray-900">{editing ? 'Edit Product' : 'Add Product'}</h2>
              <button onClick={closeModal} aria-label="Close" className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
              <Input label="Name" error={errors.name?.message} {...register('name')} />
              <div className="flex flex-col gap-1">
                <label htmlFor="product-description" className="text-sm font-medium text-gray-700">Description</label>
                <textarea
                  id="product-description"
                  rows={3}
                  className={`rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] ${errors.description ? 'border-red-500' : 'border-gray-300'}`}
                  {...register('description')}
                />
                {errors.description && <p className="text-xs text-red-600">{errors.description.message}</p>}
              </div>
              <Input label="Price" type="number" step="0.01" min="0" error={errors.price?.message} {...register('price')} />
              <div className="flex flex-col gap-1">
                <label htmlFor="product-category" className="text-sm font-medium text-gray-700">Category</label>
                <select
                  id="product-category"
                  className={`rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] ${errors.categoryId ? 'border-red-500' : 'border-gray-300'}`}
                  {...register('categoryId')}
                >
                  <option value="">Select category…</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                {errors.categoryId && <p className="text-xs text-red-600">{errors.categoryId.message}</p>}
                <div className="mt-1 flex gap-2">
                  <input
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        handleAddCategory()
                      }
                    }}
                    placeholder="New category name"
                    aria-label="New category name"
                    className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                  />
                  <Button type="button" size="sm" variant="secondary" isLoading={addingCategory} onClick={handleAddCategory}>
                    Add
                  </Button>
                </div>
              </div>
              <ProductImagesField
                productId={editing?.id ?? null}
                images={images}
                setImages={setImages}
                queued={queued}
                setQueued={setQueued}
              />
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="secondary" className="flex-1" onClick={closeModal}>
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
