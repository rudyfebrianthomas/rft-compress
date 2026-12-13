import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { encodeWebpMock, gifsicleRunMock } = vi.hoisted(() => ({
  encodeWebpMock: vi.fn(),
  gifsicleRunMock: vi.fn(),
}))

vi.mock('@jsquash/webp/encode.js', () => ({
  default: encodeWebpMock,
}))

vi.mock('gifsicle-wasm-browser', () => ({
  default: {
    run: gifsicleRunMock,
  },
}))

import {
  compressGif,
  compressImageFile,
  compressToWebp,
  isGifFile,
  isImageFile,
} from '../../src/utils/compressImage.ts'

describe('compressImage', () => {
  const originalCreateImageBitmap = globalThis.createImageBitmap
  const originalGetContext = HTMLCanvasElement.prototype.getContext

  beforeEach(() => {
    encodeWebpMock.mockReset().mockResolvedValue(new Uint8Array([1, 2, 3]).buffer)
    gifsicleRunMock.mockReset()
  })

  afterEach(() => {
    globalThis.createImageBitmap = originalCreateImageBitmap
    HTMLCanvasElement.prototype.getContext = originalGetContext
    vi.restoreAllMocks()
  })

  it('detects GIF and supported image files by MIME type or extension', () => {
    expect(isGifFile({ type: 'image/gif', name: 'anim.bin' })).toBe(true)
    expect(isGifFile({ type: '', name: 'LOOP.GIF' })).toBe(true)
    expect(isGifFile({ type: 'image/png', name: 'still.png' })).toBe(false)

    expect(isImageFile({ type: 'image/webp', name: 'photo.bin' })).toBe(true)
    expect(isImageFile({ type: '', name: 'photo.AVIF' })).toBe(true)
    expect(isImageFile({ type: 'image/svg+xml', name: 'vector.svg' })).toBe(false)
  })

  it('encodes static images to WebP with clamped quality and closes bitmap', async () => {
    const close = vi.fn()
    globalThis.createImageBitmap = vi
      .fn()
      .mockResolvedValue({ width: 320, height: 180, close })

    const imageData = {
      width: 320,
      height: 180,
      data: new Uint8ClampedArray(320 * 180 * 4),
    } as ImageData

    HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue({
      drawImage: vi.fn(),
      getImageData: vi.fn().mockReturnValue(imageData),
    }) as unknown as typeof HTMLCanvasElement.prototype.getContext

    const input = new File(['raw'], 'photo.png', { type: 'image/png' })
    const result = await compressToWebp(input, 1.5)

    expect(encodeWebpMock).toHaveBeenCalledWith(imageData, { quality: 100 })
    expect(close).toHaveBeenCalledTimes(1)
    expect(result.format).toBe('WEBP')
    expect(result.outputName).toBe('photo.webp')
    expect(result.width).toBe(320)
    expect(result.height).toBe(180)
    expect(result.blob.type).toBe('image/webp')
  })

  it('selects gifsicle optimization level by file size and throws on empty output', async () => {
    globalThis.createImageBitmap = vi.fn().mockResolvedValue({
      width: 100,
      height: 50,
      close: vi.fn(),
    })

    const outBlob = new Blob(['gif'], { type: 'image/gif' })
    gifsicleRunMock.mockResolvedValueOnce([outBlob])

    const smallGif = new File(['gif'], 'small.gif', { type: 'image/gif' })
    const res = await compressGif(smallGif, 0.8)

    expect(gifsicleRunMock).toHaveBeenCalledWith({
      input: [{ file: smallGif, name: 'input.gif' }],
      command: ['-O2 --lossy=40 input.gif -o /out/out.gif'],
    })
    expect(res.format).toBe('GIF')
    expect(res.outputName).toBe('small.gif')
    expect(res.width).toBe(100)

    const bigGif = new File(['x'], 'big.gif', { type: 'image/gif' })
    Object.defineProperty(bigGif, 'size', { value: 6 * 1024 * 1024 })
    gifsicleRunMock.mockResolvedValueOnce([])

    await expect(compressImageFile(bigGif, 0.5)).rejects.toThrow(
      'Failed to compress "big.gif".',
    )
    expect(gifsicleRunMock).toHaveBeenLastCalledWith({
      input: [{ file: bigGif, name: 'input.gif' }],
      command: ['-O1 --lossy=100 input.gif -o /out/out.gif'],
    })
  })

  it('falls back to HTMLImageElement decoding and handles missing 2D context or dimension errors', async () => {
    globalThis.createImageBitmap = vi
      .fn()
      .mockRejectedValue(new Error('bitmap unsupported'))

    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:http://localhost/img')
    const revokeSpy = vi
      .spyOn(URL, 'revokeObjectURL')
      .mockImplementation(() => {})

    const originalImage = globalThis.Image
    class MockImage {
      naturalWidth = 64
      naturalHeight = 32
      onload: (() => void) | null = null
      onerror: (() => void) | null = null
      set src(_value: string) {
        queueMicrotask(() => this.onload?.())
      }
    }
    vi.stubGlobal('Image', MockImage)

    const imageData = {
      width: 64,
      height: 32,
      data: new Uint8ClampedArray(64 * 32 * 4),
    } as ImageData
    HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue({
      drawImage: vi.fn(),
      getImageData: vi.fn().mockReturnValue(imageData),
    }) as unknown as typeof HTMLCanvasElement.prototype.getContext

    const staticFile = new File(['png'], 'fallback.png', { type: 'image/png' })
    const webpResult = await compressImageFile(staticFile, 0.7)
    expect(webpResult.width).toBe(64)
    expect(webpResult.height).toBe(32)
    expect(revokeSpy).toHaveBeenCalledWith('blob:http://localhost/img')

    // Missing 2D context throws clearly
    HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue(null)
    await expect(compressToWebp(staticFile, 0.7)).rejects.toThrow(
      'Canvas 2D context is unavailable.',
    )

    // GIF dimension probe falls back to 0x0 if image decoding fails
    class BrokenImage {
      onload: (() => void) | null = null
      onerror: (() => void) | null = null
      set src(_value: string) {
        queueMicrotask(() => this.onerror?.())
      }
    }
    vi.stubGlobal('Image', BrokenImage)
    gifsicleRunMock.mockResolvedValueOnce([
      new Blob(['gif'], { type: 'image/gif' }),
    ])
    const gifRes = await compressGif(
      new File(['gif'], 'broken-dim.gif', { type: 'image/gif' }),
      0.8,
    )
    expect(gifRes.width).toBe(0)
    expect(gifRes.height).toBe(0)

    vi.stubGlobal('Image', originalImage)
  })
})
