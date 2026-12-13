import { unzipSync } from 'fflate'
import { describe, expect, it, vi } from 'vitest'
import {
  buildZipBytes,
  downloadItemsAsZip,
  getUniqueFilename,
  triggerUrlDownload,
} from '../../src/utils/download.ts'

describe('download utilities', () => {
  it('generates collision-safe filenames with numeric suffixes', () => {
    const used = new Set<string>()
    expect(getUniqueFilename('photo.webp', used)).toBe('photo.webp')
    expect(getUniqueFilename('photo.webp', used)).toBe('photo (2).webp')
    expect(getUniqueFilename('photo.webp', used)).toBe('photo (3).webp')
    expect(getUniqueFilename('readme', used)).toBe('readme')
    expect(getUniqueFilename('readme', used)).toBe('readme (2)')
  })

  it('builds valid ZIP bytes skipping null blobs and deduplicating names', async () => {
    const bytes = await buildZipBytes([
      { outputName: 'clip.mp3', compressedBlob: new Blob(['first']) },
      { outputName: 'clip.mp3', compressedBlob: new Blob(['second']) },
      { outputName: 'empty.mp3', compressedBlob: null },
    ])

    const entries = unzipSync(bytes)
    expect(Object.keys(entries).sort()).toEqual(['clip (2).mp3', 'clip.mp3'])
    expect(new TextDecoder().decode(entries['clip.mp3'])).toBe('first')
    expect(new TextDecoder().decode(entries['clip (2).mp3'])).toBe('second')
  })

  it('triggers anchor download and ZIP blob download with delayed URL cleanup', async () => {
    vi.useFakeTimers()
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {})
    const createSpy = vi
      .spyOn(URL, 'createObjectURL')
      .mockReturnValue('blob:http://localhost/archive.zip')
    const revokeSpy = vi
      .spyOn(URL, 'revokeObjectURL')
      .mockImplementation(() => {})

    triggerUrlDownload('blob:http://localhost/single', 'single.webp')
    expect(clickSpy).toHaveBeenCalledTimes(1)

    await downloadItemsAsZip(
      [{ outputName: 'clip.mp3', compressedBlob: new Blob(['data']) }],
      'clips.zip',
    )
    expect(createSpy).toHaveBeenCalledTimes(1)
    expect(clickSpy).toHaveBeenCalledTimes(2)

    await vi.advanceTimersByTimeAsync(1000)
    expect(revokeSpy).toHaveBeenCalledWith('blob:http://localhost/archive.zip')
    vi.useRealTimers()
  })
})
