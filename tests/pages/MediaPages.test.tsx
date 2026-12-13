import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CompressImagePage } from '../../src/pages/CompressImagePage.tsx'
import { CompressSoundPage } from '../../src/pages/CompressSoundPage.tsx'
import type { ImageItem, SoundItem } from '../../src/types/media.ts'
import * as downloadUtils from '../../src/utils/download.ts'

function makeImageItem(overrides: Partial<ImageItem> = {}): ImageItem {
  return {
    id: 'img-1',
    fileKey: 'img-1',
    file: new File(['img'], 'photo.png', { type: 'image/png' }),
    outputName: 'photo.webp',
    format: 'WEBP',
    originalSize: 2000,
    compressedSize: 800,
    compressedBlob: new Blob(['webp']),
    compressedUrl: 'blob:webp',
    previewUrl: 'blob:webp',
    width: 100,
    height: 100,
    qualityUsed: 0.8,
    status: 'done',
    error: null,
    downloaded: false,
    ...overrides,
  }
}

function makeSoundItem(overrides: Partial<SoundItem> = {}): SoundItem {
  return {
    id: 'snd-1',
    fileKey: 'snd-1',
    file: new File(['wav'], 'clip.wav', { type: 'audio/wav' }),
    outputName: 'clip.mp3',
    format: 'MP3',
    originalSize: 4000,
    compressedSize: 1000,
    compressedBlob: new Blob(['mp3']),
    compressedUrl: 'blob:mp3',
    duration: 12,
    sampleRate: 44100,
    channels: 2,
    bitrateUsed: 128,
    status: 'done',
    error: null,
    downloaded: false,
    ...overrides,
  }
}

describe('CompressImagePage and CompressSoundPage', () => {
  beforeEach(() => {
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('shows Re-apply on image page only when quality differs from done items', () => {
    const onRecompressAll = vi.fn()
    const { rerender } = render(
      <CompressImagePage
        items={[makeImageItem({ qualityUsed: 0.8 })]}
        quality={0.8}
        onQualityChange={vi.fn()}
        onFilesSelected={vi.fn()}
        onRecompressAll={onRecompressAll}
        onRemoveItem={vi.fn()}
        onClearAll={vi.fn()}
      />,
    )

    expect(screen.queryByRole('button', { name: 'Re-apply' })).toBeNull()

    rerender(
      <CompressImagePage
        items={[makeImageItem({ qualityUsed: 0.8 })]}
        quality={0.6}
        onQualityChange={vi.fn()}
        onFilesSelected={vi.fn()}
        onRecompressAll={onRecompressAll}
        onRemoveItem={vi.fn()}
        onClearAll={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Re-apply' }))
    expect(onRecompressAll).toHaveBeenCalledTimes(1)
  })

  it('handles bitrate selection, Re-apply, and Clear on audio page', () => {
    const onBitrateChange = vi.fn()
    const onRecompressAll = vi.fn()
    const onClearAll = vi.fn()

    render(
      <CompressSoundPage
        items={[makeSoundItem({ bitrateUsed: 128 })]}
        bitrate={192}
        onBitrateChange={onBitrateChange}
        onFilesSelected={vi.fn()}
        onRecompressAll={onRecompressAll}
        onRemoveItem={vi.fn()}
        onClearAll={onClearAll}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: '64k' }))
    expect(onBitrateChange).toHaveBeenCalledWith(64)

    fireEvent.click(screen.getByRole('button', { name: 'Re-apply' }))
    expect(onRecompressAll).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }))
    expect(onClearAll).toHaveBeenCalledTimes(1)
  })

  it('downloads batch ZIP and toggles audio preview playback', async () => {
    const zipSpy = vi
      .spyOn(downloadUtils, 'downloadItemsAsZip')
      .mockResolvedValue(undefined)
    const onMarkDownloaded = vi.fn()
    const item = makeSoundItem()

    render(
      <CompressSoundPage
        items={[item]}
        bitrate={128}
        onBitrateChange={vi.fn()}
        onFilesSelected={vi.fn()}
        onRecompressAll={vi.fn()}
        onMarkDownloaded={onMarkDownloaded}
        onRemoveItem={vi.fn()}
        onClearAll={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /Download all \(1\)/ }))
    await waitFor(() => {
      expect(zipSpy).toHaveBeenCalledWith([item], 'compressed-sound.zip')
      expect(onMarkDownloaded).toHaveBeenCalledWith(['snd-1'])
    })

    const playBtn = screen.getByRole('button', { name: 'Play clip.mp3' })
    fireEvent.click(playBtn)
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1)
  })
})
