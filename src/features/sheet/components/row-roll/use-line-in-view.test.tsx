import { renderHook } from '@testing-library/react'
import { RowRollContext } from './context'
import { useLineInView } from './use-line-in-view'
import type { ReactNode } from 'react'

// A row at the foot of a phone's page, 773 pixels down, where its bottom bar begins.

const box = (top: number, height: number) =>
  DOMRect.fromRect({ y: top, height })
/** What a line this tall takes of the page, with the space under it; nothing where it's none. */
const room = (tall: number) => (tall ? tall + 6 : 0)

describe('features/sheet/components/row-roll/use-line-in-view', () => {
  const Observer = globalThis.ResizeObserver
  /** Tells what watches this element's size, if anything does, that it changed. */
  let resized: (element: Element) => void

  beforeEach(() => {
    globalThis.ResizeObserver = jest.fn((callback: () => void) => {
      const watched = new Set<Element>()
      resized = element => {
        if (watched.has(element)) callback()
      }
      return {
        // Told of its size as it begins to watch, as a browser tells it.
        observe: (element: Element) => {
          watched.add(element)
          callback()
        },
        disconnect: jest.fn(),
      }
    }) as unknown as typeof ResizeObserver
  })
  afterEach(() => {
    globalThis.ResizeObserver = Observer
  })

  /**
   * A row pressed, its name this far down a page scrolled this far, and its line, 40 tall, a use's
   * or a spell's later roll's, come in; and with that a favorite's own line above it, this tall, or
   * the line of the use before gone from there, that was this tall.
   */
  const pressed = (
    top: number,
    { scrolled = 0, favorite = 0, gone = 0, later = false } = {},
  ) => {
    const page = document.createElement('div')
    page.dataset.scroller = ''
    let at = scrolled
    Object.defineProperty(page, 'scrollTop', {
      get: () => at,
      // By whole pixels, as Chromium scrolls, and never above its top.
      set: (to: number) => (at = Math.max(0, Math.round(to))),
    })
    const other = document.createElement('div')
    const name = { current: document.createElement('button') }
    const line = { current: document.createElement('div') }
    other.dataset.rowRoll = ''
    line.current.dataset.rowRoll = ''
    page.append(...(favorite ? [other] : []), name.current, line.current)
    let tall = 40
    let above = favorite
    let foot = 773
    let kept = 0
    const stands = () =>
      top + scrolled + room(above) - room(gone) - page.scrollTop
    page.getBoundingClientRect = () => box(111, foot - 111)
    other.getBoundingClientRect = () => box(stands() - 100, above)
    name.current.getBoundingClientRect = () => box(stands(), 48)
    // The rolls its row keeps are 40 tall each.
    line.current.getBoundingClientRect = () =>
      box(stands() + 52 + 40 * kept, tall)
    const row = { current: { name: name.current, at: box(top, 48) } }
    const wrapper = ({ children }: Readonly<{ children: ReactNode }>) => (
      <RowRollContext
        value={{
          later: [],
          closed: new Set(),
          onClose: jest.fn(),
          pressed: row,
        }}
      >
        {children}
      </RowRollContext>
    )
    const { rerender } = renderHook(
      (id?: string) => useLineInView(line, name, id, kept),
      { initialProps: later ? undefined : 'u1', wrapper },
    )
    /** Other words in it, this tall, and in the favorite's with them. */
    const change = (to: number, favorites = above) => {
      tall = to
      above = favorites
      resized(line.current)
    }
    /** The page's foot here instead, as the banner of rolls grows. */
    const raise = (to: number) => {
      foot = to
      resized(page)
    }
    /** So many rolls kept above it, which its watcher isn't told of. */
    const keep = (rolls: number) => {
      kept = rolls
      rerender(later ? undefined : 'u1')
    }
    return { page, use: rerender, change, raise, keep }
  }

  it('scrolls the page just far enough to show it whole, as its use is made and as it grows', () => {
    const { page, change } = pressed(717.4)
    expect(page.scrollTop).toBe(36)
    change(76)
    expect(page.scrollTop).toBe(72)
    change(40)
    expect(page.scrollTop).toBe(72)
  })

  it('keeps it whole as the foot rises, as the banner of rolls has it, though it’s no other size', () => {
    const { page, change, raise } = pressed(717)
    raise(761)
    expect(page.scrollTop).toBe(48)
    raise(725)
    change(76)
    expect(page.scrollTop).toBe(120)
  })

  it.each([
    ['a favorite’s own line comes in above it', { favorite: 40 }, 46],
    ['the line of the use before goes', { scrolled: 100, gone: 76 }, 18],
    ['one goes, as far as the page is scrolled', { scrolled: 30, gone: 40 }, 0],
  ])('holds its row where it was pressed as %s', (_, moves, to) => {
    expect(pressed(400, moves).page.scrollTop).toBe(to)
  })

  it('leaves the page as the browser holds it, where its row is opened and the name out of view', () => {
    // The name is moved up as the line comes in under it, for what was pressed further down.
    expect(pressed(-200, { scrolled: 500, gone: 40 }).page.scrollTop).toBe(500)
  })

  it('shows it whole though its favorite’s pushes it past the foot, as both come in and as both grow', () => {
    const { page, change } = pressed(740, { favorite: 40 })
    expect(page.scrollTop).toBe(105)
    change(76, 76)
    expect(page.scrollTop).toBe(177)
  })

  it('scrolls it again for its row’s next use, though its line is no taller', () => {
    const { page, use, change } = pressed(717)
    // Scrolled back, and nothing used since.
    page.scrollTop = 0
    use('u1')
    expect(page.scrollTop).toBe(0)
    use('u2')
    expect(page.scrollTop).toBe(36)
    // And as that one's grows, as with a button for what's still owed.
    change(76)
    expect(page.scrollTop).toBe(72)
  })

  it('leaves the page where the player has scrolled its end from view, whatever its news', () => {
    const { page, change, raise } = pressed(717)
    page.scrollTop = 20
    // Other words, then a taller line; then the sheet hidden and shown, as by a phone's Combat tab.
    change(40)
    change(76)
    change(0)
    raise(0)
    raise(773)
    change(76)
    expect(page.scrollTop).toBe(20)
  })

  // ROADMAP item 192: they come in between it and its row's name.
  it('scrolls it whole again as the rolls its spell keeps push it down, unless its end was from view', () => {
    const { page, keep } = pressed(717)
    keep(2)
    expect(page.scrollTop).toBe(116)

    const { page: scrolledOn, keep: keepThere } = pressed(717)
    scrolledOn.scrollTop = 20
    keepThere(2)
    expect(scrolledOn.scrollTop).toBe(20)
  })

  it.each([
    ['while its line is in view already', 600, false],
    ['for a later roll, whose button would move', 717, true],
  ])('scrolls nothing %s', (_, top, later) => {
    const { page, keep } = pressed(top, { later })
    expect(page.scrollTop).toBe(0)
    if (later) keep(1)
    expect(page.scrollTop).toBe(0)
  })
})
