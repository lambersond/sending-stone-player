import { useLayoutEffect, useRef, useState } from 'react'
import {
  clearOfFocus,
  floorOf,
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

/** What may move a control or show its ring or not, heard in the capture phase on the page. */
const MOVES = ['focusin', 'focusout', 'keydown', 'pointerdown', 'scroll']

/**
 * Where the toasts start, kept clear of a control with keyboard focus that they'd lie over
 * (`clearOfFocus`, ROADMAP item 109): `own`, or just below that control. The log is measured as it
 * lies now and moved by `own` less the start last drawn, so that it's always tested where it would
 * lie unmoved, and a move never undoes itself. Measured as the log is drawn and as `own` changes,
 * before the browser paints; and within a frame as focus moves or comes to show its ring or not (on
 * focus, a key or a pointer pressed), as the page scrolls or the window is resized, and as the log
 * changes size, as toasts come and go. While `on` is false it listens to nothing and gives `own`.
 * While `held`, it sets no new start, so that they stay where they're drawn, stepped or not, and
 * measures again at once as it's let go (ROADMAP item 147).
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
  useLayoutEffect(() => {
    drawn.current = given
    wanted.current = own
    holding.current = held
  })
  useLayoutEffect(() => {
    if (on && log && !held) {
      setTop(startOf(log, own, drawn.current, { bar, after }))
    }
  }, [log, own, on, held, bar, after])
  useLayoutEffect(() => {
    if (!on || !log) return
    let frame = 0
    const measure = () => {
      frame = 0
      if (holding.current) return
      setTop(startOf(log, wanted.current, drawn.current, { bar, after }))
    }
    const soon = () => {
      if (frame === 0) frame = requestAnimationFrame(measure)
    }
    // In the capture phase, so that none is missed where a control stops it going further.
    for (const type of MOVES) {
      document.addEventListener(type, soon, { capture: true, passive: true })
    }
    globalThis.addEventListener('resize', soon)
    const observer = new ResizeObserver(soon)
    observer.observe(log)
    return () => {
      cancelAnimationFrame(frame)
      for (const type of MOVES) {
        document.removeEventListener(type, soon, { capture: true })
      }
      globalThis.removeEventListener('resize', soon)
      observer.disconnect()
    }
  }, [log, on, bar, after])
  return given
}
