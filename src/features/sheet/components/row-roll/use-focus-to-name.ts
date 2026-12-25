import { useLayoutEffect, type RefObject } from 'react'
import { isFocusLost } from '@/utils/focus-beside'

/**
 * Hands focus to the row's name as an element of its line, or a roll it keeps (ROADMAP item 192),
 * goes from the page with focus in it, once the page has settled and only where focus was lost with
 * it. What's chosen in the menu opened from it has focus back in it first (`useDamageMenu`). The
 * page isn't scrolled for it: a kept roll goes as its spell ends, wherever the player is by then.
 * @param ref - The element, as drawn.
 * @param nameRef - The row's name, the button that opens it; none leaves focus as it is.
 */
export function useFocusToName(
  ref: RefObject<HTMLElement | null>,
  nameRef?: RefObject<HTMLElement | null>,
): void {
  useLayoutEffect(() => {
    const own = ref.current
    const name = nameRef?.current
    // Its cleanup runs while the element still stands, as it goes.
    return () => {
      if (!own?.contains(document.activeElement)) return
      queueMicrotask(() => {
        if (isFocusLost() && name?.isConnected) {
          name.focus({ preventScroll: true })
        }
      })
    }
  }, [ref, nameRef])
}
