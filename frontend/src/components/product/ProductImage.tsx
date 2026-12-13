import { useState } from 'react'
import { Package } from 'lucide-react'

interface ProductImageProps {
  src: string | null | undefined
  alt: string
  /** Sizing/shape of the frame, e.g. "h-48 w-full" or "h-16 w-16 rounded-lg". */
  className?: string
  iconSize?: number
  /** Load immediately instead of when scrolled near (use for the image the page is about). */
  eager?: boolean
}

/** A product photo in a fixed frame; shows a placeholder icon when there's no image or it fails to load. */
export default function ProductImage({ src, alt, className = '', iconSize = 48, eager = false }: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = !!src && src !== failedSrc

  return (
    <div className={`flex shrink-0 items-center justify-center overflow-hidden bg-gray-100 ${className}`}>
      {showImage ? (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailedSrc(src)}
          className="h-full w-full object-cover"
        />
      ) : (
        <Package size={iconSize} className="text-gray-300" aria-hidden />
      )}
    </div>
  )
}
