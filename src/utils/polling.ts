import {
  ANSWERED_AGAIN,
  POLL_BUSY_FOR,
  POLL_BUSY_INTERVAL,
  POLL_GIVE_UP,
  POLL_INTERVAL,
  POLL_MOST_DELAY,
} from '@/constants/polling'

/**
 * How long to wait before asking again: every `every` milliseconds, twice as long for each attempt
 * in a row that failed, but never longer than `most`.
 */
export function retryDelay(every: number, failures: number, most: number) {
  return failures ? Math.min(every * 2 ** failures, most) : every
}

/**
 * How long a page waits before it asks for news again: less while its table is busy, and longer for
 * each question in a row that failed.
 * @param sinceChange - How long ago the page last changed, or was opened or come back to, in
 *   milliseconds.
 */
export function pollDelay(sinceChange: number, failures: number): number {
  const every = sinceChange < POLL_BUSY_FOR ? POLL_BUSY_INTERVAL : POLL_INTERVAL
  return retryDelay(every, failures, POLL_MOST_DELAY)
}

/**
 * The signal of one question of a poll: aborted as the poll stops, or once the question has gone
 * unanswered too long (`POLL_GIVE_UP`), as a line gone quiet leaves one waiting for minutes.
 * @param poll - The poll's own signal, aborted as it stops.
 * @param failures - How many of its questions in a row have failed.
 * @returns The signal; when it was asked; `giveUp`, which gives it up at once, its signal's reason
 *   then the one given; and `over`, to call once its answer has been read, or it failed.
 */
export function questionSignal(poll: AbortSignal, failures: number) {
  const question = new AbortController()
  const giveUp = () => question.abort()
  const timer = setTimeout(
    giveUp,
    retryDelay(POLL_GIVE_UP, failures, POLL_MOST_DELAY),
  )
  if (poll.aborted) giveUp()
  poll.addEventListener('abort', giveUp)
  return {
    signal: question.signal,
    asked: Date.now(),
    giveUp: (reason: string) => question.abort(reason),
    over: () => {
      clearTimeout(timer)
      poll.removeEventListener('abort', giveUp)
    },
  }
}

/**
 * Tells the window as a page's own poll is answered again after one of its questions failed
 * (`ANSWERED_AGAIN`), whatever made its waits start over meanwhile.
 * @returns `failed`, to call as a question fails, and `answered`, with when the one now answered
 *   was asked.
 */
export function returnTeller() {
  let lost = false
  return {
    failed: () => {
      lost = true
    },
    answered: (asked: number) => {
      if (!lost) return
      lost = false
      globalThis.dispatchEvent(
        new CustomEvent(ANSWERED_AGAIN, { detail: asked }),
      )
    },
  }
}
