import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { giveBackAction, takeBackAction } from './actions'
import CharactersPage from './page'
import { listCharacters } from '@/db/characters'
import { requireUser } from '@/lib/session'
import { firstSent, streamed } from '@/utils/test-utils'

jest.mock('@/db/characters', () => ({ listCharacters: jest.fn() }))
jest.mock('@/lib/session', () => ({ requireUser: jest.fn() }))
jest.mock('./actions', () => ({
  giveBackAction: jest.fn(),
  openInvite: jest.fn(),
  removeCharacter: jest.fn(),
  takeBackAction: jest.fn(),
}))

describe('app/characters/page', () => {
  beforeEach(() => {
    jest
      .mocked(requireUser)
      .mockResolvedValue({ id: 'user-1', name: 'Alice' } as any)
  })

  it('draws who the player is, where to join a campaign and how to run one at once, only their characters waiting to be read', async () => {
    render(await firstSent(await CharactersPage()))

    expect(listCharacters).not.toHaveBeenCalled()
    expect(screen.getByRole('heading', { name: 'Alice' })).toBeInTheDocument()
    const choose = screen.getByRole('region', { name: 'Choose a character' })
    expect(within(choose).getByRole('status')).toHaveTextContent('Loading…')
    const join = screen.getByRole('region', { name: 'Join a campaign' })
    expect(within(join).getByLabelText('Invite link')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Set up your campaign' }),
    ).toHaveAttribute('href', '/campaigns')
  })

  it("lists the user's characters to choose from", async () => {
    jest.mocked(listCharacters).mockResolvedValue([
      {
        id: 'char-1',
        name: 'Thorin',
        gameUrl: 'https://my-game.forge-vtt.com',
        campaignTitle: 'The Lonely Mountain',
        campaignId: 'c1',
        actorId: 'actor-thorin',
        held: [],
      },
    ])
    render(await streamed(await CharactersPage()))

    expect(listCharacters).toHaveBeenCalledWith('user-1')
    expect(screen.getByRole('heading', { name: 'Alice' })).toBeInTheDocument()
    const choose = screen.getByRole('region', { name: 'Choose a character' })
    expect(
      within(choose).getByRole('link', { name: /Thorin/ }),
    ).toHaveAttribute('href', '/characters/char-1')
  })

  it('gives back a character lent to the user from its row, by its loan (item 107)', async () => {
    const thorin = {
      id: 'char-thorin',
      name: 'Thorin',
      gameUrl: 'https://my-game.forge-vtt.com',
      campaignTitle: 'Erebor',
      campaignId: 'c1',
      actorId: 'actor-thorin',
    }
    jest.mocked(listCharacters).mockResolvedValue([
      {
        ...thorin,
        id: 'char-vex',
        name: 'Vex',
        actorId: 'actor-vex',
        held: [{ ...thorin, loanId: 'loan-1' }],
      },
    ])
    const user = userEvent.setup()
    render(await streamed(await CharactersPage()))

    await user.click(screen.getByRole('button', { name: 'Give back Thorin' }))
    await user.click(
      within(
        screen.getByRole('dialog', { name: 'Give back Thorin?' }),
      ).getByRole('button', { name: 'Give back' }),
    )
    expect(giveBackAction).toHaveBeenCalledWith('char-thorin', 'loan-1')
  })

  it('takes back a character of the user’s lent out from its row, by its loan (item 107)', async () => {
    jest.mocked(listCharacters).mockResolvedValue([
      {
        id: 'char-thorin',
        name: 'Thorin',
        gameUrl: 'https://my-game.forge-vtt.com',
        campaignTitle: 'Erebor',
        campaignId: 'c1',
        actorId: 'actor-thorin',
        lentTo: { loanId: 'loan-1', name: 'Vex' },
        held: [],
      },
    ])
    jest.mocked(takeBackAction).mockResolvedValue(true)
    const user = userEvent.setup()
    render(await streamed(await CharactersPage()))

    await user.click(screen.getByRole('button', { name: 'Take back Thorin' }))
    await user.click(
      within(
        screen.getByRole('dialog', { name: 'Take back Thorin?' }),
      ).getByRole('button', { name: 'Take back' }),
    )
    expect(takeBackAction).toHaveBeenCalledWith('char-thorin', 'loan-1')
  })

  it('suggests joining a campaign when there are none', async () => {
    jest.mocked(listCharacters).mockResolvedValue([])
    render(await streamed(await CharactersPage()))

    expect(
      screen.getByText(
        'You have no characters yet. Join a campaign below to choose one.',
      ),
    ).toBeInTheDocument()
    const join = screen.getByRole('region', { name: 'Join a campaign' })
    expect(within(join).getByLabelText('Invite link')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Set up your campaign' }),
    ).toHaveAttribute('href', '/campaigns')
  })
})
