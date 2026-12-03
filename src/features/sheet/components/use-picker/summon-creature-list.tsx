'use client'

import { useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import { SummonCreatureCard } from './summon-creature-card'
import { creaturesFailedWords } from './utils'
import { SearchField } from '@/components/search-field/search-field'
import { arrows } from '@/features/sheet/utils/arrows'
import { creatureCountWords } from '@/features/sheet/utils/summons'
import { useTableRole } from '@/hooks/use-table-api'
import { matchesSearch } from '@/utils/search'
import type { CreatureListing } from './types'
import type { SummonCreature } from '@/types/sending-stone'

/** A plain button's look, as the picker's Back and Try again are drawn. */
const PLAIN_BUTTON =
  'inline-flex min-h-11 items-center justify-center rounded-xl border border-border px-4 py-2 text-sm font-semibold text-text-primary hover:bg-primary/5'

/**
 * The creatures a summoning by Challenge Rating may summon, from module 0.58.0, as the game lists
 * them from the campaign's compendiums: "Finding creatures…" while it does, why not and Try again
 * where it couldn't; then a search, their count, each as a radio, strongest first, arrows moving
 * the check; and a button at the foot that takes the one checked, named on it ("Choose Wolf")
 * though a search hides it, as Wild Shape's Learn names its Beast.
 */
export function SummonCreatureList({
  listing,
  initial,
  onRetry,
  onTake,
}: Readonly<{
  listing?: CreatureListing
  /** The creature chosen already, checked as the list opens. */
  initial?: string
  onRetry: () => void
  onTake: (creature: SummonCreature) => void
}>) {
  const role = useTableRole()
  const [query, setQuery] = useState('')
  const [checked, setChecked] = useState(initial)
  if (!listing || listing.status === 'loading') {
    return (
      <p
        role='status'
        className='flex items-center gap-2 text-sm text-text-secondary'
      >
        <LoaderCircle
          aria-hidden
          className='size-4 shrink-0 motion-safe:animate-spin'
        />
        Finding creatures…
      </p>
    )
  }
  if (listing.status === 'failed') {
    return (
      <div className='flex flex-col items-start gap-3'>
        <p role='alert' className='text-sm text-warning'>
          {creaturesFailedWords(role, listing.reason)}
        </p>
        <button type='button' onClick={onRetry} className={PLAIN_BUTTON}>
          Try again
        </button>
      </div>
    )
  }
  const { creatures, more, cr } = listing.list
  if (creatures.length === 0) {
    return (
      <p className='text-sm text-text-secondary'>
        No creature in your campaign’s compendiums fits. Your Gamemaster chooses
        in Foundry.
      </p>
    )
  }
  const shown = creatures.filter(each => matchesSearch([each.name], query))
  const ids = shown.map(({ uuid }) => uuid)
  const taken = creatures.find(({ uuid }) => uuid === checked)
  // The first shown takes the group's tab stop while none is checked.
  const stop = ids.includes(checked ?? '') ? checked : ids[0]
  const sources = new Set(creatures.map(({ source }) => source)).size > 1
  return (
    <div className='flex flex-col gap-3'>
      <SearchField
        value={query}
        onChange={setQuery}
        label='Search creatures'
        placeholder='Search creatures'
      />
      <p className='text-sm text-text-secondary'>
        {creatureCountWords(shown.length, creatures.length, more, cr)}
      </p>
      <div
        role='radiogroup'
        aria-label='Creatures'
        onKeyDown={event =>
          arrows(event, ids, checked, setChecked, 'data-summon-creature')
        }
        className='grid gap-2'
      >
        {shown.map(each => (
          <SummonCreatureCard
            key={each.uuid}
            each={each}
            checked={each.uuid === checked}
            stop={each.uuid === stop}
            source={sources}
            onCheck={setChecked}
          />
        ))}
      </div>
      {/* Its background reaches the dialog's edge through the scroll area's own bottom padding
          (the Modal's p-5), so no card shows below Choose; the negative margin keeps the list's
          end where it was. */}
      <div className='sticky -bottom-5 -mb-5 bg-card pt-2 pb-5'>
        <button
          type='button'
          aria-disabled={taken ? undefined : true}
          onClick={() => taken && onTake(taken)}
          className='flex w-full items-center justify-center rounded-xl bg-primary px-4 py-2.5 font-semibold text-on-primary transition-colors hover:bg-primary/90 aria-disabled:opacity-40'
        >
          {taken ? `Choose ${taken.name}` : 'Choose'}
        </button>
      </div>
    </div>
  )
}
