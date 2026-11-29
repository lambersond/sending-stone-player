'use client'

import { FoldHeading } from '../fold-heading/fold-heading'
import { SpellSlots } from '../spell-slots/spell-slots'
import { poolsOf } from './utils'
import { useSheetId } from '@/features/sheet/hooks/use-sheet-ids'
import { useStoredChoice } from '@/hooks/use-stored'
import type { SheetSpellSection } from '@/types/sending-stone'

/** Where this browser keeps whether Spell slots is folded, after which the character's id. */
const SLOTS_SHOWN_KEY = 'sending-stone:spell-slots-shown'
const SHOWN = ['open', 'closed'] as const

/**
 * Spell slots at the top of the Actions tab (v0.55): a row for each pool the character has slots
 * of, as the Spells tab lists them, with its dots, which spend and restore them where the Spells
 * tab's do, asking first, and show the count only where those do. A level with no spell among the
 * actions has its row too, as the 2nd-level slot an upcast spell spent. Its heading folds it away,
 * or opens it again, which this browser remembers for the character, as the Favorites strip's
 * does; open the first time. Nothing for a character with no slots.
 */
export function SlotsBlock({
  characterId,
  spellbook,
}: Readonly<{ characterId: string; spellbook: SheetSpellSection[] }>) {
  // Unique on the page, where a companion's pane is mounted beside its character's.
  const id = useSheetId('spell-slots')
  const [shown, show] = useStoredChoice(
    `${SLOTS_SHOWN_KEY}:${characterId}`,
    SHOWN,
    'open',
  )
  const pools = poolsOf(spellbook)
  if (pools.length === 0) return
  const open = shown === 'open'
  return (
    <section aria-labelledby={`${id}-heading`} className='flex flex-col gap-2'>
      <FoldHeading
        labelId={`${id}-heading`}
        controls={`${id}-list`}
        open={open}
        onToggle={() => show(open ? 'closed' : 'open')}
      >
        Spell slots
      </FoldHeading>
      {/* Folded, its rows are hidden but kept. */}
      <div id={`${id}-list`} hidden={!open}>
        <ul className='grid gap-x-3 rounded-2xl border border-border bg-card p-1.5 @2xl:grid-cols-2 @5xl:grid-cols-3'>
          {pools.map(pool => (
            <li
              key={pool.id}
              className='flex min-h-11 flex-wrap items-center justify-between gap-x-3 rounded-xl px-2.5'
            >
              <span className='min-w-0 text-sm font-medium'>{pool.label}</span>
              {/* No wider than the row, so that nine dots and their count wrap within it on a
                  narrow phone rather than running past the card; at its right end, as is every
                  row's, the dots of a line they wrap onto too, so every count lines up. */}
              <span className='ml-auto max-w-full'>
                <SpellSlots
                  value={pool.value}
                  max={pool.max}
                  pool={{ id: pool.id, level: pool.level }}
                  align='end'
                />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
