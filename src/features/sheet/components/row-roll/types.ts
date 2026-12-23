import type { RollBrief, RollDue } from '@/features/rolling/types'
import type { damageBadge } from '@/features/rolling/utils/tray-words'
import type { LocalDamage, LocalUse, TableRollState } from '@/types/roll'
import type { RefObject } from 'react'

/** A use the pane made from one of its rows, and the damage or healing rolled after it, if any. */
export type RowRoll = {
  use: LocalUse
  /** Where the use is on its way to the game, and which item and activity it was. */
  state: TableRollState
  /** Its damage or healing: its own way to the game, and the roll, once its dice have landed. */
  after?: { state: TableRollState; damage?: LocalDamage }
}

/** A row as something was pressed in it: its name, and where in the window that stood. */
export type PressedRow = { name: HTMLElement; at: DOMRect }

/** What the sheet's rows know of the pane's last use. */
export type RowRolls = {
  last?: RowRoll
  /** Whether the player closed its line. What was used last stays known all the same. */
  closed: boolean
  /** Closes its line. */
  onClose: () => void
  /**
   * The row its last use was pressed in, as it was drawn then: a favorite is drawn in two places,
   * and a tab come back to is drawn anew.
   */
  pressed?: RefObject<PressedRow | null>
  /** Rolls what it still owes, where that's offered now. */
  rollDue?: RollDue
  /** Whether the game takes damage the player changed. */
  modifies?: boolean
}

/** The pane's last use as the row it was made from says it. */
export type RowUse = {
  last: RowRoll
  /** Which of the row's other activities it was, such as "Bonus Hex Damage"; none for its first. */
  part?: string
}

/** What a row's line says. */
export type RowLine = {
  tone: NonNullable<RollBrief['table']>['tone']
  /** What its damage or healing came to, and how its total shows, once it has one. */
  came?: { words: string; badge: ReturnType<typeof damageBadge> }
  /** Where it is on its way to the game, or what became of it there. */
  says: string
  /** Whether its damage or healing is still the player's to roll. */
  owed: boolean
}
