'use client'

import clsx from 'clsx'
import { Check } from 'lucide-react'
import { Go } from './go'
import { OverLimit } from './over-limit'
import { Sections } from './sections'
import { Who } from './who'
import type { Section } from './types'

/**
 * Combatants to tick, as many as a use takes, or from module 0.56.0 more, with a warning beside the
 * button, where the game takes them; then made at those ticked. Those ticked stay in the list
 * whatever is searched. Beneath them, above the button, that only those in the encounter can be
 * targeted (`Sections`, item 119). From module 0.59.0 not made while `held`, as at none ticked
 * where it must be made at someone. From module 0.62.0 (item 175), a line beneath the lead, above
 * the rows (`note`).
 */
export function TickList({
  lead,
  note,
  sections,
  query,
  onQuery,
  ticked,
  full,
  onToggle,
  go,
  held = false,
  over,
  onGo,
}: Readonly<{
  lead: string
  /**
   * A line beneath the lead, in its look, above the rows, from module 0.62.0 (item 175): who can
   * check in Foundry who an area catches.
   */
  note?: string
  sections: Section[]
  query: string
  onQuery: (query: string) => void
  ticked: string[]
  /** Whether as many are ticked as it takes. */
  full: boolean
  onToggle: (id: string) => void
  go: string
  /** Whether it may not be made yet, from module 0.59.0. */
  held?: boolean
  /**
   * Where more are ticked than it takes, from module 0.56.0, the warning's words, said beside the
   * button.
   */
  over?: string
  onGo: () => void
}>) {
  return (
    <div>
      <p className='mb-3 text-sm text-text-secondary'>{lead}</p>
      {note && <p className='mb-3 text-sm text-text-secondary'>{note}</p>}
      <Sections
        sections={sections}
        query={query}
        onQuery={onQuery}
        kept={ticked}
        row={(combatant, ally) => {
          const on = ticked.includes(combatant.id)
          return (
            <button
              type='button'
              role='checkbox'
              aria-checked={on}
              disabled={!on && full}
              onClick={() => onToggle(combatant.id)}
              className={clsx(
                'flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors hover:bg-primary/5 disabled:opacity-40',
                on ? 'border-primary bg-primary/5' : 'border-border',
                ally && 'border-l-4 border-l-party',
              )}
            >
              <span
                aria-hidden
                className={clsx(
                  'flex size-4 shrink-0 items-center justify-center rounded border',
                  on
                    ? 'border-primary bg-primary text-on-primary'
                    : 'border-border',
                )}
              >
                {on && <Check className='size-3' />}
              </span>
              <Who combatant={combatant} />
            </button>
          )
        }}
      />
      <div className='mt-3 flex items-center gap-2'>
        {over && <OverLimit words={over} />}
        <Go
          label={go}
          disabled={held}
          onGo={onGo}
          className='flex-1'
          glyph={!over}
        />
      </div>
    </div>
  )
}
