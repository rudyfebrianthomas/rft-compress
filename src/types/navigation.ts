export type PageId = 'home' | 'image' | 'sound' | 'about'

export type ThemeMode = 'light' | 'dark'

export interface NavItem {
  id: PageId
  label: string
  path: string
}

export interface HomeToolCard {
  id: Extract<PageId, 'image' | 'sound'>
  title: string
  formats: string
  description: string
  action: string
}
