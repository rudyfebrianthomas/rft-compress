import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LoadingOverlay } from '../../src/components/LoadingOverlay.tsx'

describe('LoadingOverlay', () => {
  it('renders progress details when visible and restores body scroll on unmount', () => {
    document.body.style.overflow = 'auto'

    const { rerender, unmount } = render(
      <LoadingOverlay
        visible={false}
        completedCount={0}
        totalCount={3}
        currentFileName="photo.png"
      />,
    )

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(document.body.style.overflow).toBe('auto')

    rerender(
      <LoadingOverlay
        visible={true}
        completedCount={2}
        totalCount={3}
        currentFileName="photo.png"
        label="Optimizing images"
      />,
    )

    expect(
      screen.getByRole('dialog', { name: 'Optimizing images' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/2 \/ 3/)).toBeInTheDocument()
    expect(screen.getByText('photo.png')).toBeInTheDocument()
    expect(document.body.style.overflow).toBe('hidden')

    unmount()
    expect(document.body.style.overflow).toBe('auto')
  })
})
