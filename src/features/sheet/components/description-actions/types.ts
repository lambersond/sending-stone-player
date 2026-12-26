import type { AloneChoice } from '../../utils/types'
import type { ShowConditions } from '../conditions/types'
import type { DamageSubject } from '@/features/rolling/types'
import type {
  TextLink,
  SheetRoll,
  SheetDamageRoll,
  SheetFormulaRoll,
  RollKind,
} from '@/types/roll'
import type {
  CriticalRule,
  SheetAbility,
  SheetAction,
  SheetSkill,
  SheetTool,
  SheetCondition,
} from '@/types/sending-stone'

/** Where a description is from, as what's rolled from it is named, such as "Handaxe damage". */
export type DescriptionOrigin = {
  /** Such as "Worn Bardic Eternal Flame", or "Starry Wisp (Worn Bardic Eternal Flame)". */
  name: string
  /** The item it's an item's description of, by its id. */
  item?: string
  /**
   * The damage or healing of the row it's opened from, for dice in it that are the same as the
   * row's number (ROADMAP item 191); none where that has none, or it's opened from no row.
   */
  row?: DescribedRow
}

/** The damage or healing of the row a description is opened from (ROADMAP item 191). */
export type DescribedRow = {
  /** As its number shows it, such as "1d4 + 4". */
  formula: string
  healing: boolean
  parts: DescribedPart[]
  /** What a press on the same dice in the text does. */
  press: DescribedPress
  /**
   * A cantrip, or a feature (ROADMAP item 195): its number grows as its character does, while its
   * text goes on saying its 1st-level dice, which stand for the number's then.
   */
  grows?: 'cantrip' | 'feature'
  /**
   * For a feature, how many dice the biggest of its text's rolls that may be its number's throws,
   * as `rowIn` reads them. A smaller one beside it is another roll, as what a Water Elemental's
   * Whelm deals each turn after, and stands for nothing.
   */
  most?: number
  /**
   * Its own roll, with nothing cast or used, for one that grows or a spell that's held: the
   * number's dice, asking their kind where its player chooses it. None where the game can't make
   * them on their own, as before module 0.36.0: the text's are rolled then.
   */
  own?: DescribedRoll
}

/** A part of a row's damage or healing, as the sheet has it. */
export type DescribedPart = SheetAction['damage'][number] & {
  /** The kinds its player chooses among, by the game's keys, where they choose. */
  kinds?: string[]
}

/** What a press on dice in a description that are the same as its row's number does. */
export type DescribedPress =
  /** Rolls what an attack or a use of it still owes, as the row's number does. */
  | {
      kind: 'owed'
      /** Whether that asks which kind first, its player having a choice of them (item 204). */
      asksKind?: boolean
      /** Rolls it, from the link pressed, asking nothing where the text names one of its kinds. */
      onRoll: (anchor: HTMLElement, type?: string) => void
    }
  /** Asks whether to cast or use it, as the row's number does, or to roll the dice alone. */
  | {
      kind: 'asks'
      /** What's cast or used, such as "False Life". */
      name: string
      verb: 'Cast' | 'Use'
      /** What that costs, such as "Spends a spell slot"; none where the sheet can't count it. */
      cost?: string
      /** What rolling the dice alone doesn't do, such as "Nothing cast, no slot spent". */
      alone: string
      onUse: (anchor: HTMLElement) => void
    }
  /**
   * Rolls the dice: for a spell the character concentrates on, its own at the level it's held at
   * (`roll`), where the game can make them on their own; else the text's.
   */
  | { kind: 'rolls'; roll?: DescribedRoll }

/** A row's own damage or healing, rolled on its own with nothing cast or spent. */
export type DescribedRoll = {
  /** The level it's rolled at, where that's above its spell's own, such as "3rd". */
  level?: string
  /** The other ways its menu offers to roll it; none where it would offer nothing. */
  menu?: Omit<DamageSubject, 'onChoose'>
  /** Rolls it, from the link pressed, in the way chosen from its menu, and of the kind, if any. */
  onRoll: (anchor: HTMLElement, way?: AloneChoice) => void
}

/** What the table is asked for, from a description's link. */
type Asking = TextLink & {
  /** Such as "DC 15 Dexterity saving throw" or "DC 15 Strength (Athletics) check". */
  label: string
}

/**
 * What the Gamemaster's game takes of a description's damage or healing from this device, besides
 * rolling it plainly.
 */
export type DescribedDamage = {
  /** Whether it takes it changed: more dice, another die, every die at its highest. */
  modifies: boolean
  /**
   * Whether it changes only a die the damage adds (module 0.21.0); where not, a change is offered
   * only where its first die whatever its sign is one it adds.
   */
  signed?: boolean
  /**
   * How the world's rules make a critical hit's damage, which it rolls a description's as; unset
   * where it can't say, and takes none.
   */
  critical?: CriticalRule
}

/** What a description's links do on the sheet. */
export type DescriptionActions = {
  /** Rolls a saving throw or check the player makes themselves, as the sheet rolls one. */
  roll: (roll: SheetRoll) => void
  /** Rolls damage or healing with the player's dice. */
  rollDamage: (roll: SheetDamageRoll) => void
  /** Rolls a description's own roll with the player's dice. */
  rollFormula: (roll: SheetFormulaRoll) => void
  /** Whether the Gamemaster's game takes this kind of roll from this device now. */
  takes: (kind: RollKind) => boolean
  /**
   * What the game takes of a description's damage or healing, besides rolling it plainly, where it
   * takes it from this device now; unset where it doesn't, and its damage is the player's alone.
   */
  damage?: DescribedDamage
  /**
   * Asks the table for the saving throw or check a description calls for, on the game's own card.
   */
  ask: (asking: Asking) => void
  /** Why the table can't be asked now, as the tray says why; unset while it can be. */
  askBlocked?: string
  /**
   * Why a spell or feature can't be used in the game from here now, as the tray says why, for an
   * activity's check, whose table is asked by using it; unset while it can be.
   */
  useBlocked?: string
  /**
   * Has this device send the player's rolls to the table, as the switch in the sheet's settings
   * does: there only where that alone keeps the table from being asked.
   */
  sendRolls?: () => void
  /** The character's abilities, with their checks and saving throws. */
  abilities: SheetAbility[]
  /** The character's skills. */
  skills: SheetSkill[]
  /** The tools the character has, as far as the sheet says: its tools, or its favorites. */
  tools: SheetTool[]
  /** The character's proficiency bonus, as a skill checked using a tool may take a tool's. */
  proficiency: number | null
  /** The conditions the character has. */
  conditions: SheetCondition[]
  /** The world's rules: the 2024 rules ("modern") or the 2014 rules ("legacy"). */
  rules?: 'modern' | 'legacy' | null
  /** Opens the conditions panel, at a condition. */
  showConditions: ShowConditions
}
