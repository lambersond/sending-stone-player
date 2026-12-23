import { ROLLING_WORDS } from '@/features/rolling/constants'
import { cameTo, shownTotal, tableLine } from '@/features/rolling/utils/brief'
import { damageDue } from '@/features/rolling/utils/damage-due'
import { damageBadge } from '@/features/rolling/utils/tray-words'
import type { RowLine, RowRoll, RowUse } from './types'
import type { OtherActivity } from '../action-entry/types'
import type { Creature } from '@/features/rolling/types'
import type {
  AttackSource,
  LocalDamage,
  LocalRoll,
  LocalUse,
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
 * @param rolls - The pane's rolls, newest first.
 * @param states - Their way to the game, in the order they were sent.
 */
export function lastUse(
  rolls: readonly LocalRoll[],
  states: ReadonlyMap<string, TableRollState>,
): RowRoll | undefined {
  const use = rolls.find(
    (roll): roll is LocalUse =>
      roll.kind === 'use' && !!states.get(roll.id)?.source,
  )
  const state = use && states.get(use.id)
  if (!state) return undefined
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
 * The pane's last use as this row says it: made as the row's own activity, or as one of its
 * others, by its name; none where another row made it.
 */
export function rowUseOf(
  last: RowRoll | undefined,
  action: SheetAction,
  others: readonly OtherActivity[],
): RowUse | undefined {
  const source = last?.state.source
  if (!source) return undefined
  if (isOf(source, action)) return { last }
  const other = others.find(each => isOf(source, each.action))
  return other && { last, part: other.name }
}

/** Whether a use was of this action: its item and its activity, both. */
function isOf(source: AttackSource, action: SheetAction): boolean {
  return source.item === action.id && source.activity === action.activity?.id
}

/**
 * What a row's line says of its use, in the words the tray and the toasts say it in, and no number
 * twice: the use's way to the game; that its dice are in the air; or what they came to, and their
 * own way there. Its damage or healing is owed where the tray offers it, and where the game turned
 * down what was rolled of it, as the row's own number then rolls it.
 * @param role - The seat it's said to.
 * @param creature - The creature the pane is for, where it isn't the character.
 */
export function lineOf(
  { use, state, after }: RowRoll,
  role: SeatRole,
  creature?: Creature,
): RowLine {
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
