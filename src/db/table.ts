import prisma from '@/clients/prisma'
import {
  GM_ROLLS_SHOWN,
  MIDI_PROMPT_GRACE,
  PROMPT_NOTICE_FOR,
  ROLLS_KEPT_FOR,
} from '@/constants/sending-stone'
import {
  companionDiceAsks,
  openAsks,
  openDiceAsks,
  viewDiceAsks,
} from '@/db/dice-asks'
import { loansOf, seatLoans } from '@/db/loans'
import { coinsAvailable } from '@/utils/coins'
import { companionAsks } from '@/utils/companion-asks'
import { companionRoster, tableCompanion } from '@/utils/companions'
import { seesDiceAsks } from '@/utils/dice-asks'
import { effectsAvailable } from '@/utils/effect-commands'
import { favoritesAvailable } from '@/utils/favorite-commands'
import { gameNames } from '@/utils/game-names'
import { gmRollParts, gmRollsKey } from '@/utils/gm-rolls'
import { hitPointsAvailable } from '@/utils/hit-points'
import { isLive } from '@/utils/live'
import { linkNews } from '@/utils/loans'
import { tableGroups } from '@/utils/party'
import { toTablePrompts } from '@/utils/prompts'
import { removalsAvailable } from '@/utils/removals'
import { groupRoster } from '@/utils/roster'
import {
  othersHealth,
  ownCompanions,
  seatAllows,
  seatRolls,
  viewerOf,
  withheld,
} from '@/utils/table-seat'
import {
  encountersShown,
  pickCombatFor,
  toCreatureCombat,
  toTableMessages,
  toTableSheet,
} from '@/utils/table-view'
import { transfersAvailable } from '@/utils/transfers'
import { wildShapeAvailable } from '@/utils/wild-shape'
import type { CampaignStatus, CountedCampaign } from './types'
import type { SheetSeat } from '@/types/character'
import type { AlsoLink, LoanLink } from '@/types/loans'
import type {
  CharacterSheet,
  CombatSnapshot,
  CommandResult,
  CompanionEntry,
  ConnectedCharacter,
  GameNames,
  SerializedMessage,
} from '@/types/sending-stone'
import type { TableView, Viewer } from '@/types/table'
import type { HeldRollRequest } from '@/utils/requests/types'
import type { Prisma } from '@prisma/client'

/** What a view says of loans where there are none. */
const NO_LOANS: Awaited<ReturnType<typeof seatLoans>> = { links: [] }

/** The most recent chat messages shown. */
export const MESSAGE_LIMIT = 100

/**
 * The rolls the campaign's Gamemaster made as a player's character (#156) that its player is shown,
 * beside their own: those of the character's actor in its campaign, of those kept, but a listing of
 * a summoning's creatures, which is no roll and is the Gamemaster's own to choose from (module
 * 0.61.0). None for the Gamemaster's own seat, whose page has them already, nor for a character in
 * no campaign.
 */
export function gmRollsOf(
  seat: SheetSeat,
  now: number,
): Prisma.RollRequestWhereInput | undefined {
  if (seat.role !== 'player' || !seat.campaignId || !seat.actorId) return
  return {
    campaignId: seat.campaignId,
    actorId: seat.actorId,
    role: 'gm',
    kind: { not: 'summonCreatures' },
    createdAt: { gt: new Date(now - ROLLS_KEPT_FOR) },
  }
}

/**
 * Of the attacks and uses the Gamemaster's damage shown to a player follows (#156), those the game
 * said healing follows, for that damage to be told as healing, as the player's own is: read from
 * the rolls shown, where the attack or use is among them, as it nearly always is, sent just before
 * its damage; else looked up, among the Gamemaster's as the same character, whose damage follows
 * only their own.
 */
export async function healingUses(
  made: (Pick<HeldRollRequest, 'id' | 'kind' | 'result'> & {
    useId: string | null
  })[],
  seat: SheetSeat,
): Promise<ReadonlySet<string>> {
  const followed = new Set(
    made.flatMap(({ kind, useId }) =>
      kind === 'damage' && useId ? [useId] : [],
    ),
  )
  if (followed.size === 0) return followed
  const missing = [...followed].filter(id => !made.some(roll => roll.id === id))
  const found =
    missing.length > 0
      ? await prisma.rollRequest.findMany({
          where: {
            id: { in: missing },
            campaignId: seat.campaignId ?? '',
            actorId: seat.actorId ?? '',
            role: 'gm',
          },
          select: { id: true, result: true },
        })
      : []
  const heals = [...made, ...found].filter(
    ({ id, result }) =>
      followed.has(id) &&
      (result as CommandResult | null)?.damage?.healing === true,
  )
  return new Set(heals.map(({ id }) => id))
}

/** What says where each of the Gamemaster's rolls a player is shown stands. */
export const gmRollStateSelect = {
  id: true,
  status: true,
  createdAt: true,
  claimedAt: true,
  completedAt: true,
} as const

/**
 * What says which rolls a campaign's game takes from players, from module 0.31.0 whether it takes
 * their moves of items and coins, and from module 0.33.0 whether it removes their items.
 */
export const rollsSelect = {
  rollsEnabled: true,
  rollKinds: true,
  rollFeatures: true,
  bridgePolledAt: true,
  transfersEnabled: true,
  removalsEnabled: true,
} as const

/** What a campaign's status is worked out from (`statusOf`), beside the Gamemaster's rolls. */
export const statusSelect = {
  version: true,
  lastSeenAt: true,
  ...rollsSelect,
  favoritesEnabled: true,
  effectsEnabled: true,
  wildShapeEnabled: true,
  hitPointsEnabled: true,
  coinsEnabled: true,
} as const satisfies Prisma.CampaignSelect

/**
 * The status of a seat's campaign, to tell cheaply whether a viewer is up to date.
 * @returns Version 0, not live, while the character is in no campaign.
 */
export async function getCampaignStatus(
  seat: SheetSeat,
): Promise<CampaignStatus> {
  if (!seat.campaignId) {
    return {
      version: 0,
      live: false,
      ...seatRolls(seat),
      moves: false,
      // As the view, which has no campaign to say it in: a campaign removed leaves it stored.
      typed: false,
      removes: false,
      favorites: false,
      effects: false,
      wildShape: false,
      hitPoints: false,
      coins: false,
    }
  }
  const now = Date.now()
  const gmRolls = gmRollsOf(seat, now)
  const [campaign, made] = await Promise.all([
    prisma.campaign.findUnique({
      where: { id: seat.campaignId },
      select: statusSelect,
    }),
    gmRolls
      ? prisma.rollRequest.findMany({
          where: gmRolls,
          orderBy: { createdAt: 'desc' },
          take: GM_ROLLS_SHOWN,
          select: gmRollStateSelect,
        })
      : [],
  ])
  return statusOf(seat, campaign, made, now)
}

/**
 * Where a seat stands with its campaign, worked out from what was read of it: by its seat
 * (`getCampaignStatus`), or by a page's check, which looks no seat up (src/db/table-check.ts).
 * @param seat - Who asks. Of its actor, only whether it has one matters.
 * @param made - The Gamemaster's rolls its player is shown, newest first.
 */
export function statusOf(
  seat: Pick<SheetSeat, 'role' | 'actorId' | 'manualDice'>,
  campaign: Prisma.CampaignGetPayload<{ select: typeof statusSelect }> | null,
  made: Parameters<typeof gmRollsKey>[0],
  now: number,
): CampaignStatus {
  const gmRollsKeyNow = gmRollsKey(made, now)
  return {
    version: campaign?.version ?? 0,
    live: isLive(campaign?.lastSeenAt),
    ...seatRolls(seat, campaign),
    ...(gmRollsKeyNow && { gmRollsKey: gmRollsKeyNow }),
    // Whether the character is in the roster, which the view reads too, changes the version.
    moves: !!seat.actorId && !!campaign && transfersAvailable(campaign, now),
    // The seat is read from the player's Character on every request, so their choice is as
    // stored; told only where the view tells it, with its campaign.
    typed: seat.role === 'player' && seat.manualDice === true && !!campaign,
    // Whether the seat may remove its character's items, from module 0.33.0, as `moves`.
    removes: !!seat.actorId && !!campaign && removalsAvailable(campaign, now),
    // Whether the player may change its character's favorites, from module 0.37.0: theirs alone,
    // never the Gamemaster's, whose page would leave no mark of it.
    favorites:
      seat.role === 'player' &&
      !!seat.actorId &&
      !!campaign &&
      favoritesAvailable(campaign, now),
    // Whether the player may change its character's own effects, from module 0.39.0, by the
    // campaign's switch: theirs alone, as favorites.
    effects:
      seat.role === 'player' &&
      !!seat.actorId &&
      !!campaign &&
      effectsAvailable(campaign, now),
    // Whether the player may use Wild Shape, from module 0.40.0, by the campaign's switch: theirs
    // alone, as effects.
    wildShape:
      seat.role === 'player' &&
      !!seat.actorId &&
      !!campaign &&
      wildShapeAvailable(campaign, now),
    // Whether the player may set its character's hit points, from module 0.44.0, by the campaign's
    // switch: theirs alone, as Wild Shape, with the rolls off too.
    hitPoints:
      seat.role === 'player' &&
      !!seat.actorId &&
      !!campaign &&
      hitPointsAvailable(campaign, now),
    // Whether the seat may add and take away its character's coins, from module 0.49.0, by the
    // campaign's switch: the Gamemaster's at its page too, as `moves`.
    coins: !!seat.actorId && !!campaign && coinsAvailable(campaign, now),
  }
}

/** Saves the game asks still open: Midi-QOL's a while after their time runs out. */
const promptsOpen = (now: number) =>
  ({
    closedAt: null,
    expiresAt: { gt: new Date(now - MIDI_PROMPT_GRACE) },
  }) satisfies Prisma.RollPromptWhereInput

/** The saves a view may show of a campaign's: those still open, and those that closed just now. */
function promptsShown(
  campaignId: string,
  now: number,
): Prisma.RollPromptWhereInput {
  return {
    campaignId,
    OR: [
      promptsOpen(now),
      {
        closedAt: { gt: new Date(now - PROMPT_NOTICE_FOR) },
        closedReason: { in: ['rolled', 'expired'] },
      },
    ],
  }
}

/**
 * The saves the game asks of one of a campaign's characters, or from module 0.41.0 of a companion
 * by its key, as its view shows them: those still open, Midi-QOL's a while after their time runs
 * out, and those that closed just now, for which only Midi-QOL's are shown; oldest first.
 */
export function heldPrompts(campaignId: string, actorId: string, now: number) {
  return prisma.rollPrompt.findMany({
    where: { ...promptsShown(campaignId, now), actorId },
    orderBy: { openedAt: 'asc' },
    select: {
      promptId: true,
      data: true,
      expiresAt: true,
      closedAt: true,
      closedReason: true,
    },
  })
}

/**
 * The saves the game asks of some of a campaign's actors, still open, Midi-QOL's a while after
 * their time runs out, oldest first, by which a view marks each one asked: from module 0.41.0 a
 * character's companions, by their keys, and from item 107 a seat's other characters.
 */
function openPrompts(campaignId: string, actorIds: string[], now: number) {
  return prisma.rollPrompt.findMany({
    where: { campaignId, actorId: { in: actorIds }, ...promptsOpen(now) },
    orderBy: { openedAt: 'asc' },
    select: { actorId: true, data: true, expiresAt: true },
  })
}

/** What a table reads of its campaign. */
const TABLE_CAMPAIGN = {
  id: true,
  origin: true,
  title: true,
  version: true,
  worldTitle: true,
  lastSeenAt: true,
  characters: true,
  groups: true,
  companions: true,
  ...rollsSelect,
  favoritesEnabled: true,
  favoriteFeatures: true,
  effectsEnabled: true,
  wildShapeEnabled: true,
  hitPointsEnabled: true,
  coinsEnabled: true,
  coinFeatures: true,
  transferFeatures: true,
  chatClearedAt: true,
  // Whether its module is one that asks for the dice an item rolls later, for Help.
  laterDice: true,
  // What its seats are shown of creatures not of the party, from module 0.50.0.
  healthEnabled: true,
  healthFeatures: true,
  // Whether its module takes initiative from the app into any begun encounter (item 36).
  initiativeAnywhere: true,
  // Whether its module lists companions on every scene, from module 0.51.0, for Help.
  companionsAway: true,
  companionsConstant: true,
  // Whether its module restores a counter's uses spent from here, from module 0.58.0, for Help.
  restoresUses: true,
} as const

/**
 * What a table shows only now and then, for its campaign's own read to count in the same statement,
 * so that each is read only where there is any. A count may say too much, as of another character's
 * saves, whose read then finds none; never too little, so each is of all its reads would find, at
 * the same moment as they ask. What a seat is never shown isn't counted: at the Gamemaster's, none
 * of the last three; and none of the Gamemaster's rolls for a character that plays nobody yet, as a
 * count with nothing asked of it would be of everyone's.
 */
function countsFor(seat: SheetSeat, campaignId: string, now: number) {
  const gmRolls = gmRollsOf(seat, now)
  const loans = loansOf(seat)
  return {
    combats: true,
    rollPrompts: { where: promptsShown(campaignId, now) },
    ...(gmRolls && { rollRequests: { where: gmRolls } }),
    ...(seat.role === 'player' && {
      diceAsks: { where: openAsks(campaignId, now) },
    }),
    ...(loans && { loans: { where: loans } }),
  } satisfies Prisma.CampaignCountOutputTypeSelect
}

/**
 * The encounters a character's view reads (item 36): its own under way, else the campaign's, for
 * its sheet; and every one under way the Combat tab shows, the seat's own first.
 * @param combats - Every combat held for the campaign, most recently changed first.
 * @param anywhere - Whether its module takes initiative into any begun encounter.
 */
function encountersOf(
  combats: { data: unknown }[],
  viewer: Viewer,
  anywhere: boolean,
): Pick<TableView, 'combat' | 'combats'> {
  const snapshots = combats.map(({ data }) => data as CombatSnapshot)
  const combat = pickCombatFor(
    snapshots,
    ({ character }) => character === viewer.actorId,
  )
  const shown = encountersShown(snapshots, viewer)
  return {
    combat: combat
      ? toCreatureCombat(combat, snapshots, viewer, anywhere)
      : undefined,
    ...(shown.length > 0 && { combats: shown }),
  }
}

/**
 * A character's view of its campaign: the chat its player may read, the encounter under way, and
 * its own sheet. The Gamemaster at its sheet (#156) sees the same, as its player does, but never
 * their place in the chat. The caller must already have resolved the seat for the signed-in user.
 *
 * Its version is the campaign's as first read, by the statement that also counts what else there is
 * to read (`countsFor`): anything that comes after it has a later version, which the page finds at
 * its next question.
 * @param seat - Who is at the sheet.
 * @param known - What the viewer already has: the sheet of this version is left out.
 */
export async function getTableView(
  seat: SheetSeat,
  known: { sheetVersion?: string } = {},
): Promise<TableView> {
  const now = Date.now()
  const campaign = seat.campaignId
    ? await prisma.campaign.findUnique({
        where: { id: seat.campaignId },
        select: {
          ...TABLE_CAMPAIGN,
          _count: { select: countsFor(seat, seat.campaignId, now) },
        },
      })
    : undefined
  if (!campaign) {
    return { version: 0, live: false, connected: false, messages: [] }
  }

  const roster = campaign.characters as unknown as ConnectedCharacter[]
  // The campaign's characters' companions, from module 0.36.0: whose side each is on.
  const companions = companionRoster(campaign.companions)
  // What its seats are shown of creatures not of the party, from module 0.50.0, both seats alike.
  const viewer = viewerOf(
    seat,
    roster,
    companions,
    campaign.origin,
    othersHealth(campaign),
  )
  const own = ownCompanions(seat, companions)
  const rolls = seatRolls(seat, campaign)
  const [
    messages,
    combats,
    sheet,
    prompts,
    made,
    asked,
    diceAsks,
    diceAsked,
    loans,
  ] = await readTable(seat, campaign, viewer, own, rolls, now)
  const sheetVersion = sheet?.updatedAt.toISOString()
  // The game's names for its abilities and skills, as the seat's sheet, read already, has them.
  const names = gameNames(sheet?.data as unknown as CharacterSheet | undefined)
  const [heals, alsoPlaying] = await Promise.all([
    healingUses(made, seat),
    linksWithNews(loans.links, campaign, rolls, combats, names, now),
  ])
  const waiting = companionAsks(asked, now, diceAsked, names)

  // The party sheets the seat may open, from module 0.30.0: never who else may.
  const listed = groupRoster(campaign.groups)
  const groups = tableGroups(seat, listed, campaign.origin)
  const connected = roster.some(({ id }) => id === viewer.actorId)
  return {
    version: campaign.version,
    live: isLive(campaign.lastSeenAt),
    campaign: {
      title: campaign.title,
      worldTitle: campaign.worldTitle ?? undefined,
      lastSeenAt: campaign.lastSeenAt?.toISOString(),
    },
    connected,
    messages: toTableMessages(
      messages
        .toReversed()
        .map(({ data }) => data as unknown as SerializedMessage),
      { ...viewer, names },
      new Set(
        messages.filter(({ byGm }) => byGm).map(({ messageId }) => messageId),
      ),
    ),
    ...encountersOf(combats, viewer, campaign.initiativeAnywhere),
    sheet:
      sheet && sheetVersion !== known.sheetVersion
        ? toTableSheet(sheet.data as unknown as CharacterSheet, campaign.origin)
        : undefined,
    sheetVersion,
    sheetWithheld: withheld(roster.find(({ id }) => id === viewer.actorId)),
    // The player's own; the Gamemaster's seat never reads nor moves it.
    chatReadAt: seat.role === 'gm' ? undefined : seat.chatReadAt,
    // When the chat was last cleared, here or in Foundry, which its empty log says (v0.44).
    ...(campaign.chatClearedAt && {
      chatClearedAt: campaign.chatClearedAt.toISOString(),
    }),
    rollsToTable: rolls.rollsToTable,
    rollFeatures: rolls.rollFeatures,
    prompts: toTablePrompts(prompts, now),
    ...diceAsks,
    ...(rolls.gm && { gm: rolls.gm }),
    ...gmRollParts(made, heals, now),
    ...(groups.length > 0 && { groups }),
    ...(own.length > 0 && {
      companions: own.map(entry => tableCompanion(entry, campaign.origin)),
    }),
    ...(waiting.length > 0 && { companionPrompts: waiting }),
    ...(alsoPlaying.length > 0 && { alsoPlaying }),
    ...(loans.lentTo && { lentTo: loans.lentTo }),
    ...seatAllows(seat, campaign, connected, listed, roster, now),
    // Whether the player may type in their own dice follows what the game said last, stored,
    // never whether it polled lately, so a gap in polling never changes how they roll.
    ...(seat.role === 'player' && {
      manualDice: {
        offered:
          roster.find(({ id }) => id === viewer.actorId)?.manualDice === true &&
          campaign.rollFeatures.includes('manualDice'),
        on: seat.manualDice === true,
      },
    }),
    ...helpModule(campaign),
    // What the campaign shows of creatures not of the party, from module 0.50.0, for Help.
    ...(viewer.health && { health: viewer.health }),
  }
}

/**
 * A seat's strip's links with their news (item 107): what the game asks of each link's character,
 * read for all of them at once, its saves while the campaign takes them and its dice while the
 * link's own switch types them (`seesDiceAsks`), said as a companion's asks are
 * (`companionAsks`); and its turn, in the combats the view read already. Nothing is read without
 * links.
 * @param combats - Every combat held for the campaign, most recently changed first.
 * @param names - The game's names for its abilities and skills, as the seat's sheet has them.
 */
async function linksWithNews(
  links: LoanLink[],
  { id: campaignId, _count: there }: CountedCampaign,
  rolls: ReturnType<typeof seatRolls>,
  combats: { data: unknown }[],
  names: GameNames,
  now: number,
): Promise<AlsoLink[]> {
  if (links.length === 0) return []
  const typing = links.filter(({ manualDice }) =>
    seesDiceAsks({ role: 'player', manualDice }, rolls.rollsToTable),
  )
  const [prompts, diceAsked] = await Promise.all([
    there.rollPrompts && rolls.rollFeatures.includes('prompts')
      ? openPrompts(
          campaignId,
          links.map(({ actorId }) => actorId),
          now,
        )
      : [],
    there.diceAsks && typing.length > 0
      ? openDiceAsks(
          campaignId,
          typing.map(({ actorId }) => actorId),
          // Asked in the character's own runs, not its companions'.
          null,
          now,
        )
      : [],
  ])
  const asked = companionAsks(prompts, now, diceAsked, names)
  const snapshots = combats.map(({ data }) => data as CombatSnapshot)
  return links.map(({ characterId, name, status, actorId }) => ({
    characterId,
    name,
    status,
    news: linkNews({ actorId }, snapshots, asked),
  }))
}

/**
 * What Help reads of the campaign's module at either seat, as its hello said last, stored, never
 * whether it polled lately: whether it asks a typing player for the dice an item rolls later, by
 * its versions, never its switches (the owner's round 3 decision 3); and from module 0.51.0 whether
 * it lists companions on every scene, each saying whether it's away; from module 0.54.0 whether it
 * lists the Gamemaster's constant companions; from module 0.58.0 whether it restores a counter's
 * uses spent from here, by its version; and from module 0.61.0 whether it draws Place area on an
 * area use's card, from its stored roll features, which its hello lists whatever its switches.
 */
function helpModule(campaign: {
  laterDice: boolean
  companionsAway: boolean
  companionsConstant: boolean
  restoresUses: boolean
  rollFeatures: string[]
}): Pick<
  TableView,
  | 'laterDice'
  | 'companionsAway'
  | 'companionsConstant'
  | 'restoresUses'
  | 'areaCheck'
> {
  return {
    ...(campaign.laterDice && { laterDice: true as const }),
    ...(campaign.companionsAway && { companionsAway: true as const }),
    ...(campaign.companionsConstant && { companionsConstant: true as const }),
    ...(campaign.restoresUses && { restoresUses: true as const }),
    ...(campaign.rollFeatures.includes('areaCheck') && {
      areaCheck: true as const,
    }),
  }
}

/**
 * What a table shows, read at once: the chat the seat may read, the combats, its sheet, the saves
 * the game asks of the character, the Gamemaster's rolls as it its player is shown, those its game
 * asks of its companions, from module 0.44.0 the dice its game asks its player for, its own and in
 * its companions' runs, and from item 107 its loans. But for the chat and the sheet, each only
 * where the campaign's read counted any (`countsFor`).
 */
function readTable(
  seat: SheetSeat,
  { id: campaignId, _count: there }: CountedCampaign,
  viewer: Viewer,
  own: CompanionEntry[],
  rolls: ReturnType<typeof seatRolls>,
  now: number,
) {
  const features: string[] = rolls.rollFeatures
  // The saves the game asks of the character, while it takes their answers; and from module
  // 0.41.0, whether it asks any of its companions', which their own views show.
  const prompted =
    !!there.rollPrompts && viewer.actorId && features.includes('prompts')
  const companionsAsked =
    !!prompted && features.includes('companionPrompts') && own.length > 0
  const gmRolls = there.rollRequests ? gmRollsOf(seat, now) : undefined
  return Promise.all([
    prisma.chatMessage.findMany({
      where: {
        campaignId,
        // Whispers reach only the players they were meant for.
        OR: [
          { public: true },
          ...(viewer.actorId ? [{ readers: { has: viewer.actorId } }] : []),
        ],
      },
      orderBy: { sentAt: 'desc' },
      take: MESSAGE_LIMIT,
      select: { messageId: true, data: true, byGm: true },
    }),
    there.combats
      ? prisma.combat.findMany({
          where: { campaignId },
          orderBy: { updatedAt: 'desc' },
          select: { data: true },
        })
      : [],
    viewer.actorId
      ? prisma.actorSheet.findUnique({
          where: {
            campaignActor: { campaignId, actorId: viewer.actorId },
          },
          select: { data: true, updatedAt: true },
        })
      : undefined,
    prompted && viewer.actorId
      ? heldPrompts(campaignId, viewer.actorId, now)
      : [],
    gmRolls
      ? prisma.rollRequest.findMany({
          where: gmRolls,
          orderBy: { createdAt: 'desc' },
          take: GM_ROLLS_SHOWN,
          select: {
            ...gmRollStateSelect,
            actorId: true,
            role: true,
            kind: true,
            label: true,
            payload: true,
            useId: true,
            result: true,
          },
        })
      : [],
    // Its companions' still open, from module 0.41.0, oldest first, to mark each one asked.
    companionsAsked
      ? openPrompts(
          campaignId,
          own.map(({ key }) => key),
          now,
        )
      : [],
    there.diceAsks ? viewDiceAsks(seat, rolls.rollsToTable, now) : {},
    there.diceAsks
      ? companionDiceAsks(
          seat,
          own.map(({ key }) => key),
          rolls.rollsToTable,
          now,
        )
      : [],
    // A player's other characters, from item 107: none at the Gamemaster's seat.
    there.loans ? seatLoans(seat) : NO_LOANS,
  ])
}
