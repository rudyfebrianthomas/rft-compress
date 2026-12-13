import { RESULTS_TEXT } from '../constants/compression.ts'
import type { ResultRowActionsProps } from '../types/components.ts'
import { CheckIcon, CloseIcon } from './icons/MediaIcons.tsx'

export function ResultRowActions({
  itemId,
  outputName,
  isReady,
  downloaded,
  onDownload,
  onRemove,
}: ResultRowActionsProps) {
  return (
    <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
      <button
        type="button"
        onClick={onDownload}
        disabled={!isReady}
        className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 text-xs font-medium transition-colors active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-35 sm:text-sm ${
          downloaded
            ? 'border border-border-strong bg-surface text-ink hover:bg-surface-elevated'
            : 'bg-accent text-accent-ink hover:opacity-90'
        }`}
      >
        {downloaded && <CheckIcon />}
        {downloaded ? RESULTS_TEXT.downloadedLabel : RESULTS_TEXT.downloadLabel}
      </button>
      <button
        type="button"
        onClick={() => onRemove(itemId)}
        aria-label={`Remove ${outputName}`}
        title={`Remove ${outputName}`}
        className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-bg hover:text-ink active:scale-[0.96]"
      >
        <CloseIcon />
      </button>
    </div>
  )
}
