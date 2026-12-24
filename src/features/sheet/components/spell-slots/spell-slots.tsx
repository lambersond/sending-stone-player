'use client'

import { useState, type SyntheticEvent } from 'react'
import clsx from 'clsx'
import { useCharging } from '../charging/use-charging'
import { SlotCount } from './slot-count'
import { slotsName, slotsLive, MAX_PIPS } from './utils'
import { ConfirmModal } from '@/components/modal/confirm-modal'
import { slotWords } from '@/features/sheet/utils/slot-words'
import type { Asked, DotsAlign } from './types'
import type { ChargeActions } from '../charging/types'
import type { SpellSlotPool } from '@/features/sheet/utils/types'
import type { SpellSlotOp } from '@/types/sending-stone'

/**
 * Spell slots, such as a spell level's: a pip for each, filled for each left, and how many are
 * left of how many. From module 0.42.1, where the game takes it, each a button that asks before
 * spending one, or restoring one: a filled one spends, a hollow one restores.
 * @param pool - Which pool they are, for its dots to spend and restore it, as the Spells tab's
 *   headings, the Actions tab's Spell slots and a spell-slots favorite give it; none for a count
 *   only to look at.
 * @param align - Which side the lines of its dots keep to where they wrap: the start unless told,
 *   or the end, as the Actions tab's Spell slots asks, so that its counts line up (v0.55).
 */
export function SpellSlots({
  value,
  max,
  pool,
  align = 'start',
}: Readonly<{
  value: number
  max: number
  pool?: SpellSlotPool
  align?: DotsAlign
}>) {
  const charging = useCharging()
  if (pool && slotsLive(pool, max, charging)) {
    return (
      <LiveSlots
        value={value}
        max={max}
        pool={pool}
        align={align}
        charging={charging}
      />
    )
  }
  return (
    <SlotCount value={value} max={max}>
      <Pips value={value} max={max} />
    </SlotCount>
  )
}

/** Stops an event at the confirm, so that it never reaches a row's menu around the dots. */
const stop = (event: SyntheticEvent) => event.stopPropagation()

/**
 * A pool's dots as buttons, from module 0.42.1, each asking first: its confirm sits beside them,
 * not among them, in a wrapper that takes no room, which keeps a press on its words from opening
 * the menu of a row the dots are in, as a favorite's.
 */
function LiveSlots({
  value,
  max,
  pool,
  align,
  charging,
}: Readonly<{
  value: number
  max: number
  pool: SpellSlotPool
  align: DotsAlign
  charging: ChargeActions
}>) {
  const [open, setOpen] = useState(false)
  // What the confirm asks and does, frozen as the dot is tapped: a slot the game spends meanwhile,
  // as a cast in Foundry does, never turns it into another, and the count it names is the one the
  // player saw, which the game makes it only from.
  const [asked, setAsked] = useState<Asked>(() => ({
    pool,
    op: 'spend',
    from: value,
    max,
  }))
  const waiting = charging.slotWaiting?.(pool.id) ?? false
  const ask = (op: SpellSlotOp) => {
    if (waiting) return
    setAsked({ pool, op, from: value, max })
    setOpen(true)
  }
  const spend = asked.op === 'spend'
  const verb = spend ? 'Spend' : 'Restore'
  const after = spend ? asked.from - 1 : asked.from + 1
  return (
    <>
      <SlotCount value={value} max={max}>
        <SlotDots
          value={value}
          max={max}
          pool={pool}
          align={align}
          waiting={waiting}
          onTap={ask}
        />
      </SlotCount>
      <div
        className='contents'
        onPointerDown={stop}
        onContextMenu={stop}
        onClick={stop}
      >
        <ConfirmModal
          open={open}
          onClose={() => setOpen(false)}
          title={`${verb} ${slotWords(asked.pool)}?`}
          confirmLabel={verb}
          focusCancel
          onConfirm={async () => {
            charging.slot?.(asked.pool, asked.op, asked.from)
          }}
        >
          <p>
            {asked.from} of {asked.max} left, {after} once it’s{' '}
            {spend ? 'spent' : 'restored'}. Foundry’s chat will say so.
          </p>
        </ConfirmModal>
      </div>
    </>
  )
}

/**
 * The dots, from module 0.42.1, in a group named as the pool's heading names it: a button for each
 * slot, filled for each left, which spends one, hollow for each used, which restores one; with
 * more left than the pool's maximum, as dnd5e's temporary slots, each filled. Each a finger's
 * height, 28 by 44 pixels, on a tablet too (v0.44). Dimmed while what was sent waits for the game,
 * when a tap does nothing. Where there isn't room for them all, as nine beneath a favorite's name
 * on a narrow phone or in a tablet's list, they wrap onto another line, the count beside them,
 * rather than running past the card; each line at the side `align` names.
 */
function SlotDots({
  value,
  max,
  pool,
  align,
  waiting,
  onTap,
}: Readonly<{
  value: number
  max: number
  pool: SpellSlotPool
  align: DotsAlign
  waiting: boolean
  onTap: (op: SpellSlotOp) => void
}>) {
  return (
    <span
      role='group'
      aria-label={slotsName(pool)}
      aria-busy={waiting || undefined}
      className={clsx('flex flex-wrap gap-0', align === 'end' && 'justify-end')}
    >
      {Array.from({ length: max }, (_, index) => {
        const filled = index < value
        const name = `${filled ? 'Spend' : 'Restore'} ${slotWords(pool)}, ${value} of ${max} left`
        return (
          <button
            // By its place, so that the dot tapped keeps focus as the count changes.
            key={index}
            type='button'
            aria-label={name}
            aria-haspopup='dialog'
            title={name}
            aria-disabled={waiting || undefined}
            onClick={() => onTap(filled ? 'spend' : 'restore')}
            className={clsx(
              'inline-flex h-11 w-7 items-center justify-center rounded-md transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary',
              waiting && 'opacity-60',
            )}
          >
            <span
              className={clsx(
                'size-2.5 rounded-full border-2 border-primary',
                filled && 'bg-primary',
              )}
            />
          </button>
        )
      })}
    </span>
  )
}

/**
 * A pip for each of a count, such as spell slots or hit dice, filled for each left; none past
 * nine, where the number beside them says it alone. Only to look at, as the words beside them say
 * the same.
 */
function Pips({ value, max }: Readonly<{ value: number; max: number }>) {
  if (max > MAX_PIPS) return
  return (
    <span aria-hidden className='flex gap-1'>
      {Array.from({ length: max }, (_, index) => (
        <span
          key={index}
          className={clsx(
            'size-2.5 rounded-full border-2 border-primary',
            index < value && 'bg-primary',
          )}
        />
      ))}
    </span>
  )
}
