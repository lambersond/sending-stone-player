import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LAYOUT_KEY } from '../components/actions-layout/use-actions-layout'
import { CharacterPane } from '../components/character-pane/character-pane'
import { TOASTS_KEY } from '@/features/rolling/utils/roll-toasts'
import { RolledDamageContext } from '@/hooks/use-rolled-damage'
import { TableApiContext } from '@/hooks/use-table-api'
import { NO_DICE_RENDERER } from '@/mocks/dice-renderer'
import { atTheFoot } from '@/mocks/page-foot'
import { DONE_HEAD } from '@/mocks/results'
import { characterSheet, sheetAction, sheetSpell } from '@/mocks/sending-stone'
import { toTableSheet } from '@/utils/table-view'
import type { TableSeat } from '@/types/character'
import type { SheetFavorite, SheetUse } from '@/types/sending-stone'
import type { CreatureFacts } from '@/types/table'
import type { ComponentProps } from 'react'

/*
 * What came of a use, in a line under its row (ROADMAP item 190): from the press to its total, the
 * row still closed; there until something else is used or the line is closed; and at each seat, in
 * each place the row is listed. What each line says, and where focus goes, are its units' to pin.
 */

// Without WebGL the renderer is never ready, so rolls resolve at once, without dice.
jest.mock(
  '@lambersond/3d-dice-react',
  () => jest.requireActual('@/mocks/dice-renderer').NO_DICE_RENDERER,
)

const GAME = 'https://my-game.forge-vtt.com'

/** An activity made at its user, with no one to pick. */
const own = (id: string, type: SheetUse['type']): SheetUse => ({
  id,
  type,
  targets: {
    self: true,
    area: false,
    count: null,
    perLevel: null,
    affects: 'self',
  },
})
const falseLife = {
  id: 'false-life',
  name: 'False Life',
  level: 1,
  damage: [{ formula: '1d4 + 4', type: 'Temporary Hit Points', healing: true }],
  activity: own('ward', 'heal'),
}
const mageArmor = {
  id: 'mage-armor',
  name: 'Mage Armor',
  level: 1,
  damage: [],
  activity: own('armor', 'utility'),
}

const armor = sheetAction({ ...mageArmor, type: 'spell' })
/** Mage Armor as an action, with one more way to use it, Renew, beneath its opened row. */
const renewable = {
  ...armor,
  activities: [
    { ...armor, id: 'armor' },
    { ...armor, id: 'renew', name: 'Renew', activity: own('renew', 'utility') },
  ],
}

/** A wizard with False Life and Mage Armor, both among their spells and actions. */
const wizard = (favorites: SheetFavorite[] = []) =>
  toTableSheet(
    characterSheet({
      spells: [
        {
          id: 'spell1',
          label: '1st Level',
          slots: { value: 4, max: 4, level: 1 },
          spells: [falseLife, mageArmor].map(spell =>
            sheetSpell({ ...spell, toHit: null, save: null }),
          ),
        },
      ],
      actions: [
        {
          id: 'action',
          label: 'Actions',
          actions: [sheetAction({ ...falseLife, type: 'spell' }), renewable],
        },
      ],
      favorites,
    }),
    GAME,
  )

/** A blade alight by its own activity, which its row ends with a switch, or else with End. */
const alight = (toggle: boolean) => {
  const ablaze = { id: 'ablaze', name: 'Ablaze', min: null, max: null }
  const blade = sheetAction({
    id: 'blade',
    name: 'Flame Tongue',
    activity: {
      ...own('engulf', 'enchant'),
      enchant: {
        self: true,
        toggle,
        profiles: [ablaze],
        items: [],
        applied: [{ item: 'blade', effect: 'effect', profile: 'ablaze' }],
      },
    },
  })
  const actions = [{ id: 'action', label: 'Actions', actions: [blade] }]
  return toTableSheet(characterSheet({ actions }), GAME)
}

/** False Life among their favorites. */
const FAVORITE: SheetFavorite = {
  type: 'item',
  id: 'false-life',
  itemType: 'spell',
  name: 'False Life',
  img: null,
}

/** False Life as the game makes it, on its card: its healing, as it will roll it, to follow. */
const CAST = {
  ...DONE_HEAD,
  visible: true,
  rolls: [],
  messageId: 'card',
  use: { type: 'heal' },
  damage: {
    critical: false,
    healing: true,
    plannable: true,
    rolls: [
      {
        formula: '1d4 + 4',
        type: 'Temporary Hit Points',
        dice: [{ faces: 4, number: 1 }],
      },
    ],
  },
}
/** Mage Armor, made, with nothing to roll. */
const WARDED = {
  ...DONE_HEAD,
  visible: true,
  rolls: [],
  use: { type: 'utility' },
}

/** The game, answering each request by its id, `req-1` first: everything posted, in order. */
const answering = (answers: Record<string, Record<string, unknown>>) => {
  const posted: Record<string, unknown>[] = []
  globalThis.fetch = jest.fn(async (url: string, init?: RequestInit) => {
    if (init?.method === 'POST') {
      posted.push(JSON.parse(String(init.body)) as Record<string, unknown>)
      return {
        ok: true,
        status: 202,
        json: async () => ({ id: `req-${posted.length}` }),
      } as Response
    }
    const id = String(url).split('/').at(-1) ?? ''
    return {
      ok: true,
      status: 200,
      json: async () => ({ id, status: 'pending', ...answers[id] }),
    } as Response
  }) as typeof fetch
  return posted
}

type Pane = Partial<ComponentProps<typeof CharacterPane>>

const pane = (props: Pane = {}, seat?: TableSeat) => (
  <TableApiContext value={seat}>
    <CharacterPane
      characterId='char-1'
      name='Ari'
      sheet={wizard()}
      rollsToTable={['use', 'damage']}
      {...props}
    />
  </TableApiContext>
)
const renderPane = (...given: Parameters<typeof pane>) => render(pane(...given))

/** Every element this many pixels wide, as a browser would lay them out. */
const wide = (width: number) =>
  jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(width)

/** How far each page is scrolled: the favorites', where they have their own, then the tab's. */
const scrolled = () =>
  [...document.querySelectorAll('[data-scroller]')].map(page => page.scrollTop)

type User = ReturnType<typeof userEvent.setup>
/** The player, by the tests' clock, which waiting for something turns on. */
const player = () =>
  userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
const show = (user: User, tab: string) =>
  user.click(screen.getByRole('tab', { name: new RegExp(`^${tab}`) }))

/** Every line there is under a row, in order. */
const lines = () => [
  ...document.querySelectorAll<HTMLElement>('[data-row-roll]'),
]
/** Each line's row, by its name, with the line's words, their spaces plain. */
const said = () =>
  lines().map(line => [
    /^(?:False Life|Mage Armor)/.exec(
      line.closest('li')?.textContent ?? '',
    )?.[0],
    line.querySelector('p')?.textContent?.replaceAll('\u00A0', ' '),
  ])

const HEAL = 'False Life healing, 1d4 + 4'
const ARMOR = 'Cast Mage Armor'
const toasts = () => document.querySelectorAll('[data-roll-toast]')
/** The line's button for the healing False Life still owes, where it has one. */
const owed = () =>
  screen.queryByRole('button', { name: 'Roll healing for False Life' })
/** Casts a spell from its row, by the chip of what it rolls, or by its Cast. */
const cast = (user: User, chip: string) =>
  user.click(screen.getByRole('button', { name: chip }))

// The game is asked after a request twice a second.
const SOON = { timeout: 5000 }

beforeEach(() => {
  jest.useFakeTimers()
  globalThis.localStorage.clear()
  // These read the lines, whose words the toasts would say again.
  globalThis.localStorage.setItem(TOASTS_KEY, 'off')
})

const Observer = globalThis.ResizeObserver
afterEach(() => {
  jest.useRealTimers()
  jest.restoreAllMocks()
  globalThis.ResizeObserver = Observer
})

describe('what came of a use, under its row (ROADMAP item 190)', () => {
  it('says it from the press to its total, the row still closed, until something else is used', async () => {
    const user = player()
    const answers: Record<string, Record<string, unknown>> = {
      'req-1': CAST,
      'req-3': WARDED,
    }
    const posted = answering(answers)
    renderPane()
    await show(user, 'Spells')
    expect(lines()).toEqual([])

    await cast(user, HEAL)
    expect(said()).toEqual([
      ['False Life', expect.stringMatching(/ your Gamemaster’s game…$/)],
    ])
    // Its healing is thrown here as soon as the game has cast it, with no tap.
    await waitFor(() => expect(posted).toHaveLength(2), SOON)
    const [die] = (posted[1].dice as { results: number[] }[])[0].results
    const total = die + 4
    answers['req-2'] = { ...DONE_HEAD, visible: true, total }
    await waitFor(
      () =>
        expect(said()).toEqual([
          ['False Life', `${total} Temporary Hit Points · At the table`],
        ]),
      SOON,
    )
    expect(
      screen.getByRole('button', { name: /^False Life/, expanded: false }),
    ).toBeInTheDocument()

    // It's the pane's, so it's there still as the player comes back to the tab.
    await show(user, 'Actions')
    await show(user, 'Spells')
    expect(lines()).toHaveLength(1)

    await cast(user, ARMOR)
    await waitFor(
      () => expect(said()).toEqual([['Mage Armor', 'Cast at the table']]),
      SOON,
    )
  })

  it('is there still once its toasts have gone', async () => {
    localStorage.removeItem(TOASTS_KEY)
    const user = player()
    answering({
      'req-1': CAST,
      'req-2': { ...DONE_HEAD, visible: true, total: 7 },
    })
    renderPane()
    await show(user, 'Spells')
    await cast(user, HEAL)
    const words = expect.stringMatching(/Temporary Hit Points · At the table/)
    await waitFor(() => expect(said()).toEqual([['False Life', words]]), SOON)
    expect(toasts()).toHaveLength(2)
    await waitFor(() => expect(toasts()).toHaveLength(0), { timeout: 10_000 })
    expect(said()).toEqual([['False Life', words]])
  })

  it('has the roll a use still owes made from it, its dice typed in', async () => {
    const user = player()
    const posted = answering({
      'req-1': CAST,
      'req-2': { ...DONE_HEAD, visible: true, total: 7 },
    })
    renderPane({
      rollFeatures: ['manualDice', 'modifiers'],
      manualDice: { on: true, onChange: jest.fn() },
    })
    await show(user, 'Spells')
    await cast(user, HEAL)
    await waitFor(() => expect(owed()).toBeInTheDocument(), SOON)
    expect(posted).toHaveLength(1)

    // With its menu of changes, as the game takes them.
    const roll = owed() as HTMLElement
    await user.pointer({ keys: '[MouseRight]', target: roll })
    expect(
      screen.getByRole('menuitem', { name: 'Roll maximum healing' }),
    ).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await user.click(roll)
    const entry = screen.getByRole('dialog', { name: 'False Life healing' })
    await user.type(within(entry).getByRole('textbox'), '3')
    await user.click(within(entry).getByRole('button', { name: 'Done' }))

    await waitFor(
      () =>
        expect(said()).toEqual([
          ['False Life', '7 Temporary Hit Points · At the table'],
        ]),
      SOON,
    )
    expect(posted[1]).toMatchObject({
      kind: 'damage',
      use: 'req-1',
      dice: [{ faces: 4, results: [3] }],
    })
    expect(owed()).toBeNull()
  })

  it('has a roll the game turned down made again, while the game takes any', async () => {
    const user = player()
    answering({ 'req-1': CAST, 'req-2': { status: 'refused', reason: 'off' } })
    const { rerender } = renderPane()
    await show(user, 'Spells')
    await cast(user, HEAL)
    await waitFor(() => expect(owed()).toBeInTheDocument(), SOON)
    const turnedDown = [
      [
        'False Life',
        expect.stringMatching(/ · Not made at the table: .+ taking rolls now$/),
      ],
    ]
    expect(said()).toEqual(turnedDown)

    // The page hears so too: rolled now, it would be the player's alone.
    rerender(pane({ rollsToTable: [] }))
    expect(owed()).toBeNull()
    expect(said()).toEqual(turnedDown)
    rerender(pane())
    expect(owed()).toBeInTheDocument()
  })

  describe('whose healing is rolled from its card in Foundry (ROADMAP item 214)', () => {
    /** The pane, once the page's chat says so, and before, or once that roll is deleted. */
    const told = (rolled: boolean, props?: Pane) => (
      <RolledDamageContext value={new Set(rolled ? ['card'] : [])}>
        {pane(props)}
      </RolledDamageContext>
    )
    const ROLLED_THERE = [
      ['False Life', 'Cast at the table · healing rolled in the game'],
    ]

    it('owes it no more, and says so, until that roll is deleted', async () => {
      const user = player()
      const posted = answering({ 'req-1': CAST })
      const typing = {
        rollFeatures: ['manualDice'],
        manualDice: { on: true, onChange: jest.fn() },
      } satisfies Pane
      const { rerender } = render(told(false, typing))
      await show(user, 'Spells')
      await cast(user, HEAL)
      await waitFor(() => expect(owed()).toBeInTheDocument(), SOON)

      rerender(told(true, typing))
      expect(owed()).toBeNull()
      expect(said()).toEqual(ROLLED_THERE)

      rerender(told(false, typing))
      expect(owed()).toBeInTheDocument()
      expect(posted).toHaveLength(1)
    })

    it('is neither rolled nor cast again from its number’s menu, opened before that', async () => {
      const user = player()
      const posted = answering({ 'req-1': CAST })
      const typing = {
        rollFeatures: ['manualDice', 'modifiers'],
        manualDice: { on: true, onChange: jest.fn() },
      } satisfies Pane
      const { rerender } = render(told(false, typing))
      await show(user, 'Spells')
      await cast(user, HEAL)
      await waitFor(() => expect(owed()).toBeInTheDocument(), SOON)
      await user.pointer({
        keys: '[MouseRight]',
        target: screen.getByRole('button', { name: HEAL }),
      })

      rerender(told(true, typing))
      await user.click(
        screen.getByRole('menuitem', { name: 'Roll maximum healing' }),
      )
      await act(() => jest.advanceTimersByTimeAsync(2000))
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(posted).toHaveLength(1)
      expect(said()).toEqual(ROLLED_THERE)
    })

    it('is never thrown here by itself, where the page heard of that roll before the use', async () => {
      const user = player()
      const posted = answering({ 'req-1': CAST })
      const { rerender } = render(told(true))
      await show(user, 'Spells')
      await cast(user, HEAL)
      await waitFor(() => expect(said()).toEqual(ROLLED_THERE), SOON)
      expect(owed()).toBeNull()

      // Nor as that roll is deleted: it's its player's to roll then.
      rerender(told(false))
      expect(owed()).toBeInTheDocument()
      expect(posted).toHaveLength(1)
    })

    it('says so rather than why its roll here wasn’t made, until the one in Foundry is deleted', async () => {
      const user = player()
      answering({ 'req-1': CAST, 'req-2': { status: 'expired' } })
      const { rerender } = render(told(false))
      await show(user, 'Spells')
      await cast(user, HEAL)
      await waitFor(() => expect(owed()).toBeInTheDocument(), SOON)
      const notMade = said()
      expect(notMade).toEqual([
        [
          'False Life',
          expect.stringMatching(
            / · Not made at the table: .+ didn’t pick it up$/,
          ),
        ],
      ])

      rerender(told(true))
      expect(owed()).toBeNull()
      expect(said()).toEqual(ROLLED_THERE)

      rerender(told(false))
      expect(owed()).toBeInTheDocument()
      expect(said()).toEqual(notMade)
    })

    it('says nothing of Foundry once it’s rolled here, its dice still in the air', async () => {
      jest.spyOn(NO_DICE_RENDERER, 'useDiceRenderer').mockReturnValue({
        isReady: true,
        roll: jest.fn(() => new Promise(() => {})),
      })
      const user = player()
      const posted = answering({ 'req-1': CAST })
      const { rerender } = render(told(false))
      await show(user, 'Spells')
      await cast(user, HEAL)
      await waitFor(() => expect(posted).toHaveLength(2), SOON)

      rerender(told(true))
      expect(said()).toEqual([['False Life', 'Cast at the table · Rolling…']])
    })

    it('isn’t owed again once the game has turned it down, even as that roll is deleted', async () => {
      const user = player()
      answering({
        'req-1': CAST,
        'req-2': { status: 'failed', reason: 'not-waiting' },
      })
      const { rerender } = render(told(false))
      await show(user, 'Spells')
      await cast(user, HEAL)
      const turnedDown = [
        [
          'False Life',
          expect.stringMatching(
            /^\d Temporary Hit Points · Not made at the table: it was already rolled in the game$/,
          ),
        ],
      ]
      await waitFor(() => expect(said()).toEqual(turnedDown), SOON)
      for (const rolled of [true, false]) {
        rerender(told(rolled))
        expect(owed()).toBeNull()
        expect(said()).toEqual(turnedDown)
      }
    })
  })

  it('has a row of its own across the Table layout’s columns', async () => {
    const user = player()
    answering({ 'req-1': WARDED })
    localStorage.setItem(LAYOUT_KEY, 'table')
    wide(800)
    atTheFoot()
    renderPane()
    await show(user, 'Actions')
    await cast(user, ARMOR)
    await waitFor(
      () => expect(lines()[0]).toHaveTextContent('Cast at the table'),
      SOON,
    )

    const [line] = lines()
    const table = screen.getByRole('table', { name: 'Actions' })
    expect(table).toContainElement(line)
    expect(scrolled()).toEqual([36])
    const cell = line.closest('td') as HTMLTableCellElement
    expect(cell.colSpan).toBe(within(table).getAllByRole('columnheader').length)
    expect(cell.closest('tr')?.previousElementSibling).toHaveTextContent(
      'Mage Armor',
    )

    // Hidden with its row while its group is closed.
    const group = within(table).getByRole('button', { name: /^1st Level/ })
    await user.click(group)
    expect(line).not.toBeVisible()
    await user.click(group)
    expect(line).toBeVisible()

    const close = { name: 'Close Mage Armor’s result' }
    await user.click(within(table).getByRole('button', close))
    const name = within(table).getByRole('button', { name: /^Mage Armor/ })
    await waitFor(() => expect(name).toHaveFocus())
  })

  it('names another of its row’s activities, in the Table layout too', async () => {
    const user = player()
    answering({ 'req-1': WARDED })
    localStorage.setItem(LAYOUT_KEY, 'table')
    wide(800)
    renderPane()
    await show(user, 'Actions')
    await user.click(screen.getByRole('button', { name: /^Mage Armor/ }))
    await cast(user, 'Cast Mage Armor (Renew)')
    await waitFor(
      () => expect(lines()[0]).toHaveTextContent('Renew: Cast at the table'),
      SOON,
    )
  })

  it('is in both places a favorite is drawn beside its own tab, and closed in both', async () => {
    const user = player()
    answering({ 'req-1': WARDED, 'req-2': WARDED })
    wide(1200)
    renderPane({ sheet: wizard([FAVORITE]) })
    await show(user, 'Spells')
    const favorites = screen.getByRole('complementary', {
      name: 'Favorites',
    })
    const tab = screen.getByRole('tabpanel')

    const heal = within(tab).getByRole('button', { name: HEAL })
    await user.click(heal)
    expect(lines()).toHaveLength(2)
    expect(favorites).toContainElement(lines()[0])
    expect(tab).toContainElement(lines()[1])

    const close = within(tab).getByRole('button', {
      name: 'Close False Life’s result',
    })
    await user.click(close)
    expect(lines()).toEqual([])

    // Closed for that use alone: the next has its own.
    await user.click(heal)
    expect(lines()).toHaveLength(2)
  })

  it('is brought into view where it was pressed alone, and not as its tab is come back to', async () => {
    const user = player()
    answering({ 'req-1': WARDED, 'req-2': WARDED })
    wide(1200)
    atTheFoot()
    renderPane({ sheet: wizard([FAVORITE]) })
    await show(user, 'Spells')
    const [favorite, spell] = screen.getAllByRole('button', { name: HEAL })

    await user.click(spell)
    expect(lines()).toHaveLength(2)
    expect(scrolled()).toEqual([0, 36])
    // Every press here is at one spot, where no second is taken for half a second.
    act(() => jest.advanceTimersByTime(500))
    await user.click(favorite)
    expect(scrolled()).toEqual([36, 36])

    act(() => jest.advanceTimersByTime(500))
    await show(user, 'Inventory')
    expect(lines()).toHaveLength(1)
    await show(user, 'Spells')
    expect(lines()).toHaveLength(2)
    expect(scrolled()).toEqual([36, 36])
  })

  it.each<[string, boolean, (user: User) => Promise<void>]>([
    ['its switch', true, user => user.click(screen.getByRole('switch'))],
    [
      'its End',
      false,
      async user => {
        await user.click(screen.getByRole('button', { name: /^End Ablaze/ }))
        const asked = within(screen.getByRole('dialog'))
        // No second tap, in the spot of the one that has opened it.
        act(() => jest.advanceTimersByTime(500))
        await user.click(asked.getByRole('button', { name: 'End' }))
      },
    ],
  ])(
    'is brought into view as an enchantment is ended from its row, with %s',
    async (_, toggle, end) => {
      const user = player()
      answering({})
      atTheFoot()
      const rollsToTable: Pane['rollsToTable'] = ['use', 'endEnchantment']
      renderPane({ sheet: alight(toggle), rollsToTable })
      await show(user, 'Actions')
      await end(user)
      await waitFor(() => expect(lines()).toHaveLength(1))
      expect(scrolled()).toEqual([36])
    },
  )

  it('is met by no second tap in the spot of the first, nor is another row, as they come to it', async () => {
    const user = player()
    const posted = answering({ 'req-1': WARDED, 'req-2': WARDED })
    renderPane()
    await show(user, 'Spells')
    act(() => jest.advanceTimersByTime(500))
    // Its row stands lower once its line has come in, as a favorite's does on a phone.
    const heal = screen.getByRole('button', { name: HEAL })
    heal.getBoundingClientRect = () =>
      DOMRect.fromRect({ y: lines().length * 46 })
    await user.click(heal)
    const close = screen.getByRole('button', {
      name: 'Close False Life’s result',
    })
    close.getBoundingClientRect = () =>
      DOMRect.fromRect({ y: close.isConnected ? 46 : 0 })
    await user.click(close)
    await cast(user, ARMOR)
    expect(lines()).toHaveLength(1)
    expect(posted).toHaveLength(1)

    // Nor is a row that comes up to its × as that closes it.
    act(() => jest.advanceTimersByTime(500))
    await user.click(close)
    await cast(user, ARMOR)
    expect(lines()).toEqual([])
    expect(posted).toHaveLength(1)

    act(() => jest.advanceTimersByTime(500))
    await cast(user, ARMOR)
    expect(posted).toHaveLength(2)
  })

  it('leaves the row before alone as another is used from its number’s menu', async () => {
    const user = player()
    answering({ 'req-1': WARDED, 'req-2': CAST })
    renderPane({ rollFeatures: ['modifiers'] })
    await show(user, 'Spells')
    await cast(user, ARMOR)
    const before = screen.getByRole('button', { name: /^Mage Armor/ })
    jest.spyOn(before, 'focus')

    const heal = screen.getByRole('button', { name: HEAL })
    await user.pointer({ keys: '[MouseRight]', target: heal })
    const highest = { name: 'Cast with maximum healing' }
    await user.click(screen.getByRole('menuitem', highest))
    expect(said()).toEqual([['False Life', expect.any(String)]])
    await waitFor(() => expect(heal).toHaveFocus())
    // Nor for a moment, as a browser scrolls the page to what takes focus.
    expect(before.focus).not.toHaveBeenCalled()
  })

  it('hands focus from its roll’s menu to its own row’s name, not its favorite’s', async () => {
    const user = player()
    answering({ 'req-1': CAST, 'req-2': { ...DONE_HEAD, visible: true } })
    wide(1200)
    renderPane({
      sheet: wizard([FAVORITE]),
      rollFeatures: ['manualDice', 'modifiers'],
      manualDice: { on: true, onChange: jest.fn() },
    })
    await show(user, 'Spells')
    const tab = within(screen.getByRole('tabpanel'))
    await user.click(tab.getByRole('button', { name: HEAL }))
    const owing = { name: 'Roll healing for False Life' }
    const roll = await tab.findByRole('button', owing, SOON)
    await user.pointer({ keys: '[MouseRight]', target: roll })
    const highest = { name: 'Roll maximum healing' }
    await user.click(screen.getByRole('menuitem', highest))
    const name = { name: /^False Life/, expanded: false }
    await waitFor(() => expect(tab.getByRole('button', name)).toHaveFocus())
  })

  const BRAKKA: CreatureFacts = {
    name: 'Brakka',
    relation: { kind: 'owned', of: 'Ari' },
  }
  it.each<[string, string, string, Pane, TableSeat | undefined]>([
    [
      'in the words of the tray',
      'slot',
      'Not cast at the table: that spell slot can’t cast it',
      {},
      undefined,
    ],
    [
      "at the Gamemaster's seat, in words of their own",
      'off',
      'Not cast at the table: your game isn’t taking rolls now',
      {},
      { role: 'gm', api: '/api/campaigns/c1/characters/ari', key: 'gm:c1:ari' },
    ],
    [
      "in a companion's own tab, in words of theirs",
      'unknown',
      'Not cast at the table: Brakka isn’t one of Ari’s companions in your Gamemaster’s game now',
      { creature: BRAKKA, idPrefix: 'creature-brakka-' },
      undefined,
    ],
  ])(
    'says why the game made none, %s',
    async (_, reason, words, props, seat) => {
      const user = player()
      answering({ 'req-1': { status: 'refused', reason } })
      renderPane(props, seat)
      await show(user, 'Spells')
      await cast(user, HEAL)
      await waitFor(() => expect(said()).toEqual([['False Life', words]]), SOON)
      expect(screen.getByRole('status')).toHaveTextContent(words)
    },
  )
})

describe('Enter held down (ROADMAP item 201)', () => {
  it('casts once from a row’s number, and again as it’s pressed anew', async () => {
    const user = player()
    const posted = answering({})
    renderPane()
    await show(user, 'Spells')
    screen.getByRole('button', { name: ARMOR }).focus()
    await user.keyboard('{Enter>6/}')
    await waitFor(() => expect(posted).toHaveLength(1))
    await user.keyboard('{Enter}')
    await waitFor(() => expect(posted).toHaveLength(2))
  })

  it('goes on adding dice in the dialog that changes a row’s', async () => {
    const user = player()
    answering({})
    renderPane({ rollFeatures: ['modifiers'] })
    await show(user, 'Spells')
    await user.pointer({
      keys: '[MouseRight]',
      target: screen.getByRole('button', { name: HEAL }),
    })
    await user.click(
      screen.getByRole('menuitem', { name: 'Cast with healing modified…' }),
    )
    screen.getByRole('button', { name: 'One die more' }).focus()
    await user.keyboard('{Enter>3/}')
    expect(screen.getByRole('dialog')).toHaveTextContent('+3d4')
  })
})
