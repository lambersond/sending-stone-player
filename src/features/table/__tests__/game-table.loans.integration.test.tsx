import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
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
// the "Also playing" strip, with Bob's own Vex; on Vex's page, the strip with Thorin. At Alice's
// own Thorin page while he's lent, who plays him, first under the header and in her cog, with Take
// back.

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

/**
 * A page, Bob's at Thorin unless said, its view as given, with what Bob's seat binds, and what
 * reading the view again at once does.
 */
const table = (
  shown: TableView,
  given: Partial<GameTableProps> = {},
  readAgain = () => {},
) => {
  jest
    .mocked(useTableView)
    .mockReturnValue({ view: shown, connection: 'live', readAgain })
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

    expect(screen.getByText('Thorin’s sheet hasn’t arrived')).toBeVisible()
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
      // End Turn's toast, there, empty, from the start: from item 147 below the sheet's row of
      // tabs, which its pane hands up, as there's room for its card and a result below it.
      const turnToast = document.querySelector(
        'body > [aria-live="polite"][aria-atomic="true"]',
      )
      resized()
      expect(turnToast).toHaveStyle({ top: '169px' })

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

const LINE = 'Vex’s player is playing Thorin for you, lent by your Gamemaster.'
const BODY =
  'Vex’s player stops playing Thorin. Rolls they’ve sent that haven’t reached your Gamemaster’s game yet are dropped.'

/** Thorin's view at Alice's seat while he's lent to Bob, who plays Vex, by the loan given. */
const lent = (fields: Partial<TableView> = {}, loanId = 'loan-1') =>
  view({ lentTo: { loanId, name: 'Vex' }, ...fields })

/** What Alice's own seat at Thorin binds beside her chat and dice: Delete, and Take back. */
const own = (
  takeBack = jest.fn<Promise<boolean>, [string]>(async () => true),
) => ({
  deleteCharacter: jest.fn(async () => {}),
  takeBack,
})

/** The line under the header, in its box. */
const note = () =>
  screen.getByText(LINE).closest('[role="status"]') as HTMLElement

/** What's drawn next after an element, past what only a screen reader hears. */
const shownAfter = (element: Element | null) => {
  let next = element?.nextElementSibling
  while (next?.classList.contains('sr-only')) next = next.nextElementSibling
  return next
}

/** The page's header, with the character's name. */
const header = () => screen.getByRole('heading', { level: 1 }).closest('header')

describe('components/game-table, its player’s own page while it’s lent (item 107)', () => {
  it('says who plays it first under the header, before the notices, with Take back', () => {
    // A notice to come after it: Thorin is no longer in the game.
    renderTable(lent({ connected: false }), own())

    expect(shownAfter(header())).toBe(note())
    expect(
      note().compareDocumentPosition(
        screen.getByText(/^Thorin is no longer one of Erebor/),
      ),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    expect(
      within(note()).getByRole('button', { name: 'Take back' }),
    ).toHaveAccessibleDescription(LINE)
    // Nothing of the guest's: no pill, and Delete kept.
    expect(screen.queryByText('Lent')).toBeNull()
    expect(
      screen.getByRole('button', { name: 'Delete Thorin' }),
    ).toBeInTheDocument()
  })

  it('draws the strip, then the line, where its player is also a guest (choice 17)', () => {
    const bram: AlsoLink = {
      characterId: 'char-bram',
      name: 'Bram',
      status: 'lent',
      news: [],
    }
    renderTable(lent({ alsoPlaying: [bram] }), own())

    const strip = screen.getByRole('navigation', { name: 'Also playing' })
    expect(shownAfter(header())).toBe(strip)
    expect(shownAfter(strip)).toBe(note())
  })

  // Cancel has focus as the confirm opens (`loan-confirm.test.tsx`); here, from the cog, the
  // settings' popover gives focus back to the cog as it closes, which a browser's modal dialog
  // keeps from it, as jsdom's doesn't.
  it.each([
    [
      'the line’s',
      async (user: UserEvent) => {
        await user.click(
          within(note()).getByRole('button', { name: 'Take back' }),
        )
      },
    ],
    [
      'the cog’s',
      async (user: UserEvent) => {
        await user.click(screen.getByRole('button', { name: 'Settings' }))
        const button = within(
          screen.getByRole('dialog', { name: 'Settings' }),
        ).getByRole('button', { name: 'Take back Thorin' })
        expect(button).toHaveAccessibleDescription(LINE)
        await user.click(button)
      },
    ],
  ])(
    'takes back the loan the page shows once %s Take back is confirmed, asked first, the line going with focus to the panel',
    async (_, open) => {
      const user = userEvent.setup()
      // The loan ends as Take back's answer comes: reading the view again finds it ended then, and
      // still lent before.
      let ended = false
      const given = own(
        jest.fn<Promise<boolean>, [string]>(async () => {
          await Promise.resolve()
          ended = true
          return true
        }),
      )
      const readAgain = jest.fn<void, []>(() => {
        rerender(table(ended ? view() : lent({}, 'loan-7'), given))
      })
      const { rerender } = render(table(lent({}, 'loan-7'), given, readAgain))

      await open(user)
      const dialog = screen.getByRole('dialog', { name: 'Take back Thorin?' })
      expect(dialog).toHaveTextContent(BODY)
      expect(given.takeBack).not.toHaveBeenCalled()
      await user.click(
        within(dialog).getByRole('button', { name: 'Take back' }),
      )

      expect(given.takeBack).toHaveBeenCalledTimes(1)
      expect(given.takeBack).toHaveBeenCalledWith('loan-7')
      expect(readAgain).toHaveBeenCalledTimes(1)
      expect(screen.queryByText(LINE)).toBeNull()
      expect(
        screen.queryByRole('dialog', { name: 'Take back Thorin?' }),
      ).toBeNull()
      expect(document.querySelector('#sheet-panel')).toHaveFocus()
      // With a sheet, the character's own panel around it takes no focus of its own: a click on
      // the pane outside the sheet's panel leaves focus be.
      expect(
        document.querySelector('#creature-panel-self'),
      ).not.toHaveAttribute('tabindex')
    },
  )

  it.each([
    ['the line’s button', false, 'Take back'],
    ['the cog', true, 'Settings'],
  ])(
    'gives focus back on Cancel to %s, taking nothing back',
    async (_, fromCog, back) => {
      const user = userEvent.setup()
      const given = own()
      renderTable(lent(), given)

      if (fromCog) {
        await user.click(screen.getByRole('button', { name: 'Settings' }))
        await user.click(
          within(screen.getByRole('dialog', { name: 'Settings' })).getByRole(
            'button',
            { name: 'Take back Thorin' },
          ),
        )
      } else {
        await user.click(
          within(note()).getByRole('button', { name: 'Take back' }),
        )
      }
      await user.click(
        within(
          screen.getByRole('dialog', { name: 'Take back Thorin?' }),
        ).getByRole('button', { name: 'Cancel' }),
      )

      expect(screen.getByRole('button', { name: back })).toHaveFocus()
      expect(given.takeBack).not.toHaveBeenCalled()
      expect(note()).toBeInTheDocument()
    },
  )

  it('gives focus back on Cancel to the line’s button, though an earlier Take back was done and Thorin lent anew', async () => {
    const user = userEvent.setup()
    const given = own()
    // Reading the view again finds the loan ended.
    const readAgain = jest.fn<void, []>(() => {
      rerender(table(view(), given))
    })
    const { rerender } = render(table(lent(), given, readAgain))
    const confirm = (button: string) =>
      user.click(
        within(
          screen.getByRole('dialog', { name: 'Take back Thorin?' }),
        ).getByRole('button', { name: button }),
      )

    await user.click(within(note()).getByRole('button', { name: 'Take back' }))
    await confirm('Take back')
    expect(document.querySelector('#sheet-panel')).toHaveFocus()
    // The Gamemaster lends Thorin again while the page is open; this time its player cancels.
    rerender(table(lent({}, 'loan-2'), given))
    await user.click(within(note()).getByRole('button', { name: 'Take back' }))
    await confirm('Cancel')

    expect(
      within(note()).getByRole('button', { name: 'Take back' }),
    ).toHaveFocus()
    expect(given.takeBack).toHaveBeenCalledTimes(1)
  })

  it('ends the loan its confirm opened with, though a read brings another meanwhile', async () => {
    const user = userEvent.setup()
    const given = own()
    const { rerender } = renderTable(lent(), given)

    await user.click(within(note()).getByRole('button', { name: 'Take back' }))
    // Taken back by the Gamemaster and lent anew, to Bram's player, as the confirm waits.
    rerender(table(view({ lentTo: { loanId: 'loan-2', name: 'Bram' } }), given))
    const dialog = screen.getByRole('dialog', { name: 'Take back Thorin?' })
    expect(dialog).toHaveTextContent(BODY)
    await user.click(within(dialog).getByRole('button', { name: 'Take back' }))

    expect(given.takeBack).toHaveBeenCalledTimes(1)
    expect(given.takeBack).toHaveBeenCalledWith('loan-1')
  })

  it('offers Take back once with no sheet, in the line, none under why there’s no sheet, focus going to the character’s panel', async () => {
    const user = userEvent.setup()
    jest.mocked(useRouter).mockReturnValue({ refresh: jest.fn() } as any)
    serveNotes({ '/api/characters/char-thorin': emptyBook() })
    const given = own()
    // Reading the view again finds the loan ended, the sheet still to come.
    const readAgain = jest.fn<void, []>(() => {
      rerender(table(view({ sheet: undefined }), given))
    })
    const { rerender } = render(
      table(lent({ sheet: undefined }), given, readAgain),
    )

    expect(screen.getByText('Thorin’s sheet hasn’t arrived')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Settings' })).toBeNull()
    const [button, ...more] = screen.getAllByRole('button', {
      name: /^Take back/,
    })
    expect(more).toEqual([])
    expect(note()).toContainElement(button)
    expect(screen.getAllByText(LINE)).toHaveLength(1)
    expect(document.querySelector('#creature-panel-self')).toHaveAttribute(
      'tabindex',
      '-1',
    )
    await user.click(button)
    await user.click(
      within(
        screen.getByRole('dialog', { name: 'Take back Thorin?' }),
      ).getByRole('button', { name: 'Take back' }),
    )
    expect(given.takeBack).toHaveBeenCalledWith('loan-1')
    expect(readAgain).toHaveBeenCalledTimes(1)
    expect(screen.queryByText(LINE)).toBeNull()
    // No sheet's panel to give focus to: the panel that says why there's none takes it.
    expect(document.querySelector('#creature-panel-self')).toHaveFocus()
  })

  it.each([
    [
      'its guest’s play and their own of each held through it, while it’s lent',
      lent({
        alsoPlaying: [
          { ...thorinLink, characterId: 'char-bram', name: 'Bram' },
        ],
      }),
      ['Vex’s player stops playing Thorin too. You stop playing Bram too.'],
    ],
    ['nothing more, while nothing is lent', view(), []],
  ])('says in its Delete %s', async (_, shown, ends) => {
    const user = userEvent.setup()
    renderTable(shown, own())

    await user.click(screen.getByRole('button', { name: 'Delete Thorin' }))
    // Every paragraph, an empty one among them.
    const [warning, ...more] = Array.from(
      screen
        .getByRole('dialog', { name: 'Delete Thorin?' })
        .querySelectorAll('p'),
      said => said.textContent,
    )
    expect(warning).toMatch(/^You stop following your campaign as/)
    expect(more).toEqual(ends)
  })

  it('says nothing of a loan while it isn’t lent', () => {
    renderTable(view(), own())

    expect(screen.queryByText(/is playing Thorin/)).toBeNull()
    expect(screen.queryByRole('button', { name: /^Take back/ })).toBeNull()
  })
})
