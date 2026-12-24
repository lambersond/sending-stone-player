import type { RollBrief, RollDue } from '@/features/rolling/types'
import type { damageBadge } from '@/features/rolling/utils/tray-words'
import type {
  LocalDamage,
  LocalUse,
  SpellCast,
  TableRollState,
} from '@/types/roll'
import type { RefObject } from 'react'

/**
 * A use the pane made from one of its rows, and the damage or healing rolled after it, if any; or a
 * held spell's own damage or healing rolled again, which uses nothing, once its dice have landed
 * (ROADMAP item 192).
 */
export type RowRoll = {
  use: LocalUse | LocalDamage
  /** Where it's on its way to the game, and which item and activity it was. */
  state: TableRollState
  /** A use's damage or healing: its own way to the game, and the roll once its dice have landed. */
  after?: { state: TableRollState; damage?: LocalDamage }
}

/** A row as something was pressed in it: its name, and where in the window that stood. */
export type PressedRow = { name: HTMLElement; at: DOMRect }

/** What the sheet's rows know of the pane's last use, and of the later rolls made since. */
export type RowRolls = {
  /** The last use but a spell's later roll. */
  last?: RowRoll
  /** The spells' later rolls made since, newest first, each its own row's to say (item 192). */
  later: readonly RowRoll[]
  /** The spell used last, as the game has made it: none where that was anything else (item 192). */
  made?: SpellCast
  /**
   * The rolls whose lines the player closed, by their ids. What was used last stays known all the
   * same.
   */
  closed: ReadonlySet<string>
  /** Closes the line of the roll with this id. */
  onClose: (id: string) => void
  /**
   * The row its last use was pressed in, as it was drawn then: a favorite is drawn in two places,
   * and a tab come back to is drawn anew.
   */
  pressed?: RefObject<PressedRow | null>
  /** Rolls what a use still owes. */
  rollDue?: RollDue
  /** Whether the game takes damage from this device now. */
  takesDamage?: boolean
  /** Whether the game takes damage the player changed. */
  modifies?: boolean
}

/** One of the pane's uses as the row it was made from says it: the newest of the row's own. */
export type RowUse = {
  last: RowRoll
  /**
   * Which of the row's other activities it was, such as "Bonus Hex Damage", or "Damage again"; none
   * for its first.
   */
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
