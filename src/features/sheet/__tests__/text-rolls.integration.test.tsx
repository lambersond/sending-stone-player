import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CharacterPane } from '../components/character-pane/character-pane'
import { SEND_KEY } from '@/features/rolling/constants'
import { TOASTS_KEY } from '@/features/rolling/utils/roll-toasts'
import { chromaticOrb, longsword, usedBy } from '@/mocks/alone'
import {
  activityOf,
  bookOf,
  dealing,
  heroism,
  spellOf,
} from '@/mocks/later-rolls'
import { atTheFoot } from '@/mocks/page-foot'
import { DONE_HEAD } from '@/mocks/results'
import {
  characterSheet,
  mockCreature,
  sheetAction,
  sheetSpell,
  TEXTS,
} from '@/mocks/sending-stone'
import { spellAction } from '@/utils/sheet-actions'
import { toTableSheet } from '@/utils/table-view'
import type { RollKind } from '@/types/roll'
import type {
  CharacterSheet,
  DamagePreview,
  SheetAction,
  SheetConcentrationEffect,
} from '@/types/sending-stone'
import type { ComponentProps } from 'react'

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
  [TEXTS.shield]:
    '<p>It takes <span class="ss-damage roll" data-n="0" data-formulas="2d10" data-types="radiant">2d10 radiant damage</span>.</p>',
  [TEXTS.fighter]:
    '<p>You can deal an extra <span class="ss-damage roll" data-n="0" data-formulas="1d6">1d6 damage</span>.</p>',
  [TEXTS.rope]:
    '<p>It takes <span class="ss-damage roll" data-n="0" data-formulas="4d8 + 4" data-types="bludgeoning">4d8 + 4 bludgeoning damage</span>, and <span class="ss-damage roll" data-n="1" data-formulas="2d8 + 4" data-types="bludgeoning">2d8 + 4 bludgeoning damage</span> as each of its turns begins.</p>',
  [TEXTS.actionSurge]:
    '<p>It gains <span class="ss-damage roll" data-n="0" data-formulas="4" data-types="temphp" data-healing="true">4 temporary hit points</span>.</p>',
  [TEXTS.backpack]:
    '<p>It takes <span class="ss-damage roll" data-n="0" data-formulas="3d8">3d8 damage</span> of the chosen type.</p>',
  [TEXTS.poisoned]:
    '<p>It takes an extra 1d8 <span class="ss-damage roll" data-n="0" data-formulas="1d8" data-types="cold">cold</span> or <span class="ss-damage roll" data-n="1" data-formulas="1d8" data-types="fire">fire</span> damage: <span class="ss-damage roll" data-n="2" data-formulas="1d8" data-types="cold|fire">1d8 cold or fire damage</span>.</p>',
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

/** One roll, as the game plans it, of a kind its player chooses among these. */
const planOf = (
  formula: string,
  kinds: string[],
  count: number,
  faces: number,
): DamagePreview => ({
  critical: false,
  plannable: true,
  rolls: [
    {
      formula,
      type: null,
      types: kinds.map(label => ({ key: label.toLowerCase(), label })),
      dice: [{ faces, number: count }],
    },
  ],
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

/** The 2024 Sneak Attack at 5th level: 3d6 of a kind its player chooses; its text says 1d6. */
const sneakAttack = sheetAction({
  id: 'sneak',
  name: 'Sneak Attack',
  activity: usedBy('sneakDamage', 'damage'),
  damage: [{ formula: '3d6', type: 'Piercing or Slashing', healing: false }],
  tableDamage: {
    normal: planOf('3d6', ['Piercing', 'Slashing'], 3, 6),
    critical: null,
    choices: [],
    spends: [],
  },
  text: TEXTS.fighter,
})

/** A dragonborn's breath, a cone or a line, of a kind chosen too, its text saying 1d6. */
const breath: SheetAction = {
  ...sneakAttack,
  id: 'breath',
  name: 'Breath Weapon',
  activities: ['Cone', 'Line'].map(name => ({
    ...sneakAttack,
    id: `in${name}`,
    name,
    activity: usedBy(`in${name}`, 'save'),
  })),
}

/** The 2024 Primal Strike: 1d8, cold or fire as its player chooses, whose text says each. */
const primalStrike = sheetAction({
  id: 'primal',
  name: 'Primal Strike',
  activity: usedBy('primalDamage', 'damage'),
  damage: [{ formula: '1d8', type: 'Cold', healing: false }],
  tableDamage: {
    normal: planOf('1d8', ['Cold', 'Fire'], 1, 8),
    critical: null,
    choices: [],
    spends: [],
  },
  text: TEXTS.poisoned,
})

/** A Water Elemental's Whelm: 4d8 + 4 as it's used, and 2d8 + 4 each turn after, in its text. */
const whelm = sheetAction({
  id: 'whelm',
  name: 'Whelm',
  activity: usedBy('whelmSave', 'save'),
  save: { ability: 'STR', dc: 15 },
  damage: [{ formula: '4d8 + 4', type: 'Bludgeoning', healing: false }],
  tableDamage: {
    normal: plan('4d8 + 4', 'Bludgeoning', 4, 8),
    critical: null,
    choices: [],
    spends: [],
  },
  text: TEXTS.rope,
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

/** Someone with this alone. */
const acting = (action: SheetAction): CharacterSheet =>
  characterSheet({
    actions: [{ id: 'action', label: 'Actions', actions: [action] }],
  })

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

/** Moonbeam, his own or the copy a staff of his casts for two of its charges. */
const moonbeam = (id: string, castFrom?: { id: string; name: string }) =>
  spellOf(
    id,
    'Moonbeam',
    [
      activityOf(
        'beam',
        'Cast',
        'save',
        dealing('2d10', 'Radiant', { 3: '3d10' }),
      ),
    ],
    { level: 2, concentration: true, castFrom, text: TEXTS.shield },
  )

/** Thorin with Sacred Flame, and with Moonbeam, his own or his staff's, held at the 3rd. */
const holding = (staffs: boolean): CharacterSheet => {
  const own = moonbeam('moonbeam')
  const staff = staffOfFire()
  const copy = moonbeam('moonCopy', { id: 'staff', name: staff.name })
  const [attack] = staff.activities ?? []
  const casting: SheetAction = {
    ...staff,
    activities: [
      attack,
      {
        ...attack,
        id: 'castMoonbeam',
        name: 'Moonbeam',
        type: 'cast',
        toHit: null,
        attackId: null,
        activity: usedBy('castMoonbeam', 'save'),
        damage: copy.damage ?? [],
        tableDamage: null,
        cast: { level: 2, concentration: true, charges: 2, short: false },
        spellId: copy.id,
      },
    ],
  }
  return characterSheet({
    actions: [
      {
        id: 'action',
        label: 'Actions',
        actions: [sacredFlame, spellAction(own)!, casting],
      },
    ],
    spells: bookOf([own, copy], [2, 3]),
    concentration: {
      effects: [
        {
          id: 'effect',
          name: own.name,
          item: staffs ? copy.id : own.id,
          level: 3,
        },
      ],
    },
  })
}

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

const pane = (
  sheet: CharacterSheet,
  props?: Partial<ComponentProps<typeof CharacterPane>>,
) => (
  <CharacterPane
    characterId='char-1'
    name='Thorin Oakenshield'
    sheet={toTableSheet(sheet, GAME)}
    rollsToTable={KINDS}
    rollFeatures={['modifiers', 'aloneChoices']}
    {...props}
  />
)

/** Dice thrown, whatever they came up. */
const thrown = (faces: number, count: number) => ({
  faces,
  results: Array.from({ length: count }, () => expect.any(Number)),
})

/** Opens the Actions tab at Thorin's sheet, then what each of these buttons does in turn. */
const opening = (...names: (string | RegExp)[]) =>
  openingAt(pane(thorin()), ...names)
/** Opens the Actions tab at this pane, then what each of these buttons does in turn. */
const openingAt = async (
  shown: ReturnType<typeof pane>,
  ...names: (string | RegExp)[]
) => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
  const { rerender } = render(shown)
  await user.click(screen.getByRole('tab', { name: /^Actions/ }))
  const press = async (each: (string | RegExp)[]) => {
    for (const name of each) {
      await user.click(screen.getByRole('button', { name }))
    }
  }
  await press(names)
  return {
    user,
    press,
    /** Presses these dice, then chooses this of the menu they open. */
    choose: async (link: string, title: string, choice: string) => {
      await user.click(await screen.findByRole('button', { name: link }))
      const menu = screen.getByRole('menu', { name: title })
      await user.click(within(menu).getByRole('menuitem', { name: choice }))
    },
    /** The pane as it comes to be while it's open. */
    become: (...given: Parameters<typeof pane>) => rerender(pane(...given)),
  }
}

/** What opens the dialog that tells of the staff's Fireball. */
const FIREBALL = [/^Staff of Fire Action/, 'About Staff of Fire (Fireball)']

/** What each line under a row says of what was used there (item 190), its spaces plain. */
const said = () =>
  [...document.querySelectorAll('[data-row-roll] p')].map(line =>
    line.textContent?.replaceAll('\u00A0', ' '),
  )
/** The rolls that rows keep while a spell lasts (item 192). */
const kept = () => screen.queryAllByRole('button', { name: /damage again/ })

// The game is asked after a request twice a second.
const SOON = { timeout: 5000 }

describe('components/character-sheet/sheet-text, dice that are the row’s own', () => {
  const Observer = globalThis.ResizeObserver
  beforeEach(() => {
    jest.useFakeTimers()
    globalThis.localStorage.setItem(TOASTS_KEY, 'off')
  })
  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
    globalThis.ResizeObserver = Observer
    globalThis.localStorage.clear()
  })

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

  // A feature's text goes on saying its 1st-level dice too (ROADMAP item 195).
  it('uses a feature from its text’s 1d6, or rolls the 3d6 it has grown to, asking its kind', async () => {
    const posted = taking()
    const { user, choose } = await openingAt(
      pane(acting(sneakAttack)),
      /^Sneak Attack Action/,
    )
    const link = '1d6 damage, use Sneak Attack or roll 3d6 damage'

    await choose(link, 'Sneak Attack · 3d6', 'Use Sneak Attack')
    await waitFor(() => expect(posted).toHaveLength(1))
    expect(posted[0]).toMatchObject({ kind: 'use', item: 'sneak' })

    await choose(link, 'Sneak Attack · 3d6', 'Roll 3d6 alone')
    expect(posted).toHaveLength(1)
    await user.click(
      within(screen.getByRole('menu', { name: 'Sneak Attack 3d6' })).getByRole(
        'menuitem',
        { name: 'Roll Slashing damage' },
      ),
    )
    await waitFor(() => expect(posted).toHaveLength(2))
    expect(posted[1]).toMatchObject({
      kind: 'itemDamage',
      item: 'sneak',
      activity: 'sneakDamage',
      types: ['slashing'],
      dice: [thrown(6, 3)],
    })
  })

  it('asks the kind beside its dice in the dialog that tells of them, which closes once it’s rolled', async () => {
    const posted = taking()
    const { user, choose } = await openingAt(
      pane(acting(breath)),
      /^Breath Weapon Action/,
      'About Breath Weapon (Line)',
    )

    await choose(
      '1d6 damage, use Breath Weapon (Line) or roll 3d6 damage',
      'Breath Weapon (Line) · 3d6',
      'Roll 3d6 alone',
    )
    // The page behind the dialog is inert.
    const menu = within(screen.getByRole('dialog')).getByRole('menu', {
      name: 'Breath Weapon (Line) 3d6',
    })
    await user.click(
      within(menu).getByRole('menuitem', { name: 'Roll Slashing damage' }),
    )
    expect(screen.queryByRole('dialog')).toBeNull()
    await waitFor(() => expect(posted).toHaveLength(1))
    expect(posted[0]).toMatchObject({
      kind: 'itemDamage',
      activity: 'inLine',
      types: ['slashing'],
    })
  })

  it('rolls what a feature deals later as its text says it, beside what its number rolls', async () => {
    const posted = taking()
    const { user } = await openingAt(pane(acting(whelm)), /^Whelm Action/)

    expect(
      await screen.findByRole('button', {
        name: '4d8 + 4 bludgeoning damage, use Whelm or roll damage',
      }),
    ).toBeVisible()
    await user.click(
      screen.getByRole('button', {
        name: '2d8 + 4 bludgeoning damage, roll damage',
      }),
    )
    await waitFor(() => expect(posted).toHaveLength(1))
    expect(posted[0]).toMatchObject({
      kind: 'textDamage',
      text: TEXTS.rope,
      link: 1,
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

  /** What the game says of a use it has made, and of dice it's been sent. */
  const USED = { ...DONE_HEAD, visible: true, rolls: [], use: { type: 'heal' } }
  const TOTAL = { ...DONE_HEAD, visible: true, total: 7 }
  /** Sacred Flame's number, which casts it: what's used before the text is read. */
  const FLAME = 'Sacred Flame damage, 2d8'

  it.each([
    [
      'its opened row',
      [/^False Life Action/],
      '1d4 + 4 temporary hit points, cast False Life or roll healing',
      'False Life · 1d4 + 4',
      'Cast False Life',
    ],
    [
      'the dialog that tells of it',
      FIREBALL,
      '8d6 fire damage, cast Staff of Fire (Fireball) or roll damage',
      'Staff of Fire (Fireball) · 8d6',
      'Cast Staff of Fire (Fireball)',
    ],
  ])(
    'has the line of what it casts brought into view under its own row, never the row used before, from %s',
    async (_name, names, link, title, choice) => {
      atTheFoot()
      const posted = taking()
      const { press, choose } = await opening(FLAME)
      const page = document.querySelector('[data-scroller]') as HTMLElement
      expect(page.scrollTop).toBe(36)

      // Scrolled back since, and no second tap, nor one in the dialog as that opens.
      page.scrollTop = 0
      act(() => jest.advanceTimersByTime(500))
      await press(names)
      act(() => jest.advanceTimersByTime(500))
      const flame = screen.getByRole('button', { name: /^Sacred Flame Action/ })
      jest.spyOn(flame, 'focus')
      await choose(link, title, choice)
      await waitFor(() => expect(posted).toHaveLength(2))
      expect(said()).toHaveLength(1)
      expect(page.scrollTop).toBe(36)
      expect(flame.focus).not.toHaveBeenCalled()
    },
  )

  it('rolls what a use still owes, as its line then says', async () => {
    const posted = taking({
      'req-1': {
        ...USED,
        damage: {
          ...plan('1d4 + 4', 'Temporary Hit Points', 1, 4),
          healing: true,
        },
      },
      'req-2': TOTAL,
    })
    const { user } = await openingAt(
      pane(thorin(), {
        rollFeatures: ['modifiers', 'aloneChoices', 'manualDice'],
        manualDice: { on: true, onChange: jest.fn() },
      }),
      'False Life healing, 1d4 + 4',
      /^False Life Action/,
    )
    const link = '1d4 + 4 temporary hit points, roll healing'
    await user.click(await screen.findByRole('button', { name: link }, SOON))
    const entry = screen.getByRole('dialog', { name: 'False Life healing' })
    await user.type(within(entry).getByRole('textbox'), '3')
    await user.click(within(entry).getByRole('button', { name: 'Done' }))

    await waitFor(
      () => expect(said()).toEqual(['7 Temporary Hit Points · At the table']),
      SOON,
    )
    expect(posted[1]).toMatchObject({ kind: 'damage', use: 'req-1' })
  })

  /** Opens a row, attacks with it or uses it, and waits until the kind of what it owes is asked. */
  const owing = async (
    action: SheetAction,
    used: string,
    damage = action.tableDamage?.normal,
  ) => {
    const posted = taking({ 'req-1': { ...USED, damage } })
    const shown = await openingAt(
      pane(acting(action)),
      new RegExp(String.raw`^${action.name} (\d )?Action`),
      used,
    )
    await waitFor(
      () =>
        expect(screen.getByRole('status')).toHaveTextContent(
          /Choose its kind of damage/,
        ),
      SOON,
    )
    return { ...shown, posted }
  }

  it.each([
    [
      'an attack, from its opened row',
      chromaticOrb({ text: TEXTS.backpack }),
      'Chromatic Orb attack, +5',
      [],
      '3d8 damage, roll damage',
      'Chromatic Orb 3d8',
      'Cold',
    ],
    [
      'a use, from the dialog that tells of it, which closes once it’s rolled',
      breath,
      'Breath Weapon (Line) damage, 3d6',
      ['About Breath Weapon (Line)'],
      '1d6 damage, roll 3d6 damage',
      'Breath Weapon (Line) 3d6',
      'Slashing',
    ],
  ])(
    'asks which kind first of what’s still owed by %s, where its player chooses it',
    async (_name, action, used, names, link, title, kind) => {
      const { user, press, posted } = await owing(action, used)
      await press(names)

      // Beside its dice, in the dialog where they're in one, the page behind it being inert.
      const dice = await screen.findByRole('button', { name: link })
      expect(dice).toHaveAttribute('aria-haspopup', 'menu')
      await user.click(dice)
      const menu = screen.getByRole('menu', { name: title })
      expect(menu.closest('dialog')).toBe(dice.closest('dialog'))
      // Escape closes only the menu: the key is cancelled, which the browser would otherwise take
      // to close the dialog too.
      expect(fireEvent.keyDown(menu, { key: 'Escape' })).toBe(false)
      expect(screen.queryByRole('menu')).toBeNull()
      expect(dice).toBeVisible()

      await user.click(dice)
      expect(posted).toHaveLength(1)
      await user.click(
        screen.getByRole('menuitem', { name: `Roll ${kind} damage` }),
      )
      expect(screen.queryByRole('dialog')).toBeNull()
      await waitFor(() => expect(posted).toHaveLength(2))
      expect(posted[1]).toMatchObject({
        use: 'req-1',
        types: [kind.toLowerCase()],
      })
    },
  )

  it('rolls what’s still owed at once, as the kind its text names, where its player chooses it', async () => {
    const { user, posted } = await owing(
      primalStrike,
      'Primal Strike damage, 1d8',
    )

    await user.click(screen.getByRole('button', { name: 'fire, roll damage' }))

    expect(screen.queryByRole('menu')).toBeNull()
    await waitFor(() => expect(posted).toHaveLength(2))
    expect(posted[1]).toMatchObject({
      kind: 'damage',
      use: 'req-1',
      types: ['fire'],
    })
  })

  it('asks the kind of what’s still owed where the one its text names isn’t offered', async () => {
    const { user } = await owing(
      primalStrike,
      'Primal Strike damage, 1d8',
      planOf('1d8', ['Acid', 'Thunder'], 1, 8),
    )

    await user.click(screen.getByRole('button', { name: 'fire, roll damage' }))

    expect(
      screen.getByRole('menuitem', { name: 'Roll Acid damage' }),
    ).toBeVisible()
  })

  it('rolls the text’s own dice while the game takes no rolls, whatever’s still owed', async () => {
    const orb = chromaticOrb({ text: TEXTS.backpack })
    const { user, posted, become } = await owing(
      orb,
      'Chromatic Orb attack, +5',
    )
    become(acting(orb), { rollsToTable: [] })

    await user.click(
      screen.getByRole('button', { name: '3d8 damage, roll damage' }),
    )

    expect(screen.queryByRole('menu')).toBeNull()
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(
        /Chromatic Orb damage3d8 \(\d, \d, \d\)Only you/,
      ),
    )
    expect(posted).toHaveLength(1)
  })

  // The number would be the first of its kinds there, whichever its text says.
  it.each([
    ['Foundry closed', [], 'on'],
    ['Send to the table off', KINDS, 'off'],
    [
      'damage on its own not taken',
      KINDS.filter(kind => kind !== 'itemDamage'),
      'on',
    ],
  ])(
    'rolls the text’s own dice as the kind it names, or asks which of those it names, with %s',
    async (_name, rollsToTable, send) => {
      globalThis.localStorage.setItem(SEND_KEY, send)
      taking()
      const { user, choose } = await openingAt(
        pane(acting(primalStrike), { rollsToTable }),
        /^Primal Strike Action/,
      )
      const rolls = () => screen.getByRole('region', { name: /rolls$/ })

      await user.click(
        await screen.findByRole('button', { name: 'fire, roll damage' }),
      )
      await waitFor(() => expect(rolls()).toHaveTextContent(/\) fire/))

      await choose(
        '1d8 cold or fire damage, roll damage',
        'Primal Strike damage 1d8',
        'Roll cold damage',
      )
      await waitFor(() => expect(rolls()).toHaveTextContent(/\) cold/))
    },
  )

  it.each<
    [string, CharacterSheet, number, (string | RegExp)[], string, string[]]
  >([
    [
      'held, from its opened row',
      holding(false),
      1,
      [/^Moonbeam 1 Action/],
      '2d10 radiant damage, roll damage at the 3rd level',
      [],
    ],
    [
      'held, from the dialog that tells of an item’s',
      holding(true),
      1,
      [/^Staff of Fire Action/, 'About Staff of Fire (Moonbeam)'],
      '2d10 radiant damage, roll damage',
      [],
    ],
    [
      'not held, from its opened row',
      thorin(),
      0,
      [/^False Life Action/],
      '1d4 + 4 temporary hit points, cast False Life or roll healing',
      ['False Life · 1d4 + 4', 'Roll 1d4 + 4 alone'],
    ],
    [
      'not held, from that dialog',
      thorin(),
      0,
      FIREBALL,
      '8d6 fire damage, cast Staff of Fire (Fireball) or roll damage',
      ['Staff of Fire (Fireball) · 8d6', 'Roll 8d6 alone'],
    ],
  ])(
    'gives no line, takes none away and leaves the rolls rows keep, as they’re rolled alone for a spell %s',
    async (_name, sheet, keeps, names, link, [title, choice]) => {
      const posted = taking({ 'req-1': USED, 'req-2': TOTAL })
      const { user, press, choose } = await openingAt(pane(sheet), FLAME)
      const line = ['Cast at the table']
      await waitFor(() => expect(said()).toEqual(line), SOON)
      const rolls = kept()
      expect(rolls).toHaveLength(keeps)

      await press(names)
      await (choice
        ? choose(link, title, choice)
        : user.click(await screen.findByRole('button', { name: link })))
      await waitFor(() => expect(posted).toHaveLength(2))
      const banner = screen.getByRole('region', { name: /rolls$/ })
      await waitFor(
        () => expect(banner).toHaveTextContent('At the table'),
        SOON,
      )
      expect(said()).toEqual(line)
      expect(kept()).toEqual(rolls)
    },
  )

  // Module 0.63.0 makes one with no dice, and is the first to say which parts spend a slot.
  it.each<[string, Partial<SheetConcentrationEffect>, object]>([
    [
      'on its own where the game makes it',
      { level: 1, spendsSlot: [] },
      { kind: 'itemDamage', item: 'heroism', slot: 'spell1' },
    ],
    [
      'as the text’s to an older module, which refuses it on its own',
      {},
      { kind: 'textDamage', text: TEXTS.actionSurge, link: 0 },
    ],
  ])('sends a held spell’s number alone %s', async (_name, held, sent) => {
    const posted = taking()
    const spell = { ...heroism, text: TEXTS.actionSurge }
    const sheet = characterSheet({
      actions: [
        { id: 'action', label: 'Actions', actions: [spellAction(spell)!] },
      ],
      spells: bookOf([spell]),
      concentration: {
        effects: [{ id: 'effect', name: 'Heroism', item: 'heroism', ...held }],
      },
    })
    const { user } = await openingAt(pane(sheet), /^Heroism 1 Action/)

    await user.click(
      await screen.findByRole('button', {
        name: '4 temporary hit points, roll healing',
      }),
    )

    await waitFor(() => expect(posted).toHaveLength(1))
    expect(posted[0]).toMatchObject({ ...sent, dice: [] })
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
