import { useCallback } from 'react'
import { EFFECT_SETTLE } from '@/constants/sending-stone'
import { useSettle } from '@/features/sheet/hooks/use-settle'
import { useShownCounter } from '@/features/sheet/hooks/use-shown-counter'
import { counterKey } from '@/utils/sheet-counters'
import type { SentCounter } from './types'
import type { TableRollState } from '@/types/roll'
import type { SheetCounter } from '@/types/sending-stone'
import type { TableSheet } from '@/types/table'

/**
 * Whether each of the character's counters waits for the game, from module 0.58.0, as a pool of
 * spell slots does (`useSlotWaits`): once charges of it are restored from here, while nothing is
 * heard of it, for up to `EFFECT_SETTLE` from the send; while it's on its way to the game; once
 * made, until the sheet shows the counter at another count than the one it was sent from, for up to
 * `EFFECT_SETTLE` from the send; and never once it was refused, failed or lost.
 */
export function useCounterWaits(
  states: ReadonlyMap<string, TableRollState>,
  sheet: TableSheet,
) {
  const shownOf = useShownCounter(sheet)
  const { sent, last, waitingOf } = useSettle<SentCounter>({
    states,
    settleMs: EFFECT_SETTLE,
    missing: 'waiting',
    agrees: useCallback(
      ({ counter, from }) => shownOf(counter)?.uses.value !== from,
      [shownOf],
    ),
  })
  const waiting = useCallback(
    (counter: SheetCounter): boolean => waitingOf(last(counterKey(counter))),
    [last, waitingOf],
  )
  const sentFrom = useCallback(
    (restored: SentCounter) => sent(counterKey(restored.counter), restored),
    [sent],
  )
  return { waiting, sent: sentFrom }
}
