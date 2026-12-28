import { createEvent, fireEvent, renderHook } from '@testing-library/react'
import { useNoSecondTap } from './use-no-second-tap'

/** An element this far down the window, to be moved, down it or across, or taken away. */
const placed = <T extends HTMLElement>(element: T, top: number) => {
  document.body.append(element)
  const move = (to: number, across = 0) => {
    element.getBoundingClientRect = () => DOMRect.fromRect({ x: across, y: to })
  }
  move(top)
  return { element, move }
}
const button = (top: number) => placed(document.createElement('button'), top)

/** A dialog open over the page, with these buttons in it. */
const dialogOf = (...buttons: ReturnType<typeof button>[]) => {
  const dialog = placed(document.createElement('dialog'), 210)
  dialog.element.open = true
  dialog.element.append(...buttons.map(({ element }) => element))
  return dialog
}

/** Whether a tap on a button is taken: in the same spot, and heard as it's made, unless said. */
const tap = (
  { element }: { element: HTMLElement },
  { late = 0, ...at }: MouseEventInit & { late?: number } = {},
) => {
  const heard = jest.fn()
  element.addEventListener('click', heard, { once: true })
  const spot = { clientX: 310, clientY: 400, detail: 1, ...at }
  const event = createEvent.click(element, spot)
  Object.defineProperty(event, 'timeStamp', { value: performance.now() - late })
  const kept = fireEvent(element, event)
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

  it('takes none made by then, though it’s heard after, as while dice are drawn', () => {
    const { other } = cast()
    jest.advanceTimersByTime(900)
    expect(tap(other, { late: 401 })).toBe(false)
    expect(tap(other, { late: 400 })).toBe(true)
  })

  it('takes none on what comes to a line’s own button, such as its ×, as that goes', () => {
    const { other } = cast()
    jest.advanceTimersByTime(5000)
    const close = button(386)
    const line = document.createElement('div')
    line.dataset.rowRoll = ''
    line.append(close.element)
    document.body.append(line)
    // Heard late itself: the second is made long after it, but before it goes.
    expect(tap(close, { late: 600 })).toBe(true)
    line.remove()
    close.move(0)
    expect(tap(other, { late: 50 })).toBe(false)
  })

  it('takes none on what lay beneath a menu, as that goes, chosen from', () => {
    const { other } = cast()
    jest.advanceTimersByTime(5000)
    const item = button(386)
    item.element.role = 'menuitem'
    expect(tap(item)).toBe(true)
    item.move(0)
    expect(tap(other)).toBe(false)
  })

  it('takes none on the next creature’s tab, as the one chosen slides along and it comes there', () => {
    cast()
    jest.advanceTimersByTime(5000)
    const [owl, wolf] = [button(20), button(20)]
    for (const { element } of [owl, wolf]) element.role = 'tab'
    expect(tap(owl)).toBe(true)
    // The one chosen until now has given up its name, and left as much room.
    owl.move(20, -145)
    expect(tap(wolf)).toBe(false)
  })

  it.each<[string, (item: HTMLElement) => void]>([
    ['a menu', item => (item.role = 'menuitem')],
    ['the list of creatures', item => (item.dataset.creatureList = '')],
  ])(
    'takes none on what lay beneath %s in a dialog still open, chosen from',
    (_, mark) => {
      cast()
      jest.advanceTimersByTime(5000)
      const item = button(386)
      mark(item.element)
      const beneath = button(386)
      dialogOf(item, beneath)
      expect(tap(item)).toBe(true)
      item.element.remove()
      item.move(0)
      expect(tap(beneath)).toBe(false)
    },
  )

  it('takes none on what lay beneath a dialog, as that goes, answered', () => {
    const { other } = cast()
    jest.advanceTimersByTime(5000)
    const done = button(386)
    const dialog = dialogOf(done)
    expect(tap(done)).toBe(true)
    dialog.element.remove()
    dialog.move(0)
    expect(tap(other)).toBe(false)
  })

  it('takes none on what lay beneath a side panel, closed by a tap beside it', () => {
    const { other } = cast()
    jest.advanceTimersByTime(5000)
    // Its backdrop's tap is put to the dialog itself, which stays in the page as it closes: as tall
    // as the window until then, and nothing after, its top the window's own all the while.
    const panel = dialogOf()
    panel.element.getBoundingClientRect = () =>
      DOMRect.fromRect({ height: panel.element.open ? 844 : 0 })
    expect(tap(panel)).toBe(true)
    panel.element.open = false
    expect(tap(other)).toBe(false)
  })

  it.each([
    ['a row’s number', false, 386],
    ['a dialog’s button', true, 386],
    ['a button, gone with the settings,', false, 0],
  ])(
    'takes none for half a second on the dialog %s has opened',
    (_, inside, then) => {
      cast()
      jest.advanceTimersByTime(5000)
      const own = button(386)
      const around = inside ? dialogOf(own).element : document.body
      // Heard late itself: the second is made long after it, but before the dialog is there.
      expect(tap(own, { late: 600 })).toBe(true)
      own.move(then)
      const vex = button(386)
      around.append(dialogOf(vex).element)
      expect(tap(vex, { late: 50 })).toBe(false)
      jest.advanceTimersByTime(499)
      expect(tap(vex)).toBe(false)
      jest.advanceTimersByTime(1)
      expect(tap(vex)).toBe(true)
    },
  )

  it.each<[string, (pressed: ReturnType<typeof button>) => void]>([
    ['moves, as the dice’s keys do for the last die', key => key.move(411)],
    [
      'goes, as Next die does then',
      next => {
        next.element.remove()
        next.move(0)
      },
    ],
  ])('takes one on a dialog’s other key as the one pressed %s', (_, change) => {
    cast()
    jest.advanceTimersByTime(5000)
    const pressed = button(386)
    const other = button(361)
    dialogOf(pressed, other)
    expect(tap(pressed)).toBe(true)
    change(pressed)
    other.move(386)
    expect(tap(other)).toBe(true)
  })

  it.each<[string, (row: ReturnType<typeof cast>) => boolean]>([
    [
      'on the same thing, by its words this time, though it has moved',
      ({ own }) => {
        const words = document.createElement('span')
        own.element.append(words)
        return tap({ element: words })
      },
    ],
    ['elsewhere', ({ other }) => tap(other, { clientY: 430 })],
    [
      'with a key, which is at no spot',
      ({ other }) => tap(other, { detail: 0 }),
    ],
    [
      'on what a finger has scrolled there since',
      ({ other }) => {
        fireEvent.pointerCancel(document.body)
        return tap(other)
      },
    ],
    [
      'on what the wheel has scrolled there since',
      ({ other }) => {
        fireEvent.wheel(document.body)
        return tap(other)
      },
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
