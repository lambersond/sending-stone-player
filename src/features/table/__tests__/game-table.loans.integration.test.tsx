import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import { GameTable } from '../components/game-table/game-table'
import { SWITCHED_FROM_KEY } from '@/features/loans/constants'
import { useTableView } from '@/features/table/hooks/use-table-view'
import { emptyBook, serveNotes } from '@/mocks/notes-server'
import { characterSheet } from '@/mocks/sending-stone'
import { toTableSheet } from '@/utils/table-view'
import type { GameTableProps } from '@/features/table/types'
import type { Character } from '@/types/character'
import type { AlsoLink } from '@/types/loans'
import type { TableView } from '@/types/table'

// A character lent to a player (item 107), at its own page: Bob plays Thorin, Alice Adventurer's,
// lent by their Gamemaster, through his own Vex. The page is its player's, with its name's Lent
// pill and none of its player's own Delete or cookbook, Give back in its cog, and under its header
// the "Also playing" strip, with Bob's own Vex; on Vex's page, the strip with Thorin.

jest.mock('@/features/table/hooks/use-table-view', () => ({
  useTableView: jest.fn(),
}))
// The journal under why there's no sheet reads its notes, and refreshes the page once signed out.
jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  useRouter: jest.fn(),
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

const vex: Character = {
  ...thorin,
  id: 'char-vex',
  name: 'Vex',
  actorId: 'vex',
}

/** The strip's link to Bob's own Vex, from Thorin's page. */
const vexLink: AlsoLink = {
  characterId: 'char-vex',
  name: 'Vex',
  status: 'own',
  news: [],
}

/** The strip's link to Thorin, from Vex's page. */
const thorinLink: AlsoLink = {
  characterId: 'char-thorin',
  name: 'Thorin',
  status: 'lent',
  news: [],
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

/** A page of Bob's, Thorin's unless said, its view as given, with what Bob's seat binds. */
const table = (shown: TableView, given: Partial<GameTableProps> = {}) => {
  jest
    .mocked(useTableView)
    .mockReturnValue({ view: shown, connection: 'live', readAgain: () => {} })
  return (
    <GameTable
      character={thorin}
      initialView={shown}
      markChatRead={jest.fn(async () => {})}
      setManualDice={jest.fn(async () => {})}
      {...given}
    />
  )
}

const renderTable = (shown: TableView, given: Partial<GameTableProps> = {}) =>
  render(table(shown, given))

/** What Bob's seat at Thorin binds beside his chat and dice: Give back, which leaves the page. */
const guest = (giveBack = jest.fn(async () => {})) => ({ giveBack })

// A strip's link followed notes its page for the next page's strip, which would focus its link back
// in a later case: each starts with the tab's note gone. The journal's server a case serves stays
// as fetch, as clearing mocks keeps what they do: each starts with none answering.
beforeEach(() => {
  sessionStorage.clear()
  globalThis.fetch = jest.fn()
})

describe('components/game-table, a character lent to the player (item 107)', () => {
  it("names it with the Lent pill, said as lent to them, and offers none of its player's Delete", () => {
    renderTable(view(), guest())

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

  it('offers Give back in its cog, not the Magical Recipe Book, and gives back once as it’s confirmed', async () => {
    const user = userEvent.setup()
    const giveBack = jest.fn(async () => {})
    renderTable(view(), guest(giveBack))

    await user.click(screen.getByRole('button', { name: 'Settings' }))
    const settings = screen.getByRole('dialog', { name: 'Settings' })
    expect(
      within(settings).queryByRole('button', {
        name: 'Configure Magical Cookbook',
      }),
    ).toBeNull()
    const button = within(settings).getByRole('button', {
      name: 'Give back Thorin',
    })
    expect(button).toHaveAccessibleDescription('Thorin is lent to you.')
    await user.click(button)
    await user.click(
      within(
        screen.getByRole('dialog', { name: 'Give back Thorin?' }),
      ).getByRole('button', { name: 'Give back' }),
    )
    expect(giveBack).toHaveBeenCalledTimes(1)
  })

  it('offers Give back under why there’s no sheet, where there’s no cog, and gives back once as it’s confirmed', async () => {
    const user = userEvent.setup()
    const giveBack = jest.fn(async () => {})
    jest.mocked(useRouter).mockReturnValue({ refresh: jest.fn() } as any)
    serveNotes({ '/api/characters/char-thorin': emptyBook() })
    renderTable(view({ sheet: undefined }), guest(giveBack))

    expect(screen.getByText("Thorin's sheet hasn't arrived")).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Settings' })).toBeNull()
    const button = screen.getByRole('button', { name: 'Give back Thorin' })
    expect(button).toHaveAttribute('aria-haspopup', 'dialog')
    expect(button).toHaveAccessibleDescription('Thorin is lent to you.')
    await user.click(button)
    await user.click(
      within(
        screen.getByRole('dialog', { name: 'Give back Thorin?' }),
      ).getByRole('button', { name: 'Give back' }),
    )
    expect(giveBack).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['to the button that opened it', false, 'Give back Thorin'],
    [
      'to the cog, the button gone with why there was no sheet, where the sheet came meanwhile',
      true,
      'Settings',
    ],
  ])(
    'gives focus back on Cancel under why there’s no sheet %s',
    async (_, sheetCame, back) => {
      const user = userEvent.setup()
      const giveBack = jest.fn(async () => {})
      jest.mocked(useRouter).mockReturnValue({ refresh: jest.fn() } as any)
      serveNotes({ '/api/characters/char-thorin': emptyBook() })
      const { rerender } = renderTable(
        view({ sheet: undefined }),
        guest(giveBack),
      )

      await user.click(screen.getByRole('button', { name: 'Give back Thorin' }))
      const dialog = screen.getByRole('dialog', { name: 'Give back Thorin?' })
      if (sheetCame) rerender(table(view(), guest(giveBack)))
      await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))

      expect(
        screen.queryByRole('dialog', { name: 'Give back Thorin?' }),
      ).toBeNull()
      expect(screen.getByRole('button', { name: back })).toHaveFocus()
      expect(giveBack).not.toHaveBeenCalled()
    },
  )

  it('has no pill and no Give back at its player’s own page', async () => {
    const user = userEvent.setup()
    renderTable(view(), { deleteCharacter: jest.fn(async () => {}) })

    expect(screen.queryByText('Lent')).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Delete Thorin' }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Settings' }))
    expect(
      within(screen.getByRole('dialog', { name: 'Settings' })).queryByText(
        /lent to you|Give back/,
      ),
    ).toBeNull()
  })

  it('draws the strip under the header, before the notices, with Bob’s own Vex', () => {
    // A notice to come after it: Thorin is no longer in the game.
    renderTable(view({ alsoPlaying: [vexLink], connected: false }), guest())

    const strip = screen.getByRole('navigation', { name: 'Also playing' })
    expect(strip.previousElementSibling).toBe(
      screen.getByRole('heading', { level: 1 }).closest('header'),
    )
    expect(
      strip.compareDocumentPosition(
        screen.getByText(/^Thorin is no longer one of Erebor/),
      ),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    expect(
      within(strip).getByRole('link', { name: 'Vex, your character' }),
    ).toHaveAttribute('href', '/characters/char-vex')
  })

  it('starts the toasts below the strip, not over it, as they start below the header', async () => {
    // Each observer, to say the layout changed as a browser would.
    const observers: (() => void)[] = []
    jest
      .spyOn(globalThis, 'ResizeObserver')
      .mockImplementation((callback: ResizeObserverCallback) => {
        observers.push(() => callback([], {} as ResizeObserver))
        return {
          observe: jest.fn(),
          unobserve: jest.fn(),
          disconnect: jest.fn(),
        }
      })
    try {
      const user = userEvent.setup()
      renderTable(view({ alsoPlaying: [vexLink] }), guest())
      const pane = screen.getByRole('region', { name: 'Character' })
      const row = within(pane).getByRole('tablist', { name: 'Character sheet' })
        .parentElement as HTMLElement
      // As a browser lays them out on a phone: the header, the strip under it, then the sheet's
      // row of tabs, which isn't laid out while its pane is hidden.
      const header = screen
        .getByRole('heading', { level: 1 })
        .closest('header') as HTMLElement
      header.getBoundingClientRect = () =>
        ({ top: 0, bottom: 64, width: 390, height: 64 }) as DOMRect
      screen.getByRole('navigation', {
        name: 'Also playing',
      }).getBoundingClientRect = () =>
        ({ top: 64, bottom: 117, width: 390, height: 53 }) as DOMRect
      row.getBoundingClientRect = () =>
        (pane.classList.contains('hidden')
          ? { top: 0, bottom: 0, width: 0, height: 0 }
          : { top: 117, bottom: 161, width: 390, height: 44 }) as DOMRect
      const resized = () =>
        act(() => {
          for (const observer of observers) observer()
        })
      // End Turn's toast, there, empty, from the start, below the strip.
      const turnToast = document.querySelector(
        'body > [aria-live="polite"][aria-atomic="true"]',
      )
      resized()
      expect(turnToast).toHaveStyle({ top: '125px' })

      await user.click(
        within(pane).getByRole('button', { name: 'Strength check, +4' }),
      )
      const toasts = screen.getByRole('log', { name: 'Roll results' })
      await within(toasts).findByText('Strength check')
      expect(toasts.parentElement).toHaveStyle({ top: '169px' })
      await user.click(screen.getByRole('button', { name: 'Combat' }))
      resized()
      expect(toasts.parentElement).toHaveStyle({ top: '125px' })
    } finally {
      jest.restoreAllMocks()
    }
  })

  it('says a lent character taken back as its link goes from the guest’s own page', () => {
    const own = { deleteCharacter: jest.fn(async () => {}), character: vex }
    const { rerender } = renderTable(view({ alsoPlaying: [thorinLink] }), own)
    expect(
      screen.getByRole('link', { name: 'Thorin, lent to you' }),
    ).toBeInTheDocument()

    rerender(table(view(), own))

    expect(
      screen.queryByRole('navigation', { name: 'Also playing' }),
    ).toBeNull()
    expect(screen.getByText('Thorin was taken back.')).toHaveAttribute(
      'aria-live',
      'polite',
    )
  })

  it('notes its page’s character as a strip’s link is followed, for the next page to focus the link back', () => {
    renderTable(view({ alsoPlaying: [thorinLink] }), {
      deleteCharacter: jest.fn(async () => {}),
      character: vex,
    })

    fireEvent.click(screen.getByRole('link', { name: 'Thorin, lent to you' }))
    expect(sessionStorage.getItem(SWITCHED_FROM_KEY)).toBe('char-vex')
  })
})
