import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LAYOUT_KEY } from '../components/actions-layout/use-actions-layout'
import { CharacterPane } from '../components/character-pane/character-pane'
import { ALONE_KEY } from '@/features/rolling/constants'
import { TOASTS_KEY } from '@/features/rolling/utils/roll-toasts'
import { TableApiContext } from '@/hooks/use-table-api'
import { usedBy } from '@/mocks/alone'
import {
  activityOf,
  bookOf,
  dealing,
  FREE,
  heroism,
  spellOf,
} from '@/mocks/later-rolls'
import { atTheFoot } from '@/mocks/page-foot'
import { DONE_HEAD } from '@/mocks/results'
import { characterSheet } from '@/mocks/sending-stone'
import { spellAction } from '@/utils/sheet-actions'
import { toTableSheet } from '@/utils/table-view'
import type { TableSeat } from '@/types/character'
import type {
  SheetConcentrationEffect,
  SheetSpell,
} from '@/types/sending-stone'
import type { TableCombat } from '@/types/table'
import type { ComponentProps } from 'react'

/*
 * A spell's later rolls (ROADMAP item 192): what a press on one leaves on the sheet, and those a
 * row keeps while it's closed, in each place it's listed and at each seat. Which rolls those are,
 * and until when, is their unit's to pin (`kept-rolls/utils.test.ts`).
 */

// Without WebGL the renderer is never ready, so rolls resolve at once, without dice.
jest.mock(
  '@lambersond/3d-dice-react',
  () => jest.requireActual('@/mocks/dice-renderer').NO_DICE_RENDERER,
)

const GAME = 'https://my-game.forge-vtt.com'

const falseLife = spellOf('life', 'False Life', [
  activityOf('ward', 'Heal', 'heal', {
    damage: [
      { formula: '1d4 + 4', type: 'Temporary Hit Points', healing: true },
    ],
  }),
])
const hex = spellOf(
  'hex',
  'Hex',
  [
    activityOf('curse', 'Cast', 'utility'),
    activityOf('bonus', 'Bonus Hex Damage', 'damage', {
      ...FREE,
      ...dealing('1d6', 'Necrotic'),
    }),
  ],
  { concentration: true },
)
/** Wall of Fire, its Create Ring spending a slot as its first does, but nothing while it's held. */
const wallOfFire = (held = false) =>
  spellOf(
    'wall',
    'Wall of Fire',
    [
      activityOf('line', 'Cast', 'save', dealing('5d8', 'Fire')),
      activityOf('ring', 'Create Ring', 'save', {
        ...(held && { ...FREE, heldAt: 4 }),
        ...dealing('5d8', 'Fire'),
      }),
    ],
    { level: 4, concentration: true },
  )

/** Call Lightning, its Damage another way to cast it, or free while it's held at the 3rd. */
const callLightning = (held = false) =>
  spellOf(
    'lightning',
    'Call Lightning',
    [
      activityOf('cloud', 'Cast', 'save', dealing('3d10', 'Lightning')),
      activityOf('bolt', 'Damage', 'damage', {
        ...(held && { ...FREE, heldAt: 3 }),
        ...dealing('4d10', 'Lightning'),
      }),
    ],
    { level: 3, concentration: true },
  )
const moonbeam = spellOf(
  'moonbeam',
  'Moonbeam',
  [
    activityOf(
      'beam',
      'Cast',
      'save',
      dealing('2d10', 'Radiant', { 3: '3d10' }),
    ),
  ],
  { level: 2, concentration: true },
)

const iceKnife = spellOf('knife', 'Ice Knife', [
  activityOf('throw', 'Cast', 'attack', dealing('1d10', 'Piercing')),
  activityOf('burst', 'Shard Explosion', 'save', {
    ...FREE,
    ...dealing('2d6', 'Cold', { 3: '4d6' }),
  }),
])

/** Moonbeam held at the 3rd, by a caster who has slots of that alone. */
const HELD = { on: moonbeam, level: 3, spendsSlot: [], levels: [3] }

/**
 * Ari, a caster with these spells, listed among their actions too: what they concentrate on, if
 * anything, with what the sheet says of that; the levels they have slots of, the 4th alone unless
 * given, so that nothing asks at which; and a favorite of theirs, if any.
 */
const caster = (
  spells: SheetSpell[],
  {
    on,
    levels = [4],
    favorite,
    ...held
  }: Partial<SheetConcentrationEffect> & {
    on?: SheetSpell
    levels?: number[]
    favorite?: SheetSpell
  } = {},
) =>
  toTableSheet(
    characterSheet({
      spells: bookOf(spells, levels),
      actions: [
        {
          id: 'action',
          label: 'Actions',
          actions: spells.map(spell => spellAction(spell)!),
        },
      ],
      concentration: {
        effects: on
          ? [{ id: 'effect', name: on.name, item: on.id, ...held }]
          : [],
      },
      favorites: favorite
        ? [
            {
              type: 'item',
              id: favorite.id,
              itemType: 'spell',
              name: favorite.name,
              img: null,
            },
          ]
        : [],
    }),
    GAME,
  )

/**
 * The game, which makes everything it's sent, with the dice thrown here, but as these answers say,
 * by their requests' ids, `req-1` first: what was posted, in order.
 */
const playing = (answers: Record<string, Record<string, unknown>> = {}) => {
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
    const { kind, dice } = posted[Number(id.replace('req-', '')) - 1]
    const total = ((dice ?? []) as { results: number[] }[])
      .flatMap(({ results }) => results)
      .reduce((all, result) => all + result, 0)
    const made =
      kind === 'use' ? { rolls: [], use: { type: 'utility' } } : { total }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        id,
        ...DONE_HEAD,
        visible: true,
        ...made,
        ...answers[id],
      }),
    } as Response
  }) as typeof fetch
  return posted
}

type Pane = Partial<ComponentProps<typeof CharacterPane>>

const pane = (props: Pane, seat?: TableSeat) => (
  <TableApiContext value={seat}>
    <CharacterPane
      characterId='char-1'
      name='Ari'
      sheet={caster([])}
      rollsToTable={['use', 'attack', 'damage', 'itemDamage']}
      rollFeatures={['aloneChoices']}
      {...props}
    />
  </TableApiContext>
)

type User = ReturnType<typeof userEvent.setup>
/** The player, by the tests' clock, which waiting for something turns on. */
const player = () =>
  userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
const show = (user: User, tab: string) =>
  user.click(screen.getByRole('tab', { name: new RegExp(`^${tab}`) }))
const press = (user: User, name: string) =>
  user.click(screen.getByRole('button', { name }))
/** Opens a row by its name, for the rolls beneath it. */
const open = (user: User, name: string) =>
  user.click(
    screen.getByRole('button', {
      name: new RegExp(`^${name}`),
      expanded: false,
    }),
  )

/** Each line there is, by its row's name, with what it's of where that's named, in order. */
const lines = () =>
  [...document.querySelectorAll<HTMLElement>('[data-row-roll]')].map(line => {
    const row = line.closest('li')?.textContent ?? ''
    const [name] = /^(?:False Life|Hex|Wall of Fire)/.exec(row) ?? []
    const [, part] = /^([^:]+): /.exec(line.textContent ?? '') ?? []
    return [name, part]
  })

/** What each line says, their spaces plain, in order. */
const said = () =>
  [...document.querySelectorAll('[data-row-roll] p')].map(line =>
    line.textContent?.replaceAll('\u00A0', ' '),
  )

/** The rolls Call Lightning's row keeps, its own damage again first, in order. */
const bolts = () =>
  screen.queryAllByRole('button', {
    name: /^Call Lightning (?:damage again|\(Damage\))/,
  })
/** Moonbeam's own damage to roll again, wherever its row is, as the 3rd level has it. */
const beams = () =>
  screen.queryAllByRole('button', { name: /^Moonbeam damage again, 3d10/ })
/** Ice Knife's burst, which its row keeps while it's the spell used last. */
const burst = () =>
  screen.queryByRole('button', {
    name: /^Ice Knife \(Shard Explosion\) damage, 2d6/,
  })
/** What a row says of its spell's own damage rolled again, once the game has made it. */
const ON_ITS_OWN =
  /^Damage again: \d+ \w+ · At the table · on its own, for your Gamemaster to apply$/

/** Every element this many pixels wide, as a browser would lay them out. */
const wide = (width: number) =>
  jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(width)
const scrolled = () => document.querySelector('[data-scroller]')?.scrollTop ?? 0
const box = (y: number, height: number) => DOMRect.fromRect({ y, height })

// The game is asked after a request twice a second.
const SOON = { timeout: 5000 }

const Observer = globalThis.ResizeObserver
beforeEach(() => {
  jest.useFakeTimers()
  globalThis.localStorage.clear()
  // These read the lines, whose words the toasts would say again.
  globalThis.localStorage.setItem(TOASTS_KEY, 'off')
})

afterEach(() => {
  jest.useRealTimers()
  jest.restoreAllMocks()
  globalThis.ResizeObserver = Observer
})

describe('a spell’s later rolls (ROADMAP item 192)', () => {
  it('leave other rows’ lines there, as they were when each was pressed', async () => {
    const user = player()
    const posted = playing()
    const spells = [falseLife, hex, wallOfFire()]
    const { rerender } = render(pane({ sheet: caster(spells) }))
    await show(user, 'Spells')
    await open(user, 'Hex')
    await open(user, 'Wall of Fire')

    await press(user, 'False Life healing, 1d4 + 4')
    await press(user, 'Hex (Bonus Hex Damage) damage, 1d6')
    // Hex isn't held, so this part, though it spends no slot, doesn't say that it counts on that
    // (ROADMAP item 203).
    await waitFor(() => expect(posted.at(-1)).toMatchObject({ item: 'hex' }))
    expect(posted.at(-1)).not.toHaveProperty('held')
    const both = [
      ['False Life', undefined],
      ['Hex', 'Bonus Hex Damage'],
    ]
    expect(lines()).toEqual(both)

    // Another way to cast a spell is a use, which clears them.
    await press(user, 'Wall of Fire (Create Ring) damage, 5d8')
    const ring = [['Wall of Fire', 'Create Ring']]
    expect(lines()).toEqual(ring)
    // Held, that way spends nothing: it was the spell's casting as it was pressed, all the same.
    const held = wallOfFire(true)
    rerender(pane({ sheet: caster([falseLife, hex, held], { on: held }) }))
    expect(lines()).toEqual(ring)
    await press(user, 'Hex (Bonus Hex Damage) damage, 1d6')
    expect(lines()).toEqual([['Hex', 'Bonus Hex Damage'], ...ring])

    // Pressed while it's held, it's a later roll, and is one still once the spell has ended.
    await press(user, 'Wall of Fire (Create Ring) damage, 5d8')
    rerender(pane({ sheet: caster(spells) }))
    expect(lines()).toEqual([['Hex', 'Bonus Hex Damage'], ...ring])

    // Each is closed on its own.
    await press(user, 'Close Wall of Fire (Create Ring)’s result')
    await waitFor(
      () => expect(lines()).toEqual([['Hex', 'Bonus Hex Damage']]),
      SOON,
    )
    await press(user, 'Close Hex (Bonus Hex Damage)’s result')
    await waitFor(() => expect(lines()).toEqual([]), SOON)
  })

  it.each(['list', 'table'])(
    'stay under a held spell’s closed row in a %s, each in its place as it’s pressed again, until it ends',
    async layout => {
      localStorage.setItem(LAYOUT_KEY, layout)
      wide(800)
      atTheFoot(bolts)
      const user = player()
      const posted = playing()
      const on = callLightning(true)
      const at = { level: 3, spendsSlot: ['bolt'], levels: [3] }
      const held = pane({ sheet: caster([falseLife, on], { on, ...at }) })
      const { rerender } = render(held)
      await show(user, 'Actions')
      await press(user, 'False Life healing, 1d4 + 4')
      // Every press here is at one spot, where no second is taken for half a second.
      act(() => jest.advanceTimersByTime(500))
      // Closed still, it says nothing of more, as there's none.
      const name = screen.getByRole('button', {
        name: /^Call Lightning(?: 1 Action.*)?$/,
      })
      const row = name.closest('li, tr')
      expect(name).toHaveAttribute('aria-expanded', 'false')
      expect(row).not.toHaveTextContent('more')
      const buttons = bolts()
      expect(buttons.map(button => button.getAttribute('aria-label'))).toEqual([
        'Call Lightning damage again, 3d10, goes to the table on its own',
        'Call Lightning (Damage) damage, 4d10',
      ])
      const page = scrolled()
      expect(page).toBeGreaterThan(0)

      const [again, damage] = buttons
      const presses: [HTMLElement, RegExp][] = [
        [again, ON_ITS_OWN],
        [again, ON_ITS_OWN],
        [damage, /^Damage: Used at the table$/],
      ]
      for (const [index, [button, line]] of presses.entries()) {
        await user.click(button)
        await waitFor(() => expect(posted).toHaveLength(2 + index), SOON)
        const lines = ['Cast at the table', expect.stringMatching(line)]
        await waitFor(() => expect(said()).toEqual(lines), SOON)
        // They're the very same buttons, the line beneath them, the page not scrolled for it.
        expect(bolts()).toEqual(buttons)
        const [, own] = document.querySelectorAll('[data-row-roll]')
        expect(damage.compareDocumentPosition(own)).toBe(
          Node.DOCUMENT_POSITION_FOLLOWING,
        )
        expect(scrolled()).toBe(page)
      }

      // Hidden with their row while its group is closed.
      const group = screen.getByRole('button', { name: /^Level 3/ })
      await user.click(group)
      expect(bolts()).toEqual([])
      await user.click(group)
      expect(bolts()).toEqual(buttons)

      // As it ends they go, but no line with them, focus in either going to the row's name, and the
      // page nowhere.
      const focused = jest.spyOn(name, 'focus')
      for (const place of [0, 1]) {
        rerender(held)
        act(() => bolts()[place].focus())
        rerender(
          pane({
            sheet: caster([falseLife, callLightning()], { levels: [3] }),
          }),
        )
        expect(bolts()).toEqual([])
        await waitFor(() => expect(name).toHaveFocus())
      }
      const still = [{ preventScroll: true }]
      expect(focused.mock.calls).toEqual([still, still])
      expect(row).toHaveTextContent('1 more')
      expect(said()).toHaveLength(2)
    },
  )

  it.each(['list', 'table'])(
    'come in once the spell’s first roll is made, not as soon as the sheet says it’s held, its line kept in view in a %s',
    async layout => {
      localStorage.setItem(LAYOUT_KEY, layout)
      wide(800)
      atTheFoot(beams)
      const user = player()
      const answers: Record<string, Record<string, unknown>> = {
        'req-1': { status: 'pending' },
        'req-2': { status: 'pending' },
      }
      const posted = playing(answers)
      const { rerender } = render(
        pane({ sheet: caster([moonbeam], { levels: [3] }) }),
      )
      await show(user, 'Actions')
      await press(user, 'Moonbeam damage, 2d10')
      rerender(pane({ sheet: caster([moonbeam], HELD) }))
      expect(beams()).toEqual([])

      // Its damage follows, thrown here at once.
      answers['req-1'] = { damage: moonbeam.tableDamage!.normal }
      await waitFor(() => expect(posted).toHaveLength(2), SOON)
      expect(beams()).toEqual([])
      const page = scrolled()
      expect(page).toBeGreaterThan(0)
      answers['req-2'] = {}
      await waitFor(() => expect(beams()).toHaveLength(1), SOON)
      expect(scrolled()).toBe(page + 40)
    },
  )

  // As the 2024 Dragon's Breath's Exhale, whose kind of damage is chosen in its line.
  it.each([
    ['come into view', 0, 76],
    ['take no one back who has scrolled on', 500, 500],
  ])(
    'have a line that offers a roll itself %s as it does',
    async (_, at, to) => {
      const exhale = () => screen.queryAllByRole('button', { name: /Exhale/ })
      atTheFoot(exhale)
      const user = player()
      const breath = spellOf(
        'breath',
        'Dragon’s Breath',
        [
          activityOf('grant', 'Cast', 'utility'),
          activityOf('exhale', 'Exhale', 'save', {
            ...FREE,
            ...dealing('3d6', 'Fire'),
          }),
        ],
        { concentration: true },
      )
      const { normal } = breath.activities![1].tableDamage!
      const types = ['Cold', 'Fire'].map(label => ({ key: label, label }))
      const answers: Record<string, Record<string, unknown>> = {
        'req-1': { status: 'pending' },
      }
      playing(answers)
      render(pane({ sheet: caster([breath], { on: breath }) }))
      await show(user, 'Spells')
      await user.click(exhale()[0])
      expect(said()).toHaveLength(1)
      expect(scrolled()).toBe(0)

      document.querySelector('[data-scroller]')!.scrollTop = at
      const rolls = [{ ...normal.rolls[0], types }]
      answers['req-1'] = { damage: { ...normal, rolls } }
      const fire = 'Roll Fire damage for Dragon’s Breath (Exhale)'
      await screen.findByRole('button', { name: fire }, SOON)
      expect(scrolled()).toBe(to)
    },
  )

  it.each([
    ['a use', false, 'Use', 'use'],
    ['damage on its own', true, 'Roll damage', 'itemDamage'],
  ])(
    'stay until another is used, of a spell with no concentration, starting as %s at the slot it was cast with',
    async (_, alone, go, kind) => {
      if (alone) localStorage.setItem(ALONE_KEY, 'on')
      const user = player()
      // Its attack's own damage is owed, which nothing waits for: its burst follows a miss too.
      const damage = iceKnife.tableDamage!.normal
      const posted = playing({ 'req-1': { damage } })
      const spells = [iceKnife, hex]
      const { rerender } = render(
        pane({ sheet: caster(spells, { levels: [1, 3] }) }),
      )
      await show(user, 'Spells')
      expect(burst()).toBeNull()

      await press(user, 'Ice Knife attack, +5')
      await user.click(screen.getByRole('radio', { name: /^Level 3/ }))
      await press(user, 'Attack')
      await waitFor(() => expect(burst()).toBeInTheDocument(), SOON)
      await user.click(burst()!)
      const picker = within(screen.getByRole('dialog'))
      await user.click(picker.getByRole('button', { name: go }))
      await waitFor(() => expect(posted).toHaveLength(2), SOON)
      expect(posted[1]).toMatchObject({ kind, slot: 'spell3' })
      expect(burst()).toBeInTheDocument()

      await press(user, 'Cast Hex')
      await press(user, 'Cast')
      await waitFor(() => expect(burst()).toBeNull(), SOON)

      // With slots of one level alone, its attack asks nothing.
      rerender(pane({ sheet: caster(spells, { levels: [1] }) }))
      await press(user, 'Ice Knife attack, +5')
      await waitFor(() => expect(burst()).toBeInTheDocument(), SOON)
    },
  )

  it('start at the slot their spell was cast with where that’s a use too, not an attack', async () => {
    const user = player()
    const posted = playing()
    const [, shards] = iceKnife.activities!
    const frost = spellOf('frost', 'Homebrew Frost', [
      activityOf('cloud', 'Cast', 'utility'),
      shards,
    ])
    render(pane({ sheet: caster([frost], { levels: [1, 3] }) }))
    await show(user, 'Spells')
    await press(user, 'Cast Homebrew Frost')
    await user.click(screen.getByRole('radio', { name: /^Level 3/ }))
    await press(user, 'Cast')
    const kept = { name: 'Homebrew Frost (Shard Explosion) damage, 2d6' }
    await user.click(await screen.findByRole('button', kept, SOON))
    await press(user, 'Use')
    await waitFor(() => expect(posted).toHaveLength(2), SOON)
    expect(posted[1]).toMatchObject({ kind: 'use', slot: 'spell3' })
  })

  // The 2024 Heroism's 4 temporary hit points, each turn, for no slot, from module 0.63.0.
  it.each<[string, Pane, Record<string, unknown>, string, string]>([
    [
      'dice thrown here',
      {},
      { total: 4 },
      'At the table · on its own, for your Gamemaster to apply',
      'At the table: 4 · on its own, for your Gamemaster to apply',
    ],
    [
      'dice typed in, none asked for',
      {
        rollFeatures: ['aloneChoices', 'manualDice'],
        manualDice: { on: true, onChange: jest.fn() },
      },
      { total: 4 },
      'At the table · on its own, for your Gamemaster to apply',
      'At the table: 4 · on its own, for your Gamemaster to apply',
    ],
    [
      'the game’s results hidden',
      {},
      { visible: false },
      'Rolled at the table, hidden by your Gamemaster',
      'Rolled at the table, hidden by your Gamemaster',
    ],
  ])(
    'are made with no dice where they’re a number alone, with %s',
    async (_, props, answer, line, toast) => {
      localStorage.removeItem(TOASTS_KEY)
      const user = player()
      const posted = playing({ 'req-1': answer })
      const held = { on: heroism, level: 1, spendsSlot: [], levels: [1] }
      render(pane({ sheet: caster([heroism], held), ...props }))
      await show(user, 'Spells')
      await press(
        user,
        'Heroism healing again, 4, goes to the table on its own',
      )

      const rolled = '4 Temporary Hit Points'
      await waitFor(
        () => expect(said()).toEqual([`Healing again: ${rolled} · ${line}`]),
        SOON,
      )
      expect(screen.getByRole('log')).toHaveTextContent(
        `Heroism healing${rolled}${toast}`,
      )
      expect(posted).toEqual([
        {
          kind: 'itemDamage',
          item: 'heroism',
          activity: 'hearten',
          slot: 'spell1',
          mode: 0,
          explicit: false,
          extras: [],
          dice: [],
        },
      ])
    },
  )

  it('are in both places a favorite is drawn beside its own tab, and said in both', async () => {
    const user = player()
    playing()
    wide(1200)
    const favorite = moonbeam
    render(pane({ sheet: caster([moonbeam], { ...HELD, favorite }) }))
    await show(user, 'Spells')
    for (const place of [
      screen.getByRole('complementary', { name: 'Favorites' }),
      screen.getByRole('tabpanel'),
    ]) {
      const kept = within(place).getByRole('list', {
        name: 'Moonbeam: its later rolls',
      })
      expect(within(kept).getAllByRole('button')).toHaveLength(1)
    }

    await user.click(beams()[0])
    const words = expect.stringMatching(ON_ITS_OWN)
    await waitFor(() => expect(said()).toEqual([words, words]), SOON)
  })

  it('stay where they’re pressed as their favorite’s row above says it too, on a phone', async () => {
    const user = player()
    playing()
    const favorite = moonbeam
    render(pane({ sheet: caster([moonbeam], { ...HELD, favorite }) }))
    await show(user, 'Spells')
    // The favorites are 40 taller for each line they have, and the row beneath them as much lower.
    const favorites = screen.getByRole('region', { name: /^Favorites/ })
    const page = favorites.closest('[data-scroller]')!
    const tall = () =>
      100 + 40 * favorites.querySelectorAll('[data-row-roll]').length
    const [, own] = beams()
    jest.spyOn(favorites, 'offsetHeight', 'get').mockImplementation(tall)
    jest.spyOn(page, 'clientHeight', 'get').mockReturnValue(600)
    own.closest('li')!.getBoundingClientRect = () =>
      box(tall() - scrolled(), 40)

    await user.click(own)
    await waitFor(() => expect(said()).toHaveLength(2), SOON)
    expect(scrolled()).toBe(40)
  })

  it('are made again by a second tap in one spot, which nothing else that has come to it takes', async () => {
    atTheFoot(beams)
    const user = player()
    const posted = playing()
    const favorite = moonbeam
    render(pane({ sheet: caster([moonbeam], { ...HELD, favorite }) }))
    await show(user, 'Spells')
    act(() => jest.advanceTimersByTime(500))
    // A page too short to be scrolled, where its favorite's line moves its row.
    const [, own] = beams()
    const page = own.closest('[data-scroller]') as HTMLElement
    Object.defineProperty(page, 'scrollTop', { get: () => 0, set: () => {} })
    await user.click(own)
    await waitFor(() => expect(said()).toHaveLength(2), SOON)

    for (const name of ['Moonbeam damage, 2d10', /^Close Moonbeam/]) {
      await user.click(screen.getAllByRole('button', { name })[1])
    }
    expect(said()).toHaveLength(2)
    expect(posted).toHaveLength(1)
    await user.click(own)
    await waitFor(() => expect(posted).toHaveLength(2), SOON)
    expect(posted[1]).toMatchObject({ kind: 'itemDamage' })
  })

  it.each<[string, string, Pane, TableSeat | undefined, string[]]>([
    [
      'on a device that sends none, for the player alone',
      'Moonbeam damage again, 3d10',
      { rollsToTable: [] },
      undefined,
      [],
    ],
    [
      'at the Gamemaster’s seat, for them to apply',
      'Moonbeam damage again, 3d10, goes to the table on its own',
      {},
      { role: 'gm', api: '/api/campaigns/c1/characters/ari', key: 'gm:c1:ari' },
      ['for you to apply'],
    ],
    [
      'in a companion’s own tab, by its own sheet',
      'Moonbeam damage again, 3d10, goes to the table on its own',
      {
        creature: { name: 'Brakka', relation: { kind: 'owned', of: 'Ari' } },
        idPrefix: 'creature-brakka-',
      },
      undefined,
      ['for your Gamemaster to apply'],
    ],
  ])('are rolled %s', async (_, name, props, seat, applied) => {
    const user = player()
    const posted = playing()
    render(pane({ sheet: caster([moonbeam], HELD), ...props }, seat))
    await show(user, 'Spells')
    await press(user, name)
    const rolls = screen.getByRole('region', { name: /rolls$/ })
    await waitFor(() => expect(rolls).toHaveTextContent('3d10'), SOON)
    await waitFor(
      () =>
        expect(said()).toEqual(
          applied.map(who =>
            expect.stringMatching(new RegExp(`on its own, ${who}$`)),
          ),
        ),
      SOON,
    )
    expect(posted).toHaveLength(applied.length)
  })
})

/** Ari's fight with a Goblin, whom their attacks and uses may be at. */
const FIGHT: TableCombat = {
  id: 'cmbt1',
  name: null,
  underWay: true,
  active: true,
  round: 1,
  combatants: [
    {
      id: 'goblin',
      name: 'Goblin',
      initiative: 15,
      defeated: false,
      side: 'other',
    },
    { id: 'ari', name: 'Ari', initiative: 12, defeated: false, side: 'me' },
  ],
}

/**
 * A homebrew spell, its Bolt at one creature each turn while it's held at the 3rd level, for no
 * slot, or another way to cast it: a use, or an attack.
 */
const stormCall = (kind: 'damage' | 'attack', held: boolean) =>
  spellOf(
    'storm',
    'Storm Call',
    [
      activityOf('cloud', 'Cast', 'utility'),
      activityOf('bolt', 'Bolt', kind, {
        ...(held && { ...FREE, heldAt: 3 }),
        ...(kind === 'damage' && {
          activity: {
            ...usedBy('bolt', kind),
            targets: {
              self: false,
              area: false,
              count: 1,
              perLevel: null,
              affects: 'creature',
            },
          },
        }),
        ...dealing('4d10', 'Lightning'),
      }),
    ],
    { level: 3, concentration: true },
  )
/** Ari with it, and slots of the 3rd level alone: concentrating on it, or no longer. */
const caller = (kind: 'damage' | 'attack', held: boolean) => {
  const on = stormCall(kind, held)
  return caster([falseLife, on], {
    levels: [3],
    ...(held && { on, level: 3, spendsSlot: ['bolt'] }),
  })
}

/** What the tray says. */
const tray = () => screen.getByRole('region', { name: /rolls$/ })

const ENDED = 'that concentration has already ended'

describe('a held spell’s later roll, pressed before its spell ended (ROADMAP item 203)', () => {
  it.each<['damage' | 'attack', string, string, string[]]>([
    [
      'damage',
      'damage, 4d10',
      'Not used at the table',
      [`Bolt: Not used at the table: ${ENDED}`],
    ],
    // An attack's row says nothing of it, as ever.
    ['attack', 'attack, +5', 'Not made at the table', []],
  ])(
    'isn’t made from a list left open, and says why: its %s',
    async (kind, rolls, not, line) => {
      const user = player()
      const posted = playing()
      const { rerender } = render(
        pane({ combat: FIGHT, sheet: caller(kind, true) }),
      )
      await show(user, 'Spells')
      await press(user, 'False Life healing, 1d4 + 4')
      await press(user, `Storm Call (Bolt) ${rolls}`)
      const list = screen.getByRole('dialog')
      expect(list).toHaveTextContent('no slot spent')

      // Nothing goes from under a finger, nor changes.
      rerender(pane({ combat: FIGHT, sheet: caller(kind, false) }))
      expect(list).toBeInTheDocument()
      expect(list).toHaveTextContent('no slot spent')
      await user.click(within(list).getByRole('button', { name: /Goblin/ }))
      expect(screen.queryByRole('dialog')).toBeNull()
      await waitFor(
        () => expect(tray()).toHaveTextContent(`${not}: ${ENDED}`),
        SOON,
      )
      // It takes no other row's line away, as no later roll does.
      await waitFor(
        () => expect(said()).toEqual(['Cast at the table', ...line]),
        SOON,
      )
      expect(posted).toEqual([expect.objectContaining({ item: 'life' })])
    },
  )

  it.each<['damage' | 'attack', string, string, string]>([
    ['damage', 'damage, 4d10', 'maximum', 'Not used at the table'],
    ['attack', 'attack, +5', 'with advantage', 'Not made at the table'],
  ])(
    'isn’t made from a menu left open either, which opens no list: its %s',
    async (kind, rolls, way, not) => {
      const user = player()
      const posted = playing()
      const props = {
        combat: FIGHT,
        rollFeatures: ['aloneChoices' as const, 'modifiers' as const],
      }
      const { rerender } = render(pane({ ...props, sheet: caller(kind, true) }))
      await show(user, 'Spells')
      await open(user, 'Storm Call')
      const name = `Storm Call (Bolt) ${rolls}`
      fireEvent.contextMenu(screen.getByRole('button', { name }))
      rerender(pane({ ...props, sheet: caller(kind, false) }))
      await user.click(screen.getByRole('menuitem', { name: new RegExp(way) }))
      expect(screen.queryByRole('dialog')).toBeNull()
      await waitFor(
        () => expect(tray()).toHaveTextContent(`${not}: ${ENDED}`),
        SOON,
      )
      expect(posted).toEqual([])
    },
  )

  it('isn’t sent from its dice’s dialog left open either, which its player typed in', async () => {
    const user = player()
    const posted = playing()
    const props = {
      rollFeatures: ['manualDice' as const],
      manualDice: { on: true, onChange: jest.fn() },
    }
    const { rerender } = render(
      pane({ ...props, sheet: caller('attack', true) }),
    )
    await show(user, 'Spells')
    await press(user, 'Storm Call (Bolt) attack, +5')
    rerender(pane({ ...props, sheet: caller('attack', false) }))
    await user.type(screen.getByRole('textbox'), '12')
    await press(user, 'Done')
    const kept = `17Storm Call (Bolt) attackd20 12 +5Not made at the table: ${ENDED}`
    await waitFor(() => expect(tray()).toHaveTextContent(kept), SOON)
    expect(posted).toEqual([])
  })

  it.each([
    // As a druid's form that hasn't it.
    ['the sheet no longer lists it', true, caster([falseLife])],
    ['its spell is held still', true, caller('damage', true)],
    // The sheet may say so only a moment after the spell is cast.
    [
      'it wasn’t said to be held as it was pressed',
      false,
      caller('damage', false),
    ],
  ])('is made where %s', async (_, held, now) => {
    const user = player()
    const posted = playing()
    const { rerender } = render(
      pane({ combat: FIGHT, sheet: caller('damage', held) }),
    )
    await show(user, 'Spells')
    if (!held) await open(user, 'Storm Call')
    await press(user, 'Storm Call (Bolt) damage, 4d10')
    const list = screen.getByRole('dialog')
    rerender(pane({ combat: FIGHT, sheet: now }))
    await user.click(within(list).getByRole('button', { name: /Goblin/ }))
    expect(posted).toEqual([
      {
        kind: 'use',
        item: 'storm',
        activity: 'bolt',
        targets: [{ combatId: 'cmbt1', combatantId: 'goblin' }],
        slot: null,
        // What its button said, for the game to turn it down where its spell has ended.
        ...(held && { held: true }),
        mode: 0,
        explicit: false,
        extras: [],
        dice: [],
      },
    ])
  })

  it.each<['damage' | 'attack', string, RegExp, string[]]>([
    [
      'damage',
      'damage, 4d10',
      /Storm Call \(Bolt\)Not used at the table: /,
      [`Bolt: Not used at the table: ${ENDED}`],
    ],
    [
      'attack',
      'attack, +5',
      /Storm Call \(Bolt\) attackd20 \d+ \+5( · Natural (20|1))?Not made at the table: /,
      [],
    ],
  ])(
    'says so where the game turns it down, its spell ended before the page had heard: its %s',
    async (kind, rolls, kept, line) => {
      const user = player()
      const posted = playing({
        'req-1': { status: 'failed', reason: 'concentration' },
      })
      render(pane({ sheet: caller(kind, true) }))
      await show(user, 'Spells')
      await press(user, `Storm Call (Bolt) ${rolls}`)
      await waitFor(() => expect(tray()).toHaveTextContent(ENDED), SOON)
      expect(tray()).toHaveTextContent(kept)
      expect(said()).toEqual(line)
      expect(posted).toEqual([
        expect.objectContaining({
          item: 'storm',
          activity: 'bolt',
          held: true,
        }),
      ])
    },
  )
})
