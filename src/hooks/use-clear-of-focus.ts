import { useLayoutEffect, useRef, useState } from 'react'
import {
  clearOfFocus,
  floorOf,
  inToastArea,
  keyboardFocusUnder,
  TOAST_GAP,
} from '@/utils/toast-place'

/** How tall the first toast drawn in the log is, in pixels: 0 where none is. */
function firstDrawn(log: HTMLElement): number {
  for (const toast of log.children) {
    const { height } = toast.getBoundingClientRect()
    // One said and not drawn is a pixel square (ROADMAP item 104).
    if (height > 1) return height
  }
  return 0
}

/**
 * Where the toasts start (`clearOfFocus`), the log measured as it lies now, at `drawn`, and moved
 * to where it would lie at `own`; either none counted as the region's own 8 pixels. Nothing more
 * measured while the log is 0 pixels tall, none drawn: `own`. Above the bar at a phone's foot, else
 * the window's (`floorOf`), with `after` to spare below the first toast.
 */
function startOf(
  log: HTMLElement,
  own: number | undefined,
  drawn: number | undefined,
  { bar, after }: { bar: Element | null | undefined; after: number },
): number | undefined {
  const box = log.getBoundingClientRect()
  if (box.height <= 0) return own
  const by = (own ?? TOAST_GAP) - (drawn ?? TOAST_GAP)
  return clearOfFocus({
    own,
    toasts: new DOMRect(box.x, box.y + by, box.width, box.height),
    first: firstDrawn(log),
    focus: keyboardFocusUnder(log.parentElement)?.getBoundingClientRect(),
    floor: floorOf(bar),
    after,
  })
}

/**
 * Where they start at `own` held by the pointer alone (ROADMAP item 179): there if it's lower than
 * `drawn`, where they lie, so that what came above them doesn't cover them; else where they lie, so
 * that they never come up from under it (`startOf`).
 */
function lowerStartOf(
  log: HTMLElement,
  own: number | undefined,
  drawn: number | undefined,
  options: { bar: Element | null | undefined; after: number },
): number | undefined {
  const start = startOf(log, own, drawn, options)
  return (start ?? TOAST_GAP) > (drawn ?? TOAST_GAP) ? start : drawn
}

/** What may move a control or show its ring or not, heard in the capture phase on the page. */
const MOVES = ['focusin', 'focusout', 'keydown', 'pointerdown', 'scroll']

/** What ends a press: its button let go, the press cancelled, or its pointer's capture lost. */
const RELEASES = ['pointerup', 'pointercancel', 'lostpointercapture'] as const

/** What changes the window's size or which way up it is: measured through every hold. */
const RESIZES = ['resize', 'orientationchange']

/** Heard in the capture phase, so that none is missed where a control stops it going further. */
const CAPTURE = { capture: true, passive: true }

/**
 * Where the toasts start, kept clear of a control with keyboard focus that they'd lie over
 * (`clearOfFocus`, ROADMAP item 109): `own`, or just below that control. The log is measured as it
 * lies now and moved by `own` less the start last drawn, so that it's always tested where it would
 * lie unmoved, and a move never undoes itself. Measured as the log is drawn and as `own` changes,
 * before the browser paints; and within a frame as focus moves or comes to show its ring or not (on
 * focus, a key or a pointer pressed), as the page scrolls or the window is resized or turned, and
 * as the log changes size, as toasts come and go. While `on` is false it listens to nothing and
 * gives `own`. While `held`, it sets no new start, so that they stay where they're drawn, stepped
 * or not, and measures again at once as it's let go (ROADMAP item 147); but held by the pointer
 * alone, with no press and focus not in the log, a change of `own` that starts them lower than
 * they're drawn is followed, within a frame of its end where it came during a press or with focus
 * in the log, and a higher one isn't (ROADMAP item 179). A press begun in either toast area
 * (`inToastArea`) holds them too, following no change of `own`, from that same task until it's let
 * go, cancelled or its capture lost, a context menu opens or the window loses focus, then they're
 * measured within a frame (ROADMAP items 178 and 180); and while focus is in either, the frame's
 * measure sets no new start, though a change of `own` is still followed, so that the roll results
 * follow the turn's card and the game's prompts. Each resize or turn of the window measures them
 * through every hold until the second frame after the last, by when the page has drawn their new
 * `own`; the log changing size never does.
 * @param log - The toasts' log, or the turn's card's wrapper, inside their region.
 * @param own - Where they start of themselves (`toastTop`, `belowTurn`, `cardStart`); none at the
 *   top.
 * @param on - Whether they're drawn.
 * @param options - `bar`, the table's bar, which at a phone's foot they stop above (`floorOf`);
 *   `after`, the room needed below the first toast, none by default; `held`, whether they stay
 *   where they are, as the turn's card while the pointer is on it or focus in it.
 */
export function useClearOfFocus(
  log: HTMLElement | null,
  own: number | undefined,
  on: boolean,
  {
    bar,
    after = 0,
    held = false,
  }: { bar?: Element | null; after?: number; held?: boolean } = {},
): number | undefined {
  const [top, setTop] = useState(own)
  // Measured once the log is drawn, before the browser paints it.
  const given = on && log ? top : own
  // The start drawn at the last commit, which the log lies at now, their own as it is, and whether
  // they're held where they are.
  const drawn = useRef(given)
  const wanted = useRef(own)
  const holding = useRef(held)
  // Their own as last measured by, or passed over under the pointer; the presses begun in either
  // toast area and not yet ended, by pointer; and whether the window was resized or turned within
  // the last two frames.
  const followed = useRef(own)
  const presses = useRef(new Set<number>())
  const resized = useRef(false)
  useLayoutEffect(() => {
    drawn.current = given
    wanted.current = own
    holding.current = held
  })
  useLayoutEffect(() => {
    if (!on || !log) return
    const pressed = presses.current.size > 0
    if (resized.current || (!held && !pressed)) {
      followed.current = own
      setTop(startOf(log, own, drawn.current, { bar, after }))
      return
    }
    // Held by the pointer alone, no press and focus not in them: a change of their own that starts
    // them lower is followed, and a higher one passed over for good. One that comes during a press
    // or with focus in them waits for the frame's measure as that ends.
    if (pressed || own === followed.current) return
    if (log.contains(document.activeElement)) return
    followed.current = own
    setTop(lowerStartOf(log, own, drawn.current, { bar, after }))
  }, [log, own, on, held, bar, after])
  useLayoutEffect(() => {
    if (!on || !log) return
    const pressed = presses.current
    let frame = 0
    let settle = 0
    const measure = () => {
      frame = 0
      const now = wanted.current
      const unfollowed = now !== followed.current
      if (!resized.current) {
        if (pressed.size > 0) return
        // Held by the pointer alone once a press or focus in them has ended: a change of their own
        // it kept them from is followed if it starts them lower, as the layout effect follows one.
        if (holding.current) {
          if (!unfollowed || log.contains(document.activeElement)) return
          followed.current = now
          setTop(lowerStartOf(log, now, drawn.current, { bar, after }))
          return
        }
        // Focus in a toast area holds them against this measure, but never against a change of
        // their own, which a press may have kept them from following.
        if (!unfollowed && inToastArea(document.activeElement)) return
      }
      followed.current = now
      setTop(startOf(log, now, drawn.current, { bar, after }))
    }
    const soon = () => {
      if (frame === 0) frame = requestAnimationFrame(measure)
    }
    const press = (event: PointerEvent) => {
      if (inToastArea(event.target)) pressed.add(event.pointerId)
    }
    const release = (event: PointerEvent) => {
      if (pressed.delete(event.pointerId) && pressed.size === 0) soon()
    }
    // A press whose release is never heard: dragged out of the window and let go there, or taken by
    // a context menu, as a right-click's or a Control-click's can be, where the menu opens on it.
    const away = () => {
      if (pressed.size === 0) return
      pressed.clear()
      soon()
    }
    // Marked afresh by each, so that a turn and the resize after it are both measured through: the
    // page draws the new `own` in a task after the frame the event came in.
    const resize = () => {
      resized.current = true
      cancelAnimationFrame(settle)
      settle = requestAnimationFrame(() => {
        settle = requestAnimationFrame(() => {
          settle = 0
          resized.current = false
        })
      })
      soon()
    }
    for (const type of MOVES) document.addEventListener(type, soon, CAPTURE)
    document.addEventListener('pointerdown', press, CAPTURE)
    for (const type of RELEASES) {
      document.addEventListener(type, release, CAPTURE)
    }
    for (const type of RESIZES) globalThis.addEventListener(type, resize)
    globalThis.addEventListener('blur', away)
    document.addEventListener('contextmenu', away, CAPTURE)
    // Heard as a toast comes, goes or changes size: never through a hold.
    const observer = new ResizeObserver(soon)
    observer.observe(log)
    return () => {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(settle)
      resized.current = false
      pressed.clear()
      for (const type of MOVES) {
        document.removeEventListener(type, soon, { capture: true })
      }
      document.removeEventListener('pointerdown', press, { capture: true })
      for (const type of RELEASES) {
        document.removeEventListener(type, release, { capture: true })
      }
      for (const type of RESIZES) globalThis.removeEventListener(type, resize)
      globalThis.removeEventListener('blur', away)
      document.removeEventListener('contextmenu', away, { capture: true })
      observer.disconnect()
    }
  }, [log, on, bar, after])
  return given
}
