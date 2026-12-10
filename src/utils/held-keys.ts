import type { KeyboardEvent } from 'react'

/*
 * Whether a key comes with Alt, Ctrl or Meta held (item 152): then it's the browser's or the
 * system's, as Alt+Left is Back in Chrome on Windows and Linux, and the app's own keys leave it
 * alone: a radio group's and a row of tabs' arrows, the drag handle's and the dice dialog's
 * keys. Shift isn't counted, as neither of the last two ever counted it.
 */

/** Whether Alt, Ctrl or Meta (Cmd) is held with a key. */
export function modifierHeld(
  event: Pick<KeyboardEvent, 'altKey' | 'ctrlKey' | 'metaKey'>,
): boolean {
  return event.altKey || event.ctrlKey || event.metaKey
}
