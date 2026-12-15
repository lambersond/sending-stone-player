/** How far below the sheet's tabs, or the table's header, the toasts start, in pixels. */
export const TOAST_GAP = 8

/**
 * Where the toasts start, in pixels from the top of the screen: under the first of these on screen,
 * the game's prompts beneath the sheet's row of tabs, say, then the row, then the table's header,
 * so that what's in them stays to hand. None where none is, as before the page is laid out, for the
 * toasts to keep to the top of the screen.
 */
export function toastTop(
  under: readonly (Element | null | undefined)[],
): number | undefined {
  for (const element of under) {
    if (!element) continue
    const { top, bottom } = element.getBoundingClientRect()
    // Not laid out, as the sheet's tabs on a phone showing combat or the chat, which then end at
    // the top of the screen; or out of sight, above it or below it.
    if (bottom <= 0 || top >= globalThis.innerHeight) continue
    return Math.ceil(bottom) + TOAST_GAP
  }
  return undefined
}

/**
 * Where the toasts start, from module 0.36.0, while the turn's toast shows, which sits under the
 * table's header: below it, where that's lower than their own start (`toastTop`); else their own.
 */
export function belowTurn(
  own: number | undefined,
  turnFoot: number | undefined,
): number | undefined {
  return turnFoot === undefined ? own : Math.max(own ?? 0, turnFoot + TOAST_GAP)
}

/**
 * How far past a control its focus ring may reach, in pixels: Chromium's own ring, the app's
 * `ring-2`, and its `outline-2 outline-offset-2` at the most (ROADMAP item 109).
 */
export const FOCUS_RING = 4

/** An element's z-index, as the page computes it; none where it's `auto`. */
function zIndexOf(element: Element): number | undefined {
  const z = Number.parseInt(getComputedStyle(element).zIndex, 10)
  return Number.isNaN(z) ? undefined : z
}

/**
 * Whether an element is drawn over the toasts' region: inside one whose z-index is above the
 * region's own, read from it, as the cog's settings and the Rolls popover are.
 */
function overToasts(element: Element, region: Element): boolean {
  const own = zIndexOf(region) ?? 0
  for (let at: Element | null = element; at; at = at.parentElement) {
    const z = zIndexOf(at)
    if (z !== undefined && z > own) return true
  }
  return false
}

/**
 * Whether the page shows keyboard focus on an element, its ring; never where the browser can't
 * say.
 */
function showsRing(element: Element): boolean {
  try {
    return element.matches(':focus-visible')
  } catch {
    return false
  }
}

/**
 * What has keyboard focus that the toasts may lie over (ROADMAP item 109): the page's focused
 * element where it shows its ring, as after a key; or, where that's in a row's menu, which is drawn
 * under the toasts, the menu, so that they step below the whole of it at once, not an item at a
 * time. None where focus is on the page's body, in the toasts' own region, in an open dialog (each
 * of the app's opens in the top layer, over them), or in something drawn over them, as the cog's
 * settings are; nor where it was given by a click or a tap, which shows no ring.
 * @param region - The toasts' region, whose z-index they're drawn at.
 */
export function keyboardFocusUnder(
  region: Element | null,
): Element | undefined {
  const active = document.activeElement
  if (!region || !active || active === document.body || !active.isConnected) {
    return undefined
  }
  if (!showsRing(active) || region.contains(active)) return undefined
  if (active.closest('dialog[open]') || overToasts(active, region)) {
    return undefined
  }
  return active.closest('[role="menu"]') ?? active
}

/**
 * Where the toasts start, once a control with keyboard focus is kept clear of (ROADMAP item 109):
 * their own start, unless the control, its ring counted, overlaps them as they'd lie there; then 8
 * pixels below the control's own bottom, rounded up, its ring in the gap. Their own start again
 * where that leaves no room for the first toast above the window's foot, as on a phone turned
 * sideways, or where nothing is drawn. Always tested where they'd lie unmoved, so that a move below
 * a control never brings them back over it.
 * @param own - Their own start (`toastTop`, `belowTurn`); none at the top of the screen.
 * @param toasts - The toasts' log, as it would lie at their own start.
 * @param first - How tall the first toast drawn is, in pixels.
 * @param focus - What has keyboard focus that they may lie over (`keyboardFocusUnder`), its box.
 * @param height - How tall the window is, in pixels.
 */
export function clearOfFocus({
  own,
  toasts,
  first,
  focus,
  height,
}: {
  own: number | undefined
  toasts: DOMRectReadOnly
  first: number
  focus: DOMRectReadOnly | undefined
  height: number
}): number | undefined {
  if (!focus || toasts.height <= 0) return own
  const over =
    focus.left - FOCUS_RING < toasts.right &&
    focus.right + FOCUS_RING > toasts.left &&
    focus.top - FOCUS_RING < toasts.bottom &&
    focus.bottom + FOCUS_RING > toasts.top
  if (!over) return own
  const below = Math.ceil(focus.bottom) + TOAST_GAP
  return below + first > height ? own : below
}
