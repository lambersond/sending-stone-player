import prisma from '@/clients/prisma'
import {
  REFUSAL,
  REFUSAL_RECORD_EVERY,
  REFUSAL_SHOWN_FOR,
  WAITING_SECRET_CHECKS,
} from '@/constants/sending-stone'
import { loanEndSteps } from '@/db/loans'
import { attempt } from '@/lib/attempt'
import {
  generateInviteCode,
  hashSecret,
  proveSecret,
  verifySecret,
} from '@/lib/campaign-secret'
import { toChoice } from '@/utils/campaign-choice'
import { companionRoster } from '@/utils/companions'
import { literalPattern } from '@/utils/literal-pattern'
import { isLive } from '@/utils/live'
import { lendOffers } from '@/utils/loans'
import { availableRollKinds } from '@/utils/requests/availability'
import { transfersAvailable } from '@/utils/transfers'
import type { EventCampaign } from './types'
import type {
  CampaignChoice,
  CampaignRefusal,
  CampaignSetupInput,
  OwnedCampaign,
} from '@/types/campaign'
import type { FoundrySnapshot } from '@/types/foundry-settings'
import type {
  CampaignRef,
  ConnectedCharacter,
  GroupEntry,
} from '@/types/sending-stone'

const rosterOf = (characters: unknown) =>
  characters as unknown as ConnectedCharacter[]

/** A campaign's groups, from module 0.30.0: none where it has none to read. */
const groupsOf = (groups: unknown): GroupEntry[] =>
  Array.isArray(groups) ? (groups as GroupEntry[]) : []

/** What Foundry last said of itself for a campaign, as its hello and settings were stored. */
const foundryOf = (foundry: unknown): FoundrySnapshot | undefined =>
  foundry && typeof foundry === 'object' && !Array.isArray(foundry)
    ? (foundry as FoundrySnapshot)
    : undefined

/** The refusals a campaign's card explains: those that can be tied to the campaign. */
const RECORDED: ReadonlySet<string> = new Set<CampaignRefusal['reason']>([
  REFUSAL.WRONG_SECRET,
  REFUSAL.NOT_SET_UP,
  REFUSAL.MALFORMED,
])

/**
 * A campaign's latest refusal, as its card shows it: for a day, and only one it can explain.
 * Current until Foundry has reached the app since.
 */
function refusalOf(
  campaign: {
    refusedAt: Date | null
    refusalReason: string | null
    refusalStatus: number | null
    refusalDetail: string | null
    lastSeenAt: Date | null
  },
  now = Date.now(),
): CampaignRefusal | undefined {
  const { refusedAt, refusalReason: reason, lastSeenAt } = campaign
  if (!refusedAt || !reason || !RECORDED.has(reason)) return undefined
  if (now - refusedAt.getTime() > REFUSAL_SHOWN_FOR) return undefined
  return {
    reason: reason as CampaignRefusal['reason'],
    status: campaign.refusalStatus ?? 0,
    ...(campaign.refusalDetail && { detail: campaign.refusalDetail }),
    at: refusedAt.toISOString(),
    current: !lastSeenAt || refusedAt > lastSeenAt,
  }
}

/** What clears a campaign's recorded refusal, as binding it or changing its secret does. */
const NO_REFUSAL = {
  refusedAt: null,
  refusalReason: null,
  refusalStatus: null,
  refusalDetail: null,
}

/* -------------------------------------------- */
/*  Gamemasters                                 */
/* -------------------------------------------- */

// Every query is scoped to the campaign's owner, so one Gamemaster can never read or change
// another's campaign by guessing an id.

export async function listOwnedCampaigns(
  userId: string,
): Promise<OwnedCampaign[]> {
  const campaigns = await prisma.campaign.findMany({
    where: { ownerId: userId },
    orderBy: [{ title: 'asc' }, { createdAt: 'asc' }],
    select: {
      id: true,
      title: true,
      origin: true,
      worldTitle: true,
      inviteCode: true,
      foundryId: true,
      lastSeenAt: true,
      helloSession: true,
      characters: true,
      groups: true,
      companions: true,
      rollsEnabled: true,
      rollKinds: true,
      rollFeatures: true,
      bridgePolledAt: true,
      transfersEnabled: true,
      transferFeatures: true,
      dishesEnabled: true,
      effectsEnabled: true,
      wildShapeEnabled: true,
      hitPointsEnabled: true,
      coinsEnabled: true,
      coinFeatures: true,
      healthEnabled: true,
      healthFeatures: true,
      chatClearedAt: true,
      refusedAt: true,
      refusalReason: true,
      refusalStatus: true,
      refusalDetail: true,
      foundry: true,
      players: {
        select: {
          id: true,
          name: true,
          actorId: true,
          userId: true,
          user: { select: { name: true } },
          // Its player's link from the Magical Recipe Book, from module 0.38.0.
          cookbookLink: { select: { actorId: true, campaignId: true } },
          // Its loan to another player's character (item 107), and who plays it, by account.
          loan: {
            select: {
              id: true,
              guestCharacter: { select: { user: { select: { name: true } } } },
            },
          },
          // The characters lent to its player through it (item 107), and whose they are.
          loansHeld: {
            select: {
              character: {
                select: { name: true, user: { select: { name: true } } },
              },
            },
          },
        },
      },
    },
  })
  const ids = campaigns.map(({ id }) => id)
  const [dishes, messages] = await Promise.all([
    countDishes(ids),
    countMessages(ids),
  ])
  return campaigns.map(campaign => {
    const players = new Map(
      campaign.players.map(player => [player.actorId, player]),
    )
    const refusal = refusalOf(campaign)
    const foundry = foundryOf(campaign.foundry)
    const companions = companionRoster(campaign.companions)
    return {
      id: campaign.id,
      title: campaign.title,
      gameUrl: campaign.origin,
      worldTitle: campaign.worldTitle ?? undefined,
      inviteCode: campaign.inviteCode ?? '',
      connected: campaign.foundryId !== null,
      rosterReceived: campaign.helloSession !== null,
      live: isLive(campaign.lastSeenAt),
      lastSeenAt: campaign.lastSeenAt?.toISOString(),
      ...(refusal && { refusal }),
      // What Foundry last said of itself, which the card shows its Gamemaster alone.
      ...(foundry && { foundry }),
      rolls: {
        enabled: campaign.rollsEnabled,
        reaching: availableRollKinds(campaign).length > 0,
        attacks: campaign.rollKinds.includes('attack'),
        spells: campaign.rollKinds.includes('use'),
        prompts: campaign.rollFeatures.includes('prompts'),
      },
      transfers: {
        enabled: campaign.transfersEnabled,
        reaching: transfersAvailable(campaign),
        // Whether a character's coins may be handed out too, from module 0.49.0.
        handOut: campaign.transferFeatures.includes('handOut'),
      },
      // Dishes from the Magical Recipe Book, from module 0.38.0: waiting for Foundry, queued or
      // handed over unanswered, and in Foundry, waiting for the Gamemaster.
      dishes: {
        enabled: campaign.dishesEnabled,
        waiting:
          countOf(dishes, campaign.id, 'queued') +
          countOf(dishes, campaign.id, 'claimed'),
        inFoundry: countOf(dishes, campaign.id, 'delivered'),
      },
      // Whether the campaign lets its players change their own characters' effects, from module
      // 0.39.0, as its last hello said.
      effects: { enabled: campaign.effectsEnabled },
      // Whether the campaign lets its players use Wild Shape from here, from module 0.40.0, as
      // its last hello said.
      wildShape: { enabled: campaign.wildShapeEnabled },
      // Whether the campaign lets its players set hit points from here, from module 0.44.0, as its
      // last hello said.
      hitPoints: { enabled: campaign.hitPointsEnabled },
      // Whether the campaign lets its players add coins to their characters and take them away
      // from here, from module 0.49.0, and whether a character short of a coin pays with its
      // other coins, as its last hello said.
      coins: {
        enabled: campaign.coinsEnabled,
        change: campaign.coinFeatures.includes('change'),
      },
      // Whether the campaign lets its players see how hurt other creatures in a fight are, from
      // module 0.50.0, and whether their hit points too, as its last hello said.
      health: {
        enabled: campaign.healthEnabled,
        hitPoints: campaign.healthFeatures.includes('hitPoints'),
      },
      // Its players' chat here, and when it was last cleared (v0.44).
      chat: {
        messages: messages.get(campaign.id) ?? 0,
        ...(campaign.chatClearedAt && {
          clearedAt: campaign.chatClearedAt.toISOString(),
        }),
      },
      characters: rosterOf(campaign.characters).map(({ id, name }) => {
        const player = players.get(id)
        const link = player?.cookbookLink
        const loan = player?.loan
        const holds = (player?.loansHeld ?? []).map(({ character }) => ({
          name: character.name,
          player: character.user.name,
        }))
        // The Gamemaster's own characters are neither lent nor offered.
        const offers = lendOffers(
          campaign.players,
          { characterId: player?.id },
          userId,
        )
        return {
          id,
          name,
          player: player?.user.name,
          characterId: player?.id,
          // Linked only to this character in this campaign: a link made for its seat's earlier
          // actor no longer sends.
          cookbookLinked:
            link?.actorId === id && link.campaignId === campaign.id,
          // While lent (item 107): the loan, and who plays it, by account.
          ...(loan && {
            lentTo: {
              loanId: loan.id,
              player: loan.guestCharacter.user.name,
            },
          }),
          // What removing its player ends besides, and whom its Lend offers (item 107).
          ...(holds.length > 0 && { holds }),
          ...(offers.length > 0 && { offers }),
          // Its companions, from module 0.36.0, in the module's order: whose they are, by name.
          companions: companions
            .filter(entry => entry.of.includes(id))
            .map(entry => {
              const from =
                entry.kind === 'summoned' ? entry.summon?.item : undefined
              return {
                key: entry.key,
                name: entry.name,
                kind: entry.kind,
                ...(from && { from }),
                // On another scene, from module 0.51.0, for the Gamemaster to find and tidy.
                ...(entry.away === true && { away: true as const }),
                // A constant one with no token on any scene, from module 0.54.0.
                ...(entry.kind === 'constant' &&
                  entry.placed === false && { unplaced: true as const }),
              }
            }),
        }
      }),
      // Its party sheets, each saying whether any of its players may see it in Foundry: never who.
      groups: groupsOf(campaign.groups).map(
        ({ id, name, primary, access }) => ({
          id,
          name,
          primary: primary === true,
          shared: Object.keys(access ?? {}).length > 0,
        }),
      ),
    }
  })
}

/** A count of the Gamemaster's campaigns' dishes, by campaign and status. */
type DishCounts = Map<string, number>

/** Their campaigns' dishes, counted by status, in one query: none for no campaigns. */
async function countDishes(campaignIds: string[]): Promise<DishCounts> {
  if (campaignIds.length === 0) return new Map()
  const groups = await prisma.cookbookDish.groupBy({
    by: ['campaignId', 'status'],
    where: { campaignId: { in: campaignIds } },
    _count: true,
  })
  return new Map(
    groups.map(group => [`${group.campaignId} ${group.status}`, group._count]),
  )
}

const countOf = (counts: DishCounts, campaignId: string, status: string) =>
  counts.get(`${campaignId} ${status}`) ?? 0

/** Their campaigns' chat messages held here, counted by campaign, in one query: none for none. */
async function countMessages(
  campaignIds: string[],
): Promise<Map<string, number>> {
  if (campaignIds.length === 0) return new Map()
  const groups = await prisma.chatMessage.groupBy({
    by: ['campaignId'],
    where: { campaignId: { in: campaignIds } },
    _count: true,
  })
  return new Map(groups.map(group => [group.campaignId, group._count]))
}

/**
 * Set up a campaign for its Gamemaster. Its secret is kept only as a hash.
 * @returns The new campaign, or 'duplicate' if they already set up one with that title in
 *   that game.
 */
export async function setUpCampaign(
  userId: string,
  { title, gameUrl, secret }: CampaignSetupInput,
): Promise<{ id: string } | 'duplicate'> {
  const existing = await prisma.campaign.findFirst({
    where: {
      ownerId: userId,
      origin: gameUrl,
      title: { equals: literalPattern(title), mode: 'insensitive' },
    },
    select: { id: true },
  })
  if (existing) return 'duplicate'
  return prisma.campaign.create({
    data: {
      origin: gameUrl,
      title,
      ownerId: userId,
      secretHash: await hashSecret(secret),
      inviteCode: generateInviteCode(),
    },
    select: { id: true },
  })
}

/**
 * A refusal for the old secret no longer says anything of the new one, so it's cleared.
 * @returns Whether the Gamemaster had a campaign with that id to change.
 */
export async function changeCampaignSecret(
  userId: string,
  campaignId: string,
  secret: string,
): Promise<boolean> {
  const { count } = await prisma.campaign.updateMany({
    where: { id: campaignId, ownerId: userId },
    data: { secretHash: await hashSecret(secret), ...NO_REFUSAL },
  })
  return count > 0
}

/** Retire a campaign's invite link for a new one. Players who already joined are unaffected. */
export async function resetInviteCode(
  userId: string,
  campaignId: string,
): Promise<boolean> {
  const { count } = await prisma.campaign.updateMany({
    where: { id: campaignId, ownerId: userId },
    data: { inviteCode: generateInviteCode() },
  })
  return count > 0
}

/**
 * Remove a player's character from one of the Gamemaster's campaigns, so that another player can
 * choose it. From item 107, the loans it's in, lent or held through it, end with it, as every loan
 * does (`loanEndSteps`), as `deleteCharacter`'s do.
 * @returns Whether the Gamemaster had such a player's character to remove.
 */
export async function removePlayer(
  userId: string,
  campaignId: string,
  characterId: string,
): Promise<boolean> {
  const owned = { campaignId, campaign: { is: { ownerId: userId } } }
  const steps = loanEndSteps(prisma, {
    OR: [
      { characterId, ...owned },
      { guestCharacterId: characterId, ...owned },
    ],
  })
  const written = await prisma.$transaction([
    ...steps,
    prisma.character.deleteMany({ where: { id: characterId, ...owned } }),
  ])
  // The delete's count, the last of the writes.
  return written[steps.length].count > 0
}

/** Remove a campaign with its chat and combats. Its players' characters stay, without it. */
export async function removeCampaign(
  userId: string,
  campaignId: string,
): Promise<boolean> {
  const { count } = await prisma.campaign.deleteMany({
    where: { id: campaignId, ownerId: userId },
  })
  return count > 0
}

/* -------------------------------------------- */
/*  The module                                  */
/* -------------------------------------------- */

/**
 * Find the campaign an event is for, and check that the secret it came with is that campaign's.
 * The module's campaign is bound by its first event to the campaign set up here with its title
 * in its game; from then on its id finds it, whatever it is renamed.
 *
 * A refusal is recorded for the campaigns it may be meant for, for their cards to explain: the
 * wrong secret on the campaign bound, or on each with its title; no campaign with its title on
 * each of the game's waiting for Foundry whose secret it came with, which is it under another
 * title, of the newest `WAITING_SECRET_CHECKS` waiting. Only a post with a campaign's secret
 * records the title it sent there; a wrong-secret note on a waiting campaign can be left by anyone
 * who knows its title and game, but says nothing they choose.
 * @param origin - The game's origin, from the request's Origin header.
 * @param campaign - The module's campaign, as the envelope names it.
 * @param secret - The secret the request carried.
 * @param options.record - Store what the post tells: a refusal, or the binding of a campaign
 *   waiting for Foundry. Not for a connection test, which stores nothing: its title and secret are
 *   as typed, perhaps not saved.
 * @returns The campaign; 'unknown' when none is set up for it; 'refused' for the wrong secret.
 */
export async function findEventCampaign(
  origin: string,
  campaign: CampaignRef,
  secret: string,
  { record = true }: { record?: boolean } = {},
): Promise<EventCampaign> {
  const wrongSecret = async (ids: string[]): Promise<'refused'> => {
    if (record) {
      await recordRefusal(
        { ids },
        { reason: REFUSAL.WRONG_SECRET, status: 401 },
      )
    }
    return 'refused'
  }

  const bound = await prisma.campaign.findUnique({
    where: { originCampaign: { origin, foundryId: campaign.id } },
    select: { id: true, secretHash: true, helloSession: true },
  })
  if (bound?.secretHash) {
    return (await proveSecret(secret, bound.secretHash))
      ? { id: bound.id, helloSession: bound.helloSession ?? undefined }
      : wrongSecret([bound.id])
  }

  const candidates = await prisma.campaign.findMany({
    where: {
      origin,
      // Prisma's filters for an unset field.
      foundryId: null,
      secretHash: { not: null },
      title: { equals: literalPattern(campaign.title), mode: 'insensitive' },
    },
    orderBy: { createdAt: 'asc' },
    select: { id: true, secretHash: true },
  })
  if (candidates.length === 0) {
    if (record && secret) await recordNotSetUp(origin, campaign, secret)
    return 'unknown'
  }
  for (const candidate of candidates) {
    if (await verifySecret(secret, candidate.secretHash ?? '')) {
      // A connection test binds nothing; it is told of the campaign an event would bind.
      if (!record) return { id: bound?.id ?? candidate.id }
      // Bound only now, so it holds no state from the module's session.
      return { id: await bind(candidate.id, campaign.id, bound?.id) }
    }
  }
  return wrongSecret(candidates.map(({ id }) => id))
}

/**
 * Record a post for a title no campaign of the game has, for the cards to explain. Anyone can post
 * a title from a game's address, so it's recorded only on the game's campaigns waiting for Foundry
 * whose secret it came with: the module's, under another title. Each check is a scrypt hash, so
 * only the newest few are checked, as the one just set up for the module is likely among them.
 */
async function recordNotSetUp(
  origin: string,
  campaign: CampaignRef,
  secret: string,
): Promise<void> {
  const waiting = await prisma.campaign.findMany({
    where: {
      origin,
      // Prisma's filters for an unset field, and a set one.
      foundryId: null,
      secretHash: { not: null },
    },
    orderBy: { createdAt: 'desc' },
    take: WAITING_SECRET_CHECKS,
    select: { id: true, secretHash: true },
  })
  const ids: string[] = []
  for (const { id, secretHash } of waiting) {
    if (await verifySecret(secret, secretHash ?? '')) ids.push(id)
  }
  if (ids.length > 0) {
    await recordRefusal(
      { ids },
      {
        reason: REFUSAL.NOT_SET_UP,
        status: 404,
        detail: campaign.title.slice(0, 200),
      },
    )
  }
}

/**
 * Record a post refused for a campaign, for its card to explain, on the campaigns given by id.
 * Written at most once a minute unless the reason changes, and a failure to is only logged: it
 * never changes the answer.
 */
export async function recordRefusal(
  { ids }: { ids: string[] },
  {
    reason,
    status,
    detail,
  }: { reason: CampaignRefusal['reason']; status: number; detail?: string },
): Promise<void> {
  const now = new Date()
  await attempt(
    () =>
      prisma.campaign.updateMany({
        where: {
          AND: [
            { id: { in: ids } },
            {
              OR: [
                { refusedAt: null },
                {
                  refusedAt: {
                    lt: new Date(now.getTime() - REFUSAL_RECORD_EVERY),
                  },
                },
                { refusalReason: { not: reason } },
              ],
            },
          ],
        },
        data: {
          refusedAt: now,
          refusalReason: reason,
          refusalStatus: status,
          refusalDetail: detail ?? null,
        },
      }),
    'Failed to record a refused post',
  )
}

/**
 * Bind a campaign set up here to the module's campaign. If that campaign was already followed
 * before Gamemasters set campaigns up, the set-up moves to it, keeping its chat, combats and
 * players.
 * @returns The bound campaign's id.
 */
async function bind(
  campaignId: string,
  foundryId: string,
  earlierId: string | undefined,
): Promise<string> {
  // What was refused before it was bound no longer applies.
  if (!earlierId) {
    await prisma.campaign.update({
      where: { id: campaignId },
      data: { foundryId, ...NO_REFUSAL },
    })
    return campaignId
  }
  return prisma.$transaction(async tx => {
    // Nothing has been sent to it yet, so the set-up is all it holds.
    const setUp = await tx.campaign.delete({
      where: { id: campaignId },
      select: {
        title: true,
        ownerId: true,
        secretHash: true,
        inviteCode: true,
      },
    })
    await tx.campaign.update({
      where: { id: earlierId },
      data: { ...setUp, ...NO_REFUSAL },
    })
    return earlierId
  })
}

/**
 * Does a secret belong to any campaign set up for a game? For a connection test, which names no
 * campaign.
 */
export async function checkGameSecret(
  origin: string,
  secret: string,
): Promise<'ok' | 'unknown' | 'refused'> {
  const campaigns = await prisma.campaign.findMany({
    where: { origin, secretHash: { not: null } },
    select: { secretHash: true },
  })
  if (campaigns.length === 0) return 'unknown'
  for (const { secretHash } of campaigns) {
    if (await verifySecret(secret, secretHash ?? '')) return 'ok'
  }
  return 'refused'
}

/** Note that a campaign's Gamemaster is connected, without anything having changed. */
export async function markSeen(campaignId: string): Promise<void> {
  await prisma.campaign.update({
    where: { id: campaignId },
    data: { lastSeenAt: new Date() },
  })
}

/* -------------------------------------------- */
/*  Players                                     */
/* -------------------------------------------- */

const choiceSelect = {
  id: true,
  title: true,
  worldTitle: true,
  origin: true,
  characters: true,
  owner: { select: { name: true } },
  players: { select: { id: true, actorId: true, userId: true } },
} as const

/** The campaign an invite link is for, or undefined if the link is not (or no longer) valid. */
export async function findInvite(
  inviteCode: string,
  userId: string,
): Promise<CampaignChoice | undefined> {
  if (!inviteCode) return undefined
  const campaign = await prisma.campaign.findUnique({
    where: { inviteCode },
    select: choiceSelect,
  })
  return campaign ? toChoice(campaign, userId) : undefined
}

/** A campaign's characters, for one of a player's characters in it choosing again. */
export async function getCampaignChoice(
  campaignId: string,
  userId: string,
  characterId: string,
): Promise<CampaignChoice | undefined> {
  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    select: choiceSelect,
  })
  return campaign ? toChoice(campaign, userId, characterId) : undefined
}
