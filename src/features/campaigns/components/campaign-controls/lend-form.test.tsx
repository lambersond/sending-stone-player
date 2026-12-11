import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LendForm } from './lend-form'
import type { LendOffer } from '@/types/loans'

// jsdom shows a dialog without focusing anything in it. A browser's showModal() runs the dialog's
// focusing steps, focusing its first control, here the header's Close: stood in for here, so that
// where the form opens is its own doing.
class FocusingDialog extends HTMLDialogElement {
  override showModal() {
    this.open = true
    this.querySelector<HTMLElement>('button, input')?.focus()
  }
}
const showModal = HTMLDialogElement.prototype.showModal
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = FocusingDialog.prototype.showModal
})
afterAll(() => {
  HTMLDialogElement.prototype.showModal = showModal
})

const VEX: LendOffer = {
  characterId: 'char-vex',
  player: 'Bob',
  character: 'Vex',
  holds: [],
}
const BRAM: LendOffer = {
  characterId: 'char-bram',
  player: 'Carol',
  character: 'Bram',
  holds: [],
}

/** A lend answered when the test says, with the words it's given. */
const held = () => {
  let answer: ((words?: string) => void) | undefined
  const onLend = jest.fn(
    () =>
      new Promise<string | undefined>(resolve => {
        answer = resolve
      }),
  )
  return { onLend, answer: (words?: string) => answer?.(words) }
}

const renderForm = (
  offers: LendOffer[],
  onLend = jest.fn(async () => undefined as string | undefined),
) => {
  const onClose = jest.fn()
  render(
    <LendForm
      open
      onClose={onClose}
      name='Thorin'
      player='Alice Adventurer'
      offers={offers}
      onLend={onLend}
    />,
  )
  return { onClose, onLend, dialog: screen.getByRole('dialog') }
}

const lendButton = () => screen.getByRole('button', { name: 'Lend Thorin' })

describe('components/campaigns/lend-form (item 107)', () => {
  it('says what lending does, and asks who plays the character, each offered by account and character', () => {
    const { dialog } = renderForm([VEX, BRAM])

    expect(screen.getByRole('dialog', { name: 'Lend Thorin' })).toBe(dialog)
    // A sheet from the bottom of a phone, a dialog from `sm`.
    expect(dialog).toHaveClass(
      'max-sm:mt-auto',
      'max-sm:rounded-t-[20px]',
      'sm:max-w-160',
    )
    expect(dialog).toHaveTextContent(
      'Choose who plays Thorin for Alice Adventurer. They see everything Alice Adventurer sees at Thorin’s sheet, and can do everything there but delete Thorin or set up its cookbook, until one of you takes Thorin back. Their rolls are made in your game as Alice Adventurer’s.',
    )
    const question = within(dialog).getByRole('group', {
      name: 'Who plays Thorin?',
    })
    expect(
      within(question)
        .getAllByRole('radio')
        .map(radio => radio.closest('label')?.textContent),
    ).toEqual(['VBob as Vex', 'BCarol as Bram'])
    // One choice of the two, which the form can't be sent without.
    for (const radio of within(question).getAllByRole('radio')) {
      expect(radio).toHaveAttribute('name', 'guest')
      expect(radio).toBeRequired()
    }
    // The chooser's boxes.
    expect(question).toHaveClass('grid', 'gap-2')
    expect(
      within(question).getAllByRole('radio')[0].closest('label'),
    ).toHaveClass(
      'rounded-2xl',
      'border',
      'cursor-pointer',
      'has-checked:border-primary',
    )
  })

  it('has the only player offered chosen already, and opens on Lend (choice 11)', async () => {
    const user = userEvent.setup()
    const { onLend } = renderForm([VEX])

    expect(screen.getByRole('radio', { name: 'Bob as Vex' })).toBeChecked()
    expect(lendButton()).toBeEnabled()
    expect(lendButton()).toHaveFocus()
    // Which says whom it lends to, as nothing else said where it opens.
    expect(lendButton()).toHaveAccessibleDescription('Bob as Vex')

    await user.click(lendButton())
    expect(onLend).toHaveBeenCalledWith(VEX)
  })

  it('opens on the first player where there are more, Lend waiting until one is chosen', async () => {
    const user = userEvent.setup()
    const { onLend } = renderForm([VEX, BRAM])

    const radios = screen.getAllByRole('radio')
    expect(radios[0]).toHaveFocus()
    expect(radios.filter(radio => (radio as HTMLInputElement).checked)).toEqual(
      [],
    )
    expect(lendButton()).toBeDisabled()
    expect(lendButton()).not.toHaveAccessibleDescription()

    await user.click(screen.getByRole('radio', { name: 'Carol as Bram' }))
    // Focus stays where the choice was made.
    expect(screen.getByRole('radio', { name: 'Carol as Bram' })).toHaveFocus()
    expect(lendButton()).toBeEnabled()
    expect(lendButton()).toHaveAccessibleDescription('Carol as Bram')
    await user.click(lendButton())
    expect(onLend).toHaveBeenCalledTimes(1)
    expect(onLend).toHaveBeenCalledWith(BRAM)
  })

  it('says "Lending…" while it lends, with nothing in it to press', async () => {
    const user = userEvent.setup()
    const { onLend, answer } = held()
    renderForm([VEX, BRAM], onLend)

    await user.click(screen.getByRole('radio', { name: 'Bob as Vex' }))
    // Its hand, which a spinner takes the place of while it lends.
    expect(lendButton().querySelector('svg')).toHaveClass('lucide-hand-helping')
    await user.click(lendButton())
    const sending = screen.getByRole('button', { name: 'Lending…' })
    expect(sending).toBeDisabled()
    expect(sending.querySelectorAll('svg')).toHaveLength(1)
    expect(sending.querySelector('svg')).toHaveClass(
      'lucide-loader-circle',
      'animate-spin',
    )
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
    expect(
      screen.getByRole('group', { name: 'Who plays Thorin?' }),
    ).toBeDisabled()
    for (const radio of screen.getAllByRole('radio'))
      expect(radio).toBeDisabled()

    await act(async () => answer())
    expect(lendButton()).toBeEnabled()
    expect(lendButton().querySelector('svg')).toHaveClass('lucide-hand-helping')
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeEnabled()
  })

  it('says a refusal it can do something about, the form open to choose someone else', async () => {
    const user = userEvent.setup()
    const { onLend, answer } = held()
    const { onClose } = renderForm([VEX, BRAM], onLend)

    await user.click(screen.getByRole('radio', { name: 'Bob as Vex' }))
    await user.click(lendButton())
    await act(async () =>
      answer('Bob has left The Lonely Mountain. Choose someone else.'),
    )
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Bob has left The Lonely Mountain. Choose someone else.',
    )
    expect(screen.getByRole('alert')).toHaveClass('text-danger')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(onClose).not.toHaveBeenCalled()
    // Lend still says whom it would lend to: the player refused, still chosen.
    expect(lendButton()).toHaveAccessibleDescription('Bob as Vex')

    // Cleared as it lends again.
    await user.click(screen.getByRole('radio', { name: 'Carol as Bram' }))
    await user.click(lendButton())
    expect(screen.queryByRole('alert')).toBeNull()
    // Answered, as React holds every transition pending until each under way has ended.
    await act(async () => answer())
  })

  it('has focus go back to the first player after a refusal, to choose someone else', async () => {
    const user = userEvent.setup()
    const { onLend, answer } = held()
    renderForm([VEX, BRAM], onLend)

    await user.click(screen.getByRole('radio', { name: 'Carol as Bram' }))
    await user.click(lendButton())
    await act(async () =>
      answer('Carol has left The Lonely Mountain. Choose someone else.'),
    )
    expect(screen.getByRole('alert')).toBeInTheDocument()
    // Not left on Lend, which a browser takes focus from as it's disabled, leaving it on the page.
    expect(screen.getByRole('radio', { name: 'Bob as Vex' })).toHaveFocus()

    // Not as it's chosen afresh.
    await user.click(screen.getByRole('radio', { name: 'Carol as Bram' }))
    expect(screen.getByRole('radio', { name: 'Carol as Bram' })).toHaveFocus()
  })

  it('closes from Cancel and Escape, but not while it lends, keeping Escape from the browser then', async () => {
    const user = userEvent.setup()
    const { onLend, answer } = held()
    const { onClose, dialog } = renderForm([VEX], onLend)

    await user.click(lendButton())
    // The browser closes a dialog on Escape unless its key is cancelled, firing close.
    expect(fireEvent.keyDown(dialog, { key: 'Escape' })).toBe(false)
    fireEvent(dialog, new Event('close'))
    fireEvent.click(dialog)
    expect(onClose).not.toHaveBeenCalled()

    await act(async () => answer())
    expect(fireEvent.keyDown(dialog, { key: 'Escape' })).toBe(true)
    fireEvent(dialog, new Event('close'))
    expect(onClose).toHaveBeenCalledTimes(1)
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('says what a player offered plays for others already, on their right where both fit, else under them, their names kept whole', async () => {
    const user = userEvent.setup()
    renderForm([
      {
        ...VEX,
        holds: [
          { name: 'Bram', player: 'Carol' },
          { name: 'Gimli', player: 'Dain' },
        ],
      },
      BRAM,
    ])

    const [vex, bram] = screen
      .getAllByRole('radio')
      .map(radio => radio.closest('label') as HTMLElement)
    const words = within(vex).getByText(
      'Also playing Bram for Carol, Gimli for Dain',
    )
    expect(words).toHaveClass('text-xs', 'text-text-secondary')
    expect(within(bram).queryByText(/Also playing/)).toBeNull()
    // One box for the names and the words, which wraps the words under the names rather than
    // squeezing them: side by side in the row, the names, with no width of their own, had none
    // left on a phone, a letter to a line.
    const name = within(vex).getByText('Bob as Vex')
    expect(name.parentElement).toBe(words.parentElement)
    expect(name.parentElement).toHaveClass(
      'flex',
      'min-w-0',
      'flex-1',
      'flex-wrap',
      'justify-between',
    )
    expect(name).not.toHaveClass('flex-1')
    // Read apart, by a comma hidden from the eye, as Chromium names it too: shown, it stood
    // between the two in the row.
    expect(name.nextElementSibling).toHaveTextContent(/^,$/)
    expect(name.nextElementSibling).toHaveClass('sr-only')
    expect(
      screen.getByRole('radio', {
        name: 'Bob as Vex , Also playing Bram for Carol, Gimli for Dain',
      }),
    ).toBe(within(vex).getByRole('radio'))

    // Lend says whom it lends to by their names alone, without what they play for others.
    await user.click(within(vex).getByRole('radio'))
    expect(lendButton()).toHaveAccessibleDescription('Bob as Vex')
  })
})
