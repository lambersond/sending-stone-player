'use client'

import clsx from 'clsx'
import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'

/**
 * A block's heading that folds it away, or opens it again, as the Favorites strip's does: a button
 * in an `<h2>`, its chevron turned while folded, with an icon before the label, if any, and a count
 * after it, if any.
 * @param labelId - The label's id, which names the block.
 * @param controls - The id of what it folds.
 */
export function FoldHeading({
  labelId,
  controls,
  open,
  onToggle,
  icon,
  count,
  children,
}: Readonly<{
  labelId: string
  controls: string
  open: boolean
  onToggle: () => void
  icon?: ReactNode
  count?: number
  children: ReactNode
}>) {
  return (
    <h2>
      <button
        type='button'
        aria-expanded={open}
        aria-controls={controls}
        onClick={onToggle}
        className='-mx-1.5 flex items-center gap-1.5 rounded-lg px-1.5 py-0.5 transition-colors hover:bg-primary/5'
      >
        <ChevronDown
          aria-hidden
          className={clsx(
            'size-3.5 shrink-0 text-text-secondary transition-transform',
            !open && '-rotate-90',
          )}
        />
        {icon}
        <span
          id={labelId}
          className='text-xs font-semibold tracking-wider text-text-secondary uppercase'
        >
          {children}
        </span>
        {count !== undefined && (
          <span className='text-xs text-text-secondary tabular-nums opacity-70'>
            <span aria-hidden>{count}</span>
            <span className='sr-only'>, {count}</span>
          </span>
        )}
      </button>
    </h2>
  )
}
