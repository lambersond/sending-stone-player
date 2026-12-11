import { render, screen } from '@testing-library/react'
import { GameTable } from '../components/game-table/game-table'
import { useTableView } from '@/features/table/hooks/use-table-view'
import { characterSheet } from '@/mocks/sending-stone'
import { toTableSheet } from '@/utils/table-view'
import type { GameTableProps } from '@/features/table/types'
import type { Character } from '@/types/character'
import type { TableView } from '@/types/table'

// A character lent to a player (item 107), at its own page: Bob plays Thorin, Alice Adventurer's,
// lent by their Gamemaster, through his own Vex. The page is its player's, with its name's Lent
// pill and none of its player's own Delete.

jest.mock('@/features/table/hooks/use-table-view', () => ({
  useTableView: jest.fn(),
}))
// The 3D dice need WebGL; the sheet rolls without them.
jest.mock(
  '@lambersond/3d-dice-react',
  () => jest.requireActual('@/mocks/dice-renderer').NO_DICE_RENDERER,
)

const GAME = 'https://my-game.forge-vtt.com'

const thorin: Character = {
  id: 'char-thorin',
  name: 'Thorin',
  gameUrl: GAME,
  campaignTitle: 'Erebor',
  campaignId: 'c1',
  actorId: 'thorin',
}

/** Thorin's view, as Bob's seat reads it. */
const view = (fields: Partial<TableView> = {}): TableView => ({
  version: 3,
  live: true,
  campaign: { title: 'Erebor' },
  connected: true,
  messages: [],
  sheet: toTableSheet(characterSheet(), GAME),
  sheetVersion: 'v1',
  ...fields,
})

/** Thorin's page, its view as given, with what Bob's seat binds. */
const renderTable = (shown: TableView, given: Partial<GameTableProps> = {}) => {
  jest
    .mocked(useTableView)
    .mockReturnValue({ view: shown, connection: 'live', readAgain: () => {} })
  return render(
    <GameTable
      character={thorin}
      initialView={shown}
      markChatRead={jest.fn(async () => {})}
      setManualDice={jest.fn(async () => {})}
      {...given}
    />,
  )
}

describe('components/game-table, a character lent to the player (item 107)', () => {
  it("names it with the Lent pill, said as lent to them, and offers none of its player's Delete", () => {
    renderTable(view(), { lent: true })

    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toHaveTextContent(/^Thorin$/)
    // The pill beside the name, as the GM pill stands; a screen reader hears whose it is.
    const pill = heading.nextElementSibling
    expect(pill).toHaveTextContent(/^Lent to you$/)
    expect(pill?.querySelector('.sr-only')).toHaveTextContent(/^ to you$/, {
      normalizeWhitespace: false,
    })
    expect(
      screen.queryByRole('button', { name: 'Delete Thorin' }),
    ).not.toBeInTheDocument()
    // Back goes to the guest's own characters, as on their own pages.
    expect(
      screen.getByRole('link', { name: 'All characters' }),
    ).toHaveAttribute('href', '/characters')
  })

  it('has no pill at its player’s own page', () => {
    renderTable(view(), { deleteCharacter: jest.fn(async () => {}) })

    expect(screen.queryByText('Lent')).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Delete Thorin' }),
    ).toBeInTheDocument()
  })
})
