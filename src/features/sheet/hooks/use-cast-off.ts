import { useCallback } from 'react'
import { SEND_CHOICES } from '@/features/rolling/constants'
import { useSendChoice } from '@/features/rolling/hooks/use-send-choice'
import { CAST_OFF_KEY, GM_CAST_OFF_KEY } from '@/features/sheet/constants'
import { useStoredChoice } from '@/hooks/use-stored'

/**
 * "Turn off Cast with no slots left" (item 139), as this device keeps it: off until turned on, the
 * Gamemaster's apart from the player's (Q1). The pane reads it for its settings, its attacks and
 * its picker, and every action's rows for their chips: one key, so that each says the same.
 * @param gm - At the Gamemaster's seat.
 * @returns Whether it's on, a way to turn it on or off, and whether it greys now (`greys`): on,
 *   while Send to the table is on, as nothing is sent otherwise.
 */
export function useCastOff(gm: boolean) {
  const [choice, choose] = useStoredChoice(
    gm ? GM_CAST_OFF_KEY : CAST_OFF_KEY,
    SEND_CHOICES,
    'off',
  )
  const [send] = useSendChoice(gm)
  const on = choice === 'on'
  const setOn = useCallback(
    (next: boolean) => choose(next ? 'on' : 'off'),
    [choose],
  )
  return { on, setOn, greys: on && send === 'on' }
}
