import type { ReactNode } from 'react'
import type { BaseMediaItem, ImageItem, SoundItem } from './media.ts'
import type { ThemeMode } from './navigation.ts'

export interface DropZoneCopy {
  accept: string
  ariaLabel: string
  idleTitle: string
  dragTitle: string
  formatHint: string
  buttonLabel: string
}

export interface DropZoneProps extends Partial<DropZoneCopy> {
  onFilesSelected: (files: File[]) => void
  disabled?: boolean
}

export interface HeaderProps {
  theme: ThemeMode
  onToggleTheme: () => void
}

export interface LoadingOverlayProps {
  visible: boolean
  completedCount: number
  totalCount: number
  currentFileName?: string
  label?: string
}

export interface CompressionResultsSectionProps<T extends BaseMediaItem> {
  items: T[]
  zipFilename: string
  ariaLabel: string
  renderItem: (item: T) => ReactNode
  onClearAll: () => void
  onDownloaded?: (ids: string[]) => void
}

export interface ResultRowProps {
  item: BaseMediaItem
  meta?: string
  media: ReactNode
  onRemove: (id: string) => void
  onDownloaded?: (id: string) => void
  processingLabel?: string
  fallbackError?: string
}

export interface ResultRowActionsProps {
  itemId: string
  outputName: string
  isReady: boolean
  downloaded: boolean
  onDownload: () => void
  onRemove: (id: string) => void
}

export interface ImageResultCardProps {
  item: ImageItem
  onRemove: (id: string) => void
  onDownloaded?: (id: string) => void
}

export interface SoundResultCardProps {
  item: SoundItem
  onRemove: (id: string) => void
  onDownloaded?: (id: string) => void
}

export interface MediaCompressPageProps<T extends BaseMediaItem> {
  title: string
  subtitle: string
  sectionAriaLabel: string
  controls: ReactNode
  hasStaleSetting: boolean
  reapplyLabel: string
  dropZone: DropZoneCopy
  items: T[]
  zipFilename: string
  resultsAriaLabel: string
  duplicateNotice?: string
  uploadError?: string
  onFilesSelected: (files: File[]) => void
  onRecompressAll: () => void
  onMarkDownloaded?: (ids: string[]) => void
  onClearAll: () => void
  renderItem: (item: T) => ReactNode
}

export interface CompressImagePageProps {
  items: ImageItem[]
  quality: number
  duplicateNotice?: string
  uploadError?: string
  onQualityChange: (quality: number) => void
  onFilesSelected: (files: File[]) => void
  onRecompressAll: () => void
  onMarkDownloaded?: (ids: string[]) => void
  onRemoveItem: (id: string) => void
  onClearAll: () => void
}

export interface CompressSoundPageProps {
  items: SoundItem[]
  bitrate: number
  duplicateNotice?: string
  uploadError?: string
  onBitrateChange: (bitrate: number) => void
  onFilesSelected: (files: File[]) => void
  onRecompressAll: () => void
  onMarkDownloaded?: (ids: string[]) => void
  onRemoveItem: (id: string) => void
  onClearAll: () => void
}

export interface PageTransitionProps {
  children: ReactNode
  className?: string
}
