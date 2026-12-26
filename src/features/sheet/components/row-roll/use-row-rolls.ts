import { useMemo, useRef, useState } from 'react'
import { useNoRepeat } from './use-no-repeat'
import { useNoSecondTap } from './use-no-second-tap'
import { lastUse, laterRolls, madeLast } from './utils'
import type { PressedRow, RowRolls } from './types'
import type { LocalRoll, TableRollState } from '@/types/roll'

/**
 * The pane's last use made from a row, for the row to say in a line beneath it what came of it
 * (ROADMAP item 190), until another is made or the player closes the line; and the spells' later
 * rolls made since, each for its own row to say in its line's place, every other row's line left
 * where it is, and the spell used last, whose row keeps its rolls (item 192). Kept with the pane,
 * so that they're there still as the player goes to another tab and comes back. What was closed is
 * kept apart from what was made, which closing its line doesn't forget.
 */
export function useRowRolls({
  rolls,
  states,
  ...due
}: Readonly<
  Pick<RowRolls, 'rollDue' | 'takesDamage' | 'modifies'> & {
    /** The pane's own rolls, newest first. */
    rolls: readonly LocalRoll[]
    states: ReadonlyMap<string, TableRollState>
  }
>): RowRolls {
  const [closed, setClosed] = useState<ReadonlySet<string>>(() => new Set())
  const pressed = useRef<PressedRow>(null)
  const used = useMemo(
    () => ({
      last: lastUse(rolls, states),
      later: laterRolls(rolls, states),
      made: madeLast(states),
    }),
    [rolls, states],
  )
  // The newest of them, whose line came in last.
  const [newest = used.last] = used.later
  useNoSecondTap(newest?.use.id)
  useNoRepeat()
  return {
    ...used,
    closed,
    onClose: id => setClosed(before => new Set(before).add(id)),
    pressed,
    ...due,
  }
}
