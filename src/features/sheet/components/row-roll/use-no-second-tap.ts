import { useEffect, useLayoutEffect, useRef } from 'react'

/** As long as a second tap may still be the first one's own, in milliseconds. */
const AGAIN = 500
/** As far from the first as it lands, in pixels. */
const SPOT = 24
/** What the player scrolls by: a finger's press, which the browser takes for it, or the wheel. */
const SCROLLS = ['pointercancel', 'wheel'] as const

/**
 * What a tap is put to: its button; in a dialog, all of that, as its keys may move as they're
 * pressed, or go, as the dice's do for the last die; but a menu's choice alone, or the picker's
 * list of creatures, as that goes once it's chosen from.
 */
const tappedOn = (target: Element) =>
  target.closest('[role=menuitem], [data-creature-list], dialog') ??
  target.closest('button') ??
  target

/**
 * How far down the window something ends: 0 once it has gone, or where nothing is laid out. Its top
 * wouldn't say, as a side panel's is 0 while it's open too.
 */
const footOf = (on: Element) => on.getBoundingClientRect().bottom

/**
 * Takes no second tap in one spot, for half a second, where it would meet something else:
 * - After a row's line comes in or goes, a button in one is pressed, a menu or the picker's list of
 *   creatures is chosen from, or a dialog is answered or closed, where what the first was put to
 *   has moved from under it, or gone: another row's spell, which the game would cast, the picker's
 *   own Cast, or the line's own ×.
 * - After the first itself, where that has opened a dialog, which it would answer: with whoever is
 *   under the finger, say, at whom the game would then make the use.
 *
 * One on the same thing still is taken, as is any elsewhere, and any on what the player has
 * scrolled there since: a later roll's line comes in only as its dice land, seconds after its
 * press.
 * @param id - The use, or the spell's later roll (ROADMAP item 192), whose line came in last.
 */
export function useNoSecondTap(id?: string): void {
  const moved = useRef(0)
  useLayoutEffect(() => {
    moved.current = performance.now()
  }, [id])
  useEffect(() => {
    let first:
      | { on: Element; foot: number; x: number; y: number; at: number }
      | undefined
    const tapped = (event: MouseEvent) => {
      const { target, detail, clientX: x, clientY: y } = event
      // As it was pressed: it may be heard late, while the first's dice are drawn.
      const at = Math.min(event.timeStamp, performance.now())
      // A key's press, or a script's, is at no spot.
      if (!detail || !(target instanceof Element)) return
      const on = tappedOn(target)
      if (
        first &&
        on !== first.on &&
        Math.hypot(x - first.x, y - first.y) < SPOT &&
        // On a dialog the first has opened; or where what that was put to has moved, or gone.
        (on.matches('dialog') && first.foot > 0
          ? at - first.at < AGAIN
          : at - moved.current < AGAIN &&
            Math.abs(footOf(first.on) - first.foot) >= 1)
      ) {
        event.preventDefault()
        event.stopPropagation()
        return
      }
      // Now, however late it's heard, as the next may have been meant for it too.
      first = { on, foot: footOf(on), x, y, at: performance.now() }
      // A line's own button goes as it's pressed, be it × or its roll, and what's beneath moves up;
      // a menu goes as it's chosen from, and a dialog as it's answered, as by the dice typed in it.
      if (on.closest('[data-row-roll], [role=menuitem], dialog')) {
        moved.current = first.at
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
