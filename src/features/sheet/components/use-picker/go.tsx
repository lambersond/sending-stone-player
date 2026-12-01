'use client'

import clsx from 'clsx'
import { Sparkles } from 'lucide-react'

/**
 * The button that makes it, with no one to pick, or once they're picked: below what's above it,
 * unless `className` places it otherwise, as in a row beside the warning; its sparkle before its
 * words unless `glyph` is false, as beside the warning, so that a count of two figures stays on one
 * line on a phone.
 */
export function Go({
  label,
  disabled = false,
  className = 'mt-3',
  glyph = true,
  onGo,
}: Readonly<{
  label: string
  disabled?: boolean
  className?: string
  /** Whether its sparkle shows before its words. */
  glyph?: boolean
  onGo: () => void
}>) {
  return (
    <button
      type='button'
      disabled={disabled}
      onClick={onGo}
      className={clsx(
        'flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-semibold text-on-primary transition-colors hover:bg-primary/90 disabled:opacity-40',
        className,
      )}
    >
      {glyph && <Sparkles aria-hidden className='size-4' />}
      {label}
    </button>
  )
}
