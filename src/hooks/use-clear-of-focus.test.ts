import { act, fireEvent, renderHook } from '@testing-library/react'
import { useClearOfFocus } from './use-clear-of-focus'

/*
 * Where the toasts start, kept clear of a control with keyboard focus (ROADMAP item 109), and what
 * holds them where they're drawn (ROADMAP items 178 to 180): the pointer on the turn's card, a
 * press or focus in either toast area; and the window resized or turned, which none of them holds.
 */

/** A box laid out from `top` to `bottom`, in pixels, 448 wide and centred at 1366. */
const box = (top: number, bottom: number) =>
  DOMRect.fromRect({ x: 459, y: top, width: 448, height: bottom - top })

/** A pointer's event, carrying its pointer, which jsdom's events made by `fireEvent` don't. */
const pointer = (type: string, target: Element, pointerId: number) => {
  const event = new Event(type, { bubbles: true })
  Object.defineProperty(event, 'pointerId', { value: pointerId })
  target.dispatchEvent(event)
}

/** Lets this many milliseconds pass. */
const wait = (ms: number) =>
  act(() => {
    jest.advanceTimersByTime(ms)
  })

/** Something that moves focus or the page, and the frame that follows it. */
const then = (move: () => void) => {
  act(move)
  wait(16)
}

describe('hooks/use-clear-of-focus', () => {
  const Observer = globalThis.ResizeObserver
  /** Tells each of the log's observers that it changed size, as a toast comes or goes. */
  let resized: () => void
  /** The roll results' log, in their region, a toast area, its one toast 80 pixels tall. */
  let log: HTMLElement
  /** The toast's ×, in the log. */
  let dismiss: HTMLButtonElement
  /** Undo, in the turn's card's region, the other toast area. */
  let undo: HTMLButtonElement
  /** A control at 130 to 174, under where the toasts start, its ring showing while it has focus. */
  let control: HTMLButtonElement
  /** Something in no toast area. */
  let elsewhere: HTMLElement

  beforeEach(() => {
    jest.useFakeTimers()
    const told: (() => void)[] = []
    resized = () => {
      for (const tell of told) tell()
    }
    globalThis.ResizeObserver = jest.fn((callback: () => void) => {
      told.push(callback)
      return { observe: jest.fn(), unobserve: jest.fn(), disconnect: jest.fn() }
    }) as unknown as typeof ResizeObserver
    const results = document.createElement('div')
    results.dataset.toastArea = ''
    log = document.createElement('div')
    const toast = document.createElement('div')
    toast.getBoundingClientRect = () => box(0, 80)
    dismiss = document.createElement('button')
    toast.append(dismiss)
    log.append(toast)
    results.append(log)
    const turn = document.createElement('div')
    turn.dataset.toastArea = ''
    undo = document.createElement('button')
    turn.append(undo)
    control = document.createElement('button')
    control.getBoundingClientRect = () => box(130, 174)
    const matches = control.matches.bind(control)
    // jsdom may read `:focus-visible` as plain focus, so it's mocked: the ring shows with focus.
    jest
      .spyOn(control, 'matches')
      .mockImplementation(selector =>
        selector === ':focus-visible'
          ? document.activeElement === control
          : matches(selector),
      )
    elsewhere = document.createElement('p')
    document.body.append(results, turn, control, elsewhere)
  })

  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
    globalThis.ResizeObserver = Observer
    document.body.replaceChildren()
  })

  /** The hook as the toasts use it, at `own` and `held`, the log lying where it last put them. */
  const draw = (own: number, held = false) => {
    const view = renderHook(
      (props: { own: number; held: boolean }) =>
        useClearOfFocus(log, props.own, true, { held: props.held }),
      { initialProps: { own, held } },
    )
    log.getBoundingClientRect = () => {
      const from = view.result.current ?? own
      return box(from, from + 80)
    }
    return view
  }

  /** Drawn at 100, under the control, then stepped 8 below it as it takes keyboard focus. */
  const stepped = () => {
    const view = draw(100)
    then(() => control.focus())
    expect(view.result.current).toBe(182)
    return view
  }

  it('holds them where they’re drawn while a press in either toast area lasts, then measures them within a frame of its end', () => {
    const { result } = stepped()

    // Pressed on the turn's card, the other toast area, as focus leaves the control.
    then(() => {
      fireEvent.pointerDown(undo)
      control.blur()
    })
    expect(result.current).toBe(182)

    act(() => {
      fireEvent.pointerUp(undo)
    })
    expect(result.current).toBe(182)
    wait(16)
    expect(result.current).toBe(100)
  })

  it.each<[string, () => void]>([
    ['cancelled', () => fireEvent.pointerCancel(undo)],
    ['its pointer’s capture lost', () => fireEvent.lostPointerCapture(undo)],
    [
      'the window losing focus, let go outside it',
      () => fireEvent.blur(globalThis.window),
    ],
  ])('ends a press’s hold as it’s %s', (_, end) => {
    const { result } = stepped()
    then(() => {
      fireEvent.pointerDown(undo)
      control.blur()
    })
    expect(result.current).toBe(182)

    then(end)
    expect(result.current).toBe(100)
  })

  it('holds nothing after a press a context menu takes, as a right-click’s whose release the menu has', () => {
    const { result } = draw(100)
    act(() => {
      fireEvent.pointerDown(dismiss, { button: 2 })
      fireEvent.contextMenu(dismiss, { button: 2 })
    })
    // No release is heard: keyboard focus on the control under them steps them below it.
    then(() => control.focus())
    expect(result.current).toBe(182)
  })

  it('holds them while a press lasts though another pointer is pressed and let go elsewhere, as a second finger’s tap', () => {
    const { result } = stepped()
    then(() => {
      pointer('pointerdown', undo, 1)
      control.blur()
    })
    expect(result.current).toBe(182)

    then(() => {
      pointer('pointerdown', elsewhere, 2)
      pointer('pointerup', elsewhere, 2)
    })
    expect(result.current).toBe(182)
    then(() => pointer('pointerup', undo, 1))
    expect(result.current).toBe(100)
  })

  it('holds nothing by a press let go while they weren’t drawn, once they’re drawn again', () => {
    const view = renderHook(
      (props: { on: boolean; own: number }) =>
        useClearOfFocus(log, props.own, props.on),
      { initialProps: { on: true, own: 100 } },
    )
    log.getBoundingClientRect = () => {
      const from = view.result.current ?? 100
      return box(from, from + 80)
    }
    act(() => {
      fireEvent.pointerDown(undo)
    })
    // They go, and the press is let go while nothing listens: a touch's is never heard again.
    view.rerender({ on: false, own: 100 })
    act(() => {
      fireEvent.pointerUp(undo)
    })

    view.rerender({ on: true, own: 100 })
    view.rerender({ on: true, own: 140 })
    expect(view.result.current).toBe(140)
  })

  it('holds nothing for a press outside either toast area', () => {
    const { result } = stepped()

    then(() => {
      fireEvent.pointerDown(elsewhere)
      control.blur()
    })
    expect(result.current).toBe(100)
  })

  it.each<[string, () => HTMLElement]>([
    ['the roll results’', () => dismiss],
    ['the turn’s card’s', () => undo],
  ])(
    'holds them against the frame’s measure while focus is in %s toast area, until it leaves',
    (_, target) => {
      const { result } = stepped()

      then(() => target().focus())
      expect(result.current).toBe(182)
      then(() => target().blur())
      expect(result.current).toBe(100)
    },
  )

  it('follows a change of their own while focus is in a toast area, but not during a press, until it ends', () => {
    const { result, rerender } = stepped()
    then(() => undo.focus())

    rerender({ own: 120, held: false })
    expect(result.current).toBe(120)

    act(() => {
      fireEvent.pointerDown(undo)
    })
    rerender({ own: 140, held: false })
    expect(result.current).toBe(120)
    // Let go, focus still in the card: their own is followed, as the press had kept it from them.
    then(() => fireEvent.pointerUp(undo))
    expect(result.current).toBe(140)
  })

  it('moves nothing as `held` is let go while a press still holds, until the press ends', () => {
    const { result, rerender } = stepped()
    rerender({ own: 100, held: true })
    then(() => {
      fireEvent.pointerDown(dismiss)
      control.blur()
    })
    expect(result.current).toBe(182)

    rerender({ own: 100, held: false })
    expect(result.current).toBe(182)
    then(() => fireEvent.pointerUp(dismiss))
    expect(result.current).toBe(100)
  })

  it('follows a change of their own that starts them lower under the pointer alone, never one that starts them higher, nor later as focus moves', () => {
    const { result, rerender } = draw(100, true)

    rerender({ own: 140, held: true })
    expect(result.current).toBe(140)
    rerender({ own: 120, held: true })
    expect(result.current).toBe(140)
    // Keyboard focus on the control their own lies over now: the higher start is passed over for
    // good, not stepped below the control and followed.
    then(() => control.focus())
    expect(result.current).toBe(140)
  })

  it('moves them on no render under the pointer alone that changes something but their own', () => {
    const view = renderHook(
      (props: { after: number }) =>
        useClearOfFocus(log, 100, true, { held: true, after: props.after }),
      { initialProps: { after: 0 } },
    )
    log.getBoundingClientRect = () => {
      const from = view.result.current ?? 100
      return box(from, from + 80)
    }
    // Keyboard focus on the control under them: held where they're drawn, over it.
    then(() => control.focus())
    expect(view.result.current).toBe(100)

    view.rerender({ after: 1 })
    expect(view.result.current).toBe(100)
  })

  it.each<[string, () => void]>([
    ['a press in a toast area', () => fireEvent.pointerDown(undo)],
    ['focus in the log', () => dismiss.focus()],
  ])(
    'follows no change of their own under the pointer with %s, though it starts them lower',
    (_, hold) => {
      const { result, rerender } = draw(100, true)
      act(hold)

      rerender({ own: 140, held: true })
      expect(result.current).toBe(100)
    },
  )

  it('follows, as focus leaves the log under the pointer alone, a change of their own that came while it was there and starts them lower, never a higher one, nor later as focus moves', () => {
    const { result, rerender } = draw(100, true)
    act(() => dismiss.focus())
    rerender({ own: 140, held: true })
    expect(result.current).toBe(100)
    // Focus leaves the log, the pointer still on them: the lower start it kept them from, followed,
    // and noted, so that keyboard focus then on the control their own lies over moves nothing.
    then(() => dismiss.blur())
    expect(result.current).toBe(140)
    then(() => control.focus())
    expect(result.current).toBe(140)

    // A higher start kept from them the same way: never followed up from under the pointer.
    act(() => dismiss.focus())
    rerender({ own: 120, held: true })
    then(() => dismiss.blur())
    expect(result.current).toBe(140)
    // Keyboard focus on the control their own lies over now: each change that came while focus was
    // in the log is noted as it leaves, followed or passed over, so nothing has come under the
    // pointer since, and nothing moves.
    then(() => control.focus())
    expect(result.current).toBe(140)
  })

  // The own drawn after each resize or turn below starts them higher than they lie, or lower while
  // focus in the log holds them: no hold but the resize's places them by either (ROADMAP item 179
  // follows only a lower start, under the pointer alone).
  it('places them by the own drawn after a window’s resize while held, in the browser’s order, before a further frame and after it, though it starts them higher', () => {
    const { result, rerender } = stepped()
    rerender({ own: 100, held: true })

    // The resize, and the frame it comes in, measured by the own drawn before it: still under the
    // control, below it.
    then(() => globalThis.dispatchEvent(new Event('resize')))
    expect(result.current).toBe(182)
    // Their new own drawn in a task after that frame, clear of the control: placed by it, though
    // held, and up from under the pointer.
    rerender({ own: 20, held: true })
    expect(result.current).toBe(20)
    wait(16)
    expect(result.current).toBe(20)
  })

  it('places them by a turned window’s own, and then by the own after the resize that follows it a frame later, while focus in the log holds them, up and then down', () => {
    const { result, rerender } = draw(300, true)
    act(() => dismiss.focus())

    then(() => globalThis.dispatchEvent(new Event('orientationchange')))
    rerender({ own: 100, held: true })
    expect(result.current).toBe(100)

    then(() => globalThis.dispatchEvent(new Event('resize')))
    rerender({ own: 250, held: true })
    expect(result.current).toBe(250)
  })

  it('places them by the frame’s measure through a hold as the window is resized, their own unchanged, as the control they stepped below moves from under them', () => {
    const { result, rerender } = stepped()
    rerender({ own: 100, held: true })

    // The new layout moves the control, not their own: no render follows, the frame alone measures.
    control.getBoundingClientRect = () => box(300, 344)
    then(() => globalThis.dispatchEvent(new Event('resize')))
    expect(result.current).toBe(100)
  })

  it.each<[string, (view: ReturnType<typeof stepped>) => void]>([
    [
      'the pointer on the card',
      ({ rerender }) => {
        rerender({ own: 100, held: true })
        act(() => control.blur())
      },
    ],
    [
      'a press in a toast area',
      () =>
        act(() => {
          fireEvent.pointerDown(dismiss)
          control.blur()
        }),
    ],
    ['focus in a toast area', () => act(() => dismiss.focus())],
  ])('moves nothing as the log changes size under %s', (_, hold) => {
    const view = stepped()
    hold(view)
    wait(16)
    expect(view.result.current).toBe(182)

    then(resized)
    expect(view.result.current).toBe(182)
  })
})
