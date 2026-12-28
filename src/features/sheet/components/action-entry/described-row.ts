import {
  actionTitle,
  againTarget,
  castNote,
  forwardNote,
  spellCopyOf,
  verbOf,
  viewOf,
} from './utils'
import { choicesOf } from '@/features/rolling/utils/damage-due'
import { NO_SLOTS_LEFT } from '@/features/sheet/constants'
import { noSlotLeft, ordinal, slotPools } from '@/utils/action-groups'
import { castOf } from '@/utils/casts'
import { sameCounter } from '@/utils/requests/status'
import type { ActionRows, DamageTarget } from './types'
import type {
  DescribedPart,
  DescribedPress,
  DescribedRoll,
  DescribedRow,
} from '../description-actions/types'
import type {
  DamagePreview,
  SheetAction,
  SheetForward,
  SheetSpellSection,
} from '@/types/sending-stone'

/*
 * What a row hands the description it opens to, for the dice in it that are the same as the row's
 * number (ROADMAP item 191): what a press on them does, and what casting or using the row costs, as
 * the menu they open says it.
 */

/** What of all a row needs says what its dice do. */
type Rows = Pick<
  ActionRows,
  'spellbook' | 'casts' | 'held' | 'damage' | 'counter' | 'legendary'
>

/**
 * A row's damage or healing, for its description, and what a press on the same dice there does; and
 * its own roll, for a cantrip or a feature, as its text's dice may be fewer, and for a spell that's
 * held. None for a row with none; nor for one whose player chooses its kind, but while what it owes
 * is rolled, or its own roll goes to the game: either asks it, where the text doesn't say. And none
 * for one that rolls twice or more, each a kind they choose, unless one choice is for all of them
 * (`partsOf`).
 * @param spellId - For an item's that casts a spell, the spell's copy.
 */
export function describedRow(
  action: SheetAction,
  view: ReturnType<typeof viewOf>,
  rows: Rows,
  spellId: string | null | undefined = action.spellId,
): DescribedRow | undefined {
  // An item's row has none of its spell's plans, and it's the spell that's concentrated on.
  const copy = spellId ? spellCopyOf(spellId, rows.spellbook) : undefined
  const spell = action.type === 'spell' ? action : copy
  const plan = (action.tableDamage ?? spell?.tableDamage)?.normal
  const parts = partsOf(action.damage, plan?.rolls)
  if (!view.formula || !parts) return undefined
  const held = !!spell && !!rows.held?.has(spell.id)
  const grows = growing(action)
  const target = held || grows ? againTarget(spell ?? action, rows) : undefined
  // None where the game can't make its damage on its own, as before module 0.36.0: the text's own
  // dice are rolled then, which it can make.
  const own = target?.alone && describedRoll(target, spell, rows)
  const owed = owedPress(action, view, rows)
  // Rolled here alone, its own would be the first of its kinds, whichever the text names: the
  // text's own dice are rolled then, as the kind it names.
  const asks = !!owed || (!!target && rows.damage.goesAlone(target))
  if (!asks && plan && choicesOf(plan).length > 0) return undefined
  return {
    formula: view.formula,
    healing: view.healing,
    parts,
    press:
      owed ??
      (held ? { kind: 'rolls', roll: own } : askPress(action, view, rows)),
    ...(grows && { grows }),
    ...(own && { own }),
  }
}

/**
 * A row's parts, each with the kinds its player chooses among, where they do. Where one roll has a
 * kind to choose, only where there are as many parts as rolls: dnd5e adds up those of one kind, and
 * a roll's kinds are then no part's. Where two or more have, only the first's is asked, or read
 * from a text. That answers for all where all offer the same kinds and are added up as one part, as
 * Chaos Bolt's 2d8 and 1d6; else the row has no parts here, and a text's own dice are rolled, each
 * as the kind it says.
 */
function partsOf(
  damage: SheetAction['damage'],
  rolls: DamagePreview['rolls'] = [],
): DescribedPart[] | undefined {
  const choices = rolls.flatMap(({ types }) =>
    types && types.length > 1 ? [types.map(({ key }) => key)] : [],
  )
  if (choices.length > 1) {
    const [kinds] = choices
    const one =
      damage.length === 1 &&
      choices.length === rolls.length &&
      choices.every(each => sameKinds(each, kinds))
    return one ? damage.map(part => ({ ...part, kinds })) : undefined
  }
  if (rolls.length !== damage.length) return damage
  return damage.map((part, index) => {
    const kinds = rolls[index].types?.map(({ key }) => key)
    return kinds ? { ...part, kinds } : part
  })
}

/** Whether two rolls offer the same kinds, in whichever order. */
const sameKinds = (one: string[], other: string[]) =>
  one.length === other.length && one.every(kind => other.includes(kind))

/**
 * Whether a row's number grows with its character, while its text goes on saying its 1st-level
 * dice: a cantrip's, whoever or whatever casts it, or a feature's own (ROADMAP item 195). Not a
 * leveled spell's or an item's, whose fewer dice may be another roll altogether.
 */
function growing({ type, level, cast }: SheetAction): DescribedRow['grows'] {
  if (cast) return cast.level === 0 ? 'cantrip' : undefined
  if (level === 0) return 'cantrip'
  return type === 'feat' ? 'feature' : undefined
}

/**
 * A press while an attack or a use of the row still owes the dice at the table: what the row's
 * number does then; or where the text names one of the kinds its player chooses among, rolls them
 * as that at once. None while nothing's owed.
 */
function owedPress(
  { id, activity }: SheetAction,
  { target, uses }: ReturnType<typeof viewOf>,
  { damage }: Rows,
): DescribedPress | undefined {
  // An attack's, or a use's whose Cast is turned off since; or a use's, where it's the row's number
  // that uses it.
  const source =
    target?.source ??
    (uses.damage && activity && { item: id, activity: activity.id })
  if (!target || !source || !damage.owes(source)) return undefined
  return {
    kind: 'owed',
    asksKind: damage.asksKind(source),
    onRoll: (anchor, type) =>
      damage.onRoll({ ...target, source }, anchor, { type }),
  }
}

/**
 * A press with nothing owed or held: asks whether to cast or use the row, where its number does, or
 * to roll the dice alone; or rolls them, where its number only rolls.
 */
function askPress(
  action: SheetAction,
  { uses }: ReturnType<typeof viewOf>,
  rows: Rows,
): DescribedPress {
  const onUse = uses.damage
  if (!onUse) return { kind: 'rolls' }
  return {
    kind: 'asks',
    name: actionTitle(action),
    verb: verbOf(action),
    cost: costNote(action, rows),
    alone: aloneNote(action, rows.spellbook),
    onUse: anchor => onUse(anchor),
  }
}

/** A row's own damage or healing on its own, for nothing, as its description's dice roll it. */
function describedRoll(
  target: DamageTarget,
  spell: SheetAction | undefined,
  { spellbook, damage }: Rows,
): DescribedRoll {
  const slot = target.alone?.slot
  const pool =
    spell && slotPools(spell, spellbook)?.find(({ id }) => id === slot)
  const level = pool?.level ?? 0
  return {
    ...(level > (spell?.level ?? 0) && { level: ordinal(level) }),
    menu: damage.menuOf(target),
    onRoll: (anchor, way) => damage.onRoll(target, anchor, way),
  }
}

/**
 * What casting or using a row costs, such as "Spends a spell slot", "Spends 1–3 charges" or "Spends
 * 1 use"; or that not as many are left. "Spends nothing" only where the sheet says so of its damage
 * on its own, which counts all that using it spends, such as Hit Dice, but a creature's legendary
 * actions, so never where it has any. None where it costs what the sheet can't count; but beside
 * uses, or a feature's spell slot, that's left unsaid, as the sheet doesn't tell it from those.
 */
function costNote(
  action: SheetAction,
  { spellbook, casts, counter, legendary }: Rows,
): string | undefined {
  if (noSlotLeft(action, spellbook)) return NO_SLOTS_LEFT
  // One of a spell's used after it's cast costs none of what casting it from its item does.
  const cast = action.consumesSlot === false ? undefined : castOf(action, casts)
  if (cast) return spending([castNote(cast)])
  const uses = action.forward ?? usesSpent(action, counter)
  if (!uses) return undefined
  const nothing = !legendary && action.tableDamage?.spends?.length === 0
  return (
    spending([slotsSpent(action, spellbook), forwardNote(uses)]) ??
    (nothing ? 'Spends nothing' : undefined)
  )
}

/** Costs in one line, such as "Spends 1 use"; or the note of one that's short, "No uses left". */
function spending(notes: (string | undefined)[]): string | undefined {
  const costs = notes.filter(note => note !== undefined)
  if (costs.length === 0) return undefined
  return (
    costs.find(cost => cost.endsWith(' left')) ??
    `Spends ${costs.join(' and ')}`
  )
}

/** The spell slots that casting a spell takes, or using anything else that spends any, if any. */
function slotsSpent(
  action: SheetAction,
  spellbook: SheetSpellSection[],
): string | undefined {
  // With no slot left, a spell with a use of its own left is cast with that.
  const spell =
    action.consumesSlot !== false &&
    slotPools(action, spellbook)?.some(({ value }) => value > 0)
  const amount = spell ? 1 : action.activity?.spellSlot?.amount
  if (!amount) return undefined
  return amount === 1 ? 'a spell slot' : `${amount} spell slots`
}

/**
 * How many uses a row spends, its own and others', and whether any has fewer left than that. One
 * that an item counts twice, on itself and on its activity, is one. None where the sheet can't
 * count them: a formula's, or something only its damage on its own says it spends, such as Hit
 * Dice, which that says of a feature's spell slot too.
 */
function usesSpent(
  { activity, tableDamage, uses: own }: SheetAction,
  counter: ActionRows['counter'],
): SheetForward | undefined {
  const spends = activity?.spends ?? []
  if (spends.some(({ amount }) => amount === null)) return undefined
  const told = spends.length > 0 || !!activity?.spellSlot
  if (!told && tableDamage?.spends?.includes('uses')) return undefined
  const costs = new Map<string, number>()
  let short = false
  for (const { counter: spent, amount } of spends) {
    // One it gives some back of costs nothing.
    const cost = Math.max(amount ?? 0, 0)
    const uses = sameCounter(spent, own?.counter) ? own : counter?.(spent)?.uses
    const from = 'item' in spent ? spent.item : spent.resource
    costs.set(from, Math.max(costs.get(from) ?? 0, cost))
    short ||= !!uses && uses.value < cost
  }
  const charges = [...costs.values()].reduce((all, cost) => all + cost, 0)
  return { charges, short }
}

/** What rolling a row's dice alone doesn't do. */
function aloneNote(
  action: SheetAction,
  spellbook: SheetSpellSection[],
): string {
  if (verbOf(action) === 'Use') return 'Nothing used or spent'
  return slotPools(action, spellbook)
    ? 'Nothing cast, no slot spent'
    : 'Nothing cast or spent'
}
