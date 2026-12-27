import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import { GameTable } from '../components/game-table/game-table'
import { useTableView } from '@/features/table/hooks/use-table-view'
import {
  characterSheet,
  fullerSheet,
  movingPartyView,
  wolfForm,
} from '@/mocks/sending-stone'
import { toTableSheet } from '@/utils/table-view'
import { responding as respond } from '@/utils/test-utils'
import type { Character, TableSeat } from '@/types/character'
import type { PartyView, TableGroup } from '@/types/party'
import type { TableView, Connection } from '@/types/table'

// The party sheets a character's table opens (module 0.30.0): from its sheet's Inventory tab, in a
// side panel over the sheet, through the seat's own way in.

jest.mock('@/features/table/hooks/use-table-view', () => ({
  useTableView: jest.fn(),
}))
// The Journal card (module 0.35.0), under why there's no sheet too, is tested beside it: here its
// book is an empty one, ready and closed, so nothing of it is fetched and no banner or loading line
// shows.
jest.mock('@/features/notes/hooks/use-notes', () => ({
  forgetRead: () => {},
  hasDraft: () => false,
  journalOpen: () => false,
  useNotes: (api: string) => ({
    view: {
      version: 1,
      kind: api.includes('/party/') ? 'party' : 'personal',
      journal: null,
      live: true,
      enabled: true,
      connected: true,
      canAdd: true,
      canReorder: true,
      orders: true,
      chapters: [],
      groups: [],
      entries: [],
    },
    state: 'ready',
    create: jest.fn(),
    change: jest.fn(),
    remove: jest.fn(),
    resolve: jest.fn(),
    reorder: jest.fn(),
    resolveOrder: jest.fn(),
    preview: jest.fn(),
    setDraft: jest.fn(),
    setOpen: jest.fn(),
  }),
}))
jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  useRouter: jest.fn(),
}))
// The 3D dice need WebGL; the sheet rolls without them.
jest.mock(
  '@lambersond/3d-dice-react',
  () => jest.requireActual('@/mocks/dice-renderer').NO_DICE_RENDERER,
)

const company: TableGroup = {
  id: 'company',
  name: 'The Company',
  primary: true,
}
const scouts: TableGroup = { id: 'scouts', name: 'Scouts', primary: false }

const character: Character = {
  id: 'char-1',
  name: 'Thorin',
  gameUrl: 'https://my-game.forge-vtt.com',
  campaignTitle: 'The Lonely Mountain',
  campaignId: 'c1',
  actorId: 'thorin',
}
const view = (groups?: TableGroup[]): TableView => ({
  version: 3,
  live: true,
  campaign: { title: 'The Lonely Mountain' },
  connected: true,
  messages: [],
  sheet: toTableSheet(characterSheet(), 'https://my-game.forge-vtt.com'),
  sheetVersion: 'v1',
  ...(groups && { groups }),
})
const party: PartyView = {
  version: 3,
  live: true,
  campaign: { title: 'The Lonely Mountain' },
  group: company,
  sheet: {
    members: [{ id: 'thorin', name: 'Thorin Oakenshield', own: true }],
    inventory: {
      sections: [],
      containers: [],
      currency: [],
      encumbrance: null,
      attunement: null,
    },
    description: null,
  },
}

let current: { view: TableView; connection: Connection }
const renderTable = (
  initial: TableView,
  seat?: TableSeat,
  fields: Partial<Character> = {},
  readAgain: () => void = () => {},
) => {
  current = { view: initial, connection: 'live' }
  jest
    .mocked(useTableView)
    .mockImplementation(() => ({ ...current, readAgain }))
  const who: Character = {
    ...character,
    ...(seat?.role === 'gm' && { id: 'gm:c1:thorin' }),
    ...fields,
  }
  const element = (
    <GameTable character={who} initialView={initial} seat={seat} />
  )
  const rendered = render(element)
  return {
    ...rendered,
    showing: (next: TableView) => {
      current = { ...current, view: next }
      rendered.rerender(
        <GameTable character={who} initialView={initial} seat={seat} />,
      )
    },
  }
}

/** A party's row, by what it shows: its name, then "Primary party" or "Party sheet". */
const partyRow = (name: string) =>
  new RegExp(
    `^${name.replaceAll(/[$()*+.?[\\\]^{|}]/g, String.raw`\$&`)} (Primary party|Party sheet)$`,
  )

/** Opens a party's sheet from the character's Inventory tab. */
const openParty = async (user: UserEvent, name: string) => {
  await user.click(screen.getByRole('tab', { name: 'Inventory' }))
  await user.click(screen.getByRole('button', { name: partyRow(name) }))
}

/** What was posted to be moved, and where. */
const posted = () =>
  jest
    .mocked(fetch)
    .mock.calls.filter(([, init]) => init?.method === 'POST')
    .map(([url, init]) => ({ url, body: JSON.parse(String(init?.body)) }))

describe('components/game-table, party sheets', () => {
  beforeEach(() => {
    globalThis.fetch = jest.fn(() => respond(200, party)) as typeof fetch
    jest.mocked(useRouter).mockReturnValue({ refresh: jest.fn() } as any)
  })

  it('offers no party sheet without a group to open', async () => {
    const user = userEvent.setup()
    renderTable(view())

    await user.click(screen.getByRole('tab', { name: 'Inventory' }))
    expect(screen.queryByRole('region', { name: /^Part(y|ies)$/ })).toBeNull()
    expect(screen.queryByRole('button', { name: /^Part(y|ies)/ })).toBeNull()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('offers its party sheets on the Inventory tab, never in the header', async () => {
    const user = userEvent.setup()
    renderTable(view([company]))

    // The Character tab is shown first, with the header above it.
    expect(screen.queryByRole('button', { name: /^Part(y|ies)/ })).toBeNull()

    await user.click(screen.getByRole('tab', { name: 'Inventory' }))
    const parties = screen.getByRole('region', { name: 'Party' })
    expect(parties).toHaveTextContent('The Company Primary party')
    expect(
      within(parties).getByRole('button', {
        name: 'The Company Primary party',
      }),
    ).toBeInTheDocument()
  })

  it("opens a player's party sheet over their character's, through their character, and its page", async () => {
    const user = userEvent.setup()
    renderTable(view([company]))

    await openParty(user, 'The Company')

    const panel = screen.getByRole('dialog', { name: 'The Company' })
    expect(
      await within(panel).findByRole('heading', { name: 'Members · 1' }),
    ).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledWith(
      '/api/characters/char-1/party/company',
      expect.anything(),
    )
    expect(
      within(panel).getByRole('link', { name: 'Open as page: The Company' }),
    ).toHaveAttribute('href', '/characters/char-1/party/company')
    expect(
      within(panel).getByRole('link', { name: 'Thorin Oakenshield' }),
    ).toHaveAttribute('href', '/characters/char-1')
    // It's never part of the character's sheet.
    expect(
      screen.getByRole('region', { name: 'Character' }),
    ).not.toContainElement(panel)

    await user.click(within(panel).getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it("opens the Gamemaster's through their campaign", async () => {
    const user = userEvent.setup()
    renderTable(view([company, scouts]), {
      role: 'gm',
      api: '/api/campaigns/c1/characters/thorin',
      key: 'gm:c1:thorin',
    })

    await openParty(user, 'Scouts')

    const panel = screen.getByRole('dialog', { name: 'Scouts' })
    expect(panel).toHaveTextContent(/^ScoutsParty/)
    await within(panel).findByRole('heading', { name: 'Members · 1' })
    expect(fetch).toHaveBeenCalledWith(
      '/api/campaigns/c1/party/scouts',
      expect.anything(),
    )
    expect(
      within(panel).getByRole('link', { name: 'Open as page: Scouts' }),
    ).toHaveAttribute('href', '/campaigns/c1/party/scouts')
    // The Gamemaster has no character of their own among its members.
    expect(
      within(panel).queryByRole('link', { name: 'Thorin Oakenshield' }),
    ).toBeNull()
  })

  it('stays open, saying so, once the group is no longer the player’s to see', async () => {
    const user = userEvent.setup()
    const { showing } = renderTable(view([company]))
    await openParty(user, 'The Company')
    await screen.findByRole('heading', { name: 'Members · 1' })

    // The table hears first that its access was taken away: the group leaves its list.
    showing(view())
    const panel = screen.getByRole('dialog', { name: 'The Company' })
    expect(screen.queryByRole('button', { name: /^Part(y|ies)/ })).toBeNull()

    // Then the party sheet's own poll is refused.
    jest.mocked(fetch).mockImplementation(() => respond(404))
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 3100))
    })
    expect(
      within(panel).getByRole('heading', {
        name: "This party sheet isn't available",
      }),
    ).toBeInTheDocument()
    expect(panel).toHaveTextContent(
      "It's no longer shared with your character in Foundry.",
    )
  })

  it('speaks to the Gamemaster as the Gamemaster, once the group has left their campaign', async () => {
    const user = userEvent.setup()
    jest.mocked(fetch).mockImplementation(() => respond(404))
    renderTable(view([company]), {
      role: 'gm',
      api: '/api/campaigns/c1/characters/thorin',
      key: 'gm:c1:thorin',
    })

    await openParty(user, 'The Company')

    const panel = screen.getByRole('dialog', { name: 'The Company' })
    expect(
      await within(panel).findByRole('heading', {
        name: "This party sheet isn't available",
      }),
    ).toBeInTheDocument()
    expect(panel).toHaveTextContent(
      "It's no longer in this campaign in Foundry.",
    )
    expect(panel).not.toHaveTextContent('your character')
  })
})

describe('components/game-table, taking from a party, from module 0.31.0', () => {
  const gmSeat: TableSeat = {
    role: 'gm',
    api: '/api/campaigns/c1/characters/thorin',
    key: 'gm:c1:thorin',
  }
  /** The Company's sheet, as a seat that may take from it is sent it. */
  const moving = movingPartyView({ group: company })

  beforeEach(() => {
    // Its polls are answered with the sheet, and a move posted is taken.
    globalThis.fetch = jest.fn(
      (url: string | URL | Request, init?: RequestInit) =>
        init?.method === 'POST' && String(url).endsWith('/rolls')
          ? respond(202, { id: 'req-move' })
          : respond(200, moving),
    ) as typeof fetch
    jest.mocked(useRouter).mockReturnValue({ refresh: jest.fn() } as any)
  })

  it.each([
    [
      'a player, into their character, through its own way in',
      undefined,
      '/api/characters/char-1/rolls',
      {},
    ],
    [
      'the Gamemaster, into the character whose page it is, through their seat at it',
      gmSeat,
      '/api/campaigns/c1/characters/thorin/rolls',
      { label: 'Take 1 Rope from The Company' },
    ],
  ])('lets %s take from its stash', async (_name, seat, rolls, labelled) => {
    const user = userEvent.setup()
    renderTable(view([company]), seat)

    await openParty(user, 'The Company')
    const panel = screen.getByRole('dialog', { name: 'The Company' })
    await user.click(
      await within(panel).findByRole('button', { name: 'Take Rope' }),
    )
    const dialog = screen.getByRole('dialog', { name: 'Take Rope' })
    expect(dialog).toHaveTextContent('From The Company')
    await user.click(within(dialog).getByRole('button', { name: 'Take' }))

    // Its dialog closes, and the party sheet stays open, saying where the move stands.
    expect(screen.queryByRole('dialog', { name: 'Take Rope' })).toBeNull()
    expect(screen.getByRole('dialog', { name: 'The Company' })).toBe(panel)
    expect(within(panel).getByRole('status')).toHaveTextContent(
      /^Sending to your (Gamemaster’s )?game…$/,
    )

    expect(posted()).toEqual([
      {
        url: rolls,
        body: {
          kind: 'transfer',
          transfer: {
            from: 'company',
            to: 'thorin',
            items: [{ id: 'rope00000001', quantity: 1 }],
          },
          mode: 0,
          explicit: false,
          extras: [],
          dice: [],
          ...labelled,
        },
      },
    ])
  })

  it('reads the table again as the game answers a move, not while it’s on its way (ROADMAP item 43)', async () => {
    const user = userEvent.setup()
    const readAgain = jest.fn()
    let answer = { status: 'rolling' }
    const follow = '/api/characters/char-1/rolls/req-move'
    globalThis.fetch = jest.fn(
      (url: string | URL | Request, init?: RequestInit) => {
        if (init?.method === 'POST') return respond(202, { id: 'req-move' })
        if (String(url) === follow) return respond(200, answer)
        return respond(200, moving)
      },
    ) as typeof fetch
    const follows = () =>
      jest.mocked(fetch).mock.calls.filter(([url]) => String(url) === follow)
        .length
    renderTable(view([company]), undefined, {}, readAgain)

    await openParty(user, 'The Company')
    const panel = screen.getByRole('dialog', { name: 'The Company' })
    await user.click(
      await within(panel).findByRole('button', { name: 'Take Rope' }),
    )
    const dialog = screen.getByRole('dialog', { name: 'Take Rope' })
    await user.click(within(dialog).getByRole('button', { name: 'Take' }))
    await waitFor(() => expect(follows()).toBe(1), { timeout: 3000 })
    expect(readAgain).not.toHaveBeenCalled()

    answer = { status: 'done' }
    await waitFor(() => expect(readAgain).toHaveBeenCalledTimes(1), {
      timeout: 3000,
    })
  })

  it('reads the table again as the game answers a move, though the party sheet was closed before (ROADMAP item 46)', async () => {
    const user = userEvent.setup()
    const readAgain = jest.fn()
    let answer = { status: 'rolling' }
    const follow = '/api/characters/char-1/rolls/req-move'
    globalThis.fetch = jest.fn(
      (url: string | URL | Request, init?: RequestInit) => {
        if (init?.method === 'POST') return respond(202, { id: 'req-move' })
        if (String(url) === follow) return respond(200, answer)
        return respond(200, moving)
      },
    ) as typeof fetch
    renderTable(view([company]), undefined, {}, readAgain)

    await openParty(user, 'The Company')
    const panel = screen.getByRole('dialog', { name: 'The Company' })
    await user.click(
      await within(panel).findByRole('button', { name: 'Take Rope' }),
    )
    const dialog = screen.getByRole('dialog', { name: 'Take Rope' })
    await user.click(within(dialog).getByRole('button', { name: 'Take' }))
    await user.click(within(panel).getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).toBeNull()

    answer = { status: 'done' }
    await waitFor(() => expect(readAgain).toHaveBeenCalledTimes(1), {
      timeout: 3000,
    })
  })

  it('offers nothing to take into a character while it’s transformed, as by Wild Shape, and again once it’s itself (round 0.40.0 §5.9)', async () => {
    const user = userEvent.setup()
    const shaped: TableView = {
      ...view([company]),
      sheet: toTableSheet(
        characterSheet({ form: wolfForm() }),
        'https://my-game.forge-vtt.com',
      ),
    }
    const { showing } = renderTable(shaped)

    await openParty(user, 'The Company')
    const panel = screen.getByRole('dialog', { name: 'The Company' })
    // The stash is drawn, with nothing to take from it into the Wolf.
    await within(panel).findAllByText('Rope')
    expect(
      within(panel).queryByRole('button', { name: 'Take Rope' }),
    ).toBeNull()

    showing(view([company]))
    expect(
      await within(
        screen.getByRole('dialog', { name: 'The Company' }),
      ).findByRole('button', { name: 'Take Rope' }),
    ).toBeVisible()
  })

  it("offers a character not in the campaign's roster no party sheet to take from", () => {
    renderTable(view([company]), undefined, { actorId: null })

    // Without a sheet, it has no Inventory tab to open one from.
    expect(screen.queryByRole('tab', { name: 'Inventory' })).toBeNull()
    expect(screen.queryByRole('button', { name: /^Part(y|ies)/ })).toBeNull()
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

/** Thorin's view without his sheet: withheld as too large, or not yet arrived. */
const noSheet = (groups?: TableGroup[], withheld = true): TableView => {
  const seen = view(groups)
  delete seen.sheet
  delete seen.sheetVersion
  return {
    ...seen,
    ...(withheld && {
      sheetWithheld: {
        reason: 'tooLarge' as const,
        bytes: 5_000_000,
        limit: 4_000_000,
      },
    }),
  }
}
/** The Character pane, and the column of combat and the chat beside it on a wide screen. */
const pane = () => document.querySelector('#character-pane') as HTMLElement
const column = () => pane().nextElementSibling as HTMLElement

describe('components/game-table, the party list where there’s no sheet (PR #44’s review)', () => {
  beforeEach(() => {
    globalThis.fetch = jest.fn(() => respond(200, party)) as typeof fetch
    jest.mocked(useRouter).mockReturnValue({ refresh: jest.fn() } as any)
  })

  it.each([
    ['withheld as too large', true, 'Thorin’s sheet is too large to send'],
    ['not yet arrived', false, 'Thorin’s sheet hasn’t arrived'],
  ])(
    'opens the party sheets from under why there’s no sheet, %s',
    async (_name, withheld, title) => {
      const user = userEvent.setup()
      renderTable(noSheet([company], withheld))

      expect(screen.getByText(title)).toBeVisible()
      const parties = screen.getByRole('region', { name: 'Party' })
      await user.click(
        within(parties).getByRole('button', {
          name: 'The Company Primary party',
        }),
      )
      expect(
        screen.getByRole('dialog', { name: 'The Company' }),
      ).toBeInTheDocument()
    },
  )

  it('shows the Character pane on a wide screen with parties and no sheet, and with neither, for the notes', () => {
    const { unmount } = renderTable(noSheet([company]))
    expect(pane()).toHaveClass('lg:flex')
    expect(pane()).not.toHaveClass('lg:hidden')
    expect(column()).toHaveClass('lg:w-[clamp(320px,40%,500px)]')
    unmount()

    // A character's notes need no sheet and no party (module 0.34.0).
    renderTable(noSheet())
    expect(pane()).toHaveClass('lg:flex')
    expect(pane()).not.toHaveClass('lg:hidden')
    expect(column()).toHaveClass('lg:w-[clamp(320px,40%,500px)]')
    expect(screen.queryByRole('region', { name: /^Part(y|ies)$/ })).toBeNull()
    expect(
      within(pane()).getByRole('region', { name: 'Journal' }),
    ).toBeInTheDocument()
  })

  it('keeps the side column narrow with a sheet, as ever', () => {
    renderTable(view([company]))
    expect(pane()).toHaveClass('lg:flex')
    expect(column()).toHaveClass('lg:w-[clamp(320px,40%,500px)]')
  })

  it('leaves an opener once the sheet is withdrawn while the panel is open, and it closes', async () => {
    const user = userEvent.setup()
    const { showing } = renderTable(view([company]))

    await openParty(user, 'The Company')
    const panel = screen.getByRole('dialog', { name: 'The Company' })
    showing(noSheet([company]))
    await user.click(within(panel).getByRole('button', { name: 'Close' }))

    expect(screen.queryByRole('dialog', { name: 'The Company' })).toBeNull()
    expect(
      screen.getByRole('button', { name: 'The Company Primary party' }),
    ).toBeInTheDocument()
  })

  it('lists the parties once, under the sheet’s Inventory or why there’s none, never both', async () => {
    const user = userEvent.setup()
    renderTable(view([company, scouts]))
    await user.click(screen.getByRole('tab', { name: 'Inventory' }))

    expect(screen.getAllByRole('region', { name: 'Parties' })).toHaveLength(1)
    expect(document.querySelectorAll('[id="inventory-parties"]')).toHaveLength(
      1,
    )
  })

  it('gives the party panel over the Inventory ids of its own, which its labels resolve inside it', async () => {
    globalThis.fetch = jest.fn(() =>
      respond(200, movingPartyView({ group: company })),
    ) as typeof fetch
    const user = userEvent.setup()
    renderTable({
      ...view([company]),
      sheet: toTableSheet(fullerSheet(), 'https://my-game.forge-vtt.com'),
    })

    await openParty(user, 'The Company')
    const panel = screen.getByRole('dialog', { name: 'The Company' })
    const containers = await within(panel).findByRole('region', {
      name: 'Containers',
    })
    const ids = [...document.querySelectorAll('[id]')].map(({ id }) => id)
    expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([])
    const label = document.querySelector(
      `#${CSS.escape(containers.getAttribute('aria-labelledby') ?? '')}`,
    )
    expect(panel.contains(label)).toBe(true)
    // The character's own keep theirs.
    expect(document.querySelector('#inventory-containers')).not.toBeNull()
    expect(
      panel.contains(document.querySelector('#inventory-containers')),
    ).toBe(false)
  })
})
