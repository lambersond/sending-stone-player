import {
  ammunitionChips,
  asks,
  creatureListing,
  creaturesFailedWords,
  leadFor,
  levelChips,
  modeChips,
  overLine,
  poolChips,
  overOf,
  saidLevel,
  summonChoiceOf,
  summonLine,
  summonPicks,
  tapLead,
  tapsOne,
  tickedOf,
  whomOf,
} from './utils'
import {
  sheetAction,
  summonProfile,
  summoningSheet,
} from '@/mocks/sending-stone'
import { sheetActions } from '@/utils/sheet-actions'
import type { ChipOption, Picking, Whom } from './types'
import type {
  SheetAction,
  SheetCastLevel,
  SheetUse,
  SlotPool,
} from '@/types/sending-stone'
import type { TableCombat, TableCombatant } from '@/types/table'

// The picker's rules for summon activities, from module 0.54.0: when one asks before it's cast,
// what it's cast with where it asks nothing, and the line above its button.

const sheet = summoningSheet()
const actions = sheetActions(sheet)
const actionOf = (id: string) => actions.find(action => action.id === id)!

/** Pack of Wolves, its summon so: one creature, no type or size, no level to choose. */
const wolves = (
  summon: Partial<NonNullable<SheetUse['summon']>> = {},
): SheetAction => {
  const action = actionOf('packOfWolves')
  return {
    ...action,
    activity: {
      ...action.activity!,
      summon: { ...action.activity!.summon!, ...summon },
    },
  }
}

const using = (action: SheetAction): Picking => ({ kind: 'use', action })
const ask = (action: SheetAction) =>
  asks(using(action), undefined, sheet.spells)

describe('use-picker utils for summon activities, from module 0.54.0', () => {
  it.each<[string, SheetAction, boolean]>([
    ['one creature and nothing else', wolves(), false],
    [
      'two creatures',
      wolves({
        profiles: [
          summonProfile('wolvesProfile000', 'Wolf', { count: '2' }),
          summonProfile('bearProfile00000', 'Bear'),
        ],
      }),
      true,
    ],
    [
      'no creature at its level',
      wolves({ profiles: [summonProfile('w', 'Wolf', { min: 3 })] }),
      true,
    ],
    [
      'a choice of type',
      wolves({
        types: [
          { key: 'beast', label: 'Beast' },
          { key: 'fey', label: 'Fey' },
        ],
      }),
      true,
    ],
    [
      'a choice of size',
      wolves({
        sizes: [
          { key: 'med', label: 'Medium' },
          { key: 'lg', label: 'Large' },
        ],
      }),
      true,
    ],
    ['a level to choose', actionOf('summonBeast'), true],
  ])('asks for %s: %s', (_name, action, asked) => {
    expect(ask(action)).toBe(asked)
  })

  it('casts one that asks nothing as dnd5e presets it: its default slot, first creature, type and size', () => {
    expect(summonPicks(wolves(), sheet.spells)).toEqual({
      summon: { profile: 'wolvesProfile000' },
    })
    expect(summonPicks(actionOf('findFamiliar'), sheet.spells)).toEqual({
      slot: 'spell1',
      summon: { profile: 'batProfile000000', type: 'celestial' },
    })
    expect(
      summonPicks(
        wolves({
          sizes: [
            { key: 'med', label: 'Medium' },
            { key: 'lg', label: 'Large' },
          ],
        }),
        sheet.spells,
      ),
    ).toEqual({ summon: { profile: 'wolvesProfile000', size: 'med' } })
    // Nothing summoned at its level: cast with no creature, which the game refuses.
    expect(
      summonPicks(
        wolves({ profiles: [summonProfile('w', 'Wolf', { min: 3 })] }),
        sheet.spells,
      ),
    ).toEqual({})
    // Nothing for anything else.
    expect(
      summonPicks(
        { ...actionOf('findFamiliar'), activity: null },
        sheet.spells,
      ),
    ).toEqual({})
  })

  it('says who places what it summons, at each seat', () => {
    expect(summonLine('player')).toBe(
      'Your Gamemaster places it in Foundry from the card.',
    )
    expect(summonLine('gm')).toBe('You place it in Foundry from the card.')
  })
})

// The tick list's and the tap list's leads, which name the level a spell is cast at, and the line
// beneath the tick list's where a spell cast higher takes no more targets in Foundry (v0.55).
describe('use-picker utils for how many a spell takes at the level chosen', () => {
  it.each<[boolean, number, number | null, string]>([
    [false, 3, null, 'Tick who to target. Up to 3.'],
    [false, 4, 2, 'Tick who to target. Up to 4 at 2nd level.'],
    [true, 20, null, 'Tick who is caught in the area. Up to 20.'],
    [true, 3, 3, 'Tick who is caught in the area. Up to 3 at 3rd level.'],
  ])(
    'leads an area %s, up to %i, at level %s: "%s"',
    (area, most, level, lead) => {
      expect(leadFor(area, most, level)).toBe(lead)
    },
  )

  it.each<[string, number | null, string]>([
    ['Cast', null, 'Choose who to cast it at.'],
    ['Use', null, 'Choose who to use it at.'],
    ['Cast', 1, 'Choose who to cast it at. Up to 1 at 1st level.'],
    ['Cast', 2, 'Choose who to cast it at. Up to 1 at 2nd level.'],
    ['Use', 3, 'Choose who to use it at. Up to 1 at 3rd level.'],
  ])('leads the one to tap, by %s, at level %s: "%s"', (verb, level, lead) => {
    expect(tapLead(verb, level)).toBe(lead)
  })

  it.each<[string, number | null, number | null, number | null, number | null]>(
    [
      ['a cantrip', 3, 0, 0, null],
      ['anything but a spell', 3, null, null, null],
      ['a count with no limit', null, 1, 3, null],
      ['no level to be cast at', 3, 1, null, null],
      ['a spell at its own level', 3, 1, 1, 1],
      ['a spell cast higher', 3, 1, 3, 3],
    ],
  )(
    'names the level for %s: %s targets, %s, at %s',
    (_name, count, base, castAt, said) => {
      expect(saidLevel({ count }, base, castAt)).toBe(said)
    },
  )
})

/** Combatants to tick, by id. */
const foes = (...ids: string[]): TableCombatant[] =>
  ids.map(id => ({
    id,
    name: id,
    initiative: 10,
    defeated: false,
    side: 'other',
  }))

// More targets than a count, from module 0.56.0: as many may be ticked as the game is sent, where
// it takes them, with a warning once more are ticked than it takes; and where it holds the count,
// as Midi-QOL may, or with a module before, no more than the count.
describe('use-picker utils for more targets than a count, from module 0.56.0', () => {
  const fight: TableCombat = {
    id: 'cmbt1',
    name: null,
    underWay: true,
    active: true,
    round: 1,
    combatants: foes('a', 'b', 'c', 'd'),
  }

  it.each<[string, number, number | null, boolean, string]>([
    [
      'a spell at 2nd',
      3,
      2,
      true,
      'Over this spell’s limit of 3 at 2nd level.',
    ],
    [
      'a spell, its level not said',
      3,
      null,
      true,
      'Over this spell’s limit of 3.',
    ],
    [
      'one target at 3rd',
      1,
      3,
      true,
      'Over this spell’s limit of 1 at 3rd level.',
    ],
    [
      'anything but a spell, at 3',
      3,
      null,
      false,
      'Over the limit of 3 targets.',
    ],
    [
      'anything but a spell, at 1',
      1,
      null,
      false,
      'Over the limit of 1 target.',
    ],
  ])('warns of %s: "%s"', (_name, most, level, spell, words) => {
    expect(overLine(most, level, spell)).toBe(words)
  })

  it.each<
    [string, string[], boolean, { most: number; cap: number; chosen: string[] }]
  >([
    [
      'four of 3, held',
      ['a', 'b', 'c', 'd'],
      false,
      { most: 3, cap: 3, chosen: ['a', 'b', 'c'] },
    ],
    [
      'four of 3, the game taking more',
      ['a', 'b', 'c', 'd'],
      true,
      { most: 3, cap: 20, chosen: ['a', 'b', 'c', 'd'] },
    ],
    [
      'one gone from the fight, held',
      ['a', 'gone', 'b', 'c'],
      false,
      { most: 3, cap: 3, chosen: ['a', 'b', 'c'] },
    ],
    [
      'one gone from the fight, the game taking more',
      ['a', 'gone', 'b'],
      true,
      { most: 3, cap: 20, chosen: ['a', 'b'] },
    ],
  ])('counts those ticked for %s', (_name, ticked, soft, counted) => {
    expect(tickedOf(ticked, foes('a', 'b', 'c', 'd'), 3, soft)).toEqual(counted)
  })

  it('counts no more than the game is sent, however many are ticked where it takes more', () => {
    const many = Array.from({ length: 25 }, (_, index) => `f${index}`)
    const { cap, chosen } = tickedOf(many, foes(...many), 3, true)
    expect([cap, chosen.length]).toEqual([20, 20])
  })

  it('warns once more of those still in the fight are ticked than it takes', () => {
    const whom: Extract<Whom, { kind: 'tick' }> = {
      kind: 'tick',
      targets: foes('a', 'b', 'c', 'd'),
      area: false,
      most: 3,
      level: 2,
      soft: true,
      spell: true,
      verb: 'Cast at',
      helps: false,
    }
    expect(overOf(whom, ['a', 'b', 'c'])).toBeUndefined()
    expect(overOf(whom, ['a', 'b', 'c', 'd'])).toBe(
      'Over this spell’s limit of 3 at 2nd level.',
    )
    // One gone from the fight no longer counts.
    expect(overOf(whom, ['a', 'b', 'c', 'gone'])).toBeUndefined()
  })

  /** Whom a 1st-level spell that takes three is made at, at its own level. */
  const whomFor = (
    targets: Partial<SheetUse['targets']>,
    moreTargets: boolean,
    kind: Picking['kind'] = 'use',
    base: number | null = 1,
  ) => {
    const action = sheetAction({
      id: 'bless',
      name: 'Bless',
      type: 'spell',
      level: 1,
      attackId: kind === 'attack' ? 'spray' : null,
      attackArea:
        kind === 'attack'
          ? { count: 3, perLevel: null, affects: 'creature', ...targets }
          : null,
      activity: {
        id: 'blessing',
        type: 'utility',
        targets: {
          self: false,
          area: false,
          count: 3,
          perLevel: null,
          affects: 'creature',
          ...targets,
        },
      },
    })
    const picking =
      kind === 'attack'
        ? ({
            kind: 'attack',
            action,
            request: { label: 'Bless attack', modifier: 5 },
          } as const)
        : ({ kind: 'use', action } as const)
    return whomOf({
      picking,
      combat: fight,
      areas: true,
      selfTargets: false,
      moreTargets,
      helpful: false,
      base,
      castAt: base,
    })
  }

  it.each<
    [string, Partial<SheetUse['targets']>, boolean, Picking['kind'], boolean]
  >([
    ['a use where the game takes more', {}, true, 'use', true],
    ['a use whose count the game holds', { capped: true }, true, 'use', false],
    ['a use with a module before 0.56.0', {}, false, 'use', false],
    ['an area attack where the game takes more', {}, true, 'attack', true],
    [
      'an area attack whose count the game holds',
      { capped: true },
      true,
      'attack',
      false,
    ],
  ])(
    'lets more be ticked for %s: %s',
    (_name, targets, moreTargets, kind, soft) => {
      expect(whomFor(targets, moreTargets, kind)).toMatchObject({
        kind: 'tick',
        soft,
        spell: true,
      })
    },
  )

  it("warns of a spell's limit for a spell's, and of the limit in targets for anything else", () => {
    expect(whomFor({}, true, 'use', 1)).toMatchObject({ spell: true })
    expect(whomFor({}, true, 'use', null)).toMatchObject({
      kind: 'tick',
      soft: true,
      spell: false,
    })
  })
})

/** Cure Wounds, one target at every level, cast at the level given. */
const cureAt = (
  castAt: number,
  targets: Partial<SheetUse['targets']> = {},
  moreTargets = true,
) =>
  whomOf({
    picking: {
      kind: 'use',
      action: sheetAction({
        id: 'cure',
        name: 'Cure Wounds',
        type: 'spell',
        level: 1,
        activity: {
          id: 'mend',
          type: 'heal',
          targets: {
            self: false,
            area: false,
            count: 1,
            perLevel: null,
            affects: 'ally',
            ...targets,
          },
        },
      }),
    },
    combat: {
      id: 'cmbt1',
      name: null,
      underWay: true,
      active: true,
      round: 1,
      combatants: foes('a', 'b'),
    },
    areas: true,
    selfTargets: false,
    moreTargets,
    helpful: true,
    base: 1,
    castAt,
  })

// One target cast higher, from module 0.56.0: a tick list a second can be ticked on, with the
// warning, where the game takes more; the tap at its own level, and where the game takes no more.
describe('use-picker utils for a spell that takes one cast higher, from module 0.56.0', () => {
  it.each<[string, number, boolean, number | null, number | null, boolean]>([
    ['one target at its own level, the game taking more', 1, true, 1, 1, true],
    ['one target cast higher, the game taking more', 1, true, 1, 3, false],
    ['one target cast higher, the game taking no more', 1, false, 1, 3, true],
    [
      'one target, not a spell, the game taking more',
      1,
      true,
      null,
      null,
      true,
    ],
    // Anything but a spell keeps the tap, whatever level it's given.
    ['not a spell, at a level, the game taking more', 1, true, null, 2, true],
    ['a cantrip, the game taking more', 1, true, 0, 0, true],
    ['two targets', 2, true, 1, 1, false],
  ])('taps the one for %s', (_name, most, soft, base, castAt, taps) => {
    expect(tapsOne(most, soft, base, castAt)).toBe(taps)
  })

  it('ticks one cast higher where the game takes more, its lead naming the level', () => {
    expect(cureAt(3)).toMatchObject({
      kind: 'tick',
      most: 1,
      level: 3,
      soft: true,
      spell: true,
    })
    expect(cureAt(1)).toMatchObject({
      kind: 'tap',
      lead: 'Choose who to cast it at. Up to 1 at 1st level.',
    })
  })

  it('taps one cast higher where the game holds it to one, or with a module before 0.56.0', () => {
    for (const whom of [cureAt(3, { capped: true }), cureAt(3, {}, false)]) {
      expect(whom).toMatchObject({
        kind: 'tap',
        lead: 'Choose who to cast it at. Up to 1 at 3rd level.',
      })
    }
  })
})

/** Whether an action asks before it's used, at a seat that can list a summoning's creatures. */
const choosing = (action: SheetAction, canRead: boolean) =>
  asks(using(action), undefined, sheet.spells, undefined, false, canRead)

describe('use-picker utils for a summoning’s creature chosen, from module 0.58.0 (item 130)', () => {
  it('opens the picker for a summoning its player may choose the creature of, at a seat that lists them', () => {
    // Pack of Wolves would cast at one tap: one creature, nothing to choose.
    expect(ask(wolves())).toBe(false)
    expect(ask(wolves({ choosable: true }))).toBe(false)
    expect(choosing(wolves({ choosable: true }), true)).toBe(true)
    expect(choosing(wolves(), true)).toBe(false)
    expect(choosing(wolves({ choosable: true }), false)).toBe(false)
  })

  it('names the creature chosen beside the band, its type and size', () => {
    const wolf = 'Compendium.dnd5e.monsters.Actor.wolf000000000000'
    const summon = wolves({
      types: [{ key: 'fey', label: 'Fey' }],
    }).activity!.summon!
    expect(
      summonChoiceOf(summon, 'wolvesProfile000', { creature: wolf }),
    ).toEqual({ profile: 'wolvesProfile000', type: 'fey', creature: wolf })
    expect(summonChoiceOf(summon, 'wolvesProfile000')).toEqual({
      profile: 'wolvesProfile000',
      type: 'fey',
    })
  })

  it.each<[string, number | null, number | null]>([
    ['the 5th', 5, 5],
    ['a cantrip’s 0', 0, null],
    ['no level, as a feature’s', null, null],
  ])(
    'lists a summoning’s creatures by its profile at %s',
    (_name, level, listed) => {
      expect(creatureListing(wolves(), 'wolvesProfile000', level)).toEqual({
        item: 'packOfWolves',
        activity: wolves().activity!.id,
        profile: 'wolvesProfile000',
        level: listed,
      })
    },
  )

  it('lists no creatures with no profile chosen, or no activity', () => {
    expect(creatureListing(wolves(), undefined, 3)).toBeUndefined()
    expect(
      creatureListing(
        { ...wolves(), activity: undefined },
        'wolvesProfile000',
        3,
      ),
    ).toBeUndefined()
  })

  it.each<['player' | 'gm', string, string]>([
    [
      'player',
      'unfollowed',
      'The creatures couldn’t be read back this time. Try again in a moment.',
    ],
    [
      'player',
      'activity',
      'Your Gamemaster’s game couldn’t list the creatures: it can’t be used from Sending Stone.',
    ],
    [
      'player',
      'not-a-reason',
      'Your Gamemaster’s game couldn’t list the creatures: something went wrong.',
    ],
  ])(
    'says at the %s’s seat why %s left the creatures unlisted',
    (role, key, words) => {
      expect(creaturesFailedWords(role, key)).toBe(words)
    },
  )
})

/** No level but those above the 1st, as one that summons nothing lower. */
const above1 = (level: number | null) => level !== null && level > 1

describe('use-picker utils for the chips of a row (item 123)', () => {
  const pools: SlotPool[] = [
    { id: 'spell1', label: '1st Level', level: 1, value: 2, max: 4 },
    { id: 'spell2', label: '2nd Level', level: 2, value: 0, max: 3 },
    { id: 'pact', label: 'Pact Magic — 3rd Level', level: 3, value: 1, max: 2 },
  ]
  it.each<
    [
      string,
      boolean,
      ((level: number | null) => boolean) | undefined,
      ChipOption[],
    ]
  >([
    [
      'spending, each with how many are left, none left not to be chosen',
      true,
      undefined,
      [
        {
          id: 'spell1',
          label: '1st Level, 2 slots left',
          name: '1st',
          note: '2 left',
          disabled: false,
        },
        {
          id: 'spell2',
          label: '2nd Level, 0 slots left',
          name: '2nd',
          note: '0 left',
          disabled: true,
        },
        {
          id: 'pact',
          label: 'Pact Magic — 3rd Level, 1 slot left',
          name: 'Pact 3rd',
          note: '1 left',
          disabled: false,
        },
      ],
    ],
    [
      'spending nothing, as dnd5e labels each, any to be chosen',
      false,
      undefined,
      [
        { id: 'spell1', label: '1st Level', name: '1st', disabled: false },
        { id: 'spell2', label: '2nd Level', name: '2nd', disabled: false },
        {
          id: 'pact',
          label: 'Pact Magic — 3rd Level',
          name: 'Pact 3rd',
          disabled: false,
        },
      ],
    ],
    [
      'spending nothing, at no level it refuses',
      false,
      above1,
      [
        { id: 'spell1', label: '1st Level', name: '1st', disabled: true },
        { id: 'spell2', label: '2nd Level', name: '2nd', disabled: false },
        {
          id: 'pact',
          label: 'Pact Magic — 3rd Level',
          name: 'Pact 3rd',
          disabled: false,
        },
      ],
    ],
  ])('draws slot pools %s', (_, spends, choosable, chips) => {
    expect(poolChips(pools, spends, choosable)).toEqual(chips)
  })

  it('never offers a pool whose count has gone below none', () => {
    const [chip] = poolChips([{ ...pools[0], value: -1 }], true)
    expect(chip.disabled).toBe(true)
  })

  const levels: SheetCastLevel[] = [
    { level: 1, charges: 1, short: false },
    { level: 2, charges: 2, short: true },
    { level: 3, charges: null, short: false },
  ]

  it.each<
    [
      string,
      boolean,
      ((level: number | null) => boolean) | undefined,
      ChipOption[],
    ]
  >([
    [
      'spending charges, too few left not to be chosen',
      true,
      undefined,
      [
        {
          id: 'spell1',
          label: '1st Level, 1 charge',
          name: '1st',
          note: '1 charge',
          disabled: false,
        },
        {
          id: 'spell2',
          label: '2nd Level, 2 charges',
          name: '2nd',
          note: '2 charges',
          disabled: true,
        },
        { id: 'spell3', label: '3rd Level', name: '3rd', disabled: false },
      ],
    ],
    [
      'spending nothing, any to be chosen',
      false,
      undefined,
      [
        { id: 'spell1', label: '1st Level', name: '1st', disabled: false },
        { id: 'spell2', label: '2nd Level', name: '2nd', disabled: false },
        { id: 'spell3', label: '3rd Level', name: '3rd', disabled: false },
      ],
    ],
    [
      'spending nothing, at no level it refuses',
      false,
      above1,
      [
        { id: 'spell1', label: '1st Level', name: '1st', disabled: true },
        { id: 'spell2', label: '2nd Level', name: '2nd', disabled: false },
        { id: 'spell3', label: '3rd Level', name: '3rd', disabled: false },
      ],
    ],
  ])(
    'draws the levels a spell an item casts at %s',
    (_, spends, choosable, chips) => {
      expect(levelChips(levels, spends, choosable)).toEqual(chips)
    },
  )

  const quiver = [
    { id: 'arrows', name: 'Arrows', quantity: 12 },
    { id: 'broken', name: 'Broken Arrows', quantity: 0 },
  ]

  it.each<[string, boolean, boolean]>([
    ['firing spends it, none left not to be chosen', true, true],
    ['firing spends none, any to be chosen', false, false],
  ])('draws ammunition where %s', (_, spends, emptyOut) => {
    expect(ammunitionChips(quiver, spends)).toEqual([
      {
        id: 'arrows',
        label: 'Arrows, 12 left',
        name: 'Arrows',
        note: '12',
        disabled: false,
      },
      {
        id: 'broken',
        label: 'Broken Arrows, 0 left',
        name: 'Broken Arrows',
        note: '0',
        disabled: emptyOut,
      },
    ])
  })

  it('draws attack modes by their value, named as dnd5e labels them', () => {
    expect(
      modeChips([
        { value: 'oneHanded', label: 'One-Handed' },
        { value: 'thrown', label: 'Thrown' },
      ]),
    ).toEqual([
      { id: 'oneHanded', label: 'One-Handed', name: 'One-Handed' },
      { id: 'thrown', label: 'Thrown', name: 'Thrown' },
    ])
  })
})
