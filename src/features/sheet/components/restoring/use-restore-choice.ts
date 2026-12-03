import { useCharging } from '../charging/use-charging'
import { restoreOffers } from './utils'
import type { RestoreChoice } from './types'
import type { ShownCounter } from '@/types/counters'
import type { SheetAction, SheetCounter } from '@/types/sending-stone'

/**
 * What a row's menu restores, from module 0.58.0 (ROADMAP item 128): its offers, as
 * `restoreOffers` has them, while the game takes charges restored from here; each chosen restores
 * as many as one Use spends, from the uses left the sheet shows, unless it waits for the game.
 * None where the game takes none, or the row offers none.
 * @param shownOf - The counter the sheet shows, by how the module names it; none for no offers.
 */
export function useRestoreChoice(
  action: Pick<SheetAction, 'activity' | 'uses'>,
  shownOf: ((counter: SheetCounter) => ShownCounter | undefined) | undefined,
): RestoreChoice | undefined {
  const { restore, restoreWaiting } = useCharging()
  if (!restore || !shownOf) return undefined
  const offers = restoreOffers(action, shownOf)
  if (offers.length === 0) return undefined
  const waiting = (key: string) => {
    const offer = offers.find(each => each.key === key)
    return !!offer && restoreWaiting?.(offer.counter) === true
  }
  return {
    offers,
    waiting,
    choose: key => {
      const offer = offers.find(each => each.key === key)
      if (!offer || waiting(key)) return
      restore(offer.counter, offer.count, offer.from, offer.name)
    },
  }
}
