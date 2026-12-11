import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LentOutNote } from './lent-out-note'

// The line on Alice's page for Thorin while the Gamemaster has lent him to Bob, who plays Vex
// (item 107, P5).

describe('components/lent-out-note', () => {
  it('says who plays the character, by their character, lent by the Gamemaster, as a status so that a loan made meanwhile is said', () => {
    render(<LentOutNote guest='Vex' name='Thorin' onTakeBack={jest.fn()} />)

    const note = screen.getByRole('status')
    expect(note).toHaveTextContent(
      /^Vex’s player is playing Thorin for you, lent by your Gamemaster\.Take back$/,
    )
    // In the Gamemaster's note's box, in the primary colours.
    expect(note).toHaveClass('border-b', 'border-primary/30', 'bg-primary/5')
  })

  it('draws a hand, then the line taking the room Take back leaves, as Wild Shape’s ended banner lays out', () => {
    render(<LentOutNote guest='Vex' name='Thorin' onTakeBack={jest.fn()} />)

    const note = screen.getByRole('status')
    expect(note).toHaveClass('flex', 'items-start', 'gap-2')
    const [hand, line, button] = note.children
    expect(hand).toHaveClass('lucide-hand-helping', 'text-primary-text')
    expect(hand).toHaveAttribute('aria-hidden', 'true')
    expect(line).toHaveTextContent(
      'Vex’s player is playing Thorin for you, lent by your Gamemaster.',
    )
    expect(line).toHaveClass(
      'min-w-0',
      'flex-1',
      'text-pretty',
      'wrap-break-word',
    )
    expect(button).toHaveTextContent(/^Take back$/)
  })

  it('offers Take back, described by the line, opening a dialog once a click asks', async () => {
    const user = userEvent.setup()
    const onTakeBack = jest.fn()
    render(<LentOutNote guest='Vex' name='Thorin' onTakeBack={onTakeBack} />)

    const button = screen.getByRole('button', { name: 'Take back' })
    expect(button).toHaveAttribute('aria-haspopup', 'dialog')
    expect(button).toHaveAccessibleDescription(
      'Vex’s player is playing Thorin for you, lent by your Gamemaster.',
    )
    expect(onTakeBack).not.toHaveBeenCalled()
    await user.click(button)
    expect(onTakeBack).toHaveBeenCalledTimes(1)
  })
})
