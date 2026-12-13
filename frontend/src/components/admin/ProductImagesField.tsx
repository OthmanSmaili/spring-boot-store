import { useRef, useState, type ChangeEvent, type Dispatch, type SetStateAction } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, ImagePlus, X } from 'lucide-react'
import { deleteProductImage, reorderProductImages, uploadProductImage } from '../../api/products'
import { apiErrorMessage } from '../../api/client'
import { resizeImage, type ResizedImage } from '../../utils/resizeImage'
import { useToast } from '../ui/Toast'
import Spinner from '../ui/Spinner'
import type { ProductImage } from '../../types'

export const MAX_PRODUCT_IMAGES = 6

/** An image picked while creating a product; it's uploaded once the product exists. */
export interface QueuedImage {
  key: string
  image: ResizedImage
  previewUrl: string
}

interface ProductImagesFieldProps {
  /** The product being edited, or null while creating one (images are queued until it's saved). */
  productId: number | null
  images: ProductImage[]
  setImages: Dispatch<SetStateAction<ProductImage[]>>
  queued: QueuedImage[]
  setQueued: Dispatch<SetStateAction<QueuedImage[]>>
}

interface Tile {
  key: string
  url: string
}

const swap = <T,>(list: T[], a: number, b: number) => {
  const next = [...list]
  ;[next[a], next[b]] = [next[b], next[a]]
  return next
}

let queuedCounter = 0

export default function ProductImagesField({ productId, images, setImages, queued, setQueued }: ProductImagesFieldProps) {
  const queryClient = useQueryClient()
  const { showToast } = useToast()
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(0) // files being resized/uploaded
  const [busy, setBusy] = useState(false)

  const editing = productId !== null
  const tiles: Tile[] = editing
    ? images.map((i) => ({ key: `saved-${i.id}`, url: i.url }))
    : queued.map((q) => ({ key: q.key, url: q.previewUrl }))
  const remaining = MAX_PRODUCT_IMAGES - tiles.length - uploading
  const locked = busy || uploading > 0

  const refreshProducts = () => {
    queryClient.invalidateQueries({ queryKey: ['products'] })
    queryClient.invalidateQueries({ queryKey: ['product'] })
  }

  const handleFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    e.target.value = '' // allow picking the same file again later
    if (files.length === 0) return
    const accepted = files.slice(0, Math.max(0, remaining))
    if (accepted.length < files.length) {
      showToast(`A product can have up to ${MAX_PRODUCT_IMAGES} images`, 'error')
    }
    if (accepted.length === 0) return

    setUploading((n) => n + accepted.length)
    let added = 0
    // One at a time so images keep the order they were picked in.
    for (const file of accepted) {
      try {
        const resized = await resizeImage(file)
        if (editing) {
          const saved = await uploadProductImage(productId, resized.blob, resized.filename)
          setImages((current) => [...current, saved])
          added++
        } else {
          const previewUrl = URL.createObjectURL(resized.blob)
          setQueued((current) => [...current, { key: `queued-${++queuedCounter}`, image: resized, previewUrl }])
        }
      } catch (err) {
        showToast(apiErrorMessage(err, err instanceof Error ? err.message : `Couldn't add ${file.name}`), 'error')
      } finally {
        setUploading((n) => n - 1)
      }
    }
    if (added > 0) refreshProducts()
  }

  const move = async (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (!editing) {
      setQueued((current) => swap(current, index, target))
      return
    }
    const previous = images
    const reordered = swap(images, index, target)
    setImages(reordered) // optimistic
    setBusy(true)
    try {
      setImages(await reorderProductImages(productId, reordered.map((i) => i.id)))
      refreshProducts()
    } catch (err) {
      setImages(previous)
      showToast(apiErrorMessage(err, 'Failed to reorder images'), 'error')
    } finally {
      setBusy(false)
    }
  }

  const remove = async (index: number) => {
    if (!editing) {
      URL.revokeObjectURL(queued[index].previewUrl)
      setQueued((current) => current.filter((_, i) => i !== index))
      return
    }
    if (!confirm('Delete this image? This takes effect immediately.')) return
    const image = images[index]
    setBusy(true)
    try {
      await deleteProductImage(productId, image.id)
      setImages((current) => current.filter((i) => i.id !== image.id))
      refreshProducts()
    } catch (err) {
      showToast(apiErrorMessage(err, 'Failed to delete image'), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-medium text-gray-700">Images</span>
        <span className="text-xs text-gray-400">
          {tiles.length}/{MAX_PRODUCT_IMAGES} · {editing ? 'changes save immediately' : 'uploaded when you create the product'}
        </span>
      </div>

      <ul className="grid grid-cols-3 gap-2">
        {tiles.map((tile, index) => (
          <li key={tile.key} className="group relative aspect-square overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
            <img src={tile.url} alt={`Product image ${index + 1}`} className="h-full w-full object-cover" />
            {index === 0 && (
              <span className="absolute left-1 top-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-white">
                Main
              </span>
            )}
            <button
              type="button"
              onClick={() => remove(index)}
              disabled={locked}
              aria-label={`Remove image ${index + 1}`}
              className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white hover:bg-red-600 disabled:opacity-40"
            >
              <X size={12} />
            </button>
            <div className="absolute inset-x-1 bottom-1 flex justify-between">
              <button
                type="button"
                onClick={() => move(index, -1)}
                disabled={locked || index === 0}
                aria-label={`Move image ${index + 1} earlier`}
                className="rounded-full bg-black/60 p-1 text-white hover:bg-black/80 disabled:invisible"
              >
                <ChevronLeft size={12} />
              </button>
              <button
                type="button"
                onClick={() => move(index, 1)}
                disabled={locked || index === tiles.length - 1}
                aria-label={`Move image ${index + 1} later`}
                className="rounded-full bg-black/60 p-1 text-white hover:bg-black/80 disabled:invisible"
              >
                <ChevronRight size={12} />
              </button>
            </div>
          </li>
        ))}

        {Array.from({ length: uploading }, (_, i) => (
          <li key={`uploading-${i}`} className="flex aspect-square items-center justify-center rounded-lg border border-gray-200 bg-gray-50">
            <Spinner size="sm" />
          </li>
        ))}

        {remaining > 0 && (
          <li>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
              className="flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-gray-300 text-xs text-gray-500 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:opacity-50"
            >
              <ImagePlus size={20} />
              Add images
            </button>
          </li>
        )}
      </ul>
      <p className="text-xs text-gray-400">JPEG, PNG or WebP. The first image is shown on product cards.</p>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={handleFiles}
        className="hidden"
        aria-label="Add product images"
      />
    </div>
  )
}
