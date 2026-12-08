'use client'

import clsx from 'clsx'
import { Sparkles } from 'lucide-react'

/**
 * The button that makes it, with no one to pick, or once they're picked: below what's above it,
 * unless `className` places it otherwise, as in a row beside the warning; its sparkle before its
 * words unless `glyph` is false, as beside the warning, so that a count of two figures stays on one
 * line on a phone. From item 119, `describedBy` names the line that says why no one is listed, so
 * that a screen reader hears it with the button.
 */
export function Go({
  label,
  disabled = false,
  className = 'mt-3',
  glyph = true,
  describedBy,
  onGo,
}: Readonly<{
  label: string
  disabled?: boolean
  className?: string
  /** Whether its sparkle shows before its words. */
  glyph?: boolean
  /** The id of what describes it, such as why no one is listed. */
  describedBy?: string
  onGo: () => void
}>) {
  return (
    <button
      type='button'
      disabled={disabled}
      aria-describedby={describedBy}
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
