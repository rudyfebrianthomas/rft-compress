import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DropZone } from '../../src/components/DropZone.tsx'

describe('DropZone', () => {
  it('opens file picker on Enter/Space and forwards dropped files', () => {
    const onFilesSelected = vi.fn()
    const { container } = render(
      <DropZone onFilesSelected={onFilesSelected} />,
    )

    const dropButton = screen.getByRole('button', {
      name: /Upload images by dragging and dropping/i,
    })
    const input = container.querySelector('input[type="file"]') as HTMLInputElement
    const clickSpy = vi.spyOn(input, 'click').mockImplementation(() => {})

    fireEvent.keyDown(dropButton, { key: 'Enter' })
    fireEvent.keyDown(dropButton, { key: ' ' })
    expect(clickSpy).toHaveBeenCalledTimes(2)

    const file = new File(['png'], 'sample.png', { type: 'image/png' })
    fireEvent.dragEnter(dropButton)
    expect(screen.getByText('Drop images to compress')).toBeInTheDocument()

    fireEvent.drop(dropButton, {
      dataTransfer: { files: [file] },
    })
    expect(onFilesSelected).toHaveBeenCalledWith([file])
    expect(screen.getByText('Drop images here or browse')).toBeInTheDocument()
  })

  it('ignores drops and keyboard open when disabled', () => {
    const onFilesSelected = vi.fn()
    const { container } = render(
      <DropZone onFilesSelected={onFilesSelected} disabled />,
    )

    const dropButton = screen.getByRole('button')
    const input = container.querySelector('input[type="file"]') as HTMLInputElement
    const clickSpy = vi.spyOn(input, 'click').mockImplementation(() => {})

    fireEvent.keyDown(dropButton, { key: 'Enter' })
    fireEvent.drop(dropButton, {
      dataTransfer: { files: [new File(['x'], 'a.png', { type: 'image/png' })] },
    })

    expect(clickSpy).not.toHaveBeenCalled()
    expect(onFilesSelected).not.toHaveBeenCalled()
  })
})
