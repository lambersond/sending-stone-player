import { useRef } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { usePageHeld } from './use-page-held'

/** A tab: two favorites, and beneath them a heading, a row, and one in a table. */
function Page({ gone = false }: Readonly<{ gone?: boolean }>) {
  const own = useRef<HTMLElement>(null)
  usePageHeld(own)
  return (
    <div data-scroller data-testid='page'>
      <section ref={own} data-testid='favorites'>
        <ul>
          <li>
            <button type='button'>Favorite</button>
          </li>
        </ul>
      </section>
      <button type='button'>Heading</button>
      <ul>
        {!gone && (
          <li>
            <button type='button'>Row</button>
          </li>
        )}
      </ul>
      <table>
        <tbody>
          <tr>
            <td>
              <button type='button'>In a table</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

/** How tall the favorites are, or 0 where they're hidden with the page. */
let tall: number
/** How much else there is between them and what's beneath. */
let between: number
/** How far down the window the page is. */
let head: number
/** Tells what watches the favorites' size that it's another. */
let resized: () => void
/** Draws them anew. */
let draw: (gone?: boolean) => void

const page = () => screen.getByTestId('page')
const button = (name: string) => screen.getByRole('button', { name })
const press = (name: string) => fireEvent.click(button(name))
const openMenu = (name: string) => fireEvent.contextMenu(button(name))
const scrollTo = (top: number) => {
  page().scrollTop = top
  fireEvent.scroll(page())
}
/** Has them so tall, as they're drawn anew, the row gone with that if told. */
const grow = (to: number, gone = false) => {
  tall = to
  draw(gone)
}

const Observer = globalThis.ResizeObserver
beforeEach(() => {
  tall = 200
  between = 0
  head = 110
  globalThis.ResizeObserver = jest.fn((callback: () => void) => ({
    observe: () => {
      resized = callback
    },
    disconnect: jest.fn(),
  })) as unknown as typeof ResizeObserver
  const { rerender } = render(<Page />)
  draw = gone => rerender(<Page gone={gone} />)
  // 600 pixels of the page in view, and each row lower in it as the favorites are taller, 100 more,
  // the last favorite's too, beneath the one that grows.
  const box = (y: number, height: number) =>
    tall ? new DOMRect(0, y, 390, height) : new DOMRect()
  jest.spyOn(page(), 'clientHeight', 'get').mockReturnValue(600)
  page().getBoundingClientRect = () => box(head, 600)
  jest
    .spyOn(screen.getByTestId('favorites'), 'offsetHeight', 'get')
    .mockImplementation(() => tall)
  for (const row of [
    button('Favorite').closest('li')!,
    button('Heading'),
    button('Row').closest('li')!,
    button('In a table').closest('tr')!,
  ]) {
    row.getBoundingClientRect = () =>
      row.isConnected
        ? box(head + tall + between + 100 - page().scrollTop, 40)
        : new DOMRect()
  }
  scrollTo(50)
})

afterEach(() => {
  jest.restoreAllMocks()
  globalThis.ResizeObserver = Observer
})

describe('features/sheet/components/favorites/use-page-held', () => {
  it.each([
    ['a row that was pressed', () => press('Row')],
    ['a row whose menu was opened', () => openMenu('Row')],
    ['a table’s', () => press('In a table')],
    ['a favorite beneath another', () => press('Favorite')],
    ['what’s in no row', () => press('Heading')],
    [
      'the last pressed, one before it gone',
      () => (press('Row'), draw(true), press('In a table')),
    ],
    ['one in view but for its top', () => (press('Row'), scrollTo(320))],
  ])('scrolls the page to hold %s, as they grow and shorten', (_, begin) => {
    begin()
    const at = page().scrollTop
    grow(246)
    expect(page().scrollTop).toBe(at + 46)
    scrollTo(300)
    grow(264)
    expect(page().scrollTop).toBe(318)
    grow(200)
    expect(page().scrollTop).toBe(254)
  })

  it.each<[string, () => void, boolean]>([
    ['nothing has been pressed', () => {}, false],
    ['the row pressed goes as they change', () => press('Row'), true],
    [
      'the row pressed is beneath its foot',
      () => {
        grow(700)
        scrollTo(400)
        press('Row')
        scrollTo(0)
      },
      false,
    ],
    [
      'the row pressed is above its top',
      () => {
        press('Row')
        scrollTo(400)
      },
      false,
    ],
  ])('leaves the page as it is where %s', (_, before, gone) => {
    before()
    const at = page().scrollTop
    grow(tall + 46, gone)
    expect(page().scrollTop).toBe(at)
  })

  it('counts what else moves the row as they change, the browser’s own hold and what’s between them, and nothing before', () => {
    press('Row')
    tall = 246
    page().scrollTop += 46
    draw()
    expect(page().scrollTop).toBe(96)
    // A line in a row between them goes, as they're no other size; and comes back as they grow.
    between = -40
    draw()
    between = 0
    grow(264)
    expect(page().scrollTop).toBe(154)
    // A banner above the page goes.
    head = 50
    grow(246)
    expect(page().scrollTop).toBe(136)
  })

  it('holds it as they change without being drawn anew, but not against a scroll since they were', () => {
    press('Row')
    tall = 246
    scrollTo(54)
    resized()
    expect(page().scrollTop).toBe(96)
    grow(264)
    page().scrollTop += 30
    resized()
    expect(page().scrollTop).toBe(144)
    grow(246)
    expect(page().scrollTop).toBe(126)
  })

  it('holds a row that was in view, though the page is made shorter as they grow, as by the banner of rolls', () => {
    scrollTo(0)
    press('Row')
    jest.spyOn(page(), 'clientHeight', 'get').mockReturnValue(290)
    grow(246)
    expect(page().scrollTop).toBe(46)
  })

  it('has the row where it was once the page is hidden and shown again', () => {
    press('Row')
    grow(0)
    grow(246)
    expect(page().scrollTop).toBe(96)
  })
})
