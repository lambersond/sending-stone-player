import { useEffect, useLayoutEffect, useRef } from 'react'

/** As long as a second tap may still be the first one's own, in milliseconds. */
const AGAIN = 500
/** As far from the first as it lands, in pixels. */
const SPOT = 24

/**
 * Takes no second tap in one spot, for half a second after a row's line comes in or goes, or a
 * button in one is pressed, where what the first was put to has moved from under it, or gone: it
 * would meet something else, such as another row's spell, which the game would cast, or the line's
 * own ×. One on the same thing still is taken, as is any elsewhere.
 * @param id - The use whose line there is.
 */
export function useNoSecondTap(id?: string): void {
  const moved = useRef(0)
  useLayoutEffect(() => {
    moved.current = performance.now()
  }, [id])
  useEffect(() => {
    let first: { on: Element; top: number; x: number; y: number } | undefined
    const tapped = (event: MouseEvent) => {
      const { target, detail, clientX: x, clientY: y } = event
      // A key's press, or a script's, is at no spot.
      if (!detail || !(target instanceof Element)) return
      if (
        first &&
        performance.now() - moved.current < AGAIN &&
        Math.hypot(x - first.x, y - first.y) < SPOT &&
        Math.abs(first.on.getBoundingClientRect().top - first.top) >= 1 &&
        !first.on.contains(target)
      ) {
        event.preventDefault()
        event.stopPropagation()
        return
      }
      const on = target.closest('button') ?? target
      first = { on, top: on.getBoundingClientRect().top, x, y }
      // A line's own button goes as it's pressed, be it × or its roll, and what's beneath moves up.
      if (on.closest('[data-row-roll]')) moved.current = performance.now()
    }
    // Before anything on the page hears of it.
    globalThis.addEventListener('click', tapped, true)
    return () => globalThis.removeEventListener('click', tapped, true)
  }, [])
}
