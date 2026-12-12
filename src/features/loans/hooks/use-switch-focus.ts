import { useCallback, useEffect, type MouseEvent, type RefObject } from 'react'
import { SWITCHED_FROM_KEY } from '@/features/loans/constants'

/** The page a strip's link was followed from, taken so that it's read once; none where none is. */
function takeSwitchedFrom(): string | undefined {
  try {
    const from = globalThis.sessionStorage.getItem(SWITCHED_FROM_KEY)
    globalThis.sessionStorage.removeItem(SWITCHED_FROM_KEY)
    return from ?? undefined
  } catch {
    return undefined
  }
}

/**
 * Focus after a switch (choice 5): a strip's link, as it's followed in this tab, notes the page's
 * character for the tab, and the next page's strip, as it mounts, takes the note and focuses its
 * link back to that character, once, so that Enter at once switches back. A click the browser
 * opens elsewhere, with Ctrl, Cmd, Shift or Alt held, or by another button, notes nothing, as
 * this tab stays where it is. Where the tab keeps nothing, as in some private windows, focus is
 * where the page leaves it, and nothing else.
 * @param row - The strip's list of links.
 * @param characterId - The page's own character.
 * @returns What a link calls as it's clicked.
 */
export function useSwitchFocus(
  row: RefObject<HTMLElement | null>,
  characterId: string,
): (event: MouseEvent) => void {
  useEffect(() => {
    const from = takeSwitchedFrom()
    if (from === undefined) return
    const links = [
      ...(row.current?.querySelectorAll<HTMLElement>('[data-character]') ?? []),
    ]
    links.find(link => link.dataset.character === from)?.focus()
  }, [row])
  return useCallback(
    (event: MouseEvent) => {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return
      }
      try {
        globalThis.sessionStorage.setItem(SWITCHED_FROM_KEY, characterId)
      } catch {
        // Nothing is noted where the tab keeps nothing: focus starts where the next page leaves it.
      }
    },
    [characterId],
  )
}
