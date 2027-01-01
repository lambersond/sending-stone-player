import type {
  REFUSAL,
  DICE_ASK_AGAIN,
  DICE_ASK_FACES,
  DICE_ASK_PURPOSES,
  COIN_OPS,
  EFFECT_OPS,
  HEALTH_STATES,
  PREPARE_OPS,
  WILD_SHAPE_OPS,
  KNOWN_FORM_WHYS,
  SPELL_SLOT_OPS,
  LINK_CLASSES,
  ALONE_SPENDS,
  PROMPT_SOURCES,
} from '@/constants/sending-stone'
import type { FoundrySettings } from '@/types/foundry-settings'
import type { NoteBookKind, NoteRole, TidySource } from '@/types/notes'
import type { DieSides } from '@lambersond/3d-dice-core'

/**
 * What the fvtt-sending-stone module sends, as far as this app reads it. Payloads may carry more
 * fields than these; they are kept when stored.
 */

/** A campaign as each envelope names it. */
export type CampaignRef = {
  /** The module's id for the campaign, which never changes. */
  id: string
  /** The title the Gamemaster gave it, which players use to find it. */
  title: string
}

export type Envelope = {
  protocol: number
  id: string
  session: string
  sequence: number | null
  type: string
  time: string
  world: { id: string; title: string }
  /** The campaign the event is for. Null only on bridge.ping. */
  campaign: CampaignRef | null
  data: Record<string, unknown>
}

export type ConnectedCharacter = {
  id: string
  name: string
  /** The portrait's path: relative to the game's address, or a full URL. */
  img?: string | null
  /**
   * The character's sheet under dnd5e; null under another system, or from modules before 0.5.0.
   * Absent from a hello from module 0.22.0, after which each sheet comes in a post of its own.
   */
  sheet?: CharacterSheet | null
  /** Why its sheet is null, where the module held it back. Module 0.22.0. */
  sheetWithheld?: SheetWithheld
  /**
   * Whether its player may enter its dice results here, as the module says from 0.32.0; always
   * false before. Module 0.26.0.
   */
  manualDice?: boolean
}

/**
 * Why the module held a character's sheet back: such as "tooLarge", for one that came to more than
 * this app takes, with its size and that limit, in bytes, each null where it can't be read.
 */
export type SheetWithheld = {
  reason: string
  bytes: number | null
  limit: number | null
}

/**
 * One of a campaign's characters' companions, as the module lists it (module 0.36.0): a creature
 * the character summoned in Foundry, on the active scene, or an NPC its player owns there; from
 * module 0.51.0, to this app, on any scene, saying whether it's `away`.
 */
export type CompanionEntry = {
  /** Its actor's id, or for a token's creature `<sceneId>-<tokenId>`. */
  key: string
  /** The campaign characters it's a companion of, by actor id: at least one. */
  of: string[]
  /** From module 0.54.0 "constant" too: one the Gamemaster marked, with a token or without. */
  kind: 'owned' | 'summoned' | 'constant'
  actorId: string
  tokenId: string | null
  sceneId: string | null
  uuid: string
  name: string
  img: string | null
  /** For a summoned one: the item that summoned it, and its activity. */
  summon: { itemId: string; item: string; activityId: string | null } | null
  sheetWithheld?: SheetWithheld
  /**
   * From module 0.51.0, to an app that reads companions on every scene: none of its tokens is on
   * the active scene, and one is on another. Unsaid by an older module.
   */
  away?: boolean
  /**
   * From module 0.54.0, a constant companion's only: a token of it is on a scene. Unsaid by an
   * older module, which lists none.
   */
  placed?: boolean
}

/** What an NPC's sheet says of it as a creature (module 0.36.0). */
export type SheetCreature = {
  /** Its challenge rating, such as 0.25; null for none. */
  cr: number | null
  /** Such as "Beast" or "Fey (Shapechanger)". */
  type: string | null
  /** Such as "Medium". */
  size: string | null
  alignment: string | null
  /** dnd5e's Important NPC, or one with class levels: it makes death saving throws. */
  important: boolean
  /** Its legendary actions, as dnd5e prepares them: one more in its lair. */
  legendary: { value: number; max: number } | null
  resistance: { value: number; max: number } | null
  lair: { inside: boolean; initiative: number | null } | null
  /** Such as `{ denomination: 'd8', value: 3, max: 4 }`. */
  hitDice: { denomination: string; value: number; max: number } | null
}

/**
 * What a character is transformed into now, from module 0.40.0, to an app that takes Wild Shape:
 * its sheet is then the form's, under the character's own id, and this says what the form is.
 */
export type SheetForm = {
  /**
   * dnd5e's Wild Shape on a druid; or any other transformation, or one the module never recorded.
   */
  kind: 'wildShape' | 'other'
  /** The source creature's, such as "Wolf", never "Elowen (Wolf)". */
  name: string
  img: string | null
  /** dnd5e's labels, such as "Medium" and "Beast". */
  size: string | null
  cr: number | null
  type: string | null
  /** The id of the known form's profile it was taken as, or null. */
  profile: string | null
  /**
   * How many hours it lasts, where the 2024 rules time it; null for any other kind and a 2014 Wild
   * Shape. Return is offered only where it's set.
   */
  hours: number | null
  /**
   * Whole minutes of world time left as of this sheet, never below 0, where the module times it and
   * the campaign's switch is on; else null. Never counted down here: world time jumps.
   */
  minutesLeft: number | null
  /** Whether its AC is Circle of the Moon's floor rather than the beast's own. */
  flooredAc: boolean
  /**
   * Which numbers are the beast's: the abilities whose scores are, and the saves and skills whose
   * bonus on the form is above the character's own, by their ids.
   */
  beast: { abilities: string[]; saves: string[]; skills: string[] }
}

/**
 * One of a druid's known forms, from module 0.40.0, in her Wild Shape's order, by its profile's id.
 * One from the campaign's compendiums, or from module 0.54.0 one from anywhere its players could
 * use in Foundry (`pool`), carries its statistics once the game has loaded it, whether it fits the
 * rules for her now (`fits`), and `found: false` where it no longer loads; any other carries its
 * name alone, and from module 0.54.0 why (`why`), and is used only in Foundry.
 */
export type KnownForm = {
  id: string
  /**
   * Its profile's name, or the summary's once loaded; empty where none was written, as dnd5e
   * leaves a form dropped on her Wild Shape in Foundry until the game loads it, or for good where
   * it's from elsewhere or not found.
   */
  name: string
  pool: boolean
  uuid?: string
  img?: string | null
  size?: string | null
  cr?: number | null
  ac?: number | null
  /** As dnd5e labels them, such as "Walk 40 ft". */
  speeds?: string[]
  /** Its first attack, such as `{ name: 'Bite', toHit: 4, damage: '1d6 + 2' }`. */
  attack?: { name: string; toHit: number | null; damage: string | null } | null
  fits?: boolean
  found?: boolean
  /** From module 0.54.0, why one from anywhere else is used only in Foundry. */
  why?: KnownFormWhy
}

/** Why a Wild Shape last ended, from module 0.40.0, and when, the real time it was written. */
export type WildShapeEnded = {
  /** The form's name, such as "Wolf". */
  form: string
  why: 'app' | 'time' | 'hp' | 'incapacitated' | 'foundry'
  /** Milliseconds since the epoch. */
  at: number
  formId: string
}

/**
 * A 2024 druid's Wild Shape, from module 0.40.0, to an app that takes it, shaped or not, whatever
 * the campaign's switch: its row, its uses, what the rules allow her now, what a change gives, her
 * known forms, whether a replacement after the last Long Rest is free, and the last ending.
 */
export type SheetWildShape = {
  /** The Wild Shape row's id on this sheet: the form's copy's while shaped. */
  item: string
  uses: { value: number; max: number }
  /** Her druid level. */
  level: number
  circle: 'moon' | null
  /** How many known forms, the highest Challenge Rating, and whether a Fly Speed is allowed. */
  limits: { count: number; cr: number; fly: boolean }
  /** What a change gives now: its hours, its temporary hit points, and the Moon's AC floor. */
  hours: number
  temp: number
  acFloor: number | null
  known: KnownForm[]
  swap: boolean
  /** Whether the sheet has Wild Resurgence. */
  resurgence: boolean
  /** The last ending; null since the last change. */
  ended: WildShapeEnded | null
}

/** A Beast the druid may learn, as the game lists them from the campaign's compendiums (0.40.0). */
export type BeastEntry = {
  uuid: string
  name: string
  img: string | null
  size: string | null
  cr: number
  ac: number | null
  speeds: string[]
  /** Whether it's one of her known forms already. */
  known: boolean
}

/**
 * The dice an action's damage or healing throws on its own, as the game will roll it (module
 * 0.36.0): as dnd5e builds it, and as a critical hit's where one is allowed. From module 0.41.0, to
 * an app that says `aloneChoices`, also the plans that differ from those at a spell's higher
 * levels, in a weapon's other attack modes and with its ammunition, and what spending its use would
 * spend.
 */
export type TableDamagePlan = {
  normal: DamagePreview
  critical: DamagePreview | null
  /**
   * The plans that differ from `normal` and `critical`, each by the picks that change its dice;
   * absent from an older module, and where a row would have more than 64. Module 0.41.0.
   */
  choices?: AloneChoicePlan[]
  /** What the Spend switch would spend on it, in this order; none for nothing. Module 0.41.0. */
  spends?: AloneSpend[]
}

/** What damage on its own may spend, from module 0.41.0. */
export type AloneSpend = (typeof ALONE_SPENDS)[number]

/**
 * One of damage on its own's plans, from module 0.41.0: named by the picks that change its dice, a
 * slot's level above the spell's own, a weapon's attack mode, its ammunition's id, as many as it
 * picks; its dice, and a critical hit's where one is allowed.
 */
export type AloneChoicePlan = {
  level?: number
  attackMode?: string
  ammunition?: string
  normal: DamagePreview
  critical: DamagePreview | null
}

/**
 * What damage on its own that asked to spend spent, from module 0.41.0, as the game recorded it,
 * in the order of `AloneSpend`, none where nothing was; and whether concentration began.
 */
export type AloneOutcome = {
  spent: AloneSpend[]
  concentrating?: true
}

/** Whether a roll is made with advantage (1), disadvantage (-1), or neither (0). */
export type RollMode = -1 | 0 | 1

/** An ability, with the modifiers dnd5e shows for its check and its saving throw. */
export type SheetAbility = {
  id: string
  label: string
  abbreviation: string
  score: number | null
  mod: number
  check: number
  save: number
  saveProficient: boolean
  checkMode: RollMode
  saveMode: RollMode
}

/**
 * The game's names for its abilities and skills, by their keys: as the character's sheet names
 * them, its own language's and any the world adds, over dnd5e's English six and 18. An ability's
 * abbreviation only where the sheet gives one.
 */
export type GameNames = {
  abilities: Record<string, string>
  abbreviations: Record<string, string>
  skills: Record<string, string>
}

export type SheetSkill = {
  id: string
  label: string
  /** The ability it is checked with, such as "wis". */
  ability: string
  total: number
  passive: number | null
  /** 0, 0.5 (half), 1 (proficient) or 2 (expertise). */
  proficiency: number
  mode: RollMode
}

/** A character's sheet as the module sends it. Every modifier is the one dnd5e shows. */
export type SheetClass = {
  id?: string | null
  /** dnd5e's, such as "fighter": the id of the class's section of features. */
  identifier?: string | null
  name: string
  levels: number | null
  subclass: string | null
  /** The size of its hit dice, and how many are left of how many. */
  hitDice?: { die: string; value: number | null; max: number | null } | null
}

/** A status the game names, such as Poisoned or Concentrating. */
export type SheetCondition = {
  id: string
  name: string
  /** Relative to the game's address, or a full URL. */
  img: string | null
  /** Exhaustion's level. */
  level: number | null
  /** What the character is concentrating on. */
  detail: string | null
  /** Its rules: a description's hash. */
  text: string | null
}

/** What the character concentrates on, from module 0.29.0: each of dnd5e's concentrations. */
export type SheetConcentration = { effects: SheetConcentrationEffect[] }

/**
 * A concentration of the character's: its effect's id, which ends it; what it's on, named as its
 * player knows it, an unidentified scroll's as unidentified; and that item's id, while it's the
 * character's, as a scroll spent to cast it isn't.
 */
export type SheetConcentrationEffect = {
  id: string
  name: string
  item: string | null
  /**
   * The level it was cast at, where the game can tell, of a leveled spell of the character's own:
   * not a cantrip, nor the copy of one an item casts. Module 0.63.0, to an app that reads `heldAt`
   * at 2; absent otherwise.
   */
  level?: number
  /**
   * Of the same spells, whether or not the game can tell the level, which of the spell's activities
   * after its first spend a slot when it isn't held, by id, none for none: held, each is sent as
   * spending none. Such as Wall of Fire's Create Ring, another way to cast it, but not its Damage.
   * Only a module that makes a number alone on its own sends it (`numberGoes`).
   */
  spendsSlot?: string[]
}

export type SheetUses = {
  /** Uses left. */
  value: number
  max: number
  /** When they come back, such as "Short Rest, Long Rest". */
  recovery: string | null
  /**
   * Which counter they are, from module 0.29.0: an item's own uses, one of its activities', or an
   * old-style resource. Absent before, and for what a Cast or another activity it uses spends of
   * another counter.
   */
  counter?: SheetCounter
  /**
   * That its player may spend them directly here, from module 0.29.0: not a spell's own, which
   * casting it spends, nor those of an item used up as they run out, such as a potion's, which
   * only using it should spend, nor an unidentified item's.
   */
  spendable?: true
  /** For uses that recharge, the lowest d6 that recharges them, 2 to 6. Module 0.36.0. */
  recharge?: number
}

/**
 * A counter of the character's, as the module names one, from module 0.29.0: an item's own uses,
 * by its id; one of its activities' own, by both; or one of dnd5e's old-style resources.
 */
export type SheetCounter =
  | { item: string; activity?: string }
  | { resource: 'primary' | 'secondary' | 'tertiary' }

export type SheetFeature = {
  id: string
  name: string
  img: string | null
  /** Such as "Class Feature". */
  kind: string | null
  /** Such as "Fighter 1". */
  requirements: string | null
  /** Such as "1 Bonus Action". */
  activation: string | null
  passive: boolean
  uses: SheetUses | null
  /** The enchantments on it, such as a spell's. Module 0.21.0; absent before, and for none. */
  enchantments?: SheetEnchantment[]
  text: string | null
} & SheetUsage

/**
 * How a feature or inventory item that rolls, or is used through anything, is used, as an action
 * is, and what it rolls. Module 0.13.0; absent from one that rolls nothing, and before.
 */
type SheetUsage = Partial<
  Pick<SheetAction, 'range' | 'target' | 'concentration'> & SheetRolls
>

/** Features from one class, the species, the background, or anything else. */
type SheetFeatureSection = {
  id: string
  label: string
  /** The class's, species' or background's own description. */
  text: string | null
  features: SheetFeature[]
}

export type SheetEffect = {
  id: string
  name: string
  img: string | null
  /** What it comes from, such as an item or another character's spell. */
  source: string | null
  /** The time it has left, such as "9 Rounds". */
  duration: string | null
  disabled: boolean
  /**
   * What its player may do to it from here, from module 0.39.0, where the campaign lets them
   * (`features.effects`): turn it off, turn it back on, delete it, or nothing; none on a
   * companion's sheet. Absent from an older module.
   */
  ops?: EffectOp[]
  text: string | null
}

/** dnd5e's categories: temporary, passive, inactive and suppressed (unavailable). */
export type SheetEffectSection = {
  id: string
  label: string
  effects: SheetEffect[]
}

export type SheetItem = {
  id: string
  name: string
  img: string | null
  /** Such as "weapon" or "container". */
  type: string
  quantity: number
  /** The item's and its quantity's weight together, or null for none. */
  weight: { value: number; units: string } | null
  /** dnd5e's label, such as "15 GP". */
  price: string | null
  /** Null for a type that is never equipped. */
  equipped: boolean | null
  attunement: 'required' | 'optional' | null
  attuned: boolean
  uses: SheetUses | null
  rarity: string | null
  properties: string[]
  /** False for an item not identified yet, which keeps its secrets. */
  identified: boolean
  /** Such as "1 Action", for an item that rolls. Module 0.13.0. */
  activation?: string | null
  /**
   * The enchantments on it, such as Magic Weapon's on a longsword, or a Flame Tongue's own. Module
   * 0.21.0; absent before, and for none.
   */
  enchantments?: SheetEnchantment[]
  text: string | null
} & SheetUsage

export type SheetContainer = SheetItem & {
  /** How full it is, by count or weight; null without a limit, or when its contents are secret. */
  capacity: { value: number; max: number; units: string } | null
  /** Null when its contents are secret. */
  contents: (SheetItem | SheetContainer)[] | null
}

/**
 * A coin as the sheet lists it: its dnd5e key, such as "gp", its name and abbreviation, and how
 * many, which dnd5e 6 may hold in part, as 10.5.
 */
export type SheetCurrency = {
  id: string
  label: string
  abbreviation: string
  value: number
  /**
   * Its rate, from module 0.49.0: how many of it make one gp, as dnd5e's configuration has it, 0.1
   * for pp and 10 for sp; null for a coin with none, as a world's own may have, and unset or null
   * from a module before it.
   */
  conversion?: number | null
}

export type SheetInventory = {
  /** Items by type, in dnd5e's order, leaving out those in containers. */
  sections: { id: string; label: string; items: SheetItem[] }[]
  containers: SheetContainer[]
  currency: SheetCurrency[]
  /** Where being encumbered begins is set only under the variant rule. */
  encumbrance: {
    value: number
    max: number | null
    units: string
    encumbered: number | null
    heavilyEncumbered: number | null
  } | null
  attunement: { value: number; max: number | null } | null
}

export type SheetSpellcasting = {
  ability: string | null
  /** Spell save DC. */
  dc: number | null
  /** Spell attack bonus. */
  attack: number | null
  classes: {
    name: string
    ability: string | null
    dc: number | null
    attack: number | null
    /**
     * From module 0.42.1, how many of the class's spells are prepared, and how many it may prepare,
     * as dnd5e's sheet shows "Prepared 5 / 6": the subclass's where it has a progression of its
     * own. The count may pass the limit, as dnd5e never refuses one more, and the limit may be 0
     * with spells prepared. Left out for a class that counts none, such as a 2014 Sorcerer's, and
     * by an older module.
     */
    prepared?: { value: number; max: number }
  }[]
}

/** The item a spell is cast from, with one of its Cast activities, such as a wand. Module 0.8.2. */
/**
 * The item a spell is cast from. From module 0.16.0, one the item can't cast now says so, and
 * whether it's for want of attuning to the item.
 */
export type SheetCastFrom = {
  id: string
  name: string
  usable?: boolean
  attune?: boolean
}

export type SheetSpell = {
  id: string
  name: string
  img: string | null
  level: number
  school: string | null
  /** Such as "V, S, M". */
  components: string | null
  materials: string | null
  concentration: boolean
  ritual: boolean
  activation: string | null
  range: string | null
  duration: string | null
  target: string | null
  /** 0 unprepared, 1 prepared, 2 always prepared; null for one that isn't prepared. */
  prepared: 0 | 1 | 2 | null
  uses: SheetUses | null
  /** The item it's cast from, such as a wand; null or absent for the character's own. */
  castFrom?: SheetCastFrom | null
  /** The enchantments on it. Module 0.21.0; absent before, and for none. */
  enchantments?: SheetEnchantment[]
  text: string | null
} & Partial<SheetRolls>

/** Cantrips, a spell level, pact magic, or a casting method such as at will. */
export type SheetSpellSection = {
  id: string
  label: string
  /**
   * Slots left of how many, for a section that uses them, and the level a spell is cast at with
   * one, which for pact magic is its slots' level. The level is null for pact magic without
   * slots, and from module 0.8.0 and earlier.
   */
  slots: { value: number; max: number; level?: number | null } | null
  spells: SheetSpell[]
}

/** Such as Senses: Darkvision 60 ft. */
type SheetTrait = { id: string; label: string; values: string[] }

export type SheetDetail = { id: string; label: string; value: string }

export type SheetDetails = {
  /** Alignment, age and the like. */
  about: SheetDetail[]
  /** Personality traits, ideals, bonds and flaws. */
  personality: SheetDetail[]
  appearance: string | null
  xp: { value: number; max: number | null } | null
  /** Its description's hash. */
  biography: string | null
}

/** A part of an action's damage or healing, such as 1d8 + 4 slashing. */
type SheetDamage = {
  /** As dnd5e shows it, such as "1d8 + 4". */
  formula: string
  /** Such as "Slashing" or "Healing"; null for none. */
  type: string | null
  /** Healing or temporary hit points, rather than damage. */
  healing: boolean
}

/** Something the character can do in a fight, as Tidy 5e's Actions tab lists it. */
export type SheetAction = {
  /** The item's id. */
  id: string
  name: string
  img: string | null
  /** The item's type, such as "weapon", "spell" or "feat". */
  type: string
  /** Such as "1 Action" or "1 Bonus Action". */
  activation: string | null
  /**
   * The kind of action it's activated with, as a section's id names it, such as "action", "bonus"
   * or "reaction", where it takes just one; null for any other, such as two actions or a minute.
   * Module 0.15.0.
   */
  activationType?: string | null
  range: string | null
  target: string | null
  /** The bonus to hit, for an action that attacks. */
  toHit: number | null
  /**
   * The attack activity the bonus to hit is for, by which the attack is made in the Gamemaster's
   * game. Module 0.11.0; absent before, and null for an action that doesn't attack.
   */
  attackId?: string | null
  /** dnd5e gives its attack Elven Accuracy: a third d20 with advantage. Module 0.32.0. */
  elvenAccuracy?: true
  /**
   * What else it's used through in the Gamemaster's game, such as a saving throw or healing, and
   * whom at. Module 0.12.0; absent before, and null for an action with none.
   */
  activity?: SheetUse | null
  /** The ways its attack is made, when there's more than one, such as thrown. Module 0.12.0. */
  attackModes?: SheetAttackMode[] | null
  /** The ammunition its attack fires, for a weapon that fires it. Module 0.12.0. */
  ammunition?: SheetAmmunition[] | null
  /** The saving throw it calls for: the ability's abbreviation, such as "DEX", and the DC. */
  save: { ability: string; dc: number | null } | null
  damage: SheetDamage[]
  /**
   * Its damage on its own, as the game would roll it; null or absent where it can't go alone. A
   * number alone has one too, though a module before 0.63.0 refuses to make it (`numberGoes`).
   * Module 0.36.0.
   */
  tableDamage?: TableDamagePlan | null
  /**
   * False for a spell's activity used after it's cast without spending a spell slot, such as Hex's
   * Bonus Hex Damage: it's used at the level chosen, whether any slot is left or not. Module
   * 0.14.0; absent otherwise. From module 0.20.0, the same of the copy of a spell an item casts,
   * cantrips' too: it spends none of the item's uses either. From module 0.21.0, false too for a
   * spell's activity that uses another, such as its free casting, which spends no slot and is cast
   * at its own level whatever slot is chosen; and for a leveled spell's check with no activation of
   * its own, such as the 2014 Entangle's Escape Plants, which is used at the level chosen.
   */
  consumesSlot?: boolean
  /**
   * The level a spell its character concentrates on is held at, for one of its activities after
   * the first, used at it with no slot spent. Module 0.61.0, to an app that reads it; absent
   * otherwise.
   */
  heldAt?: number
  /**
   * Each of its activities, for an item with more than one: its first, which the rest of the action
   * is, such as Hex's curse, then the others, such as its Bonus Hex Damage. Module 0.14.0; absent
   * otherwise.
   */
  activities?: SheetActivity[]
  /**
   * The activity an item is listed for in a section of the Actions tab, where it isn't the item's
   * first, such as a staff's Silvery Barbs under Reactions. Module 0.15.0; absent otherwise.
   */
  activityName?: string | null
  /** For a spell an item casts, with a Cast activity, how it's cast. Module 0.15.0. */
  cast?: SheetCast | null
  /**
   * For a Cast, the id of the copy of its spell the Spells tab lists under the item. Module
   * 0.17.0; absent before, and for a Cast whose spell dnd5e keeps no copy of.
   */
  spellId?: string | null
  /**
   * Its activity's own formula, rolled any time, apart from using it, such as a light's radius.
   * Module 0.16.0.
   */
  rollFormula?: SheetFormula | null
  /**
   * For an area attack, such as a breath weapon's, whom it's made at: as many as it takes. Module
   * 0.16.0; absent for any other.
   */
  attackArea?: SheetAttackArea | null
  /** An item used up rather than kept: a consumable, or one whose uses never come back. */
  consumable?: boolean
  /**
   * For an activity that asks for a check, such as Fast Hands' Sleight of Hand or a tool's, the
   * ways it may be made, against what DC, and whether the character makes it. Module 0.21.0, under
   * dnd5e; absent otherwise.
   */
  check?: SheetCheck
  /**
   * For an activity that uses another, as dnd5e's forward activities do, such as a spell cast once
   * a day without a slot: what using it spends of its uses. Its rolls and `activity` are the other
   * activity's, under its own id. Module 0.21.0; absent otherwise.
   */
  forward?: SheetForward
  uses: SheetUses | null
  /** A spell's level, 0 for a cantrip; null for anything else. */
  level: number | null
  /** For a spell, the item it's cast from, such as a wand; null or absent for anything else. */
  castFrom?: SheetCastFrom | null
  concentration: boolean
  /** False for an item not identified yet, which keeps its secrets. */
  identified: boolean
  /**
   * The enchantments on its item, such as Magic Weapon's on a longsword. Module 0.21.0; absent
   * before, and for none.
   */
  enchantments?: SheetEnchantment[]
  text: string | null
}

/**
 * An enchantment on one of the character's items, as dnd5e's enchant activities apply them, such
 * as Magic Weapon's on a longsword, or a Flame Tongue's own: what it's called, what put it there,
 * whether it lasts while its caster concentrates, how long it has left, whether its time has run
 * out, and whether the player may end it from here, as dnd5e's chat card lets its caster. Module
 * 0.21.0.
 */
export type SheetEnchantment = {
  /** Its effect's id. */
  id: string
  /** Such as "Magic Weapon, +1". */
  name: string
  /** The item whose activity applied it, such as "Magic Weapon"; null where it can't be found. */
  source: string | null
  /** It ends when its caster stops concentrating. */
  concentration: boolean
  /** The time it has left, such as "1 Hour"; null for none. */
  duration: string | null
  /** Its time has run out, which dnd5e 5 never removes it for. */
  expired: boolean
  /** One of the character's own the player may end from here. */
  endable: boolean
}

/**
 * How a spell an item casts is cast, such as a staff's Silvery Barbs: at what level, whether it
 * takes concentration, how many of the item's uses it spends, if any, and whether that many are
 * left; and, where the item is listed for it, the spell's description.
 */
export type SheetCast = {
  /** The level it's cast at when none is chosen: the Cast's, or the spell's own if higher. */
  level: number
  concentration: boolean
  /** How many of the item's uses, or the activity's own, it spends; null for none, or a formula. */
  charges: number | null
  /** Fewer are left than it spends. */
  short: boolean
  /** The spell's description's hash. */
  text?: string | null
  /**
   * For one the item lets be cast higher, such as a wand's Magic Missile, each level it may be cast
   * at, from `level` up, as dnd5e offers them; but those whose cost is more than the item ever has.
   * At least two, in order, the first at `level`, as it spends there. Module 0.20.0; absent before,
   * and for one cast at its level alone.
   */
  levels?: SheetCastLevel[]
}

/**
 * A level a spell an item casts may be cast at, with how many of the item's uses it spends there,
 * as `charges` and `short` say of the cast.
 */
export type SheetCastLevel = {
  /** 1 to 9. */
  level: number
  /** How many of the item's uses it spends; null for none, or a formula. */
  charges: number | null
  /** Fewer are left than it spends. */
  short: boolean
}

/**
 * Whom an area attack is made at: as many as it affects, or any number, more for each level a
 * spell is cast above its own where it says so, and of what kind, such as "creature".
 */
type SheetAttackArea = Pick<
  SheetUseTargets,
  'count' | 'perLevel' | 'affects' | 'capped'
>

/**
 * A utility activity's own formula, with the character's numbers in it, such as "1d4 + 3", and
 * what dnd5e calls it, such as "Light radius", if anything.
 */
type SheetFormula = { formula: string; name: string | null }

/**
 * The kinds of activity the app uses itself: from module 0.21.0, "check" too, for one that asks for
 * a check, such as Maze; and "enchant", for one that enchants an item, such as Magic Weapon; and
 * from module 0.54.0, "summon", for one that summons a creature, such as Find Familiar; and from
 * module 0.58.0, "transform", for one that transforms into one set creature, used from here as it
 * is (`inFoundry`), and from module 0.59.0, to an app that reads them, one with a choice, whose
 * profiles are in `transform`.
 */
export type KnownUseKind =
  | 'save'
  | 'damage'
  | 'heal'
  | 'utility'
  | 'check'
  | 'enchant'
  | 'summon'
  | 'transform'

/**
 * The kind of an activity a sheet lists: one the app knows; or from module 0.61.0, to an app that
 * reads them (`inFoundry` 2), any other dnd5e or another module names, such as one a homebrew spell
 * is built with, used from here as it is (`inFoundry`).
 */
export type SheetUseKind = KnownUseKind | (string & {})

/**
 * An activity a player can have used in the Gamemaster's game other than an attack: one calling for
 * a saving throw, dealing damage, healing, or anything else, such as Bless.
 */
export type SheetUse = {
  /** The activity's id. */
  id: string
  /** Its kind: one the app knows, or from module 0.61.0 any other, used from here as it is. */
  type: SheetUseKind
  /**
   * Whom it's used at; for an enchant activity, never anyone: what it enchants is in `enchant`; nor
   * for a summon activity, whose creatures are in `summon`.
   */
  targets: SheetUseTargets
  /** For an enchant activity, what it enchants and how. Module 0.21.0; absent for any other. */
  enchant?: SheetEnchant
  /** For a summon activity, the creatures it summons. Module 0.54.0; absent for any other. */
  summon?: SheetSummon
  /**
   * For a transformation with a choice, from module 0.59.0 to an app that reads them
   * (`transforms`): its profiles, and whether its player chooses the creature. Absent for any
   * other.
   */
  transform?: SheetTransform
  /**
   * From module 0.58.0, to an app that reads them: used from here as it is, nothing chosen, its
   * card finished in Foundry by the Gamemaster: a summoning whose creature isn't in Foundry, with
   * no `summon`, or a transformation into one set creature; and from module 0.61.0, to an app that
   * reads format 2, any spell's activity the app can't use itself, of any kind, an enchantment
   * with no `enchant` among them. Absent otherwise.
   */
  inFoundry?: true
  /**
   * From module 0.61.0, to an app that reads it (`transforms` 2): for a transformation used as it
   * is (`inFoundry`), the name of the one creature it turns into, such as "Wolf", where every
   * profile it has names that one. Absent otherwise.
   */
  form?: string
  /**
   * What using it spends, from module 0.29.0: each counter, and how many of it, null for a cost
   * worked out by a formula. Absent before, and where it spends none of the character's counters.
   */
  spends?: SheetSpend[]
  /**
   * From module 0.59.0, to an app that reads it (`featureSlots`): the spell slot an activity of
   * anything but a spell spends, such as Wild Companion's "Summon with Spell Slot", and where its
   * activity in Foundry scales by the slot's level, the levels it may spend. Named `spellSlot` to
   * keep it apart from a use's `slot`; never among `spends`. Absent otherwise.
   */
  spellSlot?: SheetSlotSpend
  /**
   * From module 0.61.0, to an app that reads it (`featureSlots` 2): the spell slot an activity of
   * anything but a spell gives back, such as Font of Magic's "Regain Spell Slot", at the level
   * chosen among those it may, and what else it costs at each. Never with `spellSlot`. Absent
   * otherwise.
   */
  slotBack?: SheetSlotBack
}

/** A counter an activity spends as it's used, and how many of it; null where it's a formula's. */
export type SheetSpend = { counter: SheetCounter; amount: number | null }

/**
 * The spell slot an activity of anything but a spell spends, from module 0.59.0: the level it
 * spends at by default and how many; and where it may spend a higher one, as dnd5e's usage dialog
 * offers, the levels it may spend, two or more, rising, its own among them.
 */
export type SheetSlotSpend = {
  level: number
  amount: number
  levels?: number[]
}

/**
 * The spell slot an activity of anything but a spell gives back, from module 0.61.0: the levels it
 * may give one back at, of those the character has slots of, one or more, rising; and where it
 * spends one other thing, such as Sorcery Points, what that costs at each of them, one for each
 * level, null for one that throws dice, left out where every level costs the same.
 */
export type SheetSlotBack = {
  levels: number[]
  costs?: (number | null)[]
}

/**
 * What an enchant activity enchants, as dnd5e applies it, such as Magic Weapon on a weapon of the
 * character's, or a Flame Tongue set alight: its item itself, or one of the character's items its
 * rules allow; the ways it may enchant it; and the enchantments it has applied. Module 0.21.0.
 */
export type SheetEnchant = {
  /** It enchants its own item, as a Flame Tongue's Engulf in Flames does. */
  self: boolean
  /**
   * It enchants its own item and spends nothing, no slot nor use, nor takes concentration, so that
   * it's turned on and off as a switch is, as Engulf in Flames is.
   */
  toggle: boolean
  /** The ways it may enchant, such as "Magic Weapon, +1", one to twenty, in dnd5e's order. */
  profiles: SheetEnchantProfile[]
  /**
   * The ids of the character's items it may enchant, as dnd5e's rules for it allow, in the order
   * the character has them; none for one that enchants its own item.
   */
  items: string[]
  /** The enchantments it has applied to the character's items; at most one of its own item. */
  applied: SheetEnchantApplied[]
}

/**
 * A way an enchant activity may enchant, such as "Magic Weapon, +2", with the spell levels it's
 * offered at, from `min` to `max`, as dnd5e offers it; null for no limit, as anything but a spell
 * with levels, or one an item casts, always has.
 */
export type SheetEnchantProfile = {
  id: string
  name: string
  min: number | null
  max: number | null
}

/**
 * What a summon activity summons, from module 0.54.0, as dnd5e's usage dialog offers it: the
 * creatures, at most twenty, at least one; and the creature types and sizes it may give them, where
 * it offers a choice of more than one, else none.
 */
export type SheetSummon = {
  profiles: SheetSummonProfile[]
  types: SheetSummonOption[]
  sizes: SheetSummonOption[]
  /**
   * A summoning by Challenge Rating whose creature its player may choose, from module 0.58.0, to an
   * app that reads `summons` 2: on the character's own, never a companion's or a Cast row's.
   */
  choosable?: true
}

/**
 * A creature a summoning by Challenge Rating may summon, as the game lists it (module 0.58.0): its
 * compendium Actor's uuid, name and portrait; its size and creature type as dnd5e labels them, each
 * null where it can't; its Challenge Rating; its armor class as its compendium's index has it, null
 * where it can't be worked out; its speeds, labelled as the sheet's are; and its compendium's
 * title.
 */
export type SummonCreature = {
  uuid: string
  name: string
  img: string | null
  size: string | null
  type: string | null
  cr: number
  ac: number | null
  speeds: string[]
  source: string
}

/**
 * The creatures a summoning by Challenge Rating may summon at a level (module 0.58.0): those the
 * game sent, highest Challenge Rating first, then by name; whether there were more than it sent;
 * and the most Challenge Rating the profile summons there.
 */
export type SummonCreatures = {
  creatures: SummonCreature[]
  more: boolean
  /** From module 0.59.0, null for a transformation with no limit, which lists every one. */
  cr: number | null
}

/**
 * A creature a summon activity may summon, from module 0.54.0: its profile's id, which the app
 * sends back; its name and count, as dnd5e's dialog writes them at the spell's own level, such as
 * "Wolf" and "2", the count null where dnd5e writes none; the spell levels it's offered at, from
 * `min` to `max`, each null for no limit, as anything but a leveled spell always has; and each
 * level above the spell's own at which dnd5e writes it otherwise.
 */
export type SheetSummonProfile = {
  id: string
  name: string
  count: string | null
  min: number | null
  max: number | null
  higher: SheetSummonLabel[]
}

/** How dnd5e's dialog writes a creature at a spell level above the spell's own. Module 0.54.0. */
export type SheetSummonLabel = {
  level: number
  name: string
  count: string | null
}

/** A creature type or size a summon activity offers, its key and its label. Module 0.54.0. */
export type SheetSummonOption = { key: string; label: string }

/**
 * What a transformation with a choice offers, from module 0.59.0, such as Polymorph or Shapes of
 * the Pack: its profiles, at most twenty, at least one; whether its player chooses the creature of
 * one by Challenge Rating (`choosable`, on the character's own sheet alone); whether, from module
 * 0.61.0 to an app that reads it (`transforms` 2), it transforms into set creatures (`set`), each
 * way one creature, rather than by Challenge Rating; and whether the game transforms its targets
 * as it's cast (`atOnce`, Midi-QOL's), rather than the Gamemaster from its card.
 */
export type SheetTransform = {
  profiles: SheetTransformProfile[]
  choosable?: true
  set?: true
  atOnce?: true
}

/**
 * A way a transformation transforms, from module 0.59.0: its profile's id, which the app sends
 * back; its name as dnd5e's window writes it at the spell's own level, such as "Challenge Rating
 * of 4 or lower" or "Riding Horse"; the spell levels it's offered at, from `min` to `max`, each
 * null for no limit; and each level above the spell's own at which dnd5e writes it otherwise.
 */
export type SheetTransformProfile = {
  id: string
  name: string
  min: number | null
  max: number | null
  higher: SheetTransformLabel[]
}

/** How dnd5e's window writes a transformation's profile at a level above the spell's own. */
type SheetTransformLabel = { level: number; name: string }

/** An enchantment an enchant activity applied: on which item, its effect's id, and which way. */
type SheetEnchantApplied = {
  item: string
  effect: string
  profile: string
}

/**
 * The check an activity asks for, such as Fast Hands' Sleight of Hand, Manacles' Bind or Maze's
 * Investigation: each way it may be made, in the order dnd5e's card offers them, its DC, and
 * whether it's the character's own to make. Module 0.21.0.
 */
export type SheetCheck = {
  /** One to ten, each skill, tool or ability once. */
  checks: SheetCheckOption[]
  /** Its DC, as dnd5e works it out; null for none. */
  dc: number | null
  /**
   * Whether the character makes it, and may roll it from here; false for a spell's, which another
   * creature makes, such as Maze's.
   */
  own: boolean
}

/**
 * One way a check an activity asks for may be made: an ability check, or a skill's or a tool's,
 * each with the ability it's made with, as dnd5e's card's button has it.
 */
export type SheetCheckOption = {
  type: 'check' | 'skill' | 'tool'
  /** dnd5e's id, such as "dex". */
  ability: string
  /** The skill's or tool's key, such as "slt" or "thief"; none for an ability check. */
  key?: string
  /**
   * What dnd5e adds to it, such as 1: the tool's own bonus where it's made with the tool the
   * activity is of, and from module 0.65.0 the activity's own; absent for none.
   */
  bonus?: number
}

/**
 * What using an activity that uses another spends, as dnd5e's forward activity spends it, such as
 * a spell cast once a day without a slot. Module 0.21.0.
 */
export type SheetForward = {
  /**
   * How many uses it spends: 0 for none, as where it has nothing to spend, or the spell's activity
   * it's used through spends no slot; null for what the sheet can't count, such as a formula.
   */
  charges: number | null
  /** Fewer are left than it spends. */
  short: boolean
}

/**
 * One of an item's activities, for an item with more than one, such as Hex's Bonus Hex Damage or an
 * unarmed strike's Grapple/Shove: what it's called, its kind, and what it does, as an action does.
 * Module 0.14.0.
 */
export type SheetActivity = Pick<
  SheetAction,
  | 'activation'
  | 'activationType'
  | 'range'
  | 'target'
  | 'toHit'
  | 'attackId'
  | 'activity'
  | 'attackModes'
  | 'ammunition'
  | 'save'
  | 'damage'
  | 'tableDamage'
  | 'consumesSlot'
  | 'heldAt'
  | 'cast'
  | 'rollFormula'
  | 'attackArea'
  | 'check'
  | 'forward'
  | 'uses'
  | 'elvenAccuracy'
> & {
  /** The activity's id. */
  id: string
  /** Such as "Bonus Hex Damage", or its kind's, such as "Attack". */
  name: string
  /** Such as "attack", "save", "cast" or "summon", which the app can't use. */
  type: string
  /**
   * For a Cast, the id of the copy of its spell the Spells tab lists under the item. Module
   * 0.17.0; absent before, and for a Cast whose spell dnd5e keeps no copy of.
   */
  spellId?: string | null
  /** How long what it does lasts, such as "1 Minute"; none for an instant. Module 0.17.0. */
  duration?: string | null
  /** For a reaction, what it's taken in answer to. Module 0.17.0. */
  trigger?: string | null
  /** Its own description's hash, which dnd5e 6 gives an activity. Module 0.17.0. */
  text?: string | null
}

/** Whom an activity is used at. */
export type SheetUseTargets = {
  /** Its user alone, as Second Wind or Shield. */
  self: boolean
  /** Everyone in an area, as Fireball. */
  area: boolean
  /** The most targets it takes, at its own level; null for no limit. */
  count: number | null
  /**
   * How many more it takes for each level it's cast above its own, as Bless; null for none. For a
   * spell an item casts, above the level it's cast at by default, its `cast.level`, from module
   * 0.20.0. Before, a Cast's own `activity` and `attackArea` always had null, and its copy's was
   * counted from the spell's own level: the same where the Cast is at that level, null above it.
   */
  perLevel: number | null
  /** dnd5e's kind of target, such as "ally", "enemy", "creature" or "willing"; null for none. */
  affects: string | null
  /**
   * Its range is Self, as a potion's or Wild Shape's, though it may take another target. Module
   * 0.22.0; absent before, when the action's `range` says so.
   */
  fromSelf?: boolean
  /**
   * From module 0.56.0, to an app that sends more targets than a count: the game takes no more than
   * `count` here, as Midi-QOL holds it (a count written as a formula, or any while its Requires
   * Targets is "always"); absent otherwise.
   */
  capped?: true
  /**
   * From module 0.62.0, to an app that reads `inFoundry` 3, on a use finished in Foundry: the game
   * makes it only at someone, as Midi-QOL's own transformations, so it isn't made at no one;
   * absent otherwise.
   */
  someone?: true
}

/** A way a weapon attacks, such as "twoHanded", as dnd5e labels it, such as "Two-Handed". */
type SheetAttackMode = { value: string; label: string }

/** Ammunition a weapon fires, by its item's id, with how much is left. */
type SheetAmmunition = { id: string; name: string; quantity: number }

/**
 * What an action rolls, and what it's used through in the Gamemaster's game. Module 0.13.0 sends
 * them for the spells, features and inventory items that roll or are used through anything too.
 */
export type SheetRolls = Pick<
  SheetAction,
  | 'toHit'
  | 'attackId'
  | 'activity'
  | 'attackModes'
  | 'ammunition'
  | 'save'
  | 'damage'
  | 'tableDamage'
  | 'consumesSlot'
  | 'heldAt'
  | 'cast'
  | 'spellId'
  | 'rollFormula'
  | 'attackArea'
  | 'check'
  | 'forward'
  | 'activities'
  | 'elvenAccuracy'
>

/** Actions taken with one kind of activation, such as Bonus Action. */
export type SheetActionSection = {
  id: string
  label: string
  actions: SheetAction[]
}

/** An item made a favorite. */
export type SheetItemFavorite = {
  type: 'item'
  /** The item's, as in inventory, spells, features and actions. */
  id: string
  /** Such as "weapon" or "spell". */
  itemType: string
  name: string
  img: string | null
}

/**
 * One of an item's activities made a favorite, such as a staff's Cast Fireball, with what it does
 * as an action has it, for that activity alone.
 */
export type SheetActivityFavorite = Pick<
  SheetAction,
  | 'activation'
  | 'activationType'
  | 'range'
  | 'target'
  | 'toHit'
  | 'attackId'
  | 'activity'
  | 'attackModes'
  | 'ammunition'
  | 'save'
  | 'damage'
  | 'tableDamage'
  | 'consumesSlot'
  | 'heldAt'
  | 'cast'
  | 'spellId'
  | 'rollFormula'
  | 'attackArea'
  | 'check'
  | 'forward'
  | 'uses'
  | 'elvenAccuracy'
> & {
  type: 'activity'
  /** The activity's. */
  id: string
  /** The item's, as in inventory, spells, features and actions. */
  itemId: string
  itemType: string
  itemName: string
  name: string
  img: string | null
  /** How long what it does lasts, as an activity has it. Module 0.17.0. */
  duration?: SheetActivity['duration']
  /** For a reaction, what it's taken in answer to. Module 0.17.0. */
  trigger?: SheetActivity['trigger']
  /** Its own description's hash, under dnd5e 6. Module 0.17.0. */
  text?: SheetActivity['text']
}

/** An effect made a favorite. */
type SheetEffectFavorite = {
  type: 'effect'
  /** As in effects. */
  id: string
  name: string
  img: string | null
  disabled: boolean
  /** Unavailable for now, as an unequipped item's effect is. */
  suppressed: boolean
}

/** A skill made a favorite. */
type SheetSkillFavorite = {
  type: 'skill'
  /** As in skills, such as "prc". */
  id: string
  name: string
}

/** A tool made a favorite, with what rolling it takes, as a skill has, since it's nowhere else. */
type SheetToolFavorite = {
  type: 'tool'
  /** Such as "thief". */
  id: string
  name: string
  /** The ability it's checked with, such as "dex". */
  ability: string | null
  total: number
  passive: number | null
  /** As a skill's: 0, 0.5, 1 or 2. */
  proficiency: number
  mode: RollMode
}

/**
 * A tool the character has, with what rolling it takes, as a skill has, for a check a description
 * asks for to be made with it. Module 0.18.0.
 */
export type SheetTool = Omit<SheetToolFavorite, 'type'>

/** A pool of spell slots made a favorite, with how many are left and the level they cast at. */
export type SheetSlotsFavorite = {
  type: 'slots'
  /** As in spells, such as "spell3" or "pact". */
  id: string
  name: string
  value: number
  max: number
  level: number | null
}

/** An old-style resource, which dnd5e lists first among the favorites, with its uses. */
export type SheetResourceFavorite = {
  type: 'resource'
  /** Such as "primary". */
  id: string
  name: string
  uses: SheetUses | null
  /**
   * The feature it stands for, by its id in `features` and `actions`, or null for none, as the
   * module finds it. Module 0.23.0; absent before, where the app finds it by name.
   */
  itemId?: string | null
}

/**
 * Something the player made a favorite, as dnd5e's sheet lists it under Favorites, and Tidy 5e in
 * its own; or an old-style resource, which they list there too. Each refers to what the sheet
 * lists elsewhere by the id it lists it by. Module 0.9.0.
 */
export type SheetFavorite =
  | SheetItemFavorite
  | SheetActivityFavorite
  | SheetEffectFavorite
  | SheetSkillFavorite
  | SheetToolFavorite
  | SheetSlotsFavorite
  | SheetResourceFavorite

/**
 * How a world rolls a critical hit's damage, as dnd5e's settings and any module that changes them,
 * such as Midi-QOL, make it, as the game finds it by building one: every die thrown `perDie` times,
 * such as twice, or once under Powerful Critical; the numbers added twice, where its rules double
 * them; under Powerful Critical, the most the dice could roll added too; and whether its rules
 * change the dice further, which only the game can then add up. Module 0.19.0.
 */
export type CriticalRule = {
  /** How many of each die it throws, such as 2, or 1 under Powerful Critical. */
  perDie: number
  /** As dnd5e's "Multiply Numeric Critical Damage": every number added twice. */
  multiplyNumeric: boolean
  /** As dnd5e's "Powerful Critical": the most its dice could roll added to them. */
  powerfulCritical: boolean
  /**
   * Its dice changed beyond being thrown `perDie` times, as Midi-QOL's rules that roll them at
   * their highest, double them or keep the highest of them do: what they come to is the game's to
   * say.
   */
  altered: boolean
  /**
   * How it throws the dice a critical hit adds to a part's first die, such as Savage Attacks' or
   * Brutal Critical's: thrown with it, after its dice are multiplied ("rolled"); not thrown, but
   * the most they could roll added as a number ("maximized"); or left out ("ignored"). Null, or
   * absent before module 0.20.0, where it can't say, and no additions with dice are taken.
   */
  bonusDice?: 'rolled' | 'maximized' | 'ignored' | null
}

/**
 * A die one of the character's effects adds to its d20 rolls, or takes from them, as dnd5e will add
 * it, for its player to type in, from module 0.42.0, under dnd5e: such as Bless's d4. Named by
 * the spell or item it comes from, never by an actor, but where two share a name, a party caster's
 * added; the effect by the sheet's id for it; the die, never a d20; and the rolls it's on, every
 * roll of a kind, such as "save", or one, by its key, such as "skill.ath".
 */
export type SheetEffectDie = {
  /** Such as "Bless", or "Bless (Vex)" beside another Bless. */
  name: string
  /** As the sheet's effects name it, "<id>", or "<itemId>.<id>" for an item's. */
  effect: string
  faces: DieSides
  count: number
  /** 1 where it's added, -1 where it's taken away, as Bane's is. */
  sign: 1 | -1
  /** Such as ["attack", "save", "death", "concentration"], or ["skill.ath"]. */
  on: string[]
  /**
   * From module 0.42.1: a die the game doesn't add, which the player may add once the roll fails,
   * as Bardic Inspiration's; `effect` is what adding it uses up.
   */
  offer?: true
}

export type CharacterSheet = {
  /** Relative to the game's address, or a full URL. */
  img: string | null
  level: number | null
  classes: SheetClass[]
  /**
   * The world's rules: the 2024 rules ("modern") or the 2014 rules ("legacy"). Module 0.16.0;
   * absent before.
   */
  rules?: 'modern' | 'legacy' | null
  /**
   * How the world rolls a critical hit's damage, for a description's: null where its rules add dice
   * of their own, such as Midi-QOL's that explode, or the game can't say. Module 0.19.0, which
   * takes a description's damage changed, and as a critical hit's; absent before, when it takes
   * neither.
   */
  critical?: CriticalRule | null
  species: string | null
  background: string | null
  /**
   * Its maximum is the one dnd5e shows and heals up to, with any temporary change to it, such as
   * Aid's, from module 0.17.0; before, the maximum without it.
   */
  hp?: { value: number; max: number | null; temp: number } | null
  ac: number | null
  proficiency: number | null
  initiative: number | null
  speed: { value: number; units: string | null } | null
  inspiration: boolean
  abilities: SheetAbility[]
  skills: SheetSkill[]
  /** The tools the character has. Module 0.18.0; absent before, when only favorites name them. */
  tools?: SheetTool[]
  conditions: SheetCondition[]
  /**
   * What the character concentrates on, each concentration dnd5e keeps, in its order, for its
   * player to end. Module 0.29.0; absent before.
   */
  concentration?: SheetConcentration
  features: SheetFeatureSection[]
  effects: SheetEffectSection[]
  inventory: SheetInventory
  spellcasting: SheetSpellcasting | null
  spells: SheetSpellSection[]
  traits: SheetTrait[]
  deathSaves: { success: number; failure: number } | null
  details: SheetDetails
  /** For an NPC, what it is as a creature. Module 0.36.0. */
  creature?: SheetCreature
  /**
   * What the character is transformed into now, where the sheet is its form's, under its own id.
   * Module 0.40.0, to an app that says `wildShape`; absent while it's itself, and before.
   */
  form?: SheetForm
  /** A 2024 druid's Wild Shape. Module 0.40.0, to an app that says `wildShape`; absent before. */
  wildShape?: SheetWildShape
  /**
   * The dice its effects add to its d20 rolls, for its player to type in, at most 10. Module
   * 0.42.0, under dnd5e, read only where its hello says `effectDice`; absent where there are
   * none, and before.
   */
  effectDice?: SheetEffectDie[]
  actions: SheetActionSection[]
  /** In the order dnd5e shows them: resources first, then in the player's order. */
  favorites: SheetFavorite[]
}

export type RollSummary = {
  formula: string
  total: number | null
  dice: {
    faces: number | null
    results: { result: number; active: boolean }[]
  }[]
  advantage?: boolean
  disadvantage?: boolean
  critical?: boolean
  fumble?: boolean
  damageType?: string
  /** The roll's class, such as "D20Roll" or "DamageRoll". */
  class?: string
  /** From module 0.28.0: a dnd5e damage roll, of a type or none. */
  damage?: true
  /** From module 0.28.0: its damage type's label, as the game words it. */
  damageLabel?: string
  /** From module 0.28.0: which of Midi-QOL's damage it is: its base, bonus or other damage. */
  section?: 'damage' | 'bonus' | 'other'
  /** From module 0.28.0: what Midi-QOL's bonus damage is called, such as "Sneak Attack". */
  flavor?: string
  /** From module 0.28.0: an attack roll, as dnd5e or Midi-QOL marked it. */
  attack?: true
}

export type Dnd5eMessageData = {
  messageType: string | null
  /**
   * What dnd5e recorded of the roll, such as `{ type: 'skill', skillId: 'ath' }`: kept as sent,
   * never checked, so each field is read as whatever it may be.
   */
  roll: {
    type?: unknown
    skillId?: unknown
    toolId?: unknown
    ability?: unknown
    /**
     * What the last of a creature's death saves came to: 'revive', 'stable' or 'death'. Module
     * 0.65.0.
     */
    outcome?: unknown
  } | null
  item: { name: string | null; type?: string | null } | null
  /** Its uuid, as sent, never checked: what says which of a card's rolls are its own activity's. */
  activity: { name: string | null; type: string | null; uuid?: unknown } | null
  /** Armor class is sent only when the Gamemaster shares Gamemaster-only information. */
  targets: Dnd5eTarget[]
  /**
   * For a roll made from a card in the chat, as an attack, damage, healing or a save is: the id of
   * that card's message.
   */
  originatingMessage?: string | null
  /**
   * For a save rolled from dnd5e's card for a save activity, from module 0.29.0: whose it is, and
   * whether it succeeded, where players see that in Foundry; from module 0.30.0, for a saving
   * throw from anywhere. Absent for any other message.
   */
  save?: Dnd5eSave
  /** The same for an ability, skill or tool check, from module 0.30.0. */
  check?: Dnd5eCheck
}

/**
 * Someone a message was aimed at: their name, their actor's uuid, and their armor class where the
 * Gamemaster shares Gamemaster-only information; and from module 0.29.0, where players see it in
 * Foundry, whether an attack hit them, and on Midi-QOL's card, whether they saved.
 */
export type Dnd5eTarget = {
  name: string
  ac?: number | null
  uuid?: string
  outcome?: 'hit' | 'miss'
  save?: 'success' | 'failure'
}

/**
 * A save rolled from dnd5e's card: its creature, by its actor's uuid, as the card names its
 * targets; whether it succeeded, where players see it; and where only the players of some of the
 * campaign's characters see it, as where only the card's author may, those characters' ids.
 */
export type Dnd5eSave = {
  target: string
  outcome?: 'success' | 'failure'
  readers?: string[]
}

/** A check, from module 0.30.0: its creature, whether it succeeded and who may know, as a save. */
export type Dnd5eCheck = Dnd5eSave

/**
 * The saving throw a roll request card asks the table for: one the Gamemaster posted from a
 * description, or one a player asked for from the app. Module 0.17.0; or the check one does, from
 * module 0.18.0.
 */
export type MessageAsk = MessageSaveAsk | MessageCheckAsk

/** A saving throw, or a concentration check, a roll request card asks the table for. */
type MessageSaveAsk = {
  type: 'save' | 'concentration'
  /** dnd5e's ids, such as ["dex"]; for a concentration check, the one it names, if any. */
  abilities: string[]
  /** Its DC, only where players may see it. */
  dc?: number
  /** What asks for it, such as the player's item. */
  label?: string
}

/** A check a roll request card asks the table for, its buttons' ways to make it. Module 0.18.0. */
type MessageCheckAsk = {
  type: 'check'
  checks: AskedCheck[]
  /** Its DC, only where players may see it. */
  dc?: number
  /** What asks for it, such as the player's item. */
  label?: string
}

/**
 * One way a check the table is asked for may be made, as its card's button has it: an ability
 * check, or a skill's or a tool's, each with the ability it's made with, as dnd5e's keys.
 */
export type AskedCheck = {
  type: 'check' | 'skill' | 'tool'
  ability: string
  /** For a skill check, the skill's key, such as "ath". */
  skill?: string
  /** For a tool check, the tool's key, such as "thief". */
  tool?: string
  /** For a tool check, the tool's name, as the game has it, such as "Thieves' Tools". */
  name?: string
}

export type SerializedMessage = {
  id: string
  type: string
  timestamp: number
  speaker: { alias: string | null; actorId: string | null }
  author: { id: string; name: string } | null
  // The connected character's actor id if one spoke it.
  character: string | null
  title: string | null
  flavor: string
  text: string
  audience: { public: boolean; characters: string[] }
  rolls: RollSummary[]
  dnd5e: Dnd5eMessageData | null
  /**
   * The message's HTML, as Foundry holds it: read, never shown. Kept as sent, never checked, so
   * it's read as whatever it may be.
   */
  content?: unknown
  /**
   * The saving throw it asks the table for, if it's a roll request card; null for any other
   * message. Module 0.17.0; absent before. The check one asks for, from module 0.18.0.
   */
  ask?: MessageAsk | null
  /**
   * The roll it says the campaign's Gamemaster made here as a character, by its id: a claim its
   * author could write, which only marks the message once checked against the rolls handed over.
   * Module 0.23.0.
   */
  gmRoll?: string
  /** The listed companion it is, by key. Module 0.36.0, to an app that reads companions. */
  companion?: string | null
  /** A damage or healing card made on its own (module 0.36.0). */
  alone?: true
}

export type CombatantSummary = {
  id: string
  name: string
  initiative: number | null
  defeated: boolean
  // The connected character's actor id, or null.
  character: string | null
  playerOwned: boolean
  /** As a sheet's: with any temporary change to the maximum, from module 0.17.0. */
  hp?: { value: number; max: number | null; temp: number } | null
  // Present only when the Gamemaster sends Gamemaster-only information.
  hidden?: boolean
  /**
   * How its token is disposed to the party in the game, from module 0.29.0: null for one whose
   * disposition players aren't shown, such as a secret or hidden token, or one with no token.
   */
  disposition?: 'friendly' | 'neutral' | 'hostile' | null
  /** The listed companion it is, by key. Module 0.36.0, to an app that reads companions. */
  companion?: string | null
  /**
   * From module 0.50.0, to an app that reads health, where its Gamemaster shows it: how hurt a
   * creature not of the party is. Null where its actor has no hit points as dnd5e models them.
   */
  health?: Health | null
}

/** How hurt a creature not of the party is, from module 0.50.0, by dnd5e's own Bloodied rule. */
export type Health = (typeof HEALTH_STATES)[number]

export type CombatSnapshot = {
  id: string
  name: string | null
  active: boolean
  started: boolean
  round: number
  combatantId: string | null
  combatants: CombatantSummary[]
}

/**
 * What the module does for a campaign beyond sending its events, from its hello. Module 0.10.0.
 */
export type BridgeFeatures = {
  /**
   * Whether its players may roll in the game from here, which rolls, and if not, why not; and
   * whether they may change their damage there, from module 0.13.0.
   */
  rolls?: {
    enabled: boolean
    kinds: string[]
    reason: string | null
    modifiers?: boolean
    /** Whether its players are asked here for the saves their game asks of them. Module 0.13.0. */
    prompts?: boolean
    /** Whether an area attack is made at the combatants its player picks. Module 0.16.0. */
    areaAttacks?: boolean
    /**
     * Whether a check an activity asks for, the player's own, is made against it, as its card's
     * button makes it, under dnd5e. Module 0.21.0.
     */
    activityChecks?: boolean
    /**
     * Whether more dice and another die change only a die damage adds, never one it takes away,
     * which its previews mark. Module 0.21.0.
     */
    signedDice?: boolean
    /** Whether a use may be made at its user, as `self` on its request asks. Module 0.22.0. */
    selfTargets?: boolean
    /**
     * Whether a roll may say it's the campaign's Gamemaster's, `by: "gm"`, made as the character
     * and marked as theirs. Module 0.23.0.
     */
    gmRolls?: boolean
    /**
     * Whether the result of each of the Gamemaster's rolls lists the chat messages it made, as
     * `messages`, wherever `gmRolls` is true. Module 0.25.0.
     */
    gmRollMessages?: boolean
    /**
     * Whether players may enter their own dice's results: where the campaign lets them, the Manual
     * Dice module is on, and players' rolls are enabled; each character's player may where its
     * own `manualDice` says so too. Module 0.26.0.
     */
    manualDice?: boolean
    /**
     * Whether what Midi-QOL asks of the campaign's characters is asked here too, while they're open
     * in the app: where the game asks players for saves, and Midi-QOL is one the module can wait
     * on. Told to the app only; nothing turns on it yet. Module 0.27.0.
     */
    midiPrompts?: boolean
    /**
     * Whether damage on its own may name the spell slot, attack mode and ammunition it's rolled
     * with, and spend what its use would, `consume`, on a row whose sheet sends its `choices`:
     * wherever `"itemDamage"` is among its kinds. Module 0.41.0.
     */
    aloneChoices?: boolean
    /**
     * Whether the saves the game asks of the characters' companions are asked here too, of an app
     * that says `companions: 2`: wherever `prompts` is. Module 0.41.0.
     */
    companionPrompts?: boolean
    /**
     * Whether a typed d20 roll's effects' dice, `effectDice`, are its player's where they typed
     * them: where `manualDice` is, under dnd5e, its self-test passed. Module 0.42.0.
     */
    effectDice?: boolean
    /**
     * Whether a typed roll that says its rerolls were made at the table, `rerolls: "kept"`, keeps
     * the dice typed, Foundry rerolling none of them: where `manualDice` is, its self-test passed.
     * Module 0.42.0.
     */
    keptRerolls?: boolean
    /**
     * Whether a player typing in their dice is asked for the dice the game rolls later in their
     * roll's run, by an app that says `diceAsks: 1`: where `manualDice` is, under dnd5e, its
     * self-test passed. `"dice"`, the answer, is then among the kinds. Module 0.44.0.
     */
    diceAsks?: boolean
    /**
     * Whether a use or an area attack is made at more targets than its count, for an app that says
     * `moreTargets: 1`. Module 0.56.0.
     */
    moreTargets?: boolean
    /**
     * Whether the Gamemaster's seat lists a summoning's or transformation's creatures by Challenge
     * Rating, and the creature chosen there is taken, as a player's is. Module 0.61.0.
     */
    gmCreatures?: boolean
    /**
     * Whether a use finished in Foundry (`inFoundry`) takes the player's targets, and its user as
     * Self, as any use of its targets does. Module 0.61.0.
     */
    asIsTargets?: boolean
    /**
     * Whether an area use's card in Foundry gets Place area for the Gamemaster, which places the
     * area and says on the card who it catches; nothing more is sent or taken. Module 0.61.0.
     */
    areaCheck?: boolean
    /**
     * Whether an attack or a use of a held spell's later part may say that it counts on the spell
     * being held (`held`), and isn't made where it no longer is and it would cast the spell anew.
     * Module 0.64.0.
     */
    heldUses?: boolean
  } | null
  /**
   * Whether its players may move items and coins from here, apart from the rolls: on, with
   * `"transfer"` among its kinds, or off, and why, `"off"` or `"system"`. Module 0.31.0.
   */
  transfers?: {
    enabled: boolean
    kinds: string[]
    reason: string | null
    /**
     * From module 0.32.0: whether a party's Owner may send its items and coins elsewhere, and share
     * its coin among its characters.
     */
    partySends?: boolean
    distribute?: boolean
    /**
     * From module 0.49.0: whether a character's coins may be handed out, a set amount to each of
     * the characters picked, wherever moves are on; and whether a giver short of a coin pays with
     * its other coins, the campaign's Pay with other coins when a character is short of one.
     */
    handOut?: boolean
    change?: boolean
    /** From module 0.51.0: whether a hand-out may give to the campaign's parties too. */
    handOutParties?: boolean
  } | null
  /**
   * Whether the module removes characters' items for the app, `"remove"` among its kinds; or not,
   * and why, `"system"`. Module 0.33.0.
   */
  removals?: { enabled: boolean; kinds: string[]; reason: string | null } | null
  /**
   * Whether the module keeps journal notes for the app, under any system, `"personal"` and
   * `"party"` among its kinds; and which of the campaign's characters and parties have a journal of
   * them in Foundry for this campaign. Module 0.34.0.
   */
  notes?: {
    enabled: boolean
    kinds: string[]
    reason: string | null
    journals: { kind: NoteBookKind; actorId: string }[]
    /**
     * Module 0.35.0: it takes orders of a group's notes, and says who changed a journal in
     * Foundry.
     */
    orders?: boolean
    changes?: boolean
    /**
     * Module 0.44.0, under dnd5e where Tidy 5e Sheets is installed or a character holds its
     * journal's entries: whether Tidy is active, its version (null where it isn't installed), and
     * the campaign's characters holding at least one entry, whose `journal.tidy` follows.
     */
    tidy?: { active: boolean; version: string | null; actors: string[] }
  } | null
  /**
   * The kinds a companion's rolls may be, as the campaign takes them now, and how its companions
   * enter initiative, as its Gamemaster sets it. Module 0.36.0; absent before. From module 0.51.0,
   * `away`: it lists companions on every scene, each saying whether it's away, to this app. From
   * module 0.54.0, `constant`: it lists the Gamemaster's constant companions too, with a token or
   * without, to this app.
   */
  companions?: {
    kinds: string[]
    initiative: 'own' | 'after'
    away?: boolean
    constant?: boolean
  }
  /**
   * Whether the module adds and removes characters' favorites for the app, `"favorite"` among its
   * kinds, under dnd5e with no switch; or not, and why, `"system"`. Module 0.37.0.
   */
  favorites?: {
    enabled: boolean
    kinds: string[]
    reason: string | null
    /** Module 0.47.0: it puts the favorites in the order the app sends. */
    orders?: boolean
  } | null
  /**
   * Whether the campaign takes dishes from the Magical Recipe Book, `"dish"` among its kinds, by
   * its own switch under dnd5e, and which cookbook body versions it reads; or not, and why
   * (`"off"`, `"system"`). Module 0.38.0.
   */
  dishes?: {
    enabled: boolean
    kinds: string[]
    reason: string | null
    versions: number[]
  } | null
  /**
   * Whether the campaign lets its players turn off, turn on and delete their own characters'
   * effects from here, `"effect"` among its kinds, by its own switch under dnd5e; or not, and why
   * (`"off"`, `"system"`). Module 0.39.0.
   */
  effects?: {
    enabled: boolean
    kinds: string[]
    reason: string | null
  } | null
  /**
   * Whether the campaign lets its players use Wild Shape from here, `"wildShape"` among its kinds,
   * by its own switch under dnd5e; or not, and why (`"off"`, `"system"`). Module 0.40.0.
   */
  wildShape?: {
    enabled: boolean
    kinds: string[]
    reason: string | null
  } | null
  /**
   * Whether the campaign lets its players set hit points and temporary hit points from here, of
   * their characters, their Wild Shape forms and their companions, `"hitPoints"` among its kinds,
   * by its own switch under dnd5e, on by default, apart from the rolls; or not, and why (`"off"`,
   * `"system"`). Module 0.44.0.
   */
  hitPoints?: {
    enabled: boolean
    kinds: string[]
    reason: string | null
  } | null
  /**
   * Whether the campaign lets its players add coins to their characters and take them away from
   * here, `"coins"` among its kinds, by its own switch under dnd5e, on by default, apart from the
   * rolls and the moves; or not, and why (`"off"`, `"system"`); and whether a character short of a
   * coin pays with its other coins (`change`). Module 0.49.0.
   */
  coins?: {
    enabled: boolean
    kinds: string[]
    reason: string | null
    change?: boolean
  } | null
  /**
   * Whether the campaign's players see how hurt other creatures in a fight are, by its own switch
   * under dnd5e, off by default; or not, and why (`"off"`, `"system"`); and whether their hit
   * points show too (`hitPoints`). It isn't a command: nothing is fetched for it. Module 0.50.0.
   */
  health?: {
    enabled: boolean
    reason: string | null
    hitPoints?: boolean
  } | null
}

/** The campaign's characters' companions, whole, whenever they change (module 0.36.0). */
type CompanionsListed = { companions: CompanionEntry[] }

/** One of the campaign's characters' companions' sheets (module 0.36.0). */
export type CompanionUpdated = {
  companion: CompanionEntry
  sheet: CharacterSheet | null
}

/**
 * A character's or a party's journal of notes as Foundry holds it, whole, for one campaign: none
 * where it has no journal, or why it isn't sent. Module 0.34.0.
 */
export type JournalUpdated = {
  kind: NoteBookKind
  /** The character's actor, or the party's Group actor. */
  actorId: string
  journal: {
    id: string
    name: string
    notes: JournalPage[]
    /**
     * Who last deleted or reordered a page in Foundry, and when, module 0.35.0, to an app that
     * answers `notes: 2`.
     */
    changed?: { what: 'delete' | 'order'; by: string; at: number }
  } | null
  withheld?:
    { reason: 'private' } | { reason: 'tooLarge'; bytes: number; limit: number }
}

/**
 * A character's Tidy 5e Sheets journal, whole, as Foundry holds it (module 0.44.0), shown here
 * read only: none where `entries` is `[]`; held back, its entries kept as they were, `withheld`.
 */
export type JournalTidy = {
  actorId: string
  /** In the order Tidy shows them: its current sheet's entries, then its Classic sheet's boxes. */
  entries: TidyPage[]
  withheld?: { reason: 'tooLarge'; bytes: number; limit: number }
}

/** One of a character's Tidy 5e Sheets journal entries, known by where it's kept and its key. */
export type TidyPage = {
  /** An entry of Tidy's current sheet's Journal tab, or one of its Classic sheet's five boxes. */
  from: TidySource
  /** Tidy's key: a journal entry's, or notes1 to notes4 or notes for a Classic box. */
  id: string
  /** As Tidy keeps it: "" where it has none. */
  title: string
  /** HTML, as written in Tidy: not enriched. */
  html: string
  cut?: true
  /** Its secret sections were left out, as no player owns the character in Foundry. */
  secret?: true
  /** Its place within its `from`, from 1. */
  sort: number
  /** Its revision, of Tidy's own title and text, 14 hexadecimal digits. */
  rev: string
}

/** One of a journal's notes as Foundry holds it: a chapter or an entry, by its page's id. */
export type JournalPage = {
  id: string
  role: NoteRole
  /** An entry's chapter, by its page's id; null for none, and for a chapter. */
  chapter: string | null
  title: string
  /** 2 for Markdown; 1 for HTML, from Foundry's own editor or for a party's secret. */
  format: 1 | 2
  markdown?: string
  html?: string
  /** The title or the text was cut short. */
  cut?: true
  /** A party's page sent as HTML for a secret its Markdown holds. */
  secret?: true
  /** When it was written, and last changed, in milliseconds. */
  createdAt: number
  modifiedAt: number
  modifiedBy: string
  modifiedIn: 'app' | 'foundry'
  /** Who wrote it from the app; none for one written in Foundry. */
  author: { actorId: string | null; gm: boolean; name: string } | null
  /** Its revision, 14 hexadecimal digits. */
  rev: string
}

/**
 * A saving throw the game asks of one of a campaign's characters, which its player rolls here,
 * such as a concentration check after damage. Module 0.13.0. From module 0.27.0, also what
 * Midi-QOL asks of a character while it's open in the app, which says where it comes from: a save,
 * or an ability or skill check, which Midi-QOL rolls itself once its time is up.
 */
export type GamePrompt = {
  /** Its chat card's id and its character's, joined by "-"; or for Midi-QOL's, a key's. */
  id: string
  actorId: string
  /** The chat card that asks; for Midi-QOL's, its workflow's card, where it has one. */
  messageId: string
  /** What it asks for: an ability or skill check only where Midi-QOL asks. */
  type: 'save' | 'concentration' | 'check' | 'skill'
  /**
   * The abilities it may be rolled with, such as ["dex"]; one for a concentration check; none for
   * a skill check.
   */
  abilities: string[]
  /** For a skill check, the skills it may be rolled with, such as ["ath", "acr"]. */
  skills?: string[]
  /** Its DC, where the player may see it. */
  dc: number | null
  /** What asks: a spell or feature, or what the character is concentrating on. */
  label: string | null
  openedAt: string
  /** When it stops waiting for its player. */
  expiresAt: string
  /** Where Midi-QOL asks it from; unset for what a chat card asks. */
  source?: PromptSource
  /**
   * How Midi-QOL has each choice rolled, by its key: with advantage or disadvantage, or else
   * normally. The player has no say.
   */
  advantage?: Partial<Record<string, 'adv' | 'dis'>>
  /** Whether Foundry asks the player too, where Midi-QOL leaves the question to it at the end. */
  askedInFoundry?: boolean
}

/** Where Midi-QOL asks what it asks of a character from. Module 0.27.0. */
export type PromptSource = (typeof PROMPT_SOURCES)[number]

/** What a dice ask's roll is, such as damage or a use's cost. Module 0.44.0. */
export type DiceAskPurpose = (typeof DICE_ASK_PURPOSES)[number]

/** One of a dice ask's rolls' dice terms: its die, and how many. Module 0.44.0. */
type DiceAskTerm = {
  faces: (typeof DICE_ASK_FACES)[number]
  /** 1 to 40. */
  number: number
}

/** One of the rolls a dice ask lists, in the order thrown. Module 0.44.0. */
export type DiceAskRoll = {
  /** As Foundry writes it, such as "2d6". */
  formula: string
  /** A damage or healing roll's dnd5e type key, such as "cold", where it has one. */
  type?: string
  flavor?: string
  /** Its own dice terms, in order: a die not listed is Foundry's. */
  terms: DiceAskTerm[]
}

/**
 * The dice of a later roll in a typed roll's run, which the game asks of its player before it
 * throws them, as Foundry's Manual Dice would at the table: Ice Knife's 2d6 cold after its 1d10,
 * say. Module 0.44.0. Unanswered within its wait, Foundry's computer dice roll it.
 */
export type GameDiceAsk = {
  id: string
  /** The character asked, its form's rolls among them, or a companion's key. */
  actorId: string
  /** For a companion's, its character, as the typed roll named it. */
  of?: string
  /** The typed roll whose run makes it, by its id here; for `again`, the roll whose die it is. */
  command: string
  /** What rolls, such as "Ice Knife: Shard Explosion". */
  label: string
  purpose: DiceAskPurpose
  /** For `again` only, why the die is thrown again. */
  again?: (typeof DICE_ASK_AGAIN)[number]
  /** A critical hit's damage, its dice already counted as dnd5e throws them. */
  critical: boolean
  rolls: DiceAskRoll[]
  /** When it was asked, and when its wait ends, by the game's clock. */
  askedAt: string
  expiresAt: string
}

/** What became of a command the module fetched, such as a player's roll. Module 0.10.0. */
export type CommandResult = {
  id: string
  status: 'done' | 'failed'
  /** Why it failed, such as "off" or "not-dying". */
  reason: string | null
  error: string | null
  /** The chat message the roll made. */
  messageId: string | null
  /** Whether the roll's player may see it; false for one the game made blind. */
  visible: boolean
  /**
   * The roll as the game made it, when its player may see it; for hit dice, every roll of every
   * card they made, in order.
   */
  rolls: RollSummary[]
  /** For an attack, what came of it, when its player may see it. Module 0.11.0. */
  attack?: AttackOutcome | null
  /** For a use, the kind of activity used. Module 0.12.0. */
  use?: UseOutcome | null
  /**
   * For an attack or a use, the dice its damage or healing will throw; null when none follows.
   * Module 0.11.0.
   */
  damage?: DamagePreview | null
  /**
   * For a save the game asked for, whether it succeeded, where its player may know. Module
   * 0.13.0.
   */
  outcome?: SaveOutcome | null
  /**
   * For a hit die or hit dice, the hit points they gave back, no more than were missing. Module
   * 0.16.0; for hit dice, 0.20.0.
   */
  healed?: number | null
  /**
   * For hit dice, how many were asked for, and how many the game made, a card each, once they
   * passed its checks: all of them, or those made before it stopped. Module 0.20.0.
   */
  spent?: { count: number; made: number } | null
  /**
   * For a use of an enchant activity, or an enchantment ended, the enchantment it applied and the
   * one it ended, if any; null where it applied and ended none. Module 0.21.0.
   */
  enchantment?: EnchantmentOutcome | null
  /**
   * For the Gamemaster's roll as a character, the chat messages it made, by their Foundry ids, in
   * the order made, as many as 20: those the module marks as theirs. Module 0.25.0; never on a
   * player's roll.
   */
  messages?: string[]
  /**
   * For a move of items and coins, what moved, by ids and counts alone: everything, when it was
   * made, or the parts made before it failed. Module 0.31.0.
   */
  transfer?: TransferMoved
  /**
   * For an item removed from the character, it and how many of its stack, by id and count alone:
   * when it was made, or where it failed after the item itself changed. Module 0.33.0.
   */
  removed?: RemovedItem
  /**
   * For a favorite added or removed, on "done": whether it's one of the character's favorites now.
   * Module 0.37.0.
   */
  favorited?: boolean
  /** For a dish, from module 0.38.0: its card in Foundry, and whether it's decided. */
  dish?: { card: string | null; state: 'waiting' | 'applied' | 'dismissed' }
  /**
   * For one of the character's own effects turned off, on or deleted, on "done": the effect, as
   * the sheet names it, whether it's off now, null once deleted, and whether it was deleted, one
   * already gone among them. Module 0.39.0.
   */
  effect?: EffectChange | null
  /**
   * For Wild Shape, on "done": the form taken, with its temporary hit points and hours; the form
   * left, or null where the character wasn't shaped; the form learned, and the one it replaced; or
   * the Beasts to learn. Module 0.40.0.
   */
  wildShape?: WildShapeOutcome
  /**
   * For the creatures a summoning by Challenge Rating may summon, on "done": those listed. Module
   * 0.58.0.
   */
  summonCreatures?: SummonCreatures
  /**
   * For damage on its own that asked to spend what its use would, on "done": what was spent, and
   * whether concentration began. Module 0.41.0.
   */
  alone?: AloneOutcome
  /**
   * For hit points set, on "done": the actor's after it, as its sheet says them, the character's,
   * its form's while shaped, or the companion's. Module 0.44.0.
   */
  hitPoints?: HitPointsNow
  /**
   * For coins added or taken away, on "done": which, the coins asked for, and which of the
   * character's other coins went beyond them, null where none did, as for every add. Module 0.49.0.
   */
  coins?: CoinsChanged
  /**
   * For a note command, the note and its page's revision now: none for a delete, which says so,
   * or where the page is hidden from the app. Module 0.34.0.
   */
  note?: { id: string; rev: string | null; deleted?: true }
  /**
   * For an order of a group's notes, the group's order in Foundry after it, or on a refusal its
   * order then, by the notes' ids alone. Module 0.35.0.
   */
  order?: { chapter: string | null; ids: string[] }
}

/**
 * Hit points as a sheet has them, and as module 0.44.0's `hitPoints` result says them once set:
 * what's left, the temporary ones, and the maximum dnd5e heals up to, with any temporary change to
 * it, null where it has none.
 */
export type HitPointsNow = { value: number; temp: number; max: number | null }

/** What became of one of the character's own effects, from module 0.39.0. */
export type EffectChange = {
  id: string
  disabled: boolean | null
  deleted: boolean
}

/** What a Wild Shape command made in the game, by its op, from module 0.40.0. */
export type WildShapeOutcome =
  | {
      op: 'transform'
      form: { id: string; name: string; uuid: string }
      temp: number
      hours: number
    }
  | { op: 'revert'; form: { name: string } | null }
  | {
      op: 'learn'
      form: { id: string; name: string; uuid: string }
      replaced: { id: string; name: string } | null
    }
  | {
      op: 'forms'
      forms: BeastEntry[]
      /** Whether there are more than the list holds. */
      more: boolean
      limits: { count: number; cr: number; fly: boolean }
    }

/**
 * What an enchant activity did to the character's items: the enchantment it applied, such as
 * Magic Weapon, +1 on a longsword, and the one it ended, such as the one it replaced, or a Flame
 * Tongue's put out; either null for none.
 */
export type EnchantmentOutcome = {
  enchanted: {
    item: string
    /** The item's own name, not as the enchantment renames it. */
    itemName: string
    effect: string
    profile: string
    name: string
  } | null
  ended: {
    item: string
    itemName: string
    effect: string
    name: string
  } | null
}

/** Whether a saving throw succeeded against its DC. */
export type SaveOutcome = 'success' | 'failure'

/** A spell or feature used in the game: the kind of activity it was. */
export type UseOutcome = { type: string }

/**
 * What came of an attack made in the game: a critical hit or a fumble, and whether it hit its
 * target, where the game shows players that; never the target's armor class.
 */
export type AttackOutcome = {
  critical: boolean
  fumble: boolean
  outcome: 'hit' | 'miss' | null
  /**
   * For an area attack, whether it hit each combatant picked, where the game shows players that.
   * Module 0.16.0.
   */
  targets?: AttackTargetOutcome[]
}

/** Whether an area attack hit one of the combatants it was made at. */
type AttackTargetOutcome = {
  combatId: string
  combatantId: string
  outcome: 'hit' | 'miss' | null
}

/**
 * The dice an attack's or a use's damage or healing will throw in the game, as the game will make
 * up its rolls, with a critical hit's dice: for the player to roll them. None when the game can't
 * say beforehand, as for a d3, and then rolls them all itself.
 */
export type DamagePreview = {
  critical: boolean
  plannable: boolean
  /** Healing, rather than damage. Module 0.12.0. */
  healing?: boolean
  rolls: DamagePreviewRoll[]
}

/** One of damage's rolls, as the game will roll it. */
export type DamagePreviewRoll = {
  /** As the game will roll it, such as "2d8 + 3". */
  formula: string
  /** Such as "Slashing"; null for none. */
  type: string | null
  /**
   * The kinds of damage its roller chooses among, as Chromatic Orb's, by key and label; null or
   * absent for none. Module 0.12.0.
   */
  types?: DamageTypeChoice[] | null
  /**
   * Each kind of die it throws, in order. From module 0.20.0, those of the critical damage a
   * critical hit adds, such as a weapon's, are marked `added`: they are never its first die. From
   * module 0.21.0, those the damage takes away, as Reduce's −1d4, are marked `subtracted`: never
   * its first die. Either mark may be on a die with the other.
   */
  dice: { faces: number; number: number; added?: true; subtracted?: true }[]
  /**
   * How many dice it throws for each die of its own: 1, or on a critical hit as many as the
   * world's rules make of each, such as 2. Module 0.13.0; absent before, as 1.
   */
  perDie?: number
}

/** A kind of damage to choose, such as { key: "fire", label: "Fire" }. */
type DamageTypeChoice = { key: string; label: string }

/**
 * Who decided what became of a dish from the Magical Recipe Book, in Foundry, and when, in real
 * and world time.
 */
type DishDecider = {
  by: { userId: string; name: string } | null
  at: { time: string; worldTime: number } | null
}

/** One character the Gamemaster served a dish to, as the module tells of it. */
type DishEater = {
  actorId: string
  name: string
  /** The dish's effect on it; null for a standard dish, which has none. */
  effectId: string | null
  /** The earlier dish whose effect this one replaced, or null. */
  replaced: { id: string; recipe: string } | null
  /** One-off changes: hit points healed, and levels of exhaustion added. */
  healed: number
  exhaustion: number
  /** Each change not applied, and why. */
  skipped: { type: string; reason: string }[]
}

/**
 * A dish from the Magical Recipe Book served in Foundry, from module 0.38.0: `dish` is this app's
 * row id, from the command's id; `id` the cookbook's; `card` the card's chat message id. It names
 * every character served so far, so it overwrites what came before.
 */
export type DishApplied = DishDecider & {
  dish: string
  id: string
  card: string | null
  outcome: string
  characters: DishEater[]
  /** Every change that carried a formula, with the value applied to everyone. */
  rolled: { type: string; value: number; formula?: string }[]
}

/**
 * A dish from the Magical Recipe Book set aside in Foundry, or its card deleted undecided, from
 * module 0.38.0.
 */
export type DishDismissed = DishDecider & {
  dish: string
  id: string
  card: string | null
  reason: 'dismissed' | 'deleted'
}

/** An event this app acts on, with its payload checked. */
export type GameEvent =
  | {
      type: 'bridge.hello'
      data: {
        characters: ConnectedCharacter[]
        /** The campaign's Group actors, without their sheets, which follow it. Module 0.30.0. */
        groups?: GroupEntry[]
        /**
         * The campaign's characters' companions, without their sheets, which follow it. Module
         * 0.36.0.
         */
        companions?: CompanionEntry[]
        /**
         * From module 0.51.0: the companions on every scene, each saying whether it's away, as an
         * app that says `companions: 3` is listed them. None from an older module.
         */
        companionsEverywhere?: CompanionEntry[]
        /**
         * From module 0.54.0: the companions as an app that says `companions: 4` is listed them,
         * the Gamemaster's constant companions among them. None from an older module.
         */
        companionsConstant?: CompanionEntry[]
        combats: CombatSnapshot[]
        features?: BridgeFeatures | null
        /** The saves the game is asking its players for. Module 0.13.0. */
        prompts?: GamePrompt[]
        /** The dice asks open for the campaign, in the order asked. Module 0.44.0. */
        diceAsks?: GameDiceAsk[]
        /**
         * Its characters carry no sheets, which follow it, each in a post of its own. Module
         * 0.22.0.
         */
        sheetsApart?: boolean
        /** Sending Stone's id and version in Foundry. */
        module?: { id: string; version: string | null }
        foundry?: { version: string; generation?: number | null }
        system?: { id: string; title: string; version: string }
        /** The Foundry settings that decide what it sends, for the Gamemaster. Module 0.30.0. */
        settings?: FoundrySettings
      }
    }
  | { type: 'character.updated'; data: { character: ConnectedCharacter } }
  | { type: 'character.texts'; data: { texts: Record<string, string> } }
  | {
      type: 'chat.message.created' | 'chat.message.updated'
      data: { message: SerializedMessage }
    }
  | { type: 'chat.message.deleted'; data: { id: string } }
  | { type: 'chat.cleared'; data: Record<string, never> }
  | {
      type:
        | 'combat.created'
        | 'combat.started'
        | 'combat.turn'
        | 'combat.updated'
        | 'combat.ended'
      data: { combat: CombatSnapshot }
    }
  | {
      type: 'combat.combatant.added' | 'combat.combatant.updated'
      data: { combatId: string; combatant: CombatantSummary }
    }
  | {
      type: 'combat.combatant.removed'
      data: { combatId: string; combatantId: string }
    }
  | { type: 'command.result'; data: CommandResult }
  | { type: 'dish.applied'; data: DishApplied }
  | { type: 'dish.dismissed'; data: DishDismissed }
  | { type: 'roll.prompt.opened'; data: { prompt: GamePrompt } }
  | { type: 'roll.prompt.closed'; data: { id: string; reason: string } }
  | { type: 'roll.dice.asked'; data: { ask: GameDiceAsk } }
  | { type: 'roll.dice.closed'; data: { id: string; reason: string } }
  | {
      type: 'group.updated'
      data: {
        group: GroupEntry & {
          sheet: GroupSheet | null
          sheetWithheld?: SheetWithheld
        }
      }
    }
  | { type: 'group.removed'; data: { id: string } }
  | { type: 'bridge.settings'; data: { settings?: FoundrySettings } }
  | { type: 'journal.updated'; data: JournalUpdated }
  | { type: 'journal.tidy'; data: JournalTidy }
  | { type: 'companions.listed'; data: CompanionsListed }
  | { type: 'companion.updated'; data: CompanionUpdated }

export type RefusalReason = (typeof REFUSAL)[keyof typeof REFUSAL]

export type EffectOp = (typeof EFFECT_OPS)[number]

export type PrepareOp = (typeof PREPARE_OPS)[number]

export type WildShapeOp = (typeof WILD_SHAPE_OPS)[number]

export type KnownFormWhy = (typeof KNOWN_FORM_WHYS)[number]

export type SpellSlotOp = (typeof SPELL_SLOT_OPS)[number]

/** How each spell an item casts is cast, by the id of the copy of it the Spells tab lists. */
export type CastIndex = ReadonlyMap<string, SheetCast>

/**
 * A favorite, with what it refers to on the rest of the sheet, so that it can be shown as the
 * sheet shows that elsewhere. An item is shown as an action if it's one, rolled as the Actions tab
 * rolls it; otherwise as a spell, as something carried, as a feature or as a class. An activity is
 * shown as an action, for that activity alone. A skill or a tool rolls as the Character tab rolls a
 * skill. An old-style resource that stands for a feature is shown as that feature, as an action if
 * it's one, with the resource's uses; one that stands for none is a counter of its own.
 */
export type FavoriteView =
  | {
      kind: 'action'
      action: SheetAction
      /** What to say of it first, such as the item an activity is one of. */
      note?: string
      /** The resource it stands for, whose uses it shows in place of its own. */
      resource?: SheetResourceFavorite
    }
  | { kind: 'spell'; spell: SheetSpell }
  | { kind: 'item'; item: SheetItem | SheetContainer }
  | {
      kind: 'feature'
      feature: SheetFeature
      /** The resource it stands for, whose uses it shows in place of its own. */
      resource?: SheetResourceFavorite
    }
  | { kind: 'class'; entry: SheetClass }
  | { kind: 'effect'; effect: SheetEffect; suppressed: boolean }
  | {
      kind: 'check'
      check: SheetSkill
      /** A skill's or a tool's, for the Gamemaster's game to roll it too. */
      source: { kind: 'skill' | 'tool'; key: string }
    }
  | { kind: 'slots'; slots: SheetSlotsFavorite }
  | { kind: 'resource'; resource: SheetResourceFavorite }
  /** An item the sheet lists nowhere else, such as a background. */
  | { kind: 'other'; item: SheetItemFavorite }

/**
 * A favorite as it's shown, by a key unique among them, with what it is as the app adds and removes
 * it, from module 0.37.0: none for a resource, nor for the feature a resource stands for, whose
 * place among the favorites is the resource's, which the app never changes; nor for a skill, a tool
 * or spell slots, which are made favorites in Foundry.
 */
export type FavoriteEntry = FavoriteView & {
  key: string
  /** What it is as the app adds and removes it; src/types/roll.ts's FavoriteTarget reads it. */
  target:
    | { type: 'item' | 'effect' | 'skill' | 'tool' | 'slots'; id: string }
    | { type: 'activity'; id: string; item: string }
    | null
}

/** The sheet's lists, by id, to find what a favorite refers to. */
export type FavoriteIndex = {
  actions: Map<string, SheetAction>
  spells: Map<string, SheetSpell>
  items: Map<string, SheetItem | SheetContainer>
  features: Map<string, SheetFeature>
  /** The features, in the order the sheet lists them. */
  listed: SheetFeature[]
  classes: Map<string, SheetClass>
  effects: Map<string, SheetEffect>
  skills: Map<string, SheetSkill>
}

/**
 * Actions of one kind within a section of the Actions tab, as Tidy 5e groups a sheet by where
 * things come from: weapons, equipment and the like, spells cast one way, such as those of a spell
 * level or pact magic, spells cast from an item, or features.
 */
export type ActionGroup = {
  /**
   * Such as "weapons", "consumables" or "features"; a spellbook section's id after "spells-"; or
   * the id of the item spells are cast from, after "from-".
   */
  id: string
  label: string
  /** The slots its spells are cast with, for a spell level or pact magic that has any. */
  slots: { value: number; max: number } | null
  actions: SheetAction[]
}

/** Slots a spell can be cast with: one spell level's, or pact magic's. */
export type SlotPool = {
  /** The spellbook section's id, such as "spell3" or "pact". */
  id: string
  /** As dnd5e labels it, such as "3rd Level" or "Pact Magic — 3rd Level". */
  label: string
  /** The level a spell is cast at with one; unknown for pact magic from an older module. */
  level: number | null
  value: number
  max: number
}

/** What a campaign character's player has on a group in Foundry: less is no access. */
type GroupAccess = 'observer' | 'owner'

/** A group as the campaign's roster keeps it: who may see it, never its sheet. */
export type GroupEntry = {
  id: string
  uuid: string
  name: string
  img: string | null
  type: 'group'
  /** dnd5e's primary party. */
  primary: boolean
  /** By campaign character's actor id: only those whose player has Observer or Owner on it. */
  access: Record<string, GroupAccess>
  /** Why its sheet is null, where the module held it back: for its size, or as none may see it. */
  sheetWithheld?: Pick<SheetWithheld, 'reason'> &
    Partial<Pick<SheetWithheld, 'bytes' | 'limit'>>
}

/** One of a group's members: its name and portrait, and nothing else of it, for anyone. */
export type GroupMember = {
  id: string
  name: string
  img: string | null
  type: 'character' | 'npc' | 'vehicle'
  /** One of this campaign's characters. */
  character: boolean
}

/** A group's sheet, as the module last sent it. */
export type GroupSheet = {
  members: GroupMember[]
  /** Hashes of its descriptions, sent apart, as a character's are. */
  description: { full: string | null; summary: string | null }
  /** As a character's, with nothing to roll or use, and no load or attunement. */
  inventory: SheetInventory
}

/**
 * What a move moved, as the game reports it, from module 0.31.0: each of the command's own items
 * that moved, and the item it made at the other end or the stack it joined there, and the coins.
 * Never a name, nor what a container held.
 */
export type TransferMoved = {
  from: string
  /** null for a distribution. */
  to: string | null
  items: {
    id: string
    quantity: number
    created: string | null
    stacked: string | null
  }[]
  currency: Record<string, number> | null
  /** A distribution's characters that were given their share, in order. */
  among?: string[]
  /**
   * A hand-out's characters that were given its coins, in order, from module 0.49.0: `currency`
   * is then what each was given, never the total.
   */
  each?: string[]
  /**
   * A hand-out's: which of the giver's other coins went beyond those handed out, by coin; null
   * where none did, and where it failed part way.
   */
  used?: Record<string, number> | null
}

/** What may be done to a character's coins from the app, from module 0.49.0. */
export type CoinOp = (typeof COIN_OPS)[number]

/**
 * What coins added or taken away changed, as the game says it, from module 0.49.0: which, the coins
 * asked for, by coin, and which of the character's other coins went beyond them, as where a larger
 * coin was broken, null where none did. Its counts may be far above those asked for.
 */
export type CoinsChanged = {
  op: CoinOp
  currency: Record<string, number>
  used: Record<string, number> | null
}

/** What a removal removed, as the game says it: by id and count alone. Module 0.33.0. */
export type RemovedItem = { item: string; quantity: number }

export type LinkClass = (typeof LINK_CLASSES)[number]

/** A saving throw a description asks for, such as "DC 15 Dexterity saving throw". */
export type SaveLink = {
  kind: 'save'
  n: number
  /**
   * Ability ids, more than one for a choice, such as Strength or Dexterity; at least one, which
   * for a concentration check that names none is Constitution.
   */
  abilities: string[]
  /** Where the description says one. */
  dc?: number
  /** A concentration check, which is a Constitution saving throw. */
  concentration: boolean
}

/**
 * One way a check a description asks for may be made, as dnd5e's roll request card offers it: an
 * ability check, or a skill's or a tool's, each with the ability it's made with. That is the one
 * the description names, or else dnd5e's for the skill or tool, never the character's own.
 */
export type CheckOption = {
  type: 'check' | 'skill' | 'tool'
  /** dnd5e's id, such as "str". */
  ability: string
  /** The skill's or tool's key, such as "ath" or "thief"; none for an ability check. */
  key?: string
}

/**
 * A check a description asks for, such as "DC 15 Strength (Athletics) check". Module 0.18.0; never
 * a passive one, which is only text.
 */
export type CheckLink = {
  kind: 'check'
  n: number
  /**
   * At least one, each skill, tool or ability once; more for a choice, such as Strength
   * (Athletics) or Dexterity (Acrobatics).
   */
  checks: CheckOption[]
  /** Where the description says one. */
  dc?: number
  /** For a skill check made using a tool, as the 2024 rules have it: the tool's key. */
  usingTool?: string
}

/** Damage or healing a description deals, in one part or more, such as 1d6 fire plus 1d6 cold. */
export type DamageLink = {
  kind: 'damage'
  n: number
  parts: {
    formula: string
    /** dnd5e damage type ids, more than one for a choice; none where it doesn't say. */
    types: string[]
  }[]
  healing: boolean
  /**
   * Damage never rolled as a critical hit's, as dnd5e's own link offers none, such as a saving
   * throw's, or the game can't plan its dice, as a weapon's extra dice before module 0.20.0. Module
   * 0.19.0.
   */
  critical?: false
  /**
   * What a critical hit adds to each part, in order, as the game reads its activity: the extra dice
   * its first die throws, such as Savage Attacks' or Brutal Critical's, and its critical damage,
   * such as a weapon's 1d6, or "" for none. Only where both are sent for every part, and each
   * critical damage reads; then it may be rolled as a critical hit's, though the module marks it
   * never one for apps before. Module 0.20.0.
   */
  criticalAdds?: { dice: number[]; damage: string[] }
}

/** A roll of a description's own, such as [[/r 1d4]]. */
export type RollLink = { kind: 'roll'; n: number; formula: string }

/** A condition a description names, such as Prone, by dnd5e's id. */
export type ConditionLink = { kind: 'condition'; condition: string }

export type DescriptionLink =
  SaveLink | CheckLink | DamageLink | RollLink | ConditionLink

/**
 * A link the game acts on, as found in a description: what it is, and whether it's in one of its
 * secrets, which only the Gamemaster and the character's owners read, so is never asked of the
 * table.
 */
export type FoundLink = {
  link: SaveLink | CheckLink | DamageLink | RollLink
  secret: boolean
}
