import { useLayoutEffect, useRef, type RefObject } from 'react'

/** What's pressed, with a finger, a mouse or a key, and as its menu is opened. */
const PRESSES = ['click', 'contextmenu'] as const

/**
 * Holds the page under the row last pressed in it, as the favorites at its top grow or shorten, as
 * on a phone. A favorite says there too what came of its row's use, and has the rolls its spell
 * keeps (ROADMAP items 190 and 192), and each would push down the row pressed beneath as it comes
 * in, for a second press in the same spot to meet something else, such as the spell cast again. So
 * the page is scrolled to put it back, before the browser paints it. Some browsers do by
 * themselves, but not at the very top of a page, and some never do. A page that can't scroll so
 * far, such as one too short to, moves all the same.
 * @param ref - The favorites, as drawn.
 */
export function usePageHeld(ref: RefObject<HTMLElement | null>): void {
  const held = useRef<() => void>(undefined)
  useLayoutEffect(() => {
    const own = ref.current
    const page = own?.closest('[data-scroller]')
    if (!own || !page) return
    // The row last pressed, or what was in none; where it was in the page's view, how tall the
    // favorites were, and where the page's foot was, as last noted: the banner of rolls may raise
    // that in the same step as they grow.
    let row: Element | undefined
    let at = { top: 0, bottom: 0 }
    let tall = 0
    let foot = 0
    // None where it's gone since, or hidden, as with the sheet while a phone shows Combat or Chat.
    const place = () => {
      const box = row?.getBoundingClientRect()
      if (!box?.height) return
      const { top } = page.getBoundingClientRect()
      return { top: box.top - top, bottom: box.bottom - top }
    }
    const note = () => {
      at = place() ?? at
      tall = own.offsetHeight
      foot = page.clientHeight
    }
    const hold = () => {
      const now = place()
      if (!now) return
      // Not one that's been scrolled out of view.
      if (own.offsetHeight !== tall && at.bottom > 0 && at.top < foot) {
        page.scrollTop += now.top - at.top
      }
      note()
    }
    const press = ({ target }: Event) => {
      if (!(target instanceof Element)) return
      row = target.closest('li, tr') ?? target
      note()
    }
    const scrolled = () => {
      if (own.offsetHeight === tall) note()
    }
    held.current = hold
    // For what they're not drawn anew for, as the page is turned.
    const observer = new ResizeObserver(hold)
    observer.observe(own)
    page.addEventListener('scroll', scrolled, { passive: true })
    for (const type of PRESSES) page.addEventListener(type, press)
    return () => {
      held.current = undefined
      observer.disconnect()
      page.removeEventListener('scroll', scrolled)
      for (const type of PRESSES) page.removeEventListener(type, press)
    }
  }, [ref])
  // Each time they're drawn, before any row beneath has its line brought into view.
  useLayoutEffect(() => held.current?.())
}
