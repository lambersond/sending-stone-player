import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CharacterPane } from '../components/character-pane/character-pane'
import { TOASTS_KEY } from '@/features/rolling/utils/roll-toasts'
import { longsword, usedBy } from '@/mocks/alone'
import {
  characterSheet,
  mockCreature,
  sheetAction,
  sheetSpell,
  TEXTS,
} from '@/mocks/sending-stone'
import { toTableSheet } from '@/utils/table-view'
import type { RollKind } from '@/types/roll'
import type {
  CharacterSheet,
  DamagePreview,
  SheetAction,
} from '@/types/sending-stone'

/*
 * Dice in a description that are its row's own (ROADMAP item 191), pressed through Thorin's whole
 * pane: what goes to the game as the menu they open is answered, from an opened row's text and from
 * the dialog that tells of one of an item's activities.
 */

// Without WebGL the renderer is never ready, so rolls resolve at once, without dice.
jest.mock(
  '@lambersond/3d-dice-react',
  () => jest.requireActual('@/mocks/dice-renderer').NO_DICE_RENDERER,
)

const GAME = 'https://my-game.forge-vtt.com'

/** What the game takes from the player: uses, a description's damage, and damage on its own. */
const KINDS: RollKind[] = [
  'attack',
  'damage',
  'use',
  'textDamage',
  'itemDamage',
]

/** Each spell's description, by its hash. */
const HTML: Record<string, string> = {
  [TEXTS.secondWind]:
    '<p>You gain <span class="ss-damage roll" data-n="0" data-formulas="1d4 + 4" data-types="temphp" data-healing="true">1d4 + 4 temporary hit points</span>.</p>',
  [TEXTS.bless]:
    '<p>It takes <span class="ss-damage roll" data-n="0" data-formulas="1d8" data-types="radiant">1d8 radiant damage</span>.</p>',
  [TEXTS.ring]:
    '<p>Each creature takes <span class="ss-damage roll" data-n="0" data-formulas="8d6" data-types="fire">8d6 fire damage</span>.</p>',
  [TEXTS.warhammer]:
    '<p>It deals <span class="ss-damage roll" data-n="0" data-formulas="1d8 + 4" data-types="slashing">1d8 + 4 slashing damage</span>.</p>',
}

/** One roll, as the game plans it. */
const plan = (
  formula: string,
  type: string,
  count: number,
  faces: number,
): DamagePreview => ({
  critical: false,
  plannable: true,
  rolls: [{ formula, type, dice: [{ faces, number: count }] }],
})

const falseLife = sheetAction({
  id: 'falseLife',
  name: 'False Life',
  type: 'spell',
  level: 1,
  activity: usedBy('falseHeal', 'heal'),
  damage: [{ formula: '1d4 + 4', type: 'Temporary Hit Points', healing: true }],
  tableDamage: {
    normal: plan('1d4 + 4', 'Temporary Hit Points', 1, 4),
    critical: null,
    choices: [],
    spends: ['slot'],
  },
  text: TEXTS.secondWind,
})

/** Sacred Flame at 5th level: 2d8, where its text says 1d8. */
const sacredFlame = sheetAction({
  id: 'flame',
  name: 'Sacred Flame',
  type: 'spell',
  level: 0,
  activity: usedBy('flameSave', 'save'),
  save: { ability: 'DEX', dc: 13 },
  damage: [{ formula: '2d8', type: 'Radiant', healing: false }],
  tableDamage: {
    normal: plan('2d8', 'Radiant', 2, 8),
    critical: null,
    choices: [],
    spends: [],
  },
  text: TEXTS.bless,
})

/**
 * A Staff of Fire, a weapon first, which casts Fireball for 3 of its charges, or hasn't enough; and
 * Sacred Flame for none.
 */
const staffOfFire = (short = false): SheetAction => {
  const staff = longsword({
    id: 'staff',
    name: 'Staff of Fire',
    attackId: 'staffAttack',
    text: TEXTS.warhammer,
  })
  const casting = { ...staff, type: 'cast', toHit: null, attackId: null }
  return {
    ...staff,
    activities: [
      {
        ...staff,
        id: 'staffAttack',
        name: 'Attack',
        type: 'attack',
        attackId: 'staffAttack',
      },
      {
        ...casting,
        id: 'castFireball',
        name: 'Fireball',
        activity: usedBy('castFireball', 'save'),
        damage: [{ formula: '8d6', type: 'Fire', healing: false }],
        tableDamage: null,
        cast: { level: 3, concentration: false, charges: 3, short },
        spellId: 'fireball',
      },
      {
        ...casting,
        id: 'castFlame',
        name: 'Sacred Flame',
        activity: usedBy('castFlame', 'save'),
        damage: sacredFlame.damage,
        tableDamage: null,
        cast: { level: 0, concentration: false, charges: null, short: false },
        spellId: 'flameCopy',
      },
    ],
  }
}

/** Thorin with these, a 1st-level slot or two, and what the staff casts among his spells. */
const thorin = (staff = staffOfFire()): CharacterSheet =>
  characterSheet({
    actions: [
      {
        id: 'action',
        label: 'Actions',
        actions: [falseLife, sacredFlame, staff],
      },
    ],
    spells: [
      {
        id: 'spell0',
        label: 'Cantrips',
        slots: null,
        spells: [sheetSpell({ id: 'flame', name: 'Sacred Flame', level: 0 })],
      },
      {
        id: 'spell1',
        label: '1st Level',
        slots: { value: 2, max: 2, level: 1 },
        spells: [sheetSpell({ id: 'falseLife', name: 'False Life' })],
      },
      {
        id: 'item',
        label: 'Staff of Fire',
        slots: null,
        spells: [
          sheetSpell({
            id: 'fireball',
            name: 'Fireball',
            level: 3,
            castFrom: { id: 'staff', name: 'Staff of Fire' },
            text: TEXTS.ring,
          }),
          sheetSpell({
            id: 'flameCopy',
            name: 'Sacred Flame',
            level: 0,
            activity: sacredFlame.activity,
            damage: sacredFlame.damage,
            tableDamage: sacredFlame.tableDamage,
            castFrom: { id: 'staff', name: 'Staff of Fire' },
            text: TEXTS.bless,
          }),
        ],
      },
    ],
  })

/**
 * The game, with each description, taking whatever's sent, and answering a request, by its id, with
 * what's `made` of it, where that's said here: everything posted, in order.
 */
const taking = (made: Record<string, object> = {}) => {
  const posted: Record<string, unknown>[] = []
  globalThis.fetch = jest.fn(async (url: string, init?: RequestInit) => {
    const hash = /\/texts\/(\w+)$/.exec(String(url))?.[1]
    if (hash) {
      return { ok: true, json: async () => ({ html: HTML[hash] }) } as Response
    }
    let id = String(url).split('/').at(-1) ?? ''
    if (init?.method === 'POST') {
      posted.push(JSON.parse(String(init.body)) as Record<string, unknown>)
      id = `req-${posted.length}`
    }
    return {
      ok: true,
      status: 202,
      json: async () => ({ id, status: 'pending', ...made[id] }),
    } as Response
  }) as typeof fetch
  return posted
}

const pane = (sheet: CharacterSheet) => (
  <CharacterPane
    characterId='char-1'
    name='Thorin Oakenshield'
    sheet={toTableSheet(sheet, GAME)}
    rollsToTable={KINDS}
    rollFeatures={['modifiers', 'aloneChoices']}
  />
)

/** Dice thrown, whatever they came up. */
const thrown = (faces: number, count: number) => ({
  faces,
  results: Array.from({ length: count }, () => expect.any(Number)),
})

/** Opens the Actions tab at Thorin's sheet, then what each of these buttons does in turn. */
const opening = async (...names: (string | RegExp)[]) => {
  const user = userEvent.setup()
  const { rerender } = render(pane(thorin()))
  await user.click(screen.getByRole('tab', { name: /^Actions/ }))
  for (const name of names) {
    await user.click(screen.getByRole('button', { name }))
  }
  return {
    user,
    /** Presses these dice, then chooses this of the menu they open. */
    choose: async (link: string, title: string, choice: string) => {
      await user.click(await screen.findByRole('button', { name: link }))
      const menu = screen.getByRole('menu', { name: title })
      await user.click(within(menu).getByRole('menuitem', { name: choice }))
    },
    /** The sheet as it comes to be while it's open. */
    become: (sheet: CharacterSheet) => rerender(pane(sheet)),
  }
}

/** What opens the dialog that tells of the staff's Fireball. */
const FIREBALL = [/^Staff of Fire Action/, 'About Staff of Fire (Fireball)']

describe('components/character-sheet/sheet-text, dice that are the row’s own', () => {
  beforeEach(() => globalThis.localStorage.setItem(TOASTS_KEY, 'off'))
  afterEach(() => globalThis.localStorage.clear())

  it('casts False Life from its text, or rolls its healing alone, spending nothing', async () => {
    const posted = taking()
    const { choose } = await opening(/^False Life Action/)
    const link = '1d4 + 4 temporary hit points, cast False Life or roll healing'

    await choose(link, 'False Life · 1d4 + 4', 'Cast False Life')
    await waitFor(() => expect(posted).toHaveLength(1))
    expect(posted[0]).toMatchObject({
      kind: 'use',
      item: 'falseLife',
      activity: 'falseHeal',
    })

    await choose(link, 'False Life · 1d4 + 4', 'Roll 1d4 + 4 alone')
    await waitFor(() => expect(posted).toHaveLength(2))
    expect(posted[1]).toMatchObject({
      kind: 'textDamage',
      text: TEXTS.secondWind,
      link: 0,
      dice: [thrown(4, 1)],
    })
  })

  it('rolls the 2d8 a cantrip has grown to, where its text says 1d8, with nothing cast', async () => {
    const posted = taking()
    const { choose } = await opening(/^Sacred Flame Action/)

    await choose(
      '1d8 radiant damage, cast Sacred Flame or roll 2d8 damage',
      'Sacred Flame · 2d8',
      'Roll 2d8 alone',
    )

    await waitFor(() => expect(posted).toHaveLength(1))
    expect(posted[0]).toEqual({
      kind: 'itemDamage',
      item: 'flame',
      activity: 'flameSave',
      mode: 0,
      explicit: false,
      extras: [],
      dice: [thrown(8, 2)],
    })
  })

  it.each([
    ['casts it from the staff', 'Cast Staff of Fire (Fireball)', 'use'],
    ['rolls its damage alone', 'Roll 8d6 alone', 'textDamage'],
  ])(
    '%s, from the dialog that tells of a staff’s Fireball, which closes',
    async (_name, choice, kind) => {
      const posted = taking()
      const { choose } = await opening(...FIREBALL)
      expect(screen.getByRole('dialog', { name: 'Fireball' })).toBeVisible()

      await choose(
        '8d6 fire damage, cast Staff of Fire (Fireball) or roll damage',
        'Staff of Fire (Fireball) · 8d6',
        choice,
      )

      expect(screen.queryByRole('dialog')).toBeNull()
      await waitFor(() => expect(posted).toHaveLength(1))
      expect(posted[0]).toMatchObject({ kind })
    },
  )

  it('rolls another way what a cantrip a staff casts has grown to, from that dialog, which closes', async () => {
    const posted = taking()
    const { user } = await opening(
      /^Staff of Fire Action/,
      'About Staff of Fire (Sacred Flame)',
    )

    fireEvent.contextMenu(
      await screen.findByRole('button', {
        name: '1d8 radiant damage, cast Staff of Fire (Sacred Flame) or roll 2d8 damage',
      }),
    )
    await user.click(
      within(
        screen.getByRole('menu', { name: 'Sacred Flame damage 2d8' }),
      ).getByRole('menuitem', { name: 'Roll maximum damage' }),
    )

    expect(screen.queryByRole('dialog')).toBeNull()
    await waitFor(() => expect(posted).toHaveLength(1))
    expect(posted[0]).toMatchObject({
      kind: 'itemDamage',
      item: 'flameCopy',
      modifiers: { maximize: true },
      dice: [thrown(8, 2)],
    })
  })

  it('rolls the damage an attack still owes, on that attack', async () => {
    const posted = taking({
      'req-1': {
        status: 'done',
        visible: true,
        total: 19,
        attack: { critical: false, fumble: false, outcome: 'hit' },
        damage: plan('1d8 + 4', 'Slashing', 1, 8),
      },
    })
    const { user } = await opening(
      /^Staff of Fire Action/,
      'Staff of Fire attack, +7',
    )
    await screen.findByRole(
      'button',
      { name: 'Roll damage' },
      { timeout: 3000 },
    )

    await user.click(
      screen.getByRole('button', {
        name: '1d8 + 4 slashing damage, roll damage',
      }),
    )

    await waitFor(() => expect(posted).toHaveLength(2))
    expect(posted[1]).toMatchObject({ kind: 'damage', use: 'req-1' })
  })

  it('says what casting it costs as the sheet has it now, in a dialog opened before', async () => {
    taking()
    const { user, become } = await opening(...FIREBALL)
    const link = await screen.findByRole('button', { name: /^8d6 fire damage/ })

    become(thorin(staffOfFire(true)))
    await user.click(link)

    expect(
      screen.getByRole('menuitem', { name: 'Cast Staff of Fire (Fireball)' }),
    ).toHaveAccessibleDescription('No charges left')
  })

  // Using some of its rows spends them, which the sheet doesn't count among what a row spends.
  it('never says that a creature with legendary actions spends nothing', async () => {
    taking()
    const { user, become } = await opening(/^Sacred Flame Action/)
    const link = await screen.findByRole('button', {
      name: /^1d8 radiant damage/,
    })
    const cast = { name: 'Cast Sacred Flame' }
    await user.click(link)
    expect(screen.getByRole('menuitem', cast)).toHaveAccessibleDescription(
      'Spends nothing',
    )
    await user.keyboard('{Escape}')

    become({
      ...thorin(),
      creature: mockCreature({ legendary: { value: 3, max: 3 } }),
    })
    await user.click(link)
    expect(screen.getByRole('menuitem', cast)).not.toHaveAccessibleDescription()
  })
})
