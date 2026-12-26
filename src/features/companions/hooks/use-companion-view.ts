'use client'

import { useEffect, useRef, useState } from 'react'
import { POLL_INTERVAL, POLL_MOST_DELAY } from '@/constants/polling'
import { useReadAgain } from '@/hooks/use-read-again'
import { questionSignal, retryDelay } from '@/utils/polling'
import { rollsKey } from '@/utils/requests/availability'
import { seenQuery } from '@/utils/seen-query'
import type { CompanionView, Connection } from '@/types/table'

/** What a pane has of a companion's view, which the server compares to say nothing is new. */
function queryOf(view: CompanionView | undefined): URLSearchParams {
  if (!view) return new URLSearchParams()
  return seenQuery({
    version: view.version,
    live: view.live,
    rolls: rollsKey(view.rollsToTable, view.rollFeatures),
    // For the Gamemaster's seat: where their rolls go.
    gm: view.gm?.rolls,
    // For the player's: where the Gamemaster's rolls as it stand.
    gmrolls: view.gmRollsKey,
    // Whether the player types in their own dice, which another of their devices may change.
    typed: view.manualDice?.on,
    // From module 0.44.0: whether the player may set its hit points.
    hitpoints: view.hitPoints,
    sheet: view.sheetVersion,
  })
}

/**
 * Keep a companion's view current for its pane (module 0.36.0), as a character's table view is
 * kept: asked for once as the pane mounts, at once whenever the pane is shown again, then every few
 * seconds while it's shown, and never while it's hidden, nor while the page is in the background.
 * Its table asks more often while busy, and as it hears of a change, the pane is read at once,
 * unless a read is on its way: so it shows the change soon after its table does, a few seconds at
 * most, though it asks less often by itself.
 * While the server can't be reached it says it's reconnecting, and backs off as the table's poll
 * does, until the browser finds its network again, when it's read at once unless a question is on
 * its way; or until its table is answered again (ROADMAP item 211), when a question of its own that
 * still hangs is given up for a new one. Either way its waits start over. A sheet left out is the
 * one the pane has already. Once its API answers 404, the companion is no longer the seat's
 * character's, or the seat's own: it's gone, and asked for no more, its last view kept with nothing
 * to roll and not connected. A 404 or a 401 is the server's answer, so neither leaves it
 * reconnecting. While it's shown, as a roll the game answered ends (ROADMAP item 39), `readAgain`
 * reads it at once, or as soon as a read on its way has come, and once more a moment later, as the
 * character's table is read.
 * @param api - The companion's API base: the seat's own API and `/companions/<key>`.
 * @param active - Whether its pane is the one shown.
 * @param version - The campaign's version, as its table's view has it, which the pane's own view
 *   goes by too.
 * @param tableConnection - Whether its table's own poll reaches the server; left out, as if it did.
 */
export function useCompanionView(
  api: string,
  {
    active,
    version,
    tableConnection = 'live',
  }: { active: boolean; version: number; tableConnection?: Connection },
): {
  view?: CompanionView
  gone: boolean
  connection: Connection
  readAgain: () => void
} {
  const [view, setView] = useState<CompanionView>()
  const [gone, setGone] = useState(false)
  const [connection, setConnection] = useState<Connection>('live')
  // As the latest answer has them, for what's asked next.
  const held = useRef<CompanionView | undefined>(undefined)
  const stopped = useRef(false)
  // Whether the server has answered yet: asked as it mounts, shown or not, until it has.
  const answered = useRef(false)
  const { readAgain, pace } = useReadAgain()
  // Reads it at once while the poll waits for its next read; nothing while no poll runs.
  const readAtOnce = useRef(() => {})
  // How many times its table has been answered again after it couldn't be: each starts the poll
  // below over, which gives up a question on its way and asks at once.
  const [tableBack, setTableBack] = useState(0)
  const [tableWas, setTableWas] = useState(tableConnection)
  // The last of those that the pane was answered after, or that came while it was hidden.
  const answeredAfter = useRef(0)
  if (tableConnection !== tableWas) {
    setTableWas(tableConnection)
    if (tableConnection === 'live') setTableBack(tableBack + 1)
  }

  useEffect(() => {
    // After the first answer, asked only while shown.
    if (stopped.current || (!active && answered.current)) {
      answeredAfter.current = tableBack
      return
    }
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined
    let failures = 0
    // How many times its table has been answered again since the pane was: what's asked first now
    // may take as long as after as many failures. Where every answer is slow, the table is given up
    // on and answered over and over, which starts this over each time: in a first question's usual
    // time, or in a second's, the pane's would never come.
    let patience = tableBack - answeredAfter.current

    const poll = async () => {
      const question = questionSignal(controller.signal, patience || failures)
      patience = 0
      try {
        const query = queryOf(held.current).toString()
        const response = await fetch(
          query ? `${api}/table?${query}` : `${api}/table`,
          { cache: 'no-store', signal: question.signal },
        )
        answered.current = true
        if (response.status === 404) {
          stopped.current = true
          setConnection('live')
          setGone(true)
          setView(
            last =>
              last && { ...last, rollsToTable: undefined, connected: false },
          )
          return
        }
        // Signed out: the character's own page says why.
        if (response.status === 401) {
          stopped.current = true
          setConnection('live')
          return
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        if (response.status === 200) {
          const next = (await response.json()) as CompanionView
          const kept =
            next.sheet === undefined && next.sheetVersion !== undefined
              ? { ...next, sheet: held.current?.sheet }
              : next
          held.current = kept
          setView(kept)
        }
        failures = 0
        answeredAfter.current = tableBack
        setConnection('live')
      } catch {
        // The pane went; or unreachable for now: asked again, later each time.
        if (controller.signal.aborted) return
        failures += 1
        setConnection('reconnecting')
      } finally {
        question.over()
      }
    }

    const tick = async () => {
      timer = undefined
      if (document.visibilityState !== 'hidden') await poll()
      if (!active || stopped.current || controller.signal.aborted) return
      const wait = paced(retryDelay(POLL_INTERVAL, failures, POLL_MOST_DELAY))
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
    readAtOnce.current = readNow

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') readNow()
    }

    // The browser has found its network again: the waits start over.
    const onOnline = () => {
      failures = 0
      readNow()
    }

    void tick()
    document.addEventListener('visibilitychange', onVisibilityChange)
    globalThis.addEventListener('online', onOnline)
    return () => {
      controller.abort()
      clearTimeout(timer)
      readAtOnce.current = () => {}
      document.removeEventListener('visibilitychange', onVisibilityChange)
      globalThis.removeEventListener('online', onOnline)
    }
  }, [api, active, pace, tableBack])

  // The table has heard of a change the pane hasn't. As the pane mounts or is shown, or its table
  // is answered again, the poll above is reading it already.
  useEffect(() => {
    if (active && version > (held.current?.version ?? 0)) readAtOnce.current()
  }, [active, version])

  return { view, gone, connection, readAgain }
}
