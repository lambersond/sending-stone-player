import {
  ASLEEP_AFTER,
  FOLLOW_FOR,
  CHECK_EVERY,
  LATE_FOLLOW,
  SETTLED,
} from '@/constants/lifecycle'
import { MAX_ROLL_LABEL } from '@/constants/sending-stone'
import { questionSignal } from '@/utils/polling'
import type {
  RollRequestInput,
  TableRollState,
  RollRequestView,
} from '@/types/roll'

/**
 * A roll as the Gamemaster's page sends it (#156): with what it calls it, for the character's
 * player to be shown it by, cut to as long a name as the app keeps, never splitting a character,
 * and left out where there's nothing to say.
 */
export function labelled(
  input: RollRequestInput,
  label: string,
): RollRequestInput {
  let kept = ''
  for (const character of label.trim()) {
    if (kept.length + character.length > MAX_ROLL_LABEL) break
    kept += character
  }
  return kept ? { ...input, label: kept } : input
}

/**
 * Send a roll to the game, then ask after it until it's made, or given up on.
 * @param api - The seat's API base, such as `/api/characters/<id>`.
 */
export async function follow(
  api: string,
  input: RollRequestInput,
  signal: AbortSignal,
  update: (state: TableRollState) => void,
  taken: (id: string) => void,
) {
  // An error `update` throws is its own (ROADMAP item 44): never taken as a read that failed, nor
  // as the game's answer, so a request the game answered settles as it answered.
  const tell = (state: TableRollState) => {
    try {
      update(state)
    } catch {
      // Nothing more to tell it: the request stands as the game said.
    }
  }
  const sent = await post(api, input, signal, tell)
  if (!sent) return
  const { id } = sent
  // An error `taken` throws is its own too (ROADMAP item 50): the app took the request, so it's
  // followed, never told refused.
  try {
    taken(id)
  } catch {
    // The request stands as taken.
  }
  let until = Date.now() + FOLLOW_FOR
  let late = false
  let asked = Date.now()
  let unheard = 0
  while (Date.now() < until) {
    await pause(CHECK_EVERY, signal)
    if (signal.aborted) return
    const heard = await look(api, id, signal, tell, unheard)
    // Each question given up on leaves those after it longer. Else, where every answer takes longer
    // than the first of them waits, none would be heard, and the player, told that a roll the game
    // made was lost, might send it again.
    unheard += Number(heard === 'unheard')
    // While the game asks for the dice of a later roll in its run (module 0.44.0), the time it has
    // to be made stands still, as the game's own does. So it does while the page sleeps, as on a
    // locked phone: else it would ask once more at most as it wakes and, where that failed, say
    // that a roll the game had made was lost.
    const now = Date.now()
    if (heard === 'held' || now - asked > ASLEEP_AFTER) until += now - asked
    asked = now
    if (heard === 'gone') break
    if (heard === 'settled') return
    // One the game took too long to make is asked after for longer, once.
    if (heard === 'late' && !late) {
      until = Date.now() + LATE_FOLLOW
      late = true
    }
  }
  if (!late) tell({ status: 'lost', requestId: id })
}

/**
 * Send a roll to the game: the id the app took it under, as its answer gives it; or, where the
 * app didn't take it, or couldn't be reached, nothing, with why told to `update`; or, where it
 * took it but its answer names no id, nothing, with it told as made, unfollowed: it went to the
 * game, and there's no id to follow it by. However long the app takes to answer, it's never given
 * up on: it may have been taken, and its player, told it wasn't, would send it twice.
 */
async function post(
  api: string,
  input: RollRequestInput,
  signal: AbortSignal,
  update: (state: TableRollState) => void,
): Promise<{ id: string } | undefined> {
  try {
    const response = await fetch(`${api}/rolls`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
      signal,
    })
    if (response.status !== 202) {
      update({ status: 'refused', reason: await refusal(response) })
      return
    }
    const id = await takenId(response)
    if (id === undefined) {
      update({ status: 'done', unfollowed: true })
      return
    }
    return { id }
  } catch {
    update({ status: 'refused', reason: 'network' })
    return
  }
}

/** The id the app took a roll under, as its answer says; none where it isn't read or says none. */
async function takenId(response: Response): Promise<string | undefined> {
  try {
    const { id } = (await response.json()) as { id?: unknown }
    return typeof id === 'string' ? id : undefined
  } catch {
    return undefined
  }
}

/**
 * Ask once after a roll sent, telling `update` where it stands: whether it's made, or given up on
 * (`settled`); one this page can't see any more (`gone`); one the game took too long to make,
 * which may still be made (`late`); from module 0.44.0, one the game holds asking for the dice of
 * a later roll in its run (`held`); or else, or where the app couldn't be asked, one to ask after
 * again (`again`), as is one whose answer was too long in coming (`unheard`).
 * @param unheard - How many answers were too long in coming before this one, which has longer for
 *   each (`questionSignal`).
 */
async function look(
  api: string,
  id: string,
  signal: AbortSignal,
  update: (state: TableRollState) => void,
  unheard: number,
): Promise<'settled' | 'gone' | 'late' | 'held' | 'again' | 'unheard'> {
  const question = questionSignal(signal, unheard)
  try {
    const response = await fetch(`${api}/rolls/${id}`, {
      cache: 'no-store',
      signal: question.signal,
    })
    // A roll this page can't see any more, such as once signed out, is given up on.
    if (response.status === 401 || response.status === 404) return 'gone'
    if (!response.ok) return 'again'
    // What became of an effect (module 0.39.0), or of Wild Shape (module 0.40.0), is kept apart
    // from what was asked; and so is what damage on its own spent (module 0.41.0), apart from the
    // hit dice a request spent, and the hit points set (module 0.44.0), apart from the marker; and
    // the creatures a summoning lists (module 0.58.0).
    const {
      effect: changed,
      wildShape: wildShaped,
      alone: made,
      hitPoints: hitPointsNow,
      summonCreatures: summonListed,
      ...view
    } = (await response.json()) as RollRequestView
    update({
      ...view,
      ...(changed && { changed }),
      ...(wildShaped && { wildShaped }),
      ...(summonListed && { summonListed }),
      ...(made && { aloneSpent: made.spent }),
      ...(made?.concentrating && { concentrating: true as const }),
      ...(hitPointsNow && { hitPointsNow }),
      requestId: id,
    })
    if (mayYetBeMade(view)) return 'late'
    if (view.status === 'rolling' && view.diceAsked) return 'held'
    return SETTLED.has(view.status) ? 'settled' : 'again'
  } catch {
    // Asked again next time.
    return question.signal.aborted ? 'unheard' : 'again'
  } finally {
    question.over()
  }
}

/** Why the app didn't take a roll, as it says. */
async function refusal(response: Response): Promise<string> {
  if (![409, 422, 429].includes(response.status)) return 'error'
  try {
    const { reason } = (await response.json()) as { reason?: unknown }
    return typeof reason === 'string' ? reason : 'error'
  } catch {
    return 'error'
  }
}

/** Wait this long, or until given up on. */
export function pause(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise(resolve => {
    const done = () => {
      clearTimeout(timer)
      signal.removeEventListener('abort', done)
      resolve()
    }
    const timer = setTimeout(done, ms)
    signal.addEventListener('abort', done, { once: true })
  })
}

/** Whether a request is on its way: sent and not yet heard of, or being made at the table. */
export function onItsWay(state?: Pick<TableRollState, 'status'>): boolean {
  return state?.status === 'sending' || state?.status === 'rolling'
}

/**
 * Whether the game has said a roll took it too long to make, which it may still make, once the
 * Gamemaster answers; but not hit dice it says it made some of before it stopped, as it does once
 * it had to.
 */
function mayYetBeMade(
  state: Pick<TableRollState, 'status' | 'reason' | 'spent'>,
): boolean {
  return state.status === 'failed' && state.reason === 'timeout' && !state.spent
}

/**
 * Whether the game has answered a request: made, or not made as it said, and not one it may yet
 * make, which `follow` asks after for longer, hearing the same each time. Its answer may have
 * changed the sheet (ROADMAP item 39), which the game sends a moment after it. It's the last a
 * follow hears of a request, so each request is answered once.
 */
export function answeredByGame(
  state: Pick<TableRollState, 'status' | 'reason' | 'spent'>,
): boolean {
  return (
    state.status === 'done' ||
    (state.status === 'failed' && !mayYetBeMade(state))
  )
}
