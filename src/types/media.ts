export type ItemStatus = 'processing' | 'done' | 'error'

export type ImageOutputFormat = 'WEBP' | 'GIF'

export interface FileDescriptor {
  type: string
  name: string
}

export interface FileSignatureSource extends FileDescriptor {
  size: number
  lastModified?: number
}

export interface BaseMediaItem {
  id: string
  fileKey: string
  file: File
  outputName: string
  format: string
  originalSize: number
  compressedSize: number
  compressedBlob: Blob | null
  compressedUrl: string | null
  fallbackPreviewUrl?: string
  status: ItemStatus
  error: string | null
  downloaded: boolean
}

export interface ImageItem extends BaseMediaItem {
  format: ImageOutputFormat
  previewUrl: string | null
  width: number
  height: number
  qualityUsed: number
}

export interface SoundItem extends BaseMediaItem {
  format: 'MP3'
  duration: number
  sampleRate: number
  channels: number
  bitrateUsed: number
}

export interface LoadingState {
  label: string
  total: number
  completed: number
  currentName: string
}

export interface CompressedImageResult {
  blob: Blob
  width: number
  height: number
  outputName: string
  format: ImageOutputFormat
}

export interface CompressedSoundResult {
  blob: Blob
  duration: number
  sampleRate: number
  channels: number
  bitrate: number
  outputName: string
  format: 'MP3'
}

export interface CompressionStats {
  savedBytes: number
  percent: number
  description: string
}

export interface AcceptedFile<T extends FileSignatureSource = File> {
  file: T
  key: string
}

export interface CompressionBatchSummary<T> {
  readyItems: T[]
  totalOriginal: number
  totalCompressed: number
  overallStats: CompressionStats | null
}

export interface ZipSourceItem {
  outputName: string
  compressedBlob: Blob | null
}
