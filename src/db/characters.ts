import prisma from '@/clients/prisma'
import { loanEndSteps } from '@/db/loans'
import { isTaken } from '@/db/taken'
import type { ChoiceProblem } from '@/db/types'
import type { Character } from '@/types/character'
import type { ListedCharacter } from '@/types/loans'
import type { ConnectedCharacter } from '@/types/sending-stone'
import type { Prisma } from '@prisma/client'

// Every query is scoped to the user who owns the characters, so one user can never read or
// change another's by guessing an id.

const select = {
  id: true,
  name: true,
  gameUrl: true,
  campaignTitle: true,
  campaignId: true,
  actorId: true,
  chatReadAt: true,
  manualDice: true,
  campaign: { select: { title: true, origin: true } },
} as const

type Row = Prisma.CharacterGetPayload<{ select: typeof select }>

/** A character as the app uses it, with its campaign's current title and game. */
function toCharacter({ campaign, chatReadAt, ...character }: Row): Character {
  return {
    ...character,
    gameUrl: campaign?.origin ?? character.gameUrl,
    campaignTitle: campaign?.title ?? character.campaignTitle,
    chatReadAt: chatReadAt?.toISOString(),
  }
}

/**
 * The user's characters, for their list: each with, from item 107, its loan to a guest while it's
 * lent, and the characters lent to the user through it. One query.
 */
export async function listCharacters(
  userId: string,
): Promise<ListedCharacter[]> {
  const rows = await prisma.character.findMany({
    where: { userId },
    select: {
      ...select,
      loan: {
        select: { id: true, guestCharacter: { select: { name: true } } },
      },
      loansHeld: { select: { id: true, character: { select } } },
    },
    orderBy: [{ name: 'asc' }, { createdAt: 'asc' }],
  })
  return rows.map(({ loan, loansHeld, ...row }) => ({
    ...toCharacter(row),
    ...(loan && {
      lentTo: { loanId: loan.id, name: loan.guestCharacter.name },
    }),
    held: loansHeld.map(({ id, character }) => ({
      ...toCharacter(character),
      loanId: id,
    })),
  }))
}

export async function getCharacter(
  userId: string,
  characterId: string,
): Promise<Character | undefined> {
  const row = await prisma.character.findFirst({
    where: { id: characterId, userId },
    select,
  })
  return row ? toCharacter(row) : undefined
}

/**
 * Join the campaign an invite link is for, as one of its characters.
 * @returns The new character, or why it could not be made.
 */
export async function joinCampaign(
  userId: string,
  inviteCode: string,
  actorId: string,
): Promise<{ id: string } | ChoiceProblem> {
  const campaign = inviteCode
    ? await prisma.campaign.findUnique({
        where: { inviteCode },
        select: { id: true, title: true, origin: true, characters: true },
      })
    : undefined
  if (!campaign) return 'invalid-invite'
  const actor = findActor(campaign.characters, actorId)
  if (!actor) return 'unknown-character'

  try {
    return await prisma.character.create({
      data: {
        name: actor.name,
        gameUrl: campaign.origin,
        campaignTitle: campaign.title,
        campaignId: campaign.id,
        actorId,
        userId,
      },
      select: { id: true },
    })
  } catch (error) {
    if (isTaken(error)) return 'taken'
    throw error
  }
}

/**
 * Choose which of its campaign's characters one of the user's characters is: for one made before
 * players chose, or whose actor could not be matched.
 * @returns True once chosen, 'missing' if the user has no such character in a campaign, or why
 *   the actor could not be chosen.
 */
export async function chooseCharacter(
  userId: string,
  characterId: string,
  actorId: string,
): Promise<true | 'missing' | Exclude<ChoiceProblem, 'invalid-invite'>> {
  const character = await prisma.character.findFirst({
    where: { id: characterId, userId },
    select: { campaign: { select: { id: true, characters: true } } },
  })
  if (!character?.campaign) return 'missing'
  const actor = findActor(character.campaign.characters, actorId)
  if (!actor) return 'unknown-character'

  // A link from the Magical Recipe Book (module 0.38.0) is bound to the actor it was made for,
  // so another actor's ends it, in the same step: its dishes never reach the new one. So is a loan
  // of the character to a guest (item 107), which ends as every loan does (`loanEndSteps`).
  const otherActor = { characterId, actorId: { not: actorId } }
  try {
    await prisma.$transaction([
      prisma.character.update({
        where: { id: characterId },
        data: { actorId, name: actor.name },
      }),
      prisma.cookbookLink.deleteMany({ where: otherActor }),
      ...loanEndSteps(prisma, otherActor),
      prisma.characterLoan.deleteMany({ where: otherActor }),
      // Its open pages show another character now. Where they had one its campaign no longer
      // lists, they say so as they ask what's new, and nothing else would tell them.
      prisma.campaign.updateMany({
        where: { id: character.campaign.id },
        data: { version: { increment: 1 } },
      }),
    ])
    return true
  } catch (error) {
    if (isTaken(error)) return 'taken'
    throw error
  }
}

/**
 * Delete one of the user's characters. From item 107, the loans it's in, lent or held through it,
 * end with it, as every loan does (`loanEndSteps`): the rows a guest's dice made for a character
 * lent stay that character's history, unless it's the one deleted, whose rows all go with it.
 * @returns Whether the user had a character with that id to delete.
 */
export async function deleteCharacter(
  userId: string,
  characterId: string,
): Promise<boolean> {
  const steps = loanEndSteps(prisma, {
    OR: [
      { characterId, character: { is: { userId } } },
      { guestCharacterId: characterId, guestCharacter: { is: { userId } } },
    ],
  })
  const written = await prisma.$transaction([
    ...steps,
    prisma.character.deleteMany({ where: { id: characterId, userId } }),
  ])
  // The delete's count, the last of the writes.
  return written[steps.length].count > 0
}

const findActor = (characters: unknown, actorId: string) =>
  (characters as ConnectedCharacter[]).find(({ id }) => id === actorId)

/**
 * Note that a player has read their character's chat up to a moment. It only ever moves forward,
 * so a device catching up late can't mark read messages unread again.
 */
export async function markChatRead(
  userId: string,
  characterId: string,
  readAt: Date,
): Promise<void> {
  await prisma.character.updateMany({
    where: {
      id: characterId,
      userId,
      OR: [{ chatReadAt: null }, { chatReadAt: { lt: readAt } }],
    },
    data: { chatReadAt: readAt },
  })
}

/** Remember whether a player types in their own dice for one of their characters. */
export async function setCharacterManualDice(
  userId: string,
  characterId: string,
  on: boolean,
): Promise<void> {
  await prisma.character.updateMany({
    where: { id: characterId, userId },
    data: { manualDice: on },
  })
}
