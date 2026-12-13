export const IMAGE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/bmp',
  'image/avif',
  'image/gif',
])

export const IMAGE_EXT_RE = /\.(png|jpe?g|webp|bmp|avif|gif)$/i

export const GIF_LARGE_FILE_BYTES = 5 * 1024 * 1024

export const LAME_SAMPLE_RATES = new Set([
  8000, 11025, 12000, 16000, 22050, 24000, 32000, 44100, 48000,
])

export const AUDIO_EXT_RE =
  /\.(mp3|wav|ogg|flac|m4a|aac|webm|opus|aiff|wma)$/i

export const FALLBACK_SAMPLE_RATE = 44100
export const MP3_FRAME_SIZE = 1152
export const AUDIO_YIELD_EVERY_BLOCKS = 40
export const BATCH_FRAME_YIELD_MS = 16

export const MEDIA_ERRORS = {
  canvasContextUnavailable: 'Canvas 2D context is unavailable.',
  webAudioUnsupported: 'Web Audio API is not supported in this browser.',
  compressionFailed: 'Compression failed.',
  decodeImageFailed: (name: string) => `Unable to decode "${name}".`,
  gifCompressFailed: (name: string) => `Failed to compress "${name}".`,
  decodeAudioFailed: (name: string) => `Unable to decode audio file "${name}".`,
} as const
