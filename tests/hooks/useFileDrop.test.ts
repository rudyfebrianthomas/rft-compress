import { act, renderHook } from '@testing-library/react'
import type { ChangeEvent, DragEvent, KeyboardEvent } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { useFileDrop } from '../../src/hooks/useFileDrop.ts'

function makeDragEvent(files: File[] = []): DragEvent<HTMLDivElement> {
  return {
    preventDefault: vi.fn(),
    stopPropagation: vi.fn(),
    dataTransfer: {
      dropEffect: '',
      files,
    },
  } as unknown as DragEvent<HTMLDivElement>
}

describe('useFileDrop', () => {
  it('tracks nested drag depth, handles drops, input selection, and keyboard activation', () => {
    const onFilesSelected = vi.fn()
    const { result } = renderHook(() =>
      useFileDrop({ disabled: false, onFilesSelected }),
    )

    const click = vi.fn()
    result.current.inputRef.current = { click } as unknown as HTMLInputElement

    act(() => {
      result.current.handleDragEnter(makeDragEvent())
      result.current.handleDragEnter(makeDragEvent())
    })
    expect(result.current.isDragging).toBe(true)

    const overEvent = makeDragEvent()
    act(() => {
      result.current.handleDragOver(overEvent)
    })
    expect(overEvent.dataTransfer?.dropEffect).toBe('copy')

    act(() => {
      result.current.handleDragLeave(makeDragEvent())
    })
    expect(result.current.isDragging).toBe(true)

    act(() => {
      result.current.handleDragLeave(makeDragEvent())
    })
    expect(result.current.isDragging).toBe(false)

    const file = new File(['abc'], 'a.png', { type: 'image/png' })
    act(() => {
      result.current.handleDrop(makeDragEvent([file]))
    })
    expect(onFilesSelected).toHaveBeenCalledWith([file])

    const inputTarget = {
      files: [file],
      value: 'C:\\fakepath\\a.png',
    }
    act(() => {
      result.current.handleInputChange({
        target: inputTarget,
      } as unknown as ChangeEvent<HTMLInputElement>)
    })
    expect(inputTarget.value).toBe('')
    expect(onFilesSelected).toHaveBeenCalledTimes(2)

    const keyEvent = {
      key: 'Enter',
      preventDefault: vi.fn(),
    } as unknown as KeyboardEvent<HTMLDivElement>
    act(() => {
      result.current.handleKeyDown(keyEvent)
    })
    expect(keyEvent.preventDefault).toHaveBeenCalled()
    expect(click).toHaveBeenCalledTimes(1)
  })

  it('ignores drops and picker opens when disabled', () => {
    const onFilesSelected = vi.fn()
    const { result } = renderHook(() =>
      useFileDrop({ disabled: true, onFilesSelected }),
    )
    const click = vi.fn()
    result.current.inputRef.current = { click } as unknown as HTMLInputElement

    const file = new File(['abc'], 'a.png', { type: 'image/png' })
    act(() => {
      result.current.handleDrop(makeDragEvent([file]))
      result.current.openPicker()
    })

    expect(onFilesSelected).not.toHaveBeenCalled()
    expect(click).not.toHaveBeenCalled()
  })
})
