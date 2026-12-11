import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CharacterList } from './character-list'
import type { HeldLoan, ListedCharacter } from '@/types/loans'

const characters: ListedCharacter[] = [
  {
    id: 'char-1',
    name: 'Thorin',
    gameUrl: 'https://my-game.forge-vtt.com',
    campaignTitle: 'The Lonely Mountain',
    campaignId: 'c1',
    actorId: 'actor-thorin',
    held: [],
  },
  {
    id: 'char-2',
    name: 'Vex',
    gameUrl: 'https://other.forge-vtt.com',
    campaignTitle: '',
    campaignId: null,
    actorId: null,
    held: [],
  },
]

/** A character of Erebor lent to Bob through his own Vex (item 107), by its loan. */
const lent = (id: string, name: string, loanId: string): HeldLoan => ({
  id,
  name,
  gameUrl: 'https://erebor.forge-vtt.com',
  campaignTitle: 'Erebor',
  campaignId: 'c2',
  actorId: `actor-${id}`,
  loanId,
})

/** Bob's characters: Ada, then Vex, through whom Thorin and Bram are lent to him. */
const bobs = (held: HeldLoan[]): ListedCharacter[] => [
  { ...characters[0], id: 'char-ada', name: 'Ada' },
  { ...characters[1], id: 'char-vex', campaignTitle: 'Erebor', held },
]
const THORIN = lent('char-thorin', 'Thorin', 'loan-1')
const BRAM = lent('char-bram', 'Bram', 'loan-2')

describe('components/character-list', () => {
  it('links each character to its page', () => {
    render(
      <CharacterList
        characters={characters}
        onRemove={jest.fn()}
        giveBack={jest.fn()}
      />,
    )

    expect(screen.getByRole('link', { name: /Thorin/ })).toHaveAttribute(
      'href',
      '/characters/char-1',
    )
    expect(screen.getByRole('link', { name: /Vex/ })).toHaveAttribute(
      'href',
      '/characters/char-2',
    )
    expect(
      screen.getByText('The Lonely Mountain · my-game.forge-vtt.com'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('No campaign · other.forge-vtt.com'),
    ).toBeInTheDocument()
  })

  it('deletes a character, after asking', async () => {
    const removal = Promise.withResolvers<void>()
    const onRemove = jest.fn(() => removal.promise)
    const user = userEvent.setup()
    render(
      <CharacterList
        characters={characters}
        onRemove={onRemove}
        giveBack={jest.fn()}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Delete Vex' }))
    const dialog = screen.getByRole('dialog', { name: 'Delete Vex?' })
    expect(dialog).toHaveTextContent('You stop following your campaign as Vex')
    expect(onRemove).not.toHaveBeenCalled()

    const confirm = within(dialog).getByRole('button', { name: 'Delete' })
    await user.click(confirm)
    expect(onRemove).toHaveBeenCalledWith('char-2')
    expect(confirm).toBeDisabled()

    removal.resolve()
    await waitFor(() => expect(dialog).not.toHaveAttribute('open'))
  })
})

describe('components/character-list, characters lent to the player (item 107)', () => {
  it('lists those lent through each of their own characters right after it', () => {
    render(
      <CharacterList
        characters={bobs([THORIN, BRAM])}
        onRemove={jest.fn()}
        giveBack={jest.fn()}
      />,
    )

    // Each row's link, in order: their own Ada and Vex, then those lent through Vex, by name.
    expect(
      screen
        .getAllByRole('listitem')
        .map(row => within(row).getAllByRole('link')[0].getAttribute('href')),
    ).toEqual([
      '/characters/char-ada',
      '/characters/char-vex',
      '/characters/char-bram',
      '/characters/char-thorin',
    ])
  })

  it('draws a lent character’s row with the Lent pill, said as lent to them, its line, and Give back, with no Delete', () => {
    render(
      <CharacterList
        characters={bobs([THORIN])}
        onRemove={jest.fn()}
        giveBack={jest.fn()}
      />,
    )

    const link = screen.getByRole('link', { name: /^Thorin Lent to you/ })
    expect(link).toHaveAttribute('href', '/characters/char-thorin')
    expect(link.querySelector('.sr-only')).toHaveTextContent(/^ to you$/, {
      normalizeWhitespace: false,
    })
    expect(
      within(link).getByText('Erebor · erebor.forge-vtt.com'),
    ).toBeVisible()
    expect(
      screen.queryByRole('button', { name: 'Delete Thorin' }),
    ).not.toBeInTheDocument()
    const row = link.closest('li') as HTMLElement
    const button = within(row).getByRole('button', {
      name: 'Give back Thorin',
    })
    expect(button).toHaveTextContent(/^Give back Thorin$/)
    expect(button).toHaveAttribute('aria-haspopup', 'dialog')
    expect(button).toHaveAccessibleDescription(
      'Lent to you by your Gamemaster.',
    )
    // Their own characters keep their Delete.
    expect(
      screen.getByRole('button', { name: 'Delete Vex' }),
    ).toBeInTheDocument()
  })

  it.each([
    ['before the action is done', true],
    ['after it', false],
  ])(
    'gives back the loan the row was drawn for, after asking, focus going to their own character as the row goes, the list read again %s',
    async (_, early) => {
      const user = userEvent.setup()
      const list = (held: HeldLoan[]) => (
        <CharacterList
          characters={bobs(held)}
          onRemove={jest.fn()}
          giveBack={giveBack}
        />
      )
      const giveBack = jest.fn(async () => {
        if (early) rerender(list([]))
      })
      const { rerender } = render(list([THORIN]))

      await user.click(screen.getByRole('button', { name: 'Give back Thorin' }))
      const dialog = screen.getByRole('dialog', { name: 'Give back Thorin?' })
      expect(giveBack).not.toHaveBeenCalled()
      await user.click(
        within(dialog).getByRole('button', { name: 'Give back' }),
      )
      expect(giveBack).toHaveBeenCalledWith('char-thorin', 'loan-1')
      if (!early) rerender(list([]))

      expect(screen.queryByRole('link', { name: /^Thorin/ })).toBeNull()
      await waitFor(() =>
        expect(screen.getByRole('link', { name: /^Vex/ })).toHaveFocus(),
      )
    },
  )

  it('leaves focus be as a row goes that wasn’t given back here', async () => {
    const list = (held: HeldLoan[]) => (
      <CharacterList
        characters={bobs(held)}
        onRemove={jest.fn()}
        giveBack={jest.fn()}
      />
    )
    const { rerender } = render(list([THORIN]))

    rerender(list([]))

    expect(screen.queryByRole('link', { name: /^Thorin/ })).toBeNull()
    expect(document.body).toHaveFocus()
  })
})
