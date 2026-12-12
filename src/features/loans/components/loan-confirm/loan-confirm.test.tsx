import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LoanConfirm } from './loan-confirm'

// jsdom shows a dialog without focusing anything in it. A browser's showModal() runs the dialog's
// focusing steps, focusing its first control, here the header's Close: stood in for here.
class FocusingDialog extends HTMLDialogElement {
  override showModal() {
    this.open = true
    this.querySelector<HTMLElement>('button, a[href], input, summary')?.focus()
  }
}
const showModal = HTMLDialogElement.prototype.showModal
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = FocusingDialog.prototype.showModal
})
afterAll(() => {
  HTMLDialogElement.prototype.showModal = showModal
})

/**
 * A confirm in the plain colours, not the danger ones (choice 12): nothing is lost that the
 * Gamemaster can't lend again.
 */
const expectPlain = (confirm: HTMLElement) => {
  expect(confirm).toHaveClass('bg-primary', 'text-on-primary')
  expect(confirm).not.toHaveClass('bg-danger')
}

/** Give back Thorin, asked, with what its owner is told. */
const renderConfirm = (open = true) => {
  const onClose = jest.fn()
  const onConfirm = jest.fn(async () => {})
  render(
    <LoanConfirm
      name='Thorin'
      open={open}
      onClose={onClose}
      onConfirm={onConfirm}
    />,
  )
  return { onClose, onConfirm }
}

describe('loans/components/loan-confirm (item 107)', () => {
  it('asks first, in its own words, on Cancel, so Enter keeps Thorin, in the plain colours', () => {
    renderConfirm()

    const dialog = screen.getByRole('dialog', { name: 'Give back Thorin?' })
    expect(
      within(dialog).getByText(
        'You stop playing Thorin. Your Gamemaster can lend Thorin to you again.',
      ),
    ).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus()
    expectPlain(within(dialog).getByRole('button', { name: 'Give back' }))
  })

  it('gives back once on its confirm, then closes', async () => {
    const user = userEvent.setup()
    const { onClose, onConfirm } = renderConfirm()

    await user.click(screen.getByRole('button', { name: 'Give back' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('gives back nothing on Cancel', async () => {
    const user = userEvent.setup()
    const { onClose, onConfirm } = renderConfirm()

    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onConfirm).not.toHaveBeenCalled()
  })

  it('is not there until its owner opens it', () => {
    renderConfirm(false)

    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

describe('loans/components/loan-confirm, its player’s Take back (item 107)', () => {
  it('asks first in Take back’s own words, naming the player by their character, on Cancel, in the plain colours, and takes back once on its confirm', async () => {
    const user = userEvent.setup()
    const onClose = jest.fn()
    const onConfirm = jest.fn(async () => {})
    render(
      <LoanConfirm
        name='Thorin'
        guest='Vex'
        open
        onClose={onClose}
        onConfirm={onConfirm}
      />,
    )

    const dialog = screen.getByRole('dialog', { name: 'Take back Thorin?' })
    expect(
      within(dialog).getByText(
        'Vex’s player stops playing Thorin. Rolls they’ve sent that haven’t reached your Gamemaster’s game yet are dropped.',
      ),
    ).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus()
    expect(
      within(dialog).queryByRole('button', { name: 'Give back' }),
    ).toBeNull()
    expectPlain(within(dialog).getByRole('button', { name: 'Take back' }))

    await user.click(within(dialog).getByRole('button', { name: 'Take back' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
