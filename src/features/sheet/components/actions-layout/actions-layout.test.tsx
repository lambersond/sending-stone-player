import { useState } from 'react'
import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LAYOUTS } from './constants'
import { LayoutPicker } from './layout-picker'
import { LAYOUT_KEY, useActionsLayout } from './use-actions-layout'
import type { Layout } from './types'

const ids = (layouts: typeof LAYOUTS) => layouts.map(({ id }) => id)

/** The layouts but these. */
const without = (...left: Layout[]) =>
  LAYOUTS.filter(({ id }) => !left.includes(id))

/** A layout's radio, by its label. */
const radio = (name: string) => screen.getByRole('radio', { name })

/** The layouts that are a Tab stop, by label. */
const stops = () =>
  screen
    .getAllByRole('radio')
    .filter(choice => choice.tabIndex === 0)
    .map(choice => choice.textContent)

/**
 * The picker between two other controls, the layout kept as the sheet keeps it, each choice told
 * `onChange`.
 */
function Between({
  layouts = LAYOUTS,
  initial,
  onChange,
}: Readonly<{
  layouts?: typeof LAYOUTS
  initial: Layout
  onChange: (layout: Layout) => void
}>) {
  const [layout, setLayout] = useState(initial)
  return (
    <>
      <button type='button'>Before</button>
      <LayoutPicker
        layouts={layouts}
        layout={layout}
        onChange={next => {
          setLayout(next)
          onChange(next)
        }}
      />
      <button type='button'>After</button>
    </>
  )
}

describe('components/character-sheet/actions-layout', () => {
  afterEach(() => localStorage.clear())

  it.each([
    [0, ['list']],
    [575, ['list']],
    [576, ['list', 'table']],
    [719, ['list', 'table']],
    [720, ['list', 'columns', 'table']],
  ])('offers at %i pixels %j', (width, offered) => {
    const { result } = renderHook(() => useActionsLayout(width))

    expect(ids(result.current.offered)).toEqual(offered)
    expect(result.current.layout).toBe('list')
  })

  it('shows the layout this browser chose, and keeps a choice', () => {
    localStorage.setItem(LAYOUT_KEY, 'columns')
    const { result } = renderHook(() => useActionsLayout(800))
    expect(result.current.layout).toBe('columns')

    act(() => result.current.choose('table'))

    expect(result.current.layout).toBe('table')
    expect(localStorage.getItem('sending-stone:actions-layout')).toBe('table')
  })

  it.each([
    [390, 'table'],
    [640, 'columns'],
  ])(
    "lists the actions at %i pixels, where %s doesn't fit, keeping it chosen for a wider sheet",
    (width, chosen) => {
      localStorage.setItem(LAYOUT_KEY, chosen)
      const { result, rerender } = renderHook(useActionsLayout, {
        initialProps: width,
      })

      expect(result.current.layout).toBe('list')
      expect(localStorage.getItem(LAYOUT_KEY)).toBe(chosen)

      rerender(844)
      expect(result.current.layout).toBe(chosen)
    },
  )

  it('lists the actions for a layout this browser kept that the app no longer has', () => {
    localStorage.setItem(LAYOUT_KEY, 'grid')
    const { result } = renderHook(() => useActionsLayout(800))

    expect(result.current.layout).toBe('list')
  })

  it('picks a layout from those offered, checked while chosen', async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    render(
      <LayoutPicker
        layouts={without('columns')}
        layout='list'
        onChange={onChange}
      />,
    )

    const picker = screen.getByRole('radiogroup', { name: 'Actions layout' })
    expect(
      [...picker.querySelectorAll<HTMLElement>('[role="radio"]')].map(
        choice => [
          choice.textContent,
          choice.getAttribute('aria-checked'),
          choice.tabIndex,
        ],
      ),
    ).toEqual([
      ['List', 'true', 0],
      ['Table', 'false', -1],
    ])
    await user.click(radio('Table'))

    expect(onChange).toHaveBeenCalledWith('table')
  })

  it('is one Tab stop, on the layout chosen, and Tab leaves the group', async () => {
    const user = userEvent.setup()
    render(<Between initial='columns' onChange={jest.fn()} />)
    expect(stops()).toEqual(['Columns'])

    await user.click(screen.getByRole('button', { name: 'Before' }))
    await user.tab()
    expect(radio('Columns')).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()
    await user.tab({ shift: true })
    expect(radio('Columns')).toHaveFocus()
  })

  it("gives the stop to the first offered where the layout given isn't among them", () => {
    render(
      <LayoutPicker
        layouts={without('columns')}
        layout='columns'
        onChange={jest.fn()}
      />,
    )

    expect(stops()).toEqual(['List'])
    expect(screen.queryByRole('radio', { checked: true })).toBeNull()
  })

  it.each<[string, Layout, string, string, Layout[]]>([
    ['Right the next layout', 'list', '{ArrowRight}', 'Columns', []],
    ['Down the next layout', 'list', '{ArrowDown}', 'Columns', []],
    [
      'Left the one before, wrapping to the last',
      'list',
      '{ArrowLeft}',
      'Table',
      [],
    ],
    ['Up the one before', 'columns', '{ArrowUp}', 'List', []],
    [
      'Right the next, wrapping to the first',
      'table',
      '{ArrowRight}',
      'List',
      [],
    ],
    [
      'Right the next offered, Columns not offered',
      'list',
      '{ArrowRight}',
      'Table',
      ['columns'],
    ],
  ])(
    'chooses with %s, and moves focus to it',
    async (_, initial, key, to, left) => {
      const user = userEvent.setup()
      const onChange = jest.fn()
      render(
        <Between
          layouts={without(...left)}
          initial={initial}
          onChange={onChange}
        />,
      )
      const from = screen.getByRole('radio', { checked: true })

      await user.click(screen.getByRole('button', { name: 'Before' }))
      await user.tab()
      expect(from).toHaveFocus()
      await user.keyboard(key)

      expect(onChange).toHaveBeenCalledTimes(1)
      expect(onChange).toHaveBeenCalledWith(to.toLowerCase())
      expect(radio(to)).toHaveFocus()
      expect(radio(to)).toBeChecked()
      expect(stops()).toEqual([to])
      expect(from).not.toBeChecked()
      expect(from.tabIndex).toBe(-1)
    },
  )

  it('keeps an arrow from scrolling, and leaves other keys be', () => {
    const onChange = jest.fn()
    render(<LayoutPicker layouts={LAYOUTS} layout='list' onChange={onChange} />)

    // fireEvent answers false where the key's default was prevented.
    expect(fireEvent.keyDown(radio('List'), { key: 'ArrowDown' })).toBe(false)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(fireEvent.keyDown(radio('List'), { key: 'a' })).toBe(true)
    expect(fireEvent.keyDown(radio('List'), { key: 'Tab' })).toBe(true)
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('leaves an arrow with Alt, Ctrl or Cmd held to the browser (item 152)', () => {
    const onChange = jest.fn()
    render(<Between initial='columns' onChange={onChange} />)
    radio('Columns').focus()

    for (const held of ['altKey', 'ctrlKey', 'metaKey']) {
      for (const key of ['ArrowLeft', 'ArrowRight']) {
        // True: the key's default, such as Back for Alt+Left, isn't prevented.
        expect(fireEvent.keyDown(radio('Columns'), { key, [held]: true })).toBe(
          true,
        )
      }
    }
    expect(onChange).not.toHaveBeenCalled()
    expect(radio('Columns')).toBeChecked()
    expect(radio('Columns')).toHaveFocus()
  })
})
