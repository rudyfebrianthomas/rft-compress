import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  applyImageResult,
  applySoundResult,
  createPendingImageItem,
  createPendingSoundItem,
  formatDuplicateNotice,
  formatInvalidFormatError,
  revokeItemUrls,
} from '../../src/utils/mediaItems.ts'

describe('mediaItems helpers', () => {
  const originalCreateObjectURL = URL.createObjectURL
  const originalRevokeObjectURL = URL.revokeObjectURL

  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:fallback-url')
    URL.revokeObjectURL = vi.fn()
  })

  afterEach(() => {
    URL.createObjectURL = originalCreateObjectURL
    URL.revokeObjectURL = originalRevokeObjectURL
  })

  it('formats duplicate notices and truncated invalid format errors', () => {
    expect(formatDuplicateNotice(0)).toBe('')
    expect(formatDuplicateNotice(1)).toBe(
      'Skipped 1 duplicate file already uploaded.',
    )
    expect(formatDuplicateNotice(3)).toBe(
      'Skipped 3 duplicate files already uploaded.',
    )

    expect(formatInvalidFormatError([], 'PNG')).toBe('')
    expect(
      formatInvalidFormatError(['a.txt', 'b.txt', 'c.txt', 'd.txt'], 'PNG, JPG'),
    ).toBe(
      'Unsupported file format: "a.txt", "b.txt", "c.txt" (+1 more). Allowed: PNG, JPG.',
    )
  })

  it('applies results, revokes superseded compressedUrl, and revokes all URLs on cleanup', () => {
    const imgFile = new File(['img'], 'photo.png', { type: 'image/png' })
    const pendingImg = createPendingImageItem(imgFile, 'k1', 0.8)
    const firstDone = applyImageResult(
      pendingImg,
      {
        blob: new Blob(['webp']),
        width: 10,
        height: 20,
        outputName: 'photo.webp',
        format: 'WEBP',
      },
      0.8,
      'blob:compressed-1',
    )

    const secondDone = applyImageResult(
      firstDone,
      {
        blob: new Blob(['webp2']),
        width: 10,
        height: 20,
        outputName: 'photo.webp',
        format: 'WEBP',
      },
      0.6,
      'blob:compressed-2',
    )

    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:compressed-1')
    expect(secondDone.qualityUsed).toBe(0.6)

    revokeItemUrls(secondDone)
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:compressed-2')
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:fallback-url')

    const audioFile = new File(['wav'], 'sound.wav', { type: 'audio/wav' })
    const pendingSound = createPendingSoundItem(audioFile, 'k2', 128)
    const doneSound = applySoundResult(
      { ...pendingSound, compressedUrl: 'blob:old-mp3' },
      {
        blob: new Blob(['mp3']),
        duration: 4,
        sampleRate: 44100,
        channels: 1,
        bitrate: 96,
        outputName: 'sound.mp3',
        format: 'MP3',
      },
      96,
      'blob:new-mp3',
    )
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:old-mp3')
    expect(doneSound.bitrateUsed).toBe(96)
    expect(doneSound.channels).toBe(1)
  })
})
