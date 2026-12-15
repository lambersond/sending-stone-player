import {
  clearOfFocus,
  FOCUS_RING,
  keyboardFocusUnder,
  TOAST_GAP,
  toastTop,
} from './toast-place'

/** An element laid out at these bounds, in pixels. */
const laid = (top: number, bottom: number, width = 390) => {
  const element = document.createElement('div')
  element.getBoundingClientRect = () =>
    ({ top, bottom, height: bottom - top, width }) as DOMRect
  return element
}

/** A box at these bounds, in pixels. */
const box = (top: number, bottom: number, left: number, right: number) =>
  DOMRect.fromRect({
    x: left,
    y: top,
    width: right - left,
    height: bottom - top,
  })

/** A new element of the page, at this z-index where one is given, as Tailwind's classes set it. */
const element = <K extends keyof HTMLElementTagNameMap>(tag: K, z?: number) => {
  const made = document.createElement(tag)
  if (z !== undefined) made.style.zIndex = String(z)
  return made
}

describe('utils/toast-place', () => {
  describe('where the toasts start', () => {
    it('U24 starts them 8 pixels below the first laid out on screen, the row of tabs before the header', () => {
      expect(TOAST_GAP).toBe(8)
      expect(toastTop([laid(64, 108), laid(0, 64)])).toBe(116)
      // A row not laid out, as on a phone showing combat or the chat: below the header.
      expect(toastTop([laid(0, 0, 0), laid(0, 64)])).toBe(72)
      expect(toastTop([null, laid(0, 64)])).toBe(72)
      expect(toastTop([undefined, laid(0, 64)])).toBe(72)
      // Never above a row that ends part way down a pixel.
      expect(toastTop([laid(64.2, 108.4)])).toBe(117)
      // Out of sight, above the screen or below it.
      expect(toastTop([laid(-60, -16), laid(0, 64)])).toBe(72)
      expect(
        toastTop([
          laid(globalThis.innerHeight, globalThis.innerHeight + 44),
          laid(0, 64),
        ]),
      ).toBe(72)
      // Neither: at the top of the screen, as the toasts' own classes have it.
      expect(toastTop([laid(0, 0, 0), null])).toBeUndefined()
      expect(toastTop([])).toBeUndefined()
    })

    // At 1366 pixels: the log, 448 wide and centred, 80 tall from 8 below the row of tabs.
    const LOG = box(116, 196, 459, 907)
    const AT_1366 = { own: 116, toasts: LOG, first: 80, height: 768 }
    it.each<
      [string, Partial<Parameters<typeof clearOfFocus>[0]>, number | undefined]
    >([
      ['nothing with keyboard focus', { focus: undefined }, 116],
      ['a control above their place', { focus: box(60, 100, 500, 600) }, 116],
      ['a control below it', { focus: box(220, 264, 500, 600) }, 116],
      // As the first list's favorites at 1366, left of the log.
      ['a control beside it', { focus: box(130, 174, 16, 440) }, 116],
      [
        'a control just its ring away from it',
        { focus: box(130, 174, 16, 455) },
        116,
      ],
      [
        'a control under it, its bottom rounded up',
        { focus: box(130, 174.4, 470, 790) },
        183,
      ],
      [
        'a control whose ring alone lies under it',
        { focus: box(130, 174, 16, 456) },
        182,
      ],
      [
        'a control whose ring alone reaches its right',
        { focus: box(130, 174, 910, 1000) },
        182,
      ],
      [
        'a control whose ring alone reaches its top',
        { focus: box(60, 113, 500, 600) },
        121,
      ],
      [
        'a control whose ring alone reaches its foot',
        { focus: box(199, 240, 500, 600) },
        248,
      ],
      // A log 0 pixels tall, nothing drawn in it, and a control across the line it lies on.
      [
        'a control across it, with nothing drawn',
        { focus: box(110, 150, 470, 790), toasts: box(116, 116, 459, 907) },
        116,
      ],
      [
        'a control under it with no room below it for the first toast',
        { focus: box(600, 700, 470, 790), toasts: box(116, 768, 459, 907) },
        116,
      ],
      [
        'a control under it with room below it for the first toast alone',
        { focus: box(600, 680, 470, 790), toasts: box(116, 768, 459, 907) },
        688,
      ],
      // Where nothing is above them, at the top of the screen, as the region's own 8 pixels.
      [
        'a control under them at the top of the screen',
        {
          own: undefined,
          toasts: box(8, 88, 459, 907),
          focus: box(10, 50, 470, 790),
        },
        58,
      ],
      [
        'nothing under them at the top of the screen',
        {
          own: undefined,
          toasts: box(8, 88, 459, 907),
          focus: box(120, 160, 470, 790),
        },
        undefined,
      ],
    ])(
      'U26 starts them clear of keyboard focus, with %s',
      (_what, given, want) => {
        expect(FOCUS_RING).toBe(4)
        expect(clearOfFocus({ ...AT_1366, focus: undefined, ...given })).toBe(
          want,
        )
      },
    )
  })

  describe('what has keyboard focus under the toasts (ROADMAP item 109)', () => {
    let region: HTMLElement
    let control: HTMLButtonElement
    /**
     * Focus given to `control`, showing its ring or not, as `:focus-visible` says; jsdom may read
     * that as plain focus, so it's mocked.
     */
    const focusOn = (shows: boolean | 'unknown') => {
      control.focus()
      const matches = control.matches.bind(control)
      jest.spyOn(control, 'matches').mockImplementation(selector => {
        if (selector !== ':focus-visible') return matches(selector)
        if (shows === 'unknown') throw new SyntaxError(selector)
        return shows
      })
    }

    beforeEach(() => {
      region = element('div', 100_001)
      control = element('button')
      document.body.append(region)
    })

    afterEach(() => {
      jest.restoreAllMocks()
      document.body.replaceChildren()
    })

    it('U27 is the control with focus where it shows its ring, as after a key', () => {
      document.body.append(control)
      focusOn(true)

      expect(keyboardFocusUnder(region)).toBe(control)
    })

    it.each<[string, () => void]>([
      [
        'focus given by a click or a tap, showing no ring',
        () => {
          document.body.append(control)
          focusOn(false)
        },
      ],
      [
        'a browser that knows no :focus-visible',
        () => {
          document.body.append(control)
          focusOn('unknown')
        },
      ],
      ['focus on the page', () => document.body.append(control)],
      [
        'focus in the toasts, a waiting one’s Roll damage',
        () => {
          region.append(control)
          focusOn(true)
        },
      ],
      [
        'focus in an open dialog, as the use picker',
        () => {
          const dialog = element('dialog')
          dialog.open = true
          dialog.append(control)
          document.body.append(dialog)
          focusOn(true)
        },
      ],
      [
        'focus in what lies over the toasts, as the cog’s settings',
        () => {
          const settings = element('div', 100_002)
          settings.append(element('div'))
          settings.firstElementChild?.append(control)
          document.body.append(settings)
          focusOn(true)
        },
      ],
    ])('U27 is nothing with %s', (_what, arrange) => {
      arrange()

      expect(keyboardFocusUnder(region)).toBeUndefined()
    })

    it('U27 is the control with focus in what lies under the toasts, by their region’s own z-index, read from it', () => {
      region.style.zIndex = '100003'
      const under = element('div', 100_002)
      under.append(control)
      document.body.append(under)
      focusOn(true)

      expect(keyboardFocusUnder(region)).toBe(control)
    })

    it('U27 is nothing where the toasts aren’t drawn', () => {
      document.body.append(control)
      focusOn(true)

      expect(keyboardFocusUnder(null)).toBeUndefined()
    })

    it("U27 is a row's menu, under the toasts, where an item in it has focus, so that they step below all of it", () => {
      const menu = element('div', 50)
      menu.setAttribute('role', 'menu')
      menu.append(control)
      document.body.append(menu)
      focusOn(true)

      expect(keyboardFocusUnder(region)).toBe(menu)
    })
  })
})
