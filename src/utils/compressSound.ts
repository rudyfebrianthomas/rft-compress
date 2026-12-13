import { Mp3Encoder } from '@breezystack/lamejs'
import { SOUND_COMPRESS_CONFIG } from '../constants/compression.ts'
import {
  AUDIO_EXT_RE,
  AUDIO_YIELD_EVERY_BLOCKS,
  FALLBACK_SAMPLE_RATE,
  LAME_SAMPLE_RATES,
  MEDIA_ERRORS,
  MP3_FRAME_SIZE,
} from '../constants/media.ts'
import type { CompressedSoundResult, FileDescriptor } from '../types/media.ts'
import { replaceExtension } from './format.ts'

export function isAudioFile(file: FileDescriptor): boolean {
  return file.type.startsWith('audio/') || AUDIO_EXT_RE.test(file.name)
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const total = Math.round(seconds)
  const mins = Math.floor(total / 60)
  const secs = total % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

function floatToInt16(float32: Float32Array): Int16Array {
  const out = new Int16Array(float32.length)
  for (let i = 0; i < float32.length; i++) {
    const clamped = Math.max(-1, Math.min(1, float32[i]))
    out[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff
  }
  return out
}

async function normalizeSampleRate(
  audioBuffer: AudioBuffer,
): Promise<AudioBuffer> {
  if (LAME_SAMPLE_RATES.has(audioBuffer.sampleRate)) {
    return audioBuffer
  }
  const channels = Math.min(2, audioBuffer.numberOfChannels || 1)
  const frameCount = Math.max(
    1,
    Math.ceil(audioBuffer.duration * FALLBACK_SAMPLE_RATE),
  )
  const offline = new OfflineAudioContext(
    channels,
    frameCount,
    FALLBACK_SAMPLE_RATE,
  )
  const source = offline.createBufferSource()
  source.buffer = audioBuffer
  source.connect(offline.destination)
  source.start(0)
  return offline.startRendering()
}

export async function encodePcmToMp3(
  channelsData: Float32Array[],
  sampleRate: number,
  bitrate: number = SOUND_COMPRESS_CONFIG.defaultBitrate,
  shouldYield = false,
): Promise<Array<Uint8Array<ArrayBuffer>>> {
  const channels = channelsData.length >= 2 ? 2 : 1
  const encoder = new Mp3Encoder(channels, sampleRate, bitrate)
  const left = floatToInt16(channelsData[0])
  const right = channels === 2 ? floatToInt16(channelsData[1]) : null
  const parts: Array<Uint8Array<ArrayBuffer>> = []

  for (let i = 0, block = 0; i < left.length; i += MP3_FRAME_SIZE, block++) {
    const leftChunk = left.subarray(i, i + MP3_FRAME_SIZE)
    const encoded = right
      ? encoder.encodeBuffer(leftChunk, right.subarray(i, i + MP3_FRAME_SIZE))
      : encoder.encodeBuffer(leftChunk)
    if (encoded.length > 0) {
      parts.push(new Uint8Array(encoded))
    }
    if (shouldYield && block % AUDIO_YIELD_EVERY_BLOCKS === AUDIO_YIELD_EVERY_BLOCKS - 1) {
      await new Promise((resolve) => setTimeout(resolve, 0))
    }
  }

  const tail = encoder.flush()
  if (tail.length > 0) {
    parts.push(new Uint8Array(tail))
  }

  return parts
}

export async function compressSoundFile(
  file: File,
  bitrate: number = SOUND_COMPRESS_CONFIG.defaultBitrate,
): Promise<CompressedSoundResult> {
  const AudioCtx =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (!AudioCtx) {
    throw new Error(MEDIA_ERRORS.webAudioUnsupported)
  }

  const ctx = new AudioCtx()
  let decoded: AudioBuffer
  try {
    const arrayBuffer = await file.arrayBuffer()
    decoded = await ctx.decodeAudioData(arrayBuffer)
  } catch {
    throw new Error(MEDIA_ERRORS.decodeAudioFailed(file.name))
  } finally {
    await ctx.close().catch(() => {})
  }

  const normalized = await normalizeSampleRate(decoded)
  const channels = Math.min(2, normalized.numberOfChannels || 1)
  const channelsData: Float32Array[] = [normalized.getChannelData(0)]
  if (channels === 2) {
    channelsData.push(normalized.getChannelData(1))
  }

  const mp3Parts = await encodePcmToMp3(
    channelsData,
    normalized.sampleRate,
    bitrate,
    true,
  )

  return {
    blob: new Blob(mp3Parts, { type: 'audio/mp3' }),
    duration: normalized.duration,
    sampleRate: normalized.sampleRate,
    channels,
    bitrate,
    outputName: replaceExtension(file.name, 'mp3'),
    format: 'MP3',
  }
}
