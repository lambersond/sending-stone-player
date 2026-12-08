import { rowControlOf } from '@/utils/focus-beside'

/** The text with its first letter in capitals. */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/**
 * Gives a favorite's row focus where focus was lost, as it is with the row it was on, drawn anew
 * in the other of two lists (ROADMAP item 74) or put back (item 110); never where focus is
 * somewhere else. What takes it is the row's own control (`rowControlOf`), as its own menu opens
 * from it: what opens it, the row itself where it takes focus for its menu, as spell slots' does,
 * or its first button, an action's name or a check's roll; never a row listed inside it once it's
 * open.
 * @param row - The favorite's row, by its place among the card's rows.
 */
export function focusRowIfLost(row: Element | undefined): void {
  const active = document.activeElement
  if (active && active !== document.body && active.isConnected) return
  rowControlOf(row)?.focus()
}
