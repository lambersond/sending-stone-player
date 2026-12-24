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
 *   (item 192), as its button would move under a second press, but while its line has a roll to
 *   offer, such as Dragon's Breath's, whose kind of damage its player chooses there.
 * @param above - How many rolls its row keeps, between its name and the line.
 * @param later - Whether it's a later roll's, which has that to offer seconds after its press: its
 *   row isn't put back where it was then, nor its line shown to a player who has scrolled back up,
 *   the row's name wholly beneath where it was.
 */
export function useLineInView(
  ref: RefObject<HTMLElement | null>,
  nameRef: RefObject<HTMLElement | null>,
  id: string | undefined,
  above: number,
  later: boolean,
): void {
  const { pressed } = use(RowRollContext)
  const watch = useRef<() => void>(undefined)
  useLayoutEffect(() => {
    const line = ref.current
    const page = line?.closest('[data-scroller]')
    const row = pressed?.current
    if (!id || !line || !page || !row || row.name !== nameRef.current) return
    const { top } = row.name.getBoundingClientRect()
    if (later && top >= row.at.bottom) return
    // Not where the name was above the page's top, as of a row opened far down: what was pressed
    // there is under the line, and is the browser's to hold, where it does.
    if (!later && row.at.bottom > page.getBoundingClientRect().top) {
      page.scrollTop += top - row.at.top
    }
    // How far beneath its row's name its end was, and where the page's foot was, at its last news.
    let was: { end: number; foot: number } | undefined
    const show = () => {
      const { bottom, height } = line.getBoundingClientRect()
      // Hidden with the sheet, as while a phone shows Combat or Chat: as it was, once shown again.
      if (!height) return
      const { top } = row.name.getBoundingClientRect()
      const { bottom: foot } = page.getBoundingClientRect()
      // Its end was within a pixel of the foot where the page was scrolled for it.
      if (!was || top + was.end < was.foot + 1) {
        page.scrollTop += Math.max(0, bottom - foot)
      }
      was = { end: bottom - top, foot }
    }
    // Told of both as they're first watched too, each time once the browser has held the page as it
    // does by itself, and before it paints. The line is as wide as its words, so other words are
    // told of though it's no taller; and the page is as tall as its foot has it.
    const observer = new ResizeObserver(show)
    observer.observe(line)
    observer.observe(page)
    watch.current = () => {
      observer.unobserve(line)
      observer.observe(line)
    }
    return () => {
      observer.disconnect()
      watch.current = undefined
    }
  }, [ref, nameRef, pressed, id, later])
  // Moved by them it's no other size, so it's watched anew, to be told of.
  useLayoutEffect(() => watch.current?.(), [above])
}
