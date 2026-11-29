'use client'

import type { ReactNode } from 'react'

/**
 * How many spell slots are left of how many, in figures and in words, after what's given, such as
 * their dots; or alone, as the Actions tab's spell-level headings show it.
 */
export function SlotCount({
  value,
  max,
  children,
}: Readonly<{ value: number; max: number; children?: ReactNode }>) {
  return (
    <span className='flex shrink-0 items-center gap-2'>
      {children}
      <span
        aria-hidden
        className='text-xs font-semibold text-text-secondary tabular-nums'
      >
        {value}/{max}
      </span>
      <span className='sr-only'>
        {value} of {max} spell slots left
      </span>
    </span>
  )
}
