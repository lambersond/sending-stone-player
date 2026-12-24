import { verbOf } from '../action-entry/utils'
import { chargesOf } from '../action-info/utils'
import { PILLS } from './constants'
import { MAX_USE_TARGETS } from '@/constants/sending-stone'
import { enchantOf, offeredProfiles } from '@/features/sheet/utils/enchantments'
import { slotWords as sheetSlotWords } from '@/features/sheet/utils/slot-words'
import {
  choosableOf,
  offeredSummons,
  summonOf,
} from '@/features/sheet/utils/summons'
import {
  atOnceOf,
  offeredTransforms,
  someoneOf,
  transformChoiceOf,
  transformChoosable,
  transformLabelAt,
  transformOf,
} from '@/features/sheet/utils/transforms'
import {
  slotPools,
  ordinal,
  backCost,
  backDefaultPool,
  canPayBack,
  defaultPool,
  featureDefaultPool,
  featureSlotPools,
  poolName,
  slotBackOf,
  slotBackPools,
  slotRowLabel,
} from '@/utils/action-groups'
import { aloneSelection } from '@/utils/alone-choices'
import { articleOf } from '@/utils/articles'
import { capitalized } from '@/utils/capitals'
import { castOf, castAtLevel } from '@/utils/casts'
import { reasons } from '@/utils/roll-reasons'
import { seatWords } from '@/utils/seat-words'
import { counterKey } from '@/utils/sheet-counters'
import {
  offersSelf,
  picksTargets,
  friendly,
  mostTargets,
  selfDefault,
  takesMore,
} from '@/utils/uses'
import { articled } from '@/utils/wild-shape'
import { listed } from '@/utils/word-lists'
import type {
  ChipOption,
  ChosenCreature,
  Options,
  Picked,
  Picking,
  Section,
  Whom,
} from './types'
import type { AloneChoice } from '@/features/sheet/utils/types'
import type { ShownCounter } from '@/types/counters'
import type { AloneSelection, SummonCreaturesInput } from '@/types/roll'
import type { SeatRole } from '@/types/seats'
import type {
  AloneSpend,
  CastIndex,
  SheetAction,
  SheetEnchant,
  SheetSlotBack,
  SheetSpellSection,
  SheetSummon,
  SheetTransform,
  SheetCastLevel,
  SheetUseTargets,
  SlotPool,
} from '@/types/sending-stone'
import type { TableCombatant, TableCombat } from '@/types/table'

/** No spell an item casts, as for a sheet that lists none. */
export const NO_CASTS: CastIndex = new Map()

/**
 * The player's user as a target of a use, where they aren't among the combatants: the game makes it
 * at them as asked (`Picked.self`).
 */
export const SELF: TableCombatant = {
  id: '@self',
  name: 'Self',
  initiative: null,
  defeated: false,
  side: 'me',
}

/** The combatants an attack can be made at: everyone in the combat but the attacker. */
export function targetsOf(combat?: TableCombat): TableCombatant[] {
  return combat?.combatants.filter(combatant => combatant.side !== 'me') ?? []
}

/**
 * Where a use offered at its user, as Self, is made at them: their own combatant, in the combat;
 * or else, where the game makes a use at its user as asked, from module 0.22.0, at `SELF`. None for
 * a use not offered so, or one used on its user alone, which has none to pick, or where neither
 * holds.
 * @param selfTargets - Whether the game makes a use at its user as asked.
 * @param asIsTargets - Whether the game takes the player's targets on a use finished in Foundry,
 *   from module 0.61.0.
 */
export function selfTarget(
  action: SheetAction,
  combat?: TableCombat,
  selfTargets = false,
  asIsTargets = false,
): TableCombatant | undefined {
  if (!offersSelf(action, asIsTargets) || action.activity?.targets.self) {
    return undefined
  }
  const me = combat?.combatants.find(({ side }) => side === 'me')
  if (me) return me
  return selfTargets ? SELF : undefined
}

/**
 * The combatants a use can be made at, in a combat, in turn order: for one that helps, its user
 * first, as Self, and their allies, then everyone else; for one that harms, everyone but its user,
 * then its user, where it may be made at them; and first, where it's made at them by default, as a
 * potion. None for a use with no targets to pick, or out of a combat.
 * @param selfTargets - Whether the game makes a use at its user as asked.
 * @param asIsTargets - Whether the game takes the player's targets on a use finished in Foundry,
 *   from module 0.61.0.
 */
export function targetsFor(
  action: SheetAction,
  combat?: TableCombat,
  selfTargets = false,
  asIsTargets = false,
): TableCombatant[] {
  const use = action.activity
  if (!use || !picksTargets(use, asIsTargets) || !combat) return []
  const all = combat.combatants
  const self = selfTarget(action, combat, selfTargets, asIsTargets)
  const first = self && (friendly(use) || selfDefault(action))
  const others = friendly(use)
    ? [
        ...all.filter(({ side }) => side === 'party'),
        ...all.filter(({ side }) => side === 'other'),
      ]
    : all.filter(({ side }) => side !== 'me')
  if (!self) return others
  return first ? [self, ...others] : [...others, self]
}

/**
 * Why an attack, or a use that picks its targets, has no one listed to pick (item 119): a constant
 * companion with no token on any scene, from module 0.54.0, is on none; with no encounter, there's
 * none; else no one else is in the one shown. Whom the picker lists, never what the game then does,
 * as under Midi-QOL it may refuse one that needs a target.
 * @param targetless - Whether it's a constant companion's with no token on any scene.
 */
export function untargetedWords(
  combat: TableCombat | undefined,
  targetless: boolean,
): string {
  if (targetless) return 'Not on a scene, so there’s no one to target.'
  if (!combat) return 'No encounter, so there’s no one to target.'
  return 'No one else in the encounter can be targeted.'
}

/**
 * How a use made at its user by default is made there where there's no one to pick, as out of a
 * combat: at no one, for one used on its user alone, which the game makes at them; at their own
 * combatant, in the combat; or at `self`, where the game makes it so, from module 0.22.0. None
 * where none holds, or for any other use, which is made at no one.
 */
export function selfPick(
  action: SheetAction,
  combat?: TableCombat,
  selfTargets = false,
): Pick<Picked, 'targets' | 'self'> | undefined {
  if (!selfDefault(action)) return undefined
  if (action.activity?.targets.self) return { targets: [] }
  const me = combat?.combatants.find(({ side }) => side === 'me')
  if (me) return { targets: [me] }
  return selfTargets ? { targets: [], self: true } : undefined
}

/**
 * The choices an attack or a use offers beyond its targets: slots, or the levels a spell an item
 * casts may be cast at, from module 0.20.0, which has no slots; from module 0.59.0 the slots an
 * activity of anything but a spell may spend (item 131), and from module 0.61.0 those one may give
 * back (item 144), even one level alone, to say whether it's full and what it costs; ammunition
 * and modes, where there's more than one. From module 0.61.0 a held spell's later part (`heldAt`)
 * offers no slot or level: it's used at the level held.
 */
export function choicesOf(
  picking: Picking,
  spellbook: SheetSpellSection[],
  casts: CastIndex,
) {
  const { action } = picking
  if (picking.kind === 'alone') return aloneChoicesOf(action, spellbook)
  const held = !!action.heldAt
  const levels = held ? [] : (castOf(action, casts)?.levels ?? [])
  const pools =
    held || levels.length > 0
      ? []
      : (slotPools(action, spellbook) ??
        featureSlotPools(action, spellbook) ??
        slotBackPools(action, spellbook) ??
        [])
  const attack = picking.kind === 'attack'
  const least = slotBackOf(action) ? 1 : 2
  return {
    pools: pools.length >= least ? pools : [],
    levels,
    ammunition:
      attack && (action.ammunition?.length ?? 0) > 1 ? action.ammunition! : [],
    modes:
      attack && (action.attackModes?.length ?? 0) > 1
        ? action.attackModes!
        : [],
  }
}

/**
 * The choices damage on its own offers, from module 0.41.0, where the game sends them (round 0.41.0
 * §2.3.2, §2.11.2): the slots it may be rolled at, where there's more than one and the level or the
 * slot matters, some plan of the game's being at a level or its use spending a slot; and for its
 * weapon's attack, its ammunition and modes, where there's more than one. Never whom at. From
 * module 0.61.0 a held spell's later part (`heldAt`) offers no slot, as `choicesOf` offers it none:
 * it's rolled at the level held.
 */
export function aloneChoicesOf(
  action: SheetAction,
  spellbook: SheetSpellSection[],
) {
  const plan = action.tableDamage
  const levelled =
    !action.heldAt &&
    (!!plan?.choices?.some(({ level }) => level !== undefined) ||
      !!plan?.spends?.includes('slot'))
  const pools = levelled ? (slotPools(action, spellbook) ?? []) : []
  // A weapon's choices are its attack's, which its damage on its own is the damage of.
  const attack = !!action.attackId
  return {
    pools: pools.length > 1 ? pools : [],
    levels: [] as SheetCastLevel[],
    ammunition:
      attack && (action.ammunition?.length ?? 0) > 1 ? action.ammunition! : [],
    modes:
      attack && (action.attackModes?.length ?? 0) > 1
        ? action.attackModes!
        : [],
  }
}

/**
 * What damage on its own is rolled with before the player picks anything, as the game would have
 * it (module 0.41.0): what they chose already, else its slot, as dnd5e would pick it, none for a
 * held spell's later part from module 0.61.0, and its ammunition, the first with any left, as
 * `aloneSelection` has them; and its weapon's first mode, where the picker offers its modes, as the
 * attack picker presets it.
 */
export function alonePicksOf(
  action: SheetAction,
  spellbook: SheetSpellSection[],
  choice: AloneChoice = {},
): AloneSelection {
  const plan = action.tableDamage
  if (!plan) return {}
  const { slot, ammunition } = aloneSelection(
    plan,
    { action, spells: spellbook },
    choice,
  )
  const { modes } = aloneChoicesOf(action, spellbook)
  const attackMode = choice.attackMode ?? modes[0]?.value
  return {
    ...(slot && { slot }),
    ...(attackMode && { attackMode }),
    ...(ammunition && { ammunition }),
  }
}

/**
 * What damage on its own would spend as picked, from module 0.41.0, as the Spend switch names it
 * (round 0.41.0 §2.4.1, §2.11.2), each only where the game says its use spends it: the slot chosen,
 * "a 2nd-level spell slot", or "a pact slot (3rd level)"; "a use of Second Wind"; the ammunition
 * fired, "an Arrow of Fire"; and the weapon itself thrown, in a thrown mode with no ammunition,
 * "the Dagger", or in its only mode where that one is thrown, "the Dart". None for a pick that
 * spends nothing, which shows no switch.
 */
function spendParts(
  action: SheetAction,
  spellbook: SheetSpellSection[],
  picks: AloneSelection,
): string[] {
  const spends = action.tableDamage?.spends ?? []
  const pool = picks.slot
    ? slotPools(action, spellbook)?.find(({ id }) => id === picks.slot)
    : undefined
  const ammunition = picks.ammunition
    ? action.ammunition?.find(({ id }) => id === picks.ammunition)
    : undefined
  // A weapon of one mode, such as a Dart, has no mode to pick: the game says it spends it thrown
  // only where that one mode is thrown, and throws it so with none named.
  const thrown =
    !ammunition &&
    (!!picks.attackMode?.startsWith('thrown') ||
      (spends.includes('thrown') && (action.attackModes?.length ?? 0) < 2))
  return [
    ...(spends.includes('slot') && pool ? [slotWords(pool)] : []),
    ...(spends.includes('uses') ? [`a use of ${action.name}`] : []),
    ...(spends.includes('ammunition') && ammunition
      ? [articled(ammunition.name)]
      : []),
    ...(spends.includes('thrown') && thrown ? [`the ${action.name}`] : []),
  ]
}

/**
 * A slot spent, in words: "a 2nd-level spell slot", "an 8th-level spell slot", or pact magic's "a
 * pact slot (3rd level)".
 */
function slotWords(pool: SlotPool): string {
  if (pool.level === null) return 'a spell slot'
  if (pool.id === 'pact') return `a pact slot (${ordinal(pool.level)} level)`
  const name = `${ordinal(pool.level)}-level spell slot`
  return `${articleOf(name)} ${name}`
}

/**
 * Does an attack or a use ask anything before it's made: whom at, in a combat with anyone to pick,
 * or with which slot, ammunition or mode, where there's more than one, or at which level a spell an
 * item casts is cast, where it may be cast higher? From module 0.61.0 one that gives a slot back
 * asks which, even at one level alone, as `choicesOf` offers it. One that enchants another item
 * always asks which, or to leave it on its card; one that enchants its own, how, where it may more
 * ways than one. One that summons, from module 0.54.0, asks where a level may be chosen, where it
 * offers other than one creature at the level it's cast at by default, or a choice of type or
 * size; and from module 0.58.0, where its player may choose its creature at a seat that can list
 * them. From module 0.62.0 a use finished in Foundry that the game makes only at someone
 * (`someoneOf`) always asks, as it's never made at no one.
 * @param casts - How each spell an item casts is cast, by its copy's id.
 * @param selfTargets - Whether the game makes a use at its user as asked, from module 0.22.0.
 * @param choosing - Whether the seat can list a summoning's creatures, from module 0.58.0.
 * @param asIsTargets - Whether the game takes the player's targets on a use finished in Foundry,
 *   from module 0.61.0.
 */
export function asks(
  picking: Picking,
  combat: TableCombat | undefined,
  spellbook: SheetSpellSection[],
  casts: CastIndex = NO_CASTS,
  selfTargets = false,
  choosing = false,
  asIsTargets = false,
): boolean {
  const { pools, levels, ammunition, modes } = choicesOf(
    picking,
    spellbook,
    casts,
  )
  // Damage on its own asks where it has chips to choose from, or a switch to show for what it'd
  // spend as the game would preset it, which a free one shows none of (item 139); never whom at.
  if (picking.kind === 'alone') {
    return (
      pools.length > 0 ||
      ammunition.length > 0 ||
      modes.length > 0 ||
      (!picking.free &&
        spendParts(
          picking.action,
          spellbook,
          alonePicksOf(picking.action, spellbook, picking.choice),
        ).length > 0)
    )
  }
  const enchant =
    picking.kind === 'use' ? enchantOf(picking.action.activity) : undefined
  if (enchant) {
    const { slot } = enchantPicks(picking.action, spellbook, casts)
    const level = castAtLevel(picking.action, spellbook, slot, casts)
    return (
      !enchant.self ||
      pools.length > 0 ||
      levels.length > 0 ||
      offeredProfiles(enchant, level).length > 1
    )
  }
  const summon =
    picking.kind === 'use' ? summonOf(picking.action.activity) : undefined
  if (summon) {
    const { slot } = summonPicks(picking.action, spellbook, casts)
    const level = castAtLevel(picking.action, spellbook, slot, casts)
    return (
      pools.length > 0 ||
      levels.length > 0 ||
      offeredSummons(summon, level).length !== 1 ||
      summon.types.length > 0 ||
      summon.sizes.length > 0 ||
      creatureChooser(summon, choosing)
    )
  }
  // From module 0.59.0 a transformation with a choice asks as `transformAsks` says.
  const transform =
    picking.kind === 'use' ? transformOf(picking.action.activity) : undefined
  if (
    transform &&
    transformAsks(picking.action, transform, spellbook, casts, choosing)
  ) {
    return true
  }
  // From module 0.62.0 a use finished in Foundry that the game makes only at someone asks whom at,
  // even with no one to pick: it has no `transform` to ask by, and isn't sent at no one.
  if (
    picking.kind === 'use' &&
    someoneOf(transform, picking.action.activity?.targets)
  ) {
    return true
  }
  const targets =
    picking.kind === 'attack'
      ? targetsOf(combat)
      : targetsFor(picking.action, combat, selfTargets, asIsTargets)
  return (
    targets.length > 0 ||
    pools.length > 0 ||
    levels.length > 0 ||
    ammunition.length > 0 ||
    modes.length > 0
  )
}

/**
 * Whether a transformation with a choice asks before it's cast, beyond whom at, from module 0.59.0:
 * where it offers other than one way at the level it's cast at by default, where its player may
 * choose its creature at a seat that can list them (`choosing`), or wherever the game makes it as
 * it's cast, as it needs someone to make it at.
 */
function transformAsks(
  action: SheetAction,
  transform: SheetTransform,
  spellbook: SheetSpellSection[],
  casts: CastIndex,
  choosing: boolean,
): boolean {
  const slot = defaultSlot(action, spellbook, casts)
  const level = castAtLevel(action, spellbook, slot, casts)
  return (
    offeredTransforms(transform, level).length !== 1 ||
    transformChooser(transform, choosing) ||
    atOnceOf(transform)
  )
}

/**
 * How an enchant activity is used where nothing is asked, as dnd5e would use it: at the level a
 * spell is cast at by default, with its slot, or for one an item casts, the level, so that the game
 * casts it there; in the first way it may enchant there. Nothing for anything else, or for one with
 * no way to enchant left, which the game then refuses.
 */
export function enchantPicks(
  action: SheetAction,
  spellbook: SheetSpellSection[],
  casts: CastIndex = NO_CASTS,
): Pick<Picked, 'slot' | 'enchant'> {
  const enchant = enchantOf(action.activity)
  if (!enchant) return {}
  const slot = defaultSlot(action, spellbook, casts)
  const level = castAtLevel(action, spellbook, slot, casts)
  const [profile] = offeredProfiles(enchant, level)
  return {
    ...(slot && { slot }),
    ...(profile && { enchant: { profile: profile.id } }),
  }
}

/**
 * How a summon activity is cast where nothing is asked, from module 0.54.0, as dnd5e's dialog would
 * preset it: at the level a spell is cast at by default, with its slot, or for one an item casts,
 * the level; the first creature offered there, and the first type and size it offers a choice of.
 * Nothing for anything else; no creature for one that summons nothing there, which the game then
 * refuses.
 */
export function summonPicks(
  action: SheetAction,
  spellbook: SheetSpellSection[],
  casts: CastIndex = NO_CASTS,
): Pick<Picked, 'slot' | 'summon'> {
  const summon = summonOf(action.activity)
  if (!summon) return {}
  const slot = defaultSlot(action, spellbook, casts)
  const level = castAtLevel(action, spellbook, slot, casts)
  const [profile] = offeredSummons(summon, level)
  return {
    ...(slot && { slot }),
    ...(profile && { summon: summonChoiceOf(summon, profile.id) }),
  }
}

/**
 * How a transformation with a choice is cast where nothing is asked, from module 0.59.0, as dnd5e's
 * dialog would preset it: at the level a spell is cast at by default, with its slot, or for one an
 * item casts, the level; in the first way it offers there; and from module 0.61.0, for one into set
 * creatures (`set`), that way's name for the tray, as dnd5e's dialog writes it there, which is then
 * one set creature's. Nothing for anything else; no way for one that offers none there, which the
 * game then refuses.
 */
export function transformPresets(
  action: SheetAction,
  spellbook: SheetSpellSection[],
  casts: CastIndex = NO_CASTS,
): Pick<Picked, 'slot' | 'transform' | 'creature'> {
  const transform = transformOf(action.activity)
  if (!transform) return {}
  const slot = defaultSlot(action, spellbook, casts)
  const level = castAtLevel(action, spellbook, slot, casts)
  const [profile] = offeredTransforms(transform, level)
  return {
    ...(slot && { slot }),
    ...(profile && { transform: transformChoiceOf(profile.id) }),
    ...(profile &&
      transform.set && { creature: transformLabelAt(profile, level) }),
  }
}

/**
 * What a transformation with a choice is cast with, from module 0.59.0: the way chosen and the
 * creature its player chose, where they chose one, for the game; and for the tray, the creature's
 * name, or, where it transforms into set creatures (`set`, from module 0.61.0) or the game
 * transforms its targets as it's cast, the way's, which is then one set creature's, as one by
 * Challenge Rating needs its creature.
 * @param label - The way's name, as dnd5e's dialog writes it at the level it's cast at.
 */
export function transformPicks(
  transform: SheetTransform,
  profile: string,
  label: string,
  creature?: ChosenCreature,
): Pick<Options, 'transform' | 'creature'> {
  const named = transform.set === true || atOnceOf(transform)
  const name = creature?.name ?? (named ? label : undefined)
  return {
    transform: transformChoiceOf(profile, creature?.uuid),
    ...(name && { creature: name }),
  }
}

/**
 * A summon activity's creature as the game is asked for it: with the type and size chosen, else
 * the first it offers a choice of, as dnd5e presets them; none where it offers no choice.
 */
export function summonChoiceOf(
  summon: SheetSummon,
  profile: string,
  {
    type,
    size,
    creature,
  }: { type?: string; size?: string; creature?: string } = {},
): NonNullable<Picked['summon']> {
  const typed = type ?? summon.types[0]?.key
  const sized = size ?? summon.sizes[0]?.key
  return {
    profile,
    ...(typed && { type: typed }),
    ...(sized && { size: sized }),
    ...(creature && { creature }),
  }
}

/**
 * Whether a summoning's picker offers its player the creature to choose, from module 0.58.0: one
 * its sheet marks choosable, at a seat that can list the creatures.
 */
export function creatureChooser(
  summon: SheetSummon | undefined,
  canRead: boolean,
): boolean {
  return canRead && choosableOf(summon)
}

/**
 * Whether a transformation's picker offers its player the creature to choose, from module 0.59.0:
 * one its sheet marks choosable, at a seat that can list the creatures.
 */
export function transformChooser(
  transform: SheetTransform | undefined,
  canRead: boolean,
): boolean {
  return canRead && transformChoosable(transform)
}

/**
 * What a summoning's creatures are listed by, from module 0.58.0: its item and activity, the
 * profile chosen, and the level it would be cast at, as the game checks it: null for anything cast
 * at none, a feature's or a cantrip's 0. Nothing where no profile is chosen, or the action has no
 * activity.
 */
export function creatureListing(
  action: SheetAction,
  profile: string | undefined,
  level: number | null,
): SummonCreaturesInput | undefined {
  const activity = action.activity
  if (!profile || !activity) return undefined
  return {
    item: action.id,
    activity: activity.id,
    profile,
    level: level !== null && level > 0 ? level : null,
  }
}

/**
 * Why a summoning's creatures aren't listed, from module 0.58.0, as the seat reads it: why the
 * game couldn't list them; or, where the app took the read with no id to follow it by
 * (`unfollowed`), that they couldn't be read back this time.
 */
export function creaturesFailedWords(role: SeatRole, key: string): string {
  if (key === 'unfollowed') {
    return 'The creatures couldn’t be read back this time. Try again in a moment.'
  }
  const reason = reasons(role)[key] ?? 'something went wrong'
  const { game } = seatWords(role)
  return `${capitalized(game)} couldn’t list the creatures: ${reason}.`
}

/**
 * The line above a summoning's button, from module 0.54.0, as the seat reads it: that the
 * Gamemaster places what it summons in Foundry from the card, or the Gamemaster's seat does.
 */
export function summonLine(role: SeatRole): string {
  const { places } = seatWords(role)
  return `${capitalized(places)} it in Foundry from the card.`
}

/**
 * The line above an area's tick list, from module 0.61.0 (item 175), as the seat reads it: that
 * the Gamemaster, or the Gamemaster's seat, can check in Foundry who the area catches, where the
 * game draws Place area on its card (`areaCheck`). Nothing for anything but an area's tick list,
 * a use's or an area attack's, nor for a use cast from here as it is (its activity's `inFoundry`),
 * ticked at where the game takes its targets (`asIsTargets`, item 174), whose card keeps its Place
 * Measured Template, dnd5e's or Midi's.
 */
export function areaCheckLine(
  whom: Whom,
  areaCheck: boolean,
  picking: Picking,
  role: SeatRole,
): string | undefined {
  const asIs = picking.kind === 'use' && !!picking.action.activity?.inFoundry
  if (!areaCheck || whom.kind !== 'tick' || !whom.area || asIs) {
    return undefined
  }
  return `${capitalized(seatWords(role).canCheck)} in Foundry who the area catches.`
}

/**
 * What a creature row says while none is chosen, and what its × that lets go of one is named, from
 * module 0.58.0, as the seat reads it: at the player's, that their Gamemaster chooses in Foundry,
 * and "Let your Gamemaster choose"; from module 0.61.0 at the Gamemaster's, which chooses here,
 * that it may be left to Foundry, and "Clear".
 */
export function creatureRowWords(role: SeatRole): {
  empty: string
  drop: string
} {
  return role === 'gm'
    ? { empty: 'Or leave it to Foundry.', drop: 'Clear' }
    : {
        empty: 'Your Gamemaster chooses in Foundry.',
        drop: 'Let your Gamemaster choose',
      }
}

/**
 * The line above the button of a use finished from its card in Foundry (`finishedFromCard`), as the
 * seat reads it: from module 0.58.0 a summoning whose creature isn't in Foundry, and from module
 * 0.61.0 any spell the app can't use itself, which the Gamemaster finishes there, or the
 * Gamemaster's seat does.
 */
export function finishLine(role: SeatRole): string {
  return `${capitalized(seatWords(role).finishes)} it in Foundry from the card.`
}

/**
 * The line a held spell's later part shows in place of its slots, from module 0.61.0 (Q2): that
 * it's used at the level the spell was cast at, spending none, such as "As cast at the 3rd level ·
 * no slot spent".
 */
export function heldLine(level: number): string {
  return `As cast at the ${ordinal(level)} level · no slot spent`
}

/**
 * The line above a transformation's button, from module 0.59.0, as the seat reads it: that the
 * Gamemaster transforms them in Foundry from the card, or the Gamemaster's seat does; or, where the
 * game transforms them as it's cast (`atOnce`), that it does.
 */
export function transformLine(role: SeatRole, atOnce: boolean): string {
  if (atOnce) return 'The game transforms them as it’s cast.'
  return `${capitalized(seatWords(role).transforms)} them in Foundry from the card.`
}

/**
 * What a transformation's Creature row says while none is chosen, from module 0.59.0, as the seat
 * reads it: what a creature row says (`creatureRowWords`); or, where the game transforms them as
 * it's cast (`atOnce`), that one must be chosen; or, at a seat that can't list them, that it's
 * chosen from its card there, as one the game transforms as it's cast is used in Foundry from such
 * a seat (`seatedSheet`).
 * @param choosing - Whether the seat can list the creatures.
 */
export function transformCreatureWords(
  atOnce: boolean,
  choosing: boolean,
  role: SeatRole,
): string {
  if (!choosing) return 'You choose in Foundry from the card.'
  return atOnce
    ? 'Choose the creature: the game transforms them as it’s cast.'
    : creatureRowWords(role).empty
}

/**
 * What a creature list says where no creature in the campaign's compendiums fits, from module
 * 0.58.0, as the seat reads it: that the Gamemaster chooses in Foundry; or, from module 0.59.0, for
 * a transformation the game transforms them by as it's cast (`atOnce`), which can't be cast from
 * here without one, that it's used in Foundry; and from module 0.61.0 at the Gamemaster's, as it's
 * cast or not, that they choose in Foundry.
 */
export function noCreatureWords(atOnce: boolean, role: SeatRole): string {
  if (role === 'gm') return 'Nothing fits: choose in Foundry.'
  const none = 'No creature in your campaign’s compendiums fits'
  return atOnce
    ? `${none}, so it’s used in Foundry.`
    : `${none}. Your Gamemaster chooses in Foundry.`
}

export function pillOf(
  combatant: TableCombatant,
): keyof typeof PILLS | undefined {
  if (combatant.side === 'me') return 'you'
  if (allied(combatant)) return 'ally'
  return combatant.stance === 'neutral' ? 'neutral' : undefined
}

/**
 * Whether a combatant is on the player's side: they themselves, one of the party, or one the game
 * has as an ally, as a hireling the Gamemaster marked Friendly, from module 0.29.0.
 */
function allied(combatant: TableCombatant): boolean {
  return combatant.side !== 'other' || combatant.stance === 'ally'
}

/**
 * Combatants to pick from in two sections, the player and their allies and then everyone else,
 * each in turn order: for an attack, or a use that harms, everyone else first, with the player's
 * own row last of their allies; for a use that helps, or one made at its user by default, as a
 * potion, the player first, then their allies, then everyone else.
 * @param combat - Whose turn order it is.
 * @param first - Who goes first in their section, such as the last attacked.
 */
export function sectionsOf(
  targets: TableCombatant[],
  combat: TableCombat | undefined,
  { helpful, first }: { helpful: boolean; first?: string },
): Section[] {
  const turn = new Map(combat?.combatants.map(({ id }, index) => [id, index]))
  const inTurn = (one: TableCombatant, other: TableCombatant) =>
    (turn.get(one.id) ?? 0) - (turn.get(other.id) ?? 0)
  const self = targets.filter(({ side }) => side === 'me')
  const rest = targets.filter(({ side }) => side !== 'me').toSorted(inTurn)
  const lead = (rows: TableCombatant[]) => [
    ...rows.filter(({ id }) => id === first),
    ...rows.filter(({ id }) => id !== first),
  ]
  const friends = rest.filter(combatant => allied(combatant))
  const allies: Section = {
    key: 'allies',
    label: 'Allies',
    rows: lead(helpful ? [...self, ...friends] : [...friends, ...self]),
  }
  const others: Section = {
    key: 'others',
    label: 'Others',
    rows: lead(rest.filter(combatant => !allied(combatant))),
  }
  return helpful ? [allies, others] : [others, allies]
}

/**
 * What of a combatant's row a search matches: the name it shows, and on the player's own, shown as
 * Self, their own name too. Nothing else, such as a pill, nor anything the row doesn't show, so a
 * search hints at no one hidden.
 */
export function shownOf(combatant: TableCombatant): string[] {
  return combatant.side === 'me' ? ['Self', combatant.name] : [combatant.name]
}

/** The combatants picked, as the game is asked: its user as `self` where they're `SELF`. */
export function picked(
  targets: TableCombatant[],
): Pick<Picked, 'targets' | 'self'> {
  const self = targets.includes(SELF)
  return {
    targets: targets.filter(target => target !== SELF),
    ...(self && { self: true as const }),
  }
}

/**
 * What the Spend switch says as picked, such as "Spend a 2nd-level spell slot"; none where it
 * spends nothing.
 */
export function spendLabel(
  action: SheetAction,
  spellbook: SheetSpellSection[],
  picks: AloneSelection,
): string | undefined {
  const parts = spendParts(action, spellbook, picks)
  return parts.length > 0 ? `Spend ${listed(parts)}` : undefined
}

/**
 * What to tick, and how many: at the level it's cast at, where that's said, such as "Up to 4 at 2nd
 * level.".
 * @param most - As many as can be ticked: what it takes, as the game takes them (`tickedOf`).
 * @param level - The level said (`saidLevel`); none for a count that hangs on no level.
 */
export function leadFor(
  area: boolean,
  most: number,
  level: number | null = null,
): string {
  const said = upToOf(most, level)
  return area
    ? `Tick who is caught in the area. ${said}`
    : `Tick who to target. ${said}`
}

/**
 * What to tap, for a use made at one: at the level it's cast at, where that's said, such as
 * "Choose who to cast it at. Up to 1 at 2nd level.", so a spell cast higher that still takes one,
 * where the game takes no more (a module before 0.56.0, or a count Midi-QOL holds), says so, as
 * the tick list does of more.
 * @param verb - What it's made with, such as "Cast".
 * @param level - The level said (`saidLevel`); none for a count that hangs on no level.
 */
export function tapLead(verb: string, level: number | null): string {
  const lead = `Choose who to ${verb.toLowerCase()} it at.`
  return level === null ? lead : `${lead} ${upToOf(1, level)}`
}

/**
 * Is a use made at the one tapped: one that takes one, at the level it's cast at by default, or
 * where the game takes no more than one (`soft` false: a module before 0.56.0, or a count Midi-QOL
 * holds). Cast above that level where the game takes more, from module 0.56.0, it's ticked
 * instead, so that a second may be, with the warning.
 * @param most - How many it takes at the level chosen.
 * @param base - The level it's cast at by default, null for anything but a spell; `castAt` the
 * level chosen, or the preset slot's until one is.
 */
export function tapsOne(
  most: number,
  soft: boolean,
  base: number | null,
  castAt: number | null,
): boolean {
  return (
    most === 1 && !(soft && base !== null && castAt !== null && castAt > base)
  )
}

/** How many a lead says it takes: such as "Up to 4.", or "Up to 4 at 2nd level.". */
function upToOf(most: number, level: number | null): string {
  return level === null
    ? `Up to ${most}.`
    : `Up to ${most} at ${ordinal(level)} level.`
}

/**
 * The level a lead names, the tick list's or the tap list's: the level a spell of 1st level or
 * higher is cast at, where it takes a counted number of targets, a spell an item casts and a free
 * casting among them; none for a cantrip, anything but a spell, or a count with no limit.
 * @param base - The level it's cast at by default; `castAt` the level chosen.
 */
export function saidLevel(
  { count }: Pick<SheetUseTargets, 'count'>,
  base: number | null,
  castAt: number | null,
): number | null {
  return base !== null && base >= 1 && count !== null && castAt !== null
    ? castAt
    : null
}

/** A pool of slots, as a screen reader is told: such as "3rd Level, 2 slots left". */
function poolLabel(pool: SlotPool): string {
  return `${pool.label}, ${pool.value} ${pool.value === 1 ? 'slot' : 'slots'} left`
}

/**
 * A level a spell an item casts may be cast at, as a screen reader is told: such as "2nd Level,
 * 2 charges", for one that spends them; or "2nd Level".
 */
function levelLabel(level: SheetCastLevel, spends: boolean): string {
  const name = `${ordinal(level.level)} Level`
  return spends && level.charges !== null
    ? `${name}, ${chargesOf(level.charges)}`
    : name
}

/** Any level, as one that enchants or summons nothing there isn't. */
const ANY_LEVEL = () => true

/**
 * A row of slot pools, as the picker shows it: what it's called; how many slots must be left of a
 * pool for it to be chosen where it spends them (`least`); and whether what it's used with, an
 * enchantment's ways or a summoning's creatures, hangs on the level chosen (`levelled`). From
 * module 0.59.0 an activity of anything but a spell that spends a slot (item 131) is "Spell slot",
 * as many left as it spends, its creatures the same at any; from module 0.61.0 one that gives a
 * slot back (item 144) is "Slot to regain", a full one chosen too; a spell's is "Cast at", or "At
 * level" for one of its activities used without spending one, one left, and levelled.
 */
export function poolRow(action: SheetAction): {
  label: string
  least: number
  levelled: boolean
} {
  if (slotBackOf(action)) {
    return { label: 'Slot to regain', least: 0, levelled: false }
  }
  const spend = action.type === 'spell' ? undefined : action.activity?.spellSlot
  if (spend) {
    return { label: slotRowLabel(action), least: spend.amount, levelled: false }
  }
  return {
    label: action.consumesSlot === false ? 'At level' : slotRowLabel(action),
    least: 1,
    levelled: true,
  }
}

/**
 * The chips of a row of slot pools (item 123): each as a screen reader is told it, "3rd Level,
 * 2 slots left", where its use spends one, and with how many are left after its name, fewer left
 * than its row's `least` then not to be chosen, one by default; else as dnd5e labels it, with
 * nothing after; and never at a level `choosable` refuses, as one an enchantment or a summoning
 * offers nothing at.
 */
export function poolChips(
  pools: SlotPool[],
  spends: boolean,
  choosable: (level: number | null) => boolean = ANY_LEVEL,
  least = 1,
): ChipOption[] {
  return pools.map(pool => ({
    id: pool.id,
    label: spends ? poolLabel(pool) : pool.label,
    name: poolName(pool),
    ...(spends && { note: `${pool.value} left` }),
    disabled: (spends && pool.value < least) || !choosable(pool.level),
  }))
}

/**
 * The chips of a row of slots an activity of anything but a spell may give back, from module
 * 0.61.0 (item 144): each named for its level, with whether it's full, as one may be chosen all
 * the same, and what it costs, such as "1st · full · costs 2", and told so, "1st Level, full,
 * costs 2"; one that costs more than is `left` not to be chosen. Nothing is said of a cost that
 * throws dice, or where every level costs the same.
 */
export function backChips(
  pools: SlotPool[],
  slotBack: SheetSlotBack,
  left: number | undefined,
): ChipOption[] {
  return pools.map(pool => {
    const cost = backCost(slotBack, pool.level)
    const said = [
      ...(pool.value >= pool.max ? ['full'] : []),
      ...(cost === undefined ? [] : [`costs ${cost}`]),
    ]
    return {
      id: pool.id,
      label: [pool.label, ...said].join(', '),
      name: poolName(pool),
      ...(said.length > 0 && { note: said.join(' · ') }),
      disabled: !canPayBack(slotBack, pool.level, left),
    }
  })
}

/**
 * What's left to pay for a slot given back with, from module 0.61.0, such as Sorcery Points: the
 * count left of the one counter its activity spends, as the sheet shows it spent from here;
 * undefined where it spends none or more than one, or one the sheet doesn't show so.
 */
export function backPoints(
  action: SheetAction,
  counters: ReadonlyMap<string, ShownCounter>,
): number | undefined {
  const spends = action.activity?.spends ?? []
  return spends.length === 1
    ? counters.get(counterKey(spends[0].counter))?.uses.value
    : undefined
}

/**
 * The chips of a row of levels a spell an item casts may be cast at (item 123), each by its id,
 * such as "spell2": as a screen reader is told it (`levelLabel`), with the item's charges it spends
 * there after its name, where it spends them; one with too few left then not to be chosen; and
 * never at a level `choosable` refuses.
 */
export function levelChips(
  levels: SheetCastLevel[],
  spends: boolean,
  choosable: (level: number | null) => boolean = ANY_LEVEL,
): ChipOption[] {
  return levels.map(level => ({
    id: `spell${level.level}`,
    label: levelLabel(level, spends),
    name: ordinal(level.level),
    ...(spends && level.charges !== null && { note: chargesOf(level.charges) }),
    disabled: (spends && level.short) || !choosable(level.level),
  }))
}

/**
 * The chips of a row of ammunition (item 123): each named with how much is left, "Arrows, 12
 * left", the count after its name; one with none left not to be chosen where firing spends it.
 */
export function ammunitionChips(
  ammunition: NonNullable<SheetAction['ammunition']>,
  spends: boolean,
): ChipOption[] {
  return ammunition.map(({ id, name, quantity }) => ({
    id,
    label: `${name}, ${quantity} left`,
    name,
    note: `${quantity}`,
    disabled: spends && quantity <= 0,
  }))
}

/** The chips of a row of attack modes (item 123), each by its value, named as dnd5e labels it. */
export function modeChips(
  modes: NonNullable<SheetAction['attackModes']>,
): ChipOption[] {
  return modes.map(({ value, label }) => ({ id: value, label, name: label }))
}

/**
 * The slot an attack or a use is preset to: for a spell an item casts at more than one level, the
 * level it's cast at by default, as "spell" and the level; else the pool dnd5e would choose; or
 * from module 0.59.0, for an activity of anything but a spell that spends one, its own level's
 * where enough are left, else the lowest with enough, else none (`featureDefaultPool`); or from
 * module 0.61.0, for one that gives one back, the lowest with a slot used that what's `left` pays
 * for, else the lowest it pays for, else none (`backDefaultPool`).
 * @param left - What's left to pay for a slot given back with, where it's known (`backPoints`).
 */
export function defaultSlot(
  action: SheetAction,
  spellbook: SheetSpellSection[],
  casts: CastIndex = NO_CASTS,
  left?: number,
): string | undefined {
  const cast = castOf(action, casts)
  return cast?.levels && cast.levels.length > 0
    ? `spell${cast.level}`
    : (
        defaultPool(action, spellbook) ??
        featureDefaultPool(action, spellbook) ??
        backDefaultPool(action, slotBackPools(action, spellbook), left)
      )?.id
}

/**
 * The slot a picker is told to start at (`startAt`), or an item's level, where it's one of those
 * offered; none otherwise, for it to start as ever.
 */
export function startSlot(
  { startAt }: Pick<Picking, 'startAt'>,
  { pools, levels }: Pick<ReturnType<typeof choicesOf>, 'pools' | 'levels'>,
): string | undefined {
  const offered = [
    ...pools.map(({ id }) => id),
    ...levels.map(({ level }) => `spell${level}`),
  ]
  return offered.find(slot => slot === startAt)
}

/**
 * The level a use spends a spell slot of, and how many: a spell's own, one, 0 for a cantrip or
 * anything else; or from module 0.59.0 an activity of anything but a spell's, as its `spellSlot`
 * says, such as Wild Companion's 1st.
 */
function slotSpendOf(action: SheetAction): { level: number; amount: number } {
  const spend = action.type === 'spell' ? undefined : action.activity?.spellSlot
  return spend ?? { level: action.level ?? 0, amount: 1 }
}

/**
 * The slot chosen, where casting or using with it asks first (item 139, Q3): a use that spends a
 * slot, never one marked `consumesSlot: false` (one that gives a slot back spends none), with a
 * pool above its own level, where its own level has slots, pact magic's included, and none of them
 * has any left: for an activity that spends two, fewer than two, as `featureSlotsOut` counts them.
 * Undefined otherwise: a warlock's lower spell with only pact slots has no pool of its own level,
 * so never asks.
 * @param pools - The slots it may be cast or used with (`slotPools`, `featureSlotPools`), which
 *   leave out any level the character has no slots of.
 */
export function raisedSlot(
  action: SheetAction,
  pools: SlotPool[] | null,
  slot: string | undefined,
): SlotPool | undefined {
  const { level, amount } = slotSpendOf(action)
  if (!pools || !level || action.consumesSlot === false) return undefined
  const own = pools.filter(pool => pool.level === level)
  if (own.length === 0 || own.some(({ value }) => value >= amount)) {
    return undefined
  }
  return pools.find(pool => pool.id === slot && (pool.level ?? 0) > level)
}

/**
 * The slot a pick casts or uses it with that asks first (`raisedSlot`): an attack's or a use's,
 * or damage on its own's where it spends the slot its use would, its Spend switch on.
 */
export function raisedPick(
  picking: Picking,
  spellbook: SheetSpellSection[],
  picked: Picked,
): SlotPool | undefined {
  const { action } = picking
  const spends =
    picking.kind !== 'alone' ||
    (picked.consume === true && !!action.tableDamage?.spends?.includes('slot'))
  if (!spends) return undefined
  const pools =
    slotPools(action, spellbook) ?? featureSlotPools(action, spellbook)
  return raisedSlot(action, pools, picked.slot)
}

/**
 * What asks before a slot above a use's own level is spent (item 139, Q3): "Cast with a 3rd-level
 * spell slot?", and "No 2nd-level spell slots are left for Mirror Image. 1 of 2 left, 0 once it’s
 * spent.", the pool's count in the words its dots are spent in.
 */
export function raisedWords(
  action: SheetAction,
  pool: SlotPool,
): { title: string; body: string } {
  const { level, amount } = slotSpendOf(action)
  return {
    title: `${verbOf(action)} with ${sheetSlotWords(pool)}?`,
    body: `No ${ordinal(level)}-level spell slots are left for ${action.name}. ${pool.value} of ${pool.max} left, ${pool.value - amount} once it’s spent.`,
  }
}

/**
 * Where damage on its own's picks move as its Spend switch is turned on: off a slot or an
 * ammunition with none left, where it spends them, to the one dnd5e would choose with some left,
 * where there is one.
 */
export function movedOff(
  action: SheetAction,
  spellbook: SheetSpellSection[],
  picks: AloneSelection,
  spends: AloneSpend[],
): AloneSelection {
  const moved: AloneSelection = {}
  const pool = slotPools(action, spellbook)?.find(({ id }) => id === picks.slot)
  if (spends.includes('slot') && pool && pool.value <= 0) {
    const left = defaultPool(action, spellbook)
    if (left) moved.slot = left.id
  }
  const fired = action.ammunition?.find(({ id }) => id === picks.ammunition)
  if (spends.includes('ammunition') && fired && fired.quantity <= 0) {
    const left = action.ammunition?.find(({ quantity }) => quantity > 0)
    if (left) moved.ammunition = left.id
  }
  return moved
}

/**
 * What an attack or a use is asked with beyond whom at, of what there's a choice of: the slot, or
 * the level, and always for one that enchants, or from module 0.54.0 summons (`levelled`), as the
 * ways it may enchant, or the creatures it may summon, may hang on it; the ammunition; and the
 * attack mode.
 */
export function optionsOf(
  {
    pools,
    levels,
    ammunition,
    modes,
  }: {
    pools: readonly unknown[]
    levels: readonly unknown[]
    ammunition: readonly unknown[]
    modes: readonly unknown[]
  },
  {
    slot,
    ammo,
    mode,
    levelled,
  }: { slot?: string; ammo?: string; mode?: string; levelled: boolean },
): Pick<Picked, 'slot' | 'ammunition' | 'attackMode'> {
  return {
    ...((pools.length > 0 || levels.length > 0 || levelled) &&
      slot && { slot }),
    ...(ammunition.length > 0 && ammo && { ammunition: ammo }),
    ...(modes.length > 0 && mode && { attackMode: mode }),
  }
}

/**
 * Whom an attack or a use is made at, as the picker asks it: an area attack at those ticked, as
 * many as it takes at the level chosen, or from module 0.56.0, where the game takes more (`soft`),
 * more with a warning; one that enchants at no one, with what it enchants; one
 * that summons, from module 0.54.0, at no one; an attack at the one tapped, the last attacked
 * first; and a use as `whomOfUse` has it. An attack with no one to make it at is made at no one,
 * saying why no one is listed (item 119).
 * @param base - The level it's cast at by default; `castAt` the level chosen.
 * @param targetless - Whether it's a constant companion's with no token on any scene, from module
 *   0.54.0, which lists no one.
 * @param someone - Whether a use must be made at someone, from module 0.59.0: a transformation the
 *   game makes as it's cast; and from module 0.62.0 a use finished in Foundry it makes only at
 *   someone, as `someoneOf` has it.
 * @param asIsTargets - Whether the game takes the player's targets on a use finished in Foundry,
 *   from module 0.61.0, which picks them then as any use of its targets does.
 */
export function whomOf({
  picking,
  combat,
  last,
  areas,
  enchant,
  ...use
}: {
  picking: Exclude<Picking, { kind: 'alone' }>
  combat?: TableCombat
  last?: string
  areas: boolean
  enchant?: SheetEnchant
  selfTargets: boolean
  targetless: boolean
  moreTargets: boolean
  asIsTargets?: boolean
  preset?: TableCombatant
  helpful: boolean
  base: number | null
  castAt: number | null
  someone?: boolean
}): Whom {
  const { action } = picking
  const area =
    areas && picking.kind === 'attack' ? action.attackArea : undefined
  if (area) {
    const targets = targetsOf(combat)
    return targets.length > 0
      ? {
          kind: 'tick',
          targets,
          area: true,
          most: mostTargets(area, use.base, use.castAt),
          level: saidLevel(area, use.base, use.castAt),
          soft: takesMore(area, use.moreTargets),
          spell: use.base !== null,
          verb: 'Attack',
          helps: false,
        }
      : { kind: 'attack', untargeted: untargetedWords(combat, use.targetless) }
  }
  if (enchant) return { kind: 'enchant', enchant, verb: verbOf(action) }
  if (picking.kind === 'use' && summonOf(action.activity)) {
    return { kind: 'summon', verb: verbOf(action) }
  }
  if (picking.kind === 'attack') {
    const targets = targetsOf(combat)
    return targets.length > 0
      ? {
          kind: 'tap',
          lead: 'Choose who to attack.',
          sections: sectionsOf(targets, combat, {
            helpful: false,
            first: last,
          }),
          last,
        }
      : { kind: 'attack', untargeted: untargetedWords(combat, use.targetless) }
  }
  return whomOfUse(action, { combat, ...use })
}

/**
 * Whom a use is made at: with no one to pick, at its user where it's made there by default
 * (`selfPick`), else at no one, saying why no one is listed where it picks its targets (item 119);
 * at one, the one tapped (`tapsOne`), the default marked, the lead
 * naming the level it's cast at as the tick list's does; at more, at one cast higher where the
 * game takes more, or at an area, at those ticked, as many as it takes at the level chosen, or
 * from module 0.56.0, where the game takes more (`soft`), more with a warning. From module 0.59.0,
 * one that must be made at someone says so (`someone`), as a transformation the game makes as it's
 * cast, or from module 0.62.0 a use finished in Foundry it makes only at someone, and says why no
 * one is listed where there's no one to pick. From module 0.61.0, one used as it is (`inFoundry`)
 * picks its targets where the game takes them (`asIsTargets`).
 */
function whomOfUse(
  action: SheetAction,
  {
    combat,
    selfTargets,
    targetless,
    moreTargets,
    asIsTargets = false,
    preset,
    helpful,
    base,
    castAt,
    someone = false,
  }: {
    combat?: TableCombat
    selfTargets: boolean
    targetless: boolean
    moreTargets: boolean
    asIsTargets?: boolean
    preset?: TableCombatant
    helpful: boolean
    base: number | null
    castAt: number | null
    someone?: boolean
  },
): Whom {
  const use = action.activity!
  const targets = targetsFor(action, combat, selfTargets, asIsTargets)
  const most = mostTargets(use.targets, base, castAt)
  const verb = verbOf(action)
  const soft = takesMore(use.targets, moreTargets)
  if (targets.length === 0) {
    // One made at its user by default goes there, as it says, where it may; else one that picks its
    // targets says why there's no one to pick.
    const at = selfPick(action, combat, selfTargets)
    return {
      kind: 'use',
      verb,
      at,
      ...(!at &&
        (picksTargets(use, asIsTargets) || someone) && {
          untargeted: untargetedWords(combat, targetless),
        }),
      ...(!at && someone && { someone: true as const }),
    }
  }
  if (tapsOne(most, soft, base, castAt)) {
    return {
      kind: 'tap',
      lead: tapLead(verb, saidLevel(use.targets, base, castAt)),
      sections: sectionsOf(targets, combat, { helpful }),
      preset: preset?.id,
      ...(someone && { someone: true as const }),
    }
  }
  return {
    kind: 'tick',
    targets,
    area: use.targets.area,
    most,
    level: saidLevel(use.targets, base, castAt),
    soft,
    spell: base !== null,
    verb: `${verb} at`,
    helps: helpful,
    ...(someone && { someone: true as const }),
  }
}

/**
 * Those ticked that count, as many as a use or an area attack takes, or from module 0.56.0, where
 * the game takes more (`soft`), as many as it's sent, as the game takes them: no more than it's
 * sent. Only those still in the combat count, so one gone from it while picking frees a place.
 * @param takes - How many it takes; `most` is that, or as many as the game is sent; `cap` is as
 * many as may be ticked: `most`, or where `soft`, as many as the game is sent.
 */
export function tickedOf(
  ticked: string[],
  targets: TableCombatant[],
  takes: number,
  soft = false,
): { most: number; cap: number; chosen: string[] } {
  const most = Math.min(takes, MAX_USE_TARGETS)
  const cap = soft ? MAX_USE_TARGETS : most
  const present = new Set(targets.map(({ id }) => id))
  return {
    most,
    cap,
    chosen: ticked.filter(id => present.has(id)).slice(0, cap),
  }
}

/**
 * The warning once more are ticked than it takes, from module 0.56.0: over a spell's limit, at the
 * level the lead names where it names one; or over the limit, in targets.
 */
export function overLine(
  most: number,
  level: number | null,
  spell: boolean,
): string {
  if (!spell)
    return `Over the limit of ${most} ${most === 1 ? 'target' : 'targets'}.`
  return level === null
    ? `Over this spell’s limit of ${most}.`
    : `Over this spell’s limit of ${most} at ${ordinal(level)} level.`
}

/**
 * The warning for those ticked, from module 0.56.0: where more of them still in the fight are
 * ticked than it takes (`tickedOf`), its words (`overLine`); none otherwise.
 */
export function overOf(
  whom: Extract<Whom, { kind: 'tick' }>,
  ticked: string[],
): string | undefined {
  const { most, chosen } = tickedOf(ticked, whom.targets, whom.most, whom.soft)
  return chosen.length > most
    ? overLine(most, whom.level, whom.spell)
    : undefined
}

/** What the button that makes it at those ticked says: such as "Bless at 2 targets", or "Bless". */
export function tickGo(verb: string, count: number): string {
  return count > 0
    ? `${verb} ${count} ${count === 1 ? 'target' : 'targets'}`
    : verb.replace(/ at$/, '')
}

/**
 * What damage on its own is asked with, as picked: its slot, its attack mode where there's a
 * choice of it, its ammunition, and only where the switch shows, and is on, that it spends what
 * its use would.
 */
export function alonePicked(
  picks: AloneSelection,
  {
    modes,
    label,
    on,
  }: { modes: readonly unknown[]; label?: string; on: boolean },
): Picked {
  return {
    targets: [],
    ...(picks.slot && { slot: picks.slot }),
    ...(modes.length > 0 &&
      picks.attackMode && { attackMode: picks.attackMode }),
    ...(picks.ammunition && { ammunition: picks.ammunition }),
    // Only where the switch shows, and is on: no part, nothing to spend.
    ...(label && on && { consume: true as const }),
  }
}
