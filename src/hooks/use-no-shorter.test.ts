import { useLayoutEffect } from 'react'
import { renderHook } from '@testing-library/react'
import { useNoShorter } from './use-no-shorter'

/** An element this tall for what's in it, as it's drawn; and drawn again. */
const drawn = (first: number, holds: boolean) => {
  const element = document.createElement('div')
  /** How tall it is to a layout effect before its own, each time it's drawn. */
  const read: number[] = []
  let tall = first
  Object.defineProperty(element, 'offsetHeight', {
    get: () => Math.max(tall, Number.parseInt(element.style.minHeight) || 0),
  })
  const { rerender } = renderHook(
    (kept: boolean) => {
      useLayoutEffect(() => {
        read.push(element.offsetHeight)
      })
      useNoShorter({ current: element }, kept)
    },
    { initialProps: holds },
  )
  /** With something else in it, this tall by itself: how tall it is then. */
  const say = (to: number, kept: boolean) => {
    tall = to
    rerender(kept)
    return element.offsetHeight
  }
  return { say, read }
}

// ROADMAP item 192: nothing beneath a row's line, nor above it, moves under a second press.
describe('hooks/use-no-shorter', () => {
  it('keeps it as tall as it was while it holds, and no longer', () => {
    const { say } = drawn(78, false)
    expect([say(40, true), say(40, true), say(40, false)]).toEqual([78, 78, 40])
    // Nor does it come back to that as it holds again.
    expect(say(40, true)).toBe(40)
  })

  it('is so before anything else reads the page, for a browser never to scroll it back for less', () => {
    const { say, read } = drawn(78, false)
    say(40, true)
    say(40, false)
    expect(read).toEqual([78, 78, 40])
  })

  it('lets it grow, and keeps that', () => {
    const { say } = drawn(40, true)
    expect([say(58, true), say(40, true), say(76, true)]).toEqual([58, 58, 76])
  })
})
