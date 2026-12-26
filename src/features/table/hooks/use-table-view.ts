import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ANSWERED_AGAIN, POLL_BUSY_INTERVAL } from '@/constants/polling'
import { seenOf, tableQuery } from '@/features/table/utils/table-query'
import { useReadAgain } from '@/hooks/use-read-again'
import { pollDelay, questionSignal } from '@/utils/polling'
import type { TableView, Connection } from '@/types/table'

/**
 * Keep a character's view of its campaign current by polling for changes, including the
 * Gamemaster's game going offline or coming back: more often while the table is busy (`pollDelay`).
 * Polling pauses while the page is in the background and catches up as soon as it is back, and a
 * question that hangs is given up on and asked again. As the browser finds its network again, it
 * asks at once, and its waits start over. As it's answered again after failing, it tells the
 * window, for a journal open over the page (`ANSWERED_AGAIN`). As a roll the game answered ends
 * (ROADMAP item 39), or a move sent from the party sheet over it (item 43), `readAgain` reads it at
 * once, or as soon as a read on its way has come, and once more a moment later, for the sheet the
 * game sends a moment after its answer.
 * @param api - The seat's API base: the character's, such as `/api/characters/<id>`, or the
 *   Gamemaster's at its sheet (#156).
 * @param initial - The view the page was rendered with.
 */
export function useTableView(api: string, initial: TableView) {
  const router = useRouter()
  const [view, setView] = useState(initial)
  const [connection, setConnection] = useState<Connection>('live')
  const seen = useRef(seenOf(initial))
  const { readAgain, pace } = useReadAgain()

  useEffect(() => {
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined
    let failures = 0
    // Whether one has failed since the last that was answered, whatever made the waits start over.
    let lost = false
    // When the view last changed, or the page was opened or come back to.
    let changedAt = Date.now()
    let stopped = false

    const poll = async () => {
      const question = questionSignal(controller.signal, failures)
      try {
        const query = tableQuery(seen.current)
        const response = await fetch(`${api}/table?${query}`, {
          cache: 'no-store',
          signal: question.signal,
        })
        if (response.status === 401 || response.status === 404) {
          // Signed out, the character was removed, or it left the Gamemaster's campaign: let the
          // page show why.
          stopped = true
          router.refresh()
          return
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        if (response.status === 200) {
          const next = (await response.json()) as TableView
          // Only another version is a change: a page older than the release that answers it may be
          // sent the whole view at every question, and must still come to rest.
          if (next.version !== seen.current.version) changedAt = Date.now()
          seen.current = seenOf(next)
          // A sheet left out is the one this page already has.
          setView(held =>
            next.sheet === undefined && next.sheetVersion !== undefined
              ? { ...next, sheet: held.sheet }
              : next,
          )
        }
        failures = 0
        setConnection('live')
        if (lost) {
          lost = false
          globalThis.dispatchEvent(
            new CustomEvent(ANSWERED_AGAIN, { detail: question.asked }),
          )
        }
      } catch {
        if (controller.signal.aborted) return
        failures += 1
        lost = true
        setConnection('reconnecting')
      } finally {
        question.over()
      }
    }

    const tick = async () => {
      timer = undefined
      if (document.visibilityState !== 'hidden') await poll()
      if (stopped || controller.signal.aborted) return
      const wait = paced(pollDelay(Date.now() - changedAt, failures))
      timer = setTimeout(tick, wait)
    }

    // Read at once, unless a read is on its way.
    const readNow = () => {
      if (timer) {
        clearTimeout(timer)
        void tick()
      }
    }
    const paced = pace(controller.signal, readNow)

    const onVisibilityChange = () => {
      if (document.visibilityState !== 'visible') return
      changedAt = Date.now()
      readNow()
    }

    // The browser has found its network again. A question on its way is left to end by itself.
    const onOnline = () => {
      failures = 0
      readNow()
    }

    timer = setTimeout(tick, POLL_BUSY_INTERVAL)
    document.addEventListener('visibilitychange', onVisibilityChange)
    globalThis.addEventListener('online', onOnline)
    return () => {
      controller.abort()
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      globalThis.removeEventListener('online', onOnline)
    }
  }, [api, router, pace])

  return { view, connection, readAgain }
}
