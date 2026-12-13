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
import { decodeToImageData, getImageDimensions } from './imageDecode.ts'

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
