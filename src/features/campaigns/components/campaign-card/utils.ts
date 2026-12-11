import {
  heldEndsWords,
  lentEndsWords,
} from '@/features/campaigns/components/campaign-controls/constants'
import type { CharacterRow, LoanControl } from './types'

/**
 * Which of a loan's controls a character's row draws (item 107): Take back while it's lent, for
 * that loan; else Lend where another player can be chosen; neither on a row no player has chosen,
 * nor on one its Gamemaster plays, which offers no one.
 */
export function loanControl(
  row: Pick<CharacterRow, 'characterId' | 'lentTo' | 'offers'>,
): LoanControl | undefined {
  if (!row.characterId) return undefined
  if (row.lentTo) return { kind: 'take-back', lentTo: row.lentTo }
  if (row.offers?.length) return { kind: 'lend', offers: row.offers }
  return undefined
}

/**
 * What removing a row's player ends besides (item 107), a sentence each: its guest's play, where
 * it's lent, then theirs of each character lent to them through it.
 */
export function removeEnds(
  row: Pick<CharacterRow, 'name' | 'player' | 'lentTo' | 'holds'>,
): string[] {
  const player = row.player ?? ''
  return [
    ...(row.lentTo ? [lentEndsWords(row.name, row.lentTo.player)] : []),
    ...(row.holds ?? []).map(held => heldEndsWords(player, held)),
  ]
}
