import { MEDIA_ERRORS } from '../constants/media.ts'

interface DecodedDrawable {
  drawable: CanvasImageSource
  width: number
  height: number
  cleanup: () => void
}

async function decodeDrawable(
  blob: Blob,
  name = 'image',
): Promise<DecodedDrawable> {
  try {
    if (typeof createImageBitmap === 'function') {
      const bitmap = await createImageBitmap(blob)
      return {
        drawable: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      }
    }
  } catch {
    // Fall through to HTMLImageElement decoding.
  }

  const objectUrl = URL.createObjectURL(blob)
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image()
    el.onload = () => resolve(el)
    el.onerror = () => reject(new Error(MEDIA_ERRORS.decodeImageFailed(name)))
    el.src = objectUrl
  })

  return {
    drawable: img,
    width: img.naturalWidth || img.width,
    height: img.naturalHeight || img.height,
    cleanup: () => URL.revokeObjectURL(objectUrl),
  }
}

export async function decodeToImageData(file: File): Promise<{
  imageData: ImageData
  width: number
  height: number
}> {
  const { drawable, width, height, cleanup } = await decodeDrawable(
    file,
    file.name,
  )
  try {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error(MEDIA_ERRORS.canvasContextUnavailable)
    ctx.drawImage(drawable, 0, 0, width, height)
    return {
      imageData: ctx.getImageData(0, 0, width, height),
      width,
      height,
    }
  } finally {
    cleanup()
  }
}

export async function getImageDimensions(
  blob: Blob,
  name: string,
): Promise<{ width: number; height: number }> {
  try {
    const { width, height, cleanup } = await decodeDrawable(blob, name)
    cleanup()
    return { width, height }
  } catch {
    return { width: 0, height: 0 }
  }
}
