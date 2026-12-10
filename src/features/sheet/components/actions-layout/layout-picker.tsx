'use client'

import clsx from 'clsx'
import { arrows, stopOf } from '@/utils/arrows'
import type { LAYOUTS } from './constants'
import type { Layout } from './types'

/**
 * The layouts offered, to choose one from: a radio group, from item 153 with one Tab stop, the
 * layout chosen, the arrow keys choosing the next offered or the one before, wrapping, and moving
 * focus to it, as Roll results and the theme above it do.
 */
export function LayoutPicker({
  layouts,
  layout,
  onChange,
}: Readonly<{
  layouts: typeof LAYOUTS
  layout: Layout
  onChange: (layout: Layout) => void
}>) {
  const ids = layouts.map(({ id }) => id)
  const stop = stopOf(ids, layout)
  return (
    <div
      role='radiogroup'
      aria-label='Actions layout'
      onKeyDown={event => arrows(event, ids, stop, onChange, 'data-layout')}
      className='flex rounded-lg border border-border bg-card p-0.5'
    >
      {layouts.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type='button'
          role='radio'
          aria-checked={layout === id}
          tabIndex={id === stop ? 0 : -1}
          data-layout={id}
          onClick={() => onChange(id)}
          className={clsx(
            'flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors',
            layout === id
              ? 'bg-primary/10 text-primary-text'
              : 'text-text-secondary hover:bg-primary/5 hover:text-text-primary',
          )}
        >
          <Icon aria-hidden className='size-4' />
          {label}
        </button>
      ))}
    </div>
  )
}
