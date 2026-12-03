import { useCallback, useMemo } from 'react'
import { counterKey, spendableCounters } from '@/utils/sheet-counters'
import type { ShownCounter } from '@/types/counters'
import type { SheetCounter } from '@/types/sending-stone'

/**
 * A counter as the sheet shows it, by how the module names it, from module 0.58.0 (ROADMAP item
 * 128): the counters that may be spent from here read once for each sheet, so that every row's
 * lookup, as its menu offers to restore what its Use spends, and every check of a restore sent,
 * finds its counter without walking the sheet again.
 * @param sheet - The sheet its rows are drawn from.
 */
export function useShownCounter(
  sheet: Parameters<typeof spendableCounters>[0],
): (counter: SheetCounter) => ShownCounter | undefined {
  const counters = useMemo(() => spendableCounters(sheet), [sheet])
  return useCallback(
    (counter: SheetCounter) => counters.get(counterKey(counter)),
    [counters],
  )
}
