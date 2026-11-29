'use client'

import clsx from 'clsx'
import type { SpellsShown } from './types'
import type { Ref } from 'react'

/** How each of Prepared and All is drawn, as pressed or not: a finger's height, as the search. */
const choiceClass = (on: boolean) =>
  clsx(
    'flex h-full items-center rounded-md px-3 text-sm font-semibold transition-colors',
    on
      ? 'bg-primary/10 text-primary-text'
      : 'text-text-secondary hover:bg-primary/5 hover:text-text-primary',
  )

/**
 * Show: Prepared or All (v0.55), what the Spells tab lists, each a button pressed while it's the
 * one chosen; while Prepared is, All says how many it hides, as "All · 9 hidden", read "All, 9
 * hidden".
 * @param allRef - All, which takes focus where Show all chooses it.
 */
export function ShownPicker({
  shown,
  hidden,
  onChange,
  allRef,
}: Readonly<{
  shown: SpellsShown
  hidden: number
  onChange: (shown: SpellsShown) => void
  allRef: Ref<HTMLButtonElement>
}>) {
  const counts = shown === 'prepared' && hidden > 0
  return (
    <div className='flex items-center gap-2'>
      <span
        aria-hidden
        className='text-xs font-semibold tracking-wider text-text-secondary uppercase'
      >
        Show
      </span>
      <div
        role='group'
        aria-label='Show spells'
        className='flex h-11 rounded-lg border border-border bg-card p-0.5'
      >
        <button
          type='button'
          aria-pressed={shown === 'prepared'}
          onClick={() => onChange('prepared')}
          className={choiceClass(shown === 'prepared')}
        >
          Prepared
        </button>
        <button
          ref={allRef}
          type='button'
          aria-pressed={shown === 'all'}
          // Read "All, 9 hidden" where it shows "All · 9 hidden", whatever reads it.
          aria-label={counts ? `All, ${hidden} hidden` : undefined}
          onClick={() => onChange('all')}
          className={choiceClass(shown === 'all')}
        >
          {counts ? `All · ${hidden} hidden` : 'All'}
        </button>
      </div>
    </div>
  )
}
