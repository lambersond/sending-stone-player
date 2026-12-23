import { useLayoutEffect, type RefObject } from 'react'
import { isFocusLost } from '@/utils/focus-beside'

/**
 * Hands focus to the row's name as an element of its line goes from the page with focus in it, once
 * the page has settled and only where focus was lost with it. What's chosen in the menu opened from
 * it has focus back in it first (`useDamageMenu`).
 * @param ref - The element, as drawn.
 * @param nameRef - The row's name, the button that opens it.
 */
export function useFocusToName(
  ref: RefObject<HTMLElement | null>,
  nameRef: RefObject<HTMLElement | null>,
): void {
  useLayoutEffect(() => {
    const own = ref.current
    const name = nameRef.current
    // Its cleanup runs while the element still stands, as it goes.
    return () => {
      if (!own?.contains(document.activeElement)) return
      queueMicrotask(() => {
        if (isFocusLost() && name?.isConnected) name.focus()
      })
    }
  }, [ref, nameRef])
}
