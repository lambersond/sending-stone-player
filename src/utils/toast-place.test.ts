import {
  cardStart,
  clearOfFocus,
  floorOf,
  FOCUS_RING,
  keyboardFocusUnder,
  ONE_RESULT,
  resultsStart,
  TOAST_GAP,
  TOAST_ROOM,
  toastTop,
  toastTopWithRoom,
  TURN_CARD,
} from './toast-place'
import type { ToastPlace } from '@/types/toasts'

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

    describe('with room for the turn’s card and a result (ROADMAP item 147)', () => {
      const { innerWidth, innerHeight } = globalThis
      /** The window this wide and tall, as a phone held upright unless said. */
      const windowOf = (width = 390, height = 844) => {
        globalThis.innerWidth = width
        globalThis.innerHeight = height
      }

      beforeEach(() => windowOf())

      afterEach(() => {
        globalThis.innerWidth = innerWidth
        globalThis.innerHeight = innerHeight
      })

      it.each<[string, HTMLElement | null, number]>([
        ['a bar at the foot, 390 by 60', laid(784, 844, 390), 784],
        ['the rail beside the page, 96 by 844', laid(0, 844, 96), 844],
        // Each of these fails one test alone: taller than wide, at the top, or of no height.
        ['a rail below a header, 96 by 780', laid(64, 844, 96), 844],
        ['a bar along the top of the window', laid(0, 60, 390), 844],
        ['a bar 390 wide of no height', laid(784, 784, 390), 844],
        ['a bar not laid out, as from 1024 pixels', laid(0, 0, 0), 844],
        ['a bar out of sight below the window', laid(850, 910, 390), 844],
        ['no bar', null, 844],
      ])('U28 stops them above %s at its floor', (_what, bar, floor) => {
        expect(floorOf(bar)).toBe(floor)
      })

      it.each<[string, (HTMLElement | null)[], number, number | undefined]>([
        ['room to spare', [laid(117, 161)], 784, 169],
        [
          'the card and a result reaching the floor',
          [laid(117, 300)],
          466,
          308,
        ],
        [
          'the card and a result a pixel past it',
          [laid(117, 300)],
          465,
          undefined,
        ],
        // A banner of prompts too tall for the room never sends them up over its buttons.
        [
          'a banner of prompts too tall, the row of tabs above it with room',
          [laid(161, 700), laid(117, 161)],
          784,
          undefined,
        ],
        ['nothing laid out', [laid(0, 0, 0), null], 784, undefined],
      ])(
        'U29 starts them below the first laid out with %s',
        (_what, under, floor, want) => {
          expect([TURN_CARD, ONE_RESULT, TOAST_ROOM]).toEqual([65, 85, 158])
          expect(toastTopWithRoom(under, floor)).toBe(want)
        },
      )

      // A phone's page, held upright: the header, the sheet's row of tabs and the table's bar.
      const header = laid(0, 64)
      const tabs = laid(117, 161)
      const bar = laid(784, 844, 390)
      const hidden = laid(0, 0, 0)
      // Turned sideways: its rail, and the turn panel's strip at the Combat pane's top.
      const rail = (height: number) => laid(0, height, 96)
      const strip = laid(216, 282)
      const UPRIGHT: [number, number] = [390, 844]
      it.each<
        [
          string,
          ToastPlace,
          number | undefined,
          number | undefined,
          [number, number],
        ]
      >([
        ['on a sheet tab', { header, tabs, bar }, 169, 169, UPRIGHT],
        [
          'with prompts under the row of tabs',
          { header, tabs, prompts: laid(161, 260), bar },
          268,
          268,
          UPRIGHT,
        ],
        [
          'on Combat, the row hidden, below the turn panel’s strip',
          { header, tabs: hidden, panel: laid(248, 314), bar },
          322,
          322,
          UPRIGHT,
        ],
        // 658 and 158 pass the bar's top, at 784, though not the window's foot, at 844.
        [
          'on Combat, the strip too low for the room above the bar',
          { header, tabs: hidden, panel: laid(584, 650), bar },
          72,
          72,
          UPRIGHT,
        ],
        [
          'on Chat, the header alone',
          { header, tabs: hidden, bar },
          72,
          72,
          UPRIGHT,
        ],
        [
          'with prompts too tall for the card',
          { header, tabs, prompts: laid(161, 700), bar },
          72,
          708,
          UPRIGHT,
        ],
        ['before anything is laid out', {}, undefined, undefined, UPRIGHT],
        // A phone turned sideways keeps them at the top (the owner, 2026-12-15): the card below
        // the header, the results below the row of tabs, as before, though 182 and 158 fit in 390.
        [
          'on a sheet tab, on a phone turned sideways',
          { header, tabs: laid(130, 174), bar: rail(390) },
          72,
          182,
          [844, 390],
        ],
        [
          'on Combat, on a phone turned sideways',
          { header, tabs: hidden, panel: strip, bar: rail(390) },
          72,
          72,
          [844, 390],
        ],
        // 290 and 158 fit in 480, but the window is wider than tall and under 500 pixels high.
        [
          'on Combat, in a window wider than tall and under 500 pixels high',
          { header, tabs: hidden, panel: strip, bar: rail(480) },
          72,
          72,
          [900, 480],
        ],
        [
          'on Combat, in a window wider than tall and 500 pixels high',
          { header, tabs: hidden, panel: strip, bar: rail(500) },
          290,
          290,
          [900, 500],
        ],
        // Under 500 pixels high but taller than wide, no phone turned sideways: by room, 169 and
        // 158 within the bar's top, at 420.
        [
          'on a sheet tab, in a window under 500 pixels high but taller than wide',
          { header, tabs, bar: laid(420, 480, 390) },
          169,
          169,
          [390, 480],
        ],
      ])(
        'U30 starts the card and the results %s',
        (_what, place, card, results, [width, height]) => {
          windowOf(width, height)

          expect([cardStart(place), resultsStart(place)]).toEqual([
            card,
            results,
          ])
        },
      )
    })

    // At 1366 pixels: the log, 448 wide and centred, 80 tall from 8 below the row of tabs, the
    // window's foot its floor.
    const LOG = box(116, 196, 459, 907)
    const AT_1366 = { own: 116, toasts: LOG, first: 80, floor: 768 }
    // The turn's card on a phone turned sideways, 390 tall: 420 wide and 65 tall, below the
    // header, with the gap and one result to fit below it (ROADMAP item 147).
    const CARD = {
      own: 72,
      toasts: box(72, 137, 473, 893),
      first: 65,
      after: TOAST_GAP + ONE_RESULT,
    }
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
      // The turn's card, a control under it: 198 + 65 + 93 is 356.
      [
        'a control under the turn’s card, with room below it for the card and a result',
        { ...CARD, focus: box(130, 190, 500, 600), floor: 390 },
        198,
      ],
      [
        'a control under the turn’s card, the floor 60 pixels nearer, room for the card alone',
        { ...CARD, focus: box(130, 190, 500, 600), floor: 330 },
        72,
      ],
    ])(
      'U26 starts them clear of keyboard focus, with %s',
      (_what, given, want) => {
        expect(FOCUS_RING).toBe(4)
        expect(TOAST_GAP + ONE_RESULT).toBe(93)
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
      // The other toasts' region, at the same z-index: the turn's card's, Undo in it (ROADMAP item
      // 147), so that neither steps below the other.
      [
        'focus in the other toast area, the turn’s card’s Undo',
        () => {
          const card = element('div', 100_001)
          card.dataset.toastArea = ''
          card.append(element('div'))
          card.firstElementChild?.append(control)
          document.body.append(card)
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
