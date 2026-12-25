import type { AloneChoice } from '@/features/sheet/utils/types'
import type {
  SheetRoll,
  EnchantChoice,
  DamageModifiers,
  SummonChoice,
  TransformChoice,
} from '@/types/roll'
import type {
  SheetAction,
  SheetEnchant,
  SlotPool,
  SummonCreatures,
} from '@/types/sending-stone'
import type { TableCombatant } from '@/types/table'

/** An attack, or a use, whose choices are being made. */
export type Picking = {
  /**
   * The slot it starts at, or an item's level, while it's still offered, in place of the one the
   * game would choose: a spell's later roll's, the one its spell was cast with (ROADMAP item 192).
   */
  startAt?: string
} & (
  | { kind: 'attack'; action: SheetAction; request: SheetRoll }
  | {
      kind: 'use'
      action: SheetAction
      /** How the player chose to change the damage that follows it. */
      modifiers?: DamageModifiers
    }
  | {
      /** Damage on its own, from module 0.41.0, whose choices the game sends. */
      kind: 'alone'
      action: SheetAction
      /** Healing rather than damage, as its chip is. */
      healing: boolean
      /** What the player chose of it already, as from its chip's menu. */
      choice: AloneChoice
      /**
       * A use's whose Cast "Turn off Cast with no slots left" greys (item 139), or a held spell's
       * own rolled again (items 191 and 192): it spends nothing, so its Spend switch isn't shown,
       * and any level may be chosen.
       */
      free?: true
    }
)

/** What the player chose. */
export type Picked = {
  targets: TableCombatant[]
  /**
   * At its user too, as the game makes a use at its user where it isn't among the combatants, from
   * module 0.22.0.
   */
  self?: true
  /**
   * The spell slot chosen, such as "spell3", where there's a choice; or for a spell an item casts,
   * the level, as "spell" and the level.
   */
  slot?: string
  ammunition?: string
  attackMode?: string
  /** For a use of an enchant activity, how it enchants, and which item, if one. */
  enchant?: EnchantChoice
  /** For a use of a summon activity, from module 0.54.0, the creature, and its type and size. */
  summon?: SummonChoice
  /** For a transformation with a choice, from module 0.59.0, its way and creature. */
  transform?: TransformChoice
  /**
   * For a summoning by Challenge Rating, from module 0.58.0, the name of the creature its player
   * chose, for the tray; and from module 0.59.0 a transformation's, or under Midi-QOL the way it
   * transforms into one set creature.
   */
  creature?: string
  /** For damage on its own, from module 0.41.0: spend what its use would, as its switch says. */
  consume?: true
}

/**
 * A pick held while the picker asks first (item 139, Q3): what was picked, for which picking, and
 * the slot above its use's own level it would spend (`raisedPick`).
 */
export type RaisedPick = { picking: Picking; picked: Picked; pool: SlotPool }

/** Combatants to pick from under a heading: the player and their allies, or everyone else. */
export type Section = {
  key: 'allies' | 'others'
  label: 'Allies' | 'Others'
  rows: TableCombatant[]
}

/**
 * Whom an attack or a use is made at, as the picker asks it (`whomOf`): those to tick, as many as
 * it takes, at the level said, where it's said, or from module 0.56.0 more with a warning, where
 * the game takes them; one to tap, or no one; for one that enchants, what
 * it enchants; for one that summons, from module 0.54.0, no one, the creature placed in Foundry; an
 * attack with no one to make it at; or a use with no one to pick, at its user where it's made there
 * by default. Where an attack, or a use that picks its targets, has no one to make it at, why no
 * one is listed (`untargeted`, item 119). From module 0.59.0, a use that must be made at someone,
 * as a transformation the game makes as it's cast, or from module 0.62.0 a use finished in Foundry
 * it makes only at someone (`someone`): no "No target" to tap, none ticked not made, and with no
 * one listed, not made at all.
 */
export type Whom =
  | {
      kind: 'tick'
      targets: TableCombatant[]
      area: boolean
      most: number
      /** The level it's cast at, where the lead names it (`saidLevel`); else null. */
      level: number | null
      /**
       * Whether more may be ticked than it takes, with a warning: from module 0.56.0, where the
       * game takes them and doesn't hold it to its count (`takesMore`).
       */
      soft: boolean
      /** Whether it's a spell's, for the warning's words (from module 0.56.0). */
      spell: boolean
      verb: string
      helps: boolean
      someone?: true
    }
  | {
      kind: 'tap'
      lead: string
      sections: Section[]
      last?: string
      preset?: string
      someone?: true
    }
  | { kind: 'enchant'; enchant: SheetEnchant; verb: string }
  | { kind: 'summon'; verb: string }
  | { kind: 'attack'; untargeted?: string }
  | {
      kind: 'use'
      verb: string
      at?: Pick<Picked, 'targets' | 'self'>
      untargeted?: string
      someone?: true
    }

/**
 * How whom at is picked, as `useChoices` keeps it: what the targets are searched by, those
 * ticked, and the pick, made at the targets given with the options chosen.
 */
export type Targeting = {
  search: { query: string; onQuery: (query: string) => void }
  ticked: string[]
  setTicked: (ticked: string[]) => void
  pick: (targets: TableCombatant[]) => void
}

/**
 * What an attack or a use is made with beyond whom at: the slot, the ammunition and the attack
 * mode, and from module 0.59.0 a transformation's way and creature.
 */
export type Options = Pick<
  Picked,
  'slot' | 'ammunition' | 'attackMode' | 'transform' | 'creature'
>

/**
 * The creature its player chose for a summoning by Challenge Rating, from module 0.58.0, or from
 * module 0.59.0 a transformation's: its
 * compendium Actor's uuid, its name and line ("Medium Beast · CR 1/4"), and the profile and level
 * it was chosen for, as it may not fit another.
 */
export type ChosenCreature = {
  uuid: string
  name: string
  line: string
  profile: string
  level: number | null
}

/**
 * The creatures a summoning may summon as they're read, from module 0.58.0: being found, listed,
 * or not, and why.
 */
export type CreatureListing =
  | { status: 'loading' }
  | { status: 'done'; list: SummonCreatures }
  | { status: 'failed'; reason: string }

/**
 * One of the ways or creatures to choose among, as a chip: its id, what it shows, and what a
 * screen reader is told of it, where that's otherwise.
 */
export type ProfileOption = { id: string; name: string; label?: string }

/**
 * A chip in a row of them, of which one is chosen (item 123): its id; what a screen reader is told
 * of it; what it shows, and the muted part after " · " where it has one, as "1st · 2 left" or
 * "Arrows · 12"; whether it can't be chosen now; and whether its name is cut short to the row's
 * width, as a way to enchant's or a creature's may be.
 */
export type ChipOption = {
  id: string
  label: string
  name: string
  note?: string
  disabled?: boolean
  truncate?: boolean
}
