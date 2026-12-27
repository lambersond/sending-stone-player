import { useEffect } from 'react'

/** What Enter presses: a button, what opens a row, or a switch, which it turns here too. */
const PRESSED = 'button, summary, [role=switch]'

/** What another press would turn back: a switch, a box to tick, or what opens and closes. */
const TURNED = 'summary, [role=switch], [role=checkbox], [aria-expanded]'

/** Whether something is on the sheet itself, not in a dialog opened over it. */
const isOnSheet = (on: Element) =>
  on.closest('dialog, [data-sheet]')?.matches('[data-sheet]') === true

/**
 * Takes Enter held down, which repeats for as long as it's held, as one press (ROADMAP item 201):
 * on the sheet itself, where each would roll a row's number again, or cast it; on what another
 * would turn back; and once focus has gone from what it was first pressed on, as to a dialog that
 * has opened, which the next would answer or close, or back to the row from one that was answered.
 * Any other button in a dialog, or in a menu beside the sheet, is left to itself: a number's plus
 * or minus takes each, and a menu's choices none (`ChoiceMenu`). A text box takes each, wherever it
 * is.
 */
export function useNoRepeat(): void {
  useEffect(() => {
    let first: Element | null
    const pressed = (event: KeyboardEvent) => {
      const { key, repeat, target } = event
      if (key !== 'Enter' || !(target instanceof Element)) return
      const on = target.closest(PRESSED)
      if (!repeat) first = on
      else if (on && (on !== first || on.matches(TURNED) || isOnSheet(on))) {
        event.preventDefault()
        event.stopPropagation()
      }
    }
    // Before anything on the page hears of it.
    globalThis.addEventListener('keydown', pressed, true)
    return () => globalThis.removeEventListener('keydown', pressed, true)
  }, [])
}
