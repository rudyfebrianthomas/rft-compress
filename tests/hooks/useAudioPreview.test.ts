import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useAudioPreview } from '../../src/hooks/useAudioPreview.ts'

describe('useAudioPreview', () => {
  it('toggles audio playback and resets when sourceUrl changes', () => {
    const play = vi.fn().mockResolvedValue(undefined)
    const pause = vi.fn()
    const audioEl = {
      paused: true,
      currentTime: 5,
      play,
      pause,
    } as unknown as HTMLAudioElement

    const { result, rerender } = renderHook(
      ({ url }: { url: string | null }) => useAudioPreview(url),
      { initialProps: { url: 'blob:one' as string | null } },
    )

    result.current.audioRef.current = audioEl

    act(() => {
      result.current.togglePlay()
    })
    expect(play).toHaveBeenCalledTimes(1)

    Object.defineProperty(audioEl, 'paused', { value: false, configurable: true })
    act(() => {
      result.current.togglePlay()
    })
    expect(pause).toHaveBeenCalledTimes(1)

    rerender({ url: 'blob:two' })
    expect(audioEl.currentTime).toBe(0)
    expect(result.current.isPlaying).toBe(false)

    rerender({ url: null })
    act(() => {
      result.current.togglePlay()
    })
    expect(play).toHaveBeenCalledTimes(1)
  })
})
