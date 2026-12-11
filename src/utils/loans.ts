import { isUnderWay, pickCombatFor } from '@/utils/table-view'
import type { SheetSeat } from '@/types/character'
import type { LendOffer, LendPlayer, LinkNews, LoanLink } from '@/types/loans'
import type { CombatSnapshot } from '@/types/sending-stone'
import type { CompanionAsked } from '@/types/table'

// A character its campaign's Gamemaster lends to another of its players (item 107): whom Lend
// offers, the order of a seat's strip's links and the news of each, and the check every loan's
// action makes of the ids it's sent.

/**
 * Whom Lend offers on one of a campaign's rows: no one on a row no player has chosen, or one the
 * campaign's Gamemaster plays; else every other player's character in the campaign playing one of
 * its actors, but the Gamemaster's and the row's player's own, each with what it already plays
 * for others; by account, then character. A player whose own character is lent out is offered.
 * @param players - The campaign's players' characters.
 * @param row - The row, by its player's character, unset while no player has chosen it.
 * @param ownerId - The campaign's Gamemaster.
 */
export function lendOffers(
  players: LendPlayer[],
  row: { characterId?: string },
  ownerId: string,
): LendOffer[] {
  const lent = players.find(({ id }) => id === row.characterId)
  if (!lent || lent.userId === ownerId) return []
  return players
    .filter(
      ({ actorId, userId }) =>
        !!actorId && userId !== ownerId && userId !== lent.userId,
    )
    .map(({ id, name, user, loansHeld }) => ({
      characterId: id,
      player: user.name,
      character: name,
      holds: loansHeld.map(({ character }) => ({
        name: character.name,
        player: character.user.name,
      })),
    }))
    .toSorted(
      (a, b) =>
        a.player.localeCompare(b.player) ||
        a.character.localeCompare(b.character),
    )
}

/**
 * A strip's link's news: the game asking its character for a save, or for the dice of a typed
 * roll's run, as a companion's asks are marked (`companionAsks`); then its turn, where its own
 * encounter is under way at it, as the seat sees the encounter, so a hidden combatant's turn is
 * no one's.
 * @param combats - Every combat held for the campaign, most recently changed first.
 * @param asked - What the game asks of the seat's links' characters now, by actor.
 */
export function linkNews(
  link: Pick<LoanLink, 'actorId'>,
  combats: CombatSnapshot[],
  asked: CompanionAsked[],
): LinkNews[] {
  const ask = asked.find(({ key }) => key === link.actorId)
  const combat = pickCombatFor(
    combats,
    ({ character }) => character === link.actorId,
  )
  const current =
    combat && isUnderWay(combat)
      ? combat.combatants.find(({ id }) => id === combat.combatantId)
      : undefined
  const turn = current?.character === link.actorId && current.hidden !== true
  return [
    ...(ask
      ? [
          {
            kind: 'ask' as const,
            label: ask.label,
            ...(ask.dice && { dice: true as const }),
          },
        ]
      : []),
    ...(turn ? [{ kind: 'turn' as const }] : []),
  ]
}

const byName = (a: LoanLink, b: LoanLink) => a.name.localeCompare(b.name)

/**
 * A seat's strip's links in their order: at a character lent to the seat's user, the guest's own
 * character first, then the others lent to them through it, by name; at the guest's own page,
 * those lent to them through it, by name.
 * @param held - The loans held through the guest's own character, as `seatLoans` reads them.
 */
export function orderedLinks(
  held: LoanLink[],
  seat: Pick<SheetSeat, 'characterId' | 'guest'>,
): LoanLink[] {
  const lent = held
    .filter(({ characterId }) => characterId !== seat.characterId)
    .toSorted(byName)
  if (!seat.guest) return lent
  const { id, name, actorId, manualDice } = seat.guest.via
  return [
    { characterId: id, name, actorId, manualDice, status: 'own' },
    ...lent,
  ]
}

/**
 * Whether every value a client sent as an id is one: a string, not empty. The loans' actions ask
 * it first, so that nothing else reaches a Prisma `where`, which would read an object such as
 * `{ not: '' }` as a filter.
 */
export function areIds(...values: unknown[]): boolean {
  return values.every(value => typeof value === 'string' && value !== '')
}
