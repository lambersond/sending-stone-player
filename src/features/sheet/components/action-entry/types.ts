import type { ActivityInfo } from '../action-info/types'
import type { LinkMenus } from '../description-link/types'
import type {
  DamageSubject,
  MenuPoint,
  DueDamage,
  RollActions,
  RollDue,
} from '@/features/rolling/types'
import type { AloneChoice } from '@/features/sheet/utils/types'
import type { ShownCounter } from '@/types/counters'
import type {
  AttackSource,
  SheetDamageRoll,
  AloneRow,
  SheetFormulaRoll,
  DamageModifiers,
} from '@/types/roll'
import type {
  SheetActivity,
  SheetUses,
  SheetAction,
  SheetConcentrationEffect,
  SheetCounter,
  SheetSpellSection,
  CastIndex,
} from '@/types/sending-stone'
import type { ReactNode, RefObject } from 'react'

/**
 * An action's damage or healing, ready to roll, with its formula as dnd5e shows it; from module
 * 0.41.0 the row it's of, for damage on its own's choices; and what's used, while a use of it still
 * owes that damage at the table, for its menu to change the dice owed (ROADMAP item 216).
 */
export type DamageTarget = SheetDamageRoll & {
  formula: string
  action?: SheetAction
  owed?: AttackSource
}

export type DamageActions = {
  /**
   * Rolls it, from the chip tapped, which a choice of its kind opens from where one's asked; the
   * way chosen from its menu, where a description's dice open that themselves, and the kind that
   * they name.
   */
  onRoll: (target: DamageTarget, anchor: HTMLElement, way?: AloneChoice) => void
  /**
   * Offers other ways to roll it; or, for the damage of a spell or feature used in the game, to
   * use it with its damage changed, or while a use of it still owes that damage, to roll it so.
   */
  onMenu: (
    anchor: HTMLElement,
    target: DamageTarget,
    point?: MenuPoint,
    use?: DamageUse,
  ) => void
  /** What its menu offers, rolling it; none where that would offer nothing. */
  menuOf: (target: DamageTarget) => Omit<DamageSubject, 'onChoose'> | undefined
  /**
   * Whether it will go to the table on its own, from module 0.36.0, for its chip to say so: this
   * device sends damage so, the game makes it so, and no attack of its own waits for it.
   */
  goesAlone: (target: DamageTarget) => boolean
  /** Whether the game makes a number alone, such as an Unarmed Strike's, on its own (item 202). */
  numbersAlone?: boolean
  /** Whether the game waits for an attack's or a use's damage now, by its item and activity. */
  owes: (source: AttackSource) => boolean
  /**
   * Whether rolling what it waits for asks which kind first, in a menu, its player having a choice
   * of them (ROADMAP item 204), for what's pressed to say so: never while the pane's rolls are
   * locked.
   */
  asksKind: (source: AttackSource) => boolean
}

/**
 * Asks which kind first of what an attack or a use still owes, in a menu at the button pressed,
 * where its player has a choice, then rolls it so, changed as they chose, if they did (ROADMAP item
 * 204); or rolls it at once, as the kind that a text's dice name, where it's one of those: whether
 * its player has a choice.
 */
export type AskKind = (
  name: string,
  source: AttackSource | undefined,
  anchor: HTMLElement,
  modifiers?: DamageModifiers,
  type?: string,
) => boolean

/**
 * A spell or feature used in the game, its damage to follow, as its damage chip's menu uses it; or
 * while a use of it still owes that damage, rolls it, and nothing's used (ROADMAP item 216).
 */
type DamageUse = {
  /** What using it is called, such as "Cast"; none while its damage is owed. */
  verb?: string
  onUse: (modifiers?: DamageModifiers) => void
}

/**
 * Uses a row's action in the game, from the button pressed for it, its damage changed as the player
 * chose, if they did.
 */
export type UsePress = (
  anchor: HTMLElement,
  modifiers?: DamageModifiers,
) => void

/** Using a spell or feature in the Gamemaster's game, rather than rolling it here. */
export type UseActions = {
  /**
   * Uses it, its damage changed as the player chose, if they did; or rolls what a use of it still
   * owes, asking which kind first, at the button pressed, where its player has a choice (item 204).
   */
  onUse: (
    action: SheetAction,
    anchor: HTMLElement,
    modifiers?: DamageModifiers,
  ) => void
  /** Told as an enchantment is ended from the row itself, by its switch or its End (item 190). */
  onEnd?: () => void
  /**
   * Whether damage rolled here goes to the table on its own, from module 0.36.0: a damage or
   * healing chip then rolls it so, rather than using its spell or feature.
   */
  sendsAlone: boolean
  /**
   * Whether "Turn off Cast with no slots left" greys a use with no spell slot left for it (item
   * 139): this seat's switch on this device, with Send to the table on.
   */
  castOff?: boolean
}

/** What the Gamemaster's game does with damage rolled from the sheet. */
export type TableDamage = {
  /**
   * Whether it takes damage or recharges now: while it takes neither, what it still waits for is
   * rolled here alone.
   */
  takes: boolean
  /** Whether it takes damage the player changed. */
  modifies: boolean
  /** An attack's or a use's damage due at the table, if it's waiting for it. */
  dueFor: (source: { item: string; activity: string }) => DueDamage | undefined
  /** Rolls damage due there, as the kind chosen: nothing where this page has rolled it since. */
  rollDue: RollDue
  /** Whether damage rolled here goes to it on its own, from module 0.36.0. */
  sendsAlone: boolean
  /**
   * Whether it takes damage on its own from here whatever the switch for it, as that of a use whose
   * Cast is turned off goes (item 139), or a held spell's rolled again (items 191 and 192), with
   * nothing spent.
   */
  takesAlone?: boolean
  /** Whether it makes a number alone, such as an Unarmed Strike's, on its own (item 202). */
  numbersAlone?: boolean
  /** Whether it takes a spent recharge rolled here, from module 0.36.0. */
  recharges: boolean
  /**
   * Where it takes damage on its own's choices, from module 0.41.0: asks the player for those of
   * a row the game sends them for, where there's anything to ask, then goes on with what they
   * picked; or at once, with nothing picked.
   */
  pickAlone?: (pick: AlonePick) => void
}

/**
 * Damage on its own whose choices are asked, from module 0.41.0: the row it's of, whether it's
 * healing, what the player chose of it already, as from its chip's menu, the chip it's rolled from,
 * and how it goes on once they've picked, from the row and the spellbook as the picker showed them
 * then, which the sheet may have changed since the chip was tapped.
 */
export type AlonePick = {
  action: SheetAction
  healing: boolean
  choice: AloneChoice
  /**
   * A use's whose Cast is turned off (item 139), or a held spell's own rolled again (items 191 and
   * 192), spending nothing.
   */
  free?: true
  anchor: HTMLElement
  onPicked: (picks: AloneChoice, shown: AloneRow) => void
}

/**
 * What every action's row needs: the character, its spellbook, and what rolling does; and using
 * spells and features, while the Gamemaster's game takes them.
 */
export type ActionRows = {
  characterId: string
  spellbook: SheetSpellSection[]
  /** How each spell an item casts is cast, by its copy's id. */
  casts: CastIndex
  d20: RollActions
  damage: DamageActions
  /**
   * What the character concentrates on, by the id of the spell or other item it's on, whether or
   * not the game takes uses: from module 0.63.0, with the level a spell is held at, and which of
   * its later parts spend a slot when it isn't. None where the sheet says nothing of concentration,
   * as before module 0.29.0.
   */
  held?: ReadonlyMap<string, SheetConcentrationEffect>
  use?: UseActions
  /** Rolls an activity's own formula, such as a light's radius. */
  formula?: (roll: SheetFormulaRoll) => void
  /** Opens what there is to read of one of an item's activities folded beneath it. */
  about: (info: ActivityInfo) => void
  /** Opens the menu of a check an activity asks for, as a description's check opens its own. */
  menus: LinkMenus
  /**
   * Whether the game takes a spent recharge rolled from here, from module 0.36.0, for a row's
   * Recharge chip to show.
   */
  recharges?: boolean
  /**
   * A counter the sheet shows, by how the module names it, and what it's called, from module
   * 0.58.0: what a row's menu restores is found by it.
   */
  counter?: (counter: SheetCounter) => ShownCounter | undefined
  /**
   * Whether it's the sheet of a creature with legendary actions, from module 0.36.0: using some of
   * its rows spends them, which the sheet doesn't count among what a row spends.
   */
  legendary?: boolean
}

/**
 * How a tab shows something it lists as an action, where it's shown otherwise than on the Actions
 * tab: such as a spell on the Spells tab, with its school and components, or an item in the
 * inventory, with its weight and price.
 */
export type EntryLook = {
  /** Under its name, in place of how it's used; empty for nothing. */
  detail?: string
  /** Beside what it rolls, such as a spell's marks or how many there are of an item. */
  marks?: ReactNode
  /** Over its facts once it's open, in place of what kind of action it is. */
  meta?: string
  /** Its own facts, after how and at whom it's used, such as a spell's duration. */
  facts?: { label: string; value: string }[]
  /** Faded, such as a spell not prepared. */
  muted?: boolean
  /**
   * Uses to show in place of its own, such as those of the resource a favorite feature stands
   * for; null for none. Only shown: what it spends in the game is its own. Given, they're shown
   * however narrow the list, as they're what it's there for.
   */
  uses?: SheetUses | null
  /** Shown once it's open, after its enchantments, such as Give… */
  moves?: ReactNode
  /**
   * Shown once it's open, before its facts, such as what Wild Shape gives on Features (module
   * 0.40.0).
   */
  lead?: ReactNode
  /** On Features, Wild Shape's row offers Known forms… too (module 0.40.0). */
  knownForms?: boolean
  /**
   * Opens what else is done with it, such as Send to…: on a right-click, a long-press, or the
   * keyboard's context menu key.
   */
  onMenu?: (anchor: HTMLElement, point?: MenuPoint) => void
  /** Its name, the row's own button: for focus to be handed on as the row goes (item 85). */
  rowRef?: RefObject<HTMLElement | null>
}

/** One of an action's other activities, beneath it. */
export type OtherActivity = {
  activity: SheetActivity
  /** The activity as an action of its own, rolled and used as that activity alone. */
  action: SheetAction
  /**
   * What it's called: its own name, or for one of a spell an item casts, the spell's and its own,
   * such as "Hex (Bonus Hex Damage)".
   */
  name: string
  /** For one of a spell an item casts, the copy of the spell the Spells tab lists it under. */
  spellId?: string
  /** Unique among them: its action's id and its own. */
  key: string
}
