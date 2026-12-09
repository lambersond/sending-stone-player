import { modifierHeld } from './held-keys'
import type { KeyboardEvent } from 'react'

/*
 * The arrow keys of a roving radiogroup of cards, shared by Wild Shape's forms and Beasts and, from
 * module 0.58.0, a summoning's creatures, and from item 123 by the use picker's rows of chips and
 * its long lists of ways and creatures: each arrow checks the next card offered, wrapping, and
 * focuses it; and the one Tab stop such a group has. From item 141 among the app's utilities,
 * beside `tab-keys.ts`, out of the sheet's, for the theme's Light, Dark and System too: a shared
 * component imports no feature. The cog's Roll results take them as well. A key with Alt, Ctrl or
 * Meta held is left to the browser (item 152).
 */

/** Which way each arrow key moves through a roving radiogroup. */
const STEPS: Record<string, 1 | -1> = {
  ArrowDown: 1,
  ArrowRight: 1,
  ArrowUp: -1,
  ArrowLeft: -1,
}

/** The card a roving radiogroup's arrow lands on: the next offered, wrapping, either way. */
function nextOffered(
  ids: string[],
  from: string | undefined,
  key: string,
): string | undefined {
  const step = STEPS[key]
  if (ids.length === 0 || step === undefined) return undefined
  const at = from === undefined ? -1 : ids.indexOf(from)
  if (at === -1) return step > 0 ? ids[0] : ids.at(-1)
  return ids[(at + step + ids.length) % ids.length]
}

/**
 * The one Tab stop of a roving radiogroup: the one chosen, where it's among those offered; else the
 * first offered; none where none is.
 */
export function stopOf(ids: string[], chosen?: string): string | undefined {
  return chosen !== undefined && ids.includes(chosen) ? chosen : ids[0]
}

/** Arrow keys on a roving radiogroup: the next offered card checked, and focused. */
export function arrows(
  event: KeyboardEvent<HTMLElement>,
  ids: string[],
  from: string | undefined,
  choose: (id: string) => void,
  attribute: string,
) {
  if (modifierHeld(event)) return
  const next = nextOffered(ids, from, event.key)
  if (next === undefined) return
  event.preventDefault()
  choose(next)
  event.currentTarget
    .querySelector<HTMLElement>(
      `[${CSS.escape(attribute)}="${CSS.escape(next)}"]`,
    )
    ?.focus()
}
