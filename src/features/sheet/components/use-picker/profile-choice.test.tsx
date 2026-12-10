import { useState } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ProfileChoice } from './profile-choice'
import type { ProfileOption } from './types'

/** Five creatures, more than a row of chips holds, so listed one under another. */
const FIVE: ProfileOption[] = [
  { id: 'bat', name: 'Bat' },
  { id: 'cat', name: 'Cat' },
  { id: 'crab', name: 'Crab' },
  { id: 'frog', name: 'Frog' },
  { id: 'owl', name: 'Owl', label: 'Owl, flies' },
]

/** The list as a picker keeps it, the creature chosen made as it's chosen, then another control. */
function Choice({ initial }: Readonly<{ initial?: string }>) {
  const [chosen, setChosen] = useState(initial)
  return (
    <>
      <ProfileChoice
        label='Creature'
        empty='It can’t summon anything at this level.'
        profiles={FIVE}
        chosen={chosen}
        onChoose={setChosen}
      />
      <button type='button'>After</button>
    </>
  )
}

const radio = (name: string) => screen.getByRole('radio', { name })

describe('components/character-sheet/use-picker/profile-choice', () => {
  it('lists five or more as one Tab stop, on the chosen, Down choosing and focusing the next, wrapping', async () => {
    const user = userEvent.setup()
    render(<Choice initial='frog' />)
    expect(screen.getByRole('radiogroup', { name: 'Creature' })).toBeVisible()
    expect(
      screen
        .getAllByRole('radio')
        .filter(each => each.tabIndex === 0)
        .map(each => each.getAttribute('aria-label')),
    ).toEqual(['Frog'])

    await user.tab()
    expect(radio('Frog')).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(radio('Owl, flies')).toHaveFocus()
    expect(radio('Owl, flies')).toHaveAttribute('aria-checked', 'true')
    await user.keyboard('{ArrowDown}')
    expect(radio('Bat')).toHaveFocus()
    expect(radio('Bat')).toHaveAttribute('aria-checked', 'true')
    expect(radio('Owl, flies')).toHaveAttribute('aria-checked', 'false')
    await user.keyboard('{ArrowUp}')
    expect(radio('Owl, flies')).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()
  })

  it('makes the first the stop where none is chosen', async () => {
    const user = userEvent.setup()
    render(<Choice />)
    await user.tab()
    expect(radio('Bat')).toHaveFocus()
    expect(radio('Bat')).toHaveAttribute('aria-checked', 'false')
    await user.keyboard('{ArrowRight}')
    expect(radio('Cat')).toHaveFocus()
    expect(radio('Cat')).toHaveAttribute('aria-checked', 'true')
  })

  it('leaves an arrow with Alt, Ctrl or Cmd held to the browser (item 152)', () => {
    const onChoose = jest.fn()
    render(
      <ProfileChoice
        label='Creature'
        empty='It can’t summon anything at this level.'
        profiles={FIVE}
        chosen='frog'
        onChoose={onChoose}
      />,
    )
    act(() => radio('Frog').focus())

    for (const held of ['altKey', 'ctrlKey', 'metaKey']) {
      for (const key of ['ArrowUp', 'ArrowDown']) {
        // True: the key's default isn't prevented.
        expect(fireEvent.keyDown(radio('Frog'), { key, [held]: true })).toBe(
          true,
        )
      }
    }
    expect(onChoose).not.toHaveBeenCalled()
    expect(radio('Frog')).toHaveAttribute('aria-checked', 'true')
    expect(radio('Frog')).toHaveFocus()
  })
})
