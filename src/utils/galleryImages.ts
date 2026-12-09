import type { ProcessedGalleryImage } from '../types/gallery'

export const MAX_GALLERY_IMAGE_BYTES = 10 * 1024 * 1024
const MAX_GALLERY_IMAGE_DIMENSION = 2560

type SupportedImage = {
  extension: string
  mime: string
  signature: (bytes: Uint8Array) => boolean
}

const supportedImages: Record<string, SupportedImage> = {
  jpg: {
    extension: 'jpg',
    mime: 'image/jpeg',
    signature: (bytes) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  },
  jpeg: {
    extension: 'jpg',
    mime: 'image/jpeg',
    signature: (bytes) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  },
  png: {
    extension: 'png',
    mime: 'image/png',
    signature: (bytes) => bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47,
  },
  webp: {
    extension: 'webp',
    mime: 'image/webp',
    signature: (bytes) => (
      bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46
      && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
    ),
  },
}

export async function validateGalleryImage(file: File): Promise<string | null> {
  if (file.size === 0) return 'This file is empty.'
  if (file.size > MAX_GALLERY_IMAGE_BYTES) return 'Each image must be 10 MB or smaller.'

  const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
  const format = supportedImages[extension]
  if (!format) return 'Use a JPG, PNG, or WebP image.'

  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  if (!format.signature(header)) return 'The file contents do not match a supported image format.'

  const mimeType = file.type.toLowerCase() === 'image/jpg' ? 'image/jpeg' : file.type.toLowerCase()
  if (mimeType && mimeType !== format.mime) return 'The file type does not match its extension.'

  return null
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality?: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('The image could not be processed by this browser.'))
    }, mimeType, quality)
  })
}

export async function processGalleryImage(file: File): Promise<ProcessedGalleryImage> {
  const validationError = await validateGalleryImage(file)
  if (validationError) throw new Error(validationError)

  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  try {
    const scale = Math.min(1, MAX_GALLERY_IMAGE_DIMENSION / Math.max(bitmap.width, bitmap.height))
    const width = Math.max(1, Math.round(bitmap.width * scale))
    const height = Math.max(1, Math.round(bitmap.height * scale))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height

    const context = canvas.getContext('2d')
    if (!context) throw new Error('Image processing is unavailable in this browser.')
    context.drawImage(bitmap, 0, 0, width, height)

    const fontSize = Math.max(12, Math.min(24, Math.round(width * 0.014)))
    const padding = Math.round(fontSize * 0.65)
    context.font = `600 ${fontSize}px Inter, -apple-system, BlinkMacSystemFont, sans-serif`
    context.textAlign = 'right'
    context.textBaseline = 'middle'
    const labelWidth = context.measureText('WHISPER').width
    const labelX = width - padding
    const labelY = height - padding
    context.fillStyle = 'rgba(12, 14, 18, 0.34)'
    context.fillRect(labelX - labelWidth - padding, labelY - fontSize, labelWidth + padding * 2, fontSize * 2)
    context.fillStyle = 'rgba(255, 255, 255, 0.86)'
    context.fillText('WHISPER', labelX, labelY)

    let blob = await canvasToBlob(canvas, 'image/webp', 0.88)
    if (blob.type !== 'image/webp') {
      const fallbackType = file.type === 'image/png' ? 'image/png' : 'image/jpeg'
      blob = await canvasToBlob(canvas, fallbackType, fallbackType === 'image/jpeg' ? 0.9 : undefined)
    }

    if (blob.size > MAX_GALLERY_IMAGE_BYTES) {
      throw new Error('The optimized image is still larger than 10 MB. Choose a smaller image.')
    }
    return { blob, width, height }
  } finally {
    bitmap.close()
  }
}
