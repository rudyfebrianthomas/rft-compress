import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { encodeBufferMock, flushMock, mp3EncoderCtorMock } = vi.hoisted(() => {
  const encodeBuffer = vi.fn(() => new Int8Array([1, 2]))
  const flush = vi.fn(() => new Int8Array([3]))
  const ctor = vi.fn(function Mp3EncoderMock() {
    return {
      encodeBuffer,
      flush,
    }
  })
  return {
    encodeBufferMock: encodeBuffer,
    flushMock: flush,
    mp3EncoderCtorMock: ctor,
  }
})

vi.mock('@breezystack/lamejs', () => ({
  Mp3Encoder: mp3EncoderCtorMock,
}))

import {
  compressSoundFile,
  encodePcmToMp3,
  formatDuration,
  isAudioFile,
} from '../../src/utils/compressSound.ts'

describe('compressSound', () => {
  const originalAudioContext = window.AudioContext
  const originalOfflineAudioContext = window.OfflineAudioContext

  beforeEach(() => {
    mp3EncoderCtorMock.mockClear()
    encodeBufferMock.mockClear()
    flushMock.mockClear()
  })

  afterEach(() => {
    window.AudioContext = originalAudioContext
    window.OfflineAudioContext = originalOfflineAudioContext
    vi.restoreAllMocks()
  })

  it('detects audio files and formats durations safely', () => {
    expect(isAudioFile({ type: 'audio/wav', name: 'clip.bin' })).toBe(true)
    expect(isAudioFile({ type: '', name: 'voice.FLAC' })).toBe(true)
    expect(isAudioFile({ type: 'image/png', name: 'pic.png' })).toBe(false)

    expect(formatDuration(0)).toBe('0:00')
    expect(formatDuration(65.4)).toBe('1:05')
    expect(formatDuration(-5)).toBe('0:00')
    expect(formatDuration(Number.NaN)).toBe('0:00')
  })

  it('encodes mono and stereo PCM buffers into MP3 parts', async () => {
    const left = new Float32Array([0, 1, -1, 0.5])
    const right = new Float32Array([0, -1, 1, -0.5])

    const parts = await encodePcmToMp3([left, right], 44100, 128, false)

    expect(mp3EncoderCtorMock).toHaveBeenCalledWith(2, 44100, 128)
    expect(encodeBufferMock).toHaveBeenCalledTimes(1)
    expect(flushMock).toHaveBeenCalledTimes(1)
    expect(parts).toHaveLength(2)
  })

  it('throws when Web Audio API is unavailable', async () => {
    ;(window as { AudioContext?: typeof AudioContext }).AudioContext = undefined
    const file = new File([new Uint8Array([1])], 'clip.wav', {
      type: 'audio/wav',
    })

    await expect(compressSoundFile(file, 128)).rejects.toThrow(
      'Web Audio API is not supported in this browser.',
    )
  })

  it('closes AudioContext when decode fails and resamples unsupported rates', async () => {
    const closeFail = vi.fn().mockResolvedValue(undefined)
    window.AudioContext = vi.fn(function AudioContextFail() {
      return {
        decodeAudioData: vi.fn().mockRejectedValue(new Error('bad audio')),
        close: closeFail,
      }
    }) as unknown as typeof AudioContext

    const badFile = new File([new Uint8Array([1, 2])], 'broken.wav', {
      type: 'audio/wav',
    })
    await expect(compressSoundFile(badFile, 96)).rejects.toThrow(
      'Unable to decode audio file "broken.wav".',
    )
    expect(closeFail).toHaveBeenCalledTimes(1)

    const closeOk = vi.fn().mockResolvedValue(undefined)
    const highRateBuffer = {
      sampleRate: 96000,
      duration: 0.5,
      numberOfChannels: 1,
      getChannelData: vi.fn(() => new Float32Array([0.1, -0.1])),
    }
    const resampledBuffer = {
      sampleRate: 44100,
      duration: 0.5,
      numberOfChannels: 1,
      getChannelData: vi.fn(() => new Float32Array([0.1, -0.1])),
    }

    window.AudioContext = vi.fn(function AudioContextOk() {
      return {
        decodeAudioData: vi.fn().mockResolvedValue(highRateBuffer),
        close: closeOk,
      }
    }) as unknown as typeof AudioContext

    window.OfflineAudioContext = vi.fn(function OfflineMock() {
      return {
        destination: {},
        createBufferSource: () => ({
          buffer: null,
          connect: vi.fn(),
          start: vi.fn(),
        }),
        startRendering: vi.fn().mockResolvedValue(resampledBuffer),
      }
    }) as unknown as typeof OfflineAudioContext

    const wavFile = new File([new Uint8Array([1, 2, 3])], 'track.wav', {
      type: 'audio/wav',
    })
    const result = await compressSoundFile(wavFile, 192)

    expect(window.OfflineAudioContext).toHaveBeenCalledWith(1, 22050, 44100)
    expect(result.outputName).toBe('track.mp3')
    expect(result.sampleRate).toBe(44100)
    expect(result.channels).toBe(1)
    expect(result.bitrate).toBe(192)
    expect(result.blob.type).toBe('audio/mp3')
  })
})
