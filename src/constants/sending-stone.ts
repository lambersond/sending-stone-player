/**
 * The Sending Stone protocol, as described in the fvtt-sending-stone module's PROTOCOL.md.
 */
import { DIE_SIZES } from '@/constants/dice'

/** The protocol version this listener understands. Version 2 sends each event to campaigns. */
export const PROTOCOL_VERSION = 2

/**
 * The largest envelope accepted, in bytes, as this app tells the module (`maxBytes`). A hello
 * carried every character's whole sheet only from modules before 0.22.0, which for a party of nine
 * with large spellbooks came to 1.1 MB; since then each sheet comes in a post of its own, which the
 * module checks against this before sending. A slim sheet is expanded within bounds of it. It stays
 * under the 4.5 MB a Vercel function accepts.
 */
export const MAX_ENVELOPE_BYTES = 4_000_000

/**
 * The highest format of slim sheet this app expands, as it tells the module (`slimSheets`): from
 * module 0.22.0, actions by reference to their rows, and defaults left out.
 */
export const SLIM_SHEETS = 1

/**
 * How long a campaign can go without hearing anything, an event or a heartbeat, before its
 * Gamemaster's game counts as offline. The module sends something at least every 30 to 40
 * seconds, but a background tab's timers may run only once a minute.
 */
export const BRIDGE_TIMEOUT = 120_000

/**
 * Why a post or fetch from the module is refused, as every refusal's JSON body says in `reason`,
 * beside its status: module 0.23.0 tells the Gamemaster in its own words what went wrong and what
 * to do, and an older module goes by the status alone.
 */
export const REFUSAL = {
  NO_SECRET: 'noSecret',
  WRONG_SECRET: 'wrongSecret',
  NOT_FORGE: 'notForge',
  NOT_SET_UP: 'notSetUp',
  TOO_LARGE: 'tooLarge',
  BAD_ENVELOPE: 'badEnvelope',
  UNSUPPORTED_PROTOCOL: 'unsupportedProtocol',
  MALFORMED: 'malformed',
  UNAVAILABLE: 'unavailable',
} as const

/** How often a campaign's latest refusal is written, at most, unless its reason changes. */
export const REFUSAL_RECORD_EVERY = 60_000

/** How long a campaign's card shows its latest refusal. */
export const REFUSAL_SHOWN_FOR = 86_400_000

/**
 * How many of a game's campaigns waiting for Foundry a post whose title matches none is checked
 * against, newest first, to note on their cards: each check is a scrypt hash, which anyone who can
 * post from the game's address could otherwise have run once for every waiting campaign.
 */
export const WAITING_SECRET_CHECKS = 5

export const EVENTS = {
  HELLO: 'bridge.hello',
  PING: 'bridge.ping',
  HEARTBEAT: 'bridge.heartbeat',
  CHARACTER_UPDATED: 'character.updated',
  CHARACTER_TEXTS: 'character.texts',
  CHAT_CREATED: 'chat.message.created',
  CHAT_UPDATED: 'chat.message.updated',
  CHAT_DELETED: 'chat.message.deleted',
  CHAT_CLEARED: 'chat.cleared',
  COMBAT_CREATED: 'combat.created',
  COMBAT_STARTED: 'combat.started',
  COMBAT_TURN: 'combat.turn',
  COMBAT_UPDATED: 'combat.updated',
  COMBAT_ENDED: 'combat.ended',
  COMBATANT_ADDED: 'combat.combatant.added',
  COMBATANT_UPDATED: 'combat.combatant.updated',
  COMBATANT_REMOVED: 'combat.combatant.removed',
  COMMAND_RESULT: 'command.result',
  PROMPT_OPENED: 'roll.prompt.opened',
  PROMPT_CLOSED: 'roll.prompt.closed',
  GROUP_UPDATED: 'group.updated',
  GROUP_REMOVED: 'group.removed',
  JOURNAL_UPDATED: 'journal.updated',
  JOURNAL_TIDY: 'journal.tidy',
  BRIDGE_SETTINGS: 'bridge.settings',
  COMPANIONS_LISTED: 'companions.listed',
  COMPANION_UPDATED: 'companion.updated',
  DISH_APPLIED: 'dish.applied',
  DISH_DISMISSED: 'dish.dismissed',
  DICE_ASKED: 'roll.dice.asked',
  DICE_CLOSED: 'roll.dice.closed',
} as const

/**
 * The rolls a player can have made in the Gamemaster's game: a skill check, a tool check, an
 * ability check, a saving throw, a death saving throw, or initiative; and, where the Gamemaster
 * lets them, an attack, or the use of a spell or feature, then its damage or healing; a hit die
 * spent, or a feature's own formula, such as a light's radius (module 0.16.0), or several hit dice
 * spent at once, of one size or more (module 0.20.0); and from a link in a description, the table
 * asked for the saving throw it calls for, its damage or healing, or a roll of its own (module
 * 0.17.0), or for the check it calls for (module 0.18.0); and an enchantment on one of the
 * character's items ended, such as Magic Weapon's, or a Flame Tongue's put out (module 0.21.0);
 * and from module 0.29.0, a concentration of the character's ended, a feature's, an item's or a
 * resource's charges spent directly, or Heroic Inspiration used or gained, none of them a roll;
 * and from module 0.31.0, items and coins moved between the character and a party or another
 * character, none of them a roll; and from module 0.33.0, an item removed from the character, no
 * roll either; and from module 0.36.0, an action's damage or healing on its own, and a spent
 * recharge rolled, and the current turn ended, the character's or one of its companions', and a
 * turn ended taken back, neither of them a roll; and from module 0.37.0, a favorite added or
 * removed, no roll either; and from module 0.39.0, one of the character's own effects turned off,
 * on or deleted, no roll either; and from module 0.40.0, Wild Shape from the app, a change into a
 * known form, a return, a form learned, or the Beasts to learn listed, no roll either; and from
 * module 0.42.1, one of the character's spell slots spent or restored, no roll either.
 * And from module 0.42.1, one of the character's spells prepared or unprepared, no roll either.
 * And from module 0.44.0, a plain roll of the dice the player picks, any mix of sizes with a flat
 * number, made as any roll is; and the hit points and temporary hit points of the character, its
 * Wild Shape form or a companion set to the numbers the player entered, no roll either.
 * And from module 0.44.0, the dice a typing player types in for a later roll of a typed roll's
 * run, which the game asks of them: no roll of its own, but the dice of one.
 * And from module 0.49.0, coins added to the character or taken away, no roll either.
 * And from module 0.58.0, the creatures a summoning by Challenge Rating may summon listed, no roll
 * either.
 */
export const ROLL_KINDS = [
  'skill',
  'tool',
  'ability',
  'save',
  'death',
  'initiative',
  'attack',
  'use',
  'damage',
  'hitDie',
  'hitDice',
  'formula',
  'plainRoll',
  'ask',
  'textDamage',
  'textRoll',
  'itemDamage',
  'recharge',
  'endEnchantment',
  'summonCreatures',
  'endConcentration',
  'endTurn',
  'undoEndTurn',
  'spend',
  'inspiration',
  'spellSlot',
  'restore',
  'transfer',
  'remove',
  'favorite',
  'effect',
  'wildShape',
  'prepare',
  'hitPoints',
  'coins',
  'dice',
] as const

/**
 * The most charges spent at once, from module 0.29.0: more than any counter has, so that the
 * counter's own count is what holds a spend back.
 */
export const MAX_SPEND = 999

/**
 * The most of one item's stack, or of one coin, moved at once, and the most items in one move,
 * from module 0.31.0: well above any pile a party keeps, so that what's held is what holds a move
 * back.
 */
export const MOST_MOVED = 10_000_000
export const MOST_MOVED_ITEMS = 10

/** The most characters one distribution shares a coin among, from module 0.32.0. */
export const MOST_AMONG = 20

/**
 * The most abilities one saving throw may offer, a card's buttons or a description's
 * `data-ability`, as a prompt's may.
 */
export const MOST_ABILITIES = 10

/**
 * What else the Gamemaster's module can do with players' rolls, as its hello says: take damage a
 * player changed, with more dice, another die or every die at its highest, and from module 0.19.0
 * a description's damage changed so too, whose sheets then say how the world rolls a critical
 * hit's; and ask players for the saving throws their game asks of their characters, such as
 * concentration checks (module 0.13.0); and make an area attack, such as a breath weapon's, at the
 * combatants its player picks (module 0.16.0); and make a check an activity asks for, the player's
 * own, against it, as the activity's card does (module 0.21.0, under dnd5e 5); and change a
 * description's damage only on a die it adds (module 0.21.0); and make a use at its user, as its
 * request's `self` asks (module 0.22.0); and make the rolls a campaign's Gamemaster makes here as
 * one of its characters, marked as theirs (module 0.23.0), which only the Gamemaster's view reads;
 * and let players enter their own dice's results, as the Manual Dice module does (module 0.26.0),
 * each character's player where its roster entry says they may too (module 0.32.0); and from
 * module 0.41.0, roll damage on its own at the level, in the attack mode and with the ammunition
 * chosen, spending what its use would where asked (`aloneChoices`), and ask companions for the
 * saves their game asks of them (`companionPrompts`); and from module 0.42.0, take the dice a
 * typed roll's effects add (`effectDice`), and keep a typed roll's rerolls the player's where it
 * says so (`keptRerolls`); and from module 0.56.0, make a use or an area attack at more targets
 * than its count (`moreTargets`); and from module 0.61.0, take the player's targets on a use
 * finished in Foundry (`asIsTargets`), and draw Place area on an area use's card for the
 * Gamemaster (`areaCheck`); and from module 0.63.0, by its version, as no flag of its hello says
 * it, make damage on its own that's a number alone (`numbersAlone`).
 */
export const ROLL_FEATURES = [
  'modifiers',
  'prompts',
  'areaAttacks',
  'activityChecks',
  'signedDice',
  'selfTargets',
  'gmRolls',
  'manualDice',
  'aloneChoices',
  'companionPrompts',
  'effectDice',
  'keptRerolls',
  'moreTargets',
  'asIsTargets',
  'areaCheck',
  'numbersAlone',
] as const

/** The most dice an effect adds that one roll names, or one sheet lists, from module 0.42.0. */
export const MOST_EFFECT_DICE = 10

/**
 * The dice an effect may add for its player to type in, from module 0.42.0: never a d20, so that
 * no value typed for an effect ever reaches one, the roll's own or one the game adds.
 */
export const EFFECT_DIE_FACES = [4, 6, 8, 10, 12, 100] as const

/**
 * The rolls a die an effect adds is on, as a sheet lists them from module 0.42.0: every roll of a
 * kind, such as "save", or one of them, by its key, such as "save.dex" or "skill.ath".
 */
export const EFFECT_TOKEN =
  /^(attack|check|save|skill|tool|initiative|death|concentration)(\.[\w-]{1,32})?$/

/**
 * A saving throw the game asks for, as the module names it: its chat card's id and its
 * character's, joined by "-"; or for one Midi-QOL asks, from module 0.27.0, a key of the module's
 * own in place of the card's.
 */
export const PROMPT_ID = /^[A-Za-z0-9]{1,64}-[A-Za-z0-9]{1,64}$/

/**
 * The format of what Midi-QOL asks of a character that this app reads, as it tells the module
 * (`midiPrompts`): from module 0.27.0, its saves, ability and skill checks, concentration checks
 * and turn saves, which the module asks here while the character is open in the app.
 */
export const MIDI_PROMPTS = 1

/**
 * The format of a campaign's Group actors that this app reads, as it tells the module (`groups`):
 * from module 0.30.0, the hello's `groups`, and `group.updated` and `group.removed`, which the
 * module sends only then.
 */
export const GROUPS = 1

/**
 * The format of the Foundry settings this app reads, as it tells the module (`settings`): from
 * module 0.30.0, the hello's `settings`, and `bridge.settings` when one of them changes, which the
 * module sends only then. Only the Gamemaster's campaign card shows them.
 */
export const FOUNDRY_SETTINGS = 1

/**
 * The format of moves of items and coins this app takes, as it tells the module (`transfers`):
 * from module 0.31.0, the `transfer` command and the hello's `features.transfers`. The module
 * fetches moves alone, with rolls off, only then.
 */
export const TRANSFERS = 1

/**
 * The format of removals of a character's items this app takes, as it tells the module
 * (`removals`): from module 0.33.0, the `remove` command and the hello's `features.removals`. The
 * module fetches for them with rolls and moves off, only then.
 */
export const REMOVALS = 1

/**
 * The format of favorites this app takes, as it tells the module (`favorites`): from module
 * 0.37.0, the `favorite` command and the hello's `features.favorites`. The module fetches for
 * them with everything else off, only then.
 */
export const FAVORITES = 1

/**
 * How long, from when it's sent, a favorite's menu entry waits for the sheet to say what the game
 * made of it, in milliseconds: the sheet comes within a poll of its result (module 0.37.0).
 */
export const FAVORITE_SETTLE = 10_000

/** The most favorites an order of them names, as the module takes it (module 0.47.0). */
export const MOST_FAVORITE_ORDER = 400

/**
 * How long, from when it's sent, an effect's control waits for the sheet to say what the game made
 * of it, in milliseconds: the sheet comes before its result (module 0.39.0), within a poll.
 */
export const EFFECT_SETTLE = 10_000

/**
 * How long, from when it's sent, a Wild Shape control waits for the sheet to say what the game made
 * of it, in milliseconds: the sheet comes before its result (module 0.40.0), within a poll.
 */
export const WILD_SHAPE_SETTLE = 10_000

/**
 * How long, from when it's sent, a spell's Prepare or Unprepare waits for the sheet to say what the
 * game made of it, in milliseconds: the sheet comes before its result (module 0.42.1), within a
 * poll.
 */
export const PREPARE_SETTLE = 10_000

/**
 * The format of dishes from the Magical Recipe Book this app takes, as it tells the module
 * (`dishes`): from module 0.38.0, the `dish` command and the `dish.applied` and `dish.dismissed`
 * events. The module fetches dishes, and reports what became of them, only then.
 */
export const DISHES = 1

/**
 * The format of a player's own effects this app takes, as it tells the module (`effects`): from
 * module 0.39.0, a player's own effects turned off, on and deleted, the `effect` command and the
 * hello's `features.effects`, which the module fetches for only then.
 */
export const EFFECTS = 1

/**
 * What a player may do to one of their character's effects from here, from module 0.39.0, as the
 * module lists it on each of the sheet's effects (`ops`) and the `effect` command asks it: turn it
 * off, turn it back on, or delete it; the state wanted, never a toggle.
 */
export const EFFECT_OPS = ['disable', 'enable', 'delete'] as const

/**
 * An effect as the sheet names it, from module 0.39.0's `effect` command: the character's own by
 * its Foundry id, "<id>", or one of its items' as "<itemId>.<id>".
 */
export const EFFECT_ID = /^[\dA-Za-z]{1,64}(?:\.[\dA-Za-z]{1,64})?$/

/**
 * What a player may do to one of their character's spells from here, from module 0.42.1's
 * `prepare` command, as dnd5e's sheet's Prepare and Unprepare do: the state wanted, never a toggle.
 */
export const PREPARE_OPS = ['prepare', 'unprepare'] as const

/**
 * The format of Wild Shape this app takes, as it tells the module (`wildShape`): from module
 * 0.40.0, Wild Shape from the app and a shaped character's sheet, which the module sends and
 * fetches for only then; and from module 0.54.0 known forms from anywhere their players could use
 * in Foundry, sent as usable (`pool`) with their statistics, and why any other isn't (`why`), which
 * the module sends only then.
 */
export const WILD_SHAPE = 2

/**
 * The format of hit points set from the app this app takes, as it tells the module (`hitPoints`):
 * from module 0.44.0, the `hitPoints` command, its result's `hitPoints` and the hello's
 * `features.hitPoints`, which the module fetches for only then.
 */
export const HIT_POINTS = 1

/**
 * The format of dice asks this app reads, as it tells the module (`diceAsks`): from module 0.44.0,
 * the dice the game rolls later in a typed roll's run, asked of its player, the hello's `diceAsks`,
 * `roll.dice.asked` and `roll.dice.closed`, and the `dice` command answering one, which the module
 * asks, and takes, only then.
 */
export const DICE_ASKS = 1

/**
 * The format of coins added and taken away this app takes, as it tells the module (`coins`): from
 * module 0.49.0, the `coins` command, its result's `coins` and the hello's `features.coins`, which
 * the module fetches for only then.
 */
export const COINS = 1

/**
 * The format of other creatures' health this app reads, as it tells the module (`health`): from
 * module 0.50.0, a combatant's `health`, its `hp` where its Gamemaster shows it, and the hello's
 * `features.health`, which the module sends only then.
 */
export const HEALTH = 1

/**
 * How hurt a creature not of the party is, from module 0.50.0, as the module counts it by dnd5e's
 * own Bloodied rule, least hurt first.
 */
export const HEALTH_STATES = ['unhurt', 'hurt', 'bloodied', 'down'] as const

/**
 * What a player may do to their character's coins from here, from module 0.49.0's `coins` command:
 * add some, or take some away.
 */
export const COIN_OPS = ['add', 'remove'] as const

/**
 * The format of quiet fetches this app answers, as it tells the module (`quiet`): from module
 * 0.50.0, a fetch's `quiet` and the answer's, which the module sends and takes only then.
 */
export const QUIET_FETCHES = 1

/**
 * The format of checks this app reads, as it tells the module (`anyAbility`): from module 0.52.0,
 * checks on any ability the game has, in descriptions, items' check activities and roll request
 * cards, which the module sends only then.
 */
export const ANY_ABILITY = 1

/**
 * The format of a Gamemaster's roll's messages this app reads, as it tells the module
 * (`gmRollMessages`): from module 0.53.0, every message one command makes, up to 21, which the
 * module lists only then.
 */
export const GM_ROLL_MESSAGES = 1

/**
 * The format of summon activities this app reads, as it tells the module (`summons`): from module
 * 0.54.0, a summon activity's creatures, labelled at each level, types and sizes, which the module
 * sends only then; and from module 0.58.0, at 2, a summoning by Challenge Rating whose creature its
 * player chooses (`choosable`), with the creatures it may summon listed, which the module marks,
 * lists and takes only then.
 */
export const SUMMONS = 2

/**
 * The format of a use's targets this app sends, as it tells the module (`moreTargets`): from module
 * 0.56.0, more than its count, which the module takes only then, and which counts it holds
 * (`capped`), which it reads.
 */
export const MORE_TARGETS = 1

/**
 * The format of uses finished in Foundry this app reads, as it tells the module (`inFoundry`): from
 * module 0.58.0, a summoning whose creature isn't in Foundry and a transformation into one set
 * creature, marked so, used from here as they are for the Gamemaster to finish there, which the
 * module marks, and takes, only then; from module 0.61.0, at 2, any spell's activity it can't use
 * itself; and from module 0.62.0, at 3, one of those the game makes only at someone (`someone`),
 * as Midi-QOL's own transformations, which the module marks only then.
 */
export const IN_FOUNDRY = 3

/**
 * The format of the spell slot a feature spends this app reads, as it tells the module
 * (`featureSlots`): from module 0.59.0, the slot an activity of anything but a spell spends
 * (`spellSlot`), with the levels it may spend where its activity scales by the slot's level, which
 * the module names, and takes a use's `slot` for, only then; and from module 0.61.0, at 2, the slot
 * one gives back (`slotBack`), with the levels it may give it back at and what else each costs,
 * which the module names, and takes a use's `slot` for, only then.
 */
export const FEATURE_SLOTS = 2

/**
 * The format of transformations with a choice this app reads, as it tells the module
 * (`transforms`): from module 0.59.0, a transformation by Challenge Rating, or into one of several
 * set creatures, and Midi-QOL's own, cast from here with the way it transforms chosen, and the
 * creature of one by Challenge Rating listed for its player to choose, which the module sends,
 * lists and takes only then; and from module 0.61.0, at 2, a transformation into set creatures
 * said (`set`) and the creature of one used as it is named (`form`), which the module sends only
 * then.
 */
export const TRANSFORMS = 2

/**
 * The format of a held spell's later parts this app reads, as it tells the module (`heldAt`): from
 * module 0.61.0, a held spell's later parts, the level they're used at: on each of a spell's
 * activities after its first, while its character concentrates on the spell, the level it was cast
 * at, which the module sends only then, and uses it at with no slot spent; and from module 0.63.0,
 * at 2, what the character concentrates on says that level too, where the game can tell (`level`),
 * and which of those activities spend a slot when the spell isn't held (`spendsSlot`), which the
 * module sends only then.
 */
export const HELD_AT = 2

/**
 * A creature type or size's key, as dnd5e names one, such as "fey" or "lg": one a summon activity
 * offers, from module 0.54.0.
 */
export const SUMMON_KEY = /^[A-Za-z][\w-]{0,31}$/

/** A dice ask's id, as the module names it (module 0.44.0): a key of its own. */
export const DICE_ASK_ID = /^[A-Za-z0-9]{1,64}$/

/**
 * What a dice ask's roll is (module 0.44.0): damage, healing, a utility's formula, dice a use
 * spends, a Midi-QOL bonus damage macro's formula, one die of a roll thrown again, or other.
 */
export const DICE_ASK_PURPOSES = [
  'damage',
  'healing',
  'formula',
  'cost',
  'bonus',
  'again',
  'other',
] as const

/** Why a die of a roll is thrown again, for a dice ask's `again` (module 0.44.0). */
export const DICE_ASK_AGAIN = ['explode', 'reroll'] as const

/** The dice a dice ask lists, by their faces (module 0.44.0): every other is Foundry's. */
export const DICE_ASK_FACES = [4, 6, 8, 10, 12, 20, 100] as const

/**
 * The most of each a dice ask lists (module 0.44.0): rolls, each roll's dice terms, and each
 * term's dice; and the most entries its answer names.
 */
export const MOST_ASK_ROLLS = 10
export const MOST_ASK_TERMS = 10
export const MOST_ASK_DICE = 40
export const MOST_ANSWER_ENTRIES = 100

/**
 * The longest the game waits for a dice ask's answer, from when it asks, in milliseconds (module
 * 0.44.0): then Foundry's computer dice roll it. One that says it waits longer is held as waiting
 * this long, from when it came.
 */
export const DICE_ASK_WAIT = 60_000

/**
 * The most hit points, or temporary hit points, a player sets from here, from module 0.44.0's
 * `hitPoints` command, as the module takes them: well above any pool a sheet has.
 */
export const MOST_HIT_POINTS = 9999

/**
 * What a player asks of their druid's Wild Shape from here, from module 0.40.0's `wildShape`
 * command: a change into one of her known forms, a return to herself, a Beast learned as a known
 * form, or the Beasts she may learn listed, which writes nothing.
 */
export const WILD_SHAPE_OPS = ['transform', 'revert', 'learn', 'forms'] as const

/**
 * Why a known form from anywhere else is used only in Foundry, as the module says from 0.54.0, in
 * the order it checks them.
 */
export const KNOWN_FORM_WHYS = [
  'source',
  'gone',
  'owner',
  'permission',
  'transformation',
  'create',
] as const

/**
 * A known form as the sheet names it, from module 0.40.0: the id of its profile on the druid's Wild
 * Shape, as dnd5e makes one.
 */
export const PROFILE_ID = /^[\dA-Za-z]{16}$/

/**
 * A Beast to learn, from module 0.40.0: an Actor in one of the campaign's compendiums, by its uuid,
 * `Compendium.<package>.<pack>.Actor.<id>`; never a world actor.
 */
export const FORM_UUID = /^Compendium\.[\w-]+\.[\w-]+\.Actor\.[\dA-Za-z]{16}$/

/**
 * The most Beasts to learn the game lists at once, from module 0.40.0: past it, it says there are
 * more.
 */
export const MOST_FORMS = 200

/**
 * The statuses that leave a character Incapacitated, from module 0.40.0, as the module ends a Wild
 * Shape at them: each a dnd5e condition that carries Incapacitated, or Incapacitated itself. With
 * `dead`, or at 0 hit points, a character can't use Wild Shape.
 */
export const ENDING_STATUSES = [
  'incapacitated',
  'unconscious',
  'paralyzed',
  'petrified',
  'stunned',
  'sleeping',
] as const

/**
 * The format of journal notes this app takes, as it tells the module (`notes`): from module 0.34.0,
 * the `note` command, `journal.updated` and the hello's `features.notes`. The module fetches for
 * them, and sends journals, only then. From module 0.35.0, 2: it reads who changed a journal in
 * Foundry, `journal.changed`, and sends orders of a group's notes, `op: "order"`. From module
 * 0.44.0, 3: it reads a character's Tidy 5e Sheets journal, `journal.tidy`, which the module sends
 * only then; a module before it reads 3 as 2.
 */
export const NOTES = 3

/**
 * The format of companions this app takes, as it tells the module (`companions`): from module
 * 0.36.0, the hello's `companions`, `companions.listed` and `companion.updated`; from module
 * 0.41.0, 2: the saves the game asks of companions, which the module asks only then; and from
 * module 0.51.0, 3: companions on every scene, each saying whether it's `away`, which the module
 * lists only then, and the hello's `companionsEverywhere`; and from module 0.54.0, 4: the
 * Gamemaster's constant companions, `kind` `"constant"` with `placed`, which the module lists only
 * then, and the hello's `companionsConstant`.
 */
export const COMPANIONS = 4

/**
 * The format of damage on its own's choices this app takes, as it tells the module
 * (`aloneChoices`): from module 0.41.0, the plans of damage on its own at each level, in each
 * attack mode and with each ammunition, and what it would spend, which the module sends only then.
 */
export const ALONE_CHOICES = 1

/**
 * What damage on its own may spend, from module 0.41.0, where its player asks: as the sheet says it
 * would, and as the game says it did, in this order: a spell slot, uses (its own or its item's, a
 * consumable's quantity, a resource), the ammunition fired, and a thrown weapon.
 */
export const ALONE_SPENDS = ['slot', 'uses', 'ammunition', 'thrown'] as const

/**
 * The most plans of damage on its own a row is sent beside its own, from module 0.41.0: one with
 * more is sent none, and rolls as before.
 */
export const MOST_ALONE_CHOICES = 64

/**
 * A companion's key, as the module lists it, from module 0.36.0: its actor's id, or for a token's
 * creature `<sceneId>-<tokenId>`. Never a campaign character's actor id.
 */
export const COMPANION_KEY = /^[\dA-Za-z]{1,64}(?:-[\dA-Za-z]{1,64})?$/

/** The most companions a campaign's list holds, from module 0.36.0. */
export const MOST_COMPANIONS = 50

/**
 * The kinds a companion's roll is never, from module 0.36.0: what an NPC has none of, and what
 * edits it rather than acting, as charges spent by hand, and ending a turn, or taking one back,
 * which the character's page does for its companions' turns too, nor favorites, which an NPC has
 * none of, nor from module 0.39.0 a change to its effects, which only a character's player makes,
 * nor from module 0.40.0 Wild Shape, which only a character uses, nor from module 0.42.1 a spell
 * slot spent or restored, which an NPC's sheet changes in Foundry, nor from module 0.42.1 a spell
 * prepared, which an NPC has prepared already, nor from module 0.44.0 a plain roll, which is the
 * character's own, nor from module 0.49.0 coins added or taken away, as none is known to carry
 * coins, nor from module 0.58.0 charges restored, as charges spent aren't, nor the creatures a
 * summoning lists, as a companion's summoning asks how many only. But not hit points,
 * which from module 0.44.0 a player sets for their companion as they could on its sheet. The
 * module's list has `note` and `dish` too, which aren't rolls here.
 */
export const COMPANION_UNTAKEN = [
  'inspiration',
  'hitDie',
  'hitDice',
  'plainRoll',
  'spend',
  'restore',
  'summonCreatures',
  'spellSlot',
  'transfer',
  'remove',
  'favorite',
  'effect',
  'wildShape',
  'prepare',
  'endTurn',
  'undoEndTurn',
  'coins',
] as const

/**
 * How a campaign's companions enter initiative, as the module's hello says (module 0.36.0): each
 * its own roll, or right after its character.
 */
export const COMPANION_INITIATIVE = ['own', 'after'] as const

/**
 * Where what the game asks of a character comes from, for one Midi-QOL asks (module 0.27.0): a
 * save or check in one of its workflows, a concentration check, or a save or check an effect
 * calls for at the start or end of a turn. What a chat card asks says none.
 */
export const PROMPT_SOURCES = ['midi', 'concentration', 'overtime'] as const

/**
 * The longest Midi-QOL waits for a player's answer, from when the module asks, in milliseconds:
 * then it rolls as the Gamemaster has it set up. A prompt that says it waits longer is held as
 * waiting this long, from when it came.
 */
export const MIDI_PROMPT_WAIT = 60_000

/**
 * How long a prompt Midi-QOL asks is still shown once its time is up, while the module says what
 * became of it, in milliseconds; and how long a notice of how it closed shows, where it was rolled
 * in Foundry or left to Midi-QOL.
 */
export const MIDI_PROMPT_GRACE = 15_000
export const PROMPT_NOTICE_FOR = 6000

/**
 * How long after an attack or a use is made its damage may be rolled at the table, in
 * milliseconds.
 */
export const DAMAGE_WITHIN = 600_000

/** The most dice terms an attack's or a use's damage may throw. */
export const MAX_DAMAGE_TERMS = 20

/** The most combatants a use, or an area attack, may be made at. */
export const MAX_USE_TARGETS = 20

/** A kind of damage or healing, as dnd5e keys it, such as "fire" or "temphp". */
export const DAMAGE_TYPE = /^[A-Za-z][\w-]{0,31}$/

/** A hit die's size, as dnd5e names it, such as "d10": one of the sizes a die of damage may be. */
export const HIT_DIE = new RegExp(`^d(${DIE_SIZES.join('|')})$`)

/**
 * The most hit dice spent at once, of every size together: a character's at level 20. One with more
 * left, as dnd5e's extra hit dice may give, spends the rest in another go.
 */
export const MOST_HIT_DICE = 20

/**
 * The most dice a plain roll throws at once, from module 0.44.0, of every size together, as the
 * module takes them: as many as hit dice spent at once, and as one of a die the player adds.
 */
export const MOST_PLAIN_DICE = 20

/** A spell slot's pool, as dnd5e keys it, such as "spell3" or "pact". */
export const SPELL_SLOT = /^(spell[1-9]|pact)$/

/**
 * What a player may do to one of their character's spell slots from here, from module 0.42.1's
 * `spellSlot` command: spend one, as a cast would, or restore one that's used; one at a time.
 */
export const SPELL_SLOT_OPS = ['spend', 'restore'] as const

/** A weapon's attack mode, as dnd5e keys it, such as "twoHanded" or "thrown-offhand". */
export const ATTACK_MODE = /^[A-Za-z][\w-]{0,31}$/

/**
 * How the module's fetch of players' rolls is answered, in milliseconds. While a player has their
 * table open, and for PLAYERS_PRESENT_FOR after, the fetch is held open for a roll, and checked
 * this often; otherwise it is answered at once, with when to ask again.
 */
export const COMMANDS_HOLD = 20_000
export const COMMANDS_CHECK_EVERY = 500
export const COMMANDS_COLD_WAIT = 10_000
/**
 * How long a held fetch waits before it checks again where what it found can't be handed over: that
 * took several statements to learn, and may stay for hours, as a dish the module can't read does.
 */
export const COMMANDS_CHECK_AGAIN = 1000
/** When rolls are turned off for the campaign, how long before the module asks again. */
export const COMMANDS_OFF_WAIT = 60_000
/**
 * While nobody is in the app, how long a module from 0.50.0 may wait before its next fetch, a
 * quiet look, in place of COMMANDS_COLD_WAIT: well inside BRIDGE_POLLED_WITHIN, so its game still
 * counts as fetching, and ROLL_PENDING_FOR, so a roll sent as someone arrives still reaches it.
 */
export const COMMANDS_QUIET_WAIT = 20_000

/**
 * How long a roll is still likely once the last of a campaign's players has closed their table, as
 * in a break or with their phones put away: until then the module's fetches are held open for it,
 * so it reaches the game at once. The first after a longer time waits for the module's next fetch.
 */
export const PLAYERS_PRESENT_FOR = 900_000

/** How often a player's table marks them present, at most. */
export const PLAYERS_SEEN_EVERY = 30_000

/**
 * How recently a player's page must have asked for their character's table for the character to
 * be open in the app, as the module is told with each fetch (module 0.27.0); how often each page
 * notes it, at most; and the most characters a campaign has open at once that it's told of.
 */
export const OPEN_WITHIN = 15_000
export const TABLE_SEEN_EVERY = 5000
export const MOST_OPEN = 200

/** How recently the module must have fetched players' rolls for one to reach the game. */
export const BRIDGE_POLLED_WITHIN = 45_000

/** How long a roll may wait for the module to fetch it before it no longer goes to the game. */
export const ROLL_PENDING_FOR = 30_000

/**
 * How long a fetched roll may go unanswered before it counts as lost: longer than the module takes
 * to give up on one, a minute, as when a module stops it to ask the Gamemaster something.
 */
export const ROLL_ANSWER_WITHIN = 75_000

/**
 * How long after a turn ended from the page it may be taken back, in milliseconds, from when the
 * game said it was ended (module 0.36.0): the toast offers it for 8 seconds; the module allows a
 * minute, as a command may wait to be fetched.
 */
export const UNDO_TURN_WITHIN = 30_000

/** How long a character's rolls are kept, once made. */
export const ROLLS_KEPT_FOR = 86_400_000

/**
 * How many of the Gamemaster's latest rolls as a character its player's page is shown (#156), of
 * those kept, and the longest name the Gamemaster's page gives one, which is shown as text alone.
 */
export const GM_ROLLS_SHOWN = 10
export const MAX_ROLL_LABEL = 120

/** How many of a character's rolls may be on their way to the game at once, and in a minute. */
export const ROLLS_IN_FLIGHT = 3
export const ROLLS_PER_MINUTE = 20

/**
 * How many times a minute a character may ask the table for a saving throw or check a description
 * calls for, on top of those: each ask is a card in everyone's chat. Asks the game didn't make
 * don't count.
 */
export const ASKS_PER_MINUTE = 3

/** The classes of the links the app acts on. */
export const LINK_CLASSES = [
  'ss-save',
  'ss-check',
  'ss-damage',
  'ss-roll',
  'ss-condition',
] as const
