import prisma from '@/clients/prisma'
import { getCharacter } from '@/db/characters'
import { FOUNDRY_ID } from '@/db/constants'
import { heldLoan } from '@/db/loans'
import type { Character, SheetSeat } from '@/types/character'
import type { ConnectedCharacter } from '@/types/sending-stone'

// Who is at a character's sheet (#156). A player reaches their own character's sheet through
// their Character; from item 107 a player reaches a character its campaign's Gamemaster lent them
// through their own character in its campaign, as its player, with their own place in its chat and
// typed-dice switch; a campaign's Gamemaster reaches any of the campaign's characters' sheets
// through the campaign they own, without claiming the character. Every route that reads a sheet,
// its descriptions, rolls, prompts or chat resolves a seat one of these three ways and scopes all
// it does by it, never by ids in a request's body.

/** A player at their own character's sheet. */
export function playerSeat(character: Character, userId: string): SheetSeat {
  return {
    name: character.name,
    gameUrl: character.gameUrl,
    campaignTitle: character.campaignTitle,
    campaignId: character.campaignId,
    actorId: character.actorId,
    chatReadAt: character.chatReadAt,
    manualDice: character.manualDice,
    role: 'player',
    userId,
    characterId: character.id,
  }
}

/**
 * A player at a character's sheet, found by its id: their own Character's, else from item 107 one
 * lent to them through their own character in its campaign (`loanSeat`).
 * @returns Undefined for a character that is neither the user's nor lent to them.
 */
export async function getPlayerSeat(
  userId: string,
  characterId: string,
): Promise<SheetSeat | undefined> {
  const character = await getCharacter(userId, characterId)
  if (character) return playerSeat(character, userId)
  const loan = await heldLoan(userId, characterId)
  return loan ? loanSeat(loan, userId) : undefined
}

/**
 * A guest at a character lent to them (item 107), as its player, with the loan's own place in its
 * chat and typed-dice switch: only while the character and the guest's own are both in the loan's
 * campaign, the character still plays the actor lent, and the guest's own plays one. One hop: the
 * guest's own is always their own Character, never one lent to them.
 */
function loanSeat(
  loan: NonNullable<Awaited<ReturnType<typeof heldLoan>>>,
  userId: string,
): SheetSeat | undefined {
  const { character, guestCharacter: via } = loan
  if (
    character.campaignId !== loan.campaignId ||
    via.campaignId !== loan.campaignId ||
    character.actorId !== loan.actorId ||
    !via.actorId
  ) {
    return undefined
  }
  return {
    name: character.name,
    gameUrl: character.campaign?.origin ?? character.gameUrl,
    campaignTitle: character.campaign?.title ?? character.campaignTitle,
    campaignId: loan.campaignId,
    actorId: loan.actorId,
    chatReadAt: loan.chatReadAt?.toISOString(),
    manualDice: loan.manualDice,
    role: 'player',
    userId,
    characterId: character.id,
    guest: {
      loanId: loan.id,
      via: {
        id: via.id,
        name: via.name,
        actorId: via.actorId,
        manualDice: via.manualDice,
      },
    },
  }
}

/**
 * The page's character, from a player's seat: its id the seat's character's, and the rest as the
 * seat has them, so a lent character's page draws as its player's does, with the guest's own place
 * in its chat and typed-dice switch (item 107).
 */
export function characterOf(seat: SheetSeat): Character {
  return {
    id: seat.characterId ?? '',
    name: seat.name,
    gameUrl: seat.gameUrl,
    campaignTitle: seat.campaignTitle,
    campaignId: seat.campaignId,
    actorId: seat.actorId,
    chatReadAt: seat.chatReadAt,
    manualDice: seat.manualDice,
  }
}

/**
 * The Gamemaster at one of their campaign's characters' sheets: only the campaign's owner, and
 * only for an actor in its roster, claimed or not.
 * @returns Undefined for anyone else, a campaign of another's, or an actor not in the roster.
 */
export async function getGmSeat(
  userId: string,
  campaignId: string,
  actorId: string,
): Promise<SheetSeat | undefined> {
  if (!userId || !FOUNDRY_ID.test(actorId)) return undefined
  const campaign = await prisma.campaign.findFirst({
    where: { id: campaignId, ownerId: userId },
    select: { id: true, title: true, origin: true, characters: true },
  })
  const roster = campaign?.characters as unknown as
    ConnectedCharacter[] | undefined
  const entry = Array.isArray(roster)
    ? roster.find(character => character?.id === actorId)
    : undefined
  if (!campaign || !entry) return undefined
  return {
    name: entry.name,
    gameUrl: campaign.origin,
    campaignTitle: campaign.title,
    campaignId: campaign.id,
    actorId,
    role: 'gm',
    userId,
    // The Gamemaster has no Character of the campaign's for this actor, and never reads its
    // player's place in the chat.
    characterId: null,
  }
}
