import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useBatchRunner } from '../../src/hooks/useBatchRunner.ts'
import type { BaseMediaItem } from '../../src/types/media.ts'

function makeEntry(name: string): BaseMediaItem {
  return {
    id: name,
    fileKey: name,
    file: new File(['x'], name),
    outputName: name,
    format: 'WEBP',
    originalSize: 10,
    compressedSize: 0,
    compressedBlob: null,
    compressedUrl: null,
    status: 'processing',
    error: null,
    downloaded: false,
  }
}

describe('useBatchRunner', () => {
  it('processes entries sequentially and clears loadingState when finished', async () => {
    const { result } = renderHook(() => useBatchRunner())
    const processed: string[] = []

    await act(async () => {
      await result.current.runBatch(
        [makeEntry('a.png'), makeEntry('b.png')],
        'Compressing images',
        async (entry) => {
          processed.push(entry.outputName)
        },
      )
    })

    expect(processed).toEqual(['a.png', 'b.png'])
    expect(result.current.loadingState).toBeNull()
  })

  it('resets loadingState even if runner throws', async () => {
    const { result } = renderHook(() => useBatchRunner())

    await expect(
      act(async () => {
        await result.current.runBatch(
          [makeEntry('fail.png')],
          'Compressing',
          async () => {
            throw new Error('boom')
          },
        )
      }),
    ).rejects.toThrow('boom')

    expect(result.current.loadingState).toBeNull()
  })
})
