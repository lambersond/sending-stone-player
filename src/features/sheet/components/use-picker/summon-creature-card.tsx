'use client'

import clsx from 'clsx'
import { creatureLineWords } from '@/features/sheet/utils/summons'
import type { SummonCreature } from '@/types/sending-stone'

/**
 * A creature a summoning may summon, from module 0.58.0, as a radio: its name, its size, creature
 * type and Challenge Rating, its armor class and speeds, and its compendium where the list draws on
 * more than one, all of it said.
 */
export function SummonCreatureCard({
  each,
  checked,
  stop,
  source,
  onCheck,
}: Readonly<{
  each: SummonCreature
  checked: boolean
  /** Whether it takes the group's tab stop. */
  stop: boolean
  /** Whether its compendium is shown, where the list draws on more than one. */
  source: boolean
  onCheck: (uuid: string) => void
}>) {
  const line = creatureLineWords(each.size, each.type, each.cr)
  const facts = [
    typeof each.ac === 'number' ? `AC ${each.ac}` : undefined,
    ...each.speeds,
    source && each.source ? each.source : undefined,
  ].filter(fact => fact !== undefined)
  return (
    <button
      type='button'
      role='radio'
      aria-checked={checked}
      aria-label={[each.name, line, ...facts].join(', ')}
      tabIndex={stop ? 0 : -1}
      data-summon-creature={each.uuid}
      onClick={() => onCheck(each.uuid)}
      className={clsx(
        'flex min-h-11 flex-col gap-1 rounded-xl border p-3 text-left transition-colors',
        checked
          ? 'border-primary bg-primary/10 ring-1 ring-primary'
          : 'border-border bg-card hover:border-primary/50',
      )}
    >
      <span className='block font-semibold'>{each.name}</span>
      <span className='block text-xs text-text-secondary'>{line}</span>
      {facts.length > 0 && (
        <span className='flex flex-wrap gap-x-3 gap-y-1 text-xs text-text-secondary'>
          {facts.map(fact => (
            <span key={fact}>{fact}</span>
          ))}
        </span>
      )}
    </button>
  )
}
