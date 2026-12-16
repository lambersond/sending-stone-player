import { useLayoutEffect, useState } from 'react'
import type { ToastPlace } from '@/types/toasts'

/**
 * Where the toasts start, in pixels from the top of the screen, by `start` (`cardStart` for the
 * turn's card, `resultsStart` for the roll results): below the game's prompts beneath the sheet's
 * row of tabs, while it asks any, else below the row, where it's shown, else below the turn panel's
 * strip with room, else below the table's header; none where none is. It's measured before the
 * browser first paints, and again as the layout changes: as the window is resized or turned, the
 * prompts come, go or change, or the row, the pane it's in or the header change size, as the pane
 * does when a note above it, such as the Gamemaster's, comes or wraps, and the row when a phone
 * shows another pane; or as what's above the row in that pane, such as the Wild Shape ribbon
 * (module 0.40.0), comes, goes or changes size, which moves the row though neither it nor the pane
 * changes size. While a strip is given, also as it or any box around it changes size, as the Combat
 * pane's column does when an encounter's tabs come above it, and within a frame as anything on the
 * page scrolls, as its pane does, where it sticks at the top (ROADMAP item 147); and as the table's
 * bar changes, whose top is the floor. Not measured while toasts are off.
 * @param place - What they start below and stop above, each element as the page holds it.
 * @param start - Where they start, from those elements.
 */
export function useToastTop(
  on: boolean,
  { prompts, tabs, panel, header, bar }: ToastPlace,
  start: (place: ToastPlace) => number | undefined,
): number | undefined {
  const [top, setTop] = useState<number>()
  useLayoutEffect(() => {
    if (!on) return
    const measure = () => setTop(start({ prompts, tabs, panel, header, bar }))
    measure()
    const observer = new ResizeObserver(measure)
    const pane = tabs?.parentElement
    for (const element of [prompts, tabs, pane, header]) {
      if (element) observer.observe(element)
    }
    // The strip and each box around it up to the page's body, any of which moves it as it changes
    // size; and the bar, whose top is the floor.
    for (
      let around = panel;
      around && around !== document.body;
      around = around.parentElement
    ) {
      observer.observe(around)
    }
    if (bar) observer.observe(bar)
    // What's above the row in its pane, each watched as it comes, and no longer once it goes.
    const watchAbove = () => {
      for (
        let above = tabs?.previousElementSibling;
        above;
        above = above.previousElementSibling
      ) {
        observer.observe(above)
      }
    }
    watchAbove()
    const children = new MutationObserver(changes => {
      for (const { removedNodes } of changes) {
        for (const node of removedNodes) {
          if (node instanceof Element) observer.unobserve(node)
        }
      }
      watchAbove()
      measure()
    })
    if (pane) children.observe(pane, { childList: true })
    // The strip's pane scrolled, which moves it up to the pane's top, where it sticks: heard in the
    // capture phase, as a scroll doesn't bubble, and measured within a frame, once.
    let frame = 0
    const soon = () => {
      if (frame !== 0) return
      frame = requestAnimationFrame(() => {
        frame = 0
        measure()
      })
    }
    if (panel) {
      document.addEventListener('scroll', soon, {
        capture: true,
        passive: true,
      })
    }
    globalThis.addEventListener('resize', measure)
    globalThis.addEventListener('orientationchange', measure)
    return () => {
      cancelAnimationFrame(frame)
      if (panel) {
        document.removeEventListener('scroll', soon, { capture: true })
      }
      observer.disconnect()
      children.disconnect()
      globalThis.removeEventListener('resize', measure)
      globalThis.removeEventListener('orientationchange', measure)
    }
  }, [on, start, prompts, tabs, panel, header, bar])
  return top
}
