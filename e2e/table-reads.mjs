// How a page reads its table again as it hears the game's answer to a roll or a move of its own
// (ROADMAP items 39, 43 and 46): at once, or as a read on its way has come, and once more half a
// second later, for the sheet the game sends a moment after its answer. Watched in the page, and
// judged by what began each read and the wait the page set for it: not by how long they take, which
// a busy machine moves (item 90), nor by how soon a read comes, as a page asks each second while
// its table is busy, whatever it heard (item 106). For alone-e2e and transfers-e2e.
import { until } from './world-030.mjs'

/** The page's wait before the read after the one an answer brings: `READ_AGAIN_AFTER`. */
const READ_AGAIN_AFTER = 500
/**
 * How soon after a read is answered the page sets its wait before the next, at most: it comes after
 * the body's read and the page's own work, which a busy machine slows but not to a second, and
 * before any timer's lateness. A wait set late holds the next read back, however short (item 90).
 */
const SET_WITHIN = 1_000

/**
 * From now, a page's reads of its table by its own clock, each as it starts, with the timer that
 * began it (the wait the page set it for, and when it set it) or none, and as its answer's headers
 * come; and the answers its follows read of each roll or move, each as the page itself reads it,
 * just before it acts on it, so that no timer comes between the two.
 * @param api - The seat's API base, such as `/api/characters/sheet-thorin`.
 */
export const watchReads = (who, api) => who.page.evaluate(api => {
  const log = globalThis.__reads = { reads: [], answers: [] }
  const now = () => performance.now()
  // The page's timers: a read begun as one fires is its poll's, after the wait its poll chose.
  const later = globalThis.setTimeout
  let firing = null
  globalThis.setTimeout = function (callback, delay, ...rest) {
    if (typeof callback !== 'function') return later(callback, delay, ...rest)
    const timer = { delay: Number(delay) || 0, set: now() }
    return later(function () {
      firing = timer
      try { return callback.apply(this, arguments) } finally { firing = null }
    }, delay, ...rest)
  }
  const original = globalThis.fetch
  globalThis.fetch = function (input, init) {
    let read
    let roll
    try {
      const { pathname } = new URL(typeof input === 'string' ? input : (input.href ?? input.url), location.href)
      const get = String(init?.method ?? 'GET').toUpperCase() === 'GET'
      if (get && pathname === `${api}/table`) log.reads.push(read = { start: now(), timer: firing, answered: null })
      else if (get && pathname.startsWith(`${api}/rolls/`)) roll = pathname.split('/').at(-1)
    } catch {}
    const made = original.apply(this, arguments)
    if (read) made.then(() => { read.answered = now() }, () => { read.answered = now() })
    if (!roll) return made
    return made.then(response => {
      const json = response.json.bind(response)
      response.json = () => json().then(body => {
        log.answers.push({ id: roll, status: body?.status ?? null, at: now() })
        return body
      })
      return response
    })
  }
}, api)

/** Now, by the clock a page's reads are kept by. */
export const pageNow = who => who.page.evaluate(() => performance.now())

/** What `watchReads` has seen on a page so far. */
const readsOf = who => who.page.evaluate(() => JSON.parse(JSON.stringify(globalThis.__reads)))

/**
 * How a page watched so read its table as it heard that a roll or a move of its own was made. The
 * read on its way as the answer came (the page counts one on its way until it sets the timer for
 * its next, so it's the one whose next was set after the answer), or else the first after it, begun
 * at once: by no timer of its poll's. Then the next, begun by the timer the page set once that read
 * was answered, for 500 ms: not a poll's second or three. The wait the page set, not how long it
 * took: on a busy machine that counts the body's read, the page's own work and a timer that fires
 * late, and once came to 1137 ms with the app right. When it was set is held too, within 1 s of
 * that answer (`SET_WITHIN`): a wait set late holds the next read back as surely, and a timer
 * firing late doesn't count in it.
 * @param id - The roll's or the move's id, as the app keeps it.
 * @param what - The reads it waits for, 6 s at most.
 * @returns Whether it read so (`right`), and what it did, in `words`; when it heard the answer, and
 *   when that first read was answered (`came`), by its clock.
 */
export async function readAgain(who, id, what) {
  let answered, first, next
  await until(async () => {
    const { reads, answers } = await readsOf(who)
    answered = answers.find(each => each.id === id && each.status === 'done')?.at
    if (answered === undefined) return false
    const after = reads.findIndex(each => each.start > answered)
    if (after < 0) return false
    const onItsWay = after > 0 && reads[after].timer !== null && reads[after].timer.set >= answered
    first = reads[onItsWay ? after - 1 : after]
    next = reads[reads.indexOf(first) + 1]
    return next !== undefined && first.answered !== null
  }, what, 6_000).catch(() => {})
  const atOnce = first !== undefined && (first.start <= answered || first.timer === null)
  const firstWords = first === undefined ? 'none after it'
    : first.start <= answered ? 'on its way'
      : `${first.timer === null ? 'at once' : `only by its poll's wait of ${first.timer.delay} ms`}, ${Math.round(first.start - answered)} ms after it`
  const timer = next?.timer ?? null
  const paced = timer !== null && first.answered !== null && timer.set >= first.answered && timer.set - first.answered <= SET_WITHIN && timer.delay === READ_AGAIN_AFTER
  const nextWords = next === undefined ? 'not within 6 s'
    : `after a wait of ${timer === null ? 'none of its own' : `${timer.delay} ms, set ${timer.set >= first.answered ? `${Math.round(timer.set - first.answered)} ms after` : 'before'} that read was answered`} (the read again's ${READ_AGAIN_AFTER}, set within ${SET_WITHIN} ms), ${Math.round(next.start - first.answered)} ms on by the page's clock`
  return {
    right: answered !== undefined && atOnce && paced,
    words: `(${answered === undefined ? 'no answer heard' : firstWords}), and again ${nextWords}`,
    answered,
    came: first?.answered ?? null,
  }
}
