import type { BaseMediaItem } from './media.ts'

export type RunBatchFn = <T extends BaseMediaItem>(
  entries: T[],
  label: string,
  runner: (entry: T) => Promise<void>,
) => Promise<void>

export interface UseMediaQueueOptions<
  TItem extends BaseMediaItem,
  TSetting,
  TResult extends { blob: Blob },
> {
  setting: TSetting
  loadingLabel: string
  allowedFormats: string
  isSupported: (file: File) => boolean
  createPending: (file: File, fileKey: string, setting: TSetting) => TItem
  compress: (file: File, setting: TSetting) => Promise<TResult>
  applyResult: (
    item: TItem,
    result: TResult,
    setting: TSetting,
    compressedUrl: string,
  ) => TItem
  runBatch: RunBatchFn
}

export interface UseFileDropOptions {
  disabled: boolean
  onFilesSelected: (files: File[]) => void
}
