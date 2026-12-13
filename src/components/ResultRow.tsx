import { motion } from 'motion/react'
import { RESULTS_TEXT } from '../constants/compression.ts'
import { ROW_TRANSITION_MOTION } from '../constants/motion.ts'
import type { ResultRowProps } from '../types/components.ts'
import { triggerUrlDownload } from '../utils/download.ts'
import { formatBytes, getCompressionStats } from '../utils/format.ts'
import { ResultRowActions } from './ResultRowActions.tsx'

export function ResultRow({
  item,
  meta,
  media,
  onRemove,
  onDownloaded,
  processingLabel = RESULTS_TEXT.defaultProcessingLabel,
  fallbackError = RESULTS_TEXT.defaultErrorLabel,
}: ResultRowProps) {
  const isReady = item.status === 'done'
  const isError = item.status === 'error'
  const stats = isReady
    ? getCompressionStats(item.originalSize, item.compressedSize)
    : null

  function handleDownload() {
    if (!item.compressedUrl) return
    triggerUrlDownload(item.compressedUrl, item.outputName)
    onDownloaded?.(item.id)
  }

  return (
    <motion.article
      initial={ROW_TRANSITION_MOTION.initial}
      animate={ROW_TRANSITION_MOTION.animate}
      exit={ROW_TRANSITION_MOTION.exit}
      transition={ROW_TRANSITION_MOTION.transition}
      className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4"
    >
      <div className="flex min-w-0 items-center gap-4">
        {media}

        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-[15px] font-medium text-ink sm:text-base">
              {item.outputName}
            </h3>
            <span className="rounded-full border border-border bg-bg px-2 py-0.5 font-mono text-[11px] font-medium text-ink">
              {item.format}
            </span>
            {meta && <span className="font-mono text-xs text-muted">{meta}</span>}
          </div>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-xs text-muted tabular-nums sm:text-[13px]">
            <span>{formatBytes(item.originalSize)}</span>
            {isReady && (
              <>
                <span aria-hidden="true">→</span>
                <strong className="font-medium text-ink">
                  {formatBytes(item.compressedSize)}
                </strong>
              </>
            )}
          </div>

          {item.status === 'processing' && (
            <p className="text-xs text-muted">{processingLabel}</p>
          )}

          {isReady && stats && (
            <p
              className={`text-xs font-medium sm:text-[13px] ${
                stats.savedBytes > 0 ? 'text-ink' : 'text-muted'
              }`}
            >
              {stats.description}
            </p>
          )}

          {isError && (
            <p className="text-xs text-error sm:text-[13px]">
              {item.error || fallbackError}
            </p>
          )}
        </div>
      </div>

      <ResultRowActions
        itemId={item.id}
        outputName={item.outputName}
        isReady={isReady}
        downloaded={item.downloaded}
        onDownload={handleDownload}
        onRemove={onRemove}
      />
    </motion.article>
  )
}
