import { createRef, useState, type Ref } from 'react'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ChipRow } from './chip-row'
import type { ChipOption } from './types'

/** Four chips, the second not to be chosen, as a level with no slot left. */
const CHIPS: ChipOption[] = [
  { id: 'a', label: 'Alpha', name: 'Alpha', note: '2 left' },
  {
    id: 'b',
    label: 'Bravo',
    name: 'Bravo',
    note: '0 left',
    disabled: true,
  },
  { id: 'c', label: 'Charlie', name: 'Charlie' },
  { id: 'd', label: 'Delta', name: 'Delta' },
]

/** The same, the first not to be chosen. */
const FIRST_OUT: ChipOption[] = [
  { id: 'x', label: 'X-ray', name: 'X-ray', disabled: true },
  { id: 'a', label: 'Alpha', name: 'Alpha' },
  { id: 'c', label: 'Charlie', name: 'Charlie' },
]

/** A row as a picker keeps it, the chip chosen made as it's chosen, between two other controls. */
function Row({
  chips = CHIPS,
  initial,
  chosenRef,
  onChoose,
}: Readonly<{
  chips?: ChipOption[]
  initial?: string
  chosenRef?: Ref<HTMLElement>
  onChoose?: (id: string) => void
}>) {
  const [chosen, setChosen] = useState(initial)
  return (
    <>
      <button type='button'>Before</button>
      <ChipRow
        label='Cast at'
        chips={chips}
        chosen={chosen}
        onChoose={id => {
          setChosen(id)
          onChoose?.(id)
        }}
        chosenRef={chosenRef}
      />
      <button type='button'>After</button>
    </>
  )
}

const chip = (name: string) => screen.getByRole('radio', { name })

/** The chips that are a Tab stop, by name. */
const stops = () =>
  screen
    .getAllByRole('radio')
    .filter(radio => radio.tabIndex === 0)
    .map(radio => radio.getAttribute('aria-label'))

describe('components/character-sheet/use-picker/chip-row', () => {
  it('is a radio group named by its legend, each chip a radio saying what follows its name', () => {
    render(<Row initial='a' />)
    const row = screen.getByRole('radiogroup', { name: 'Cast at' })
    expect(row.tagName).toBe('FIELDSET')
    // Named by its legend's id too, which jsdom doesn't need, so the name holds in every engine.
    expect(row).toHaveAttribute(
      'aria-labelledby',
      row.querySelector('legend')!.id,
    )
    expect(
      within(row)
        .getAllByRole('radio')
        .map(radio => [
          radio.textContent,
          radio.getAttribute('aria-checked'),
          (radio as HTMLButtonElement).disabled,
        ]),
    ).toEqual([
      ['Alpha · 2 left', 'true', false],
      ['Bravo · 0 left', 'false', true],
      ['Charlie', 'false', false],
      ['Delta', 'false', false],
    ])
  })

  it('is one Tab stop, on the chosen chip, and Tab leaves the row', async () => {
    const user = userEvent.setup()
    render(<Row initial='c' />)
    expect(stops()).toEqual(['Charlie'])
    await user.click(screen.getByRole('button', { name: 'Before' }))
    await user.tab()
    expect(chip('Charlie')).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()
    await user.tab({ shift: true })
    expect(chip('Charlie')).toHaveFocus()
  })

  it.each([
    [
      'Right the next chip that can be chosen',
      'Alpha',
      '{ArrowRight}',
      'Charlie',
    ],
    [
      'Down the next chip that can be chosen',
      'Alpha',
      '{ArrowDown}',
      'Charlie',
    ],
    ['Right the next, wrapping to the first', 'Delta', '{ArrowRight}', 'Alpha'],
    [
      'Left the nearest before it that can be chosen',
      'Charlie',
      '{ArrowLeft}',
      'Alpha',
    ],
    [
      'Up the nearest before it that can be chosen',
      'Charlie',
      '{ArrowUp}',
      'Alpha',
    ],
    [
      'Left the one before, wrapping to the last',
      'Alpha',
      '{ArrowLeft}',
      'Delta',
    ],
  ])('chooses with %s, and moves focus to it', async (_, from, key, to) => {
    const user = userEvent.setup()
    const onChoose = jest.fn()
    const id = CHIPS.find(({ name }) => name === from)!.id
    render(<Row initial={id} onChoose={onChoose} />)
    await user.click(screen.getByRole('button', { name: 'Before' }))
    await user.tab()
    expect(chip(from)).toHaveFocus()
    await user.keyboard(key)
    expect(onChoose).toHaveBeenCalledTimes(1)
    expect(chip(to)).toHaveFocus()
    expect(chip(to)).toHaveAttribute('aria-checked', 'true')
    expect(chip(from)).toHaveAttribute('aria-checked', 'false')
    expect(stops()).toEqual([to])
  })

  it('leaves an arrow with Alt, Ctrl or Cmd held to the browser (item 152)', () => {
    const onChoose = jest.fn()
    render(<Row initial='c' onChoose={onChoose} />)
    act(() => chip('Charlie').focus())

    for (const held of ['altKey', 'ctrlKey', 'metaKey']) {
      for (const key of ['ArrowLeft', 'ArrowRight']) {
        // True: the key's default, such as Back for Alt+Left, isn't prevented.
        expect(fireEvent.keyDown(chip('Charlie'), { key, [held]: true })).toBe(
          true,
        )
      }
    }
    expect(onChoose).not.toHaveBeenCalled()
    expect(chip('Charlie')).toHaveAttribute('aria-checked', 'true')
    expect(chip('Charlie')).toHaveFocus()
  })

  it.each([
    ['nothing is chosen', undefined],
    ['the chosen chip can’t be', 'x'],
  ])(
    'makes the first chip that can be chosen the stop where %s, Right going on to the second',
    async (_, initial) => {
      const user = userEvent.setup()
      const onChoose = jest.fn()
      render(<Row chips={FIRST_OUT} initial={initial} onChoose={onChoose} />)
      expect(stops()).toEqual(['Alpha'])
      await user.click(screen.getByRole('button', { name: 'Before' }))
      await user.tab()
      expect(chip('Alpha')).toHaveFocus()
      expect(chip('Alpha')).toHaveAttribute('aria-checked', 'false')
      await user.keyboard('{ArrowRight}')
      expect(onChoose).toHaveBeenCalledWith('c')
      expect(chip('Charlie')).toHaveFocus()
    },
  )

  it('still chooses by Space, a click or Enter', async () => {
    const user = userEvent.setup()
    const onChoose = jest.fn()
    render(<Row chips={FIRST_OUT} onChoose={onChoose} />)
    await user.click(screen.getByRole('button', { name: 'Before' }))
    await user.tab()
    await user.keyboard(' ')
    expect(onChoose).toHaveBeenLastCalledWith('a')
    expect(chip('Alpha')).toHaveAttribute('aria-checked', 'true')
    await user.click(chip('Charlie'))
    expect(onChoose).toHaveBeenLastCalledWith('c')
    expect(chip('Charlie')).toHaveAttribute('aria-checked', 'true')
    expect(stops()).toEqual(['Charlie'])
    act(() => chip('Alpha').focus())
    await user.keyboard('{Enter}')
    expect(onChoose).toHaveBeenLastCalledWith('a')
    expect(onChoose).toHaveBeenCalledTimes(3)
  })

  it.each([
    ['the chosen chip', 'c', 'Charlie'],
    ['the first that can be chosen, with nothing chosen', undefined, 'Alpha'],
  ])('lands its chosenRef on the stop: %s', (_, initial, name) => {
    const ref = createRef<HTMLElement>()
    render(<Row chips={FIRST_OUT} initial={initial} chosenRef={ref} />)
    expect(ref.current).toBe(chip(name))
  })
})
