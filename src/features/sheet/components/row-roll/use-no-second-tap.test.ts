import { fireEvent, renderHook } from '@testing-library/react'
import { useNoSecondTap } from './use-no-second-tap'

/** A button this far down the window, to be moved, or taken away. */
const button = (top: number) => {
  const element = document.createElement('button')
  document.body.append(element)
  const move = (to: number) => {
    element.getBoundingClientRect = () => DOMRect.fromRect({ y: to })
  }
  move(top)
  return { element, move }
}
type Button = ReturnType<typeof button>

/** Whether a tap on a button is taken, each in the same spot unless said. */
const tap = ({ element }: Button, at: MouseEventInit = {}) => {
  const heard = jest.fn()
  element.addEventListener('click', heard, { once: true })
  const spot = { clientX: 310, clientY: 400, detail: 1, ...at }
  const kept = fireEvent.click(element, spot)
  expect(heard).toHaveBeenCalledTimes(kept ? 1 : 0)
  return kept
}

/** A spell's Cast tapped, its line come in, and the Cast of the row above where its own was. */
const cast = () => {
  const own = button(386)
  const other = button(330)
  const { rerender } = renderHook((id?: string) => useNoSecondTap(id))
  // Long after the sheet was opened.
  jest.advanceTimersByTime(5000)
  expect(tap(own)).toBe(true)
  rerender('u1')
  own.move(442)
  other.move(386)
  return { own, other }
}

describe('features/sheet/components/row-roll/use-no-second-tap', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => {
    jest.useRealTimers()
    document.body.replaceChildren()
  })

  it('takes none for half a second on what a line has brought to its spot', () => {
    const { other } = cast()
    expect(tap(other)).toBe(false)
    jest.advanceTimersByTime(499)
    expect(tap(other)).toBe(false)
    jest.advanceTimersByTime(1)
    expect(tap(other)).toBe(true)
  })

  it('takes none on what comes to a line’s own button, such as its ×, as that goes', () => {
    const { other } = cast()
    jest.advanceTimersByTime(5000)
    const close = button(386)
    const line = document.createElement('div')
    line.dataset.rowRoll = ''
    line.append(close.element)
    document.body.append(line)
    expect(tap(close)).toBe(true)
    line.remove()
    close.move(0)
    expect(tap(other)).toBe(false)
  })

  it.each<[string, (row: ReturnType<typeof cast>) => boolean]>([
    ['on the same thing, though it has moved', ({ own }) => tap(own)],
    ['elsewhere', ({ other }) => tap(other, { clientY: 430 })],
    [
      'with a key, which is at no spot',
      ({ other }) => tap(other, { detail: 0 }),
    ],
    [
      'where the first’s own is held within a pixel',
      ({ own, other }) => {
        own.move(386.4)
        return tap(other)
      },
    ],
    [
      'where it’s no line that moved them, as when toasts are closed one by one',
      ({ own, other }) => {
        jest.advanceTimersByTime(500)
        tap(own)
        own.move(0)
        return tap(other)
      },
    ],
  ])('takes one %s', (_, again) => {
    expect(again(cast())).toBe(true)
  })
})
