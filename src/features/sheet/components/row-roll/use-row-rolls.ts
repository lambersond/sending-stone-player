import { useMemo, useRef, useState } from 'react'
import { useNoSecondTap } from './use-no-second-tap'
import { lastUse } from './utils'
import { damageDue } from '@/features/rolling/utils/damage-due'
import type { PressedRow, RowRolls } from './types'
import type { LocalRoll, TableRollState } from '@/types/roll'

/**
 * The pane's last use made from a row, for the row to say in a line beneath it what came of it
 * (ROADMAP item 190), until another is made or the player closes the line. Kept with the pane, so
 * that it's there still as the player goes to another tab and comes back. What was closed is kept
 * apart from what was used last, which closing its line doesn't forget. A roll the game turned down
 * is offered again only while the game takes any, as it would be the player's alone otherwise, and
 * its line no different; one the tray offers is offered here all the same.
 */
export function useRowRolls({
  rolls,
  states,
  takesDamage,
  rollDue,
  modifies,
}: Readonly<
  Pick<RowRolls, 'rollDue' | 'modifies'> & {
    /** The pane's own rolls, newest first. */
    rolls: readonly LocalRoll[]
    states: ReadonlyMap<string, TableRollState>
    /** Whether the game takes damage from this device now. */
    takesDamage: boolean
  }
>): RowRolls {
  const [closed, setClosed] = useState<string>()
  const pressed = useRef<PressedRow>(null)
  const last = useMemo(() => lastUse(rolls, states), [rolls, states])
  useNoSecondTap(last?.use.id)
  const offered = takesDamage || (!!last && damageDue(last.use, last.state))
  return {
    last,
    closed: !!last && last.use.id === closed,
    onClose: () => setClosed(last?.use.id),
    pressed,
    rollDue: offered ? rollDue : undefined,
    modifies,
  }
}
