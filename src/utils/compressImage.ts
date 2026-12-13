import encodeWebp from '@jsquash/webp/encode.js'
import gifsicle from 'gifsicle-wasm-browser'
import { IMAGE_COMPRESS_CONFIG } from '../constants/compression.ts'
import {
  GIF_LARGE_FILE_BYTES,
  IMAGE_EXT_RE,
  IMAGE_MIME_TYPES,
  MEDIA_ERRORS,
} from '../constants/media.ts'
import type { CompressedImageResult, FileDescriptor } from '../types/media.ts'
import { replaceExtension } from './format.ts'

interface DecodedDrawable {
  drawable: CanvasImageSource
  width: number
  height: number
  cleanup: () => void
}

export function isGifFile(file: FileDescriptor): boolean {
  return (
    file.type.toLowerCase() === 'image/gif' ||
    file.name.toLowerCase().endsWith('.gif')
  )
}

export function isImageFile(file: FileDescriptor): boolean {
  return (
    IMAGE_MIME_TYPES.has(file.type.toLowerCase()) ||
    IMAGE_EXT_RE.test(file.name)
  )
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

async function decodeToImageData(file: File): Promise<{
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

async function getImageDimensions(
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

export async function compressToWebp(
  file: File,
  quality: number = IMAGE_COMPRESS_CONFIG.defaultQuality,
): Promise<CompressedImageResult> {
  const { imageData, width, height } = await decodeToImageData(file)
  const webpQuality = Math.max(1, Math.min(100, Math.round(quality * 100)))
  const buffer = await encodeWebp(imageData, { quality: webpQuality })

  return {
    blob: new Blob([buffer], { type: 'image/webp' }),
    width,
    height,
    outputName: replaceExtension(file.name, 'webp'),
    format: 'WEBP',
  }
}

export async function compressGif(
  file: File,
  quality: number = IMAGE_COMPRESS_CONFIG.defaultQuality,
): Promise<CompressedImageResult> {
  const lossy = Math.max(10, Math.min(180, Math.round((1 - quality) * 200)))
  const optLevel = file.size > GIF_LARGE_FILE_BYTES ? '-O1' : '-O2'

  const outFiles = await gifsicle.run({
    input: [{ file, name: 'input.gif' }],
    command: [`${optLevel} --lossy=${lossy} input.gif -o /out/out.gif`],
  })

  if (!Array.isArray(outFiles) || outFiles.length === 0) {
    throw new Error(MEDIA_ERRORS.gifCompressFailed(file.name))
  }

  const outputBlob = outFiles[0]
  const { width, height } = await getImageDimensions(outputBlob, file.name)

  return {
    blob: outputBlob,
    width,
    height,
    outputName: replaceExtension(file.name, 'gif'),
    format: 'GIF',
  }
}

export async function compressImageFile(
  file: File,
  quality: number = IMAGE_COMPRESS_CONFIG.defaultQuality,
): Promise<CompressedImageResult> {
  if (isGifFile(file)) {
    return compressGif(file, quality)
  }
  return compressToWebp(file, quality)
}
