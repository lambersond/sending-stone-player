import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useNoRepeat } from './use-no-repeat'
import type { ComponentProps } from 'react'

/** Told of each press, by the words on what was pressed. */
const pressed = jest.fn()
const goTo = (name: string) => screen.getByRole('button', { name }).focus()

/**
 * A sheet whose number opens a dialog, which takes focus, and gives it back as someone's chosen in
 * it; with the rest of what Enter may be held on there, in that dialog, or in a menu beside them.
 */
function Page() {
  useNoRepeat()
  const button = (
    name: string,
    onPress?: () => void,
    fields?: Pick<ComponentProps<'button'>, 'role' | 'aria-expanded'>,
  ) => (
    <button
      type='button'
      {...fields}
      onClick={() => {
        pressed(name)
        onPress?.()
      }}
    >
      {name}
    </button>
  )
  return (
    <>
      <div data-sheet>
        {button('Cast')}
        {button('Cast at', () => goTo('Goblin'))}
        <details>
          <summary>Rope</summary>
        </details>
        <form
          onSubmit={event => {
            event.preventDefault()
            pressed('Search')
          }}
        >
          <input aria-label='Search' />
        </form>
        <dialog open>
          {button('Goblin', () => goTo('Cast at'))}
          {button('One die more')}
          {button('Vex', undefined, { role: 'checkbox' })}
          {button('Ablaze', undefined, { role: 'switch' })}
          {button('More', undefined, { 'aria-expanded': false })}
          <details>
            <summary>Fireball</summary>
          </details>
          {button('Choose', () =>
            screen.getByRole('switch', { name: 'Spend' }).focus(),
          )}
          <input
            type='checkbox'
            role='switch'
            aria-label='Spend'
            onKeyDown={() => pressed('Spend')}
          />
        </dialog>
      </div>
      {button('One use more')}
    </>
  )
}

/** What isn't a button there, by its name. */
const ROLES: Record<string, string> = {
  Search: 'textbox',
  Vex: 'checkbox',
  Ablaze: 'switch',
}

/** Holds Enter on the thing of this name, which has focus, until it has repeated five times. */
const hold = async (user: ReturnType<typeof userEvent.setup>, name: string) => {
  screen.getByRole(ROLES[name] ?? 'button', { name }).focus()
  await user.keyboard('{Enter>6/}')
}

/** Everything pressed, in order. */
const presses = () => pressed.mock.calls.map(([name]) => name)

describe('features/sheet/components/row-roll/use-no-repeat', () => {
  it.each([
    ['a button on the sheet once', 'Cast', 1],
    ['a text box there each time', 'Search', 6],
    ['a box to tick in a dialog over it once', 'Vex', 1],
    ['a switch there once', 'Ablaze', 1],
    ['what opens and closes there once', 'More', 1],
    ['a number’s plus there each time', 'One die more', 6],
    ['a number’s plus in a menu each time', 'One use more', 6],
  ])('has Enter held down press %s', async (_name, name, times) => {
    const user = userEvent.setup()
    render(<Page />)
    await hold(user, name)
    expect(presses()).toEqual(Array.from({ length: times }, () => name))
  })

  it.each([
    ['the dialog its press opened', 'Cast at'],
    ['the sheet, given back as a dialog is answered', 'Goblin'],
    ['a switch', 'Choose'],
  ])('has it press nothing once focus has gone to %s', async (_name, name) => {
    const user = userEvent.setup()
    render(<Page />)
    await hold(user, name)
    expect(presses()).toEqual([name])
  })

  // A browser's Enter clicks a row that's a summary, as it does a button; user-event's doesn't.
  it.each([
    ['a row', 'Rope'],
    ['one in a dialog over the sheet', 'Fireball'],
  ])('has it open %s once, and never close it again', (_name, name) => {
    render(<Page />)
    const row = screen.getByText(name)
    expect(fireEvent.keyDown(row, { key: 'Enter' })).toBe(true)
    expect(fireEvent.keyDown(row, { key: 'Enter', repeat: true })).toBe(false)
  })

  it('leaves another key held down alone, as an arrow that scrolls the sheet', () => {
    render(<Page />)
    const held = { key: 'ArrowDown', repeat: true }
    expect(fireEvent.keyDown(screen.getByText('Cast'), held)).toBe(true)
  })

  it('has each press of its own count', async () => {
    const user = userEvent.setup()
    render(<Page />)
    goTo('Cast at')
    await user.keyboard('{Enter}{Enter}{Enter}')
    expect(presses()).toEqual(['Cast at', 'Goblin', 'Cast at'])
  })
})
