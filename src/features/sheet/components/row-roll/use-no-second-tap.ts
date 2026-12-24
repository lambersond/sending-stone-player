import { useEffect, useLayoutEffect, useRef } from 'react'

/** As long as a second tap may still be the first one's own, in milliseconds. */
const AGAIN = 500
/** As far from the first as it lands, in pixels. */
const SPOT = 24
/** What the player scrolls by: a finger's press, which the browser takes for it, or the wheel. */
const SCROLLS = ['pointercancel', 'wheel'] as const

/**
 * How far down the window something ends: 0 once it has gone. Its top wouldn't say, as a side
 * panel's is 0 while it's open too.
 */
const footOf = (on: Element) => on.getBoundingClientRect().bottom

/**
 * Takes no second tap in one spot, for half a second after a row's line comes in or goes, a button
 * in one is pressed, a menu is chosen from, or a dialog is answered or closed, where what the first
 * was put to has moved from under it, or gone: it would meet something else, such as another row's
 * spell, which the game would cast, the line's own ×, or the levels a cast has just asked for. One
 * on the same thing still is taken, as is any elsewhere, and any on what the player has scrolled
 * there since: a later roll's line comes in only as its dice land, seconds after its press.
 * @param id - The use, or the spell's later roll (ROADMAP item 192), whose line came in last.
 */
export function useNoSecondTap(id?: string): void {
  const moved = useRef(0)
  useLayoutEffect(() => {
    moved.current = performance.now()
  }, [id])
  useEffect(() => {
    let first:
      | { on: Element; within: Element; foot: number; x: number; y: number }
      | undefined
    const tapped = (event: MouseEvent) => {
      const { target, detail, clientX: x, clientY: y } = event
      // As it was pressed: it may be heard late, while the first's dice are drawn.
      const at = Math.min(event.timeStamp, performance.now())
      // A key's press, or a script's, is at no spot.
      if (!detail || !(target instanceof Element)) return
      if (
        first &&
        at - moved.current < AGAIN &&
        Math.hypot(x - first.x, y - first.y) < SPOT &&
        Math.abs(footOf(first.on) - first.foot) >= 1 &&
        !first.within.contains(target)
      ) {
        event.preventDefault()
        event.stopPropagation()
        return
      }
      const on = target.closest('button') ?? target
      // A dialog's keys may move as they're pressed, or go, as the dice's do for the last die: the
      // next tap in it is meant for what's there by then; but not where a menu was chosen from.
      const within = on.closest('[role=menuitem], dialog') ?? on
      first = { on, within, foot: footOf(on), x, y }
      // A line's own button goes as it's pressed, be it × or its roll, and what's beneath moves up;
      // a menu goes as it's chosen from, and a dialog as it's answered, as by the dice typed in it.
      // That's now, however late this one is heard, as the next may have been meant for it too.
      if (on.closest('[data-row-roll], [role=menuitem], dialog')) {
        moved.current = performance.now()
      }
    }
    const scrolled = () => {
      first = undefined
    }
    // Before anything on the page hears of it.
    globalThis.addEventListener('click', tapped, true)
    for (const by of SCROLLS) {
      globalThis.addEventListener(by, scrolled, {
        capture: true,
        passive: true,
      })
    }
    return () => {
      globalThis.removeEventListener('click', tapped, true)
      for (const by of SCROLLS) {
        globalThis.removeEventListener(by, scrolled, true)
      }
    }
  }, [])
}
