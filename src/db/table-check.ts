import prisma from '@/clients/prisma'
import { FOUNDRY_ID } from '@/db/constants'
import { statusOf, statusSelect } from '@/db/table'
import type { TableCheck } from '@/db/types'

// Whether anything is new at a table, asked in one statement: its campaign's status, read only
// where the asker may see that table. A page asks for as long as it's open, and nearly always
// nothing is new, so no seat is looked up for it. The right to look is this read's own `where`,
// asked of the database each time, so someone removed is turned away at their next question, as by
// their seat.
//
// It finds nothing for a table the asker may not see; and nothing at a guest's, or once its player
// has switched how its dice are typed on another device, both of which only the seat knows. The
// caller goes by the seat then, as it does wherever something is new.

const checkSelect = { id: true, ...statusSelect } as const

/** An actor's id for a character found playing one: a status asks only whether there is one. */
const PLAYED = 'played'

/**
 * A player's own character's table: where it plays an actor of a campaign's, and they type in its
 * dice as its page last saw.
 * @param typed - Whether the page last saw its typed dice on.
 */
export async function checkPlayerTable(
  userId: string,
  characterId: string,
  typed: boolean,
): Promise<TableCheck | undefined> {
  const campaign = await prisma.campaign.findFirst({
    where: {
      players: {
        some: {
          id: characterId,
          userId,
          actorId: { not: null },
          manualDice: typed,
        },
      },
    },
    select: checkSelect,
  })
  if (!campaign) return undefined
  const seat = {
    role: 'player' as const,
    actorId: PLAYED,
    manualDice: typed,
  }
  return {
    campaignId: campaign.id,
    characterId,
    // None of the Gamemaster's rolls: each moves the version as it's sent (`holdCommand`) and as
    // it's answered, and a page that has seen one on its way asks by its seat until it has ended.
    status: statusOf(seat, campaign, [], Date.now()),
  }
}

/**
 * One of a Gamemaster's campaign's characters' tables, as they see it. Whether the actor is in the
 * campaign's roster is left to the seat: a roster changes with the version, never without it.
 */
export async function checkGmTable(
  userId: string,
  campaignId: string,
  actorId: string,
): Promise<TableCheck | undefined> {
  if (!userId || !FOUNDRY_ID.test(actorId)) return undefined
  const campaign = await prisma.campaign.findFirst({
    where: { id: campaignId, ownerId: userId },
    select: checkSelect,
  })
  if (!campaign) return undefined
  return {
    campaignId,
    status: statusOf({ role: 'gm', actorId }, campaign, [], Date.now()),
  }
}
