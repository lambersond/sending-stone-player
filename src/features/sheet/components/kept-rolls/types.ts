import type { DamageTarget, OtherActivity } from '../action-entry/types'

/** A held spell's own damage or healing, to roll again (ROADMAP item 192). */
export type AgainRoll = {
  /** Unique among the rolls a row keeps. */
  key: string
  /** What it's called: "Damage again", or on an item's row "Wall of Fire (Damage again)". */
  name: string
  /** Its kind, and that it spends nothing. */
  detail?: string
  /** The spell's name, as its button's begins. */
  spell: string
  target: DamageTarget
}

/** A roll a row keeps beneath it: one of its other activities, or its spell's own rolled again. */
export type KeptRoll = OtherActivity | AgainRoll

/** A row's other activities as it draws them, with its spell's own rolled again. */
export type RowKept = {
  /** Beneath the row, whether it's open or not. */
  kept: KeptRoll[]
  /** The rest, folded away until it's opened. */
  rest: OtherActivity[]
}
