import prisma from '@/clients/prisma'
import { due } from '@/db/commands'
import { PRUNE_EVERY } from '@/db/constants'
import { dishesDue } from '@/db/cookbook'
import { notesDue } from '@/db/note-sync'
import { rollsWaiting, tableOpen } from '@/db/roll-requests'

// Whether a held fetch of the module's has anything to be answered with, asked in one statement
// each time the app looks, as nearly always it hasn't. What waits is then claimed by the claims
// themselves, which say what this session of the module may take.

/** When this server last had each campaign's claims run with nothing asked. */
const claimed = new Map<string, number>()

/**
 * Whether anything waits for a campaign's game, or since its fetch began other characters are open
 * in the app, or another session of the module's has said hello. It may say yes in vain, as for a
 * roll this module can't take, and never no in vain. Every PRUNE_EVERY it says yes unasked, as the
 * claims let spent rows go as they run.
 * @param began - The characters open as the fetch began, by their actors' ids.
 * @param session - The fetch's own session, where it was the last to say hello as the fetch began;
 *   none where it wasn't, as no hello then replaces it.
 */
export async function anythingWaits(
  campaignId: string,
  began: string[],
  session?: string,
): Promise<boolean> {
  const now = Date.now()
  if (due(claimed, campaignId, PRUNE_EVERY, now)) return true
  const found = await prisma.campaign.findFirst({
    where: {
      id: campaignId,
      OR: [
        { rollRequests: { some: rollsWaiting(now) } },
        {
          notesEnabled: true,
          journalBooks: { some: { writes: { some: notesDue(now) } } },
        },
        {
          notesEnabled: true,
          noteFeatures: { has: 'orders' },
          journalBooks: { some: { orders: { some: notesDue(now) } } },
        },
        {
          dishesEnabled: true,
          cookbookDishes: { some: dishesDue(campaignId, now) },
        },
        {
          players: {
            some: { actorId: { not: null, notIn: began }, ...tableOpen(now) },
          },
        },
        // Each asked by itself, that nobody has it open: one whose player was removed, or whose
        // character was deleted, has no row left to say that it closed.
        ...began.map(actorId => ({
          players: { none: { actorId, ...tableOpen(now) } },
        })),
        ...(session ? [{ helloSession: { not: session } }] : []),
      ],
    },
    select: { id: true },
  })
  return found !== null
}
