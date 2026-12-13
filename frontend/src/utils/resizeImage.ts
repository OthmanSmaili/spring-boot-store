const MAX_EDGE = 1600
const QUALITY = 0.85

export interface ResizedImage {
  blob: Blob
  filename: string
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error(`Couldn't read ${file.name}. Use a JPEG, PNG or WebP image.`))
    }
    img.src = url
  })
}

function toBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, QUALITY))
}

/**
 * Scales a photo down so its longest edge is at most 1600px and re-encodes it as WebP (JPEG where the
 * browser can't encode WebP). Phone photos shrink from several MB to a few hundred KB, and re-encoding
 * drops EXIF metadata such as GPS location.
 */
export async function resizeImage(file: File): Promise<ResizedImage> {
  const img = await loadImage(file)
  const scale = Math.min(1, MAX_EDGE / Math.max(img.naturalWidth, img.naturalHeight))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(img.naturalWidth * scale)
  canvas.height = Math.round(img.naturalHeight * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Image resizing is not supported in this browser')

  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
  const webp = await toBlob(canvas, 'image/webp')
  // Browsers that can't encode WebP silently return PNG instead.
  if (webp?.type === 'image/webp') return { blob: webp, filename: 'image.webp' }

  // JPEG has no transparency, so put transparent areas on white rather than black.
  ctx.globalCompositeOperation = 'destination-over'
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  const jpeg = await toBlob(canvas, 'image/jpeg')
  if (!jpeg) throw new Error(`Couldn't process ${file.name}`)
  return { blob: jpeg, filename: 'image.jpg' }
}
