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
import { CAST_OFF_KEY } from '../constants'
import { ALONE_KEY } from '@/features/rolling/constants'
import { TOASTS_KEY } from '@/features/rolling/utils/roll-toasts'
import { usedBy } from '@/mocks/alone'
import { activityOf, dealing, spellOf } from '@/mocks/later-rolls'
import { DONE_HEAD } from '@/mocks/results'
import { characterSheet, sheetAction } from '@/mocks/sending-stone'
import { spellAction } from '@/utils/sheet-actions'
import { toTableSheet } from '@/utils/table-view'
import type { CharacterSheet, DamagePreview } from '@/types/sending-stone'
import type { ComponentProps } from 'react'

/*
 * Damage or healing an attack or a use still owes at the table, whose player chooses its kind
 * (ROADMAP item 204), rolled from its row through Thorin's whole pane: whatever's pressed there
 * asks which kind first, as the tray does, and rolls it once, as that.
 */

// Without WebGL the renderer is never ready, so rolls resolve at once, without dice.
jest.mock(
  '@lambersond/3d-dice-react',
  () => jest.requireActual('@/mocks/dice-renderer').NO_DICE_RENDERER,
)

/** Damage or healing as the game says it's owed: so many dice, as one of two kinds. */
const owed = (
  formula: string,
  [number, faces]: [number, number],
  kinds: [string, string],
  fields: Partial<DamagePreview> = {},
): DamagePreview => ({
  critical: false,
  plannable: true,
  rolls: [
    {
      formula,
      type: kinds[0],
      types: kinds.map(label => ({ key: label.toLowerCase(), label })),
      dice: [{ faces, number }],
    },
  ],
  ...fields,
})

/** What an attack with the staff owes, which something on it may have deal force instead. */
const STRUCK = owed('1d8 + 4', [1, 8], ['Bludgeoning', 'Force'])
const BREATHED = owed('1d10', [1, 10], ['Acid', 'Fire'])
const PRAYED = owed('1d8 + 3', [1, 8], ['Healing', 'Vitality'], {
  healing: true,
})
const WARDED = owed('3d6', [3, 6], ['Cold', 'Fire'])
/** Damage the app can't read the dice of, which the game throws itself. */
const BLOWN: DamagePreview = {
  ...owed('(2)d6', [2, 6], ['Fire', 'Cold']),
  plannable: false,
}

/** A use whose number goes to the table on its own, so that it's used by its Use, once a day. */
const ward = sheetAction({
  id: 'ward',
  name: 'Ward',
  activity: {
    ...usedBy('wardDamage', 'damage'),
    spends: [{ counter: { item: 'ward' }, amount: 1 }],
  },
  uses: { value: 1, max: 1, recovery: 'Day', counter: { item: 'ward' } },
  damage: [{ formula: '3d6', type: 'Cold or Fire', healing: false }],
  tableDamage: { normal: WARDED, critical: null },
})

/**
 * Thorin, with an attack; a save; healing by one of a feature's activities; that ward; and a mine
 * whose damage the app can't read.
 */
const thorin = characterSheet({
  actions: [
    {
      id: 'action',
      label: 'Actions',
      actions: [
        sheetAction({
          id: 'staff',
          name: 'Quarterstaff',
          type: 'weapon',
          toHit: 7,
          attackId: 'staffAttack',
          damage: [{ formula: '1d8 + 4', type: 'Bludgeoning', healing: false }],
        }),
        sheetAction({
          id: 'breath',
          name: 'Breath Weapon',
          activity: usedBy('breathSave', 'save'),
          save: { ability: 'DEX', dc: 13 },
          damage: [{ formula: '1d10', type: 'Acid or Fire', healing: false }],
        }),
        sheetAction({
          id: 'prayer',
          name: 'Prayer',
          activityName: 'Mend',
          activity: usedBy('prayerHeal', 'heal'),
          damage: [{ formula: '1d8 + 3', type: 'Healing', healing: true }],
        }),
        ward,
        sheetAction({
          id: 'mine',
          name: 'Mine',
          activity: usedBy('mineBlast', 'damage'),
          damage: [{ formula: '(2)d6', type: 'Fire or Cold', healing: false }],
          activities: ['Blast', 'Shards'].map(name =>
            activityOf(`mine${name}`, name, 'damage', {
              damage: [
                { formula: '(2)d6', type: 'Fire or Cold', healing: false },
              ],
            }),
          ),
        }),
      ],
    },
  ],
})

/** Thorin with one spell alone, a save against damage whose kind he chooses, and so many slots. */
const bursting = (value: number) => {
  const burst = spellOf('burst', 'Burst', [
    activityOf('burstSave', 'Cast', 'save', {
      ...dealing('1d10', 'Acid or Fire'),
      save: { ability: 'DEX', dc: 13 },
    }),
  ])
  return characterSheet({
    actions: [
      { id: 'action', label: 'Actions', actions: [spellAction(burst)!] },
    ],
    spells: [
      {
        id: 'spell1',
        label: '1st Level',
        slots: { value, max: 2, level: 1 },
        spells: [burst],
      },
    ],
  })
}

/** The game, which hits with an attack or makes a use, either owing this: everything posted. */
const answering = (damage: DamagePreview) => {
  const posted: Record<string, unknown>[] = []
  const hit = { critical: damage.critical, fumble: false, outcome: 'hit' }
  const made: Record<string, object> = {
    attack: { attack: hit, damage },
    use: { rolls: [], use: { type: 'save' }, damage },
  }
  globalThis.fetch = jest.fn(async (url: string, init?: RequestInit) => {
    if (init?.method === 'POST') {
      posted.push(JSON.parse(String(init.body)) as Record<string, unknown>)
      const id = `req-${posted.length}`
      return { ok: true, status: 202, json: async () => ({ id }) } as Response
    }
    const id = String(url).split('/').at(-1) ?? ''
    const sent = posted[Number(id.replace('req-', '')) - 1]
    const answer = made[String(sent?.kind)]
    return {
      ok: true,
      status: 200,
      json: async () => ({
        ...DONE_HEAD,
        id,
        visible: true,
        total: 19,
        ...answer,
      }),
    } as Response
  }) as typeof fetch
  return posted
}

const pane = ({
  sheet = thorin,
  ...props
}: Omit<Partial<ComponentProps<typeof CharacterPane>>, 'sheet'> & {
  sheet?: CharacterSheet
} = {}) => (
  <CharacterPane
    characterId='char-1'
    name='Thorin Oakenshield'
    sheet={toTableSheet(sheet, 'https://my-game.forge-vtt.com')}
    rollsToTable={['attack', 'damage', 'use', 'itemDamage']}
    rollFeatures={['modifiers']}
    {...props}
  />
)

const button = (name: string) => screen.getByRole('button', { name })
const tray = () => screen.getByRole('status')
/** Whether the tray still offers what's owed, as one of its kinds. */
const offered = () => /Choose its kind of/.test(tray().textContent ?? '')

/** Attacks with, or uses, what this button is of, until the tray offers what it owes. */
const owing = async (
  damage: DamagePreview,
  name: string,
  { tab = 'Actions', sheet = thorin } = {},
) => {
  const posted = answering(damage)
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
  const { rerender } = render(pane({ sheet }))
  await user.click(screen.getByRole('tab', { name: tab }))
  await user.click(button(name))
  await waitFor(() => expect(offered()).toBe(true), { timeout: 3000 })
  return { user, posted, rerender }
}

const ATTACK = 'Quarterstaff attack, +7'
const STAFF = 'Quarterstaff damage, 1d8 + 4'
const BREATH = 'Breath Weapon damage, 1d10'
const SAVE = 'Breath Weapon, DEX saving throw DC 13'
const PRAYER = 'Prayer (Mend) healing, 1d8 + 3'
const MINE = 'Mine damage, (2)d6'
const SHARDS = 'Mine (Shards) damage, (2)d6'

describe('components/character-sheet/action-entry, the kind of damage a row still owes', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    globalThis.localStorage.setItem(TOASTS_KEY, 'off')
    globalThis.localStorage.setItem(ALONE_KEY, 'on')
  })
  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
    globalThis.localStorage.clear()
  })

  it.each<
    [
      string,
      DamagePreview,
      string,
      string,
      [title: string, item: string],
      string,
    ]
  >([
    [
      'an attack’s number',
      STRUCK,
      ATTACK,
      STAFF,
      ['Quarterstaff 1d8 + 4', 'Roll Force damage'],
      'force',
    ],
    [
      'a use’s number',
      BREATHED,
      BREATH,
      BREATH,
      ['Breath Weapon 1d10', 'Roll Fire damage'],
      'fire',
    ],
    [
      'its save',
      BREATHED,
      BREATH,
      SAVE,
      ['Breath Weapon 1d10', 'Roll Acid damage'],
      'acid',
    ],
    [
      'healing’s number',
      PRAYED,
      PRAYER,
      PRAYER,
      ['Prayer (Mend) 1d8 + 3', 'Roll Vitality'],
      'vitality',
    ],
    [
      'its Use, where its number goes on its own',
      WARDED,
      'Use Ward',
      'Use Ward',
      ['Ward 3d6', 'Roll Fire damage'],
      'fire',
    ],
    [
      'a number only the game can read',
      BLOWN,
      MINE,
      MINE,
      ['Mine (2)d6', 'Roll Cold damage'],
      'cold',
    ],
  ])(
    'asks it first, from %s, then rolls it as that',
    async (_name, damage, first, pressed, [title, item], kind) => {
      const { posted } = await owing(damage, first)

      // As Safari clicks it, which gives it no focus: the menu is its all the same.
      fireEvent.click(button(pressed))
      expect(posted).toHaveLength(1)
      const menu = screen.getByRole('menu', { name: title })
      fireEvent.click(within(menu).getByRole('menuitem', { name: item }))

      expect(button(pressed)).toHaveFocus()
      await waitFor(() => expect(posted).toHaveLength(2))
      expect(posted[1]).toMatchObject({
        kind: 'damage',
        use: 'req-1',
        types: [kind],
      })
    },
  )

  it('asks it after its number’s own menu too, from a critical hit’s dice, more of them kept', async () => {
    const { user, posted } = await owing(
      owed('2d8 + 4', [2, 8], ['Bludgeoning', 'Force'], { critical: true }),
      ATTACK,
    )

    fireEvent.contextMenu(button(STAFF))
    await user.click(screen.getByRole('menuitem', { name: 'Modify damage…' }))
    const dialog = screen.getByRole('dialog', { name: 'Modify damage' })
    await user.click(
      within(dialog).getByRole('button', { name: 'One die more' }),
    )
    await user.click(within(dialog).getByRole('button', { name: 'Roll' }))

    expect(posted).toHaveLength(1)
    const menu = screen.getByRole('menu', {
      name: 'Quarterstaff 3d8 + 4 · Critical hit',
    })
    await user.click(
      within(menu).getByRole('menuitem', {
        name: 'Roll critical Force damage',
      }),
    )
    await waitFor(() => expect(posted).toHaveLength(2))
    expect(posted[1]).toMatchObject({
      use: 'req-1',
      types: ['force'],
      modifiers: { extra: 1 },
      dice: [
        {
          faces: 8,
          results: Array.from({ length: 3 }, () => expect.any(Number)),
        },
      ],
    })
  })

  // Changed on purpose (item 216): that menu says it rolls, as nothing is used.
  it('asks it after a use’s number’s own menu too, its highest kept', async () => {
    const { user, posted } = await owing(BREATHED, BREATH)

    fireEvent.contextMenu(button(BREATH))
    await user.click(
      screen.getByRole('menuitem', { name: 'Roll maximum damage' }),
    )

    const menu = screen.getByRole('menu', {
      name: 'Breath Weapon 1d10 · Maximum',
    })
    await user.click(
      within(menu).getByRole('menuitem', { name: 'Roll maximum Fire damage' }),
    )
    await waitFor(() => expect(posted).toHaveLength(2))
    expect(posted[1]).toMatchObject({
      use: 'req-1',
      types: ['fire'],
      modifiers: { maximize: true },
    })
  })

  // ROADMAP item 216: cast higher, a use owes more dice than its row's number says.
  it.each([
    [
      BREATH,
      owed('2d10', [2, 10], ['Acid', 'Fire']),
      'damage',
      ['Breath Weapon damage: 2d10', 'Breath Weapon 3d10', 'Roll Fire damage'],
      'fire',
    ],
    [
      PRAYER,
      owed('2d8 + 3', [2, 8], ['Healing', 'Vitality'], { healing: true }),
      'healing',
      [
        'Prayer (Mend) healing: 2d8 + 3',
        'Prayer (Mend) 3d8 + 3',
        'Roll Vitality',
      ],
      'vitality',
    ],
  ])(
    'changes the dice that a use owes, from the menu of %s, not its row’s',
    async (name, damage, kind, [dice, title, item], type) => {
      const { user, posted } = await owing(damage, name)

      fireEvent.contextMenu(button(name))
      await user.click(
        screen.getByRole('menuitem', { name: `Modify ${kind}…` }),
      )
      const dialog = screen.getByRole('dialog', { name: `Modify ${kind}` })
      expect(dialog).toHaveTextContent(dice)
      await user.click(
        within(dialog).getByRole('button', { name: 'One die more' }),
      )
      await user.click(within(dialog).getByRole('button', { name: 'Roll' }))

      const menu = screen.getByRole('menu', { name: title })
      await user.click(within(menu).getByRole('menuitem', { name: item }))
      await waitFor(() => expect(posted).toHaveLength(2))
      expect(posted[1]).toMatchObject({
        use: 'req-1',
        types: [type],
        modifiers: { extra: 1 },
      })
    },
  )

  it.each([
    ['dice only the game can read', '(1 + 1)d10', false],
    ['a number alone', '7', true],
  ])(
    'offers only the highest of %s that a use owes, whatever dice its row has',
    async (_name, formula, plannable) => {
      const damage = owed(formula, [1, 10], ['Acid', 'Fire'], { plannable })
      damage.rolls[0].dice = []
      await owing(damage, BREATH)

      fireEvent.contextMenu(button(BREATH))
      expect(
        screen.getAllByRole('menuitem').map(({ textContent }) => textContent),
      ).toEqual(['Roll maximum damage'])
    },
  )

  // Its Cast is greyed by the slot it took itself, and its number goes on its own from then, once
  // what it owes is rolled: before that, it would be rolled twice.
  it('asks it from the number of a spell cast with the last slot, Cast turned off with none left', async () => {
    globalThis.localStorage.removeItem(ALONE_KEY)
    globalThis.localStorage.setItem(CAST_OFF_KEY, 'on')
    const burst = 'Burst damage, 1d10'
    const { user, posted, rerender } = await owing(BREATHED, burst, {
      sheet: bursting(1),
    })
    rerender(pane({ sheet: bursting(0) }))
    expect(button('Burst, DEX saving throw DC 13')).toHaveAttribute(
      'aria-disabled',
      'true',
    )

    await user.click(button(burst))
    await user.click(screen.getByRole('menuitem', { name: 'Roll Fire damage' }))
    await waitFor(() => expect(posted).toHaveLength(2))
    expect(posted[1]).toMatchObject({
      kind: 'damage',
      use: 'req-1',
      types: ['fire'],
    })
    await waitFor(() =>
      expect(button(`${burst}, goes to the table on its own`)).toBeVisible(),
    )
  })

  it('rolls nothing as the menu is closed, by Escape or a press outside, and it’s still owed', async () => {
    const { user, posted } = await owing(BREATHED, BREATH)

    await user.click(button(SAVE))
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).toBeNull()
    await user.click(button(BREATH))
    expect(screen.getByRole('menu')).toBeVisible()
    fireEvent.pointerDown(document.body)
    expect(screen.queryByRole('menu')).toBeNull()

    expect(posted).toHaveLength(1)
    expect(offered()).toBe(true)
  })

  it('rolls nothing once the tray has rolled it, the menu still open', async () => {
    const { posted } = await owing(BREATHED, BREATH)
    fireEvent.click(button(BREATH))

    fireEvent.click(
      within(tray()).getByRole('button', { name: 'Roll Acid damage' }),
    )
    await waitFor(() => expect(posted).toHaveLength(2))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Roll Fire damage' }))

    await act(() => jest.advanceTimersByTimeAsync(2000))
    // Neither at the table nor here alone.
    expect(posted).toHaveLength(2)
    expect(tray()).toHaveTextContent(/Acid/)
    expect(tray()).not.toHaveTextContent(/Fire/)
  })

  it('uses nothing again once the tray has rolled it, the dialog of its number’s menu still open', async () => {
    const { posted } = await owing(BREATHED, BREATH)
    fireEvent.contextMenu(button(BREATH))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Modify damage…' }))

    fireEvent.click(button('Roll Acid damage'))
    await waitFor(() => expect(posted).toHaveLength(2))
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Roll' }),
    )
    fireEvent.click(screen.getByRole('menuitem', { name: 'Roll Fire damage' }))

    await act(() => jest.advanceTimersByTimeAsync(2000))
    expect(posted).toHaveLength(2)
  })

  it('rolls nothing once the pane’s rolls are locked, whose buttons ask nothing', async () => {
    const { posted, rerender } = await owing(BREATHED, BREATH)
    fireEvent.click(button(BREATH))

    rerender(pane({ locked: true }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Roll Fire damage' }))
    fireEvent.click(button(SAVE))

    await act(() => jest.advanceTimersByTimeAsync(2000))
    expect(posted).toHaveLength(1)
    expect(screen.queryByRole('menu')).toBeNull()
    expect(button(SAVE)).not.toHaveAttribute('aria-haspopup')
  })

  it('says that a save or a Use opens a menu, only while it asks', async () => {
    const { user, posted, rerender } = await owing(WARDED, 'Use Ward')
    expect(button('Use Ward')).toHaveAttribute('aria-haspopup', 'menu')
    expect(button(SAVE)).not.toHaveAttribute('aria-haspopup')

    // Nor with none left of its uses, when a press does nothing.
    const uses = { ...ward.uses!, value: 0 }
    const actions = [{ ...thorin.actions[0], actions: [{ ...ward, uses }] }]
    rerender(pane({ sheet: { ...thorin, actions } }))
    expect(button('Use Ward')).toHaveAttribute('aria-disabled', 'true')
    expect(button('Use Ward')).not.toHaveAttribute('aria-haspopup')
    rerender(pane())

    await user.click(button('Use Ward'))
    await user.click(screen.getByRole('menuitem', { name: 'Roll Cold damage' }))
    await waitFor(() => expect(posted).toHaveLength(2))
    expect(button('Use Ward')).not.toHaveAttribute('aria-haspopup')

    act(() => jest.advanceTimersByTime(500))
    await user.click(button(SAVE))
    await waitFor(
      () => expect(button(SAVE)).toHaveAttribute('aria-haspopup', 'menu'),
      { timeout: 3000 },
    )
  })

  it.each(['list', 'table'])(
    'says so of a number only the game can read too, in a %s, its row’s or another activity’s',
    async layout => {
      globalThis.localStorage.setItem(LAYOUT_KEY, layout)
      // Room for the table, as a browser would lay it out.
      jest
        .spyOn(HTMLElement.prototype, 'offsetWidth', 'get')
        .mockReturnValue(800)
      const { user, posted } = await owing(BLOWN, MINE)
      expect(button(MINE)).toHaveAttribute('aria-haspopup', 'menu')

      await user.click(
        screen.getByRole('button', { expanded: false, name: /^Mine/ }),
      )
      expect(button(SHARDS)).not.toHaveAttribute('aria-haspopup')
      await user.click(button(SHARDS))
      await waitFor(() => expect(posted).toHaveLength(2))
      await waitFor(
        () => expect(button(SHARDS)).toHaveAttribute('aria-haspopup', 'menu'),
        { timeout: 3000 },
      )
    },
  )

  it('asks it from a favorite’s number, as from its row’s', async () => {
    const sheet: CharacterSheet = {
      ...thorin,
      favorites: [
        {
          type: 'item',
          id: 'staff',
          itemType: 'weapon',
          name: 'Quarterstaff',
          img: null,
        },
      ],
    }
    const { user, posted } = await owing(STRUCK, ATTACK, {
      tab: 'Inventory',
      sheet,
    })
    const favorites = screen.getByRole('region', { name: 'Favorites' })

    await user.click(within(favorites).getByRole('button', { name: STAFF }))
    await user.click(
      screen.getByRole('menuitem', { name: 'Roll Force damage' }),
    )

    await waitFor(() => expect(posted).toHaveLength(2))
    expect(posted[1]).toMatchObject({ use: 'req-1', types: ['force'] })
  })

  it('asks it while the game takes no rolls too, then rolls it here alone, and it’s still owed', async () => {
    const { user, posted, rerender } = await owing(STRUCK, ATTACK)
    rerender(pane({ rollsToTable: [] }))

    await user.click(button(STAFF))
    await user.click(
      screen.getByRole('menuitem', { name: 'Roll Force damage' }),
    )

    await waitFor(() => expect(tray()).toHaveTextContent(/Force/))
    expect(posted).toHaveLength(1)
    await user.click(button(STAFF))
    expect(
      screen.getByRole('menuitem', { name: 'Roll Bludgeoning damage' }),
    ).toBeVisible()
  })

  it('offers its highest and its dice changed while the game takes none too, but no critical hit, which the game says', async () => {
    const { user, posted, rerender } = await owing(STRUCK, ATTACK)
    // Neither while the game takes it but can't take it changed.
    rerender(pane({ rollFeatures: [] }))
    fireEvent.contextMenu(button(STAFF))
    expect(screen.queryByRole('menu')).toBeNull()

    rerender(pane({ rollsToTable: [] }))
    fireEvent.contextMenu(button(STAFF))
    expect(
      screen.getAllByRole('menuitem').map(({ textContent }) => textContent),
    ).toEqual(['Roll maximum damage', 'Modify damage…'])
    await user.click(
      screen.getByRole('menuitem', { name: 'Roll maximum damage' }),
    )
    await user.click(
      screen.getByRole('menuitem', { name: 'Roll maximum Force damage' }),
    )

    await waitFor(() => expect(tray()).toHaveTextContent(/Force · Maximum/))
    expect(posted).toHaveLength(1)
  })
})
