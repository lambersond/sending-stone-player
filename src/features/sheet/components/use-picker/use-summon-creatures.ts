import { useCallback, useRef, useState } from 'react'
import type { CreatureListing } from './types'
import type { SummonCreatureList } from '@/features/rolling/types'
import type { SummonCreaturesInput } from '@/types/roll'

/**
 * The creatures a summoning by Challenge Rating may summon, from module 0.58.0, as the game lists
 * them (`listing`), while it does, or why it didn't; read afresh each time `load` asks, the latest
 * ask's answer alone kept, as Wild Shape's Beasts are.
 * @param read - Asks the game for the creatures, logging nothing.
 */
export function useSummonCreatures(
  read: (input: SummonCreaturesInput) => Promise<SummonCreatureList>,
) {
  const [listing, setListing] = useState<CreatureListing>()
  const asking = useRef(0)
  const load = useCallback(
    (input: SummonCreaturesInput) => {
      const token = ++asking.current
      setListing({ status: 'loading' })
      void read(input).then(result => {
        if (token !== asking.current) return
        setListing(
          'reason' in result
            ? { status: 'failed', reason: result.reason }
            : { status: 'done', list: result },
        )
      })
    },
    [read],
  )
  return { listing, load }
}
