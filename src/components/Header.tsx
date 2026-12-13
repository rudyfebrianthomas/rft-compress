import { motion } from 'motion/react'
import { Link, useLocation } from 'wouter'
import { NAV_PILL_TRANSITION } from '../constants/motion.ts'
import { NAV_ITEMS, PAGE_ROUTES, SITE_TEXT } from '../constants/navigation.ts'
import type { HeaderProps } from '../types/components.ts'
import { BrandLogoIcon, MoonIcon, SunIcon } from './icons/MediaIcons.tsx'

export function Header({ theme, onToggleTheme }: HeaderProps) {
  const [location] = useLocation()
  const isDark = theme === 'dark'

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg transition-colors">
      <a className="skip-link" href="#main-content">
        {SITE_TEXT.skipToContent}
      </a>
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-2 px-6 sm:gap-3 sm:px-8">
        <Link
          href={PAGE_ROUTES.home}
          className="inline-flex min-h-11 min-w-0 items-center gap-2 font-display text-sm font-semibold tracking-tight text-ink transition-opacity hover:opacity-75 sm:gap-2.5 sm:text-base"
        >
          <BrandLogoIcon />
          <span className="truncate">{SITE_TEXT.brand}</span>
        </Link>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <nav aria-label={SITE_TEXT.navAriaLabel} className="flex items-center gap-0.5">
            {NAV_ITEMS.map((item) => {
              const isActive = location === item.path
              return (
                <Link
                  key={item.id}
                  href={item.path}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative inline-flex min-h-11 items-center rounded-full px-2.5 text-xs font-medium transition-colors sm:px-3.5 sm:text-sm ${
                    isActive
                      ? 'text-accent-ink'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={NAV_PILL_TRANSITION}
                      className="absolute inset-x-0 inset-y-1.5 rounded-full bg-accent"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              )
            })}
          </nav>

          <span aria-hidden="true" className="h-4 w-px bg-border" />

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              isDark ? SITE_TEXT.themeSwitchToLight : SITE_TEXT.themeSwitchToDark
            }
            title={
              isDark ? SITE_TEXT.themeSwitchToLight : SITE_TEXT.themeSwitchToDark
            }
            className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink active:scale-[0.96]"
          >
            {isDark ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>
      </div>
    </header>
  )
}
