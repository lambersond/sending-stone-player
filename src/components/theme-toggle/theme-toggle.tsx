'use client'

import clsx from 'clsx'
import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { ICON_TARGET } from '@/constants/buttons'
import { useHydrated } from '@/hooks/use-hydrated'
import { arrows, stopOf } from '@/utils/arrows'

const THEMES = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
] as const

/** The themes, in the order drawn, as the arrow keys step through them. */
const VALUES: string[] = THEMES.map(({ value }) => value)

/**
 * The theme, Light, Dark or System, in the site's header and the sheet's cog alike. From item 141
 * it's a radio group with one Tab stop, the theme chosen; the arrow keys choose the next theme or
 * the one before, wrapping, and move focus to it, as the use picker's rows of chips do.
 */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  // The saved theme is only known in the browser, so the server and the first render in the
  // browser show no choice; it is filled in once hydrated. Till then the stop is Light in both.
  const hydrated = useHydrated()
  const current = hydrated ? theme : undefined
  const stop = stopOf(VALUES, current)

  return (
    <div
      role='radiogroup'
      aria-label='Theme'
      onKeyDown={event =>
        arrows(event, VALUES, stop, setTheme, 'data-theme-choice')
      }
      className='flex items-center rounded-lg border border-border p-0.5'
    >
      {THEMES.map(({ value, label, Icon }) => (
        <button
          key={value}
          type='button'
          role='radio'
          aria-checked={current === value}
          aria-label={label}
          title={label}
          tabIndex={value === stop ? 0 : -1}
          data-theme-choice={value}
          onClick={() => setTheme(value)}
          className={clsx(
            `${ICON_TARGET} rounded-md p-1.5 transition-colors`,
            current === value
              ? 'bg-primary text-on-primary'
              : 'text-text-secondary hover:bg-primary/10 hover:text-text-primary',
          )}
        >
          <Icon aria-hidden className='size-3.5' />
        </button>
      ))}
    </div>
  )
}
