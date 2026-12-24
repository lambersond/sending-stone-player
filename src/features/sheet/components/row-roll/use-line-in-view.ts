import { use, useLayoutEffect, useRef, type RefObject } from 'react'
import { RowRollContext } from './context'

/**
 * Holds a row where it was pressed as its line comes in, and brings that wholly into view. What
 * comes in or goes above the row then moves it, as a favorite's own line does in the same page, or
 * the line of the use before: so the page is scrolled to put it back, and on by as much of its line
 * as is cut off at the foot, as by a phone's bottom bar. And again with each piece of news after,
 * which may have the line grow, as with a button for what's still owed, or raise the foot, as the
 * banner of rolls grows with it; and as the rolls its spell keeps come in above it, and push it
 * down (ROADMAP item 192); but only where the line's end was in view until then, so that nobody who
 * has scrolled on is taken back to it. Only in the row the use was pressed in, as it's drawn then:
 * not in a favorite's other place, nor as a tab is come back to.
 * @param ref - The line, as drawn.
 * @param nameRef - The row's name, the button that opens it.
 * @param id - The use's own id: the row used again has a new one. None for a spell's later roll
 *   (item 192), whose line is never brought into view: its button would move under a second press.
 * @param above - How many rolls its row keeps, between its name and the line.
 */
export function useLineInView(
  ref: RefObject<HTMLElement | null>,
  nameRef: RefObject<HTMLElement | null>,
  id: string | undefined,
  above: number,
): void {
  const { pressed } = use(RowRollContext)
  const news = useRef<() => void>(undefined)
  useLayoutEffect(() => {
    const line = ref.current
    const page = line?.closest('[data-scroller]')
    const row = pressed?.current
    if (!id || !line || !page || !row || row.name !== nameRef.current) return
    // The first line in the page: this one, or a favorite's own above it, which has the same news.
    const first = page.querySelector('[data-row-roll]')
    // At its last news, how far beneath its name it was, how tall it was, and the favorite's above
    // it, and where the page's foot was.
    let was:
      | { under: number; tall: number; favorite: number; foot: number }
      | undefined
    const show = () => {
      const { top, bottom, height: tall } = line.getBoundingClientRect()
      // Hidden with the sheet, as while a phone shows Combat or Chat: as it was, once shown again.
      if (!tall) return
      const { top: head, bottom: foot } = page.getBoundingClientRect()
      const from = row.name.getBoundingClientRect().top
      const favorite =
        first && first !== line ? first.getBoundingClientRect().height : 0
      let by = 0
      if (!was) {
        // A name above the page's top is of a row opened far down: what was pressed there is under
        // the line, and is the browser's to hold, where it does.
        const moved = row.at.bottom > head ? from - row.at.top : 0
        by = Math.max(moved, bottom - foot)
      } else if (
        // Where its end was, but for what grew above its row. That's within a pixel of the foot
        // where the page was scrolled for it.
        from + was.under + was.tall - Math.max(0, favorite - was.favorite) <
        was.foot + 1
      ) {
        by = Math.max(0, bottom - foot)
      }
      if (by) page.scrollTop += by
      was = { under: top - from, tall, favorite, foot }
    }
    news.current = show
    // Told of both as they're first watched too, each time before the browser paints them. The line
    // is as wide as its words, so other words are told of though it's no taller; and the page is as
    // tall as its foot has it.
    const observer = new ResizeObserver(show)
    observer.observe(line)
    observer.observe(page)
    return () => {
      observer.disconnect()
      news.current = undefined
    }
  }, [ref, nameRef, pressed, id])
  // Moved by them it's no other size, which an observer isn't told.
  useLayoutEffect(() => news.current?.(), [above])
}
