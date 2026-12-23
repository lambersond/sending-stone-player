import type { ToastPlace } from '@/types/toasts'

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
 * How tall the turn's card is drawn with Undo, in pixels, as measured from the page's shots
 * (ROADMAP item 147): set here, not read from the page, as no card is drawn when where it starts is
 * first decided.
 */
export const TURN_CARD = 65

/**
 * How tall one roll result is drawn, a Perception check's, in pixels, as measured from the page's
 * shots: set here, as the first may not be drawn yet either.
 */
export const ONE_RESULT = 85

/** The room the turn's card, the gap and one roll result take below where the card starts. */
export const TOAST_ROOM = TURN_CARD + TOAST_GAP + ONE_RESULT

/**
 * A window wider than tall and less tall than this, in pixels, is a phone turned sideways, where
 * the toasts keep their place at the top (the owner, 2026-12-15).
 */
const SIDEWAYS_HEIGHT = 500

/**
 * How far down the toasts may reach, in pixels from the top of the screen: the top of the table's
 * bar where it lies along the screen's foot, laid out, wider than tall and its top within the
 * window, as on a phone; else the window's foot, as beside the rail from 768 pixels and with no
 * bar from 1024.
 * @param bar - The table's tabs: a bar at a phone's foot, a rail beside a tablet, or none.
 */
export function floorOf(bar: Element | null | undefined): number {
  const foot = globalThis.innerHeight
  if (!bar) return foot
  const { top, width, height } = bar.getBoundingClientRect()
  return height > 0 && width > height && top > 0 && top < foot ? top : foot
}

/**
 * Where the toasts start below the first of these laid out and on screen (`toastTop`), where it
 * leaves room above `floor` for the turn's card, the gap and one roll result (`TOAST_ROOM`); none
 * where it doesn't. It never tries the next, so that a banner of prompts too tall for the room
 * never sends the toasts up over its buttons, below the row of tabs above it.
 */
export function toastTopWithRoom(
  under: readonly (Element | null | undefined)[],
  floor: number,
): number | undefined {
  const top = toastTop(under)
  return top !== undefined && top + TOAST_ROOM <= floor ? top : undefined
}

/** Whether the window is a phone turned sideways: wider than tall, and under 500 pixels high. */
function turnedSideways(): boolean {
  const { innerWidth, innerHeight } = globalThis
  return innerWidth > innerHeight && innerHeight < SIDEWAYS_HEIGHT
}

/**
 * Below the first of these laid out and on screen, where that leaves room above the floor
 * (`toastTopWithRoom`, `floorOf`); none where it doesn't, or on a phone turned sideways, where the
 * toasts keep their place at the top (the owner, 2026-12-15).
 */
function startWithRoom(
  under: readonly (Element | null | undefined)[],
  bar: Element | null | undefined,
): number | undefined {
  return turnedSideways() ? undefined : toastTopWithRoom(under, floorOf(bar))
}

/**
 * Where the turn's card starts (ROADMAP item 147): below the game's prompts under the sheet's row
 * of tabs while it asks any, else below the row, else below the turn panel's strip on a phone's or
 * a tablet's Combat tab, the first of them laid out and on screen, where that leaves room for the
 * card and one roll result above the floor; else, and on a phone turned sideways, below the table's
 * header or the Also playing strip, as before.
 */
export function cardStart({
  prompts,
  tabs,
  panel,
  header,
  bar,
}: ToastPlace): number | undefined {
  return startWithRoom([prompts, tabs, panel], bar) ?? toastTop([header])
}

/**
 * Where the roll results start of themselves (ROADMAP item 147): below the game's prompts under
 * the sheet's row of tabs while it asks any, else below the row, as before, with no room asked;
 * else below the turn panel's strip on a phone's or a tablet's Combat tab, where that leaves room
 * for the turn's card and one result above the floor, whether a card shows or not, but on a phone
 * turned sideways; else below the table's header or the Also playing strip.
 */
export function resultsStart({
  prompts,
  tabs,
  panel,
  header,
  bar,
}: ToastPlace): number | undefined {
  return (
    toastTop([prompts, tabs]) ??
    startWithRoom([panel], bar) ??
    toastTop([header])
  )
}

/**
 * Where the toasts start, from module 0.36.0, while the turn's card shows, which sits where
 * `cardStart` puts it: below it, where that's lower than their own start; else their own.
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
 * region's own, read from it, as the cog's settings, the Rolls popover and the sheet's menus,
 * popovers and tips are (item 148).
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
 * Whether something on the page is inside either toast area (`data-toast-area`): the roll results'
 * region or the turn's card's, where focus steps neither toast below it, and a press or focus holds
 * both where they're drawn (ROADMAP items 178 and 180).
 */
export function inToastArea(node: EventTarget | null): boolean {
  return node instanceof Element && node.closest('[data-toast-area]') !== null
}

/**
 * What has keyboard focus that the toasts may lie over (ROADMAP item 109): the page's focused
 * element where it shows its ring, as after a key. None where focus is on the page's body, in the
 * toasts' own region or either toast area (`inToastArea`), in an open dialog (each of the app's
 * opens in the top layer, over them), or in something drawn over them, as the cog's settings and
 * the menus are; nor where it was given by a click or a tap, which shows no ring.
 * @param region - The toasts' region, whose z-index they're drawn at.
 */
export function keyboardFocusUnder(
  region: Element | null,
): Element | undefined {
  const active = document.activeElement
  if (!region || !active || active === document.body || !active.isConnected) {
    return undefined
  }
  const inToasts = region.contains(active) || inToastArea(active)
  if (!showsRing(active) || inToasts) return undefined
  if (active.closest('dialog[open]') || overToasts(active, region)) {
    return undefined
  }
  return active
}

/**
 * Where the toasts start, once a control with keyboard focus is kept clear of (ROADMAP item 109):
 * their own start, unless the control, its ring counted, overlaps them as they'd lie there; then 8
 * pixels below the control's own bottom, rounded up, its ring in the gap. Their own start again
 * where that leaves no room for the first toast, and what must fit below it, above the floor, as on
 * a phone turned sideways, or where nothing is drawn. Always tested where they'd lie unmoved, so
 * that a move below a control never brings them back over it.
 * @param own - Their own start (`toastTop`, `belowTurn`, `cardStart`); none at the top of the
 *   screen.
 * @param toasts - The toasts' log, or the turn's card, as it would lie at their own start.
 * @param first - How tall the first toast drawn is, in pixels.
 * @param focus - What has keyboard focus that they may lie over (`keyboardFocusUnder`), its box.
 * @param floor - What they stop above (`floorOf`): the table's bar at a phone's foot, else the
 *   window's foot, in pixels from the top (ROADMAP item 147).
 * @param after - The room needed below the first toast, in pixels: for the turn's card, the gap and
 *   one roll result (ROADMAP item 147); none for the results.
 */
export function clearOfFocus({
  own,
  toasts,
  first,
  focus,
  floor,
  after = 0,
}: {
  own: number | undefined
  toasts: DOMRectReadOnly
  first: number
  focus: DOMRectReadOnly | undefined
  floor: number
  after?: number
}): number | undefined {
  if (!focus || toasts.height <= 0) return own
  const over =
    focus.left - FOCUS_RING < toasts.right &&
    focus.right + FOCUS_RING > toasts.left &&
    focus.top - FOCUS_RING < toasts.bottom &&
    focus.bottom + FOCUS_RING > toasts.top
  if (!over) return own
  const below = Math.ceil(focus.bottom) + TOAST_GAP
  return below + first + after > floor ? own : below
}
