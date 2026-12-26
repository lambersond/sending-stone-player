import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  ANSWERED_AGAIN,
  POLL_BUSY_INTERVAL,
  POLL_MOST_DELAY,
} from '@/constants/polling'
import { forgetRead } from '@/features/notes/hooks/use-notes'
import { pollDelay, questionSignal } from '@/utils/polling'
import { seenQuery } from '@/utils/seen-query'
import type { PartyState } from '@/features/party/types'
import type { PartyView } from '@/types/party'
import type { Connection } from '@/types/table'

/** What the viewer has of a party sheet, which the server compares to say nothing is new. */
function queryOf(view: PartyView | undefined): string {
  if (!view) return ''
  const query = seenQuery({
    version: view.version,
    live: view.live,
    // From module 0.31.0: whether the seat might take from it.
    moves: !!view.moves,
    sheet: view.sheetVersion,
  })
  return `?${query}`
}

/**
 * Keep a party sheet current by polling for changes, as a character's view is kept (module
 * 0.30.0): from the view its page was rendered with, or fetched at once, as for its side panel.
 * Polling pauses while the page is in the background, catches up as soon as it is back or the
 * browser finds its network again, and stops once the viewer is signed out, when the page is
 * rendered again to send them to sign in. As it's answered again after failing, it tells the
 * window, as a character's table does. While the sheet isn't the seat's to see, it's asked for
 * seldom, and is back by itself once it's shown to them again (ROADMAP item 206).
 * @param api - The party sheet's API, such as `/api/characters/<id>/party/<group>`.
 * @param initial - The view its page was rendered with, if any.
 */
export function usePartySheet(
  api: string,
  initial?: PartyView,
): { view?: PartyView; state: PartyState; connection: Connection } {
  const [view, setView] = useState(initial)
  const [gone, setGone] = useState(false)
  const [connection, setConnection] = useState<Connection>('live')
  const seen = useRef(initial)
  const router = useRouter()

  useEffect(() => {
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined
    let failures = 0
    // Whether one has failed since the last that was answered, whatever made the waits start over.
    let lost = false
    // When the view last changed, or the sheet was opened or its page come back to.
    let changedAt = Date.now()
    // Whether its last answer was that it isn't the seat's to see.
    let refused = false
    let stopped = false

    const poll = async () => {
      const question = questionSignal(controller.signal, failures)
      try {
        const response = await fetch(`${api}${queryOf(seen.current)}`, {
          cache: 'no-store',
          signal: question.signal,
        })
        if (response.status === 401) {
          // Signed out, as in another tab, or once the session lapsed: nothing was taken away in
          // Foundry, so the page is rendered again, which sends them to sign in and back.
          stopped = true
          router.refresh()
          return
        }
        if (response.status === 404) {
          // The sheet isn't the seat's to see now: say so, until it is again. Nor is its journal,
          // where a note may be deleted before then.
          failures = 0
          refused = true
          forgetRead(api)
          setGone(true)
          setConnection('live')
          return
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        if (response.status === 200) {
          const next = (await response.json()) as PartyView
          const held = seen.current
          // Only another version is a change, as for the table's view.
          if (next.version !== held?.version) changedAt = Date.now()
          // A sheet left out is the one this page already has.
          const merged =
            next.sheet === undefined &&
            next.sheetVersion !== undefined &&
            next.sheetVersion === held?.sheetVersion
              ? { ...next, sheet: held.sheet }
              : next
          seen.current = merged
          setView(merged)
        }
        failures = 0
        refused = false
        setGone(false)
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
      // Seldom once it's answered so, but after a question that failed as soon as any page asks.
      const wait =
        refused && !failures
          ? POLL_MOST_DELAY
          : pollDelay(Date.now() - changedAt, failures)
      timer = setTimeout(tick, wait)
    }

    // Read at once, unless a read is on its way.
    const readNow = () => {
      if (timer) {
        clearTimeout(timer)
        void tick()
      }
    }

    const onVisibilityChange = () => {
      if (document.visibilityState !== 'visible') return
      changedAt = Date.now()
      readNow()
    }

    // The browser has found its network again: the waits start over.
    const onOnline = () => {
      failures = 0
      readNow()
    }

    // Without a view to show, it's fetched at once; with one, it's asked after in a while.
    timer = setTimeout(tick, seen.current ? POLL_BUSY_INTERVAL : 0)
    document.addEventListener('visibilitychange', onVisibilityChange)
    globalThis.addEventListener('online', onOnline)
    return () => {
      controller.abort()
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      globalThis.removeEventListener('online', onOnline)
    }
  }, [api, router])

  let state: PartyState = view ? 'ready' : 'loading'
  if (gone) state = 'gone'
  return { view, state, connection }
}
