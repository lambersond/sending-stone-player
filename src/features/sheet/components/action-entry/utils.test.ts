import { joinParts } from '../../utils/join-parts'
import {
  activityDetail,
  againTarget,
  finishingOf,
  formOf,
  inFoundryNote,
  ledAction,
  otherActivities,
  owedKindMenu,
  rowNotes,
  slotNote,
  spellCopyOf,
  viewOf,
  waysOf,
} from './utils'
import {
  activityOf,
  bookOf,
  dealing,
  heroism,
  spellOf,
} from '@/mocks/later-rolls'
import {
  burningHandsAction,
  sheetAction,
  sheetSpell,
  summonUse,
  transformUse,
  utilityUse,
  wildCompanionAction,
} from '@/mocks/sending-stone'
import { spellAction } from '@/utils/sheet-actions'
import type { ActionRows, DamageActions, UseActions } from './types'
import type { DueDamage } from '@/features/rolling/types'
import type { DamageModifiers, SheetDamageRoll } from '@/types/roll'
import type {
  DamagePreview,
  SheetAction,
  SheetActivity,
  SheetConcentrationEffect,
  SheetSpellSection,
} from '@/types/sending-stone'

type PlannedRoll = DamagePreview['rolls'][number]

// A feature with more than one way to use it leads with the way that spends a use (ROADMAP item
// 127): Wild Companion's Use summons with Wild Shape, its spell-slot way beneath it.

const companion = wildCompanionAction()
const [slotWay, shapeWay] = companion.activities!

/** One of a row's activities, used from here as a save. */
const saveWay = (id: string, fields: Partial<SheetActivity> = {}) => ({
  ...slotWay,
  id,
  name: id,
  type: 'save',
  activity: {
    id,
    type: 'save' as const,
    targets: {
      self: false,
      area: false,
      count: 1,
      perLevel: null,
      affects: null,
    },
  },
  ...fields,
})

/** A row of these activities, its row-level fields the first's. */
const rowOf = (
  activities: SheetActivity[],
  fields: Partial<SheetAction> = {},
): SheetAction =>
  sheetAction({
    id: 'row',
    name: 'Row',
    activity: activities[0]?.activity ?? null,
    activities,
    ...fields,
  })

describe('waysOf', () => {
  it.each<[string, SheetAction, number]>([
    ["Wild Companion's two summons", companion, 2],
    ['one activity', rowOf([slotWay]), 0],
    ['a save and a summon', rowOf([saveWay('save'), shapeWay]), 0],
    ["a spell's two summons", rowOf([slotWay, shapeWay], { type: 'spell' }), 0],
    [
      'a Cast among them',
      rowOf([slotWay, { ...shapeWay, type: 'cast', spellId: 'copy' }]),
      0,
    ],
    [
      'a use of another among them',
      rowOf([slotWay, { ...shapeWay, forward: { charges: 1, short: false } }]),
      0,
    ],
    [
      'one used after a spell is cast',
      rowOf([slotWay, { ...shapeWay, consumesSlot: false }]),
      0,
    ],
    [
      'one used only in Foundry',
      rowOf([slotWay, { ...shapeWay, activity: null }]),
      0,
    ],
  ])('%s: %i ways', (_, action, count) => {
    expect(waysOf(action)).toHaveLength(count)
  })
})

describe('ledAction', () => {
  it('leads Wild Companion with the Wild Shape way, the spell-slot way first beneath it', () => {
    const led = ledAction(companion)
    expect(led.activity).toBe(shapeWay.activity)
    expect(led.activity?.spends).toEqual([
      { counter: { item: 'phbdrdWildShape0' }, amount: 1 },
    ])
    expect(led.activityName).toBe('Summon with Wild Shape')
    expect([led.id, led.name, led.uses]).toEqual([
      companion.id,
      'Wild Companion',
      null,
    ])
    expect(led.activities?.map(way => way.id)).toEqual([
      shapeWay.id,
      slotWay.id,
    ])
    expect(otherActivities(led, []).map(other => other.name)).toEqual([
      'Summon with Spell Slot',
    ])
  })

  it('keeps a row whose first way spends a use already, or none of whose ways does', () => {
    const first = rowOf([shapeWay, slotWay])
    expect(ledAction(first)).toBe(first)
    const neither = rowOf([
      slotWay,
      { ...slotWay, id: 'other', activity: summonUse('other') },
    ])
    expect(ledAction(neither)).toBe(neither)
    const spellRow = { ...companion, type: 'spell' }
    expect(ledAction(spellRow)).toBe(spellRow)
  })

  it("drops what only the first way had, and keeps the row's own uses and description", () => {
    const row = {
      ...companion,
      text: 'companion-text',
      uses: { value: 1, max: 1, recovery: 'Long Rest' },
      rollFormula: { formula: '1d4', name: null },
      consumesSlot: false,
      heldAt: 3,
    }
    const led = ledAction(row)
    expect(led.rollFormula).toBeUndefined()
    expect(led.consumesSlot).toBeUndefined()
    // From module 0.61.0 (Q2): a held spell's later part's level, as its first way's alone.
    expect(led.heldAt).toBeUndefined()
    expect([led.text, led.uses]).toEqual(['companion-text', row.uses])
  })
})

/** Her slots of the 1st and the 2nd, so many left of each. */
const book = (first: number, second: number): SheetSpellSection[] =>
  [
    ['spell1', '1st Level', 1, first],
    ['spell2', '2nd Level', 2, second],
  ].map(([id, label, level, value]) => ({
    id: id as string,
    label: label as string,
    slots: { value: value as number, max: 4, level: level as number },
    spells: [],
  }))

// Module 0.59.0 (item 131): what a feature's way says of the spell slot it spends, and whether any
// is left that it can spend.
describe('slotNote and viewOf for a feature’s spell slot', () => {
  it.each([
    ['one of its own level', { level: 1, amount: 1 }, '1st-level slot'],
    ['two of its own level', { level: 2, amount: 2 }, '2 2nd-level slots'],
    [
      'one of its own level or higher',
      { level: 1, amount: 1, levels: [1, 2, 3] },
      '1st-level slot or higher',
    ],
  ])('says %s', (_name, spellSlot, words) => {
    expect(slotNote({ ...slotWay.activity!, spellSlot })).toBe(words)
  })

  it('says nothing for a way that spends none', () => {
    expect(slotNote(shapeWay.activity)).toBeUndefined()
    expect(slotNote(null)).toBeUndefined()
  })

  it('is spent with none left at any level it may spend, and not with one left at a higher', () => {
    const view = viewOf(companion, { spellbook: book(0, 1) })
    expect(view.pools?.map(({ id }) => id)).toEqual(['spell1', 'spell2'])
    expect(view.spent).toBe(false)
    expect(viewOf(companion, { spellbook: book(0, 0) }).spent).toBe(true)
    expect(
      viewOf(ledAction(companion), { spellbook: book(0, 0) }),
    ).toMatchObject({
      pools: null,
      spent: false,
    })
  })

  // Where a spell would still be cast: some slots left, or uses of its own.
  it.each<[string, SheetAction, SheetSpellSection[]]>([
    [
      'two at a time, with one left of each level',
      {
        ...companion,
        activity: {
          ...slotWay.activity!,
          spellSlot: { level: 1, amount: 2, levels: [1, 2] },
        },
      },
      book(1, 1),
    ],
    [
      'none left, with uses of its own',
      { ...companion, uses: { value: 2, max: 2, recovery: 'Long Rest' } },
      book(0, 0),
    ],
  ])('is spent by the slots it spends: %s', (_name, action, spellbook) => {
    expect(viewOf(action, { spellbook }).spent).toBe(true)
  })
})

// Module 0.61.0 (item 144): a feature's way that gives a slot back says so, and is never out of
// slots, as it spends none.
describe('slotNote and viewOf for a slot given back', () => {
  const fontOfMagic = sheetAction({
    id: 'fontOfMagic',
    name: 'Font of Magic',
    activity: {
      ...utilityUse('fmRegain', [
        { counter: { item: 'sorcery' }, amount: null },
      ]),
      slotBack: { levels: [1, 2], costs: [2, 3] },
    },
  })

  it('says "Regains a spell slot"', () => {
    expect(slotNote(fontOfMagic.activity)).toBe('Regains a spell slot')
  })

  it.each([
    ['every slot used', book(0, 0)],
    ['every slot full', book(4, 4)],
  ])(
    'lists the slots it gives back, and is not spent, with %s',
    (_name, spellbook) => {
      const view = viewOf(fontOfMagic, { spellbook })
      expect(view.pools?.map(({ id }) => id)).toEqual(['spell1', 'spell2'])
      expect(view.spent).toBe(false)
    },
  )
})

/** What's concentrated on, as every row has it: one spell or other item. */
const holding = (
  item: string,
  fields: Partial<SheetConcentrationEffect> = {},
): ActionRows['held'] =>
  new Map([[item, { id: 'effect', name: 'A spell', item, ...fields }]])

/** Her slots, as `book` has them, with Burning Hands listed at the 1st. */
const handsBook = (first: number, second: number) =>
  book(first, second).map(section =>
    section.id === 'spell1'
      ? {
          ...section,
          spells: [sheetSpell({ id: 'hands', name: 'Burning Hands' })],
        }
      : section,
  )

/** What rolling a row's damage does, nothing owed: by default, all goes to the table on its own. */
const rolling = (fields: Partial<DamageActions> = {}): DamageActions => ({
  onRoll: jest.fn(),
  onMenu: jest.fn(),
  menuOf: jest.fn(),
  goesAlone: () => true,
  owes: () => false,
  asksKind: () => false,
  ...fields,
})

/** What's rolled again of a spell held at `level`, by default where the game takes it. */
const again = (
  spell: SheetAction,
  level?: number,
  { spellbook = handsBook(0, 1), goesAlone = true, numbersAlone = false } = {},
) =>
  againTarget(spell, {
    spellbook,
    held: holding(spell.id, { level }),
    damage: rolling({ goesAlone: () => goesAlone, numbersAlone }),
  })

// What an attack or a use still owes, as the menu that asks its kind first has it (ROADMAP item
// 204): its dice as the game will throw them, not as the row has them.
describe('owedKindMenu', () => {
  /** What Chromatic Orb owes, unless said: so many d8s, of a kind its player chooses. */
  const orb = (
    fields: Partial<DamagePreview> = {},
    roll: Partial<PlannedRoll> = {},
  ): DueDamage => ({
    use: 'req-1',
    damage: {
      critical: false,
      plannable: true,
      rolls: [
        {
          formula: '3d8',
          type: 'Acid',
          types: [
            { key: 'acid', label: 'Acid' },
            { key: 'fire', label: 'Fire' },
          ],
          dice: [{ faces: 8, number: 3 }],
          ...roll,
        },
      ],
      ...fields,
    },
  })
  /** The same of a critical hit, each of its dice already doubled. */
  const critical = orb(
    { critical: true },
    { formula: '6d8', dice: [{ faces: 8, number: 6 }], perDie: 2 },
  )

  it.each<[string, DueDamage, DamageModifiers | undefined, string, string]>([
    ['the game’s dice', orb(), undefined, '3d8', 'Roll Acid damage'],
    [
      'a critical hit’s, already doubled',
      critical,
      undefined,
      '6d8 · Critical hit',
      'Roll critical Acid damage',
    ],
    [
      'a die more of a critical hit’s, which is two',
      critical,
      { extra: 1 },
      '8d8 · Critical hit',
      'Roll critical Acid damage',
    ],
    [
      'their highest',
      orb(),
      { maximize: true },
      '3d8 · Maximum',
      'Roll maximum Acid damage',
    ],
    [
      'their highest, as it was used',
      { ...orb(), modifiers: { maximize: true } },
      undefined,
      '3d8 · Maximum',
      'Roll maximum Acid damage',
    ],
    [
      'dice changed as it was used',
      { ...orb(), modifiers: { faces: 10 } },
      undefined,
      '3d10',
      'Roll Acid damage',
    ],
    [
      'dice only the game can read, as it writes them',
      orb({ plannable: false }, { formula: '(2 + 1)d8' }),
      { extra: 1 },
      '(2 + 1)d8',
      'Roll Acid damage',
    ],
    [
      'numbers the app can’t read, as the game writes them',
      orb({}, { formula: '3d8 + floor(9 / 2)' }),
      { extra: 1 },
      '3d8 + floor(9 / 2)',
      'Roll Acid damage',
    ],
    ['healing', orb({ healing: true }), undefined, '3d8', 'Roll Acid'],
  ])('asks of %s', (_name, due, modifiers, dice, first) => {
    const menu = owedKindMenu('Chromatic Orb', due, modifiers)

    expect(menu.title).toBe(`Chromatic Orb ${dice}`)
    expect(menu.items.map(({ id }) => id)).toEqual(['acid', 'fire'])
    expect(menu.items[0].label).toBe(first)
  })
})

// Item 139: while "Turn off Cast with no slots left" is on, a use with no slot left for it uses
// nothing: the chips that would are greyed, and its damage goes on its own with nothing spent.
describe('viewOf while Cast is turned off with no slots left', () => {
  const using = (fields: Partial<UseActions> = {}): UseActions => ({
    onUse: jest.fn(),
    sendsAlone: false,
    castOff: true,
    ...fields,
  })

  it('greys the save of a spell with no slot left, its damage going free', () => {
    const view = viewOf(burningHandsAction(), {
      spellbook: handsBook(0, 0),
      use: using(),
    })
    expect(view.spent).toBe(true)
    expect(view.uses.save).toBeUndefined()
    expect(view.off).toEqual({ save: true, chip: false, damage: false })
    expect(view.target?.alone).toMatchObject({ item: 'hands', free: true })
  })

  it.each<[string, SheetAction, SheetSpellSection[], Partial<UseActions>]>([
    [
      'with the switch off',
      burningHandsAction(),
      handsBook(0, 0),
      { castOff: false },
    ],
    ['with a slot left', burningHandsAction(), handsBook(0, 1), {}],
    [
      'for a use that spends none',
      burningHandsAction({ consumesSlot: false }),
      handsBook(0, 0),
      {},
    ],
  ])('greys nothing %s', (_name, action, spellbook, fields) => {
    const view = viewOf(action, { spellbook, use: using(fields) })
    expect(view.uses.save).toBeDefined()
    expect(view.off).toEqual({ save: false, chip: false, damage: false })
    expect(view.target?.alone).not.toHaveProperty('free')
  })

  it('greys nothing of a way that gives a slot back', () => {
    const fontOfMagic = sheetAction({
      id: 'fontOfMagic',
      name: 'Font of Magic',
      activity: {
        ...utilityUse('fmRegain', []),
        slotBack: { levels: [1, 2], costs: [2, 3] },
      },
    })
    const view = viewOf(fontOfMagic, { spellbook: book(0, 0), use: using() })
    expect(view.uses.chip).toBeDefined()
    expect(view.off.chip).toBe(false)
  })

  it('greys a feature’s own chip with no slot of its way left', () => {
    const view = viewOf(companion, { spellbook: book(0, 0), use: using() })
    expect(view.uses.chip).toBeUndefined()
    expect(view.off.chip).toBe(true)
  })

  // Item 204 with it: its last slot spent, and the kind of the damage it owes still to choose.
  it('says of no chip it greys that it opens a menu, its damage’s kind still to choose', () => {
    const damage = rolling({ owes: () => true, asksKind: () => true })
    const [greyed, castable] = [handsBook(0, 0), handsBook(0, 1)].map(
      spellbook =>
        viewOf(burningHandsAction(), { spellbook, use: using(), damage }),
    )
    expect(greyed.asksKind).toBe(false)
    expect(castable.asksKind).toBe(true)
  })

  // Item 174 with it: a spell finished from its card in Foundry greys as any other, its row still
  // saying who finishes it.
  it('greys the Cast of a spell finished from its card, its row saying both', () => {
    const command = sheetAction({
      id: 'command',
      name: 'Command',
      type: 'spell',
      level: 1,
      activity: { ...utilityUse('order'), type: 'order', inFoundry: true },
    })
    const spellbook = book(0, 0).map(section =>
      section.id === 'spell1'
        ? {
            ...section,
            spells: [sheetSpell({ id: 'command', name: 'Command' })],
          }
        : section,
    )
    const view = viewOf(command, { spellbook, use: using() })
    expect(view.off.chip).toBe(true)
    expect(
      rowNotes(command, {
        spent: view.spent,
        foundry: false,
        role: 'player',
      }).filter(Boolean),
    ).toEqual(['No slots left', 'Gamemaster finishes'])
  })

  // A concentration spell's later damage is rolled while it's held, which no slot is spent on.
  it.each<[string, boolean, ActionRows['held'], boolean]>([
    ['held', true, holding('hands'), false],
    ['no longer held', true, new Map(), true],
    ['where the sheet says nothing of concentration', true, undefined, false],
    ['that takes no concentration', false, new Map(), false],
  ])(
    'greys the damage of a concentration spell %s',
    (_name, concentration, held, greyed) => {
      const view = viewOf(burningHandsAction({ concentration }), {
        spellbook: handsBook(0, 0),
        use: using(),
        held,
      })
      expect(view.off.damage).toBe(greyed)
    },
  )

  // Item 216 with it: its last slot's cast still owes that damage, which its number rolls first.
  it('greys no damage that a use of it still owes, its concentration gone', () => {
    const view = viewOf(burningHandsAction({ concentration: true }), {
      spellbook: handsBook(0, 0),
      use: using(),
      held: new Map(),
      damage: rolling({ owes: () => true }),
    })
    expect(view.off).toEqual({ save: true, chip: false, damage: false })
    expect(view.target?.source).toEqual({
      item: 'hands',
      activity: 'handsSave',
    })
  })

  // Nor a hit's, which is the attack's own: a row that attacks has no use.
  it.each([
    ['greys no damage that a hit still owes', true, false],
    ['greys the damage of an attack that owes none', false, true],
  ])('%s, its concentration gone', (_name, owes, greyed) => {
    const hands = { item: 'hands', activity: 'handsAttack' }
    const view = viewOf(
      burningHandsAction({
        concentration: true,
        toHit: 5,
        attackId: 'handsAttack',
        activity: null,
        save: null,
      }),
      {
        spellbook: handsBook(0, 0),
        use: using(),
        held: new Map(),
        damage: rolling({
          owes: ({ item, activity }) =>
            owes && item === hands.item && activity === hands.activity,
        }),
      },
    )
    expect(view.off).toEqual({ save: false, chip: false, damage: greyed })
    expect(view.target?.source).toEqual(hands)
  })
})

// A number alone goes to the table on its own only where the game makes one (ROADMAP item 202).
describe('viewOf of a number alone, of a spell not held', () => {
  it.each<[string, Record<number, string>, boolean, SheetDamageRoll['alone']]>([
    ['doesn’t go on its own to a game that refuses it', {}, false, undefined],
    [
      'may there, where it throws dice cast higher',
      { 2: '1d6' },
      false,
      expect.not.objectContaining({ numbers: true }),
    ],
    [
      'goes where the game makes one',
      {},
      true,
      expect.objectContaining({ numbers: true }),
    ],
  ])('%s', (_name, higher, numbersAlone, alone) => {
    const spell = spellOf('spell', 'Spell', [
      activityOf('cast', 'Cast', 'save', dealing('4', 'Fire', higher)),
    ])
    const { target } = viewOf(spellAction(spell)!, {
      spellbook: [],
      damage: rolling({ numbersAlone }),
    })
    expect(target?.formula).toBe('4')
    expect(target?.alone).toEqual(alone)
  })
})

// Items 191 and 192: a held spell's own damage again. That nothing's asked, or the level where it
// can't be known, is action-entry.alone.integration.test.tsx's.
describe('againTarget', () => {
  /** Burning Hands, its dice at the 1st and at the 2nd changed so in the game's plans. */
  const planned = (
    [first, second]: Partial<PlannedRoll>[],
    fields: Partial<SheetAction> = {},
  ) => {
    const plan = burningHandsAction().tableDamage!
    const [higher] = plan.choices!
    const changed = (damage: DamagePreview, roll: Partial<PlannedRoll>) => ({
      ...damage,
      rolls: [{ ...damage.rolls[0], ...roll }],
    })
    return burningHandsAction({
      tableDamage: {
        ...plan,
        normal: changed(plan.normal, first),
        choices: [{ ...higher, normal: changed(higher.normal, second) }],
      },
      ...fields,
    })
  }

  /**
   * As homebrew's (2 + @item.level)d6 from a module before 0.64.0, which its plans leave for the
   * game alone to read.
   */
  const homebrew = planned([{ formula: '(2 + 1)d6' }, { formula: '(2 + 2)d6' }])

  const pactBook: SheetSpellSection[] = [
    {
      id: 'pact',
      label: 'Pact Magic',
      slots: { value: 0, max: 1, level: 2 },
      spells: [sheetSpell({ id: 'hands', name: 'Burning Hands' })],
    },
  ]

  it.each([
    [
      'at its own level, in its row’s words',
      again(homebrew, 1),
      '3d6',
      'spell1',
    ],
    [
      'at a pact slot’s level',
      again(burningHandsAction(), 2, { spellbook: pactBook }),
      '4d6',
      'pact',
    ],
    [
      'at its own, where their slots are all above the level held',
      again(burningHandsAction(), 1, { spellbook: pactBook }),
      '3d6',
      undefined,
    ],
    [
      'at a level whose dice only the game can read',
      again(homebrew, 2),
      '(2 + 2)d6',
      'spell2',
    ],
    [
      'at its own instead, where such dice are rolled here',
      again(homebrew, 2, { goesAlone: false }),
      '3d6',
      undefined,
    ],
    [
      'at its own, naming no slot, where the sheet sends no choices',
      again(
        burningHandsAction({
          tableDamage: {
            ...burningHandsAction().tableDamage!,
            choices: undefined,
          },
        }),
        2,
      ),
      '3d6',
      undefined,
    ],
    [
      'at its own, where the sheet plans no damage on its own',
      again(burningHandsAction({ tableDamage: undefined }), 2),
      '3d6',
      undefined,
    ],
  ])('is %s', (_name, target, formula, slot) => {
    expect(target?.formula).toBe(formula)
    expect(target?.alone?.slot).toBe(slot)
  })

  it('names the kinds its roller chooses among, as its row does', () => {
    const type = 'Fire or Cold'
    const types = [
      { key: 'fire', label: 'Fire' },
      { key: 'cold', label: 'Cold' },
    ]
    // The game names one of them all the same, the kind used last, or the first.
    const spell = planned(
      [
        { type: 'Fire', types },
        { type: 'Fire', types },
      ],
      { damage: [{ formula: '3d6', type, healing: false }] },
    )
    expect(again(spell, 2)?.parts).toEqual([
      { type, terms: [{ count: 4, sides: 6, sign: 1 }] },
    ])
  })

  it('is an item’s copy’s own dice, free, with no slot named', () => {
    const { activity, damage, tableDamage } = burningHandsAction()
    const copy = sheetSpell({
      id: 'copy',
      name: 'Burning Hands',
      castFrom: { id: 'wand', name: 'Wand of Burning Hands' },
      activity,
      damage,
      tableDamage: { ...tableDamage!, choices: [], spends: [] },
    })
    const spellbook: SheetSpellSection[] = [
      ...handsBook(1, 1),
      { id: 'item', label: 'Additional Spells', slots: null, spells: [copy] },
    ]
    const spell = spellCopyOf('copy', spellbook)!
    const target = again(spell, undefined, { spellbook })
    expect(target?.formula).toBe('3d6')
    expect(target?.alone).toEqual({
      item: 'copy',
      activity: 'handsSave',
      plan: copy.tableDamage,
      free: true,
    })
  })

  // Its entry never says which of its later parts spend a slot, as a held spell of one's own does.
  it.each([
    ['refuses it', false],
    ['makes one', true],
  ])(
    'of an item’s copy, a number alone, goes where the game %s: %s',
    (_name, numbersAlone) => {
      const copy = {
        ...heroism,
        castFrom: { id: 'wand', name: 'Wand of Heroism' },
      }
      const spellbook = bookOf([copy])
      const target = again(spellAction(copy)!, undefined, {
        spellbook,
        numbersAlone,
      })
      expect(target?.formula).toBe('4')
      expect(!!target?.alone).toBe(numbersAlone)
    },
  )
})

// Module 0.58.0 (item 129): what a row says of a use made as it is, and what the tray says is left.
describe('inFoundryNote and finishingOf', () => {
  const marked = (type: string) => ({
    ...summonUse('use'),
    type,
    summon: undefined,
    inFoundry: true as const,
  })

  // Changed on purpose (item 174, Q12): a use finished from its card says who finishes it, by the
  // seat, where a summoning said "No creature in Foundry"; from module 0.61.0 one of any kind is.
  it.each([
    [
      'a summoning marked',
      marked('summon'),
      'Gamemaster finishes',
      'You finish',
      'card',
    ],
    [
      'a homebrew kind marked',
      marked('order'),
      'Gamemaster finishes',
      'You finish',
      'card',
    ],
    [
      'a transformation marked',
      marked('transform'),
      'Gamemaster transforms',
      'Gamemaster transforms',
      'transform',
    ],
    [
      'a summoning that places its creature',
      summonUse('use'),
      undefined,
      undefined,
      undefined,
    ],
    ['nothing', null, undefined, undefined, undefined],
    // Module 0.59.0 (item 132): one with a choice is cast from here, its row's Cast as any other;
    // the Gamemaster transforms from its card, but where the game does as it's cast.
    [
      'a transformation with a choice',
      transformUse('use'),
      undefined,
      undefined,
      'transform',
    ],
    [
      'a transformation with a choice the game makes as it’s cast',
      transformUse('use', { atOnce: true }),
      undefined,
      undefined,
      undefined,
    ],
  ])(
    'says of %s: %p at the player’s seat, %p at the Gamemaster’s, leaving %p',
    (_name, use, playerNote, gmNote, finishing) => {
      expect(inFoundryNote(use, 'player')).toBe(playerNote)
      expect(inFoundryNote(use, 'gm')).toBe(gmNote)
      expect(finishingOf(use)).toBe(finishing)
    },
  )

  // Item 174: a use finished in Foundry is cast from here, whatever its kind and damage; its row's
  // chip is Cast, not a damage chip, as for an enchantment.
  it.each([
    ['unmarked, rolls its damage', undefined, true],
    ['marked, is cast', true as const, false],
  ])('a homebrew use with damage, %s', (_name, inFoundry, damage) => {
    const action = sheetAction({
      id: 'row',
      name: 'Row',
      damage: [{ formula: '2d6', type: 'Fire', healing: false }],
      activity: { ...marked('order'), inFoundry },
    })
    const { uses } = viewOf(action, {
      spellbook: [],
      use: { onUse: jest.fn(), sendsAlone: false },
    })
    expect([!!uses.damage, !!uses.chip]).toEqual([damage, !damage])
  })

  // Module 0.61.0 (item 150): the one creature a transformation used as it is turns into, for the
  // tray, where the sheet names it.
  it.each([
    [
      'a transformation marked, naming its creature',
      { ...marked('transform'), form: 'Wolf' },
      'Wolf',
    ],
    ['a transformation marked, naming none', marked('transform'), undefined],
    [
      'a summoning marked, as no transformation',
      { ...marked('summon'), form: 'Wolf' },
      undefined,
    ],
    [
      'a transformation with a choice, not marked',
      { ...transformUse('use'), form: 'Wolf' },
      undefined,
    ],
    ['nothing', null, undefined],
  ])('names the creature of %s: %p', (_name, use, form) => {
    expect(formOf(use)).toBe(form)
  })
})

// Module 0.58.0 (item 129): an activity listed beneath a row says who finishes a use made as it is,
// as the row itself does, in place of "Used in Foundry".
describe('activityDetail of a use made as it is', () => {
  const marked = (type: string) => ({
    ...summonUse('way'),
    type,
    summon: undefined,
    inFoundry: true as const,
  })
  const parent = rowOf([slotWay])
  const detailOf = (activity: SheetActivity['activity']) =>
    joinParts(
      ...activityDetail({ ...slotWay, activity }, parent, false, {
        role: 'player',
      }),
    ) ?? ''

  // Changed on purpose (item 174, Q12): a summoning marked says who finishes it.
  it.each([
    ['a transformation marked', marked('transform'), 'Gamemaster transforms'],
    ['a summoning marked', marked('summon'), 'Gamemaster finishes'],
    ['a summoning that places its creature', summonUse('way'), ''],
    ['one the app leaves to Foundry', null, 'Used in Foundry'],
  ])('says of %s: %p', (_name, activity, said) => {
    const detail = detailOf(activity)
    for (const words of [
      'Gamemaster transforms',
      'Gamemaster finishes',
      'Used in Foundry',
    ]) {
      expect(detail.includes(words)).toBe(words === said)
    }
  })
})
