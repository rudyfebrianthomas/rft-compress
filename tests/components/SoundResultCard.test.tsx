import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { SoundResultCard } from '../../src/components/SoundResultCard.tsx'
import type { SoundItem } from '../../src/types/media.ts'

function makeSoundItem(overrides: Partial<SoundItem> = {}): SoundItem {
  return {
    id: 's1',
    fileKey: 'clip.wav:2048',
    file: new File(['wav'], 'clip.wav', { type: 'audio/wav' }),
    outputName: 'clip.mp3',
    format: 'MP3',
    originalSize: 2048,
    compressedSize: 512,
    compressedBlob: new Blob(['mp3'], { type: 'audio/mpeg' }),
    compressedUrl: 'blob:http://localhost/clip.mp3',
    status: 'done',
    duration: 12.5,
    sampleRate: 44100,
    channels: 2,
    bitrateUsed: 128,
    error: null,
    downloaded: false,
    ...overrides,
  }
}

describe('SoundResultCard', () => {
  it('renders audio metadata and toggles preview state via audio events', () => {
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockResolvedValue(undefined)
    const pauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => {})

    const { container } = render(
      <SoundResultCard item={makeSoundItem()} onRemove={vi.fn()} />,
    )

    expect(screen.getByText(/44\.1 kHz/)).toBeInTheDocument()
    expect(screen.getByText(/Stereo/)).toBeInTheDocument()

    const button = screen.getByRole('button', { name: 'Play clip.mp3' })
    fireEvent.click(button)
    expect(playSpy).toHaveBeenCalledTimes(1)

    const audio = container.querySelector('audio')!
    fireEvent.play(audio)
    const pauseButton = screen.getByRole('button', { name: 'Pause clip.mp3' })
    expect(pauseButton).toBeInTheDocument()

    Object.defineProperty(audio, 'paused', { value: false, configurable: true })
    fireEvent.click(pauseButton)
    expect(pauseSpy).toHaveBeenCalled()

    fireEvent.pause(audio)
    expect(
      screen.getByRole('button', { name: 'Play clip.mp3' }),
    ).toBeInTheDocument()

    fireEvent.play(audio)
    fireEvent.ended(audio)
    expect(
      screen.getByRole('button', { name: 'Play clip.mp3' }),
    ).toBeInTheDocument()
  })

  it('disables preview button while sound item is processing', () => {
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
    render(
      <SoundResultCard
        item={makeSoundItem({
          status: 'processing',
          compressedUrl: null,
          compressedBlob: null,
          duration: 0,
        })}
        onRemove={vi.fn()}
      />,
    )

    expect(
      screen.getByRole('button', { name: 'Play clip.mp3' }),
    ).toBeDisabled()
  })
})
