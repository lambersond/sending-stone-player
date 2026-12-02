import { ON_ITS_WAY } from '@/features/sheet/constants'
import { counterKey } from '@/utils/sheet-counters'
import type { RestoreOffer } from './types'
import type { ShownCounter } from '@/types/counters'
import type {
  SheetAction,
  SheetCounter,
  SheetUses,
} from '@/types/sending-stone'

/*
 * What a row restores from module 0.58.0 (ROADMAP item 128): the counters its Use spends, and its
 * own, as many of each as one Use spends.
 */

/** Why Restore can't be chosen where that many aren't used. */
const NONE_USED = 'None used'

/**
 * Why so many of a counter can't be restored now, as the row's menu and the uses popover say it:
 * "None used" where that many would pass its most, else while one is on its way already; none
 * where they can be.
 */
export function whyNotRestored(
  uses: Pick<SheetUses, 'value' | 'max'>,
  count: number,
  waiting: boolean,
): string | undefined {
  if (uses.value + count > uses.max) return NONE_USED
  return waiting ? ON_ITS_WAY : undefined
}

/** How many of a counter one Use spends: a whole number of them, else 1, as for a formula's. */
function wholeOf(amount: number | null): number {
  return amount !== null && Number.isInteger(amount) && amount > 0 ? amount : 1
}

/**
 * The counters a row's menu may restore some of: each one its Use spends, as the module says, of
 * which it spends some, not one it gives some back of, then the row's own, each once; only those
 * the sheet shows that may be spent from here, as `shownOf` finds them. As many of each as one Use
 * spends, where that's a whole number, else 1; one of the row's own it doesn't spend, 1. Those none
 * of which is used are kept, to be offered greyed.
 * @param shownOf - The counter the sheet shows, by how the module names it.
 */
export function restoreOffers(
  action: Pick<SheetAction, 'activity' | 'uses'>,
  shownOf: (counter: SheetCounter) => ShownCounter | undefined,
): RestoreOffer[] {
  const own = action.uses?.counter
  const wanted = [
    ...(action.activity?.spends ?? []).filter(
      ({ amount }) => amount === null || amount > 0,
    ),
    ...(own ? [{ counter: own, amount: null }] : []),
  ]
  const offers = new Map<string, RestoreOffer>()
  for (const { counter, amount } of wanted) {
    const key = counterKey(counter)
    const shown = offers.has(key) ? undefined : shownOf(counter)
    if (!shown) continue
    offers.set(key, {
      key,
      counter,
      name: shown.name,
      count: wholeOf(amount),
      from: shown.uses.value,
      uses: shown.uses,
    })
  }
  return [...offers.values()]
}
