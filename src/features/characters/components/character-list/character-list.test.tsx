import { act, render, screen, waitFor, within } from '@testing-library/react'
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

/** Alice's Thorin, lent by the Gamemaster to Bob, who plays Vex, on the loan given (item 107). */
const alices = (loanId?: string): ListedCharacter[] => [
  { ...characters[0], ...(loanId && { lentTo: { loanId, name: 'Vex' } }) },
  characters[1],
]

describe('components/character-list', () => {
  it('links each character to its page', () => {
    render(
      <CharacterList
        characters={characters}
        onRemove={jest.fn()}
        giveBack={jest.fn()}
        takeBack={jest.fn()}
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
        takeBack={jest.fn()}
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
        takeBack={jest.fn()}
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
        takeBack={jest.fn()}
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
          takeBack={jest.fn()}
        />
      )
      const giving = Promise.withResolvers<void>()
      const giveBack = jest.fn(() => giving.promise)
      const { rerender } = render(list([THORIN]))

      await user.click(screen.getByRole('button', { name: 'Give back Thorin' }))
      const dialog = screen.getByRole('dialog', { name: 'Give back Thorin?' })
      expect(giveBack).not.toHaveBeenCalled()
      await user.click(
        within(dialog).getByRole('button', { name: 'Give back' }),
      )
      expect(giveBack).toHaveBeenCalledWith('char-thorin', 'loan-1')
      // Read again while the action is still under way, as a refreshed page can be drawn before
      // the action's answer is: the row goes at once, its button and confirm with it.
      if (early) {
        rerender(list([]))
        expect(screen.queryByRole('link', { name: /^Thorin/ })).toBeNull()
      }
      await act(async () => giving.resolve())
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
        takeBack={jest.fn()}
      />
    )
    const { rerender } = render(list([THORIN]))

    rerender(list([]))

    expect(screen.queryByRole('link', { name: /^Thorin/ })).toBeNull()
    expect(document.body).toHaveFocus()
  })
})

describe('components/character-list, a character of the player’s lent out (item 107)', () => {
  it('draws under its row, inside its card, who plays it and Take back, keeping its link and Delete', () => {
    render(
      <CharacterList
        characters={alices('loan-1')}
        onRemove={jest.fn()}
        giveBack={jest.fn()}
        takeBack={jest.fn()}
      />,
    )

    const link = screen.getByRole('link', { name: /^Thorin/ })
    expect(link).toHaveAttribute('href', '/characters/char-1')
    expect(link).toHaveClass('rounded-tl-2xl')
    const row = link.closest('li') as HTMLElement
    expect(
      within(row).getByRole('button', { name: 'Delete Thorin' }),
    ).toBeInTheDocument()
    const line = within(row).getByText(
      'Vex’s player is playing Thorin for you, lent by your Gamemaster.',
    )
    expect(line.parentElement).toHaveClass('rounded-b-2xl', 'bg-primary/5')
    // A name too long for the strip's line is broken to fit, not run under Take back.
    expect(line).toHaveClass('wrap-break-word')
    const button = within(row).getByRole('button', {
      name: 'Take back Thorin',
    })
    expect(button).toHaveTextContent(/^Take back Thorin$/)
    // Seen as Take back alone, as on the page's line; its name said to a screen reader.
    expect(button.querySelector('.sr-only')).toHaveTextContent(/^ Thorin$/, {
      normalizeWhitespace: false,
    })
    expect(button).toHaveAttribute('aria-haspopup', 'dialog')
    expect(button).toHaveAccessibleDescription(
      'Vex’s player is playing Thorin for you, lent by your Gamemaster.',
    )
    // A character not lent has no strip.
    const vex = screen.getByRole('link', { name: /^Vex/ })
    expect(vex).toHaveClass('rounded-l-2xl')
    expect(
      within(vex.closest('li') as HTMLElement).queryByRole('button', {
        name: /Take back/,
      }),
    ).toBeNull()
  })

  it.each([
    ['before the action is done', true],
    ['after it', false],
  ])(
    'takes back the loan the row was drawn for, after asking, focus going to its link as the strip goes, the list read again %s',
    async (_, early) => {
      const user = userEvent.setup()
      const list = (loanId?: string) => (
        <CharacterList
          characters={alices(loanId)}
          onRemove={jest.fn()}
          giveBack={jest.fn()}
          takeBack={takeBack}
        />
      )
      const taking = Promise.withResolvers<boolean>()
      const takeBack = jest.fn(() => taking.promise)
      const { rerender } = render(list('loan-1'))

      await user.click(screen.getByRole('button', { name: 'Take back Thorin' }))
      const dialog = screen.getByRole('dialog', { name: 'Take back Thorin?' })
      expect(dialog).toHaveTextContent(
        'Vex’s player stops playing Thorin. Rolls they’ve sent that haven’t reached your Gamemaster’s game yet are dropped.',
      )
      expect(takeBack).not.toHaveBeenCalled()
      await user.click(
        within(dialog).getByRole('button', { name: 'Take back' }),
      )
      expect(takeBack).toHaveBeenCalledWith('char-1', 'loan-1')
      // Read again while the action is still under way, as a refreshed page can be drawn before
      // the action's answer is: the strip goes at once, its button and confirm with it.
      if (early) {
        rerender(list())
        expect(screen.queryByText(/^Vex’s player is playing/)).toBeNull()
      }
      await act(async () => taking.resolve(true))
      if (!early) rerender(list())

      await waitFor(() =>
        expect(screen.getByRole('link', { name: /^Thorin/ })).toHaveFocus(),
      )
      expect(screen.queryByText(/^Vex’s player is playing/)).toBeNull()
    },
  )

  it('leaves focus be as a later loan’s strip goes, where Take back ended nothing and the row was drawn anew for that loan', async () => {
    const user = userEvent.setup()
    const list = (loanId?: string) => (
      <CharacterList
        characters={alices(loanId)}
        onRemove={jest.fn()}
        giveBack={jest.fn()}
        takeBack={takeBack}
      />
    )
    // Taken back by the Gamemaster and lent anew before it reached them: it ends nothing.
    const takeBack = jest.fn(async () => false)
    const { rerender } = render(list('loan-1'))

    await user.click(screen.getByRole('button', { name: 'Take back Thorin' }))
    await user.click(
      within(
        screen.getByRole('dialog', { name: 'Take back Thorin?' }),
      ).getByRole('button', { name: 'Take back' }),
    )
    expect(takeBack).toHaveBeenCalledWith('char-1', 'loan-1')
    // Read again, the row has the new loan's strip: the one asked from has gone, focus to the link.
    rerender(list('loan-2'))
    const thorin = screen.getByRole('link', { name: /^Thorin/ })
    await waitFor(() => expect(thorin).toHaveFocus())
    expect(
      screen.getByRole('button', { name: 'Take back Thorin' }),
    ).toBeInTheDocument()

    // The player goes on elsewhere; later the Gamemaster takes the new loan back.
    const vex = screen.getByRole('link', { name: /^Vex/ })
    vex.focus()
    rerender(list())

    expect(screen.queryByText(/^Vex’s player is playing/)).toBeNull()
    expect(vex).toHaveFocus()
  })

  it.each([
    [
      'its guest’s play and the player’s own of each held through it, for one lent',
      'Thorin',
      'Vex’s player stops playing Thorin too. You stop playing Bram too.',
    ],
    ['nothing more, for one neither lent nor held through', 'Vex', undefined],
  ])('says in Delete %s', async (_, name, ends) => {
    const user = userEvent.setup()
    const [thorin, vex] = alices('loan-1')
    render(
      <CharacterList
        characters={[{ ...thorin, held: [BRAM] }, vex]}
        onRemove={jest.fn()}
        giveBack={jest.fn()}
        takeBack={jest.fn()}
      />,
    )

    await user.click(screen.getByRole('button', { name: `Delete ${name}` }))
    // Every paragraph, an empty one among them.
    const [warning, ...more] = Array.from(
      screen
        .getByRole('dialog', { name: `Delete ${name}?` })
        .querySelectorAll('p'),
      said => said.textContent,
    )
    // Its own words first, their apostrophe curly as its ends' are.
    expect(warning).toBe(
      `You stop following your campaign as ${name}. Someone else can then choose ${name} from the campaign’s invite link, and so can you.`,
    )
    expect(more).toEqual(ends ? [ends] : [])
  })

  it('takes back nothing on Cancel', async () => {
    const user = userEvent.setup()
    const takeBack = jest.fn(async () => true)
    render(
      <CharacterList
        characters={alices('loan-1')}
        onRemove={jest.fn()}
        giveBack={jest.fn()}
        takeBack={takeBack}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Take back Thorin' }))
    await user.click(
      within(
        screen.getByRole('dialog', { name: 'Take back Thorin?' }),
      ).getByRole('button', { name: 'Cancel' }),
    )
    expect(takeBack).not.toHaveBeenCalled()
  })
})
