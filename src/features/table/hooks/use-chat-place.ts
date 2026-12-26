import { useEffect, useEffectEvent, useRef } from 'react'

/** How often a player's place in their chat is saved, at most, while they read, in milliseconds. */
const PLACE_EVERY = 60_000

/**
 * Save how far a player has read their chat, for their other visits and devices: at once where it
 * hasn't been saved in the last minute, else once it hasn't, and whatever isn't saved yet as the
 * chat goes out of view, or the page does. Every new line in view moves the place, so saving each
 * would write as often as the table talks. The price is that a page that dies unsaid, or another
 * device meanwhile, counts up to a minute's lines as unread. A place that came with the view, as
 * read on another of their devices, is saved already, and never saved back.
 * @param place - How far they've read now.
 * @param saved - How far their character says they have, as the view has it: what this page saves
 *   comes there only with the next change at the table. None on a first visit.
 * @param chatInView - Whether the chat is in view now.
 * @param save - Saves it. None where it's not theirs to move.
 */
export function useChatPlace({
  place,
  saved,
  chatInView,
  save,
}: {
  place: string
  saved?: string
  chatInView: boolean
  save?: (readAt: string) => Promise<void>
}): void {
  // What this page last saved, and when.
  const last = useRef({ place: '', at: 0 })
  const saveNow = useEffectEvent(() => {
    if (!save || place <= last.current.place || place <= (saved ?? '')) return
    last.current = { place, at: Date.now() }
    // Failing to save only means those messages count as unread again on another visit.
    save(place).catch(() => {})
  })

  useEffect(() => {
    const wait = last.current.at + PLACE_EVERY - Date.now()
    if (!chatInView || wait <= 0) {
      saveNow()
      return
    }
    const timer = setTimeout(saveNow, wait)
    return () => clearTimeout(timer)
  }, [place, chatInView])

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') saveNow()
    }
    const onPageHide = () => saveNow()
    document.addEventListener('visibilitychange', onVisibilityChange)
    globalThis.addEventListener('pagehide', onPageHide)
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      globalThis.removeEventListener('pagehide', onPageHide)
      saveNow()
    }
  }, [])
}
