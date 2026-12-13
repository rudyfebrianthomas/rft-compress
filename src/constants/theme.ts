import type { ThemeMode } from '../types/navigation.ts'

export const THEME_STORAGE_KEY = 'theme'

export const THEME_META_COLORS: Record<ThemeMode, string> = {
  dark: '#18181b',
  light: '#ffffff',
}
