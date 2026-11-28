'use client'

import { useId } from 'react'
import { Star } from 'lucide-react'
import { FoldHeading } from '../fold-heading/fold-heading'
import { FavoritesList } from './favorites-list'
import { useStoredChoice } from '@/hooks/use-stored'
import type { FavoritesProps } from './types'

/** Where this browser keeps whether the favorites are shown, after which the character's id. */
const SHOWN_KEY = 'sending-stone:favorites-shown'
const SHOWN = ['open', 'closed'] as const

/**
 * The character's favorites at the top of a tab, as on a phone or tablet: under a heading that
 * hides them, or shows them again, which this browser remembers for the character.
 */
export function FavoritesStrip(props: Readonly<FavoritesProps>) {
  const { characterId, entries } = props
  const [shown, show] = useStoredChoice(
    `${SHOWN_KEY}:${characterId}`,
    SHOWN,
    'open',
  )
  const open = shown === 'open'
  const id = useId()
  const count = entries.length
  return (
    <section aria-labelledby={`${id}-heading`} className='flex flex-col gap-2'>
      <FoldHeading
        labelId={`${id}-heading`}
        controls={`${id}-list`}
        open={open}
        onToggle={() => show(open ? 'closed' : 'open')}
        icon={
          <Star aria-hidden className='size-3.5 shrink-0 fill-gold text-gold' />
        }
        count={count}
      >
        Favorites
      </FoldHeading>
      {/* Hidden, its favorites are kept, each as open as it was. */}
      <div id={`${id}-list`} hidden={!open}>
        <FavoritesList {...props} />
      </div>
    </section>
  )
}
