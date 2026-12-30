import { z } from 'zod'
import {
  MOST_NOTE_TEXT,
  MOST_NOTE_TITLE,
  MOST_NOTES,
  MOST_TIDY_ENTRIES,
  TIDY_CLASSIC,
  TIDY_SOURCES,
} from '@/constants/notes'
import {
  ALONE_SPENDS,
  ATTACK_MODE,
  COIN_OPS,
  COMPANION_INITIATIVE,
  COMPANION_KEY,
  DAMAGE_TYPE,
  DICE_ASK_AGAIN,
  DICE_ASK_FACES,
  DICE_ASK_ID,
  DICE_ASK_PURPOSES,
  EFFECT_DIE_FACES,
  EFFECT_ID,
  EFFECT_OPS,
  EFFECT_TOKEN,
  EVENTS,
  FORM_UUID,
  HEALTH_STATES,
  HIT_DIE,
  KNOWN_FORM_WHYS,
  MAX_DAMAGE_TERMS,
  MAX_USE_TARGETS,
  MOST_ABILITIES,
  MOST_ALONE_CHOICES,
  MOST_AMONG,
  MOST_ASK_DICE,
  MOST_ASK_ROLLS,
  MOST_ASK_TERMS,
  MOST_COMPANIONS,
  MOST_EFFECT_DICE,
  MOST_FORMS,
  MOST_HIT_DICE,
  MOST_MOVED,
  MOST_MOVED_ITEMS,
  PROFILE_ID,
  PROMPT_ID,
  PROMPT_SOURCES,
  SUMMON_KEY,
} from '@/constants/sending-stone'
import { foundrySettingsSchema } from '@/schemas/foundry-settings'
import { leftOut, listOf, orNull, requiredListOf } from '@/schemas/utils'
import { MAX_CHECKS } from '@/utils/description-links'
import { isAbilityKey } from '@/utils/game-names'
import { NOTE_ID } from '@/utils/note-id'
import { MAX_DICE } from '@/utils/roll-modifiers'
import { expandSheet } from '@/utils/slim-sheet'
import type {
  AloneChoicePlan,
  AskedCheck,
  BeastEntry,
  BridgeFeatures,
  CharacterSheet,
  CombatantSummary,
  CombatSnapshot,
  CommandResult,
  CompanionEntry,
  ConnectedCharacter,
  DamagePreview,
  DiceAskRoll,
  DishApplied,
  DishDismissed,
  Dnd5eMessageData,
  Dnd5eSave,
  Dnd5eTarget,
  Envelope,
  GameDiceAsk,
  GameEvent,
  GamePrompt,
  GroupEntry,
  GroupMember,
  GroupSheet,
  HitPointsNow,
  JournalPage,
  JournalTidy,
  JournalUpdated,
  KnownForm,
  KnownUseKind,
  MessageAsk,
  RollSummary,
  SerializedMessage,
  SheetAction,
  SheetActivity,
  SheetCastFrom,
  SheetCastLevel,
  SheetCheck,
  SheetCheckOption,
  SheetCondition,
  SheetContainer,
  SheetCounter,
  SheetCreature,
  SheetDetail,
  SheetEffect,
  SheetEffectDie,
  SheetEnchant,
  SheetEnchantment,
  SheetEnchantProfile,
  SheetFavorite,
  SheetFeature,
  SheetForm,
  SheetForward,
  SheetInventory,
  SheetItem,
  SheetSpell,
  SheetSlotBack,
  SheetSlotSpend,
  SheetSpend,
  SheetSummon,
  SheetSummonProfile,
  SheetTransform,
  SheetTransformProfile,
  SummonCreature,
  SheetUse,
  SheetUseKind,
  SheetUses,
  SheetWildShape,
  SheetWithheld,
  TidyPage,
} from '@/types/sending-stone'

// Payloads may gain fields at any time, so objects are loose: unknown keys are kept, not
// rejected. Fields this app only displays fall back to a default rather than failing the event.
//
// Each schema is tied to the hand-written type it reads into (`: z.ZodType<Type>`), so the
// compiler flags one whose output no longer fits its type: a required field the type names and the
// schema doesn't read (added to the type, or dropped from the schema), or a field the schema reads
// as a value its type doesn't allow. The tie can't flag an optional field the type names and the
// schema doesn't (added to the type, or dropped from the schema): a loose object's unknown keys
// (`[k: string]: unknown`) satisfy any optional field unseen, so the data could hold anything
// there. So every optional field a type names is named in its schema too, by hand, as nothing
// checks it; only one typed `unknown`, kept as sent and never checked, is left unnamed (a
// message's `content`, and its dnd5e roll's `type`, `skillId`, `toolId` and `ability`).

const nullableString = orNull(z.string())

export const envelopeSchema: z.ZodType<Envelope> = z.object({
  protocol: z.number(),
  id: z.string(),
  session: z.string(),
  sequence: z.number().nullable(),
  type: z.string(),
  time: z.string(),
  world: z.object({ id: z.string(), title: z.string() }),
  campaign: z
    .object({ id: z.string().min(1), title: z.string().trim().min(1) })
    .nullable(),
  data: z.record(z.string(), z.unknown()),
})

const nullableNumber = orNull(z.number())
const rollMode = z.union([z.literal(-1), z.literal(0), z.literal(1)]).catch(0)

/** How the module names a description: 14 hexadecimal digits. */
export const TEXT_HASH = /^[0-9a-f]{14}$/

/** The longest description kept. The module cuts them at 100,000 characters. */
const LONGEST_TEXT = 200_000

/** A description's hash, or null; anything else is taken as no description. */
const textRef = orNull(z.string().regex(TEXT_HASH))

/**
 * Any ability the game has, by its key, never a name any object answers to; which a character has
 * is its sheet's to say, and the server's checks'.
 */
const abilityId = z.string().refine(isAbilityKey)

/** A skill's or tool's key, as dnd5e's are. */
const checkKey = z.string().regex(/^[A-Za-z][\w-]{0,31}$/)

const conditionSchema: z.ZodType<SheetCondition> = z.looseObject({
  id: z.string(),
  name: z.string(),
  img: nullableString,
  level: nullableNumber,
  detail: nullableString,
  text: textRef,
})

/**
 * The most chat messages one of the Gamemaster's rolls lists as its own: from module 0.53.0, to
 * this app, every message one command makes, a hand-out to MOST_AMONG characters and parties and
 * the Gamemasters' own; 20 before.
 */
const MAX_GM_ROLL_MESSAGES = MOST_AMONG + 1

/** A Foundry document's id, as a command names one. */
const DOCUMENT_ID = /^[\dA-Za-z]{1,64}$/

/** An actor's id as the roster keeps it: a character's, or a Group actor's. */
const ACTOR_ID = /^[\dA-Za-z]{1,64}$/

/** The most ways an enchant activity may enchant, items it may enchant, and enchantments kept. */
const MAX_PROFILES = 20
const MAX_ENCHANTABLE = 500
const MAX_ENCHANTMENTS = 50

/**
 * A way an enchant activity may enchant, from module 0.21.0: its profile's id, which the app sends
 * back, its name, and the spell levels it's offered at, from `min` to `max`, each null for no
 * limit. One that can't be read is dropped, rather than offered at any level.
 */
const enchantProfileSchema: z.ZodType<SheetEnchantProfile> = z
  .looseObject({
    id: z.string().regex(DOCUMENT_ID),
    name: z.string().trim().min(1).max(200),
    min: z.int().min(0).max(99).nullable(),
    max: z.int().min(0).max(99).nullable(),
  })
  .refine(({ min, max }) => min === null || max === null || min <= max)

/**
 * What an enchant activity enchants, from module 0.21.0: its own item, or those of the character's
 * its rules allow, by id, each once; the ways it may enchant, each once, at least one; and the
 * enchantments it has applied. A malformed way, item or enchantment is dropped, and so is the whole
 * where no way is left, or where it can't say whether it enchants its own item, so that the
 * activity reads as used in Foundry.
 */
const enchantSchema: z.ZodType<SheetEnchant | undefined> = leftOut(
  z
    .looseObject({
      self: z.boolean(),
      toggle: z.boolean().catch(false),
      profiles: listOf(enchantProfileSchema)
        .transform(profiles =>
          profiles
            .filter(
              (profile, index) =>
                profiles.findIndex(({ id }) => id === profile.id) === index,
            )
            .slice(0, MAX_PROFILES),
        )
        .refine(profiles => profiles.length > 0),
      items: listOf(z.string().regex(DOCUMENT_ID)).transform(ids =>
        [...new Set(ids)].slice(0, MAX_ENCHANTABLE),
      ),
      applied: listOf(
        z.looseObject({
          item: z.string().regex(DOCUMENT_ID),
          effect: z.string().regex(DOCUMENT_ID),
          profile: z.string().regex(DOCUMENT_ID),
        }),
      ).transform(applied => applied.slice(0, MAX_ENCHANTMENTS)),
    })
    // One that enchants its own item enchants no other, and is a switch only then.
    .transform(enchant =>
      enchant.self ? { ...enchant, items: [] } : { ...enchant, toggle: false },
    ),
)

/**
 * The most creatures a summon activity offers, or from module 0.59.0 ways a transformation does,
 * and levels above a spell's own either is written at.
 */
const MAX_SUMMONS = 20
const MAX_HIGHER = 8

/** A creature's count, as dnd5e's dialog writes it, such as "2" or "1d4"; null for none. */
const summonCount = z.string().trim().min(1).max(50).nullable()

/**
 * A creature a summon activity may summon, from module 0.54.0: its profile's id, which the app
 * sends back, its name and count as dnd5e writes them, the spell levels it's offered at, from `min`
 * to `max`, each null for no limit, and each level above the spell's own at which dnd5e writes it
 * otherwise, a malformed one dropped, none where missing. One that can't be read is dropped,
 * rather than offered at any level.
 */
const summonProfileSchema: z.ZodType<SheetSummonProfile> = z
  .looseObject({
    id: z.string().regex(DOCUMENT_ID),
    name: z.string().trim().min(1).max(200),
    count: summonCount,
    min: z.int().min(0).max(99).nullable(),
    max: z.int().min(0).max(99).nullable(),
    higher: listOf(
      z.looseObject({
        level: z.int().min(2).max(9),
        name: z.string().trim().min(1).max(200),
        count: summonCount,
      }),
      MAX_HIGHER,
    ),
  })
  .refine(({ min, max }) => min === null || max === null || min <= max)

/** The creature types or sizes a summon activity offers, from module 0.54.0, a bad one dropped. */
const summonOptionsSchema = listOf(
  z.looseObject({
    key: z.string().regex(SUMMON_KEY),
    label: z.string().trim().min(1).max(100),
  }),
)

/**
 * What a summon activity summons, from module 0.54.0: its creatures, each once, at least one; and
 * the creature types and sizes it offers a choice of, none where missing. A malformed creature is
 * dropped, and so is the whole where none is left, so that the activity reads as used in Foundry.
 * From module 0.58.0, whether its player may choose the creature of a summoning by Challenge
 * Rating, `choosable`; anything but `true` read as no.
 */
const summonSchema: z.ZodType<SheetSummon | undefined> = leftOut(
  z.looseObject({
    profiles: listOf(summonProfileSchema)
      .transform(profiles =>
        profiles
          .filter(
            (profile, index) =>
              profiles.findIndex(({ id }) => id === profile.id) === index,
          )
          .slice(0, MAX_SUMMONS),
      )
      .refine(profiles => profiles.length > 0),
    types: summonOptionsSchema,
    sizes: summonOptionsSchema,
    choosable: z.literal(true).optional().catch(undefined),
  }),
)

/**
 * A way a transformation with a choice transforms, from module 0.59.0: its profile's id, which the
 * app sends back, its name as dnd5e writes it, the spell levels it's offered at, from `min` to
 * `max`, each null for no limit, and each level above the spell's own at which dnd5e writes it
 * otherwise, a malformed one dropped, none where missing. One that can't be read is dropped,
 * rather than offered at any level.
 */
const transformProfileSchema: z.ZodType<SheetTransformProfile> = z
  .looseObject({
    id: z.string().regex(DOCUMENT_ID),
    name: z.string().trim().min(1).max(200),
    min: z.int().min(0).max(99).nullable(),
    max: z.int().min(0).max(99).nullable(),
    higher: listOf(
      z.looseObject({
        level: z.int().min(2).max(9),
        name: z.string().trim().min(1).max(200),
      }),
      MAX_HIGHER,
    ),
  })
  .refine(({ min, max }) => min === null || max === null || min <= max)

/**
 * What a transformation with a choice offers, from module 0.59.0, such as Polymorph or Shapes of
 * the Pack: its profiles, each once, at least one; whether its player chooses the creature of one
 * by Challenge Rating, `choosable`; from module 0.61.0, whether it transforms into set creatures,
 * `set`; and whether the game transforms its targets as it's cast, `atOnce`, under Midi-QOL;
 * anything but `true` read as no. A malformed profile is dropped, and so is the whole where none is
 * left, so that the activity reads as used in Foundry.
 */
const transformSchema: z.ZodType<SheetTransform | undefined> = leftOut(
  z.looseObject({
    profiles: listOf(transformProfileSchema)
      .transform(profiles =>
        profiles
          .filter(
            (profile, index) =>
              profiles.findIndex(({ id }) => id === profile.id) === index,
          )
          .slice(0, MAX_SUMMONS),
      )
      .refine(profiles => profiles.length > 0),
    choosable: z.literal(true).optional().catch(undefined),
    set: z.literal(true).optional().catch(undefined),
    atOnce: z.literal(true).optional().catch(undefined),
  }),
)

/**
 * The enchantments on an item, a spell, a feature or an action's item, from module 0.21.0, as many
 * as fifty; a malformed one dropped. Left out, as sent, for none, and by earlier modules.
 */
const enchantmentsSchema: z.ZodType<SheetEnchantment[] | undefined> = listOf(
  z.looseObject({
    id: z.string().regex(DOCUMENT_ID),
    name: z.string().trim().min(1).max(200),
    source: orNull(z.string().max(200)),
    concentration: z.boolean().catch(false),
    duration: orNull(z.string().max(100)),
    expired: z.boolean().catch(false),
    endable: z.boolean().catch(false),
  }),
)
  .transform(enchantments => enchantments.slice(0, MAX_ENCHANTMENTS))
  .optional()

/**
 * A counter of the character's, as the module names one from module 0.29.0: an item's own uses, one
 * of its activities', or an old-style resource. Exactly one of those shapes, with ids the app can
 * send back, or none: a counter misnamed is never spent.
 */
const counterSchema: z.ZodType<SheetCounter> = z.union([
  z.strictObject({
    item: z.string().regex(DOCUMENT_ID),
    activity: z.string().regex(DOCUMENT_ID).optional(),
  }),
  z.strictObject({ resource: z.enum(['primary', 'secondary', 'tertiary']) }),
])

/**
 * The dice an attack's or a use's damage or healing will throw in the game, as the game will make
 * up its rolls: a result's, and from module 0.36.0 a sheet's action's on its own. Damage throwing
 * more dice than a player may send is rolled by the game.
 */
const damagePreviewSchema: z.ZodType<DamagePreview> = z
  .object({
    critical: z.boolean().catch(false),
    plannable: z.boolean().catch(false),
    // From module 0.12.0.
    healing: z.boolean().optional().catch(false),
    rolls: z
      .array(
        z.object({
          formula: z.string().max(500),
          type: orNull(z.string().max(64)),
          // From module 0.12.0: the kinds of damage its roller chooses among.
          types: z
            .array(
              z.object({
                key: z.string().regex(DAMAGE_TYPE),
                label: z.string().max(64),
              }),
            )
            .max(20)
            .nullable()
            .optional()
            .catch(null),
          dice: z
            .array(
              z.object({
                faces: z.int().min(2).max(100),
                number: z
                  .int()
                  .min(1)
                  .max(MAX_DICE * 2),
                // From module 0.20.0: dice of a critical hit's critical damage, never its first
                // die; anything else is left out, and the preview still read.
                added: leftOut(z.literal(true)),
                // From module 0.21.0: dice the damage takes away, never its first die; anything
                // else is left out, and the preview still read.
                subtracted: leftOut(z.literal(true)),
              }),
            )
            .max(MAX_DAMAGE_TERMS),
          // From module 0.13.0: how many dice it throws for each die of its own; one, as
          // before, when it can't be read.
          perDie: z.int().min(1).max(10).optional().catch(1),
        }),
      )
      .max(10),
  })
  .transform(damage =>
    damage.rolls.flatMap(roll => roll.dice).length > MAX_DAMAGE_TERMS
      ? {
          ...damage,
          plannable: false,
          rolls: damage.rolls.map(roll => ({ ...roll, dice: [] })),
        }
      : damage,
  )

/** The most counters an activity is said to spend as it's used. */
const MAX_SPENDS = 20

/**
 * What using an activity spends, from module 0.29.0: each counter, and how many, null for a cost a
 * formula works out. One that can't be read is dropped; none are said before.
 */
const spendsSchema: z.ZodType<SheetSpend[] | undefined> = listOf(
  z.object({
    counter: counterSchema,
    amount: orNull(z.number()),
  }),
)
  .transform(spends => spends.slice(0, MAX_SPENDS))
  .optional()

/** A spell level, 1 to 9, as a slot is spent at. */
const slotLevelSchema = z.int().min(1).max(9)

/** Whether levels rise, each above the one before. */
const rising = (levels: number[]) =>
  levels.every((level, i) => i === 0 || level > levels[i - 1])

/**
 * The spell slot an activity of anything but a spell spends, from module 0.59.0: its level and how
 * many, and where it may spend a higher one, the levels it may: two or more, rising, its own among
 * them. Anything else is no slot named (`leftOut`), the rest of the activity kept.
 */
const slotSpendSchema: z.ZodType<SheetSlotSpend> = z
  .looseObject({
    level: slotLevelSchema,
    amount: z.int().min(1),
    levels: z.array(slotLevelSchema).min(2).refine(rising).optional(),
  })
  .refine(({ level, levels }) => !levels || levels.includes(level))

/**
 * The spell slot an activity of anything but a spell gives back, from module 0.61.0: the levels it
 * may, one or more, rising; and what else it costs at each, a whole number or null for dice, kept
 * only where there's one for each level. Anything else is no slot given back (`leftOut`), the rest
 * of the activity kept; costs that can't be read are left out, the levels kept.
 */
const slotBackSchema: z.ZodType<SheetSlotBack> = z
  .looseObject({
    levels: z.array(slotLevelSchema).min(1).refine(rising),
    costs: leftOut(z.array(z.int().min(0).nullable())),
  })
  .transform(({ costs, ...slotBack }) =>
    costs?.length === slotBack.levels.length
      ? { ...slotBack, costs }
      : slotBack,
  )

/**
 * The kinds of activity the app uses itself, as a use not marked `inFoundry` must be: from module
 * 0.58.0, a transformation used as it is (`inFoundry`), and from module 0.59.0, with a choice too.
 */
const USE_KINDS: ReadonlySet<SheetUseKind> = new Set<KnownUseKind>([
  'save',
  'damage',
  'heal',
  'utility',
  'check',
  'enchant',
  'summon',
  'transform',
])

/**
 * What else an action is used through in the game, and whom at, from module 0.12.0: one of the
 * kinds of activity the game uses, or none. From module 0.21.0, an activity that asks for a check;
 * and one that enchants, with what it enchants, without which it's none; and from module 0.54.0 one
 * that summons, with what it summons, without which it's none too; and from module 0.59.0 a
 * transformation with a choice, with what it offers; and from module 0.61.0, marked `inFoundry`,
 * one of any kind, dnd5e's or another module's.
 */
const useSchema: z.ZodType<SheetUse | null | undefined> = z
  .looseObject({
    id: z.string().min(1),
    type: z.string().min(1).max(64),
    targets: z.looseObject({
      self: z.boolean().catch(false),
      area: z.boolean().catch(false),
      count: orNull(z.int().positive()),
      perLevel: z
        .int()
        .positive()
        .nullable()
        .optional()
        .catch(null)
        .transform(value => value ?? null),
      affects: nullableString,
      // From module 0.22.0: its range is Self, though it may take another target.
      fromSelf: leftOut(z.boolean()),
      // From module 0.56.0, to an app that sends more: the game takes no more than its count here,
      // as Midi-QOL holds it.
      capped: leftOut(z.literal(true)),
      // From module 0.62.0, to an app that reads inFoundry 3, on a use finished in Foundry: the
      // game makes it only at someone, as Midi-QOL's own transformations.
      someone: leftOut(z.literal(true)),
    }),
    // From module 0.21.0, for an enchant activity.
    enchant: enchantSchema,
    // From module 0.54.0, for a summon activity.
    summon: summonSchema,
    // From module 0.59.0, for a transformation with a choice.
    transform: transformSchema,
    spends: spendsSchema,
    // From module 0.58.0: used from here as it is, its card finished in Foundry.
    inFoundry: leftOut(z.literal(true)),
    // From module 0.61.0: the one creature a transformation used as it is turns into, by name; a
    // malformed one left out, the use read as before.
    form: leftOut(z.string().trim().min(1).max(200)),
    // From module 0.59.0: the spell slot an activity of anything but a spell spends.
    spellSlot: leftOut(slotSpendSchema),
    // From module 0.61.0: the spell slot an activity of anything but a spell gives back.
    slotBack: leftOut(slotBackSchema),
  })
  .nullable()
  .optional()
  .catch(null)
  // A use not marked `inFoundry` is used in Foundry where its kind isn't one the app uses itself,
  // and so is an enchant activity that can't say what it enchants, a summon activity that can't say
  // what it summons, and a transformation, but from module 0.59.0 one that says what it offers. One
  // marked is used from here as it is: from module 0.58.0 a summoning or a transformation, and from
  // module 0.61.0 an activity of any kind, an enchantment with no `enchant` among them.
  .transform(use =>
    use &&
    !use.inFoundry &&
    (!USE_KINDS.has(use.type) ||
      (use.type === 'enchant' && !use.enchant) ||
      (use.type === 'summon' && !use.summon) ||
      (use.type === 'transform' && !use.transform))
      ? null
      : use,
  )
  // A slot given back is never said beside one spent: such a use is read as spending it alone.
  .transform(use => {
    if (!use) return use
    const { slotBack, ...spending } = use
    return slotBack && use.spellSlot ? spending : use
  })

const usesSchema: z.ZodType<SheetUses | null> = orNull(
  z.looseObject({
    value: z.number(),
    max: z.number(),
    recovery: nullableString,
    // From module 0.29.0: which counter they are, and whether they're spent directly from here.
    counter: leftOut(counterSchema),
    spendable: leftOut(z.literal(true)),
    // From module 0.36.0: the lowest d6 that recharges them, for uses that recharge.
    recharge: leftOut(z.int().min(2).max(6)),
  }),
)

/**
 * A level a spell an item casts may be cast at, from module 0.20.0: 1 to 9, with how many of the
 * item's uses it spends there, if counted, and whether fewer are left.
 */
const castLevelSchema: z.ZodType<SheetCastLevel> = z.looseObject({
  level: z.int().min(1).max(9),
  charges: orNull(z.int().min(0)),
  short: z.boolean().catch(false),
})

/**
 * One way a check an activity asks for may be made, from module 0.21.0: an ability check, or a
 * skill's or a tool's, which names its skill or tool, and only they do; and its bonus, the tool's
 * own plus the activity's, a whole number, where it has one.
 */
const checkOptionSchema: z.ZodType<SheetCheckOption> = z
  .looseObject({
    type: z.enum(['check', 'skill', 'tool']),
    ability: abilityId,
    key: checkKey.optional(),
    bonus: leftOut(z.int().min(-99).max(99)),
  })
  .refine(option => (option.type === 'check') === (option.key === undefined))

/**
 * The check an activity asks for, from module 0.21.0: one to ten ways to make it, each skill, tool
 * or ability once, the first kept, malformed ones dropped; its DC, if it has one; and whether it's
 * the character's own to make. Left out where it can't be read, so that the activity is only used.
 */
const checkSchema: z.ZodType<SheetCheck | undefined> = leftOut(
  z.looseObject({
    checks: listOf(checkOptionSchema)
      .transform(options => {
        const seen = new Set<string>()
        return options.filter(({ type, ability, key }) => {
          const id = `${type}:${key ?? ability}`
          if (seen.has(id)) return false
          seen.add(id)
          return true
        })
      })
      .refine(options => options.length > 0 && options.length <= MAX_CHECKS),
    dc: orNull(z.int().min(1).max(99)),
    own: z.boolean().catch(false),
  }),
)

/**
 * What using an activity that uses another spends of its uses, from module 0.21.0, and whether
 * that many are left. Left out where it can't be read.
 */
const forwardSchema: z.ZodType<SheetForward | undefined> = leftOut(
  z.looseObject({
    charges: orNull(z.int().min(0)),
    short: z.boolean().catch(false),
  }),
)

/** Are a cast's levels each above the last, the first the level it's cast at by default? */
function castLevelsFrom(levels: { level: number }[], level: number): boolean {
  return (
    levels[0]?.level === level &&
    levels.every(
      (entry, index) => index === 0 || entry.level > levels[index - 1].level,
    )
  )
}

/**
 * One of damage on its own's plans, from module 0.41.0: named by the picks that change its dice, a
 * slot's level above the spell's own, an attack mode, an ammunition's id, with its dice, and a
 * critical hit's where one is allowed.
 */
const aloneChoiceSchema: z.ZodType<AloneChoicePlan> = z.object({
  level: z.int().min(1).max(9).optional(),
  attackMode: z.string().regex(ATTACK_MODE).optional(),
  ammunition: z.string().min(1).max(64).optional(),
  normal: damagePreviewSchema,
  critical: damagePreviewSchema.nullable(),
})

/** What an action rolls, and what it's used through in the game. */
const rollFields = {
  toHit: nullableNumber,
  // From module 0.11.0: the attack activity the bonus to hit is for.
  attackId: z.string().nullable().optional().catch(null),
  // From module 0.12.0.
  activity: useSchema,
  attackModes: z
    .array(z.looseObject({ value: z.string().min(1), label: z.string() }))
    .nullable()
    .optional()
    .catch(null),
  ammunition: z
    .array(
      z.looseObject({
        id: z.string().min(1),
        name: z.string(),
        quantity: z.number().catch(0),
      }),
    )
    .nullable()
    .optional()
    .catch(null),
  save: orNull(z.object({ ability: z.string(), dc: nullableNumber })),
  damage: listOf(
    z.looseObject({
      formula: z.string(),
      type: nullableString,
      healing: z.boolean().catch(false),
    }),
  ),
  // From module 0.36.0: its damage on its own, as the game would roll it, and as a critical hit's
  // where one is allowed; left out where it can't be read, so that it can't go alone.
  tableDamage: leftOut(
    z
      .object({
        normal: damagePreviewSchema,
        critical: damagePreviewSchema.nullable(),
        // From module 0.41.0, to an app that says `aloneChoices`: the plans that differ from those,
        // as many as 64; left out where they can't be read, so that the row rolls as before.
        choices: leftOut(z.array(aloneChoiceSchema).max(MOST_ALONE_CHOICES)),
        // From module 0.41.0: what spending its use would spend; left out where it can't be read.
        spends: leftOut(z.array(z.enum(ALONE_SPENDS))),
      })
      .nullable(),
  ),
  // From module 0.14.0: false for a spell's activity that spends no slot; anything else spends one.
  consumesSlot: z.boolean().optional().catch(true),
  // From module 0.61.0, to an app that reads it: the level a held spell's later part is used at.
  heldAt: leftOut(slotLevelSchema),
  // From module 0.15.0: how a spell an item casts is cast, for a Cast activity.
  cast: z
    .looseObject({
      level: z.number().catch(0),
      concentration: z.boolean().catch(false),
      charges: nullableNumber,
      short: z.boolean().catch(false),
      text: textRef.optional(),
      // From module 0.20.0: the levels it may be cast at, with what each spends; left out where
      // malformed, as where any isn't one, there are fewer than two or more than nine.
      levels: leftOut(z.array(castLevelSchema).min(2).max(9)),
    })
    // Levels out of order, or not from its own, are left out too, the rest kept.
    .transform(({ levels, ...cast }) =>
      levels && castLevelsFrom(levels, cast.level) ? { ...cast, levels } : cast,
    )
    .nullable()
    .optional()
    .catch(null),
  // From module 0.15.0: the kind of action it takes, where it takes one, such as "bonus".
  activationType: z.string().nullable().optional().catch(null),
  // From module 0.16.0: whom an area attack is made at, such as a breath weapon's.
  attackArea: z
    .looseObject({
      count: orNull(z.int().positive()),
      perLevel: z
        .int()
        .positive()
        .nullable()
        .optional()
        .catch(null)
        .transform(perLevel => perLevel ?? null),
      affects: nullableString,
      // From module 0.56.0, to an app that sends more: the game takes no more than its count here,
      // as Midi-QOL holds it.
      capped: leftOut(z.literal(true)),
    })
    .nullable()
    .optional()
    .catch(null),
  // From module 0.16.0: a utility activity's own formula, and what it's called.
  rollFormula: z
    .looseObject({
      formula: z.string().min(1).max(500),
      name: nullableString,
    })
    .nullable()
    .optional()
    .catch(null),
  // From module 0.17.0: for a Cast, the id of the Spells tab's copy of its spell.
  spellId: z.string().min(1).max(64).nullable().optional().catch(null),
  // From module 0.21.0: the check an activity asks for, and what one that uses another spends.
  check: checkSchema,
  forward: forwardSchema,
  // From module 0.32.0: dnd5e gives its attack Elven Accuracy.
  elvenAccuracy: leftOut(z.literal(true)),
}

/**
 * What an activity says of itself, from module 0.17.0: how long what it does lasts, what a
 * reaction is taken in answer to, and under dnd5e 6, its own description.
 */
const activityFields = {
  duration: nullableString.optional(),
  trigger: nullableString.optional(),
  text: textRef.optional(),
}

/**
 * Each of an item's activities, for an item with more than one, from module 0.14.0: what each is
 * called, its kind, and what it does, as an action does.
 */
const activitiesSchema: z.ZodType<SheetActivity[] | undefined> = listOf(
  z.looseObject({
    id: z.string().min(1),
    name: z.string(),
    type: z.string().catch(''),
    activation: nullableString,
    range: nullableString,
    target: nullableString,
    ...rollFields,
    uses: usesSchema,
    ...activityFields,
  }),
).optional()

/**
 * What a spell, feature or inventory item rolls, as an action does, from module 0.13.0, for one
 * that rolls or is used through anything. Left out, as sent, for one that doesn't, and by earlier
 * modules, so that it reads as it did.
 */
const itemRollFields = {
  toHit: rollFields.toHit.optional(),
  attackId: rollFields.attackId,
  activity: rollFields.activity,
  attackModes: rollFields.attackModes,
  ammunition: rollFields.ammunition,
  save: rollFields.save.optional(),
  damage: rollFields.damage.optional(),
  // From module 0.36.0, for one whose damage may go on its own.
  tableDamage: rollFields.tableDamage,
  consumesSlot: rollFields.consumesSlot,
  // From module 0.61.0, for a held spell's later part.
  heldAt: rollFields.heldAt,
  attackArea: rollFields.attackArea,
  rollFormula: rollFields.rollFormula,
  // From module 0.15.0, for a Cast, how its spell is cast; and from 0.17.0, its description.
  cast: rollFields.cast,
  spellId: rollFields.spellId,
  // From module 0.21.0, for a check activity, and one that uses another.
  check: rollFields.check,
  forward: rollFields.forward,
  // From module 0.32.0, for an attack dnd5e gives Elven Accuracy.
  elvenAccuracy: rollFields.elvenAccuracy,
  activities: activitiesSchema,
}

/**
 * How a feature or inventory item that rolls is used, as an action has it, from module 0.13.0; and
 * what it rolls. Left out, as sent, for one that rolls nothing.
 */
const usageFields = {
  range: nullableString.optional(),
  target: nullableString.optional(),
  concentration: z.boolean().catch(false).optional(),
  ...itemRollFields,
}

const featureSchema: z.ZodType<SheetFeature> = z.looseObject({
  id: z.string(),
  name: z.string(),
  img: nullableString,
  kind: nullableString,
  requirements: nullableString,
  activation: nullableString,
  passive: z.boolean().catch(false),
  // As an item's: from module 0.29.0 its counter and whether it's spendable, and from 0.36.0 the d6
  // that recharges it, each left out where it can't be read.
  uses: usesSchema,
  ...usageFields,
  // From module 0.21.0.
  enchantments: enchantmentsSchema,
  text: textRef,
})

/**
 * The item a spell is cast from, such as a wand. Left out, as sent, by modules before 0.8.2, so
 * that a sheet from one reads as it did; null for one that can't be read.
 */
const castFromSchema: z.ZodType<SheetCastFrom | null | undefined> = z
  .object({
    id: z.string(),
    name: z.string(),
    // From module 0.16.0: false for a spell the item can't cast now, and whether it needs attuning.
    usable: z.boolean().optional().catch(true),
    attune: z.boolean().optional().catch(false),
  })
  .nullable()
  .optional()
  .catch(null)

const itemFields = {
  id: z.string(),
  name: z.string(),
  img: nullableString,
  type: z.string().catch(''),
  quantity: z.number().catch(1),
  weight: orNull(z.object({ value: z.number(), units: z.string().catch('') })),
  price: nullableString,
  equipped: orNull(z.boolean()),
  attunement: orNull(z.enum(['required', 'optional'])),
  attuned: z.boolean().catch(false),
  uses: usesSchema,
  rarity: nullableString,
  properties: z.array(z.string()).catch([]),
  identified: z.boolean().catch(true),
  activation: nullableString.optional(),
  ...usageFields,
  // From module 0.21.0.
  enchantments: enchantmentsSchema,
  text: textRef,
}

const itemSchema: z.ZodType<SheetItem> = z.looseObject(itemFields)

// A container holds items, and containers that hold their own.
const containerSchema: z.ZodType<SheetContainer> = z.lazy(() =>
  z.looseObject({
    ...itemFields,
    capacity: orNull(
      z.object({
        value: z.number(),
        max: z.number(),
        units: z.string().catch(''),
      }),
    ),
    contents: orNull(z.array(z.unknown())).transform(entries =>
      entries === null
        ? null
        : entries.flatMap(value => {
            const schema =
              (value as { type?: unknown } | null)?.type === 'container'
                ? containerSchema
                : itemSchema
            const parsed = schema.safeParse(value)
            return parsed.success ? [parsed.data] : []
          }),
    ),
  }),
)

const inventorySchema: z.ZodType<SheetInventory> = z
  .looseObject({
    sections: listOf(
      z.looseObject({
        id: z.string(),
        label: z.string(),
        items: listOf(itemSchema),
      }),
    ),
    containers: listOf(containerSchema),
    currency: listOf(
      z.looseObject({
        id: z.string(),
        label: z.string().catch(''),
        abbreviation: z.string().catch(''),
        value: z.number().catch(0),
        // From module 0.49.0: its rate, how many of it make one gp. None for a coin with no rate,
        // for one that isn't a number above 0, and from a module before it.
        conversion: orNull(z.number().positive()),
      }),
    ),
    encumbrance: orNull(
      z.looseObject({
        value: z.number(),
        max: nullableNumber,
        units: z.string().catch(''),
        encumbered: nullableNumber,
        heavilyEncumbered: nullableNumber,
      }),
    ),
    attunement: orNull(
      z.looseObject({ value: z.number(), max: nullableNumber }),
    ),
  })
  .catch({
    sections: [],
    containers: [],
    currency: [],
    encumbrance: null,
    attunement: null,
  })

const spellSchema: z.ZodType<SheetSpell> = z.looseObject({
  id: z.string(),
  name: z.string(),
  img: nullableString,
  level: z.number().catch(0),
  school: nullableString,
  components: nullableString,
  materials: nullableString,
  concentration: z.boolean().catch(false),
  ritual: z.boolean().catch(false),
  activation: nullableString,
  range: nullableString,
  duration: nullableString,
  target: nullableString,
  prepared: orNull(z.union([z.literal(0), z.literal(1), z.literal(2)])),
  uses: usesSchema,
  // From module 0.8.2.
  castFrom: castFromSchema,
  ...itemRollFields,
  // From module 0.21.0.
  enchantments: enchantmentsSchema,
  text: textRef,
})

const detailSchema: z.ZodType<SheetDetail> = z.looseObject({
  id: z.string(),
  label: z.string(),
  value: z.string(),
})

/** What an action does, as an action or one of an item's activities has it. */
const actionFields = {
  activation: nullableString,
  range: nullableString,
  target: nullableString,
  ...rollFields,
  uses: usesSchema,
}

const actionSchema: z.ZodType<SheetAction> = z.looseObject({
  id: z.string(),
  name: z.string(),
  img: nullableString,
  type: z.string().catch(''),
  ...actionFields,
  activities: activitiesSchema,
  // From module 0.15.0: the activity an item is listed for in a section, where it isn't its first.
  activityName: z.string().nullable().optional().catch(null),
  // From module 0.15.0: an item used up rather than kept.
  consumable: z.boolean().optional().catch(false),
  level: nullableNumber,
  // From module 0.8.2.
  castFrom: castFromSchema,
  concentration: z.boolean().catch(false),
  identified: z.boolean().catch(true),
  // From module 0.21.0: the enchantments on its item.
  enchantments: enchantmentsSchema,
  text: textRef,
})

const effectSchema: z.ZodType<SheetEffect> = z.looseObject({
  id: z.string(),
  name: z.string(),
  img: nullableString,
  source: nullableString,
  duration: nullableString,
  disabled: z.boolean().catch(false),
  // From module 0.39.0: what its player may do to it from here, where the campaign lets them.
  // Anything else, such as an unknown op or more than three, is read as unsaid, so no control.
  ops: leftOut(z.array(z.enum(EFFECT_OPS)).max(3)),
  text: textRef,
})

/** A tool the character has, with what rolling it takes, as a skill has. */
const toolFields = {
  id: z.string(),
  name: z.string(),
  ability: nullableString,
  total: z.number(),
  passive: nullableNumber,
  proficiency: z.number().catch(0),
  mode: rollMode,
}

/** A favorite, by its type. One of a type a later module adds is dropped, as one malformed is. */
const favoriteSchema: z.ZodType<SheetFavorite> = z.discriminatedUnion('type', [
  z.looseObject({
    type: z.literal('item'),
    id: z.string(),
    itemType: z.string().catch(''),
    name: z.string(),
    img: nullableString,
  }),
  z.looseObject({
    type: z.literal('activity'),
    id: z.string(),
    itemId: z.string(),
    itemType: z.string().catch(''),
    itemName: z.string().catch(''),
    name: z.string(),
    img: nullableString,
    ...actionFields,
    ...activityFields,
  }),
  z.looseObject({
    type: z.literal('effect'),
    id: z.string(),
    name: z.string(),
    img: nullableString,
    disabled: z.boolean().catch(false),
    suppressed: z.boolean().catch(false),
  }),
  z.looseObject({
    type: z.literal('skill'),
    id: z.string(),
    name: z.string().catch(''),
  }),
  z.looseObject({ type: z.literal('tool'), ...toolFields }),
  z.looseObject({
    type: z.literal('slots'),
    id: z.string(),
    name: z.string(),
    value: z.number(),
    max: z.number(),
    level: nullableNumber,
  }),
  z.looseObject({
    type: z.literal('resource'),
    id: z.string(),
    name: z.string(),
    uses: usesSchema,
    // From module 0.23.0, the feature it stands for. One malformed is as good as none: the app
    // finds the feature by name, and keeps the favorite.
    itemId: leftOut(z.string().nullable()),
  }),
])

/** A pool of an NPC's, such as its legendary actions, as dnd5e prepares it; none if malformed. */
const poolSchema = orNull(z.object({ value: z.number(), max: z.number() }))

/**
 * What an NPC's sheet says of it as a creature, from module 0.36.0: its challenge rating, type,
 * size and alignment, whether it's important, its legendary actions and resistances, its lair and
 * its hit dice. A part that can't be read is none; the whole, where it isn't an object, is left
 * out, as for a character.
 */
const creatureSchema: z.ZodType<SheetCreature> = z.looseObject({
  cr: nullableNumber,
  type: nullableString,
  size: nullableString,
  alignment: nullableString,
  important: z.boolean().catch(false),
  legendary: poolSchema,
  resistance: poolSchema,
  lair: orNull(
    z.object({ inside: z.boolean().catch(false), initiative: nullableNumber }),
  ),
  hitDice: orNull(
    z.object({
      denomination: z.string().regex(HIT_DIE),
      value: z.number(),
      max: z.number(),
    }),
  ),
})

/**
 * What a character is transformed into now, from module 0.40.0, where its sheet is the form's: its
 * kind, the source creature's name, picture and statistics, the known form it was taken as, its
 * hours and the whole minutes left, whether its AC is Circle of the Moon's floor, and which of its
 * numbers are the beast's. A kind this app doesn't know reads as another transformation, and hours
 * or minutes it can't read as none, so no Return is offered for them; the whole, with no name, is
 * left out, as `creature`.
 */
const formSchema: z.ZodType<SheetForm> = z.looseObject({
  kind: z.enum(['wildShape', 'other']).catch('other'),
  name: z.string().min(1),
  img: nullableString,
  size: nullableString,
  cr: nullableNumber,
  type: nullableString,
  profile: orNull(z.string().regex(PROFILE_ID)),
  hours: orNull(z.int().positive()),
  minutesLeft: orNull(z.int().min(0)),
  flooredAc: z.boolean().catch(false),
  beast: z
    .object({
      abilities: listOf(abilityId),
      saves: listOf(abilityId),
      skills: listOf(checkKey),
    })
    .catch({ abilities: [], saves: [], skills: [] }),
})

/** How many known forms a druid may have, the highest CR, and whether a Fly Speed is allowed. */
const formLimitsSchema = z.object({
  count: z.int().min(0),
  cr: z.number().min(0),
  fly: z.boolean(),
})

/**
 * One of a druid's known forms, from module 0.40.0, by its profile's id: one from the campaign's
 * compendiums, or from module 0.54.0 one from anywhere its players could use in Foundry (`pool`),
 * with its statistics, once loaded, and whether it fits the rules for her now, or not found; any
 * other by its name alone, and from module 0.54.0 why (`why`). A part that can't be read is none;
 * whether it fits, or was found, read as not, so it's never offered for it. One with no id is left
 * out. One with no name is kept, nameless: dnd5e writes none for a form dropped on her Wild Shape
 * in Foundry, and the game counts it among her known forms all the same, so a place it fills is
 * never offered here as empty.
 */
const knownFormSchema: z.ZodType<KnownForm> = z.looseObject({
  id: z.string().regex(PROFILE_ID),
  name: z.string().catch(''),
  pool: z.boolean().catch(false),
  uuid: leftOut(z.string().min(1)),
  img: nullableString.optional(),
  size: nullableString.optional(),
  cr: nullableNumber.optional(),
  ac: nullableNumber.optional(),
  speeds: leftOut(z.array(z.string()).max(10)),
  attack: z
    .object({
      name: z.string(),
      toHit: nullableNumber,
      damage: nullableString,
    })
    .nullable()
    .optional()
    .catch(null),
  fits: z.boolean().optional().catch(false),
  found: z.boolean().optional().catch(false),
  why: leftOut(z.enum(KNOWN_FORM_WHYS)),
})

/**
 * A 2024 druid's Wild Shape, from module 0.40.0: its row, its uses, what the rules allow her now,
 * what a change gives, her known forms, whether a replacement is free, and the last ending. Uses or
 * limits that can't be read are none, so nothing is offered for them; an ending it can't read is
 * none; the whole, with no row, is left out.
 */
const wildShapeSchema: z.ZodType<SheetWildShape> = z.looseObject({
  item: z.string().min(1),
  uses: z
    .object({ value: z.number(), max: z.number() })
    .catch({ value: 0, max: 0 }),
  level: z.number().catch(0),
  circle: orNull(z.literal('moon')),
  limits: formLimitsSchema.catch({ count: 0, cr: 0, fly: false }),
  hours: z.number().catch(0),
  temp: z.number().catch(0),
  acFloor: nullableNumber,
  known: listOf(knownFormSchema),
  swap: z.boolean().catch(false),
  resurgence: z.boolean().catch(false),
  ended: orNull(
    z.object({
      form: z.string(),
      why: z.enum(['app', 'time', 'hp', 'incapacitated', 'foundry']),
      at: z.number(),
      formId: z.string(),
    }),
  ),
})

/**
 * A die one of the character's effects adds to its d20 rolls, or takes from them, from module
 * 0.42.0: named by its spell or item, by its effect as the sheet names it, never a d20, and on
 * at most 60 rolls, each of a kind, or one by its key, as the module writes them; and from module
 * 0.42.1, `offer`: a die the game doesn't add, which the player may add once the roll fails; its
 * `effect` is what adding it uses up. Only with the keys module 0.42.1 writes: one with any other,
 * such as a later module's mark of a die the game doesn't add itself, may mean something this app
 * can't tell, so it isn't read as a die the game adds, and is dropped.
 */
const effectDieSchema: z.ZodType<SheetEffectDie> = z.strictObject({
  name: z.string().min(1).max(100),
  effect: z.string().regex(EFFECT_ID),
  faces: z.literal(EFFECT_DIE_FACES),
  count: z.int().min(1).max(MAX_DICE),
  sign: z.union([z.literal(1), z.literal(-1)]),
  on: z.array(z.string().regex(EFFECT_TOKEN)).min(1).max(60),
  offer: z.literal(true).optional(),
})

/**
 * The dice the character's effects add to its d20 rolls, from module 0.42.0, at most 10: each read
 * on its own, so that one that can't be read is dropped, and the rest still asked for; none where
 * none can be, or the list itself can't be read, when the game rolls them all.
 */
const effectDiceSchema: z.ZodType<SheetEffectDie[] | undefined> = leftOut(
  z
    .array(z.unknown())
    .max(MOST_EFFECT_DICE)
    .transform(entries => {
      const dice = entries.flatMap(entry => {
        const parsed = effectDieSchema.safeParse(entry)
        return parsed.success ? [parsed.data] : []
      })
      return dice.length > 0 ? dice : undefined
    }),
)

// A sheet that can't be read is dropped rather than failing the event that carries it. Its
// abilities and skills are read row by row, a row it can't read left out, but a sheet with no list
// of either is none; its classes likewise, no list read as none (v0.52.0).
const sheetSchema: z.ZodType<CharacterSheet | null | undefined> = z
  .looseObject({
    img: nullableString,
    level: nullableNumber,
    classes: listOf(
      z.looseObject({
        id: nullableString.optional(),
        identifier: nullableString.optional(),
        name: z.string(),
        levels: nullableNumber,
        subclass: nullableString,
        hitDice: z
          .object({
            die: z.string(),
            value: nullableNumber,
            max: nullableNumber,
          })
          .nullable()
          .optional()
          .catch(null),
      }),
    ),
    species: nullableString,
    background: nullableString,
    hp: z
      .object({
        value: z.number(),
        max: z.number().nullable(),
        temp: z.number().catch(0),
      })
      .nullable()
      .optional()
      .catch(null),
    ac: nullableNumber,
    proficiency: nullableNumber,
    initiative: nullableNumber,
    speed: orNull(z.looseObject({ value: z.number(), units: nullableString })),
    inspiration: z.boolean().catch(false),
    abilities: requiredListOf(
      z.looseObject({
        id: z.string(),
        label: z.string().catch(''),
        abbreviation: z.string().catch(''),
        score: nullableNumber,
        mod: z.number(),
        check: z.number(),
        save: z.number(),
        saveProficient: z.boolean().catch(false),
        checkMode: rollMode,
        saveMode: rollMode,
      }),
    ),
    skills: requiredListOf(
      z.looseObject({
        id: z.string(),
        label: z.string().catch(''),
        ability: z.string().catch(''),
        total: z.number(),
        passive: nullableNumber,
        proficiency: z.number().catch(0),
        mode: rollMode,
      }),
    ),
    // Sent from module 0.18.0, for the checks descriptions ask for; before, only favorites
    // named tools.
    tools: listOf(z.looseObject(toolFields)).optional(),
    // Sent from module 0.6.0.
    conditions: listOf(conditionSchema),
    // From module 0.29.0: each concentration, for its player to end. A malformed one is dropped.
    concentration: leftOut(
      z.looseObject({
        effects: listOf(
          z.looseObject({
            id: z.string().regex(DOCUMENT_ID),
            name: z.string().trim().min(1).max(200),
            item: orNull(z.string().regex(DOCUMENT_ID)),
            // From module 0.63.0, to an app that reads them: of a leveled spell, the level it was
            // cast at, where the game can tell, and which of its later parts spend a slot when it
            // isn't held, left out whole where one can't be read, so that none passes for free by
            // the spell's own data.
            level: leftOut(slotLevelSchema),
            spendsSlot: leftOut(z.array(z.string().min(1))),
          }),
        ),
      }),
    ),
    features: listOf(
      z.looseObject({
        id: z.string(),
        label: z.string(),
        text: textRef,
        features: listOf(featureSchema),
      }),
    ),
    effects: listOf(
      z.looseObject({
        id: z.string(),
        label: z.string(),
        effects: listOf(effectSchema),
      }),
    ),
    // Sent from module 0.7.0.
    inventory: inventorySchema,
    spellcasting: orNull(
      z.looseObject({
        ability: nullableString,
        dc: nullableNumber,
        attack: nullableNumber,
        classes: listOf(
          z.looseObject({
            name: z.string(),
            ability: nullableString,
            dc: nullableNumber,
            attack: nullableNumber,
            // From module 0.42.1: how many of the class's spells are prepared, of how many it may
            // prepare. Left out where it can't be read, rather than shown wrong.
            prepared: leftOut(
              z.object({
                value: z.int().min(0).max(999),
                max: z.int().min(0).max(999),
              }),
            ),
          }),
        ),
      }),
    ),
    spells: listOf(
      z.looseObject({
        id: z.string(),
        label: z.string(),
        slots: orNull(
          z
            // The level, from module 0.8.1.
            .object({
              value: z.number(),
              max: z.number(),
              level: nullableNumber.optional(),
            }),
        ),
        spells: listOf(spellSchema),
      }),
    ),
    traits: listOf(
      z.looseObject({
        id: z.string(),
        label: z.string(),
        values: z.array(z.string()).catch([]),
      }),
    ),
    // From module 0.16.0: the world's rules, which say how much a hit die gives back at least.
    rules: z.enum(['modern', 'legacy']).nullable().optional().catch(null),
    // From module 0.19.0: how the world rolls a critical hit's damage, for a description's, which
    // that module takes changed too; null where it can't say.
    critical: z
      .object({
        perDie: z.int().min(1).max(4),
        multiplyNumeric: z.boolean(),
        powerfulCritical: z.boolean(),
        altered: z.boolean(),
        // From module 0.20.0: how it throws the dice a critical hit adds; null where it can't say,
        // or where it says what this app doesn't know, the rule itself still read.
        bonusDice: z
          .enum(['rolled', 'maximized', 'ignored'])
          .nullable()
          .optional()
          .catch(null),
      })
      .nullable()
      .optional()
      .catch(null),
    deathSaves: orNull(z.object({ success: z.number(), failure: z.number() })),
    details: z
      .looseObject({
        about: listOf(detailSchema),
        personality: listOf(detailSchema),
        appearance: nullableString,
        xp: orNull(z.object({ value: z.number(), max: nullableNumber })),
        biography: textRef,
      })
      .catch({
        about: [],
        personality: [],
        appearance: null,
        xp: null,
        biography: null,
      }),
    // From module 0.36.0, for an NPC: what it is as a creature.
    creature: leftOut(creatureSchema),
    // From module 0.40.0, to an app that takes Wild Shape: what the character is transformed into
    // now, and a 2024 druid's Wild Shape.
    form: leftOut(formSchema),
    wildShape: leftOut(wildShapeSchema),
    // From module 0.42.0, under dnd5e: the dice its effects add to its d20 rolls, for its player
    // to type in, read only where the hello says `effectDice`.
    effectDice: effectDiceSchema,
    // Sent from module 0.8.0.
    actions: listOf(
      z.looseObject({
        id: z.string(),
        label: z.string(),
        actions: listOf(actionSchema),
      }),
    ),
    // Sent from module 0.9.0.
    favorites: listOf(favoriteSchema),
  })
  .nullable()
  .optional()
  .catch(null)

/** A size in bytes, as the module counts one; null where it can't be read. */
const byteCount = orNull(z.int().min(0))

/** Why the module held a sheet back, such as for its size; left out where it can't be read. */
const sheetWithheldSchema: z.ZodType<SheetWithheld | undefined> = leftOut(
  z.looseObject({
    reason: z.string().max(32),
    bytes: byteCount,
    limit: byteCount,
  }),
)

const characterSchema: z.ZodType<ConnectedCharacter> = z.looseObject({
  id: z.string(),
  name: z.string(),
  // Its portrait's path, or none where it can't be read, never kept as sent: every page that draws
  // the roster reads it as a string.
  img: nullableString.optional(),
  // From module 0.22.0, a sheet may come slim, which is made whole before it's read, so that it's
  // read, and kept, as the module built it. Absent from that module's hello, and kept absent.
  sheet: z.preprocess(expandSheet, sheetSchema),
  // From module 0.22.0: why its sheet is null, where the module held it back, such as for its
  // size. Left out where it can't be read.
  sheetWithheld: sheetWithheldSchema,
  // From module 0.26.0, in a hello's roster, and from 0.32.0 in an update too: whether its player
  // may enter its dice results here, as the module says from 0.32.0; always false before. Left
  // out, as sent, by an older module; false where it can't be read.
  manualDice: z.boolean().optional().catch(false),
})

/**
 * One of a campaign's Group actors, such as its party, from module 0.30.0: who may see it, by
 * campaign character, each with Observer or Owner on it in Foundry. Access that can't be read is
 * taken as no one's, never as more.
 */
const groupEntryFields = {
  id: z.string().regex(DOCUMENT_ID),
  uuid: z.string().max(200),
  name: z.string().max(500),
  img: nullableString,
  type: z.literal('group'),
  primary: z.boolean().catch(false),
  access: z
    .record(z.string().regex(DOCUMENT_ID), z.enum(['observer', 'owner']))
    .catch({}),
  // Sent in group.updated only, never in a hello's groups (the module's groupEntry), and read
  // wherever a group comes, so that none is kept as sent.
  sheetWithheld: sheetWithheldSchema,
}

const groupEntrySchema: z.ZodType<GroupEntry> = z.looseObject(groupEntryFields)

/**
 * One of a group's members: its name and portrait, and nothing else. Anything more is dropped, so
 * that nothing a later module sends of it, such as its hit points, is ever kept.
 */
const groupMemberSchema: z.ZodType<GroupMember> = z.object({
  id: z.string(),
  name: z.string(),
  img: nullableString,
  type: z.enum(['character', 'npc', 'vehicle']),
  character: z.boolean().catch(false),
})

/**
 * A group's sheet, made whole first where it comes slim, as a character's is: its members, its
 * descriptions by hash, and its stash, as a character's inventory is sent.
 */
const groupSheetSchema: z.ZodType<GroupSheet | null> = z.preprocess(
  expandSheet,
  z
    .looseObject({
      members: listOf(groupMemberSchema),
      description: z
        .looseObject({ full: textRef, summary: textRef })
        .catch({ full: null, summary: null }),
      inventory: inventorySchema,
    })
    .nullable(),
)

/** A name or label kept to this many characters: cut, never refused for its length. */
const cutTo = (most: number) =>
  z.string().transform(text => text.slice(0, most))

/**
 * One of a campaign's characters' companions, from module 0.36.0: its key, the campaign characters
 * it's a companion of, at least one, its kind, its actor, token and scene, its name, cut, and its
 * portrait, which costs the entry nothing where it can't be read, as what summoned it doesn't.
 */
const companionEntrySchema: z.ZodType<CompanionEntry> = z.looseObject({
  key: z.string().regex(COMPANION_KEY),
  of: z.array(z.string().regex(ACTOR_ID)).min(1).max(20),
  // From module 0.54.0 "constant" too: one the Gamemaster marked, with a token or without.
  kind: z.enum(['owned', 'summoned', 'constant']),
  actorId: z.string().regex(ACTOR_ID),
  tokenId: z.string().regex(DOCUMENT_ID).nullable(),
  sceneId: z.string().regex(DOCUMENT_ID).nullable(),
  uuid: z.string().max(200),
  name: cutTo(200),
  img: orNull(z.string().max(2000)),
  summon: orNull(
    z.looseObject({
      itemId: z.string().regex(DOCUMENT_ID),
      item: cutTo(200),
      activityId: orNull(z.string().regex(DOCUMENT_ID)),
    }),
  ),
  sheetWithheld: sheetWithheldSchema,
  // From module 0.51.0, to an app that reads companions on every scene: whether it's on another
  // scene than the active one. Left out where it can't be read.
  away: leftOut(z.boolean()),
  // From module 0.54.0, a constant companion's only: whether a token of it is on a scene. Left out
  // where it can't be read.
  placed: leftOut(z.boolean()),
})

/**
 * A campaign's companions, as the module lists them: one that can't be read is dropped, as is one
 * listed again under the same key, and no more than the most a list holds are kept.
 */
const companionsSchema: z.ZodType<CompanionEntry[]> = listOf(
  companionEntrySchema,
).transform(entries =>
  entries
    .filter(
      (entry, index) =>
        entries.findIndex(({ key }) => key === entry.key) === index,
    )
    .slice(0, MOST_COMPANIONS),
)

const rollSchema: z.ZodType<RollSummary> = z.looseObject({
  formula: z.string().catch(''),
  total: orNull(z.number()),
  dice: z
    .array(
      z.looseObject({
        faces: orNull(z.number()),
        results: z
          .array(z.object({ result: z.number(), active: z.boolean() }))
          .catch([]),
      }),
    )
    .catch([]),
  // What marks a roll, each left out where it doesn't apply, or can't be read: the class it has
  // always had, with dnd5e's advantage, disadvantage, critical, fumble and damage type, and from
  // module 0.28.0, what it says of damage and attacks.
  class: leftOut(z.string().max(100)),
  advantage: leftOut(z.boolean()),
  disadvantage: leftOut(z.boolean()),
  critical: leftOut(z.boolean()),
  fumble: leftOut(z.boolean()),
  damageType: leftOut(z.string()),
  damage: leftOut(z.literal(true)),
  damageLabel: leftOut(z.string().trim().min(1).max(64)),
  section: leftOut(z.enum(['damage', 'bonus', 'other'])),
  flavor: leftOut(z.string().trim().min(1).max(100)),
  attack: leftOut(z.literal(true)),
})

/** The most characters a save's outcome is said to be seen by: more than any campaign has. */
const MAX_READERS = 200

/** Someone a message was aimed at: their name, and what came of it, where players see it. */
const targetSchema: z.ZodType<Dnd5eTarget> = z.looseObject({
  name: z.string(),
  ac: z.number().nullable().optional().catch(null),
  uuid: leftOut(z.string().min(1).max(500)),
  // From module 0.29.0, where players see them in Foundry.
  outcome: leftOut(z.enum(['hit', 'miss'])),
  save: leftOut(z.enum(['success', 'failure'])),
})

/**
 * A save or check a message is the roll of: whose, and whether it succeeded, where players see it.
 * A readers list that can't be read drops it all, rather than show its outcome to everyone.
 */
const rollOutcomeSchema: z.ZodType<Dnd5eSave> = z.looseObject({
  target: z.string().min(1).max(500),
  outcome: leftOut(z.enum(['success', 'failure'])),
  readers: z.array(z.string()).max(MAX_READERS).optional(),
})

const dnd5eSchema: z.ZodType<Dnd5eMessageData | null> = orNull(
  z.looseObject({
    messageType: nullableString,
    roll: orNull(z.looseObject({})),
    item: orNull(
      z.looseObject({ name: nullableString, type: nullableString.optional() }),
    ),
    activity: orNull(
      z.looseObject({ name: nullableString, type: nullableString }),
    ),
    // From module 0.30.0, one that can't be read drops only itself, not the others with it.
    targets: listOf(targetSchema),
    originatingMessage: nullableString.optional(),
    // From module 0.29.0, on a save rolled from dnd5e's card: whose, and whether it succeeded; and
    // from module 0.30.0, on a save from anywhere.
    save: leftOut(rollOutcomeSchema),
    // From module 0.30.0, the same of an ability, skill or tool check.
    check: leftOut(rollOutcomeSchema),
  }),
)

/** What an ask says besides what it asks for: its DC, and what asks for it. */
const askFields = {
  dc: leftOut(z.int().min(1).max(99)),
  label: leftOut(z.string().trim().max(200)).transform(
    label => label || undefined,
  ),
}

/**
 * One way a check the table is asked for may be made: an ability check, or a skill's or a tool's,
 * each with the ability it's made with; a skill's names its skill, a tool's its tool, and only
 * they do. A tool's name is the game's, where it says.
 */
const askedCheckSchema: z.ZodType<AskedCheck> = z
  .object({
    type: z.enum(['check', 'skill', 'tool']),
    ability: abilityId,
    skill: checkKey.optional(),
    tool: checkKey.optional(),
    name: leftOut(z.string().trim().max(100)).transform(
      name => name || undefined,
    ),
  })
  .refine(
    check =>
      (check.type === 'skill') === (check.skill !== undefined) &&
      (check.type === 'tool') === (check.tool !== undefined),
  )

/**
 * The saving throw a roll request card asks the table for, from module 0.17.0: one the Gamemaster
 * posted from a description, or one a player asked for from the app; or from module 0.18.0, the
 * check. Its abilities are any the game has, by key, never a name any object answers to, as are its
 * skills' and tools' keys; its DC is there only where players may see it, and what asks for it,
 * such as an item, is a name. Null for any other message, and for one that can't be read, which
 * then shows as its text, as one of a kind a later module adds does; absent from an older module,
 * whose cards are read from their buttons instead.
 */
const askSchema: z.ZodType<MessageAsk | null | undefined> = z
  .discriminatedUnion('type', [
    z
      .object({
        type: z.enum(['save', 'concentration']),
        abilities: z
          .array(abilityId)
          .max(MOST_ABILITIES)
          .transform(ids => [...new Set(ids)]),
        ...askFields,
      })
      .refine(ask => ask.type === 'concentration' || ask.abilities.length > 0),
    z.object({
      type: z.literal('check'),
      checks: z.array(askedCheckSchema).min(1).max(MAX_CHECKS),
      ...askFields,
    }),
  ])
  .nullable()
  .optional()
  .catch(null)

const messageSchema: z.ZodType<SerializedMessage> = z.looseObject({
  id: z.string(),
  type: z.string().catch('base'),
  timestamp: z.number(),
  speaker: z
    .looseObject({ alias: nullableString, actorId: nullableString })
    .catch({ alias: null, actorId: null }),
  author: orNull(z.looseObject({ id: z.string(), name: z.string() })),
  character: nullableString,
  title: nullableString,
  flavor: z.string().catch(''),
  text: z.string().catch(''),
  audience: z.looseObject({
    public: z.boolean(),
    characters: z.array(z.string()),
  }),
  rolls: z.array(rollSchema).catch([]),
  dnd5e: dnd5eSchema,
  // From module 0.17.0.
  ask: askSchema,
  // From module 0.23.0: the roll a message says the campaign's Gamemaster made here as a character.
  // Its author may write it, so it's only a claim, checked against the rolls handed over.
  gmRoll: leftOut(z.string().regex(/^[\w-]{1,64}$/)),
  // From module 0.36.0, to an app that reads companions: the listed companion that spoke it.
  companion: z.string().regex(COMPANION_KEY).nullable().optional().catch(null),
  // From module 0.36.0, to every app: a damage or healing card made on its own. A claim, as any
  // user may flag a message of theirs, shown only as words that apply nothing.
  alone: leftOut(z.literal(true)),
})

/**
 * What the module does for a campaign beyond sending its events. Features it can't describe are
 * taken as missing, as from a module before 0.10.0.
 */
const featuresSchema: z.ZodType<BridgeFeatures | null | undefined> = z
  .looseObject({
    rolls: z
      .looseObject({
        enabled: z.boolean().catch(false),
        kinds: z.array(z.string()).catch([]),
        reason: nullableString.optional().transform(reason => reason ?? null),
        // From module 0.13.0: whether players may change their damage, and whether they're
        // asked for the saves their game asks of them.
        modifiers: z.boolean().optional().catch(false),
        prompts: z.boolean().optional().catch(false),
        // From module 0.16.0: whether an area attack is made at the combatants its player picks.
        areaAttacks: z.boolean().optional().catch(false),
        // From module 0.21.0: whether a check an activity asks for, the player's own, is made
        // against it.
        activityChecks: z.boolean().optional().catch(false),
        // From module 0.21.0: whether more dice and another die change only a die damage adds,
        // never one it takes away, which its previews mark.
        signedDice: z.boolean().optional().catch(false),
        // From module 0.22.0: whether a use may be made at its user.
        selfTargets: z.boolean().optional().catch(false),
        // From module 0.23.0: whether a roll may say it's the Gamemaster's, made as the character
        // and marked as theirs.
        gmRolls: z.boolean().optional().catch(false),
        // From module 0.25.0: whether each of those rolls' results lists the messages it made.
        gmRollMessages: z.boolean().optional().catch(false),
        // From module 0.26.0: whether players may enter their own dice's results, where the
        // Manual Dice module is on.
        manualDice: z.boolean().optional().catch(false),
        // From module 0.27.0: whether what Midi-QOL asks of characters is asked here too.
        midiPrompts: z.boolean().optional().catch(false),
        // From module 0.41.0: whether damage on its own may name the slot, attack mode and
        // ammunition it's rolled with, and spend what its use would.
        aloneChoices: z.boolean().optional().catch(false),
        // From module 0.41.0: whether the saves the game asks of companions are asked here too, of
        // an app that says `companions: 2`.
        companionPrompts: z.boolean().optional().catch(false),
        // From module 0.42.0: whether a typed d20 roll's effects' dice are its player's where they
        // typed them, and whether a typed roll keeps the dice its player rerolled at the table.
        effectDice: z.boolean().optional().catch(false),
        keptRerolls: z.boolean().optional().catch(false),
        // From module 0.44.0: whether a typing player is asked for the dice the game rolls later
        // in their roll's run.
        diceAsks: z.boolean().optional().catch(false),
        // From module 0.56.0: whether a use or an area attack is made at more targets than its
        // count, for an app that says `moreTargets: 1`.
        moreTargets: z.boolean().optional().catch(false),
        // From module 0.61.0: whether the Gamemaster's seat lists a summoning's or
        // transformation's creatures and the creature chosen there is taken.
        gmCreatures: z.boolean().optional().catch(false),
        // From module 0.61.0: whether a use finished in Foundry takes the player's targets.
        asIsTargets: z.boolean().optional().catch(false),
        // From module 0.61.0: whether an area use's card in Foundry gets Place area for the
        // Gamemaster.
        areaCheck: z.boolean().optional().catch(false),
        // From module 0.64.0: whether an attack or a use may say that it counts on its spell being
        // held.
        heldUses: z.boolean().optional().catch(false),
      })
      .nullable()
      .optional()
      .catch(null),
    // From module 0.31.0: whether its players may move items and coins from here, apart from the
    // rolls.
    transfers: z
      .looseObject({
        enabled: z.boolean().catch(false),
        kinds: z.array(z.string()).catch([]),
        reason: nullableString.optional().transform(reason => reason ?? null),
        // From module 0.32.0: a party's things may be sent elsewhere by its Owner, and its coin
        // distributed.
        partySends: z.boolean().optional().catch(false),
        distribute: z.boolean().optional().catch(false),
        // From module 0.49.0: a character's coins may be handed out, a set amount to each of the
        // characters picked; and whether a giver short of a coin pays with its other coins.
        handOut: z.boolean().optional().catch(false),
        change: z.boolean().optional().catch(false),
        // From module 0.51.0: a hand-out may give to the campaign's parties too.
        handOutParties: z.boolean().optional().catch(false),
      })
      .nullable()
      .optional()
      .catch(null),
    // From module 0.33.0: whether an item may be removed from a character here, under dnd5e, with
    // no switch of its own.
    removals: z
      .looseObject({
        enabled: z.boolean().catch(false),
        kinds: z.array(z.string()).catch([]),
        reason: nullableString.optional().transform(reason => reason ?? null),
      })
      .nullable()
      .optional()
      .catch(null),
    // From module 0.34.0: whether journal notes are kept here, under any system, with no switch,
    // and which of the campaign's characters and parties have a journal of them in Foundry.
    notes: z
      .looseObject({
        enabled: z.boolean().catch(false),
        kinds: z.array(z.string()).catch([]),
        reason: nullableString.optional().transform(reason => reason ?? null),
        journals: z
          .array(
            z.object({
              kind: z.enum(['personal', 'party']),
              actorId: z.string().regex(ACTOR_ID),
            }),
          )
          .max(2000)
          .catch([]),
        // From module 0.35.0: it takes the app's orders of a group's notes, and says who changed a
        // journal in Foundry. Anything but a boolean is read as unsaid.
        orders: leftOut(z.boolean()),
        changes: leftOut(z.boolean()),
        // From module 0.44.0, under dnd5e: Tidy 5e Sheets, whether it's active, its version, null
        // where it isn't installed, and which characters hold its journal's entries. An odd one is
        // read as unsaid, as from a module before it.
        tidy: leftOut(
          z.looseObject({
            active: z.boolean(),
            version: z.string().max(100).nullable(),
            actors: z.array(z.string().regex(ACTOR_ID)).max(2000),
          }),
        ),
      })
      .nullable()
      .optional()
      .catch(null),
    // From module 0.36.0: the kinds a companion's rolls may be, and how companions enter
    // initiative, where anything but "after" is each its own roll.
    companions: leftOut(
      z.looseObject({
        kinds: z.array(z.string()).catch([]),
        initiative: z.enum(COMPANION_INITIATIVE).catch('own'),
        // From module 0.51.0: whether it lists companions on every scene, each with `away`.
        away: leftOut(z.boolean()),
        // From module 0.54.0: whether it lists the Gamemaster's constant companions.
        constant: leftOut(z.boolean()),
      }),
    ),
    // From module 0.37.0: whether favorites may be added and removed here, under dnd5e, with no
    // switch of its own; and from module 0.47.0 whether they're put in the order the app sends.
    // Anything but a boolean is read as unsaid.
    favorites: z
      .looseObject({
        enabled: z.boolean().catch(false),
        kinds: z.array(z.string()).catch([]),
        reason: nullableString.optional().transform(reason => reason ?? null),
        orders: leftOut(z.boolean()),
      })
      .nullable()
      .optional()
      .catch(null),
    // From module 0.38.0: whether the campaign takes dishes from the Magical Recipe Book, by its
    // own switch, under dnd5e, and which cookbook body versions it reads.
    dishes: z
      .looseObject({
        enabled: z.boolean().catch(false),
        kinds: z.array(z.string()).catch([]),
        reason: nullableString.optional().transform(reason => reason ?? null),
        versions: z.array(z.number().int()).max(20).catch([]),
      })
      .nullable()
      .optional()
      .catch(null),
    // From module 0.39.0: whether the campaign lets its players turn off, turn on and delete their
    // own characters' effects here, by its own switch, under dnd5e.
    effects: z
      .looseObject({
        enabled: z.boolean().catch(false),
        kinds: z.array(z.string()).catch([]),
        reason: nullableString.optional().transform(reason => reason ?? null),
      })
      .nullable()
      .optional()
      .catch(null),
    // From module 0.40.0: whether the campaign lets its players use Wild Shape here, by its own
    // switch, under dnd5e.
    wildShape: z
      .looseObject({
        enabled: z.boolean().catch(false),
        kinds: z.array(z.string()).catch([]),
        reason: nullableString.optional().transform(reason => reason ?? null),
      })
      .nullable()
      .optional()
      .catch(null),
    // From module 0.44.0: whether the campaign lets its players set hit points and temporary hit
    // points here, by its own switch, on by default, under dnd5e.
    hitPoints: z
      .looseObject({
        enabled: z.boolean().catch(false),
        kinds: z.array(z.string()).catch([]),
        reason: nullableString.optional().transform(reason => reason ?? null),
      })
      .nullable()
      .optional()
      .catch(null),
    // From module 0.49.0: whether the campaign lets its players add coins to their characters and
    // take them away here, by its own switch, on by default, under dnd5e; and whether a character
    // short of a coin pays with its other coins.
    coins: z
      .looseObject({
        enabled: z.boolean().catch(false),
        kinds: z.array(z.string()).catch([]),
        reason: nullableString.optional().transform(reason => reason ?? null),
        change: z.boolean().optional().catch(false),
      })
      .nullable()
      .optional()
      .catch(null),
    // From module 0.50.0: whether the campaign's players see how hurt other creatures in a fight
    // are, by its own switch, off by default, under dnd5e; and whether their hit points show too.
    health: z
      .looseObject({
        enabled: z.boolean().catch(false),
        reason: nullableString.optional().transform(reason => reason ?? null),
        hitPoints: z.boolean().optional().catch(false),
      })
      .nullable()
      .optional()
      .catch(null),
  })
  .nullable()
  .optional()
  .catch(null)

/** A journal page's revision, as the module computes one: 14 hexadecimal digits. */
const NOTE_REV = /^[\da-f]{14}$/

/**
 * One of a journal's notes as Foundry holds it, from module 0.34.0. The module sends only what
 * this takes (round 0.34.0 §2.8), as one that can't be read fails the whole event.
 */
const journalPageSchema: z.ZodType<JournalPage> = z
  .object({
    id: z.string().regex(NOTE_ID),
    role: z.enum(['chapter', 'entry']),
    chapter: z.string().regex(NOTE_ID).nullable(),
    title: z.string().min(1).max(MOST_NOTE_TITLE),
    format: z.union([z.literal(1), z.literal(2)]),
    markdown: z.string().max(MOST_NOTE_TEXT).optional(),
    html: z.string().max(MOST_NOTE_TEXT).optional(),
    cut: z.literal(true).optional(),
    secret: z.literal(true).optional(),
    createdAt: z.int().min(0),
    modifiedAt: z.int().min(0),
    modifiedBy: z.string().max(200),
    modifiedIn: z.enum(['app', 'foundry']),
    author: z
      .object({
        actorId: z.string().regex(ACTOR_ID).nullable(),
        gm: z.boolean(),
        name: z.string().max(200),
      })
      .nullable(),
    rev: z.string().regex(NOTE_REV),
  })
  // Its text in the form it's in, and a secret only on a page sent as HTML.
  .refine(page =>
    page.format === 2
      ? page.markdown !== undefined && page.secret === undefined
      : page.html !== undefined,
  )

/** A character's or a party's journal of notes as Foundry holds it, from module 0.34.0. */
const journalUpdatedSchema: z.ZodType<JournalUpdated> = z.looseObject({
  kind: z.enum(['personal', 'party']),
  actorId: z.string().regex(ACTOR_ID),
  journal: z
    .object({
      id: z.string().regex(DOCUMENT_ID),
      name: z.string().max(200),
      notes: z.array(journalPageSchema).max(MOST_NOTES),
      // From module 0.35.0, to an app that answers `notes: 2`: who last deleted or reordered a
      // page the app is sent, in Foundry, and when. An odd one is dropped, never the book.
      changed: leftOut(
        z.object({
          what: z.enum(['delete', 'order']),
          by: z.string().max(200),
          at: z.int().min(0),
        }),
      ),
    })
    .nullable(),
  withheld: z
    .discriminatedUnion('reason', [
      z.object({ reason: z.literal('private') }),
      z.object({
        reason: z.literal('tooLarge'),
        bytes: z.int().min(0),
        limit: z.int().min(0),
      }),
    ])
    .optional(),
})

/** A Tidy 5e Sheets journal entry's key: Tidy's own, 1 to 64 letters and digits. */
const TIDY_ID = /^[\dA-Za-z]{1,64}$/

/**
 * One of a character's Tidy 5e Sheets journal entries, from module 0.44.0, which sends only what
 * this takes, as one that can't be read fails the whole event: a Classic box by one of its five
 * keys.
 */
const tidyPageSchema: z.ZodType<TidyPage> = z
  .object({
    from: z.enum(TIDY_SOURCES),
    id: z.string().regex(TIDY_ID),
    title: z.string().max(MOST_NOTE_TITLE),
    html: z.string().max(MOST_NOTE_TEXT),
    cut: z.literal(true).optional(),
    secret: z.literal(true).optional(),
    sort: z.int().min(1),
    rev: z.string().regex(NOTE_REV),
  })
  .refine(
    page => page.from === 'journal' || Object.hasOwn(TIDY_CLASSIC, page.id),
  )

/**
 * A character's Tidy 5e Sheets journal as Foundry holds it, from module 0.44.0: its entries, or
 * held back as too large, its entries `[]`.
 */
const journalTidySchema: z.ZodType<JournalTidy> = z.looseObject({
  actorId: z.string().regex(ACTOR_ID),
  entries: z.array(tidyPageSchema).max(MOST_TIDY_ENTRIES),
  withheld: z
    .object({
      reason: z.literal('tooLarge'),
      bytes: z.int().min(0),
      limit: z.int().min(0),
    })
    .optional(),
})

/** What a prompt may be rolled with: an ability's key, such as "dex", or a skill's, as "ath". */
const promptKey = z.string().regex(/^[A-Za-z][\w-]{0,31}$/)

/** What every prompt says, whatever asks it. Its label is only shown. */
const promptFields = {
  id: z.string().regex(PROMPT_ID),
  actorId: z.string().min(1).max(64),
  messageId: z.string().min(1).max(64),
  dc: orNull(z.int().min(0).max(100)),
  label: z
    .string()
    .max(200)
    .nullable()
    .optional()
    .catch(null)
    .transform(label => label || null),
  openedAt: z.iso.datetime(),
  expiresAt: z.iso.datetime(),
}

/**
 * A saving throw a chat card asks of one of a campaign's characters, from module 0.13.0, read as it
 * was before Midi-QOL's: one without what it asks for can't be rolled, and anything else it says
 * is dropped. It says nothing of where it comes from.
 */
const cardPromptSchema: z.ZodType<GamePrompt> = z.object({
  ...promptFields,
  type: z.enum(['save', 'concentration']),
  abilities: z.array(promptKey).min(1).max(10),
  source: z.never().optional(),
})

/**
 * What Midi-QOL asks of one of a campaign's characters, from module 0.27.0, which says where it
 * comes from: a save or concentration check by its abilities, an ability check by its abilities,
 * or a skill check by its skills, and how Midi-QOL has each rolled. Advantage for one it doesn't
 * offer is dropped; anything else amiss fails it, as this app couldn't answer it as asked.
 */
const midiPromptSchema: z.ZodType<GamePrompt> = z
  .object({
    ...promptFields,
    type: z.enum(['save', 'concentration', 'check', 'skill']),
    abilities: z.array(promptKey).max(10),
    skills: z.array(promptKey).min(1).max(10).optional(),
    source: z.enum(PROMPT_SOURCES),
    advantage: z.record(z.string(), z.enum(['adv', 'dis'])).optional(),
    askedInFoundry: z.boolean().optional(),
  })
  .superRefine((prompt, context) => {
    const skill = prompt.type === 'skill'
    if (skill !== (prompt.skills !== undefined)) {
      context.addIssue({
        code: 'custom',
        path: ['skills'],
        message: 'A skill check, and only one, offers skills',
      })
    }
    if (!skill && prompt.abilities.length === 0) {
      context.addIssue({
        code: 'custom',
        path: ['abilities'],
        message: 'A save or ability check offers an ability',
      })
    }
  })
  .transform(prompt => {
    const offered = new Set(
      prompt.type === 'skill' ? prompt.skills : prompt.abilities,
    )
    return {
      ...prompt,
      advantage: Object.fromEntries(
        Object.entries(prompt.advantage ?? {}).filter(([key]) =>
          offered.has(key),
        ),
      ),
      askedInFoundry: prompt.askedInFoundry ?? false,
    }
  })

/**
 * What the game asks of one of a campaign's characters: what a chat card asks, as before, or what
 * Midi-QOL asks, which says where it comes from. One that says so is only ever read as Midi-QOL's.
 */
const promptSchema: z.ZodType<GamePrompt> = z.union([
  midiPromptSchema,
  cardPromptSchema,
])

/** A known form, as a Wild Shape command's result names it (module 0.40.0). */
const formRefSchema = z.object({
  id: z.string().regex(PROFILE_ID),
  name: z.string(),
  uuid: z.string(),
})

/**
 * A Beast the druid may learn, as the game lists them (module 0.40.0): one this app couldn't ask
 * for, by a uuid that isn't a compendium's Actor's, is left out.
 */
const beastSchema: z.ZodType<BeastEntry> = z.object({
  uuid: z.string().regex(FORM_UUID),
  name: z.string().min(1),
  img: nullableString,
  size: nullableString,
  cr: z.number(),
  ac: nullableNumber,
  speeds: z.array(z.string()).max(10).catch([]),
  known: z.boolean().catch(false),
})

/**
 * A creature a summoning by Challenge Rating may summon, as the game lists them (module 0.58.0):
 * one this app couldn't send back, by a uuid that isn't a compendium's Actor's, is left out.
 */
const summonCreatureSchema: z.ZodType<SummonCreature> = z.object({
  uuid: z.string().regex(FORM_UUID),
  name: z.string().min(1).max(200),
  img: nullableString,
  size: nullableString,
  type: nullableString,
  cr: z.number().min(0),
  ac: nullableNumber,
  speeds: z.array(z.string()).max(10).catch([]),
  source: z.string().max(200).catch(''),
})

/**
 * Which of a character's other coins went as its coins were taken away or handed out, from module
 * 0.49.0: by coin, a whole number of 1 or more each, of no more kinds than any world has. Its
 * counts may be far above what one command names, as where smaller coins pay for larger ones.
 */
const usedCoinsSchema = z
  .record(z.string().min(1).max(64), z.int().min(1))
  .refine(coins => Object.keys(coins).length <= 64)

/**
 * What became of a command; one without its id, or an outcome, can't be recorded. It's kept as
 * read, so only what the app shows is kept.
 */
const commandResultSchema: z.ZodType<CommandResult> = z.object({
  id: z.string().min(1).max(64),
  status: z.enum(['done', 'failed']),
  reason: z
    .string()
    .max(64)
    .nullable()
    .optional()
    .catch(null)
    .transform(value => value ?? null),
  error: z
    .string()
    .max(1000)
    .nullable()
    .optional()
    .catch(null)
    .transform(value => value ?? null),
  messageId: z
    .string()
    .max(64)
    .nullable()
    .optional()
    .catch(null)
    .transform(value => value ?? null),
  visible: z.boolean().catch(false),
  // For hit dice, every roll of every card they made, as many as a module adds to each.
  rolls: z.array(rollSchema).max(40).catch([]),
  // From module 0.11.0, for an attack.
  attack: z
    .object({
      critical: z.boolean().catch(false),
      fumble: z.boolean().catch(false),
      outcome: orNull(z.enum(['hit', 'miss'])),
      // From module 0.16.0, for an area attack: whether it hit each combatant picked.
      targets: leftOut(
        z
          .array(
            z.object({
              combatId: z.string().max(64),
              combatantId: z.string().max(64),
              outcome: orNull(z.enum(['hit', 'miss'])),
            }),
          )
          .max(MAX_USE_TARGETS),
      ),
    })
    .nullable()
    .optional()
    .catch(null),
  // From module 0.12.0, for a use; from module 0.61.0, of any kind a sheet's use is.
  use: z
    .object({ type: z.string().max(64) })
    .nullable()
    .optional()
    .catch(null),
  // From module 0.13.0, for a save the game asked for.
  outcome: z.enum(['success', 'failure']).nullable().optional().catch(null),
  // From module 0.16.0, for a hit die; from 0.20.0, for hit dice.
  healed: z.int().min(0).max(1_000_000).nullable().optional().catch(null),
  // From module 0.20.0, for hit dice.
  spent: z
    .object({
      count: z.int().min(1).max(MOST_HIT_DICE),
      made: z.int().min(0).max(MOST_HIT_DICE),
    })
    .nullable()
    .optional()
    .catch(null),
  // From module 0.21.0, for a use of an enchant activity, or an enchantment ended: the enchantment
  // applied and the one ended, each null where none was, or it can't be read.
  enchantment: z
    .object({
      enchanted: orNull(
        z.object({
          item: z.string().max(64),
          itemName: z.string().max(200),
          effect: z.string().max(64),
          profile: z.string().max(64),
          name: z.string().max(200),
        }),
      ),
      ended: orNull(
        z.object({
          item: z.string().max(64),
          itemName: z.string().max(200),
          effect: z.string().max(64),
          name: z.string().max(200),
        }),
      ),
    })
    .nullable()
    .optional()
    .catch(null),
  damage: damagePreviewSchema.nullable().optional().catch(null),
  // From module 0.25.0, for the Gamemaster's roll as a character: the ids of the chat messages it
  // made, which alone are marked as theirs. Anything else is ignored, as from an older module. Up
  // to 21 from module 0.53.0, to this app, which says it reads them (`gmRollMessages`); a longer
  // list is left out whole.
  messages: leftOut(
    z.array(z.string().min(1).max(64)).max(MAX_GM_ROLL_MESSAGES),
  ),
  // From module 0.31.0, for a move of items and coins: what moved, by ids and counts alone, never
  // a name. Anything else is left out, and the rest still read.
  transfer: leftOut(
    z.object({
      from: z.string().min(1).max(64),
      // None for a distribution, from module 0.32.0, which lists who was given a share in `among`.
      to: z.string().min(1).max(64).nullable(),
      items: z
        .array(
          z.object({
            id: z.string().min(1).max(64),
            quantity: z.int().min(1).max(MOST_MOVED),
            created: z.string().min(1).max(64).nullable(),
            stacked: z.string().min(1).max(64).nullable(),
          }),
        )
        .max(MOST_MOVED_ITEMS),
      currency: z
        .record(z.string().min(1).max(64), z.int().min(1).max(MOST_MOVED))
        // As many kinds of coin as a move may name.
        .refine(coins => Object.keys(coins).length <= 10)
        .nullable(),
      // A distribution's characters that were given their share, in order (module 0.32.0).
      among: z.array(z.string().min(1).max(64)).max(MOST_AMONG).optional(),
      // A hand-out's characters that were given its coins, in order (module 0.49.0): `currency` is
      // then what each was given, never the total; and which of the giver's other coins went.
      each: z.array(z.string().min(1).max(64)).max(MOST_AMONG).optional(),
      used: leftOut(usedCoinsSchema.nullable()),
    }),
  ),
  // From module 0.33.0, for an item removed: it, and how many of its stack, where it changed.
  removed: leftOut(
    z.object({
      item: z.string().min(1).max(64),
      quantity: z.int().min(0).max(MOST_MOVED),
    }),
  ),
  // From module 0.37.0, for a favorite added or removed: whether it's one of the character's
  // favorites now.
  favorited: leftOut(z.boolean()),
  // From module 0.38.0, for a dish from the Magical Recipe Book: its card in Foundry, and whether
  // it's decided.
  dish: leftOut(
    z.object({
      card: z.string().max(64).nullable(),
      state: z.enum(['waiting', 'applied', 'dismissed']),
    }),
  ),
  // From module 0.39.0, for one of the character's own effects turned off, on or deleted: the
  // effect, whether it's off now, null once deleted, and whether it was deleted.
  effect: leftOut(
    z
      .object({
        id: z.string().regex(EFFECT_ID),
        disabled: z.boolean().nullable(),
        deleted: z.boolean(),
      })
      .nullable(),
  ),
  // From module 0.40.0, for Wild Shape, by its op: the form taken, with its temporary hit points
  // and hours; the form left, or none where the character wasn't shaped; the form learned and the
  // one it replaced; or the Beasts to learn, no more than the game lists at once.
  wildShape: leftOut(
    z.discriminatedUnion('op', [
      z.object({
        op: z.literal('transform'),
        form: formRefSchema,
        temp: z.number(),
        hours: z.number(),
      }),
      z.object({
        op: z.literal('revert'),
        form: z.object({ name: z.string() }).nullable(),
      }),
      z.object({
        op: z.literal('learn'),
        form: formRefSchema,
        replaced: z
          .object({ id: z.string().regex(PROFILE_ID), name: z.string() })
          .nullable(),
      }),
      z.object({
        op: z.literal('forms'),
        forms: z.array(z.unknown()).max(MOST_FORMS).pipe(listOf(beastSchema)),
        more: z.boolean(),
        limits: formLimitsSchema,
      }),
    ]),
  ),
  // From module 0.58.0, for the creatures a summoning by Challenge Rating may summon: no more than
  // the game lists at once, a bad one dropped; from module 0.59.0 a transformation's too, `cr` null
  // for one with no limit.
  summonCreatures: leftOut(
    z.object({
      creatures: z
        .array(z.unknown())
        .transform(creatures => creatures.slice(0, MOST_FORMS))
        .pipe(listOf(summonCreatureSchema)),
      more: z.boolean(),
      cr: z.number().min(0).nullable(),
    }),
  ),
  // From module 0.41.0, for damage on its own that asked to spend what its use would: what dnd5e
  // recorded as spent, in order, none where nothing was, and whether concentration began.
  alone: leftOut(
    z.object({
      spent: z.array(z.enum(ALONE_SPENDS)).catch([]),
      concentrating: leftOut(z.literal(true)),
    }),
  ),
  // From module 0.44.0, for hit points set: the actor's after it, as its sheet says them. Anything
  // else is left out, and the rest still read.
  hitPoints: leftOut(
    z.object({
      value: z.number(),
      temp: z.number(),
      max: z.number().nullable(),
    }),
  ),
  // From module 0.49.0, for coins added or taken away: which, the coins asked for, and which of
  // the character's other coins went, none for an add. Anything else is left out, and the rest
  // still read; coins used that can't be read are read as none, the change itself still told.
  coins: leftOut(
    z.object({
      op: z.enum(COIN_OPS),
      currency: z
        .record(z.string().min(1).max(64), z.int().min(1).max(MOST_MOVED))
        // As many kinds of coin as a change may name, one at least.
        .refine(coins => {
          const kinds = Object.keys(coins).length
          return kinds >= 1 && kinds <= 10
        }),
      used: orNull(usedCoinsSchema),
    }),
  ),
  // From module 0.34.0, for a note command: the note, and its page's revision now, never its text.
  note: leftOut(
    z.object({
      id: z.string().regex(NOTE_ID),
      rev: z.string().regex(NOTE_REV).nullable(),
      deleted: z.literal(true).optional(),
    }),
  ),
  // From module 0.35.0, for an order of a group's notes: the group's order in Foundry after it, or
  // on a refusal its order then, by the notes' ids alone.
  order: leftOut(
    z.object({
      chapter: z.string().regex(NOTE_ID).nullable(),
      ids: z.array(z.string().regex(NOTE_ID)).max(MOST_NOTES),
    }),
  ),
})

const hitPointsSchema: z.ZodType<HitPointsNow | null | undefined> = z
  .object({
    value: z.number(),
    max: z.number().nullable(),
    temp: z.number().catch(0),
  })
  .nullable()
  .optional()
  .catch(null)

const combatantSchema: z.ZodType<CombatantSummary> = z.looseObject({
  id: z.string(),
  name: z.string().catch(''),
  initiative: orNull(z.number()),
  defeated: z.boolean().catch(false),
  character: nullableString,
  playerOwned: z.boolean().catch(false),
  hp: hitPointsSchema,
  hidden: z.boolean().optional(),
  // Module 0.29.0. Anything else, such as a number, is dropped, so a secret one is never kept.
  disposition: leftOut(z.enum(['friendly', 'neutral', 'hostile']).nullable()),
  // From module 0.36.0, to an app that reads companions: the listed companion it is.
  companion: z.string().regex(COMPANION_KEY).nullable().optional().catch(null),
  // Module 0.50.0. Anything else is dropped: the combatant then counts as one the module doesn't
  // show.
  health: leftOut(z.enum(HEALTH_STATES).nullable()),
})

const combatSchema: z.ZodType<CombatSnapshot> = z.looseObject({
  id: z.string(),
  name: nullableString,
  active: z.boolean(),
  started: z.boolean(),
  round: z.number(),
  combatantId: nullableString,
  combatants: z.array(combatantSchema),
})

const withCombat = z.looseObject({ combat: combatSchema })
const withCombatant = z.looseObject({
  combatId: z.string(),
  combatant: combatantSchema,
})

/**
 * A dish event's string as Postgres can store it, cut to at most `most` characters: U+0000
 * dropped, and well formed again, as a cut (the module's at 200, or this one) may split a surrogate
 * pair. Either would fail the event's every write, which the module sends again for 30 days.
 */
const storable = (value: string, most: number) =>
  value.replaceAll('\u0000', '').slice(0, most).toWellFormed()

/** A string cut to at most `most` characters; anything else reads as empty. */
const cut = (most: number) =>
  z
    .string()
    .catch('')
    .transform(value => storable(value, most))

/** As `cut`, or null for none. */
const cutOrNull = (most: number) => orNull(cut(most))

/**
 * One of the rolls a dice ask lists (module 0.44.0): its formula, its type and flavor, which are
 * only shown, and its dice terms, each die one a player types in, 1 to 40 of it. Its type, where it
 * isn't one of dnd5e's keys, and its flavor, where it can't be read, are left out; a term that
 * can't be read fails it, as its dice couldn't be answered as asked.
 */
const diceAskRollSchema: z.ZodType<DiceAskRoll> = z.looseObject({
  formula: cutTo(400),
  type: leftOut(z.string().regex(DAMAGE_TYPE)),
  flavor: leftOut(z.string().transform(text => storable(text, 200))),
  terms: z
    .array(
      z.looseObject({
        faces: z.union(DICE_ASK_FACES.map(faces => z.literal(faces))),
        number: z.int().min(1).max(MOST_ASK_DICE),
      }),
    )
    .min(1)
    .max(MOST_ASK_TERMS),
})

/**
 * The dice of a later roll in a typed roll's run, asked of its player (module 0.44.0). What it
 * asks of, which roll's run it's in, its rolls and when it waits until must be read, or it can't be
 * answered; its label is only shown, cut; a purpose this app doesn't know reads as "other", and a
 * critical hit's mark that can't be read as none.
 */
const diceAskSchema: z.ZodType<GameDiceAsk> = z.looseObject({
  id: z.string().regex(DICE_ASK_ID),
  actorId: z.string().regex(COMPANION_KEY),
  of: leftOut(z.string().regex(ACTOR_ID)),
  command: z.string().regex(/^[\w-]{1,64}$/),
  label: cut(200),
  purpose: z.enum(DICE_ASK_PURPOSES).catch('other'),
  again: leftOut(z.enum(DICE_ASK_AGAIN)),
  critical: z.boolean().catch(false),
  rolls: z.array(diceAskRollSchema).min(1).max(MOST_ASK_ROLLS),
  askedAt: z.iso.datetime(),
  expiresAt: z.iso.datetime(),
})

/**
 * This app's id for a dish from the Magical Recipe Book, from the command's: the one field of a
 * dish event that refuses it. The module never re-sends a refused event, so every other field is
 * caught or cut, as one over-long actor name would otherwise lose the Gamemaster's choice for good.
 */
const dishRowId = z.string().regex(/^[\w-]{1,64}$/)

/** Who decided what became of a dish, and when, in real and world time; null where unreadable. */
const dishDecider = {
  by: orNull(z.looseObject({ userId: cut(64), name: cut(200) })),
  at: orNull(z.looseObject({ time: cut(40), worldTime: z.number().catch(0) })),
}

/** From module 0.38.0: a dish served, naming every character served it so far. */
const dishAppliedSchema: z.ZodType<DishApplied> = z.looseObject({
  dish: dishRowId,
  id: cut(64),
  card: cutOrNull(64),
  outcome: cut(16),
  characters: listOf(
    z.looseObject({
      actorId: z.string().min(1).max(64),
      name: cut(200),
      effectId: cutOrNull(64),
      replaced: orNull(z.looseObject({ id: cut(64), recipe: cut(200) })),
      healed: z.number().int().catch(0),
      exhaustion: z.number().int().catch(0),
      skipped: listOf(z.looseObject({ type: cut(64), reason: cut(32) }), 100),
    }),
    200,
  ),
  rolled: listOf(
    z.looseObject({
      type: cut(64),
      value: z.number().int(),
      formula: leftOut(z.string().transform(value => storable(value, 32))),
    }),
    100,
  ),
  ...dishDecider,
})

/** From module 0.38.0: a dish set aside, or its card deleted undecided. */
const dishDismissedSchema: z.ZodType<DishDismissed> = z.looseObject({
  dish: dishRowId,
  id: cut(64),
  card: cutOrNull(64),
  reason: z.enum(['dismissed', 'deleted']).catch('dismissed'),
  ...dishDecider,
})

/** A hello: what the campaign has now, sent when the module connects. */
const helloSchema = z.looseObject({
  characters: z.array(characterSchema),
  // From module 0.30.0; none from an older module. One that can't be read is dropped.
  groups: listOf(groupEntrySchema),
  // From module 0.36.0, as `groups` are: none from an older module, which clears them.
  companions: companionsSchema,
  // From module 0.51.0: the companions on every scene, as an app that says `companions: 3` is
  // listed them; none from an older module, whose `companions` stand.
  companionsEverywhere: leftOut(companionsSchema),
  // From module 0.54.0: the companions as an app that says `companions: 4` is listed them, the
  // Gamemaster's constant companions among them; none from an older module, whose others stand.
  companionsConstant: leftOut(companionsSchema),
  combats: z.array(combatSchema),
  // Sent from module 0.10.0.
  features: featuresSchema,
  // Sent from module 0.13.0; none from an older module.
  prompts: listOf(promptSchema),
  // From module 0.44.0, the dice asks open; none from an older module. One that can't be read is
  // dropped, and closes as one the hello doesn't list.
  diceAsks: listOf(diceAskSchema),
  // From module 0.22.0: its characters carry no sheets, which follow it.
  sheetsApart: z.boolean().optional().catch(false),
  // What Foundry says of itself, for the Gamemaster's card alone: its versions, from
  // every module; and from module 0.30.0, its settings. None that can't be read ever
  // refuses the hello.
  module: leftOut(
    z.looseObject({
      id: z.string().max(100),
      version: z.string().max(50).nullable(),
    }),
  ),
  foundry: leftOut(
    z.looseObject({
      version: z.string().max(50),
      generation: z.number().nullable().optional(),
    }),
  ),
  system: leftOut(
    z.looseObject({
      id: z.string().max(100),
      title: z.string().max(200),
      version: z.string().max(50),
    }),
  ),
  settings: leftOut(foundrySettingsSchema),
})

/** A character's descriptions, by hash: only `texts`, nothing else the payload says. */
const textsSchema = z
  .looseObject({ texts: z.record(z.string(), z.unknown()) })
  // A malformed description is dropped. If a sheet needs it, the app asks for it again.
  .transform(({ texts }) => ({
    texts: Object.fromEntries(
      Object.entries(texts).filter(
        (entry): entry is [string, string] =>
          TEXT_HASH.test(entry[0]) &&
          typeof entry[1] === 'string' &&
          entry[1].length <= LONGEST_TEXT,
      ),
    ),
  }))

/** The chat cleared: nothing is read of its payload. */
const clearedSchema = z.unknown().transform((): Record<string, never> => ({}))

const chatSchema = z.looseObject({ message: messageSchema })

/** Each type of event this app acts on, with what its payload is checked by. */
const EVENT_SCHEMAS: {
  [K in GameEvent['type']]: z.ZodType<(GameEvent & { type: K })['data']>
} = {
  [EVENTS.HELLO]: helloSchema,
  [EVENTS.CHARACTER_UPDATED]: z.looseObject({ character: characterSchema }),
  [EVENTS.CHARACTER_TEXTS]: textsSchema,
  [EVENTS.CHAT_CREATED]: chatSchema,
  [EVENTS.CHAT_UPDATED]: chatSchema,
  [EVENTS.CHAT_DELETED]: z.looseObject({ id: z.string() }),
  [EVENTS.CHAT_CLEARED]: clearedSchema,
  [EVENTS.COMBAT_CREATED]: withCombat,
  [EVENTS.COMBAT_STARTED]: withCombat,
  [EVENTS.COMBAT_TURN]: withCombat,
  [EVENTS.COMBAT_UPDATED]: withCombat,
  [EVENTS.COMBAT_ENDED]: withCombat,
  [EVENTS.COMBATANT_ADDED]: withCombatant,
  [EVENTS.COMBATANT_UPDATED]: withCombatant,
  [EVENTS.COMBATANT_REMOVED]: z.looseObject({
    combatId: z.string(),
    combatantId: z.string(),
  }),
  [EVENTS.COMMAND_RESULT]: commandResultSchema,
  [EVENTS.PROMPT_OPENED]: z.looseObject({ prompt: promptSchema }),
  [EVENTS.PROMPT_CLOSED]: z.looseObject({
    id: z.string().regex(PROMPT_ID),
    reason: z.string().max(32).catch('gone'),
  }),
  [EVENTS.DICE_ASKED]: z.looseObject({ ask: diceAskSchema }),
  [EVENTS.DICE_CLOSED]: z.looseObject({
    id: z.string().regex(DICE_ASK_ID),
    reason: z.string().max(32).catch('gone'),
  }),
  [EVENTS.GROUP_UPDATED]: z.looseObject({
    group: z.looseObject({ ...groupEntryFields, sheet: groupSheetSchema }),
  }),
  [EVENTS.GROUP_REMOVED]: z.looseObject({ id: z.string().regex(DOCUMENT_ID) }),
  [EVENTS.BRIDGE_SETTINGS]: z.looseObject({
    settings: leftOut(foundrySettingsSchema),
  }),
  [EVENTS.JOURNAL_UPDATED]: journalUpdatedSchema,
  [EVENTS.JOURNAL_TIDY]: journalTidySchema,
  [EVENTS.COMPANIONS_LISTED]: z.looseObject({ companions: companionsSchema }),
  [EVENTS.COMPANION_UPDATED]: z.looseObject({
    companion: companionEntrySchema,
    // Made whole first where it comes slim, as a character's is; none where it can't be
    // read.
    sheet: z
      .preprocess(expandSheet, sheetSchema)
      .transform(sheet => sheet ?? null),
  }),
  [EVENTS.DISH_APPLIED]: dishAppliedSchema,
  [EVENTS.DISH_DISMISSED]: dishDismissedSchema,
}

/** Is it a type of event this app acts on? */
function actsOn(type: string): type is GameEvent['type'] {
  return Object.hasOwn(EVENT_SCHEMAS, type)
}

/**
 * Check the payload of an event this app acts on.
 * @param type - The envelope's type.
 * @param data - The envelope's data.
 * @returns The event, or undefined for a type this app does not act on.
 * @throws {z.ZodError} When the payload is missing something the app relies on.
 */
export function parseGameEvent(
  type: string,
  data: unknown,
): GameEvent | undefined {
  if (!actsOn(type)) return undefined
  // EVENT_SCHEMAS pairs each type with its payload's schema, a pairing a lookup by a type that is
  // only known as one of them loses, so the event is said to be what each pair makes.
  return { type, data: EVENT_SCHEMAS[type].parse(data) } as GameEvent
}
