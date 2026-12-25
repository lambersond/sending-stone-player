'use client'

import { useRef, type RefObject } from 'react'
import { DamageChip } from '../action-chips/damage-chip'
import { ActivityEntry } from '../action-entry/activity-entry'
import { useFocusToName } from '../row-roll/use-focus-to-name'
import type { AgainRoll, KeptRoll } from './types'
import type { ActionRows, DamageActions } from '../action-entry/types'
import type { SheetAction } from '@/types/sending-stone'

/**
 * The rolls a row keeps beneath it while its spell lasts (ROADMAP item 192), whether it's open or
 * not: its spell's own damage or healing again, and its later rolls, each as the opened row lists
 * its other activities. Nothing where it keeps none. As one goes with focus in it, the row's name
 * has it.
 */
export function KeptRolls({
  kept,
  parent,
  rows,
  nameRef,
  muted,
  section,
}: Readonly<{
  kept: KeptRoll[]
  parent: SheetAction
  rows: ActionRows
  /** The row's name, the button that opens it. */
  nameRef: RefObject<HTMLElement | null>
  muted?: boolean
  section?: string
}>) {
  if (kept.length === 0) return null
  return (
    <ul
      aria-label={`${parent.name}: its later rolls`}
      className='mb-1.5 ml-[1.625rem] border-l border-border pl-[1.5rem]'
    >
      {kept.map(roll =>
        'target' in roll ? (
          <AgainEntry
            key={roll.key}
            again={roll}
            damage={rows.damage}
            nameRef={nameRef}
          />
        ) : (
          <ActivityEntry
            key={roll.key}
            other={roll}
            parent={parent}
            rows={rows}
            muted={muted}
            section={section}
            nameRef={nameRef}
          />
        ),
      )}
    </ul>
  )
}

/** A held spell's own damage or healing, to roll again with nothing cast or spent. */
function AgainEntry({
  again: { name, detail, spell, target },
  damage,
  nameRef,
}: Readonly<{
  again: AgainRoll
  damage: DamageActions
  nameRef: RefObject<HTMLElement | null>
}>) {
  const own = useRef<HTMLLIElement>(null)
  useFocusToName(own, nameRef)
  return (
    <li
      ref={own}
      className='flex flex-wrap items-center gap-x-2 gap-y-0 py-0.5 pr-1.5'
    >
      <span className='min-w-[8.5rem] flex-1 py-0.5'>
        <span className='block truncate text-sm'>{name}</span>
        <span className='block truncate text-xs text-text-secondary'>
          {detail}
        </span>
      </span>
      <span className='ml-auto flex shrink-0'>
        <DamageChip
          name={spell}
          formula={target.formula}
          healing={target.healing === true}
          target={target}
          damage={damage}
          again
        />
      </span>
    </li>
  )
}
