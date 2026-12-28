import type { AlsoLink, LentTo } from '@/types/loans'
import type { TableGroup, TableMoves } from '@/types/party'
import type {
  EndedTurn,
  GmRollView,
  RollFeature,
  RollKind,
  TableRoll,
} from '@/types/roll'
import type {
  AskedCheck,
  CharacterSheet,
  DiceAskPurpose,
  DiceAskRoll,
  GameDiceAsk,
  GameNames,
  Health,
  PromptSource,
  SheetWithheld,
  SerializedMessage,
  SaveOutcome,
} from '@/types/sending-stone'

/**
 * What a player is shown of their campaign: their view of its chat log and combat tracker, and
 * their character's sheet. Built on the server from what the Gamemaster's module sent, with what
 * this player may not see left out.
 */

/** Whose side something is on, from this player's point of view. */
export type Side = 'me' | 'party' | 'other'

/**
 * What a seat is shown of creatures not of the party, from module 0.50.0, as their campaign's
 * Gamemaster allows: how hurt each is, or their hit points too.
 */
export type HealthShown = 'health' | 'hitPoints'

/** What a combat roll or card is, for highlighting it. */
export type TableAction =
  'attack' | 'spell-attack' | 'damage' | 'healing' | 'spell'

export type TableTarget = {
  name: string
  /** Only when the Gamemaster shares Gamemaster-only information. */
  ac?: number
  /**
   * For an attack, whether it hit them: as the module says, from 0.29.0, where players see it in
   * Foundry; or else, where their armor class is known, as the attack's total met it.
   */
  outcome?: 'hit' | 'miss'
  /**
   * For a spell's saving throw, whether they saved, where players see it in Foundry, from module
   * 0.29.0: as Midi-QOL's card says, or as their own save rolled from dnd5e's card came out.
   */
  save?: 'saved' | 'failed'
  /**
   * For their own ability, skill or tool check, whether it succeeded, where players see it in
   * Foundry, from module 0.30.0.
   */
  check?: 'success' | 'failure'
}

export type TableMessage = {
  id: string
  sentAt: string
  speaker: string
  /** The speaker's portrait, when they are one of the campaign's characters and have one. */
  avatar?: string
  side: Side
  whisper: boolean
  /**
   * text: something said, or a roll request card, with a line of text for pages that don't read
   * its ask; roll: one or more rolls; card: an item or ability used.
   */
  kind: 'text' | 'roll' | 'card'
  /** What the message is about, such as "Longsword" or "Perception check". */
  label?: string
  /**
   * Set for an attack, damage, healing or a spell, from what D&D Fifth Edition recorded of the
   * whole message. Drawn only on a card; a roll's card and a damage card each carry their own.
   */
  action?: TableAction
  text?: string
  /** The rolls drawn on cards of their own, in the message's order: every roll but its damage. */
  rolls: TableRoll[]
  /** The attack among `rolls`, by its index there, and its chip. */
  attackRoll?: { index: number; action: 'attack' | 'spell-attack' }
  /**
   * The message's damage, folded into a card: its main damage, then Midi-QOL's other damage,
   * either left out where it has none. Absent when the message has no damage.
   */
  damage?: TableDamage[]
  targets: TableTarget[]
  /**
   * How it went, over more than one target, counting only those with a result: such as "Hit 2 of
   * 3" or "3 of 8 saved", or both, joined by " · ". Absent where no target has one.
   */
  summary?: string
  /** For a roll request card, the saving throw or check it asks the table for, in words too. */
  ask?: TitledAsk
  /** Made for a roll the campaign's Gamemaster made here as a character, as this app knows. */
  byGm?: true
  /** A damage or healing card made on its own, for the Gamemaster to apply (module 0.36.0). */
  alone?: true
  /**
   * An attack's roll or a use's card whose damage or healing the chat has too, rolled in the app or
   * from its card in Foundry (ROADMAP item 214): a page that still offers it stops.
   */
  damageRolled?: true
}

/**
 * What a kind of damage takes or fills: hit points, or one of healing's pools; 'none' isn't
 * counted.
 */
export type DamagePool = 'harm' | 'healing' | 'temphp' | 'maximum' | 'none'

export type TableDamageKind = {
  /** dnd5e's key, such as "piercing"; absent for damage of no type. */
  type?: string
  /**
   * The chip's word, such as "Piercing", "Temp HP" or "No damage"; absent for damage of no type.
   */
  label?: string
  /** Its rolls' totals added, at least 0; null when any is unknown. */
  total: number | null
  pool: DamagePool
}

type TableDamageRoll = {
  formula: string
  /** As rolled: may be below 0. */
  total: number | null
  dice: TableRoll['dice']
  /** Its kind's word; absent for damage of no type. */
  label?: string
  /** Midi-QOL's bonus damage: its flavor, or "Bonus". */
  tag?: string
}

/** A message's damage rolls folded into one card, as dnd5e's damage card adds them up. */
export type TableDamage = {
  section: 'main' | 'other'
  action: 'damage' | 'healing'
  /** Its rolls' formulas, kind by kind, joined. */
  formula: string
  kinds: TableDamageKind[]
  /** Absent: no big total (mixed pools, or nothing counted). null: unknown ("–"). */
  total?: number | null
  critical: boolean
  /** Main card only: what a creature that saves takes, as dnd5e's damage card says. */
  onSave?: 'half' | 'none' | 'full'
  /** Every roll of the card, in roll order. */
  rolls: TableDamageRoll[]
}

/**
 * The saving throw a roll request card in the chat asks the table for, such as "DC 15 Dexterity
 * saving throw", or the check, such as "DC 15 Strength (Athletics) check", from a description: by
 * the Gamemaster, or by a player from the app, naming what asks for it.
 */
export type TableAsk = TableSaveAsk | TableCheckAsk

/**
 * A roll request card's ask, with what it asks for in words: its DC where players may see it, each
 * ability and skill named as the seat's sheet names them, such as "DC 12 Honor (Etiquette) check".
 */
export type TitledAsk = TableAsk & { title: string }

/** A saving throw, or a concentration check, the table is asked for. */
type TableSaveAsk = {
  type: 'save' | 'concentration'
  /** The abilities it may be rolled with, such as ["dex"]; for concentration, the one it names. */
  abilities: string[]
  /** Unset where players may not see it. */
  dc?: number
  /** What asks for it, such as "Worn Bardic Eternal Flame". */
  label?: string
}

/** A check the table is asked for, in one way or more, such as Strength (Athletics). */
export type TableCheckAsk = {
  type: 'check'
  checks: AskedCheck[]
  /** Unset where players may not see it. */
  dc?: number
  /** What asks for it, such as "Cloak of Climbing". */
  label?: string
}

export type TableCombatant = {
  id: string
  name: string
  initiative: number | null
  defeated: boolean
  side: Side
  /**
   * For one not of the party, how the game has its token disposed, from module 0.29.0: an ally,
   * as a hireling the Gamemaster marked Friendly, or neutral. Unset for the rest, and for the
   * party, who are allies whatever their token says.
   */
  stance?: 'ally' | 'neutral'
  /**
   * For the party; for one not of the party, from module 0.50.0, only where its Gamemaster shows
   * their hit points too.
   */
  hp?: { value: number; max: number | null; temp: number }
  /**
   * For one not of the party, from module 0.50.0, where its Gamemaster shows how hurt it is and
   * not its hit points; never beside Defeated.
   */
  health?: Health
  /**
   * One of the viewer's own creatures, other than the one they're at: their character, or a
   * companion of it.
   */
  yours?: true
  /** For one of the viewer's character's companions, its key, for its tab. */
  companion?: string
}

export type TableCombat = {
  id: string
  name: string | null
  /**
   * Whether it's under way: begun, round 1 or later, and the encounter chosen for its scene, the
   * one Foundry's tracker shows while that scene is viewed; encounters on two scenes may both be
   * (item 36). Only then are its turn and initiative order shown; otherwise it's held for the
   * sheet's initiative roll and the target picker.
   */
  underWay: boolean
  /**
   * Whether it's the encounter chosen for its scene. The game takes an initiative rolled from the
   * sheet into it before Begin Combat only where it's also the one the Gamemaster has up, and from
   * module 0.51.0 into any begun one (v0.45, item 36).
   */
  active: boolean
  /**
   * False where the game takes no initiative from the app into it, so none is offered: with a
   * module before 0.51.0, which takes one only into the encounter the Gamemaster has up, any but
   * the one an app before item 36 offered it into, the campaign's as `pickCombat` ranks them all.
   * Set only on a creature's own encounter, its view's `combat`.
   */
  takesInitiative?: false
  /** Its round: 0 before it begins, 1 or later once it has. */
  round: number
  /** Whose turn it is. Unset before the start, or while a hidden combatant acts. */
  currentId?: string
  combatants: TableCombatant[]
}

/**
 * A turn the seat may end from the table (module 0.36.0): its character's, or one of its
 * companions', as the page last saw the combat.
 */
export type EndableTurn = EndedTurn & {
  /**
   * For one of its companions' turns: its key and name, for words such as "Ending Brakka’s turn".
   */
  companion?: { key: string; name: string }
}

/**
 * An End Turn this page sent that may be taken back now (module 0.36.0): its id, the turn it
 * ended, with the companion's words where it was a companion's, and the turn it left the combat on,
 * as the page shows it, with who acts now.
 */
export type TurnUndo = {
  requestId: string
  turn: EndableTurn
  left: EndedTurn & {
    /** Who acts now, as the page names them. */
    name: string
    /** Whether that's the viewer's own character. */
    mine: boolean
  }
}

/**
 * A saving throw the Gamemaster's game asks of the player's character, to roll here: such as a
 * concentration check after damage, or a save a spell targeting them calls for; or from module
 * 0.27.0, what Midi-QOL asks of them, which may be an ability or skill check, and which it rolls
 * itself once its time is up.
 */
export type TablePrompt = {
  id: string
  type: 'save' | 'concentration' | 'check' | 'skill'
  /**
   * The abilities it may be rolled with, such as ["dex"]; one for a concentration check; none for
   * a skill check.
   */
  abilities: string[]
  /** For a skill check, the skills it may be rolled with, such as ["ath", "acr"]. */
  skills?: string[]
  /** Unset where the game doesn't show the player its DC. */
  dc?: number
  /** What asks, such as "Fireball", or what the character is concentrating on. */
  label?: string
  /** When it stops waiting. */
  expiresAt: string
  /** Where Midi-QOL asks it from; unset for what a chat card asks. */
  source?: PromptSource
  /** How Midi-QOL has each choice rolled, by its key, where not normally. */
  advantage?: Partial<Record<string, 'adv' | 'dis'>>
  /** Where Foundry asks the player too, and is left to once its time is up. */
  askedInFoundry?: true
  /**
   * For one Midi-QOL asked that closed just now, how, for its player to be told: rolled in Foundry
   * first, or its time ran out, so Midi-QOL rolled it, or left it to Foundry.
   */
  closed?: PromptNotice
}

/** How a prompt Midi-QOL asked closed, where its player is told. */
export type PromptNotice = 'rolled' | 'expired'

/**
 * The dice of a later roll in one of the player's typed rolls' runs, which the game asks of them
 * before it throws them (module 0.44.0), such as Ice Knife's 2d6 cold after its 1d10: to type in,
 * skip die by die, or leave to the game, until it stops waiting, when Foundry's computer dice roll
 * it.
 */
export type TableDiceAsk = {
  id: string
  /** The typed roll whose run asks it, by its id here: the page that sent it asks at once. */
  command: string
  /** What rolls, such as "Ice Knife: Shard Explosion". */
  label: string
  purpose: DiceAskPurpose
  /** For one die of a roll thrown again, why. */
  again?: GameDiceAsk['again']
  /** A critical hit's damage, its dice already counted as dnd5e throws them. */
  critical?: true
  rolls: DiceAskRoll[]
  /** When it stops waiting. */
  expiresAt: string
}

/** The player's own character's sheet, to see and roll from. */
export type TableSheet = Omit<CharacterSheet, 'img'> & {
  /** The portrait's full address. Unset when it has none, or only Foundry's default. */
  portrait?: string
}

export type TableView = {
  /** The campaign's version when this was built. Unchanged means nothing new. */
  version: number
  /** Is the Gamemaster's game sending? */
  live: boolean
  /** Unset while the character is in no campaign. */
  campaign?: { title: string; worldTitle?: string; lastSeenAt?: string }
  /** Is this character still one of its campaign's characters? */
  connected: boolean
  messages: TableMessage[]
  /**
   * The encounter seen from the creature, for its Initiative tile and target picker: the first, as
   * `pickCombat` ranks them, of those under way that it's a combatant of; else the campaign's, as
   * `pickCombat` ranks them all (item 36).
   */
  combat?: TableCombat
  /**
   * Every encounter under way the Combat tab shows (item 36): those the seat's character or one of
   * its companions is in, the character's first, then its companions', each by id; with none of
   * them in any, every one under way. Unset with none.
   */
  combats?: TableCombat[]
  /**
   * Unset under a system other than dnd5e, or until the module sends it; and when the viewer
   * already has the sheet of this `sheetVersion`, which is left out to save sending it again.
   */
  sheet?: TableSheet
  /** Changes whenever the sheet does. Unset when there is no sheet. */
  sheetVersion?: string
  /**
   * Why the module held the character's sheet back, such as for being too large to send, with its
   * size and the limit. Unset otherwise. Module 0.22.0.
   */
  sheetWithheld?: SheetWithheld
  /** How far the player has read the chat, on any device: later messages are unread. */
  chatReadAt?: string
  /**
   * When the campaign's chat was last cleared (v0.44), by its Gamemaster here or by Foundry's Clear
   * Chat Log, which the log says while it's empty. Unset if it never was.
   */
  chatClearedAt?: string
  /**
   * The rolls the player can have made in the Gamemaster's game from here, with the dice they
   * roll: none unless the Gamemaster lets them, and the game is fetching them.
   */
  rollsToTable?: RollKind[]
  /** What else the game can do with them, such as take damage the player changed. */
  rollFeatures?: RollFeature[]
  /** The saving throws the game is asking of the character, oldest first, while it takes them. */
  prompts?: TablePrompt[]
  /**
   * For the player's seat only, while they type in their dice, from module 0.44.0: the dice the
   * game asks of them for later rolls in their typed rolls' runs, oldest first, while it takes the
   * answer. Unset for none.
   */
  diceAsks?: TableDiceAsk[]
  /**
   * For the Gamemaster's view of a character only (#156): whether what they roll here is made in
   * their game (`made`), stays here until its module is updated (`update`), or stays here while
   * it takes no rolls (`off`).
   */
  gm?: { rolls: GmRolls }
  /**
   * For the player's view only (#156): the rolls their campaign's Gamemaster made as their
   * character lately, newest first, as many as `GM_ROLLS_SHOWN`, unset where there are none; with
   * what changes whenever any of them does, which the page sends back as it polls, unset once each
   * has ended.
   */
  gmRolls?: GmRollView[]
  gmRollsKey?: string
  /**
   * The campaign's groups this seat may open, such as its party, primary first, from module
   * 0.30.0: for a player, those their Foundry user may see; for the Gamemaster, every one. Unset
   * for none.
   */
  groups?: TableGroup[]
  /**
   * The seat's character's companions, as the module lists them, for their tabs. Module 0.36.0;
   * unset for none.
   */
  companions?: TableCompanion[]
  /**
   * Of those companions, each the game is asking a save of now, from module 0.41.0, where the
   * game asks companions: its key, what its first prompt still open asks for, such as "Dexterity
   * saving throw", and the earliest time one of them stops waiting. From module 0.44.0, also each
   * it asks its player's dice of, in the character's typed rolls' runs, while they see dice asks,
   * after those asked a save: its first ask's label, marked `dice`. Unset for none.
   */
  companionPrompts?: CompanionAsked[]
  /**
   * The seat's other characters, from item 107, for its "Also playing" strip: at a player's own
   * character's page, those lent to them through it, by name; at a character lent to them, their
   * own first, then the others lent through it. Each with its news: the game asking it for a save,
   * or for dice while its switch types them, then its turn. Unset for none, as at the Gamemaster's
   * seat or a companion's.
   */
  alsoPlaying?: AlsoLink[]
  /**
   * At a player's own character's page, from item 107, while the Gamemaster has lent it to another
   * player: the loan, and the name of the character it's held through. Unset while it isn't lent.
   */
  lentTo?: LentTo
  /**
   * Where the seat may move the character's items and coins to, from module 0.31.0: set only while
   * the campaign lets them be moved, its game is taking moves, and the character is in its roster.
   */
  moves?: TableMoves
  /**
   * From module 0.33.0: whether the seat may remove the character's items, its player's or the
   * Gamemaster's at its page: set only while the game removes them, its module is fetching, and the
   * character is in its roster.
   */
  removes?: true
  /**
   * From module 0.37.0: whether the seat may add to and remove from the character's favorites, its
   * player's alone: set only while the game takes them, its module is fetching, and the character
   * is in its roster.
   */
  favorites?: true
  /**
   * From module 0.47.0: whether the seat may put the character's favorites in order too, where
   * `favorites` is set and its module says it puts them in the order sent.
   */
  favoriteOrders?: true
  /**
   * From module 0.39.0: whether the seat may turn off, turn on and delete the character's own
   * effects, its player's alone, as each effect's `ops` say: set only while the campaign lets them,
   * its module is fetching, and the character is in its roster.
   */
  effects?: true
  /**
   * From module 0.40.0: whether the seat may use Wild Shape, its player's alone: set only while the
   * campaign lets them, its module is fetching, and the character is in its roster. Its sheet's
   * `form` and `wildShape` say what the character is, and what Wild Shape gives.
   */
  wildShape?: true
  /**
   * From module 0.44.0: whether the seat may set the character's hit points and temporary hit
   * points, its form's while shaped, its player's alone: set only while the campaign lets them,
   * its module is fetching, and the character is in its roster.
   */
  hitPoints?: true
  /**
   * From module 0.49.0: whether the seat may add coins to the character and take them away, its
   * player's or the Gamemaster's at its page: set only while the campaign lets them, its module
   * is fetching, and the character is in its roster. `change` says whether another coin pays
   * where the character is short of one, as its module said last.
   */
  coins?: { change: boolean }
  /**
   * For the player's seat only, from module 0.32.0: whether they may type in their own dice for
   * this character here, and whether they chose to. Unset for the Gamemaster's seat.
   */
  manualDice?: { offered: boolean; on: boolean }
  /**
   * At either seat: whether the campaign's module is one that asks a player typing in their dice
   * for the dice an item rolls later wherever its switches let it, module 0.44.0 or later under
   * dnd5e 5, as its hello said last (the campaign's `laterDice`), stored, never whether it polled
   * lately nor how the switches stand, so that Help's text says the same as they change. Unset
   * where it isn't.
   */
  laterDice?: true
  /**
   * At either seat, for Help: what the campaign shows of creatures not of the party, from module
   * 0.50.0, as its hello said last: how hurt each is, or their hit points too. Unset for none.
   */
  health?: HealthShown
  /**
   * At either seat, for Help: whether the campaign's module lists companions on every scene, each
   * saying whether it's away, from module 0.51.0, as its hello said last (the campaign's
   * `companionsAway`). Unset where it doesn't.
   */
  companionsAway?: true
  /**
   * At either seat, for Help: whether the campaign's module lists the Gamemaster's constant
   * companions, from module 0.54.0, as its hello said last (the campaign's `companionsConstant`).
   * Unset where it doesn't.
   */
  companionsConstant?: true
  /**
   * At either seat, for Help: whether the campaign's module restores a counter's uses spent from
   * here, module 0.58.0 or later, as its hello said last (the campaign's `restoresUses`), whatever
   * its switches. Unset where it doesn't.
   */
  restoresUses?: true
  /**
   * At either seat, for Help: whether the campaign's module draws Place area on an area use's
   * card, from module 0.61.0, as its hello said last (`areaCheck` among the campaign's stored
   * `rollFeatures`), whatever its switches. Unset where it doesn't.
   */
  areaCheck?: true
}

/** Where the Gamemaster's rolls as a character go, as their view of it says. */
export type GmRolls = 'made' | 'update' | 'off'

/**
 * One of the seat's character's companions the game asks a save of, from module 0.41.0: its key,
 * what it's asked for, in words, such as "Dexterity saving throw", and when the soonest of its
 * prompts stops waiting. From module 0.44.0, or asks the dice of (`dice`), what rolls them, such as
 * "Bite: Rend", where it's asked no save.
 */
export type CompanionAsked = {
  key: string
  label: string
  expiresAt: string
  dice?: true
}

/** One of the seat's character's companions, for its tab beside the character (module 0.36.0). */
export type TableCompanion = {
  key: string
  name: string
  portrait?: string
  /** From module 0.54.0 "constant" too: one the Gamemaster keeps beside its character. */
  kind: 'owned' | 'summoned' | 'constant'
  /** For a summoned one, the item it was summoned with, such as "Find Familiar". */
  from?: string
  /**
   * On another scene than the active one, as the module last listed it; from module 0.51.0. Unset
   * where it isn't, or the module doesn't say.
   */
  away?: true
  /**
   * A constant companion with no token on any scene, as the module last listed it; from module
   * 0.54.0. Unset where it has one, or the module doesn't say.
   */
  unplaced?: true
}

/**
 * What the creature view says of whose a creature is: a companion now, from module 0.54.0 one the
 * Gamemaster keeps beside the character; a wild-shaped form later.
 */
export type CreatureRelation =
  | { kind: 'owned'; of: string }
  | { kind: 'summoned'; of: string; from?: string }
  | { kind: 'constant'; of: string }

/**
 * A creature's pane's facts (module 0.36.0): its name, and whose it is; and from module 0.54.0,
 * whether it's a constant companion with no token on any scene, which its portrait marks.
 */
export type CreatureFacts = {
  name: string
  relation: CreatureRelation
  unplaced?: true
}

/**
 * A companion's own view, for its pane to poll (module 0.36.0): its sheet, the encounter seen from
 * it, and the rolls it can have made. Its chat is its character's.
 */
export type CompanionView = {
  version: number
  live: boolean
  /** It's still one of the seat's character's companions, as the module last listed them. */
  connected: boolean
  companion?: TableCompanion
  sheet?: TableSheet
  sheetVersion?: string
  sheetWithheld?: SheetWithheld
  /**
   * The encounter seen from the creature, for its Initiative tile and target picker: the first, as
   * `pickCombat` ranks them, of those under way that it's a combatant of; else the campaign's, as
   * `pickCombat` ranks them all (item 36).
   */
  combat?: TableCombat
  rollsToTable?: RollKind[]
  rollFeatures?: RollFeature[]
  /**
   * The saves the game is asking of it, oldest first, as a character's view has its own, from
   * module 0.41.0, where the game asks companions; never its character's.
   */
  prompts?: TablePrompt[]
  /**
   * The dice the game asks of its character's player for later rolls in its own typed rolls' runs,
   * from module 0.44.0, as a character's view has its own; never its character's. Unset for none.
   */
  diceAsks?: TableDiceAsk[]
  gm?: { rolls: GmRolls }
  gmRolls?: GmRollView[]
  gmRollsKey?: string
  /** Its character's: the companion's dice are typed in as the character's are. */
  manualDice?: { offered: boolean; on: boolean }
  /**
   * From module 0.44.0: whether the seat may set its hit points and temporary hit points, its
   * character's player's alone: set only while the campaign lets them, its module is fetching, and
   * it's still listed as its character's.
   */
  hitPoints?: true
  /**
   * How it enters initiative, as its campaign's Gamemaster sets it in Foundry (module 0.36.0): its
   * own roll, or right after its character. `after` names that character while it's in the combat
   * shown: its initiative is then the game's to set, and nothing is rolled for it here.
   */
  initiative: { mode: 'own' | 'after'; after?: string }
}

export type Connection = 'live' | 'reconnecting'

/** A companion in the row: listed now, or kept, marked gone, until it's been shown and left. */
export type RowCompanion = TableCompanion & { gone?: true }

/**
 * Who is looking: their character's actor id, if chosen, and the party's actor ids, with the
 * party's portraits by actor id. From module 0.36.0, the campaign's characters' companions, by
 * key, with the characters each is a companion of; and at a companion's own view, its key in
 * place of the character's actor id, with the character whose companion it is (`of`).
 */
export type Viewer = {
  actorId: string | undefined
  party: Set<string>
  portraits?: Map<string, string>
  companions?: Map<string, { of: string[]; portrait?: string; name: string }>
  of?: string
  /** What the seat is shown of creatures not of the party, from module 0.50.0; unset for none. */
  health?: HealthShown
  /**
   * The game's names for its abilities and skills, as the seat's sheet has them; dnd5e's English
   * where unset (v0.52.0).
   */
  names?: GameNames
}

/** What a message's targets are shown with, from the rest of the chat. */
export type LinkedMessages = {
  /** The card it was rolled from, if it's in the chat. */
  card?: SerializedMessage
  /** The saves rolled from it, as `savesByCard` has them: by their creature's actor's uuid. */
  saves?: ReadonlyMap<string, SaveOutcome>
}
