import { useState, type ReactElement } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { notFound } from 'next/navigation'
import {
  chooseActor,
  deleteCharacterAndLeave,
  giveBackAndLeave,
  makeCookbookCode,
  markChatReadUpTo,
  markLentChatReadUpTo,
  revokeCookbookCode,
  setLentManualDice,
  setManualDice,
  takeBackAction,
} from '../actions'
import NotFound from './not-found'
import CharacterPage, { generateMetadata } from './page'
import { getCampaignChoice } from '@/db/campaigns'
import { loanEnd } from '@/db/loans'
import { getPlayerSeat, playerSeat } from '@/db/seats'
import { getTableView } from '@/db/table'
import { requireUser } from '@/lib/session'
import { streamed } from '@/utils/test-utils'
import type { GameTableProps } from '@/features/table/types'
import type { SheetSeat } from '@/types/character'
import type { LoanEnd } from '@/types/loans'

jest.mock('next/navigation', () => ({
  notFound: jest.fn(() => {
    throw new Error('NEXT_NOT_FOUND')
  }),
}))
jest.mock('../actions', () => ({
  chooseActor: jest.fn(),
  deleteCharacterAndLeave: jest.fn(),
  giveBackAndLeave: jest.fn(),
  makeCookbookCode: jest.fn(),
  markChatReadUpTo: jest.fn(),
  markLentChatReadUpTo: jest.fn(),
  revokeCookbookCode: jest.fn(),
  setLentManualDice: jest.fn(),
  setManualDice: jest.fn(),
  takeBackAction: jest.fn(),
}))
jest.mock('@/db/campaigns', () => ({ getCampaignChoice: jest.fn() }))
jest.mock('@/db/loans', () => ({ loanEnd: jest.fn() }))
// The seat found for the user, by the real `characterOf` and `playerSeat`, as the page reads it.
jest.mock('@/db/seats', () => ({
  ...jest.requireActual('@/db/seats'),
  getPlayerSeat: jest.fn(),
}))
jest.mock('@/db/table', () => ({ getTableView: jest.fn() }))
jest.mock('@/lib/session', () => ({ requireUser: jest.fn() }))
/** What the page gave the table, as it crosses from the server to the browser. */
let given: GameTableProps | undefined
jest.mock('@/features/table/components/game-table/game-table', () => ({
  GameTable: (props: any) => {
    given = props
    // As the real one does, it keeps the view it began with.
    const [initialView] = useState(props.initialView)
    return <Table {...props} initialView={initialView} />
  },
}))

/** The table, its actions as buttons that call them. */
const Table = ({
  character,
  initialView,
  choice,
  chooseActor,
  deleteCharacter,
  markChatRead,
  setManualDice,
  makeCookbookCode,
  revokeCookbookCode,
}: any) => (
  <>
    <button type='button' onClick={() => makeCookbookCode()}>
      Make a code
    </button>
    <button type='button' onClick={() => revokeCookbookCode()}>
      Revoke the code
    </button>
    <button type='button' onClick={() => setManualDice(true)}>
      Type dice
    </button>
    <button type='button' onClick={() => deleteCharacter()}>
      Delete
    </button>
    <button
      type='button'
      onClick={() => markChatRead('2026-10-04T19:02:00.000Z')}
    >
      Read
    </button>
    <p>
      table for {character.name} at version {initialView.version}
      {choice && `, choosing in ${choice.title}`}
    </p>
    <button type='button' onClick={() => chooseActor({}, 'form')}>
      Choose
    </button>
  </>
)

const thorin = {
  id: 'char-1',
  name: 'Thorin Oakenshield',
  gameUrl: 'https://my-game.forge-vtt.com',
  campaignTitle: 'The Lonely Mountain',
  campaignId: 'c1',
  actorId: 'actor-thorin',
}

const props = (id: string) => ({
  params: Promise.resolve({ id }),
  searchParams: Promise.resolve({}),
})

/** Thorin, as Bob's Vex holds him, lent by their Gamemaster (item 107). */
const lent: SheetSeat = {
  ...playerSeat(
    { ...thorin, chatReadAt: '2026-10-04T18:00:00.000Z', manualDice: true },
    'user-bob',
  ),
  guest: {
    loanId: 'loan-1',
    via: { id: 'char-vex', name: 'Vex', actorId: 'vex', manualDice: false },
  },
}

/** Thorin, taken back from Bob by his player while Bob played him through Vex (item 107). */
const taken: LoanEnd = {
  name: 'Thorin Oakenshield',
  byGm: false,
  back: { id: 'char-vex', name: 'Vex' },
}

/** The functions the page gave the table, by name: the actions it may call. */
const bound = () =>
  Object.entries(given ?? {})
    .filter(([, value]) => typeof value === 'function')
    .map(([name]) => name)
    .toSorted()

/** The page as it's read while its table is at a version. */
const readAt = async (version: number) => {
  const view = { version, live: true, connected: true, messages: [] }
  jest.mocked(getTableView).mockResolvedValue(view)
  return streamed(await CharacterPage(props('char-1')))
}

describe('app/characters/[id]/page', () => {
  beforeEach(() => {
    given = undefined
    jest.mocked(requireUser).mockResolvedValue({ id: 'user-1' } as any)
    jest.mocked(loanEnd).mockResolvedValue(undefined)
    jest.mocked(getTableView).mockResolvedValue({
      version: 7,
      live: true,
      connected: true,
      messages: [],
    })
  })

  it("shows the chosen character's table", async () => {
    jest.mocked(getPlayerSeat).mockResolvedValue(playerSeat(thorin, 'user-1'))
    const page = await CharacterPage(props('char-1'))

    expect(getPlayerSeat).toHaveBeenCalledWith('user-1', 'char-1')
    // Its outline while the table is read: its name, no Lent pill.
    expect((page as ReactElement<any>).props.fallback.props).toEqual({
      name: 'Thorin Oakenshield',
      lent: false,
    })
    render(await streamed(page))
    expect(getTableView).toHaveBeenCalledWith(playerSeat(thorin, 'user-1'))
    expect(
      screen.getByText('table for Thorin Oakenshield at version 7'),
    ).toBeInTheDocument()
    expect(given?.character).toEqual(thorin)
    expect(bound()).toEqual([
      'chooseActor',
      'deleteCharacter',
      'makeCookbookCode',
      'markChatRead',
      'revokeCookbookCode',
      'setManualDice',
      'takeBack',
    ])
    expect(getCampaignChoice).not.toHaveBeenCalled()
    expect(loanEnd).not.toHaveBeenCalled()
  })

  it('shows a character lent to the player as its own page, its chat and typed dice theirs and Give back, with none of its player’s own Delete, choice or cookbook (item 107)', async () => {
    jest.mocked(getPlayerSeat).mockResolvedValue(lent)
    const page = await CharacterPage(props('char-1'))

    // Its outline knows from the seat that it's lent, before the table is read.
    expect((page as ReactElement<any>).props.fallback.props).toEqual({
      name: 'Thorin Oakenshield',
      lent: true,
    })
    render(await streamed(page))
    expect(getTableView).toHaveBeenCalledWith(lent)
    // Drawn as its player's page is, with the guest's own place in its chat and switch.
    expect(given?.character).toEqual({
      ...thorin,
      chatReadAt: '2026-10-04T18:00:00.000Z',
      manualDice: true,
    })
    expect(bound()).toEqual(['giveBack', 'markChatRead', 'setManualDice'])

    await given?.markChatRead?.('2026-10-04T19:02:00.000Z')
    await given?.setManualDice?.(false)
    // Gives back the loan the page was drawn for, then to Vex's page, the one it was held through.
    await given?.giveBack?.()
    expect(giveBackAndLeave).toHaveBeenCalledWith(
      'char-1',
      'loan-1',
      'char-vex',
    )
    expect(markLentChatReadUpTo).toHaveBeenCalledWith(
      'char-1',
      '2026-10-04T19:02:00.000Z',
    )
    expect(setLentManualDice).toHaveBeenCalledWith('char-1', false)
    expect(markChatReadUpTo).not.toHaveBeenCalled()
    expect(setManualDice).not.toHaveBeenCalled()
    expect(takeBackAction).not.toHaveBeenCalled()
  })

  it("offers the campaign's characters to one yet to choose which it is", async () => {
    jest
      .mocked(getPlayerSeat)
      .mockResolvedValue(playerSeat({ ...thorin, actorId: null }, 'user-1'))
    jest.mocked(getCampaignChoice).mockResolvedValue({
      title: 'The Lonely Mountain',
    } as any)
    const user = userEvent.setup()
    render(await streamed(await CharacterPage(props('char-1'))))

    expect(getCampaignChoice).toHaveBeenCalledWith('c1', 'user-1', 'char-1')
    expect(
      screen.getByText(
        'table for Thorin Oakenshield at version 7, choosing in The Lonely Mountain',
      ),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Choose' }))
    expect(chooseActor).toHaveBeenCalledWith('char-1', {}, 'form')
  })

  it('begins its table again once its player has chosen who it is, and only then (item 106)', async () => {
    jest
      .mocked(getPlayerSeat)
      .mockResolvedValueOnce(playerSeat({ ...thorin, actorId: null }, 'user-1'))
      .mockResolvedValue(playerSeat(thorin, 'user-1'))
    const { rerender } = render(await readAt(7))

    // Read again as they've chosen: what it was answered before was for one that plays nobody.
    rerender(await readAt(8))
    expect(screen.getByText(/at version 8$/)).toBeInTheDocument()
    // Read again for anything else, it goes on as it is.
    rerender(await readAt(9))
    expect(screen.getByText(/at version 8$/)).toBeInTheDocument()
  })

  it('deletes this character from its page', async () => {
    jest.mocked(getPlayerSeat).mockResolvedValue(playerSeat(thorin, 'user-1'))
    const user = userEvent.setup()
    render(await streamed(await CharacterPage(props('char-1'))))

    await user.click(screen.getByRole('button', { name: 'Delete' }))
    expect(deleteCharacterAndLeave).toHaveBeenCalledWith('char-1')
  })

  it('notes how far the player has read its chat', async () => {
    jest.mocked(getPlayerSeat).mockResolvedValue(playerSeat(thorin, 'user-1'))
    const user = userEvent.setup()
    render(await streamed(await CharacterPage(props('char-1'))))

    await user.click(screen.getByRole('button', { name: 'Read' }))
    expect(markChatReadUpTo).toHaveBeenCalledWith(
      'char-1',
      '2026-10-04T19:02:00.000Z',
    )
  })

  it('remembers whether the player types in their own dice for this character, from module 0.32.0', async () => {
    jest.mocked(getPlayerSeat).mockResolvedValue(playerSeat(thorin, 'user-1'))
    const user = userEvent.setup()
    render(await streamed(await CharacterPage(props('char-1'))))

    await user.click(screen.getByRole('button', { name: 'Type dice' }))
    expect(setManualDice).toHaveBeenCalledWith('char-1', true)
  })

  it('makes and revokes the character’s link code for the Magical Recipe Book, from module 0.38.0', async () => {
    jest.mocked(getPlayerSeat).mockResolvedValue(playerSeat(thorin, 'user-1'))
    const user = userEvent.setup()
    render(await streamed(await CharacterPage(props('char-1'))))

    await user.click(screen.getByRole('button', { name: 'Make a code' }))
    expect(makeCookbookCode).toHaveBeenCalledWith('char-1')
    await user.click(screen.getByRole('button', { name: 'Revoke the code' }))
    expect(revokeCookbookCode).toHaveBeenCalledWith('char-1')
  })

  it('takes back the character from the player it’s lent to, by the loan the page shows (item 107)', async () => {
    jest.mocked(getPlayerSeat).mockResolvedValue(playerSeat(thorin, 'user-1'))
    jest.mocked(takeBackAction).mockResolvedValue(true)
    render(await streamed(await CharacterPage(props('char-1'))))

    await expect(given?.takeBack?.('loan-1')).resolves.toBe(true)
    expect(takeBackAction).toHaveBeenCalledWith('char-1', 'loan-1')
  })

  it('sends someone signed out to sign in, and back here', async () => {
    jest.mocked(requireUser).mockRejectedValue(new Error('NEXT_REDIRECT'))

    await expect(CharacterPage(props('char-1'))).rejects.toThrow(
      'NEXT_REDIRECT',
    )
    expect(requireUser).toHaveBeenCalledWith('/characters/char-1')
    expect(getPlayerSeat).not.toHaveBeenCalled()
  })

  it('is not found when the character is neither the user’s nor lent to them', async () => {
    jest.mocked(getPlayerSeat).mockResolvedValue(undefined)

    await expect(CharacterPage(props('someone-elses'))).rejects.toThrow(
      'NEXT_NOT_FOUND',
    )
    expect(loanEnd).toHaveBeenCalledWith('user-1', 'someone-elses')
    expect(notFound).toHaveBeenCalled()
    expect(getTableView).not.toHaveBeenCalled()
  })

  it('says that the character isn’t open here, whatever the cause, with the way to the player’s own', () => {
    render(<NotFound />)

    expect(
      screen.getByRole('heading', { name: 'This character isn’t open here.' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'All characters' }),
    ).toHaveAttribute('href', '/characters')
  })

  it('says a character lent to the player was taken back, in its table’s place, with the way back to their own (item 107)', async () => {
    jest.mocked(getPlayerSeat).mockResolvedValue(undefined)
    jest.mocked(loanEnd).mockResolvedValue(taken)
    render(await CharacterPage(props('char-1')))

    expect(loanEnd).toHaveBeenCalledWith('user-1', 'char-1')
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Thorin Oakenshield was taken back',
      }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to Vex' })).toHaveAttribute(
      'href',
      '/characters/char-vex',
    )
    expect(notFound).not.toHaveBeenCalled()
    expect(getTableView).not.toHaveBeenCalled()
  })

  it("titles the page with the character's name", async () => {
    jest.mocked(getPlayerSeat).mockResolvedValue(playerSeat(thorin, 'user-1'))

    await expect(generateMetadata(props('char-1'))).resolves.toEqual({
      title: 'Thorin Oakenshield',
    })
  })

  it("titles a lent character's page with its name, and once it was taken back (item 107)", async () => {
    jest.mocked(getPlayerSeat).mockResolvedValue(lent)
    await expect(generateMetadata(props('char-1'))).resolves.toEqual({
      title: 'Thorin Oakenshield',
    })
    expect(loanEnd).not.toHaveBeenCalled()

    jest.mocked(getPlayerSeat).mockResolvedValue(undefined)
    jest.mocked(loanEnd).mockResolvedValue(taken)
    await expect(generateMetadata(props('char-1'))).resolves.toEqual({
      title: 'Thorin Oakenshield',
    })
  })

  it('has a plain title when the character is not found', async () => {
    jest.mocked(getPlayerSeat).mockResolvedValue(undefined)

    await expect(generateMetadata(props('missing'))).resolves.toEqual({
      title: 'Character',
    })
    expect(loanEnd).toHaveBeenCalledWith('user-1', 'missing')
  })
})
