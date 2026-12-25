import {
  createRollRequest,
  getRollRequestView,
  notePlayersSeen,
  noteTableOpen,
} from '@/db/roll-requests'
import { getSheetText } from '@/db/sheet-texts'
import { getCampaignStatus, getTableView } from '@/db/table'
import { readBody } from '@/lib/routes/body'
import { bare, NO_STORE, seenAs, textAnswer } from '@/lib/routes/http'
import { rollRequestSchema } from '@/schemas/roll-request'
import { TEXT_HASH } from '@/schemas/sending-stone'
import { rollsKey } from '@/utils/requests/availability'
import type { RollSeat } from '@/db/types'
import type { SheetSeat } from '@/types/character'
import type { NextRequest } from 'next/server'

// What a character's table routes answer once they know who is at its sheet (#156): its player,
// through their Character, or its campaign's Gamemaster, through the campaign they own. Each
// route resolves the seat itself, answering 401 signed out and 404 for a sheet that isn't the
// user's to see, and everything here is scoped by that seat alone, never by ids in a body.

/** The largest roll read. One with every die it may throw is well under. */
const MAX_ROLL_BYTES = 16_384

/** A roll's body refused: anything but JSON, too much, or no JSON. */
const BODY_REFUSED = { type: 415, size: 413, json: 400 } as const

/**
 * A seat's view of its character's campaign, for its page to poll. Pass the version, the liveness
 * and the rolls the game takes, with what else it does with them, as last seen, as
 * `?version=7&live=1&rolls=skill,save;modifiers` to get 204 No Content while none has changed,
 * for the Gamemaster's seat where their rolls go, as `&gm=made`, and for the player's the
 * Gamemaster's rolls as their character as last seen, as `&gmrolls=` and the view's `gmRollsKey`;
 * from module 0.31.0, `&moves=1` where the view last seen let the seat move items and coins; from
 * module 0.32.0, `&typed=1` where the view last seen had the player's typed dice on; from module
 * 0.33.0, `&removes=1` where the view last seen let the seat remove items; from module 0.37.0
 * `&favorites=1` where the view last seen let the seat change the character's favorites; from
 * module 0.39.0 `&effects=1` where it let the player change the character's own effects; from
 * module 0.40.0 `&wildshape=1` where it let the player use Wild Shape; from module 0.44.0
 * `&hitpoints=1` where it let the player set the character's hit points; from module 0.49.0
 * `&coins=1` where it let the seat add and take away the character's coins; and the sheet's
 * version as `&sheet=` to have an unchanged sheet left out. Without the favorites', effects', Wild
 * Shape's, hit points' and coins' keys, a page answered 204 would keep offering them once its
 * Gamemaster's Foundry stopped fetching, as nothing bumps the version then.
 */
export async function tableResponse(
  request: NextRequest,
  seat: SheetSeat,
): Promise<Response> {
  // Whoever is at the table may roll, so the Gamemaster's module waits for their rolls; and while
  // a character's player has it open, the module waits for their answers to what Midi-QOL asks of
  // it, which the Gamemaster's page at it never says. A guest's page (item 107) notes it through
  // their own character, so either of their pages counts both. A failure to note either is only
  // logged.
  const { campaignId } = seat
  const characterId = seat.guest?.via.id ?? seat.characterId
  await Promise.all([
    campaignId && notePresent(campaignId),
    seat.role === 'player' &&
      characterId &&
      noting(
        () => noteTableOpen(characterId),
        'Failed to note a character open at the table',
      ),
  ])

  const known = request.nextUrl.searchParams
  if (known.has('version')) {
    const {
      version,
      live,
      rollsToTable,
      rollFeatures,
      gm,
      gmRollsKey,
      moves,
      typed,
      removes,
      favorites,
      effects,
      wildShape,
      hitPoints,
      coins,
    } = await getCampaignStatus(seat)
    const seen = seenAs(
      known,
      {
        version,
        live,
        rolls: rollsKey(rollsToTable, rollFeatures),
        moves,
        typed,
        removes,
        favorites,
        effects,
        wildshape: wildShape,
        hitpoints: hitPoints,
        coins,
      },
      { gm: gm?.rolls, gmrolls: gmRollsKey },
    )
    if (seen) return bare(204)
  }
  const sheetVersion = known.get('sheet') ?? undefined
  return Response.json(await getTableView(seat, { sheetVersion }), {
    headers: NO_STORE,
  })
}

/** Note who is at the table, saying so where it fails, which never stops the table being seen. */
async function noting(note: () => Promise<void>, failed: string) {
  try {
    await note()
  } catch (error) {
    console.error(failed, error)
  }
}

/**
 * Note a player present in the campaign, so the Gamemaster's module waits for what they send;
 * where it fails, say so, as `failed` words it, and carry on.
 */
export function notePresent(
  campaignId: string,
  failed = 'Failed to note a player at the table',
) {
  return noting(() => notePlayersSeen(campaignId), failed)
}

/**
 * Have a roll made at a sheet made in the Gamemaster's game, with the same dice. Answers 202
 * Accepted with the roll's id, to ask after at ./[roll]; 415 for anything but JSON, 413 for too
 * much and 400 for what isn't a roll, such as one that says whose it is; 409 Conflict while the
 * game can't take the roll; 422 when the character can't make it, such as a death saving throw
 * while not dying; and 429 when the seat is sending too many. Each refusal says why as `{reason}`.
 */
export async function rollPostResponse(
  request: NextRequest,
  seat: SheetSeat,
): Promise<Response> {
  const body = await readBody(request, {
    limit: MAX_ROLL_BYTES,
    type: 'exact',
    declared: true,
  })
  if (!body.ok) return bare(BODY_REFUSED[body.why])
  let input
  try {
    input = rollRequestSchema.parse(body.value)
  } catch {
    return bare(400)
  }

  const created = await createRollRequest(seat, input)
  if ('reason' in created) {
    return Response.json(
      { reason: created.reason },
      { status: created.status, headers: NO_STORE },
    )
  }
  return Response.json({ id: created.id }, { status: 202, headers: NO_STORE })
}

/**
 * Where a roll the seat sent to the Gamemaster's game stands, and what the game made of it; from
 * module 0.36.0, also one it sent for one of its character's companions, listed now or not.
 */
export async function rollGetResponse(
  seat: RollSeat,
  roll: string,
): Promise<Response> {
  const view = await getRollRequestView(seat, roll)
  if (!view) return bare(404)
  return Response.json(view, { headers: NO_STORE })
}

/**
 * A description on the character's sheet: `{ html }`, already sanitised. Only its own sheet's
 * descriptions are served. The same hash always names the same description, so the browser may
 * keep it.
 */
export async function textResponse(
  seat: SheetSeat,
  hash: string,
): Promise<Response> {
  return textAnswer(
    TEXT_HASH.test(hash) ? await getSheetText(seat, hash) : undefined,
  )
}
