import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useNoRepeat } from './use-no-repeat'
import { ReorderRow } from '@/components/sortable/reorder-row'

/** Told of each press, by the words on what was pressed. */
const pressed = jest.fn()
const goTo = (name: string) => screen.getByRole('button', { name }).focus()

/**
 * A sheet whose number opens a dialog, which takes focus, and gives it back as someone's chosen in
 * it; with the rest of what Enter may be held on there, in that dialog, or in a menu beside them.
 */
function Page() {
  useNoRepeat()
  const button = (name: string, onPress?: () => void) => (
    <button
      type='button'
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
        <ReorderRow
          name='Bless'
          index={1}
          handles={{
            dragging: false,
            grip: {
              'data-grip': 'bless',
              onPointerDown: jest.fn(),
              onKeyDown: jest.fn(),
            },
            up: () => pressed('Move Bless up'),
            down: jest.fn(),
            first: false,
            last: false,
          }}
        >
          Bless
        </ReorderRow>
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
          {button('Choose', () => screen.getByRole('switch').focus())}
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

/** Holds Enter on the thing of this name, which has focus, until it has repeated five times. */
const hold = async (user: ReturnType<typeof userEvent.setup>, name: string) => {
  const { getByRole } = screen
  getByRole(name === 'Search' ? 'textbox' : 'button', { name }).focus()
  await user.keyboard('{Enter>6/}')
}

/** Everything pressed, in order. */
const presses = () => pressed.mock.calls.map(([name]) => name)

describe('features/sheet/components/row-roll/use-no-repeat', () => {
  it.each([
    ['a button on the sheet once', 'Cast', 1],
    ['an arrow of Reorder’s there each time', 'Move Bless up', 6],
    ['a text box there each time', 'Search', 6],
    ['a number’s plus in a dialog over it each time', 'One die more', 6],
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

  it('has each press of its own count', async () => {
    const user = userEvent.setup()
    render(<Page />)
    goTo('Cast at')
    await user.keyboard('{Enter}{Enter}{Enter}')
    expect(presses()).toEqual(['Cast at', 'Goblin', 'Cast at'])
  })
})
