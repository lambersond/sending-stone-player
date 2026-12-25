import {
  useInsertionEffect,
  useLayoutEffect,
  useRef,
  type RefObject,
} from 'react'

/**
 * Keeps an element no shorter than it last was, so that nothing around it moves under a second
 * press as what it says changes (ROADMAP item 192): a row's line, as what it owed goes from it, and
 * the latest roll's place in the banner, while dice are in the air there.
 * @param ref - The element, as drawn by the component that asks.
 * @param holds - Whether it's kept so now; it's as tall as what's in it otherwise.
 */
export function useNoShorter(
  ref: RefObject<HTMLElement | null>,
  holds: boolean,
): void {
  const tall = useRef(0)
  // Each time it's drawn, as it may say something else; and before any layout effect reads the
  // page, as the favorites' does. With the banner shorter for only that long, a page at its very
  // end would be scrolled back by as much, and stay so where the browser doesn't hold it by itself.
  useInsertionEffect(() => {
    if (!ref.current) return
    ref.current.style.minHeight = holds ? `${tall.current}px` : ''
  })
  useLayoutEffect(() => {
    tall.current = ref.current?.offsetHeight ?? 0
  })
}
