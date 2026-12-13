import { motion } from 'motion/react'
import { IMAGE_COMPRESS_CONFIG } from '../constants/compression.ts'
import { useFileDrop } from '../hooks/useFileDrop.ts'
import type { DropZoneProps } from '../types/components.ts'
import { UploadIcon } from './icons/MediaIcons.tsx'

export function DropZone({
  onFilesSelected,
  disabled = false,
  accept = IMAGE_COMPRESS_CONFIG.dropZone.accept,
  ariaLabel = IMAGE_COMPRESS_CONFIG.dropZone.ariaLabel,
  idleTitle = IMAGE_COMPRESS_CONFIG.dropZone.idleTitle,
  dragTitle = IMAGE_COMPRESS_CONFIG.dropZone.dragTitle,
  formatHint = IMAGE_COMPRESS_CONFIG.dropZone.formatHint,
  buttonLabel = IMAGE_COMPRESS_CONFIG.dropZone.buttonLabel,
}: DropZoneProps) {
  const {
    inputRef,
    isDragging,
    handleDragEnter,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleInputChange,
    openPicker,
    handleKeyDown,
  } = useFileDrop({ disabled, onFilesSelected })

  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-label={ariaLabel}
      onClick={openPicker}
      onKeyDown={handleKeyDown}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      animate={{ scale: isDragging ? 1.006 : 1 }}
      transition={{ duration: 0.16, ease: 'easeOut' }}
      className={`group relative flex min-h-70 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-14 text-center transition-all sm:min-h-80 ${
        isDragging
          ? 'border-accent bg-accent/6'
          : 'border-border-strong bg-surface/60 hover:border-ink/45 hover:bg-surface'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={accept}
        onChange={handleInputChange}
        className="sr-only"
      />

      <div
        className={`mb-5 grid size-12 place-items-center rounded-full border transition-colors ${
          isDragging
            ? 'border-accent bg-accent text-accent-ink'
            : 'border-border bg-bg text-ink group-hover:border-border-strong'
        }`}
      >
        <UploadIcon />
      </div>

      <p className="text-xl font-medium tracking-tight text-ink sm:text-2xl">
        {isDragging ? dragTitle : idleTitle}
      </p>
      <p className="mt-2 font-mono text-xs tracking-wide text-muted">
        {formatHint}
      </p>

      <span className="mt-7 inline-flex min-h-11 items-center rounded-full bg-accent px-6 text-sm font-medium text-accent-ink transition-transform group-hover:opacity-90 group-active:scale-[0.98]">
        {buttonLabel}
      </span>
    </motion.div>
  )
}
