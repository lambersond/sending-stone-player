import { isQuietLook, quietWaitFor } from './utils'
import { BRIDGE_SWITCHES } from '@/constants/features'
import {
  COMMANDS_CHECK_AGAIN,
  COMMANDS_CHECK_EVERY,
  COMMANDS_COLD_WAIT,
  COMMANDS_HOLD,
  COMMANDS_OFF_WAIT,
  COMMANDS_QUIET_WAIT,
  REFUSAL,
} from '@/constants/sending-stone'
import { anythingWaits } from '@/db/bridge-look'
import { findEventCampaign } from '@/db/campaigns'
import { anyDishDue, claimDishes } from '@/db/cookbook'
import { claimNoteWrites } from '@/db/note-sync'
import {
  claimRollRequests,
  findClaimCampaign,
  markBridgePolled,
  openActorIds,
} from '@/db/roll-requests'
import { attempt } from '@/lib/attempt'
import { bearerSecret } from '@/lib/campaign-secret'
import { readBody } from '@/lib/routes/body'
import { cors, notSetUp, refuse } from '@/lib/routes/bridge-http'
import { toForgeGameUrl } from '@/schemas/campaign'
import { commandsPollSchema } from '@/schemas/roll-request'
import { pause } from '@/utils/lifecycle'
import type { Claimed, HandedCommand, HeldFetch } from './types'

// Where the Gamemaster's module fetches what players ask its game to do: for now, rolls made here,
// for the game to make with the dice the player rolled. The module fetches from the Gamemaster's
// browser, as it posts events, and only once this app has said it has commands, in its answer to
// the module's hello or heartbeat. See the module's PROTOCOL.md.
//
// While one of the campaign's players has their table open, or had it open lately, a fetch is held
// open until a roll comes, so it reaches the game at once. Otherwise it's answered at once, saying
// when to ask again, so a game nobody is playing at costs little.
//
// From this app's round with module 0.27.0, every answer also says which of the campaign's
// characters are open in the app, `open`, by their actors' ids: the module waits for their
// players' answers to what Midi-QOL asks of them, and for no one else's. A held fetch is answered
// early, with no rolls, once that changes, so the module stops waiting for a page closed soon
// after.
//
// A roll handed to a page that has gone is lost, so a held fetch hands over nothing once its page
// has gone, where this server learns of it. The host says so, as vercel.json asks for this route:
// for this one alone, as the host may then stop a function midway, even one that doesn't listen,
// and what the other routes save must be saved whole. And another page saying hello shows it, as
// Foundry's new page does once it's loaded again: the fetch is then answered at once, with nothing.
//
// From module 0.50.0, while nobody is in the app, a fetch that hands over nothing says so
// (`quiet`, how long the module may wait instead), and the module's next is a quiet look, answered
// after the campaign's lookup alone, unless a dish from the Magical Recipe Book waits, which no
// page sends.
//
// A fetch is refused as an event is, its status kept and why said in JSON.

/** A held fetch lasts COMMANDS_HOLD, and a check, after the campaign's lookup. */
export const maxDuration = 30

/** The largest fetch read. It names only its session and campaign. */
const MAX_POLL_BYTES = 4096

const CHECK_FAILED = 'Failed to check a Sending Stone fetch'

export function OPTIONS(request: Request) {
  return new Response(undefined, { status: 204, headers: cors(request) })
}

export async function POST(request: Request) {
  const headers = cors(request)
  headers.set('Cache-Control', 'no-store')

  const secret = bearerSecret(request.headers.get('authorization'))
  if (!secret) {
    return refuse(
      request,
      401,
      { reason: REFUSAL.NO_SECRET, message: 'Send the campaign’s secret' },
      headers,
    )
  }

  const origin = request.headers.get('origin')
  if (!origin || toForgeGameUrl(origin) !== origin) {
    return refuse(
      request,
      403,
      {
        reason: REFUSAL.NOT_FORGE,
        message: 'Only games on The Forge are accepted',
      },
      headers,
    )
  }

  const body = await readBody(request, {
    limit: MAX_POLL_BYTES,
    declared: true,
  })
  if (!body.ok && body.why === 'size') return tooLarge(request, headers)

  const parsed = body.ok ? commandsPollSchema.safeParse(body.value) : undefined
  if (!parsed?.success) {
    return refuse(
      request,
      400,
      { reason: REFUSAL.BAD_ENVELOPE, message: 'Not a Sending Stone fetch' },
      headers,
    )
  }
  const { campaign, session, quiet } = parsed.data

  const found = await attempt(
    () => findEventCampaign(origin, campaign, secret),
    CHECK_FAILED,
  )
  if (!found) return unavailable(request, headers)
  if (found === 'unknown') {
    return refuse(
      request,
      404,
      {
        reason: REFUSAL.NOT_SET_UP,
        message: notSetUp(origin, campaign.title),
      },
      headers,
    )
  }
  if (found === 'refused') {
    return refuse(
      request,
      401,
      {
        reason: REFUSAL.WRONG_SECRET,
        message: 'The secret isn’t this campaign’s in Sending Stone',
      },
      headers,
    )
  }
  return commandsFor(request, headers, found, session, quiet)
}

const unavailable = (request: Request, headers: Headers) =>
  refuse(
    request,
    500,
    {
      reason: REFUSAL.UNAVAILABLE,
      message: 'Sending Stone couldn’t take this just now',
    },
    headers,
  )

const tooLarge = (request: Request, headers: Headers) =>
  refuse(
    request,
    413,
    {
      reason: REFUSAL.TOO_LARGE,
      message: `Larger than the ${MAX_POLL_BYTES} bytes Sending Stone takes`,
      limit: MAX_POLL_BYTES,
    },
    headers,
  )

/**
 * The commands fetched, the characters open in the app, and how long to wait before fetching
 * again, none for at once; and from module 0.50.0, while nobody is in the app, how long the module
 * may wait instead, before a quiet look, `quiet`.
 */
const answer = (
  headers: Headers,
  commands: HandedCommand[],
  open: string[],
  wait?: number,
  quiet?: number,
) =>
  Response.json(
    {
      commands,
      ...(wait === undefined ? {} : { wait }),
      ...(quiet === undefined ? {} : { quiet }),
      open,
    },
    { headers },
  )

/**
 * What a fetch for a campaign found is answered: no commands while it takes none, saying when to
 * ask again; else its commands, at once where none of its players has had their table open lately,
 * and held until some come where one has. From module 0.50.0, a quiet look while nobody is in the
 * app is answered at once with nothing, unless a dish waits, which it is then as a full fetch.
 * @param found - The campaign, and its last session to say hello, none where it's only just bound.
 * @param quiet - The fetch's `quiet`, none from a module before 0.50.0.
 */
async function commandsFor(
  request: Request,
  headers: Headers,
  found: { id: string; helloSession?: string },
  session: string,
  quiet: boolean | undefined,
): Promise<Response> {
  const campaignId = found.id
  const polled = await attempt(() => markBridgePolled(campaignId), CHECK_FAILED)
  if (!polled) return unavailable(request, headers)
  const takes = BRIDGE_SWITCHES.some(field => polled[field])
  if (takes && isQuietLook(quiet, polled.playersPresent)) {
    const dishWaits = polled.dishesEnabled
      ? await attempt(
          () => anyDishDue(campaignId),
          'Failed to read whether a dish waits',
        )
      : false
    if (dishWaits === undefined) return unavailable(request, headers)
    if (!dishWaits) {
      return answer(headers, [], [], COMMANDS_COLD_WAIT, COMMANDS_QUIET_WAIT)
    }
  }
  // Read before any rolls are handed over, which a failure after would lose.
  const readOpen = () =>
    attempt(
      () => openActorIds(campaignId),
      'Failed to read which characters are open',
    )
  const began = await readOpen()
  if (!began) return unavailable(request, headers)
  // Moves of items and coins, from module 0.31.0, removals of characters' items, from module
  // 0.33.0, journal notes, from module 0.34.0, favorites, from module 0.37.0, dishes from the
  // Magical Recipe Book, from module 0.38.0, effects, from module 0.39.0, and Wild Shape, from
  // module 0.40.0, are fetched with rolls off too.
  if (!takes) return answer(headers, [], began, COMMANDS_OFF_WAIT)

  const claim = (current: boolean) =>
    claimAll(campaignId, session, polled.dishesEnabled, current)
  if (!polled.playersPresent) {
    // Answered at once, it has no time to be replaced.
    const commands = await claim(false)
    return Array.isArray(commands)
      ? answer(
          headers,
          commands,
          began,
          COMMANDS_COLD_WAIT,
          quietWaitFor(quiet, commands.length),
        )
      : unavailable(request, headers)
  }
  // The page whose hello the app holds. Once another says hello, as Foundry loaded again does, this
  // one may have closed, its fetch left behind, and what's handed to it would be lost.
  const current = found.helloSession === session
  const look = () =>
    attempt(
      () => anythingWaits(campaignId, began, current ? session : undefined),
      'Failed to look for players’ rolls',
    )
  return holdForCommands(
    request,
    headers,
    { look, claim: () => claim(current), readOpen },
    began,
  )
}

/**
 * Hand over what the campaign's game is to make: notes written here, from module 0.34.0, and
 * dishes from the Magical Recipe Book, from module 0.38.0, are handed over after the rolls, but
 * claimed first: each handed to an answer that's lost is handed over again, and a roll never is,
 * so a failure claiming them must come before any roll is taken. The campaign is read once for
 * all three.
 * @param current - Whether the fetch is held, and began as the last session to say hello. It's then
 *   replaced, and takes nothing, where another has said it since: the look asks that too, but may
 *   say yes unasked, and the hello may come after it.
 */
function claimAll(
  campaignId: string,
  session: string,
  dishesEnabled: boolean,
  current: boolean,
): Promise<Claimed | undefined> {
  return attempt(async () => {
    const campaign = await findClaimCampaign(campaignId)
    if (current && campaign?.helloSession !== session) return 'replaced'
    const dishes = dishesEnabled
      ? await claimDishes(campaignId, session, campaign)
      : []
    const notes = await claimNoteWrites(campaignId, session, campaign)
    return [
      ...(await claimRollRequests(campaignId, session, campaign)),
      ...notes,
      ...dishes,
    ]
  }, 'Failed to hand over players’ rolls')
}

/**
 * A fetch held open, as one of the campaign's players has their table open or had it open lately,
 * until a command comes, so it reaches the game at once, or until the hold is over; answered early,
 * with none, where a character opened or closed meanwhile, another page has said hello since this
 * one, or the fetch was given up on. Each time round it only looks whether any of that has
 * happened, and nearly always nothing has. After a look that found something, but nothing to answer
 * with, the next waits longer.
 * @param began - The characters open as the fetch began.
 */
async function holdForCommands(
  request: Request,
  headers: Headers,
  held: HeldFetch,
  began: string[],
): Promise<Response> {
  const until = Date.now() + COMMANDS_HOLD
  while (!request.signal.aborted) {
    const waits = await held.look()
    if (waits === undefined) return unavailable(request, headers)
    const answered =
      waits && (await answerWaiting(request, headers, held, began))
    if (answered) return answered
    if (Date.now() >= until) break
    const next = waits ? COMMANDS_CHECK_AGAIN : COMMANDS_CHECK_EVERY
    await pause(Math.min(next, until - Date.now()), request.signal)
  }
  return answer(headers, [], began)
}

/**
 * What a held fetch is answered once its look finds something: the characters open now, where one
 * opened or closed meanwhile, so the module is told at once; or none, where another page has said
 * hello since; or else the commands it takes. Undefined where there are none after all, as when
 * another fetch took them, for it to be held on.
 */
async function answerWaiting(
  request: Request,
  headers: Headers,
  { claim, readOpen }: HeldFetch,
  began: string[],
): Promise<Response | undefined> {
  // Read before any rolls are handed over, which a failure after would lose.
  const open = await readOpen()
  if (!open) return unavailable(request, headers)
  if (!sameIds(open, began)) return answer(headers, [], open)
  // Rolls handed to a fetch that was given up on, as when its page closed, would be lost.
  if (request.signal.aborted) return answer(headers, [], began)
  const commands = await claim()
  if (!commands) return unavailable(request, headers)
  // Where its page is still there, as one of a Gamemaster's two tabs, it asks again at once, and is
  // then held for whatever comes, though another page was the last to say hello.
  if (commands === 'replaced') return answer(headers, [], began)
  return commands.length > 0 ? answer(headers, commands, began) : undefined
}

/** Whether two sorted lists of ids are the same. */
function sameIds(one: string[], other: string[]): boolean {
  return (
    one.length === other.length && one.every((id, index) => id === other[index])
  )
}
