import { againName, rowCasts } from '../kept-rolls/utils'
import { ROLLING_WORDS } from '@/features/rolling/constants'
import { cameTo, shownTotal, tableLine } from '@/features/rolling/utils/brief'
import { damageDue } from '@/features/rolling/utils/damage-due'
import { damageBadge } from '@/features/rolling/utils/tray-words'
import type { RowLine, RowRoll, RowRolls, RowUse } from './types'
import type { OtherActivity } from '../action-entry/types'
import type { Creature } from '@/features/rolling/types'
import type {
  AttackSource,
  LocalDamage,
  LocalRoll,
  SpellCast,
  TableRollState,
} from '@/types/roll'
import type { SeatRole } from '@/types/seats'
import type { SheetAction } from '@/types/sending-stone'

/**
 * The last use the pane made from a row, and the damage or healing rolled after it; none before
 * any. An enchantment ended from its own row, with its switch or its End, counts, as that's a use
 * of its row. Charges spent, coins given, an enchantment ended from its item's list and the like
 * are uses among the pane's rolls too, but of no row's activity: their way to the game has no
 * source. So a row goes on saying what it enchanted once that's ended from the list, or in Foundry.
 * A spell's later roll is passed over, for what was used last to keep its line (`laterRolls`).
 * @param rolls - The pane's rolls, newest first.
 * @param states - Their way to the game, in the order they were sent.
 */
export function lastUse(
  rolls: readonly LocalRoll[],
  states: ReadonlyMap<string, TableRollState>,
): RowRoll | undefined {
  const used = usesOf(rolls, states).find(({ state }) => !state.later)
  return used && withAfter(used, rolls, states)
}

/**
 * The spells' later rolls made since the last use (ROADMAP item 192), newest first, each with what
 * was rolled after it, as `lastUse` has its own: a use clears them all.
 */
export function laterRolls(
  rolls: readonly LocalRoll[],
  states: ReadonlyMap<string, TableRollState>,
): RowRoll[] {
  const uses = usesOf(rolls, states)
  const last = uses.findIndex(({ state }) => !state.later)
  return uses
    .slice(0, last === -1 ? undefined : last)
    .map(used => withAfter(used, rolls, states))
}

/**
 * Every use the pane made from a row, and every held spell's damage or healing it rolled again,
 * newest first, with its way to the game.
 */
function usesOf(
  rolls: readonly LocalRoll[],
  states: ReadonlyMap<string, TableRollState>,
): Pick<RowRoll, 'use' | 'state'>[] {
  return rolls.flatMap(use => {
    if (use.kind !== 'use' && use.kind !== 'damage') return []
    const state = states.get(use.id)
    return state && (state.source ?? state.later) ? [{ use, state }] : []
  })
}

/** A use with the damage or healing rolled after it, if any. */
function withAfter(
  { use, state }: Pick<RowRoll, 'use' | 'state'>,
  rolls: readonly LocalRoll[],
  states: ReadonlyMap<string, TableRollState>,
): RowRoll {
  // Rolled again where the game turned the first down: the last sent is the one that counts.
  const [id, after] =
    [...states].findLast(
      ([, { follows }]) => !!follows && follows === state.requestId,
    ) ?? []
  if (!after) return { use, state }
  // Among the rolls only once its dice land.
  const damage = rolls.find(
    (roll): roll is LocalDamage => roll.kind === 'damage' && roll.id === id,
  )
  return { use, state, after: { state: after, damage } }
}

/**
 * The spell used last from this page, as the game has made it, its later rolls aside, and the slot
 * it was cast with (ROADMAP item 192): none where that was anything else, such as a weapon's attack
 * or a feature, nor before any.
 * @param states - The pane's rolls' way to the game, in the order they were sent.
 */
export function madeLast(
  states: ReadonlyMap<string, TableRollState>,
): SpellCast | undefined {
  return [...states.values()].findLast(
    ({ source, later, status }) => source && !later && status === 'done',
  )?.cast
}

/**
 * One of the pane's uses as this row says it: made as the row's own activity, or as one of its
 * others, by its name; or a held spell's damage or healing rolled again, in the row that casts the
 * spell, as its button there is called; none where another row made it.
 */
export function rowUseOf(
  last: RowRoll | undefined,
  action: SheetAction,
  others: readonly OtherActivity[],
): RowUse | undefined {
  if (!last) return undefined
  const { use, state } = last
  const { source, later } = state
  if (use.kind === 'damage') {
    return later && rowCasts(action, others, later)
      ? { last, part: againName(use, later.item === action.id) }
      : undefined
  }
  if (!source) return undefined
  if (isOf(source, action)) return { last }
  const other = others.find(each => isOf(source, each.action))
  return other && { last, part: other.name }
}

/**
 * The use a row's line says: the newest of the row's own, a spell's later roll or the last use;
 * none once the player has closed its line, as an older one never takes its place.
 */
export function shownUseOf(
  { last, later, closed }: Pick<RowRolls, 'last' | 'later' | 'closed'>,
  action: SheetAction,
  others: readonly OtherActivity[],
): RowUse | undefined {
  const used = [...later, last]
    .map(roll => rowUseOf(roll, action, others))
    .find(Boolean)
  return used && !closed.has(used.last.use.id) ? used : undefined
}

/** Whether a use was of this action: its item and its activity, both. */
function isOf(source: AttackSource, action: SheetAction): boolean {
  return source.item === action.id && source.activity === action.activity?.id
}

/**
 * What a row's line says of its use, in the words the tray and the toasts say it in, and no number
 * twice: the use's way to the game; that its dice are in the air; or what they came to, and their
 * own way there. Where the game surely didn't make them, so that they're still owed, and they're
 * then rolled from its card in Foundry, the use's way says so in their place (ROADMAP item 214).
 * Its damage or healing is owed where the tray offers it, and where the game turned down what was
 * rolled of it, as the row's own number then rolls it.
 * @param role - The seat it's said to.
 * @param creature - The creature the pane is for, where it isn't the character.
 */
export function lineOf(
  roll: RowRoll,
  role: SeatRole,
  creature?: Creature,
): RowLine {
  const { use, state } = roll
  const rolledHere = state.fromCard ? undefined : roll.after
  // A held spell's own rolled again is the damage itself, and follows no use.
  const after = use.kind === 'damage' ? { state, damage: use } : rolledHere
  const owed =
    damageDue(use, state) || (!!after && !!state.damage && !state.damaged)
  if (after?.damage) {
    const { damage } = after
    const words = cameTo(damage, after.state)
    const said = words && shownTotal(damage, after.state)
    const way = tableLine(damage, after.state, role, creature, said)
    return {
      tone: way?.tone ?? 'made',
      came: words
        ? { words, badge: damageBadge(damage.healing, damage.critical) }
        : undefined,
      says: way?.text ?? '',
      owed,
    }
  }
  if (after) {
    // Nothing is owed with its dice in the air, though the game may have turned them down already.
    const cast = tableLine(use, { ...state, damaged: true }, role, creature)
    return {
      tone: 'pending',
      says: `${cast?.text ?? ''} · ${ROLLING_WORDS}`,
      owed: false,
    }
  }
  const way = tableLine(use, state, role, creature)
  return { tone: way?.tone ?? 'made', says: way?.text ?? '', owed }
}

/** Words whose "at the table" is never broken across two lines, however narrow the row. */
export function wholeWords(words: string): string {
  return words.replaceAll(/at the table/gi, said =>
    said.replaceAll(' ', '\u00A0'),
  )
}
