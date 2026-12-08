'use client'

import clsx from 'clsx'
import type { ChipOption } from './types'
import type { Ref } from 'react'

/**
 * A choice in a row of them, drawn only by `ChipRow`: its name, cut short where `truncate`, then
 * what follows it muted after " · ", as "1st · 2 left". A `tall` one is as tall as a finger on a
 * phone, as damage on its own's are (module 0.41.0). From item 123 it's a Tab stop only where it's
 * its row's `stop`, found by the arrow keys by its `data-chip`.
 */
export function Chip({
  ref,
  chip,
  stop,
  tall = false,
  selected,
  onSelect,
}: Readonly<{
  ref?: Ref<HTMLElement>
  chip: ChipOption
  /** Whether it's its row's one Tab stop. */
  stop: boolean
  tall?: boolean
  selected: boolean
  onSelect: () => void
}>) {
  const { id, label, name, note, disabled = false, truncate = false } = chip
  return (
    <button
      ref={ref as Ref<HTMLButtonElement>}
      type='button'
      role='radio'
      aria-checked={selected}
      aria-label={label}
      disabled={disabled}
      tabIndex={stop ? 0 : -1}
      data-chip={id}
      onClick={onSelect}
      className={clsx(
        'max-w-full rounded-lg border px-2.5 py-1 text-sm font-semibold tabular-nums transition-colors disabled:opacity-40',
        tall && 'min-h-11 sm:min-h-9',
        selected
          ? 'border-primary bg-primary/10 text-primary-text'
          : 'border-border hover:bg-primary/5',
      )}
    >
      {truncate ? <span className='block truncate'>{name}</span> : name}
      {note !== undefined && (
        <span className='font-normal text-text-secondary'>{` · ${note}`}</span>
      )}
    </button>
  )
}
