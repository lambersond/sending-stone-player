'use client'

import { X } from 'lucide-react'
import type { ChosenCreature } from './types'
import type { RefObject } from 'react'

/** A small plain button's look, as the row's Choose… and Change… are drawn. */
const ROW_BUTTON =
  'inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-border px-3 text-sm font-semibold text-text-primary hover:bg-primary/5'

/**
 * A summoning's Creature row, from module 0.58.0, for one whose player may choose its creature:
 * that their Gamemaster chooses in Foundry, and Choose…, which opens the list; or the creature
 * chosen, its size, type and Challenge Rating under it, with Change… and a way to let their
 * Gamemaster choose after all.
 */
export function SummonCreatureRow({
  creature,
  chooseRef,
  changeRef,
  onChoose,
  onDrop,
}: Readonly<{
  creature?: ChosenCreature
  chooseRef: RefObject<HTMLButtonElement | null>
  changeRef: RefObject<HTMLButtonElement | null>
  onChoose: () => void
  onDrop: () => void
}>) {
  return (
    <fieldset className='min-w-0'>
      <legend className='mb-1.5 text-xs font-semibold text-text-secondary'>
        Creature
      </legend>
      {creature ? (
        <div className='flex items-center gap-2'>
          <span className='min-w-0 flex-1'>
            <span className='block truncate font-semibold'>
              {creature.name}
            </span>
            <span className='block text-xs text-text-secondary'>
              {creature.line}
            </span>
          </span>
          <button
            ref={changeRef}
            type='button'
            aria-label={`Change the creature, ${creature.name}`}
            onClick={onChoose}
            className={ROW_BUTTON}
          >
            Change…
          </button>
          <button
            type='button'
            aria-label='Let your Gamemaster choose'
            onClick={onDrop}
            className='inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-text-secondary hover:bg-primary/5'
          >
            <X aria-hidden className='size-4' />
          </button>
        </div>
      ) : (
        <div className='flex items-center gap-2'>
          <p className='min-w-0 flex-1 text-sm text-text-secondary'>
            Your Gamemaster chooses in Foundry.
          </p>
          <button
            ref={chooseRef}
            type='button'
            aria-label='Choose a creature'
            onClick={onChoose}
            className={ROW_BUTTON}
          >
            Choose…
          </button>
        </div>
      )}
    </fieldset>
  )
}
