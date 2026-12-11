import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { AlsoPlaying } from './also-playing'
import { SWITCHED_FROM_KEY } from '@/features/loans/constants'
import type { AlsoLink, LinkNews } from '@/types/loans'

// The "Also playing" strip (item 107, P1), at Bob's page for Thorin, lent to him through his own
// Vex: its links, their news, what its live line says, and focus after a switch.

const SAVE: LinkNews = { kind: 'ask', label: 'Dexterity saving throw' }
const TURN: LinkNews = { kind: 'turn' }

const vex = (...news: LinkNews[]): AlsoLink => ({
  characterId: 'char-vex',
  name: 'Vex',
  status: 'own',
  news,
})

const bram = (...news: LinkNews[]): AlsoLink => ({
  characterId: 'char-bram',
  name: 'Bram',
  status: 'lent',
  news,
})

const strip = (links: AlsoLink[]) => (
  <AlsoPlaying characterId='char-thorin' links={links} />
)

/** The strip's live line, drawn with no links too. */
const live = () => document.querySelector('[aria-live="polite"]') as HTMLElement

/** Storage as a browser that keeps none refuses it, as in some private windows. */
const blocked = () => {
  throw new DOMException('blocked', 'SecurityError')
}

beforeEach(() => sessionStorage.clear())

describe('its links', () => {
  it("links to each of the guest's other characters by name and status, the strip named Also playing", () => {
    render(strip([vex(), bram()]))

    const nav = screen.getByRole('navigation', { name: 'Also playing' })
    const links = within(nav).getAllByRole('link')
    expect(links.map(link => link.getAttribute('href'))).toEqual([
      '/characters/char-vex',
      '/characters/char-bram',
    ])
    expect(links[0]).toHaveAccessibleName('Vex, your character')
    expect(links[1]).toHaveAccessibleName('Bram, lent to you')
    // The status line, its whole words its title, for a mouse over a line cut short.
    expect(within(links[1]).getByText('Lent to you')).toHaveAttribute(
      'title',
      'Lent to you',
    )
  })

  it('tints a link with news, a dot on its initials, its line in the news’ words', () => {
    render(strip([vex(), bram(SAVE, TURN)]))

    const [quiet, news] = screen.getAllByRole('link')
    expect(news).toHaveAccessibleName(
      'Bram, asked for a Dexterity saving throw, Bram’s turn',
    )
    expect(news).toHaveClass('border-primary/30', 'bg-primary/5')
    expect(quiet).toHaveClass('border-transparent')
    expect(quiet).not.toHaveClass('bg-primary/5')
    const line = within(news).getByText(
      'Asked for a Dexterity saving throw · Bram’s turn',
    )
    expect(line).toHaveClass('font-semibold', 'text-primary-text')
    expect(within(quiet).getByText('Your character')).toHaveClass(
      'text-text-secondary',
    )
    expect(news.querySelector('.ring-card')).not.toBeNull()
    expect(quiet.querySelector('.ring-card')).toBeNull()
  })

  it.each([
    ['one link hugs its name, cut at 9rem', [vex()], 'max-w-full', true],
    [
      'several, side by side, are each at most 11rem',
      [vex(), bram()],
      'max-w-44',
      false,
    ],
  ])('%s', (_, links, width, cut) => {
    render(strip(links))

    const [link] = screen.getAllByRole('link')
    expect(link).toHaveClass(width)
    expect(link.parentElement).toHaveClass(cut ? 'min-w-0' : 'shrink-0')
    expect(
      within(link).getByText('Vex').classList.contains('max-w-[9rem]'),
    ).toBe(cut)
  })

  it('draws only its live line with no links', () => {
    render(strip([]))

    expect(screen.queryByRole('navigation')).toBeNull()
    expect(live()).toBeEmptyDOMElement()
    expect(live()).toHaveClass('sr-only')
  })
})

describe('its live line', () => {
  it('says nothing as the page first draws it, news and all', () => {
    render(strip([vex(), bram(SAVE)]))

    expect(live()).toBeEmptyDOMElement()
  })

  it('says new news once, not again as the view is read again, nor as news goes', () => {
    const { rerender } = render(strip([vex(), bram()]))
    const line = live()

    rerender(strip([vex(), bram(SAVE)]))
    expect(line).toHaveTextContent(
      /^Bram is asked for a Dexterity saving throw\.$/,
    )
    // Read again, the same news: said already, so nothing changes to say it again.
    rerender(strip([vex(), bram(SAVE)]))
    expect(line).toHaveTextContent(
      /^Bram is asked for a Dexterity saving throw\.$/,
    )
    rerender(strip([vex(), bram(SAVE, TURN)]))
    expect(line).toHaveTextContent(/^Bram’s turn\.$/)
    rerender(strip([vex(), bram()]))
    expect(line).toBeEmptyDOMElement()
  })

  it('says a link gone, the strip gone with the last, its line kept', () => {
    const { rerender } = render(strip([bram()]))
    const line = live()

    rerender(strip([]))
    expect(screen.queryByRole('navigation')).toBeNull()
    expect(live()).toBe(line)
    expect(line).toHaveTextContent(/^Bram was taken back\.$/)
  })

  // As the combat tracker's live lines: once said, cleared, so that a screen reader reading through
  // the page doesn't hear it again where it stays.
  describe('a while after', () => {
    beforeEach(() => jest.useFakeTimers())
    afterEach(() => jest.useRealTimers())

    it('clears what it said, and says nothing again as the view is read again', () => {
      const { rerender } = render(strip([vex(), bram()]))
      const line = live()

      rerender(strip([vex()]))
      expect(line).toHaveTextContent(/^Bram was taken back\.$/)
      act(() => jest.advanceTimersByTime(5999))
      expect(line).toHaveTextContent(/^Bram was taken back\.$/)
      act(() => jest.advanceTimersByTime(1))
      expect(line).toBeEmptyDOMElement()

      rerender(strip([vex()]))
      expect(line).toBeEmptyDOMElement()
    })

    it('keeps a new sentence its own while, not cleared when the one before it would have been', () => {
      const { rerender } = render(strip([vex(), bram()]))
      const line = live()

      rerender(strip([vex(), bram(SAVE)]))
      act(() => jest.advanceTimersByTime(3000))
      rerender(strip([vex(), bram(SAVE, TURN)]))
      expect(line).toHaveTextContent(/^Bram’s turn\.$/)
      // 6000 ms after the first was said: the second, said 3000 ms ago, stays.
      act(() => jest.advanceTimersByTime(3000))
      expect(line).toHaveTextContent(/^Bram’s turn\.$/)
      act(() => jest.advanceTimersByTime(2999))
      expect(line).toHaveTextContent(/^Bram’s turn\.$/)
      act(() => jest.advanceTimersByTime(1))
      expect(line).toBeEmptyDOMElement()
    })
  })
})

describe('focus after a switch (choice 5)', () => {
  it('focuses the link back to the page switched from, once, as it mounts', () => {
    sessionStorage.setItem(SWITCHED_FROM_KEY, 'char-bram')
    const { rerender } = render(strip([vex(), bram()]))

    const back = screen.getByRole('link', { name: 'Bram, lent to you' })
    expect(back).toHaveFocus()
    expect(sessionStorage.getItem(SWITCHED_FROM_KEY)).toBeNull()
    act(() => back.blur())
    rerender(strip([vex(), bram(TURN)]))
    expect(back).not.toHaveFocus()
  })

  it("notes the page's character as a link is followed", () => {
    render(strip([vex()]))

    fireEvent.click(screen.getByRole('link'))
    expect(sessionStorage.getItem(SWITCHED_FROM_KEY)).toBe('char-thorin')
  })

  it.each([
    ['Ctrl', { ctrlKey: true }],
    ['Cmd', { metaKey: true }],
    ['Shift', { shiftKey: true }],
    ['Alt', { altKey: true }],
    ['the middle button', { button: 1 }],
  ])(
    'notes nothing as a link is opened elsewhere, by a click with %s, as this tab stays',
    (_, click) => {
      render(strip([vex()]))

      fireEvent.click(screen.getByRole('link'), click)
      expect(sessionStorage.getItem(SWITCHED_FROM_KEY)).toBeNull()
    },
  )

  it.each([
    [
      'the tab’s storage refuses each read and write',
      () => [
        jest.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked),
        jest.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked),
      ],
    ],
    [
      'the tab refuses its storage whole, as a browser blocking site data does',
      () => [
        jest
          .spyOn(globalThis, 'sessionStorage', 'get')
          .mockImplementation(blocked),
      ],
    ],
  ])('throws nothing where %s, focus left where it was', (_, refuse) => {
    const spies = refuse()
    try {
      render(strip([vex(), bram()]))
      expect(document.body).toHaveFocus()
      expect(() =>
        fireEvent.click(screen.getAllByRole('link')[0]),
      ).not.toThrow()
    } finally {
      for (const spy of spies) spy.mockRestore()
    }
  })
})

describe('its fades', () => {
  it('fades an edge a link runs past, and as the row is scrolled, the other', () => {
    render(strip([vex(), bram()]))

    const row = screen.getByRole('list')
    const [first, last] = [...row.children] as HTMLElement[]
    // As a browser lays out two links in a row narrower than both.
    const place = (element: HTMLElement, fields: Record<string, number>) => {
      for (const [name, value] of Object.entries(fields)) {
        Object.defineProperty(element, name, { configurable: true, value })
      }
    }
    place(row, { clientWidth: 200, scrollLeft: 0 })
    place(first, { offsetLeft: 12, offsetWidth: 176 })
    place(last, { offsetLeft: 194, offsetWidth: 176 })
    const fades = () =>
      [...row.parentElement!.querySelectorAll('.pointer-events-none')].map(
        fade => (fade.classList.contains('left-0') ? 'left' : 'right'),
      )

    fireEvent.scroll(row)
    expect(fades()).toEqual(['right'])
    place(row, { scrollLeft: 170 })
    fireEvent.scroll(row)
    expect(fades()).toEqual(['left'])
  })
})
