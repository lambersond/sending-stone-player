import prisma from '@/clients/prisma'
import { ROLL_KIND_INFO } from '@/constants/roll-kinds'
import {
  ROLL_ANSWER_WITHIN,
  ROLL_PENDING_FOR,
  ROLLS_IN_FLIGHT,
  ROLLS_KEPT_FOR,
  ROLLS_PER_MINUTE,
} from '@/constants/sending-stone'
import { PRUNE_EVERY } from '@/db/constants'
import { goneKey } from '@/db/taken'
import { attempt } from '@/lib/attempt'
import { switchOn } from '@/utils/features'
import { commandPayload, keptLabel } from '@/utils/requests/payloads'
import { seatListed } from '@/utils/roster'
import type {
  CommandCampaign,
  CommandKind,
  CommandRow,
  CommandSpec,
  CommandValue,
  RollSeat,
  WaitingRow,
} from '@/db/types'
import type { SheetSeat } from '@/types/character'
import type { RollRequestInput } from '@/types/roll'
import type { CharacterSheet } from '@/types/sending-stone'
import type { RollRejection } from '@/utils/requests/types'
import type { Prisma } from '@prisma/client'

// What every command a seat sends rides on: a RollRequest held for the module to fetch, the seat's
// own rows found by who made them, and those still on their way.

/**
 * The rolls a seat sent (#156): its player's, by their character; or the Gamemaster's as this
 * character in this campaign, by them. Never only `characterId: null`, which every Gamemaster's
 * roll has, of every campaign. The two seats' rolls are apart, so each has its own limits, and
 * damage follows only its own seat's attack or use.
 */
export function madeBy(seat: RollSeat): Prisma.RollRequestWhereInput {
  if (seat.role === 'gm') {
    return {
      // A Gamemaster's seat always has both; '' matches no row should one be missing.
      campaignId: seat.campaignId ?? '',
      actorId: seat.actorId ?? '',
      role: 'gm',
      requestedById: seat.userId,
    }
  }
  return { characterId: seat.characterId ?? '' }
}

/** The rolls, and all else a seat sends, that wait for the module's fetch and haven't run out. */
export function rollsWaiting(now: number): Prisma.RollRequestWhereInput {
  return {
    status: 'pending',
    createdAt: { gt: ago(now, ROLL_PENDING_FOR) },
  }
}

/**
 * A seat's rolls and moves on their way: waiting to be fetched, or fetched and not answered. Its
 * removals too, from module 0.33.0.
 */
export function onItsWay(now: number): Prisma.RollRequestWhereInput {
  return {
    OR: [
      rollsWaiting(now),
      { status: 'claimed', claimedAt: { gt: ago(now, ROLL_ANSWER_WITHIN) } },
    ],
  }
}

/**
 * A seat's rows that count against its limits: all but its answers to the dice the game asks for
 * (module 0.44.0), which the roll they answer, itself on its way, waits on; one an ask is allowed
 * instead.
 */
export const COUNTED: Prisma.RollRequestWhereInput = { kind: { not: 'dice' } }

/** The moment this many milliseconds before another. */
export function ago(now: number, ms: number): Date {
  return new Date(now - ms)
}

/**
 * Whether a seat is sending too many to take another: its rolls and everything else it sends,
 * counted together, on their way or sent in the last minute; never its answers to dice asks.
 */
export async function seatBusy(seat: RollSeat, now: number): Promise<boolean> {
  const [inFlight, lastMinute] = await Promise.all([
    prisma.rollRequest.count({
      where: { ...madeBy(seat), ...onItsWay(now), ...COUNTED },
    }),
    prisma.rollRequest.count({
      where: {
        ...madeBy(seat),
        createdAt: { gt: ago(now, 60_000) },
        ...COUNTED,
      },
    }),
  ])
  return inFlight >= ROLLS_IN_FLIGHT || lastMinute >= ROLLS_PER_MINUTE
}

/**
 * The sheet a command is checked against, as last sent: the character's, or at a companion's seat
 * (module 0.44.0) the companion's own, kept apart from the characters'.
 */
function sheetOf(seat: SheetSeat, campaignId: string, actorId: string) {
  return seat.companion
    ? prisma.companionSheet.findUnique({
        where: { campaignCompanion: { campaignId, key: actorId } },
        select: { data: true },
      })
    : prisma.actorSheet.findUnique({
        where: { campaignActor: { campaignId, actorId } },
        select: { data: true },
      })
}

/** When this server last let each seat's older rows go. */
const pruned = new Map<string, number>()

/** The key a guest's row names its loan by (item 107), which fails once the loan has gone. */
const LOAN_KEY = 'roll_request_loanId_fkey'

/**
 * Hold what a seat sent for the module to fetch, as a RollRequest of its seat's, made now; and let
 * the seat's older ones go. A guest's (item 107) names its loan, so that the loan's end drops it
 * while it's still waiting: one sent as its loan ends, after the seat was read, is refused as the
 * campaign gone is, and the page's next poll finds no seat.
 * @param row - Its campaign and actor, then the rest of the row, in the order it's written.
 * @returns The row's id, or that it couldn't be held.
 */
export async function holdCommand(
  seat: SheetSeat,
  row: CommandRow,
  now: number,
): Promise<{ id: string } | RollRejection> {
  const { campaignId, actorId, ...rest } = row
  let made: { id: string }
  try {
    made = await writeRow(seat, {
      campaignId,
      characterId: seat.characterId,
      role: seat.role,
      requestedById: seat.userId,
      ...(seat.guest && { loanId: seat.guest.loanId }),
      actorId,
      ...rest,
      createdAt: new Date(now),
    })
  } catch (error) {
    if (goneKey(error) === LOAN_KEY) {
      return { status: 409, reason: 'unavailable' }
    }
    throw error
  }
  await pruneRows(seat, row, now)
  return { id: made.id }
}

/**
 * Write a seat's row. The Gamemaster's moves its campaign's version too, which is how the page of
 * the character's player learns that there's one to show (src/db/table-check.ts). Both are written
 * or neither, so that no page has the new version without the roll, and none is held whose sender
 * was told that it failed, and sends it again.
 */
async function writeRow(
  seat: SheetSeat,
  data: Prisma.RollRequestUncheckedCreateInput,
): Promise<{ id: string }> {
  const held = prisma.rollRequest.create({ data, select: { id: true } })
  if (seat.role !== 'gm') return held
  const [made] = await prisma.$transaction([
    held,
    prisma.campaign.update({
      where: { id: data.campaignId },
      data: { version: { increment: 1 } },
      select: { id: true },
    }),
  ])
  return made
}

/**
 * Let a seat's rows go that are too old to be asked after, at most once every PRUNE_EVERY per
 * server. What was just sent is held by then, so a failure is only logged: said to have failed, it
 * would be sent again, and made twice.
 */
async function pruneRows(
  seat: SheetSeat,
  { campaignId, actorId }: CommandRow,
  now: number,
): Promise<void> {
  const whose = seat.characterId ?? `${campaignId}:${actorId}`
  if (!due(pruned, whose, PRUNE_EVERY, now)) return
  await attempt(
    () =>
      prisma.rollRequest.deleteMany({
        where: { ...madeBy(seat), createdAt: { lt: ago(now, ROLLS_KEPT_FOR) } },
      }),
    'Failed to clear the older rolls of a character',
  )
}

/**
 * Take a command that rides to the game as a roll does but is none, for the Gamemaster's game to
 * make: an item removed (module 0.33.0), a favorite (0.37.0), an effect changed (0.39.0), Wild
 * Shape (0.40.0), hit points set (0.44.0) or coins added or taken away (0.49.0). From its player,
 * or the campaign's Gamemaster at its page where the kind is theirs to send too; while the
 * campaign's own switch for it is on, its module takes this one (`takes`) and is fetching; where
 * the seat isn't sending too many, of rolls and every other kind together; where the character is
 * in the campaign's roster, or at a companion's seat, where the kind lets one through, the
 * companion is listed as its character's now; where the sheet, as last sent, its own at a
 * companion's, lets it be done (`check`), by what the campaign's module does with it too; and
 * where nothing of the seat's on its way clashes with it, as from a second tap (`clashes`). A
 * companion's is kept as its key, with its character's id, for the module to make it on the
 * companion.
 * @param seat - Who is at the sheet, already checked to be the signed-in user's.
 * @returns The command's id, or why it wasn't taken.
 */
export async function createCommand<K extends CommandKind>(
  seat: SheetSeat,
  input: RollRequestInput,
  spec: CommandSpec<K>,
): Promise<{ id: string } | RollRejection> {
  const { campaignId, actorId } = seat
  const value = input[spec.kind] as CommandValue<K> | undefined
  if (!campaignId || !actorId || !value) {
    return { status: 409, reason: 'unavailable' }
  }
  const info = ROLL_KIND_INFO[spec.kind]
  // The Gamemaster's page offers none of a player's own: it would leave no mark of theirs, or be
  // the player's in the game.
  if ('gm' in info && seat.role === 'gm') {
    return { status: 409, reason: 'unavailable' }
  }
  const { companion } = seat
  const campaign = (await prisma.campaign.findUnique({
    where: { id: campaignId },
    select: {
      [info.own]: true,
      bridgePolledAt: true,
      characters: true,
      ...(companion && { companions: true }),
      ...spec.select,
    },
  })) as CommandCampaign | null
  if (
    !campaign ||
    !switchOn(campaign, info.own) ||
    (spec.takes && !spec.takes(value, campaign))
  ) {
    return { status: 409, reason: 'unavailable' }
  }

  const now = Date.now()
  if (await seatBusy(seat, now)) return { status: 429, reason: 'busy' }
  if (!seatListed(seat, campaign)) {
    return { status: 422, reason: 'unknown' }
  }

  const { waiting } = spec
  const [sheet, rows] = await Promise.all([
    sheetOf(seat, campaignId, actorId),
    waiting.skip?.(value)
      ? Promise.resolve([])
      : prisma.rollRequest.findMany({
          where: { ...madeBy(seat), kind: waiting.kind, ...onItsWay(now) },
          select: waiting.select,
          take: ROLLS_IN_FLIGHT,
        }),
  ])
  const data = sheet?.data as unknown as CharacterSheet | undefined
  const refusal = spec.check(value, data, campaign)
  if (refusal) return { status: 422, reason: refusal }
  // The game would make the second of what the first left.
  if (spec.clashes(rows as WaitingRow[], value, data, actorId)) {
    return { status: 409, reason: 'moving' }
  }

  return holdCommand(
    seat,
    {
      campaignId,
      actorId,
      // A companion's, made on it, names its character (module 0.44.0).
      ...(companion && { ofActorId: companion.of }),
      kind: spec.kind,
      ...keptLabel(seat, input.label),
      payload: commandPayload(input) as unknown as Prisma.InputJsonValue,
    },
    now,
  )
}

/**
 * Whether it's time to note something again that this server notes at most once every so often,
 * by a key, such as a campaign's; and if it is, that it's noted now. Each server keeps its own.
 * A key whose time has passed is forgotten as another is noted, as it would be due anyway, so a
 * map, always kept with the same `every`, holds only the keys noted within it.
 */
export function due(
  noted: Map<string, number>,
  key: string,
  every: number,
  now: number,
): boolean {
  if (now - (noted.get(key) ?? 0) < every) return false
  // Kept in the order noted, so that those whose time has passed come first.
  noted.delete(key)
  noted.set(key, now)
  for (const [held, at] of noted) {
    if (now - at < every) break
    noted.delete(held)
  }
  return true
}
