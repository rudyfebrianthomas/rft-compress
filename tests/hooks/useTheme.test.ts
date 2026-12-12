import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getInitialTheme, useTheme } from '../../src/hooks/useTheme.ts'

describe('useTheme', () => {
  beforeEach(() => {
    delete document.documentElement.dataset.theme
    document.documentElement.style.colorScheme = ''
    localStorage.clear()
    document.head.innerHTML = '<meta name="theme-color" content="#ffffff" />'
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('resolves initial theme from dataset, localStorage, or media query', () => {
    document.documentElement.dataset.theme = 'dark'
    expect(getInitialTheme()).toBe('dark')

    delete document.documentElement.dataset.theme
    localStorage.setItem('theme', 'dark')
    expect(getInitialTheme()).toBe('dark')

    localStorage.clear()
    window.matchMedia = vi.fn().mockImplementation(() => ({
      matches: true,
      media: '(prefers-color-scheme: dark)',
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))
    expect(getInitialTheme()).toBe('dark')
  })

  it('toggles theme and syncs DOM, localStorage, and theme-color meta tag', () => {
    const { result } = renderHook(() => useTheme())

    expect(result.current.theme).toBe('light')
    expect(document.documentElement.dataset.theme).toBe('light')

    act(() => {
      result.current.toggleTheme()
    })

    expect(result.current.theme).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(document.documentElement.style.colorScheme).toBe('dark')
    expect(localStorage.getItem('theme')).toBe('dark')
    expect(
      document.querySelector('meta[name="theme-color"]')?.getAttribute('content'),
    ).toBe('#18181b')
  })
})
