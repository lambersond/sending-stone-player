'use client'

import clsx from 'clsx'
import { allLabelOf } from './utils'
import type { SpellsShown } from './types'
import type { Ref } from 'react'

/**
 * How each of All and Prepared is drawn, as pressed or not: a finger's height, as the search, and
 * with tabular figures, so that All stays about as wide as its count changes by one with as many
 * figures (in Chromium within 2 px, where proportional figures move it up to 5).
 */
const choiceClass = (on: boolean) =>
  clsx(
    'flex h-full items-center rounded-md px-3 text-sm font-semibold tabular-nums transition-colors',
    on
      ? 'bg-primary/10 text-primary-text'
      : 'text-text-secondary hover:bg-primary/5 hover:text-text-primary',
  )

/**
 * Show: All or Prepared (v0.55; All first, with how many spells, v0.56), what the Spells tab
 * lists, each a button pressed while it's the one chosen. All says how many spells there are,
 * whichever is chosen: "All (12)", read "All, 12 spells".
 * @param total - How many spells the tab lists under All, as spellCount counts them.
 * @param allRef - All, which takes focus where Show all chooses it.
 */
export function ShownPicker({
  shown,
  total,
  onChange,
  allRef,
}: Readonly<{
  shown: SpellsShown
  total: number
  onChange: (shown: SpellsShown) => void
  allRef: Ref<HTMLButtonElement>
}>) {
  const all = allLabelOf(total)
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
          ref={allRef}
          type='button'
          aria-pressed={shown === 'all'}
          // Read "All, 12 spells" where it shows "All (12)", whatever reads it.
          aria-label={all.said}
          onClick={() => onChange('all')}
          className={choiceClass(shown === 'all')}
        >
          {all.shown}
        </button>
        <button
          type='button'
          aria-pressed={shown === 'prepared'}
          onClick={() => onChange('prepared')}
          className={choiceClass(shown === 'prepared')}
        >
          Prepared
        </button>
      </div>
    </div>
  )
}
