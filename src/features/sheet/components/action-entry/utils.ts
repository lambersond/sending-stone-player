import { HeartPulse, Swords } from 'lucide-react'
import { aloneRollOf } from '../../utils/damage-alone'
import { enchantOf } from '../../utils/enchantments'
import { joinParts } from '../../utils/join-parts'
import { castCost, chargesOf, spellKind } from '../action-info/utils'
import { spellOrigin } from '../description-actions/utils'
import { choicesOf, damageRollOf } from '@/features/rolling/utils/damage-due'
import { formulaOf } from '@/features/rolling/utils/damage-words'
import { NO_SLOTS_LEFT } from '@/features/sheet/constants'
import {
  featureSlotPools,
  noSlotLeft,
  ordinal,
  slotBackPools,
  slotPools,
} from '@/utils/action-groups'
import {
  alonePicks,
  alonePlan,
  aloneSelection,
  mayGoAlone,
  numberGoes,
} from '@/utils/alone-choices'
import { rechargeWords } from '@/utils/creature-words'
import {
  damageChanges,
  diceTakenAway,
  reshapes,
  unmaximizable,
  withModifiers,
} from '@/utils/damage-modifiers'
import { formulaTerms } from '@/utils/formulas'
import { seatWords } from '@/utils/seat-words'
import { activityAction, spellAction } from '@/utils/sheet-actions'
import { finishedFromCard } from '@/utils/uses'
import type {
  ActionRows,
  DamageActions,
  DamageTarget,
  OtherActivity,
  UseActions,
  UsePress,
} from './types'
import type { AloneChoice } from '../../utils/types'
import type { DescriptionOrigin } from '../description-actions/types'
import type { DueDamage, MenuItem, RollChoice } from '@/features/rolling/types'
import type { AloneRow, DamageModifiers, LocalUse } from '@/types/roll'
import type { SeatRole } from '@/types/seats'
import type {
  TableDamagePlan,
  SheetActivity,
  SheetCast,
  SheetForward,
  SheetSpell,
  SheetSpellSection,
  SheetUse,
  SheetUses,
  SheetAction,
} from '@/types/sending-stone'

/**
 * An action's name for its rolls: an item's, and the activity it's listed for, where it isn't the
 * item's first, such as "Staff (Silvery Barbs)".
 */
export function actionTitle(
  action: Pick<SheetAction, 'name' | 'activityName'>,
): string {
  return action.activityName
    ? `${action.name} (${action.activityName})`
    : action.name
}

/**
 * What using an action in the game is called: casting, for a spell, or one an item casts, but for
 * one of a spell's activities used after it's cast, without spending a slot or the item's uses,
 * such as Spirit Guardians' save each turn; and casting, for a spell cast through an activity that
 * uses another, such as its free casting.
 */
export function verbOf(action: SheetAction): 'Cast' | 'Use' {
  // A spell cast through an activity that uses another, such as its free casting, spends no slot,
  // but is cast all the same.
  if (action.forward) return action.type === 'spell' ? 'Cast' : 'Use'
  if (action.consumesSlot === false) return 'Use'
  return action.type === 'spell' || !!action.cast ? 'Cast' : 'Use'
}

/** What an item is, for a type other than a spell. */
const KINDS: Record<string, string> = {
  weapon: 'Weapon',
  equipment: 'Equipment',
  consumable: 'Consumable',
  feat: 'Feature',
  tool: 'Tool',
  loot: 'Loot',
}

/**
 * An action as it's shown, worked out once for a row: its damage or healing and their kinds, for a
 * spell cast with slots, or from module 0.59.0 an activity of anything but a spell that spends one
 * (item 131), which it can be cast with, or spend, and whether enough are left, or from module
 * 0.61.0 one that gives one back (item 144), which it may give back; and, while the Gamemaster's
 * game takes spells and features, which of its chips use it there: its saving throw's and
 * damage's, for an activity that calls for one or deals it, or else one of its own. From item
 * 139, while "Turn off Cast with no slots left" greys one with no slot left, none uses it: those
 * that would are greyed (`off`), and its damage, once no attack or use of it still owes any, goes
 * on its own with nothing spent (`alone.free`), but a concentration spell's, greyed once the
 * character no longer concentrates on it.
 */
export function viewOf(
  action: SheetAction,
  {
    spellbook,
    use: using,
    held,
    damage: rolling,
  }: Pick<ActionRows, 'spellbook' | 'use' | 'held'> &
    Partial<Pick<ActionRows, 'damage'>>,
) {
  const healing =
    action.damage.length > 0 && action.damage.every(part => part.healing)
  // From module 0.61.0, the slots a way gives back, which are never spent, so never out.
  const pools =
    slotPools(action, spellbook) ??
    featureSlotPools(action, spellbook) ??
    slotBackPools(action, spellbook)
  const spent = noSlotLeft(action, spellbook)
  const off = !!using?.castOff && spent
  const formula = action.damage.map(part => part.formula).join(' + ')
  const { save, damage, chip } = chipsOf(action, formula, using)
  const onUse: UsePress | undefined =
    using && !off
      ? (anchor, modifiers) => using.onUse(action, anchor, modifiers)
      : undefined
  const numbers = numberGoes(!!rolling?.numbersAlone, held?.get(action.id))
  const { asksKind, verb, owed } = owedOf(action, rolling)
  const target = damageTarget(action, healing, off, numbers, owed)
  // What its number rolls first, its Cast turned off: a hit's damage, or what a use still owes.
  const due = !!target?.source && !!rolling?.owes(target.source)
  return {
    healing,
    formula,
    target,
    types: [
      ...new Set(action.damage.flatMap(part => (part.type ? [part.type] : []))),
    ],
    pools,
    spent,
    /** What the chips do in the game, if anything. */
    uses: {
      save: save ? onUse : undefined,
      damage: damage ? onUse : undefined,
      chip: chip ? onUse : undefined,
    },
    /** Whether they ask which kind first of what a use of it still owes (ROADMAP item 204). */
    asksKind: !!onUse && asksKind,
    /** What its damage's menu says using it is; none while a use of it still owes that damage. */
    verb,
    /** Which chips the switch greys, that would use it otherwise (item 139). */
    off: {
      save: off && save,
      chip: off && chip,
      damage: off && !due && concentrationGone(action, held),
    },
  }
}

/**
 * Whether an action's chips ask which kind first of what a use of it still owes at the table
 * (ROADMAP item 204); and what its damage's menu calls using it, such as "Cast": nothing while that
 * damage is owed, which is rolled then, with nothing cast or used (item 216), and what's used is
 * named instead (`owed`).
 */
function owedOf(action: SheetAction, rolling?: DamageActions) {
  const { id: item, activity } = action
  const source = activity && { item, activity: activity.id }
  const owed = source && rolling?.owes(source) ? source : undefined
  return {
    asksKind: !!source && !!rolling?.asksKind(source),
    verb: owed ? undefined : verbOf(action),
    owed,
  }
}

/**
 * Which of an action's chips use it in the game, while it takes spells and features: its saving
 * throw's or damage's, for an activity that calls for one or deals it, or else one of its own.
 */
function chipsOf(action: SheetAction, formula: string, using?: UseActions) {
  const use =
    using && action.activity && action.identified ? action.activity : undefined
  const save = !!use && use.type === 'save' && !!action.save
  // An enchant activity is used through a chip of its own, as a utility is, its damage rolled here;
  // and so is one used as it is, from module 0.61.0 of any kind, as Cast. Damage this device sends
  // on its own, from module 0.36.0, goes so rather than using it; and a number alone, where the
  // game makes none so, as before module 0.63.0, is rolled here, using nothing either.
  const damage =
    !!use &&
    use.type !== 'utility' &&
    use.type !== 'enchant' &&
    !use.inFoundry &&
    !!formula &&
    !action.attackId &&
    !(using?.sendsAlone && action.tableDamage)
  return { save, damage, chip: !!use && !save && !damage }
}

/**
 * Is a concentration spell no longer held, for its damage to grey while its Cast is turned off
 * (item 139): one the character concentrates on nothing of, as the sheet says from module 0.29.0?
 * Never where the sheet says nothing of concentration, nor for a spell that takes none.
 */
function concentrationGone(
  action: SheetAction,
  held: ActionRows['held'],
): boolean {
  return action.concentration && !!held && !held.has(action.id)
}

/**
 * An action's other activities, after its first, which the action is, each with itself as an
 * action of its own, rolled and used as that activity alone. After each Cast, the action itself
 * where it's one, come the other activities of its spell, as the Spells tab lists the spell under
 * the item, while the item can cast it: those used after it's cast, such as Hex's Bonus Hex Damage,
 * each named for the spell too, and used as the copy's. So do those of a Cast that says nothing of
 * how it's cast, such as one whose spell first transforms, or first summons to a module before
 * 0.54.0. None is ever one of the action's own.
 */
export function otherActivities(
  action: SheetAction,
  spellbook: SheetSpellSection[],
): OtherActivity[] {
  const own = (action.activities ?? []).slice(1).flatMap(activity => [
    {
      activity,
      action: activityAction(action, activity),
      name: activity.name,
    },
    ...(activity.type === 'cast'
      ? spellActivities(activity.spellId, spellbook)
      : []),
  ])
  return [...spellActivities(action.spellId, spellbook), ...own].map(other => ({
    ...other,
    key: `${other.action.id}:${other.activity.id}`,
  }))
}

/**
 * The other activities of a spell an item casts, after its first, which its Cast is, as the copy of
 * it the Spells tab lists under the item has them; none while the item can't cast it.
 */
function spellActivities(
  spellId: string | null | undefined,
  spellbook: SheetSpellSection[],
): Omit<OtherActivity, 'key'>[] {
  if (!spellId) return []
  const spell = spellCopyOf(spellId, spellbook)
  if (!spell) return []
  return (spell.activities ?? []).slice(1).map(activity => {
    const used = activityAction(spell, activity)
    return { activity, action: used, name: used.name, spellId }
  })
}

/**
 * A spell an item casts, as an action of its own: the copy of it the Spells tab lists under the
 * item. None while the item can't cast it.
 */
export function spellCopyOf(
  spellId: string,
  spellbook: SheetSpellSection[],
): SheetAction | undefined {
  const copy = spellbook
    .flatMap(section => section.spells)
    .find(spell => spell.id === spellId && spell.castFrom?.usable !== false)
  return copy && spellAction(copy)
}

/**
 * The kinds of activity the app rolls or uses; others, such as a transformation, or a summoning to
 * a module before 0.54.0, are Foundry's, but where the module says the app may use them, from
 * module 0.58.0 as they are, marked `inFoundry`, their cards finished in Foundry.
 */
const FROM_APP = new Set(['attack', 'save', 'damage', 'heal', 'utility'])

/**
 * What a row says of a use made as it is, from module 0.58.0 (ROADMAP item 129), its card finished
 * in Foundry by the Gamemaster: of a transformation, that the Gamemaster transforms, at either
 * seat; of anything else, a summoning whose creature isn't in Foundry, and from module 0.61.0 any
 * spell's activity the app can't use itself, who finishes it, "Gamemaster finishes", or at the
 * Gamemaster's seat "You finish". Nothing of any other.
 */
export function inFoundryNote(
  use: SheetUse | null | undefined,
  role: SeatRole,
): string | undefined {
  if (!use?.inFoundry) return undefined
  return use.type === 'transform'
    ? 'Gamemaster transforms'
    : seatWords(role).finishNote
}

/**
 * What a use made as it is leaves the Gamemaster to finish in Foundry, from module 0.58.0, as the
 * tray says it: finishing it from its card, a summoning whose creature isn't in Foundry, and from
 * module 0.61.0 any spell's activity the app can't use itself; or transforming; and from module
 * 0.59.0 a transformation with a choice too, but where the game transforms them as it's cast
 * (`atOnce`); nothing for any other use.
 */
export function finishingOf(
  use: SheetUse | null | undefined,
): LocalUse['finishing'] {
  if (use?.type === 'transform' && use.transform) {
    return use.transform.atOnce ? undefined : 'transform'
  }
  if (!use?.inFoundry) return undefined
  return finishedFromCard(use) ? 'card' : 'transform'
}

/**
 * The one creature a transformation used as it is turns into, from module 0.61.0, as the tray
 * names it: the sheet's `form`, such as "Wolf", for a transformation marked `inFoundry`; nothing
 * for any other use, or where the sheet names none.
 */
export function formOf(use: SheetUse | null | undefined): string | undefined {
  return use?.type === 'transform' && use.inFoundry ? use.form : undefined
}

/**
 * The ways a row's own activities offer to use it (ROADMAP item 127): two or more, all of one kind
 * and all used from here, none a Cast, a use of another or one used after a spell is cast, on
 * anything but a spell, such as Wild Companion's two ways to summon, with a spell slot or with Wild
 * Shape; none otherwise.
 */
export function waysOf(action: SheetAction): SheetActivity[] {
  const ways = action.activities ?? []
  const [first] = ways
  if (!first || ways.length < 2 || action.type === 'spell') return []
  const fits = ways.every(
    way =>
      usedFromApp(way) &&
      way.type === first.type &&
      way.type !== 'cast' &&
      !way.spellId &&
      !way.forward &&
      way.consumesSlot !== false,
  )
  return fits ? ways : []
}

/** Does using a way spend some of a counter the sheet shows, as the module says? */
function spendsCounted(way: SheetActivity): boolean {
  return (way.activity?.spends ?? []).some(spend => spend.amount !== 0)
}

/** What a row takes only from the activity it's used as, which a row led by another drops. */
const LEAD_ONLY = [
  'tableDamage',
  'consumesSlot',
  'heldAt',
  'cast',
  'rollFormula',
  'attackArea',
  'check',
  'forward',
  'elvenAccuracy',
  'activationType',
] as const

/**
 * A row as it's shown and used (ROADMAP item 127): where its ways, as `waysOf` has them, begin with
 * one that spends nothing the sheet counts while a later one does, as Wild Companion's spell-slot
 * way before its Wild Shape way, it leads with the first that does, used as that way, its name
 * under the row's, and the others beneath it in their order; as it came otherwise. Its own
 * description and uses stay its own, the way's uses where it has none.
 */
export function ledAction(action: SheetAction): SheetAction {
  const ways = waysOf(action)
  const [first] = ways
  if (!first || spendsCounted(first)) return action
  const lead = ways.find(way => spendsCounted(way))
  if (!lead) return action
  const row: SheetAction = { ...action }
  for (const key of LEAD_ONLY) delete row[key]
  return {
    ...row,
    ...activityAction(action, lead),
    name: action.name,
    uses: action.uses ?? lead.uses,
    activityName: lead.name,
    activities: [lead, ...ways.filter(way => way !== lead)],
  }
}

/**
 * Is this an activity the app rolls or uses: one of a kind it does, or one the module says it can
 * roll or use, such as a spell a staff casts?
 */
export function usedFromApp(activity: SheetActivity): boolean {
  return (
    FROM_APP.has(activity.type) || !!(activity.attackId || activity.activity)
  )
}

/**
 * Is an activity shown faded: one used only in Foundry, a spell cast from charges not left, as
 * `castOf` says how it's cast, or one that uses another without the uses left it spends?
 */
export function dimmed(
  activity: SheetActivity,
  cast: SheetCast | null | undefined,
): boolean {
  return (
    !usedFromApp(activity) ||
    cast?.short === true ||
    activity.forward?.short === true
  )
}

/**
 * An activity's uses, beside it: none for a spell cast from its item's charges, or one that uses
 * another with the item's own uses, such as a spell's free casting, which are shown by the item
 * already.
 */
export function ownUses(
  activity: SheetActivity,
  parent: SheetAction,
): SheetAction['uses'] | undefined {
  const { uses } = activity
  const same =
    !!uses &&
    !!parent.uses &&
    uses.value === parent.uses.value &&
    uses.max === parent.uses.max
  return (activity.cast || activity.forward) && same ? undefined : uses
}

/**
 * What a spell cast from an item costs, as `castOf` says how it's cast, such as "1 charge"; for one
 * cast higher for more, what it may cost of what's left, such as "1–3 charges"; or that the item
 * hasn't enough left. Nothing for one that costs none, or a formula.
 */
export function castNote(
  cast: SheetCast | null | undefined,
): string | undefined {
  if (!cast?.charges) return undefined
  if (!cast.levels) return cast.short ? 'No charges left' : castCost(cast)
  const left = cast.levels.filter(({ short }) => !short)
  if (left.length === 0) return 'No charges left'
  const counts = left.flatMap(({ charges }) =>
    charges === null ? [] : [charges],
  )
  if (counts.length === 0) return castCost(cast)
  const [low, high] = [Math.min(...counts), Math.max(...counts)]
  return low === high ? chargesOf(low) : `${low}–${high} charges`
}

/**
 * What an activity that uses another spends, such as a spell's free casting, as `forward` says:
 * such as "1 use", or that not as many are left. Nothing for one that spends none, or what the
 * sheet can't count, such as a formula.
 */
export function forwardNote(
  forward: SheetForward | undefined,
): string | undefined {
  if (!forward?.charges) return undefined
  if (forward.short) return 'No uses left'
  return forward.charges === 1 ? '1 use' : `${forward.charges} uses`
}

/** How many more activities an action has than it shows while it's closed, such as "3 more". */
export function moreNote(count: number): string | undefined {
  return count > 0 ? `${count} more` : undefined
}

/**
 * How an action is activated, but where its section of the Actions tab says it already, as one
 * action does under Actions, or a reaction under Reactions.
 */
function activationIn(
  action: Pick<SheetAction, 'activation' | 'activationType'>,
  section?: string,
): string | null | undefined {
  return section && action.activationType === section
    ? undefined
    : action.activation
}

/**
 * What the count an action's row shows is called, as the game's chat names it once it's spent:
 * one of the item's activities' own by the activity too, as the row is, such as "Staff of Stars
 * (Starry Wisp)"; the item's own, or a resource's, by the item, whichever of its activities the
 * row is listed for, such as "Channel Divinity", not "Channel Divinity (Divine Sense)".
 */
export function usesName(
  action: Pick<SheetAction, 'name' | 'activityName'>,
  uses: SheetUses,
): string {
  const { counter } = uses
  return counter && 'item' in counter && counter.activity
    ? actionTitle(action)
    : action.name
}

/**
 * Is an action with more than one activity first one the app can't use, such as a transformation,
 * or a summoning to a module before 0.54.0, with the rest beneath it?
 */
export function firstInFoundry(action: SheetAction): boolean {
  const [first] = action.activities ?? []
  return !!first && !usedFromApp(first)
}

/**
 * The spell slot an activity of anything but a spell spends, from module 0.59.0 (item 131), as its
 * row says it: "1st-level slot", "2 1st-level slots", or where it may spend a higher one,
 * "1st-level slot or higher"; or from module 0.61.0 (item 144), "Regains a spell slot" for one that
 * gives a slot back. Nothing for one that does neither.
 */
export function slotNote(use: SheetUse | null | undefined): string | undefined {
  if (use?.slotBack) return 'Regains a spell slot'
  const spend = use?.spellSlot
  if (!spend) return undefined
  const slots = `${ordinal(spend.level)}-level ${spend.amount === 1 ? 'slot' : 'slots'}`
  const counted = spend.amount === 1 ? slots : `${spend.amount} ${slots}`
  return spend.levels ? `${counted} or higher` : counted
}

/**
 * What a row says of how it's used, alike in a list's row, a table's and an activity's beneath
 * either: what casting it from an item, or using another, costs; from module 0.59.0, the spell slot
 * an activity of anything but a spell spends, or from module 0.61.0 that it gives one back; whether
 * it's out of slots; from module 0.58.0, who finishes a use made as it is in Foundry; and whether
 * it's used only there.
 * @param foundry - Whether it's used only in Foundry: an activity's own, or a row's first.
 * @param role - Whose seat it's shown at, which says who finishes a use made as it is.
 */
export function rowNotes(
  { forward, activity }: Pick<SheetActivity, 'forward' | 'activity'>,
  {
    cast,
    spent,
    foundry,
    role,
  }: {
    cast?: SheetCast | null
    spent: boolean
    foundry: boolean
    role: SeatRole
  },
): (string | false | undefined)[] {
  return [
    castNote(cast),
    forwardNote(forward),
    slotNote(activity),
    spent && NO_SLOTS_LEFT,
    inFoundryNote(activity, role),
    foundry && 'Used in Foundry',
  ]
}

/**
 * What to say of one of an action's activities beneath it: how it's used and how far it reaches,
 * where that differs from the action, its kinds of damage, and whether it's out of slots, or used
 * only in Foundry.
 */
export function activityDetail(
  activity: SheetActivity,
  parent: SheetAction,
  spent: boolean,
  {
    section,
    range = true,
    cast,
    role,
  }: {
    /** The section of the Actions tab it's listed in. */
    section?: string
    /** Whether to say how far it reaches, which a table has a column for. */
    range?: boolean
    /** For a spell cast from an item, how, as `castOf` says. */
    cast?: SheetCast | null
    /** Whose seat it's shown at, which says who finishes a use made as it is. */
    role: SeatRole
  },
): (string | false | null | undefined)[] {
  return [
    activity.activation !== parent.activation &&
      activationIn(activity, section),
    range && activity.range !== parent.range && activity.range,
    [
      ...new Set(
        activity.damage.flatMap(part => (part.type ? [part.type] : [])),
      ),
    ].join(', '),
    ...rowNotes(activity, {
      cast,
      spent,
      foundry: !usedFromApp(activity),
      role,
    }),
  ]
}

/**
 * Does an action roll something beside its uses, which in a narrow list folds them away until it
 * opens: an attack, a saving throw, damage or healing, an enchantment, a check or a formula? Not a
 * plain Use, which leaves room for them.
 */
export function foldsUses(
  action: SheetAction,
  view: ReturnType<typeof viewOf>,
): boolean {
  return (
    action.toHit !== null ||
    !!action.save ||
    !!view.formula ||
    (!!view.uses.chip && !!enchantOf(action.activity)) ||
    !!action.check ||
    !!action.rollFormula
  )
}

/**
 * Where the description an action opens to is from, as what's rolled from it is named: the spell
 * an item is listed for, and the item, such as "Starry Wisp (Worn Bardic Eternal Flame)"; a spell
 * and the item it's cast from, if any; or else the item.
 */
export function originOf(
  action: SheetAction,
  spell?: SheetSpell,
): DescriptionOrigin {
  const { cast } = action
  if (cast?.text) {
    const name =
      spell?.name ??
      action.activityName ??
      action.activities?.[0]?.name ??
      action.name
    return {
      name: spellOrigin({
        name,
        castFrom: { name: action.castFrom?.name ?? action.name },
      }),
      item: action.id,
    }
  }
  if (action.type === 'spell') {
    return { name: spellOrigin(action), item: action.id }
  }
  return { name: action.name, item: action.id }
}

/**
 * What an action is, over its facts: for an item listed for a spell it casts, the spell's level,
 * and its school where the Spells tab lists it, and whom it's cast from; or else a spell's level,
 * or the item's type.
 */
export function metaOf(
  action: SheetAction,
  spell?: SheetSpell,
): string | undefined {
  const { cast } = action
  if (!cast?.text) {
    return joinParts(kindOf(action), !action.identified && 'Not identified')
  }
  const from = action.castFrom?.name ?? action.name
  if (spell) {
    return joinParts(
      spellKind(spell),
      cast.concentration && 'Concentration',
      `From ${from}`,
    )
  }
  return joinParts(
    cast.level === 0 ? 'Cantrip' : `Level ${cast.level} spell`,
    cast.concentration && 'Concentration',
    `Cast from ${from}`,
  )
}

/** What an action is: a spell's level, or else the item's type. */
function kindOf(action: SheetAction): string | undefined {
  if (action.type === 'spell') {
    return joinParts(
      action.level === 0 ? 'Cantrip' : `Level ${action.level ?? '?'} spell`,
      action.concentration && 'Concentration',
    )
  }
  return joinParts(KINDS[action.type], action.concentration && 'Concentration')
}

/**
 * An action's damage or healing, read for rolling: each part's formula as dice and numbers, its
 * dice with what Foundry does with them, such as Great Weapon Fighting's 2d6r<=2. Unset when
 * there's none, or a formula is beyond reading, such as one with a function in it. From module
 * 0.36.0, where the game makes it on its own (`mayGoAlone`), its item and activity, its plan, and
 * whether a number alone of it goes so; and from item 139 that it goes so with nothing spent where
 * its use's Cast is turned off (`free`).
 * @param numbers - Whether the game makes a number alone of it on its own, as `numberGoes` has it.
 * @param owed - What's used, while a use of it still owes that damage (`owedOf`): what its number
 *   rolls first, as an attack's does, where its Cast is turned off; else what its menu rolls, as
 *   the number uses it.
 */
function damageTarget(
  action: SheetAction,
  healing: boolean,
  free: boolean,
  numbers: boolean,
  owed: DamageTarget['owed'],
): DamageTarget | undefined {
  if (action.damage.length === 0) return undefined
  const parts: DamageTarget['parts'] = []
  for (const part of action.damage) {
    // A part with no formula throws nothing, as before.
    const terms = part.formula.trim() === '' ? [] : formulaTerms(part.formula)
    if (!terms) return undefined
    parts.push({ terms, type: part.type })
  }
  // Its attack's activity, or else the one its row uses.
  const activity = action.attackId ?? action.activity?.id
  const plan = action.tableDamage
  return {
    label: `${actionTitle(action)} ${healing ? 'healing' : 'damage'}`,
    parts,
    healing,
    formula: action.damage.map(part => part.formula).join(' + '),
    ...(action.attackId && {
      source: { item: action.id, activity: action.attackId },
    }),
    ...(owed && (free ? { source: owed } : { owed })),
    ...(plan &&
      activity &&
      mayGoAlone(plan, numbers) && {
        alone: {
          item: action.id,
          activity,
          plan,
          ...(numbers && { numbers: true as const }),
          ...(free && { free: true as const }),
        },
        // Its row, for its choices, from module 0.41.0.
        action,
      }),
  }
}

/**
 * A held spell's own damage or healing, to roll again with nothing cast or spent (ROADMAP items 191
 * and 192): on its own wherever the game takes it (`free`), by the dice the game plans for the
 * level the spell is held at, naming a slot of that level, left or not, which the game reads the
 * level from and doesn't spend. So nothing is left to ask but a kind; and where it doesn't go to
 * the game, the same dice are rolled here. Where the sheet doesn't say the level, as before module
 * 0.63.0, or the character has no slots of it, it's the row's own dice, the level asked as ever.
 * So it is where the level's dice would be rolled here and only the game can read them, as
 * homebrew's (@item.level)d8 from a module before 0.64.0. A cantrip and an item's copy have their
 * own dice, and name no slot.
 * @param spell - A spell the character concentrates on, as its row has it; of one an item casts,
 *   its copy (`spellCopyOf`), as the item's row has none of its dice.
 */
export function againTarget(
  spell: SheetAction,
  {
    spellbook,
    held,
    damage,
  }: Pick<ActionRows, 'spellbook' | 'held' | 'damage'>,
): DamageTarget | undefined {
  const { target } = viewOf(spell, { spellbook, held, damage })
  const plan = target?.alone?.plan
  if (!target?.alone || !plan) return target
  const own = { ...target, alone: { ...target.alone, free: true as const } }
  const level = held?.get(spell.id)?.level
  const pool = slotPools(spell, spellbook)?.find(each => each.level === level)
  if (!plan.choices || !pool) return own
  const at = alonePlan(plan, alonePicks(spell, spellbook, { slot: pool.id }))
  const alone = { ...own.alone, plan: at, slot: pool.id }
  if (at.normal === plan.normal) return { ...own, alone }
  const { parts, gameTotal } = damageRollOf(spell.name, {
    use: '',
    damage: at.normal,
  })
  const higher = {
    ...own,
    formula: at.normal.rolls.map(({ formula }) => formula).join(' + '),
    // One whose kind its roller chooses is named by all of them, as the row names it.
    parts: parts.map(({ type, terms }, index) => ({
      type: type ?? spell.damage[index]?.type ?? null,
      terms,
    })),
    alone,
  }
  return gameTotal && !damage.goesAlone(higher) ? own : higher
}

/**
 * Damage on its own as the row the picker showed has it once its choices are picked, from module
 * 0.41.0: rolled from the plans the game sends for it then, as its chips were drawn from them; as
 * it was where the row has none.
 */
export function pickedTarget(
  target: DamageTarget,
  row: SheetAction,
): DamageTarget {
  const plan = row.tableDamage
  if (!target.alone || !plan) return target
  return { ...target, action: row, alone: { ...target.alone, plan } }
}

/**
 * Damage on its own's plan as picked, from module 0.41.0: where the game takes its choices and
 * sends the row's, the plan they pick, else the plan as it came.
 */
export function pickedPlan(
  plan: TableDamagePlan,
  row: AloneRow | undefined,
  choice: AloneChoice,
): TableDamagePlan {
  return row
    ? alonePlan(
        plan,
        alonePicks(row.action, row.spells, aloneSelection(plan, row, choice)),
      )
    : plan
}

/**
 * The menu that asks which kind damage on its own is rolled as, where its plan offers a choice:
 * titled with what's rolled and how, such as "Fire Breath 6d6 · Critical hit", each kind a way to
 * roll it, critical or at its highest as chosen.
 * @param what - What's rolled: the action's name and the dice the plan picked.
 */
export function aloneKindMenu(
  what: string,
  kinds: { key: string; label: string }[],
  {
    critical,
    maximum,
    healing,
  }: { critical: boolean; maximum: boolean; healing?: boolean },
): { title: string; items: MenuItem<string>[] } {
  const how = [critical && 'Critical hit', maximum && 'Maximum']
    .filter(Boolean)
    .map(word => ` · ${word}`)
    .join('')
  let adjective = ''
  if (critical) adjective = 'critical '
  else if (maximum) adjective = 'maximum '
  return {
    title: `${what}${how}`,
    items: kinds.map(({ key, label }) => ({
      id: key,
      label: healing
        ? `Roll ${adjective}${label}`
        : `Roll ${adjective}${label} damage`,
      icon: healing ? HeartPulse : Swords,
      tint: healing ? 'text-primary' : 'text-damage',
    })),
  }
}

/**
 * The menu that asks which kind the damage or healing an attack or a use still owes is rolled as
 * (ROADMAP item 204), as damage on its own's does (`aloneKindMenu`): titled with the dice as the
 * game will throw them, a critical hit's as it doubled them, changed as the player chose, whether
 * now or as it was used; or with what the tray says of dice the app can't read.
 * @param name - What it was made with, such as "Chromatic Orb".
 * @param modifiers - How the player changes it now, if they do.
 */
export function owedKindMenu(
  name: string,
  due: DueDamage,
  modifiers?: DamageModifiers,
) {
  const { damage } = due
  const game = damageRollOf(name, due, undefined, modifiers)
  // Its kind is still to choose, so none is named.
  const parts = game.parts.map(({ terms }) => ({ terms, type: null }))
  const formula =
    damage.plannable && !game.gameTotal && reshapes(game.modifiers)
      ? formulaOf(withModifiers(parts, game.modifiers, game.perDie))
      : damage.rolls.map(roll => roll.formula).join(' + ')
  return aloneKindMenu(`${name} ${formula}`, choicesOf(damage), {
    critical: damage.critical,
    maximum: game.modifiers?.maximize === true,
    healing: damage.healing,
  })
}

/**
 * What a damage chip's menu offers, of what dice, where it isn't using its spell or feature:
 * for damage due on an attack or a use, as the game will throw it, a critical hit's dice as it
 * doubled them, its highest only where its formula takes no die away nor explodes one, and only
 * where it may be changed (`modifies`); for damage on its own, as `aloneMenu` has it; else a
 * critical hit's, but for healing, and its dice changed. None where it would offer nothing.
 * @param due - The damage due on its attack, or on a use of it, if any.
 * @param alone - Whether it goes to the table on its own.
 */
export function damageMenuChoices(
  target: DamageTarget,
  {
    modifies,
    due,
    alone,
  }: { modifies: boolean; due?: DueDamage; alone: boolean },
) {
  if (due) {
    if (!modifies) return
    const game = damageRollOf(target.label, due)
    const choices = damageChanges(
      game.parts,
      game.fixed,
      diceTakenAway(due.damage) || unmaximizable(due.damage),
    )
    return choices.length > 0
      ? {
          // What it owes, as the tray's own menu names it: after a critical hit, or for a spell
          // cast higher, more dice than its row's.
          formula: due.damage.rolls.map(roll => roll.formula).join(' + '),
          parts: game.parts,
          perDie: game.perDie,
          choices,
        }
      : undefined
  }
  if (target.alone?.plan && alone) return aloneMenu(target, modifies)
  const changed: RollChoice[] = damageChanges(target.parts)
  const choices: RollChoice[] = target.healing
    ? changed
    : ['critical', ...changed]
  return choices.length > 0 ? { parts: target.parts, choices } : undefined
}

/**
 * What damage on its own's menu offers, as the game will throw it: a critical hit's only where it
 * makes one, never of healing; its highest and its dice changed only where it takes damage changed.
 */
function aloneMenu(target: DamageTarget, modifies: boolean) {
  const { alone } = target
  const plan = alone?.plan
  if (!alone || !plan) return
  const game = aloneRollOf(
    target.label.replace(/ (damage|healing)$/, ''),
    alone,
  )
  const choices: RollChoice[] = [
    ...(plan.critical && !target.healing ? (['critical'] as const) : []),
    ...(modifies && game
      ? damageChanges(
          game.parts,
          game.fixed,
          diceTakenAway(plan.normal) || unmaximizable(plan.normal),
        )
      : []),
  ]
  if (!game || choices.length === 0) return
  return { parts: game.parts, perDie: game.perDie, choices }
}

/**
 * What an action's row says under its name: a note, such as the item an activity is one of; the
 * activity it's listed for; how it's activated, but where its section says it already, and its
 * reach; its kinds of damage; what casting it from an item, or using another, costs; whether it's
 * out of slots, or first used only in Foundry; while it's closed, how many more activities it
 * has; and what recharges its uses.
 * @param more - How many more activities it has than it shows: none while it's open.
 */
export function entryDetail(
  action: SheetAction,
  {
    note,
    section,
    view,
    cast,
    more,
    uses,
    role,
  }: {
    note?: string
    section?: string
    view: ReturnType<typeof viewOf>
    cast: SheetCast | null | undefined
    more: number
    uses: SheetUses | null | undefined
    /** Whose seat it's shown at, which says who finishes a use made as it is. */
    role: SeatRole
  },
): string | undefined {
  return joinParts(
    note,
    action.activityName,
    activationIn(action, section),
    action.range,
    view.types.join(', '),
    ...rowNotes(action, {
      cast,
      spent: view.spent,
      foundry: firstInFoundry(action),
      role,
    }),
    moreNote(more),
    // What recharges its uses, as dnd5e's stat block says it, in place of "Recharge [5+]".
    uses?.recharge ? rechargeWords(uses.recharge) : undefined,
  )
}
