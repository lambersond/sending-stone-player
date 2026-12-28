import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { GameTable } from '../components/game-table/game-table'
import { POLL_INTERVAL } from '@/constants/polling'
import { TOASTS_KEY } from '@/features/rolling/utils/roll-toasts'
import { useTableView } from '@/features/table/hooks/use-table-view'
import { tableIceKnife } from '@/mocks/dice-asks'
import {
  biteAction,
  characterSheet,
  druidSheet,
  frostBreathAction,
  mockCompanionSheet,
  mockCompanionView,
  sheetAction,
  wildShapeBlock,
  withCombats,
} from '@/mocks/sending-stone'
import { toTableSheet } from '@/utils/table-view'
import { advance } from '@/utils/test-utils'
import type { Character } from '@/types/character'
import type {
  CompanionView,
  TableCombat,
  TableCompanion,
  TableMessage,
  TableView,
  Connection,
} from '@/types/table'

/*
 * A character's page with its companions (module 0.36.0): the row of tabs above the sheet, the
 * panes, kept and dropped, and the combat seen as the character's. The page's view is what each
 * test says; each companion's own, and every roll, come through `fetch`, which stands in for the
 * routes. The 3D dice need WebGL: a stand-in renderer, counted as it's made, that's never ready.
 */
jest.mock('@/features/table/hooks/use-table-view', () => ({
  useTableView: jest.fn(),
}))
jest.mock('@/features/notes/hooks/use-notes', () => ({
  hasDraft: () => false,
  journalOpen: () => false,
  useNotes: () => ({
    view: {
      version: 1,
      kind: 'personal',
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
const mockRenderers = jest.fn()
jest.mock('@lambersond/3d-dice-core', () => ({
  ...jest.requireActual('@lambersond/3d-dice-core'),
  DiceRenderer: jest.fn().mockImplementation(() => {
    mockRenderers()
    return {
      isReady: false,
      subscribe: () => () => {},
      ensure: () => {},
      dispose: () => {},
      roll: jest.fn(),
    }
  }),
}))

const GAME = 'https://my-game.forge-vtt.com'

const character: Character = {
  id: 'char-1',
  name: 'Thorin',
  gameUrl: GAME,
  campaignTitle: 'The Lonely Mountain',
  campaignId: 'c1',
  actorId: 'actor-thorin',
}

/** A hit, its damage to follow. */
const HIT = {
  status: 'done',
  visible: true,
  total: 17,
  attack: { outcome: 'hit' },
  damage: {
    critical: false,
    plannable: true,
    rolls: [
      { formula: '1d8 + 3', type: 'slashing', dice: [{ faces: 8, number: 1 }] },
    ],
  },
}

/** A recharge the game made, its uses back. */
const DONE_RECHARGE = {
  status: 'done',
  visible: true,
  rolls: [],
  outcome: 'success',
}

/** Thorin's sheet, with a warhammer whose attacks the game makes. */
const thorinSheet = toTableSheet(
  characterSheet({
    actions: [
      {
        id: 'action',
        label: 'Actions',
        actions: [
          biteAction({
            id: 'hammer',
            name: 'Warhammer',
            attackId: 'hammerAttack',
            tableDamage: undefined,
          }),
        ],
      },
    ],
  }),
  GAME,
)

const owned = (key: string, name: string): TableCompanion => ({
  key,
  name,
  kind: 'owned',
})
const summoned = (key: string, name = 'Bat'): TableCompanion => ({
  key,
  name,
  kind: 'summoned',
  from: 'Find Familiar',
})
const BRAKKA = owned('wolfBrakka', 'Brakka')

const view = (fields: Partial<TableView> = {}): TableView =>
  withCombats({
    version: 3,
    live: true,
    campaign: { title: 'The Lonely Mountain' },
    connected: true,
    messages: [],
    sheet: thorinSheet,
    rollsToTable: ['ability', 'attack', 'damage'],
    rollFeatures: [],
    ...fields,
  })

/** A companion's own view, as its route answers it, with its sheet. */
const companionView = (
  companion: TableCompanion,
  fields: Partial<CompanionView> = {},
): CompanionView =>
  mockCompanionView({
    companion,
    sheet: toTableSheet(mockCompanionSheet(), GAME),
    rollsToTable: ['ability', 'attack', 'damage'],
    rollFeatures: [],
    ...fields,
  })

/** An attack in the page's chat, by its message's id, and whether its damage was rolled. */
const attackMessage = (id: string, damageRolled?: true): TableMessage => ({
  id,
  sentAt: '2026-10-04T19:29:00.000Z',
  speaker: 'Thorin',
  side: 'me',
  whisper: false,
  kind: 'roll',
  rolls: [],
  targets: [],
  ...(damageRolled && { damageRolled }),
})

let current: { view: TableView; connection: Connection }
const showing = (next: TableView) => {
  current = { ...current, view: next }
}

/**
 * The routes: each companion's view by its key (404 for none, or the error it's set to), its rolls
 * and the character's, answered by id as `answers` says at the time. Everything asked, in order.
 */
let companionViews: Map<string, CompanionView | 404 | 500>
let answers: Record<string, Record<string, unknown>>
let asked: { url: string; method: string }[]
const route = () => {
  asked = []
  globalThis.fetch = jest.fn(async (url: string, init?: RequestInit) => {
    const path = String(url)
    const method = init?.method ?? 'GET'
    asked.push({ url: path, method })
    const table = /\/companions\/([^/]+)\/table/.exec(path)
    if (table) {
      const found = companionViews.get(table[1])
      if (!found || found === 404 || found === 500) {
        const status = found || 404
        return { ok: false, status, json: async () => ({}) } as Response
      }
      return { ok: true, status: 200, json: async () => found } as Response
    }
    if (method === 'POST') {
      const posts = asked.filter(each => each.method === 'POST').length
      return {
        ok: true,
        status: 202,
        json: async () => ({ id: `req-${posts}` }),
      } as Response
    }
    const id = path.split('/').at(-1) ?? ''
    return {
      ok: true,
      status: 200,
      json: async () => ({ id, status: 'pending', ...answers[id] }),
    } as Response
  }) as typeof fetch
}

const page = (who: Character = character) => (
  <GameTable character={who} initialView={current.view} />
)

const renderTable = (initial: TableView, who: Character = character) => {
  current = { view: initial, connection: 'live' }
  jest
    .mocked(useTableView)
    .mockImplementation(() => ({ ...current, readAgain: () => {} }))
  return render(page(who))
}

/** Shows a new view of the page, as a poll does. */
const poll = (
  next: TableView,
  rerender: (ui: React.ReactElement) => void,
  who: Character = character,
) => {
  showing(next)
  rerender(page(who))
}

const switcher = () =>
  screen.getByRole('tablist', { name: 'Character and companions' })
const creatureTab = (name: string | RegExp) =>
  within(switcher()).getByRole('tab', { name })
/** How many times a companion's view was asked for. */
const tableAsks = (key: string) =>
  asked.filter(({ url }) => url.includes(`/companions/${key}/table`)).length
/** What the character's own pane sent, not a companion's. */
const characterPosts = () =>
  asked.filter(
    ({ method, url }) => method === 'POST' && !url.includes('/companions/'),
  )
/** How many times a roll's answer was asked for. */
const follows = (id: string) =>
  asked.filter(({ url }) => url.endsWith(`/rolls/${id}`)).length
/** Whether a toast in view says this. */
const toasted = (words: string) =>
  screen
    .queryAllByRole('log', { name: 'Roll results' })
    .some(log => log.textContent?.includes(words))

/** The page's live status, in the table's header, the first on the page. */
const live = () => within(screen.getAllByRole('banner')[0]).getByRole('status')

const panelOf = (key: string) =>
  document.querySelector<HTMLElement>(`#creature-panel-${key}`)

/** Waits for a companion's pane to show its sheet. */
const sheetOf = async (key: string) => {
  await waitFor(() =>
    expect(
      panelOf(key)?.querySelector('[aria-label="Character sheet"]'),
    ).not.toBeNull(),
  )
  return within(panelOf(key) as HTMLElement)
}

beforeEach(() => {
  globalThis.localStorage.clear()
  globalThis.sessionStorage.clear()
  globalThis.localStorage.setItem(TOASTS_KEY, 'off')
  mockRenderers.mockClear()
  companionViews = new Map()
  answers = {}
  route()
})

type User = ReturnType<typeof userEvent.setup>

/** Chooses each of these in turn, its sheet shown before the next. */
const visit = async (user: User, names: string[]) => {
  for (const name of names) {
    await user.click(creatureTab(name))
    await sheetOf(name.toLowerCase())
  }
}

const fight = (fields: Partial<TableCombat> = {}): TableCombat => ({
  id: 'cmbt1',
  name: null,
  underWay: true,
  active: true,
  round: 2,
  currentId: 'c-brakka',
  combatants: [
    {
      id: 'c-brakka',
      name: 'Brakka',
      initiative: 18,
      defeated: false,
      side: 'party',
      yours: true,
      companion: 'wolfBrakka',
      hp: { value: 11, max: 11, temp: 0 },
    },
    {
      id: 'c-thorin',
      name: 'Thorin',
      initiative: 17,
      defeated: false,
      side: 'me',
    },
    {
      id: 'c-goblin',
      name: 'Goblin',
      initiative: 12,
      defeated: false,
      side: 'other',
    },
  ],
  ...fields,
})

describe('components/game-table/game-table, with companions', () => {
  it('throws every pane’s dice on one renderer', async () => {
    const user = userEvent.setup()
    const three = [BRAKKA, summoned('bat1'), owned('drake', 'Drake')]
    for (const each of three) companionViews.set(each.key, companionView(each))
    renderTable(view({ companions: three }))
    for (const name of ['Brakka', 'Bat', 'Drake']) {
      await user.click(creatureTab(name))
    }
    await sheetOf('drake')
    expect(panelOf('wolfBrakka')).not.toBeNull()
    expect(panelOf('bat1')).not.toBeNull()
    expect(mockRenderers).toHaveBeenCalledTimes(1)
  })

  it('keeps the character’s pane as a companion appears, its damage still to roll', async () => {
    const user = userEvent.setup()
    answers['req-1'] = HIT
    const { rerender } = renderTable(view())
    expect(
      screen.queryByRole('tablist', { name: 'Character and companions' }),
    ).toBeNull()
    await user.click(screen.getByRole('tab', { name: 'Actions' }))
    await user.click(
      screen.getByRole('button', { name: 'Warhammer attack, +4' }),
    )
    expect(
      await screen.findByRole(
        'button',
        { name: 'Roll damage' },
        { timeout: 3000 },
      ),
    ).toBeInTheDocument()
    companionViews.set(BRAKKA.key, companionView(BRAKKA))
    poll(view({ companions: [BRAKKA] }), rerender)
    expect(switcher()).toBeInTheDocument()
    // The same pane: still on Actions, its attack's damage still offered.
    expect(screen.getByRole('tab', { name: 'Actions' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(
      screen.getByRole('button', { name: 'Roll damage' }),
    ).toBeInTheDocument()
    expect(mockRenderers).toHaveBeenCalledTimes(1)
  })

  describe('the character’s pane, while a companion’s is shown', () => {
    /** Thorin's Battle Cry, its foes' save, out of a fight at no one, its damage to follow. */
    const cryThorin = toTableSheet(
      characterSheet({
        actions: [
          {
            id: 'action',
            label: 'Actions',
            actions: [
              sheetAction({
                id: 'cry',
                name: 'Battle Cry',
                save: { ability: 'DEX', dc: 13 },
                damage: [{ formula: '1d6', type: 'Thunder', healing: false }],
                activity: {
                  id: 'crySave',
                  type: 'save',
                  targets: {
                    self: false,
                    area: false,
                    count: 1,
                    perLevel: null,
                    affects: 'creature',
                  },
                },
              }),
            ],
          },
        ],
      }),
      GAME,
    )
    it('offers the damage of its use that comes due meanwhile, rather than rolling it', async () => {
      const user = userEvent.setup()
      companionViews.set(BRAKKA.key, companionView(BRAKKA))
      renderTable(
        view({
          companions: [BRAKKA],
          sheet: cryThorin,
          rollsToTable: ['use', 'damage', 'ability'],
        }),
      )
      const thorin = within(panelOf('self') as HTMLElement)
      await user.click(thorin.getByRole('tab', { name: 'Actions' }))
      await user.click(
        thorin.getByRole('button', {
          name: 'Battle Cry, DEX saving throw DC 13',
        }),
      )
      expect(characterPosts()).toHaveLength(1)
      await user.click(creatureTab('Brakka'))
      await sheetOf('wolfBrakka')
      answers['req-1'] = {
        status: 'done',
        visible: true,
        rolls: [],
        use: { type: 'save' },
        damage: {
          critical: false,
          plannable: true,
          rolls: [
            {
              formula: '1d6',
              type: 'thunder',
              dice: [{ faces: 6, number: 1 }],
            },
          ],
        },
      }
      expect(
        await thorin.findByRole(
          'button',
          { name: 'Roll damage', hidden: true },
          { timeout: 3000 },
        ),
      ).toBeInTheDocument()
      expect(characterPosts()).toHaveLength(1)
    })

    it('pops no toast for a roll answered meanwhile, nor once it’s shown again', async () => {
      globalThis.localStorage.setItem(TOASTS_KEY, 'on')
      const user = userEvent.setup()
      companionViews.set(BRAKKA.key, companionView(BRAKKA))
      renderTable(view({ companions: [BRAKKA] }))
      await user.click(
        within(panelOf('self') as HTMLElement).getByRole('button', {
          name: 'Strength check, +4',
        }),
      )
      await user.click(creatureTab('Brakka'))
      await sheetOf('wolfBrakka')
      // Answered, and its answer followed, while hidden.
      const before = follows('req-1')
      answers['req-1'] = { status: 'done', visible: true, total: 12 }
      await waitFor(() => expect(follows('req-1')).toBeGreaterThan(before), {
        timeout: 3000,
      })
      await act(async () => {})
      expect(toasted('Strength check')).toBe(false)
      await user.click(creatureTab('Thorin'))
      expect(toasted('Strength check')).toBe(false)
    })
  })

  it('reads the table again as the game answers a recharge from the character’s pane, and a companion’s own view for its own (ROADMAP item 39)', async () => {
    const user = userEvent.setup()
    const readAgain = jest.fn()
    companionViews.set(
      BRAKKA.key,
      companionView(BRAKKA, { rollsToTable: ['recharge'] }),
    )
    current = {
      view: view({
        companions: [BRAKKA],
        sheet: toTableSheet(
          characterSheet({
            actions: [
              {
                id: 'action',
                label: 'Actions',
                actions: [frostBreathAction()],
              },
            ],
          }),
          GAME,
        ),
        rollsToTable: ['recharge'],
      }),
      connection: 'live',
    }
    jest
      .mocked(useTableView)
      .mockImplementation(() => ({ ...current, readAgain }))
    render(page())
    const recharge = { name: 'Roll Frost Breath’s recharge: 5 or more on a d6' }
    const thorin = within(panelOf('self') as HTMLElement)
    await user.click(thorin.getByRole('tab', { name: 'Actions' }))
    await user.click(thorin.getByRole('button', recharge))
    await waitFor(() => expect(follows('req-1')).toBe(1), { timeout: 3000 })
    expect(readAgain).not.toHaveBeenCalled()
    answers['req-1'] = DONE_RECHARGE
    await waitFor(() => expect(readAgain).toHaveBeenCalledTimes(1), {
      timeout: 3000,
    })

    // The companion's, its own view read again at once, not a poll later, and not the table.
    await user.click(creatureTab('Brakka'))
    const brakka = await sheetOf('wolfBrakka')
    await user.click(brakka.getByRole('tab', { name: 'Actions' }))
    answers['req-2'] = DONE_RECHARGE
    const before = tableAsks('wolfBrakka')
    await user.click(brakka.getByRole('button', recharge))
    await waitFor(() => expect(follows('req-2')).toBe(1), { timeout: 3000 })
    await waitFor(
      () => expect(tableAsks('wolfBrakka')).toBeGreaterThan(before),
      { timeout: 500 },
    )
    expect(readAgain).toHaveBeenCalledTimes(1)
  })

  it('reads the shown companion’s view again as the table hears of a change, not a poll later', async () => {
    const user = userEvent.setup()
    companionViews.set(BRAKKA.key, companionView(BRAKKA, { version: 3 }))
    const { rerender } = renderTable(view({ companions: [BRAKKA] }))
    await user.click(creatureTab('Brakka'))
    await sheetOf('wolfBrakka')
    const before = tableAsks('wolfBrakka')

    poll(view({ version: 4, companions: [BRAKKA] }), rerender)
    await waitFor(
      () => expect(tableAsks('wolfBrakka')).toBeGreaterThan(before),
      { timeout: 500 },
    )
  })

  it('prefixes every id in a companion’s pane, so that none on the page is repeated', async () => {
    const user = userEvent.setup()
    companionViews.set(BRAKKA.key, companionView(BRAKKA))
    renderTable(view({ companions: [BRAKKA] }))
    await user.click(creatureTab('Brakka'))
    await sheetOf('wolfBrakka')
    expect(
      panelOf('wolfBrakka')?.querySelector(
        '#creature-wolfBrakka-sheet-tab-character',
      ),
    ).toHaveAttribute('aria-selected', 'true')
    expect(
      panelOf('self')?.querySelector('#sheet-tab-character'),
    ).toBeInTheDocument()
    const ids = [...document.querySelectorAll('[id]')].map(({ id }) => id)
    expect(ids.filter((id, at) => ids.indexOf(id) !== at)).toEqual([])
  })

  it('mounts a companion’s pane as it’s first chosen, and keeps it, hidden, as another is', async () => {
    const user = userEvent.setup()
    companionViews.set(BRAKKA.key, companionView(BRAKKA))
    renderTable(view({ companions: [BRAKKA] }))
    expect(panelOf('wolfBrakka')).toBeNull()
    expect(creatureTab('Brakka')).not.toHaveAttribute('aria-controls')
    // The character's own panel, labelled by its tab.
    expect(panelOf('self')).toHaveAttribute('role', 'tabpanel')
    expect(panelOf('self')).toHaveAttribute(
      'aria-labelledby',
      'creature-tab-self',
    )
    await user.click(creatureTab('Brakka'))
    const brakka = await sheetOf('wolfBrakka')
    expect(brakka.getByRole('heading', { name: 'Brakka' })).toBeInTheDocument()
    expect(panelOf('self')).toHaveAttribute('hidden')
    expect(creatureTab('Brakka')).toHaveAttribute(
      'aria-controls',
      'creature-panel-wolfBrakka',
    )
    await user.click(creatureTab('Thorin'))
    expect(panelOf('wolfBrakka')).toHaveAttribute('hidden')
    expect(panelOf('self')).not.toHaveAttribute('hidden')
  })

  describe('at most four panes', () => {
    const five = ['Ash', 'Birch', 'Cedar', 'Elm', 'Fir'].map(name =>
      owned(name.toLowerCase(), name),
    )

    beforeEach(() => {
      for (const each of five) companionViews.set(each.key, companionView(each))
    })

    it('unmounts the least recently shown as a fifth is chosen', async () => {
      const user = userEvent.setup()
      renderTable(view({ companions: five }))
      await visit(user, ['Ash', 'Birch', 'Cedar', 'Elm'])
      expect(panelOf('ash')).not.toBeNull()
      await visit(user, ['Fir'])
      expect(panelOf('ash')).toBeNull()
      expect(
        ['birch', 'cedar', 'elm', 'fir'].map(key => !!panelOf(key)),
      ).toEqual([true, true, true, true])
      // Shown again, its pane is new, and has nothing of its own yet.
      await visit(user, ['Ash'])
      expect(panelOf('birch')).toBeNull()
    })

    it('never one with damage to roll', async () => {
      const user = userEvent.setup()
      answers['req-1'] = HIT
      renderTable(view({ companions: five }))
      await visit(user, ['Ash'])
      const ash = within(panelOf('ash') as HTMLElement)
      await user.click(ash.getByRole('tab', { name: 'Actions' }))
      await user.click(ash.getByRole('button', { name: 'Bite attack, +4' }))
      await ash.findByRole('button', { name: 'Roll damage' }, { timeout: 3000 })
      await visit(user, ['Birch', 'Cedar', 'Elm'])
      // Its tab says so while another is shown.
      expect(creatureTab(/^Ash/)).toHaveAccessibleName('Ash, damage to roll')
      await visit(user, ['Fir'])
      expect(panelOf('ash')).not.toBeNull()
      expect(panelOf('birch')).toBeNull()
    })

    it('never one with a roll on its way', async () => {
      const user = userEvent.setup()
      renderTable(view({ companions: five }))
      await visit(user, ['Ash'])
      const ash = within(panelOf('ash') as HTMLElement)
      await user.click(ash.getByRole('tab', { name: 'Actions' }))
      await user.click(ash.getByRole('button', { name: 'Bite attack, +4' }))
      await waitFor(() =>
        expect(asked.some(({ method }) => method === 'POST')).toBe(true),
      )
      await visit(user, ['Birch', 'Cedar', 'Elm', 'Fir'])
      expect(panelOf('ash')).not.toBeNull()
      expect(panelOf('birch')).toBeNull()
    })
  })

  it('offers no damage the chat says was rolled in Foundry, a hidden companion’s or the character’s, until that roll is deleted (ROADMAP item 214)', async () => {
    const user = userEvent.setup()
    companionViews.set(BRAKKA.key, companionView(BRAKKA))
    answers = {
      'req-1': { ...HIT, messageId: 'bite' },
      'req-2': { ...HIT, messageId: 'hammer' },
    }
    const { rerender } = renderTable(view({ companions: [BRAKKA] }))
    const button = { name: 'Roll damage' }
    const hit = async (key: string, attack: string) => {
      const pane = within(panelOf(key) as HTMLElement)
      await user.click(pane.getByRole('tab', { name: 'Actions' }))
      await user.click(pane.getByRole('button', { name: attack }))
      await pane.findByRole('button', button, { timeout: 3000 })
      return pane
    }
    await user.click(creatureTab('Brakka'))
    await sheetOf('wolfBrakka')
    await hit('wolfBrakka', 'Bite attack, +4')
    await user.click(creatureTab('Thorin'))
    const thorin = await hit('self', 'Warhammer attack, +4')
    const chat = (...messages: TableMessage[]) =>
      poll(view({ companions: [BRAKKA], messages }), rerender)
    const owes = 'Brakka, damage to roll'
    expect(creatureTab(/^Brakka/)).toHaveAccessibleName(owes)

    chat(attackMessage('bite', true), attackMessage('hammer'))
    expect(creatureTab(/^Brakka/)).toHaveAccessibleName('Brakka')
    expect(thorin.getByRole('button', button)).toBeInTheDocument()

    // The roll of the bite's is deleted in Foundry, and the hammer's rolled.
    chat(attackMessage('bite'), attackMessage('hammer', true))
    expect(creatureTab(/^Brakka/)).toHaveAccessibleName(owes)
    expect(thorin.queryByRole('button', button)).toBeNull()
    expect(
      thorin.getByRole('region', { name: 'Your rolls' }),
    ).toHaveTextContent('At the table: 17 · Hit · damage rolled in the game')

    // Both are older by now than the chat goes back, where another's was rolled.
    chat(attackMessage('later', true))
    expect(creatureTab(/^Brakka/)).toHaveAccessibleName(owes)
    expect(thorin.queryByRole('button', button)).toBeNull()
  })

  it('keeps a gone companion’s tab, marked, until it’s chosen and left, then drops it and its pane', async () => {
    const user = userEvent.setup()
    const bat = summoned('bat1')
    companionViews.set(BRAKKA.key, companionView(BRAKKA))
    companionViews.set(bat.key, 404)
    const { rerender } = renderTable(view({ companions: [BRAKKA, bat] }))
    poll(view({ companions: [BRAKKA] }), rerender)
    const gone = creatureTab('Bat')
    expect(gone).toHaveAttribute('data-kind', 'gone')
    expect(gone).toHaveAccessibleDescription(
      'No longer with Thorin in your Gamemaster’s game',
    )
    // Choosing another first leaves it be.
    await user.click(creatureTab('Brakka'))
    expect(creatureTab('Bat')).toBeInTheDocument()
    await user.click(creatureTab('Bat'))
    expect(
      await screen.findByText(
        'Bat is no longer with Thorin in your Gamemaster’s game.',
      ),
    ).toBeInTheDocument()
    expect(panelOf('bat1')).not.toBeNull()
    await user.click(creatureTab('Thorin'))
    expect(within(switcher()).queryByRole('tab', { name: 'Bat' })).toBeNull()
    expect(panelOf('bat1')).toBeNull()
  })

  describe('as the last gone tab is left for the character’s, the row going', () => {
    // A browser focuses nothing inside a hidden element; jsdom does, so here it's refused.
    beforeEach(() => {
      const focus = HTMLElement.prototype.focus
      jest.spyOn(HTMLElement.prototype, 'focus').mockImplementation(function (
        this: HTMLElement,
        options,
      ) {
        // eslint-disable-next-line unicorn/no-this-outside-of-class -- the element focused
        if (!this.closest('[hidden]')) focus.call(this, options)
      })
    })
    afterEach(() => jest.restoreAllMocks())

    it.each([
      ['its tab clicked', (user: User) => user.click(creatureTab('Thorin'))],
      ['Home', (user: User) => user.keyboard('{Home}')],
      ['Left', (user: User) => user.keyboard('{ArrowLeft}')],
    ])(
      'hands focus to the character’s sheet as it’s shown, with %s',
      async (_, leave) => {
        const user = userEvent.setup()
        const bat = summoned('bat1')
        companionViews.set(bat.key, 404)
        const { rerender } = renderTable(view({ companions: [bat] }))
        poll(view({ companions: [] }), rerender)
        await user.click(creatureTab('Bat'))
        await screen.findByText(
          'Bat is no longer with Thorin in your Gamemaster’s game.',
        )
        expect(panelOf('self')).toHaveAttribute('hidden')
        await leave(user)
        expect(
          screen.queryByRole('tablist', { name: 'Character and companions' }),
        ).toBeNull()
        expect(panelOf('self')).not.toHaveAttribute('hidden')
        await waitFor(() =>
          expect(document.querySelector('#sheet-tab-character')).toHaveFocus(),
        )
      },
    )
  })

  it('says the page is reconnecting while the shown companion’s view can’t be read', async () => {
    const user = userEvent.setup()
    companionViews.set(BRAKKA.key, 500)
    renderTable(view({ companions: [BRAKKA] }))
    expect(live()).toHaveTextContent('Live')

    await user.click(creatureTab('Brakka'))
    await waitFor(() => expect(live()).toHaveTextContent('Reconnecting'))

    await user.click(creatureTab('Thorin'))
    expect(live()).toHaveTextContent('Live')
  })

  it('reads the shown companion’s view at once as the page is answered again after it couldn’t be, and asks nothing more as the companion’s own question alone is (ROADMAP item 211)', async () => {
    jest.useFakeTimers()
    try {
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
      const shown = view({ companions: [BRAKKA] })
      companionViews.set(BRAKKA.key, 500)
      const { rerender } = renderTable(shown)
      await user.click(creatureTab('Brakka'))
      await advance(0)
      expect(live()).toHaveTextContent('Reconnecting')

      // Its own question answered, the page's never having failed: nothing more is asked.
      companionViews.set(BRAKKA.key, companionView(BRAKKA))
      const before = tableAsks('wolfBrakka')
      await advance(POLL_INTERVAL * 2)
      expect(live()).toHaveTextContent('Live')
      expect(tableAsks('wolfBrakka')).toBe(before + 1)

      current.connection = 'reconnecting'
      poll(shown, rerender)
      await advance(0)
      expect(tableAsks('wolfBrakka')).toBe(before + 1)
      current.connection = 'live'
      poll(shown, rerender)
      await advance(0)
      expect(tableAsks('wolfBrakka')).toBe(before + 2)
    } finally {
      jest.useRealTimers()
    }
  })

  it('mounts afresh a companion listed again after its route said it was gone', async () => {
    const user = userEvent.setup()
    companionViews.set(BRAKKA.key, 404)
    const { rerender } = renderTable(view({ companions: [BRAKKA] }))
    await user.click(creatureTab('Brakka'))
    expect(
      await screen.findByText(
        'Brakka is no longer with Thorin in your Gamemaster’s game.',
      ),
    ).toBeInTheDocument()
    poll(view({ companions: [] }), rerender)
    expect(creatureTab('Brakka')).toHaveAttribute('data-kind', 'gone')
    const before = tableAsks('wolfBrakka')
    companionViews.set(BRAKKA.key, companionView(BRAKKA))
    poll(view({ companions: [BRAKKA] }), rerender)
    expect(creatureTab('Brakka')).toHaveAttribute('data-kind', 'owned')
    const brakka = await sheetOf('wolfBrakka')
    expect(tableAsks('wolfBrakka')).toBeGreaterThan(before)
    expect(
      brakka.getByRole('button', { name: 'Strength check, +4' }),
    ).toBeEnabled()
    expect(brakka.queryByRole('note')).toBeNull()
  })

  // Gone and back between two of the page's polls: the row never saw it go, but its pane did.
  it.each([
    ['as it mounts', false],
    ['with its sheet shown', true],
  ])(
    'mounts afresh a companion its route said was gone %s, while the row listed it throughout',
    async (_, sheetFirst) => {
      const user = userEvent.setup()
      companionViews.set(BRAKKA.key, sheetFirst ? companionView(BRAKKA) : 404)
      const { rerender } = renderTable(view({ companions: [BRAKKA] }))
      await user.click(creatureTab('Brakka'))
      if (sheetFirst) {
        await sheetOf('wolfBrakka')
        // Shown again, its pane asks at once, and is told it's gone.
        companionViews.set(BRAKKA.key, 404)
        await user.click(creatureTab('Thorin'))
        await user.click(creatureTab('Brakka'))
      }
      const told = within(panelOf('wolfBrakka') as HTMLElement)
      expect(await told.findByRole('note')).toHaveTextContent(
        'Brakka is no longer with Thorin in your Gamemaster’s game.',
      )
      expect(creatureTab('Brakka')).toHaveAttribute('data-kind', 'owned')
      const lostPanel = panelOf('wolfBrakka')
      const before = tableAsks('wolfBrakka')
      // Back, and the page's next view, a later one, lists it still.
      companionViews.set(BRAKKA.key, companionView(BRAKKA))
      poll(view({ version: 4, companions: [{ ...BRAKKA }] }), rerender)
      await waitFor(() =>
        expect(tableAsks('wolfBrakka')).toBeGreaterThan(before),
      )
      expect(panelOf('wolfBrakka')).not.toBe(lostPanel)
      const brakka = await sheetOf('wolfBrakka')
      expect(brakka.queryByRole('note')).toBeNull()
      expect(
        brakka.getByRole('button', { name: 'Strength check, +4' }),
      ).toBeEnabled()
      // Once only: a later view leaves the pane as it is.
      const back = panelOf('wolfBrakka')
      poll(view({ version: 5, companions: [{ ...BRAKKA }] }), rerender)
      expect(panelOf('wolfBrakka')).toBe(back)
    },
  )

  it('numbers repeated names, each keeping its number, and drops it once one is left', async () => {
    const user = userEvent.setup()
    const bats = [summoned('b1'), summoned('b2'), summoned('b3')]
    const { rerender } = renderTable(view({ companions: bats.slice(0, 2) }))
    expect(creatureTab('Bat 1')).toBeInTheDocument()
    expect(creatureTab('Bat 2')).toBeInTheDocument()
    // Bat 1 leaves: its tab stays, still Bat 1, until it's been shown and left.
    poll(view({ companions: [bats[1]] }), rerender)
    expect(creatureTab('Bat 1')).toHaveAttribute('data-kind', 'gone')
    await user.click(creatureTab('Bat 1'))
    await user.click(creatureTab('Thorin'))
    expect(creatureTab('Bat')).toHaveAttribute('data-key', 'b2')
    // With three, Bat 1 leaving keeps Bat 2 and Bat 3.
    poll(view({ companions: bats }), rerender)
    expect(
      ['Bat 1', 'Bat 2', 'Bat 3'].map(name => creatureTab(name).dataset.key),
    ).toEqual(['b1', 'b2', 'b3'])
    poll(view({ companions: [bats[1], bats[2]] }), rerender)
    await user.click(creatureTab('Bat 1'))
    await user.click(creatureTab('Thorin'))
    expect(within(switcher()).queryByRole('tab', { name: 'Bat 1' })).toBeNull()
    expect(creatureTab('Bat 2')).toHaveAttribute('data-key', 'b2')
    expect(creatureTab('Bat 3')).toHaveAttribute('data-key', 'b3')
  })

  describe('in a fight', () => {
    it('shows the companion as Yours, its turn as the player’s, and opens its tab from there', async () => {
      const user = userEvent.setup()
      companionViews.set(BRAKKA.key, companionView(BRAKKA))
      renderTable(view({ companions: [BRAKKA], combat: fight() }))
      // Its tab and the Combat tab say it's its turn.
      expect(creatureTab(/^Brakka/)).toHaveAccessibleName('Brakka, its turn')
      await user.click(
        screen.getByRole('button', { name: 'Combat , your turn' }),
      )
      const combat = within(screen.getByRole('region', { name: 'Combat' }))
      expect(
        combat.getByRole('heading', { name: 'Brakka’s turn' }),
      ).toHaveClass('text-primary')
      expect(combat.getAllByRole('listitem')[0]).toHaveTextContent('Yours')
      await user.click(combat.getByRole('button', { name: 'its tab' }))
      expect(screen.getByRole('button', { name: 'Character' })).toHaveAttribute(
        'aria-current',
        'page',
      )
      expect(creatureTab('Brakka')).toHaveAttribute('aria-selected', 'true')
      await waitFor(() => expect(creatureTab('Brakka')).toHaveFocus())
    })

    it('marks Combat for a companion’s turn, but not a gone one’s', () => {
      const { rerender } = renderTable(
        view({ companions: [BRAKKA], combat: fight() }),
      )
      expect(
        screen.getByRole('button', { name: 'Combat , your turn' }),
      ).toBeInTheDocument()
      // No longer listed, the combat gives it no key.
      const unlisted = fight()
      poll(
        view({
          companions: [],
          combat: {
            ...unlisted,
            combatants: unlisted.combatants.map(combatant =>
              combatant.id === 'c-brakka'
                ? {
                    ...combatant,
                    yours: undefined,
                    companion: undefined,
                    side: 'other' as const,
                  }
                : combatant,
            ),
          },
        }),
        rerender,
      )
      expect(screen.getByRole('button', { name: 'Combat' })).toBeInTheDocument()
      expect(creatureTab('Brakka')).toHaveAccessibleName('Brakka')
    })
  })

  // Ten minutes each: their time runs from when this file is read, over a minute before their test
  // on a busy machine.
  it.each<[string, Partial<TableView>]>([
    [
      'a save',
      {
        prompts: [
          {
            id: 'msg2-thorin',
            type: 'concentration',
            abilities: ['con'],
            expiresAt: new Date(Date.now() + 600_000).toISOString(),
          },
        ],
      },
    ],
    [
      'from module 0.44.0 its player’s dice, on the sheet’s banner',
      {
        diceAsks: [
          tableIceKnife({
            expiresAt: new Date(Date.now() + 600_000).toISOString(),
          }),
        ],
      },
    ],
  ])(
    'marks the character’s tab while its game asks %s and a companion is chosen',
    async (_, asked) => {
      const user = userEvent.setup()
      companionViews.set(BRAKKA.key, companionView(BRAKKA))
      renderTable(view({ companions: [BRAKKA], ...asked }))
      expect(creatureTab('Thorin')).toHaveAccessibleName('Thorin')
      await user.click(creatureTab('Brakka'))
      expect(creatureTab(/^Thorin/)).toHaveAccessibleName(
        'Thorin, your Gamemaster asks for a roll',
      )
    },
  )

  // The bug log's reproduction (round 0.44): the banner is under the header above every pane, and
  // the character's own panel is hidden while a companion's is chosen.
  it('gives focus to the companion’s pane shown as "Wild Shape ended" is dismissed, never the hidden sheet', async () => {
    const user = userEvent.setup()
    companionViews.set(BRAKKA.key, companionView(BRAKKA))
    const ended = druidSheet({
      wildShape: wildShapeBlock({
        ended: {
          form: 'Wolf',
          why: 'hp',
          at: Date.now() - 60_000,
          formId: 'formWolf00000001',
        },
      }),
    })
    renderTable(
      view({ sheet: toTableSheet(ended, GAME), companions: [BRAKKA] }),
    )
    await user.click(creatureTab('Brakka'))
    await sheetOf('wolfBrakka')

    const banner = screen
      .getAllByRole('status')
      .find(each => each.textContent?.includes('Wild Shape')) as HTMLElement
    await user.click(within(banner).getByRole('button', { name: 'Dismiss' }))
    expect(
      document.querySelector('#creature-wolfBrakka-sheet-panel'),
    ).toHaveFocus()
  })

  describe('on a wide screen', () => {
    beforeEach(() => {
      jest.spyOn(globalThis, 'matchMedia').mockImplementation(
        query =>
          ({
            matches: query === '(min-width: 64rem)',
            addEventListener: () => {},
            removeEventListener: () => {},
          }) as unknown as MediaQueryList,
      )
    })
    afterEach(() => jest.restoreAllMocks())

    it('shows the Character pane for a character with companions and no sheet', () => {
      const choosing: Character = { ...character, actorId: null }
      current = {
        view: view({ sheet: undefined, companions: [BRAKKA] }),
        connection: 'live',
      }
      jest
        .mocked(useTableView)
        .mockImplementation(() => ({ ...current, readAgain: () => {} }))
      render(
        <GameTable
          character={choosing}
          initialView={current.view}
          choice={{
            id: 'c1',
            title: 'The Lonely Mountain',
            gameUrl: GAME,
            characters: [],
          }}
        />,
      )
      expect(screen.getByRole('region', { name: 'Character' })).toHaveClass(
        'lg:flex',
      )
    })
  })

  // Changed on purpose (v0.44): the page's renderer is there without a sheet too, for the chat's
  // dice tray.
  it('has no row or roles without companions or a sheet, and the page’s one renderer still', () => {
    renderTable(view({ sheet: undefined, companions: undefined }))
    expect(
      screen.queryByRole('tablist', { name: 'Character and companions' }),
    ).toBeNull()
    expect(panelOf('self')).not.toHaveAttribute('role')
    expect(mockRenderers).toHaveBeenCalledTimes(1)
  })
})

/** When a prompt this far off stops waiting. */
const later = (ms = 600_000) => new Date(Date.now() + ms).toISOString()

/** The notice on the character's own banner of the companions asked, if any. */
const notice = () =>
  within(panelOf('self') as HTMLElement).queryByRole('list', {
    name: 'Companions asked',
  })

describe('components/game-table/game-table, companions’ saves, from module 0.41.0 (round 0.41.0 §3.7)', () => {
  const BAT1 = summoned('arena-bat1')
  const BAT2 = summoned('arena-bat2')

  /** Thorin's page, Bat 1 asked a save, Bat 2 not, as the view says. */
  const asking = (fields: Partial<TableView> = {}) =>
    view({
      companions: [BAT1, BAT2],
      companionPrompts: [
        {
          key: 'arena-bat1',
          label: 'Dexterity saving throw',
          expiresAt: later(),
        },
      ],
      ...fields,
    })

  it('marks an asked companion’s tab in the words the character’s own uses, and only its', () => {
    renderTable(asking())

    expect(creatureTab(/^Bat 1/)).toHaveAccessibleName(
      'Bat 1, your Gamemaster asks for a roll',
    )
    expect(creatureTab(/^Bat 2/)).toHaveAccessibleName('Bat 2')
    expect(creatureTab(/^Thorin/)).toHaveAccessibleName('Thorin')
  })

  it('says it in the Gamemaster’s words at their seat', () => {
    current = { view: asking(), connection: 'live' }
    jest
      .mocked(useTableView)
      .mockImplementation(() => ({ ...current, readAgain: () => {} }))
    render(
      <GameTable
        character={character}
        initialView={current.view}
        seat={{
          role: 'gm',
          api: '/api/campaigns/c1/characters/actor-thorin',
          key: 'gm:c1:actor-thorin',
        }}
      />,
    )

    expect(creatureTab(/^Bat 1/)).toHaveAccessibleName(
      'Bat 1, your game asks for a roll',
    )
  })

  it('says on Thorin’s own banner which companion is asked, Show switching to its tab with nothing posted', async () => {
    const user = userEvent.setup()
    companionViews.set(BAT1.key, companionView(BAT1))
    renderTable(asking())

    const banner = within(panelOf('self') as HTMLElement).getByRole('region', {
      name: 'Your Gamemaster asks',
    })
    const rows = within(banner).getAllByRole('listitem')
    expect(rows.map(row => row.textContent)).toEqual([
      'Bat 1 is asked for a Dexterity saving throw' + 'Show',
    ])
    const show = within(banner).getByRole('button', { name: 'Show Bat 1' })
    await user.click(show)

    expect(creatureTab(/^Bat 1/)).toHaveAttribute('aria-selected', 'true')
    await waitFor(() => expect(creatureTab(/^Bat 1/)).toHaveFocus())
    expect(asked.filter(({ method }) => method === 'POST')).toEqual([])
  })

  it('shows the notice with the character’s own prompts, under the one heading', () => {
    renderTable(
      asking({
        rollsToTable: ['ability', 'save'],
        rollFeatures: ['prompts'],
        prompts: [
          {
            id: 'msg2-actor-thorin',
            type: 'save',
            abilities: ['dex'],
            dc: 13,
            expiresAt: later(),
          },
        ],
      }),
    )

    const self = within(panelOf('self') as HTMLElement)
    expect(
      self.getAllByRole('heading', { name: 'Your Gamemaster asks' }),
    ).toHaveLength(1)
    const banner = self.getByRole('region', { name: 'Your Gamemaster asks' })
    expect(banner).toHaveTextContent(
      'Bat 1 is asked for a Dexterity saving throw',
    )
    expect(banner).toHaveTextContent('Dexterity saving throw')
    expect(
      within(banner).getByRole('button', {
        name: /^Roll Dexterity saving throw/,
      }),
    ).toBeInTheDocument()
  })

  it('says on Thorin’s own banner, and marks its tab, a companion whose dice the game asks of its player, from module 0.44.0', () => {
    renderTable(
      asking({
        companionPrompts: [
          { key: 'arena-bat1', label: 'Bite', expiresAt: later(), dice: true },
        ],
      }),
    )

    expect(
      within(notice() as HTMLElement)
        .getAllByRole('listitem')
        .map(row => row.textContent),
    ).toEqual(['Bat 1 is asked for the dice of Bite' + 'Show'])
    expect(creatureTab(/^Bat 1/)).toHaveAccessibleName(
      'Bat 1, your Gamemaster asks for a roll',
    )
  })

  it('marks the phone’s Character tab for a companion’s prompt alone, with Combat shown', async () => {
    const user = userEvent.setup()
    renderTable(asking())

    await user.click(screen.getByRole('button', { name: 'Combat' }))
    const tab = screen.getByRole('button', { name: /^Character/ })
    expect(tab).toHaveTextContent('your Gamemaster asks for a roll')
  })

  it('marks nothing and says nothing once its time runs out, though the view still lists it', async () => {
    jest.useFakeTimers()
    try {
      renderTable(
        asking({
          companionPrompts: [
            {
              key: 'arena-bat1',
              label: 'Dexterity saving throw',
              expiresAt: later(5000),
            },
          ],
        }),
      )
      expect(notice()).not.toBeNull()

      await act(async () => {
        await jest.advanceTimersByTimeAsync(5200)
      })
      expect(creatureTab(/^Bat 1/)).toHaveAccessibleName('Bat 1')
      expect(notice()).toBeNull()
      expect(
        within(panelOf('self') as HTMLElement).queryByRole('region', {
          name: 'Your Gamemaster asks',
        }),
      ).toBeNull()
    } finally {
      jest.useRealTimers()
    }
  })

  it('marks nothing for a companion the row doesn’t list, or a character’s view without companionPrompts', () => {
    renderTable(
      asking({
        companions: [BAT2],
        companionPrompts: [
          {
            key: 'arena-bat1',
            label: 'Dexterity saving throw',
            expiresAt: later(),
          },
        ],
      }),
    )
    expect(notice()).toBeNull()
    expect(creatureTab(/^Bat/)).toHaveAccessibleName('Bat')
  })
})

/** End Turn's toast's region, there, empty, from the start. */
const turnToast = () =>
  document.querySelector('body > [aria-live="polite"][aria-atomic="true"]')
/** Laid out at these bounds, as a browser would, while no hidden panel holds it. */
const lay = (element: Element, top: number, bottom: number) => {
  element.getBoundingClientRect = () =>
    (element.closest('[hidden]')
      ? { top: 0, bottom: 0, width: 0, height: 0 }
      : { top, bottom, width: 390, height: bottom - top }) as DOMRect
}
/** A pane's row of tabs, shown or hidden. */
const rowOf = (key: string) =>
  within(panelOf(key) as HTMLElement).getByRole('tablist', {
    name: 'Character sheet',
    hidden: true,
  }).parentElement as HTMLElement
/** The window resized, which the toasts measure again on. */
const resized = () =>
  act(() => {
    globalThis.dispatchEvent(new Event('resize'))
  })

describe('components/game-table/game-table, where the turn’s card starts with companions (ROADMAP item 147)', () => {
  it('below the shown pane’s row of tabs, not a hidden companion’s, and below the game’s prompts under it while it asks any', async () => {
    const user = userEvent.setup()
    companionViews.set(BRAKKA.key, companionView(BRAKKA))
    const { rerender } = renderTable(view({ companions: [BRAKKA] }))
    // Brakka's pane mounted as it's chosen, and kept, hidden, as Thorin's is shown again.
    await user.click(creatureTab('Brakka'))
    await sheetOf('wolfBrakka')
    await user.click(creatureTab('Thorin'))
    expect(panelOf('wolfBrakka')).toHaveAttribute('hidden')
    lay(
      screen.getByRole('heading', { level: 1 }).closest('header') as Element,
      0,
      64,
    )
    lay(rowOf('self'), 117, 161)
    lay(rowOf('wolfBrakka'), 117, 161)
    resized()
    expect(turnToast()).toHaveStyle({ top: '169px' })

    // The game asks Thorin for a save: below its prompts, under the row.
    poll(
      view({
        companions: [BRAKKA],
        rollsToTable: ['ability', 'save'],
        rollFeatures: ['prompts'],
        prompts: [
          {
            id: 'msg2-actor-thorin',
            type: 'save',
            abilities: ['dex'],
            dc: 13,
            expiresAt: later(),
          },
        ],
      }),
      rerender,
    )
    lay(
      within(panelOf('self') as HTMLElement).getByRole('region', {
        name: 'Your Gamemaster asks',
      }),
      161,
      260,
    )
    resized()
    expect(turnToast()).toHaveStyle({ top: '268px' })
  })
})

/** The table's header, and the companions' row under it, laid out. */
const layRow = () => {
  lay(
    screen.getByRole('heading', { level: 1 }).closest('header') as Element,
    0,
    64,
  )
  lay(switcher().parentElement as Element, 64, 108)
}

describe('components/game-table/game-table, where the turn’s card starts while the shown pane has no sheet (ROADMAP item 179)', () => {
  it('below the companions’ row while the character has no sheet, not over it', () => {
    renderTable(view({ sheet: undefined, companions: [BRAKKA] }))
    layRow()
    resized()
    expect(turnToast()).toHaveStyle({ top: '116px' })
  })

  it('below the companions’ row while a companion’s sheet hasn’t come, then below its own tabs once it has', async () => {
    const user = userEvent.setup()
    companionViews.set(BRAKKA.key, companionView(BRAKKA))
    // Brakka's view held on its way until it's let through.
    const routed = globalThis.fetch
    let arrive: (() => void) | undefined
    globalThis.fetch = jest.fn((url: string, init?: RequestInit) =>
      url.includes(`/companions/${BRAKKA.key}/table`)
        ? new Promise<Response>(resolve => {
            arrive = () => resolve(routed(url, init))
          })
        : routed(url, init),
    ) as typeof fetch
    renderTable(view({ companions: [BRAKKA] }))
    await user.click(creatureTab('Brakka'))
    expect(
      screen.getByText('Brakka’s sheet hasn’t arrived yet.'),
    ).toBeInTheDocument()
    layRow()
    resized()
    expect(turnToast()).toHaveStyle({ top: '116px' })

    await act(async () => arrive?.())
    await sheetOf(BRAKKA.key)
    lay(rowOf(BRAKKA.key), 117, 161)
    resized()
    expect(turnToast()).toHaveStyle({ top: '169px' })
  })

  it('below a companion’s own tabs while its pane is shown, not the row the character’s with no sheet would hand up behind it, below the row again as the character’s is shown, and below the companion’s own tabs again as it’s chosen again', async () => {
    const user = userEvent.setup()
    companionViews.set(BRAKKA.key, companionView(BRAKKA))
    renderTable(view({ sheet: undefined, companions: [BRAKKA] }))
    await user.click(creatureTab('Brakka'))
    await sheetOf(BRAKKA.key)
    layRow()
    lay(rowOf(BRAKKA.key), 117, 161)
    resized()
    expect(turnToast()).toHaveStyle({ top: '169px' })

    await user.click(creatureTab('Thorin'))
    resized()
    expect(turnToast()).toHaveStyle({ top: '116px' })

    // Its sheet in, the companion's pane hands up its own tabs alone, not the row.
    await user.click(creatureTab('Brakka'))
    resized()
    expect(turnToast()).toHaveStyle({ top: '169px' })
  })

  it('below a companion’s own tabs while its pane is shown, not the row the character’s pane hands up behind it as its sheet is withdrawn', async () => {
    const user = userEvent.setup()
    companionViews.set(BRAKKA.key, companionView(BRAKKA))
    const { rerender } = renderTable(view({ companions: [BRAKKA] }))
    await user.click(creatureTab('Brakka'))
    await sheetOf(BRAKKA.key)
    layRow()
    lay(rowOf(BRAKKA.key), 117, 161)
    resized()
    expect(turnToast()).toHaveStyle({ top: '169px' })

    // A poll takes the character's sheet away while Brakka's pane is shown: its pane, now with no
    // sheet, mounts hidden behind Brakka's.
    poll(view({ sheet: undefined, companions: [BRAKKA] }), rerender)
    expect(panelOf('self')).toHaveAttribute('hidden')
    layRow()
    lay(rowOf(BRAKKA.key), 117, 161)
    resized()
    expect(turnToast()).toHaveStyle({ top: '169px' })
  })
})

void act
