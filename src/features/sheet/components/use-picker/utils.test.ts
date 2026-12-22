import {
  aloneChoicesOf,
  alonePicksOf,
  ammunitionChips,
  areaCheckLine,
  asks,
  backChips,
  backPoints,
  choicesOf,
  creatureListing,
  creatureRowWords,
  creaturesFailedWords,
  defaultSlot,
  finishLine,
  heldLine,
  leadFor,
  levelChips,
  modeChips,
  noCreatureWords,
  NO_CASTS,
  overLine,
  poolChips,
  poolRow,
  overOf,
  raisedPick,
  raisedSlot,
  raisedWords,
  saidLevel,
  SELF,
  selfTarget,
  spendLabel,
  summonChoiceOf,
  summonLine,
  summonPicks,
  tapLead,
  tapsOne,
  targetsFor,
  tickedOf,
  transformCreatureWords,
  transformLine,
  transformPicks,
  transformPresets,
  untargetedWords,
  whomOf,
} from './utils'
import { someoneOf, transformOf } from '@/features/sheet/utils/transforms'
import { chromaticOrb } from '@/mocks/alone'
import {
  aloneSpells,
  burningHandsAction,
  castingSheet,
  counted,
  sheetAction,
  sheetSpell,
  summonProfile,
  summoningSheet,
  transformProfile,
  transformUse,
  utilityUse,
  wildCompanionAction,
} from '@/mocks/sending-stone'
import { sheetActions } from '@/utils/sheet-actions'
import { counterKey } from '@/utils/sheet-counters'
import type { ChipOption, ChosenCreature, Picked, Picking, Whom } from './types'
import type { ShownCounter } from '@/types/counters'
import type { SeatRole } from '@/types/seats'
import type {
  AloneSpend,
  SheetAction,
  SheetCastLevel,
  SheetSlotBack,
  SheetSlotSpend,
  SheetSpellSection,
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

// The picker's rules for a transformation with a choice, from module 0.59.0 (item 132): when one
// asks before it's cast, what it's cast with where it asks nothing, and its words.

/** Shapes of the Pack's ways, the horse from the 5th. */
const PACK = [
  transformProfile('packWolf0000000', 'Wolf'),
  transformProfile('packHorse000000', 'Riding Horse', { min: 5 }),
]

/**
 * A transformation with a choice, its ways so: a feature with no level, or a spell of the 3rd as
 * Conjure Animals is on Thorin's sheet.
 */
const shapes = (
  transform: Partial<NonNullable<SheetUse['transform']>> = {},
  spell = false,
): SheetAction => {
  const activity = transformUse('spTransform', { profiles: PACK, ...transform })
  return spell
    ? { ...actionOf('conjureAnimals'), activity }
    : sheetAction({
        id: 'shapesOfPack',
        name: 'Shapes of the Pack',
        type: 'feat',
        activity,
      })
}

describe('use-picker utils for a transformation with a choice, from module 0.59.0', () => {
  it.each<[string, SheetAction, boolean, boolean]>([
    ['one way at its level', shapes(), false, false],
    [
      'two ways at its level',
      shapes({ profiles: [PACK[0], { ...PACK[1], min: null }] }),
      false,
      true,
    ],
    ['no way at its level', shapes({ profiles: [PACK[1]] }), false, true],
    [
      'a creature its player may choose, at a seat that can list them',
      shapes({ choosable: true }),
      true,
      true,
    ],
    [
      'a creature its player may choose, at a seat that can’t',
      shapes({ choosable: true }),
      false,
      false,
    ],
    [
      'one way the game makes as it’s cast',
      shapes({ atOnce: true }),
      false,
      true,
    ],
  ])('asks for %s: %s', (_name, action, choosing, asked) => {
    expect(
      asks(using(action), undefined, sheet.spells, NO_CASTS, false, choosing),
    ).toBe(asked)
  })

  it('casts one that asks nothing as dnd5e presets it: its default slot and first way there', () => {
    expect(transformPresets(shapes(), sheet.spells)).toEqual({
      transform: { profile: 'packWolf0000000' },
    })
    expect(transformPresets(shapes({}, true), sheet.spells)).toEqual({
      slot: 'spell3',
      transform: { profile: 'packWolf0000000' },
    })
    // No way at its level: cast with none, which the game refuses.
    expect(
      transformPresets(shapes({ profiles: [PACK[1]] }, true), sheet.spells),
    ).toEqual({ slot: 'spell3' })
    // Nothing for anything else.
    expect(transformPresets(wolves(), sheet.spells)).toEqual({})
  })

  // Module 0.61.0 (item 150): one into set creatures names, for the tray, the first way offered at
  // the level it's cast at, as dnd5e's dialog writes it there; one without `set` names none.
  it('names, for the tray, the first way of one into set creatures at its level, and of no other', () => {
    const rider = transformProfile('packHorse000000', 'Riding Horse', {
      higher: [{ level: 3, name: 'Riding Horse, at the 3rd' }],
    })
    expect(transformPresets(shapes({ set: true }), sheet.spells)).toEqual({
      transform: { profile: 'packWolf0000000' },
      creature: 'Wolf',
    })
    // A spell of the 3rd into set creatures, the Riding Horse its first way: named as dnd5e's
    // dialog writes it at the 3rd.
    expect(
      transformPresets(
        shapes({ set: true, profiles: [rider] }, true),
        sheet.spells,
      ),
    ).toEqual({
      slot: 'spell3',
      transform: { profile: 'packHorse000000' },
      creature: 'Riding Horse, at the 3rd',
    })
    // No way at its level: none named either.
    expect(
      transformPresets(
        shapes({ set: true, profiles: [PACK[1]] }, true),
        sheet.spells,
      ),
    ).toEqual({ slot: 'spell3' })
  })

  const WOLF: ChosenCreature = {
    uuid: 'Compendium.dnd5e.monsters.Actor.wolf000000000000',
    name: 'Wolf',
    line: 'Medium Beast · CR 1/4',
    profile: 'polymorphCr00000',
    level: 4,
  }

  it.each<[string, NonNullable<SheetUse['transform']>, boolean, object]>([
    [
      'a creature chosen',
      { profiles: PACK, choosable: true },
      true,
      {
        transform: { profile: 'polymorphCr00000', creature: WOLF.uuid },
        creature: 'Wolf',
      },
    ],
    [
      'none chosen, from the card',
      { profiles: PACK, choosable: true },
      false,
      { transform: { profile: 'polymorphCr00000' } },
    ],
    [
      'a set way the game makes as it’s cast',
      { profiles: PACK, atOnce: true },
      false,
      {
        transform: { profile: 'polymorphCr00000' },
        creature: 'Challenge Rating of 4 or lower',
      },
    ],
  ])('casts one with %s', (_name, transform, chosen, picks) => {
    expect(
      transformPicks(
        transform,
        'polymorphCr00000',
        'Challenge Rating of 4 or lower',
        chosen ? WOLF : undefined,
      ),
    ).toEqual(picks)
  })

  // Module 0.61.0 (item 150): Shapes of the Pack's Wolf, cast from the card with no creature
  // chosen. Into set creatures, the way names its creature for the tray, as the game's own does;
  // the same way with neither `set` nor `atOnce` names none.
  it.each<[string, Pick<NonNullable<SheetUse['transform']>, 'set'>, object]>([
    [
      'into set creatures',
      { set: true },
      { transform: { profile: 'packWolf0000000' }, creature: 'Wolf' },
    ],
    ['not marked set', {}, { transform: { profile: 'packWolf0000000' } }],
  ])(
    'casts Shapes of the Pack’s Wolf from the card, %s',
    (_name, set, picks) => {
      expect(
        transformPicks({ profiles: PACK, ...set }, PACK[0].id, PACK[0].name),
      ).toEqual(picks)
    },
  )

  it.each<[SeatRole, boolean, string]>([
    [
      'player',
      false,
      'Your Gamemaster transforms them in Foundry from the card.',
    ],
    ['gm', false, 'You transform them in Foundry from the card.'],
    ['player', true, 'The game transforms them as it’s cast.'],
    ['gm', true, 'The game transforms them as it’s cast.'],
  ])('says at the %s’s seat, as it’s cast %p: %s', (role, atOnce, line) => {
    expect(transformLine(role, atOnce)).toBe(line)
  })

  // Changed on purpose (item 135): by the seat, the Gamemaster's listing the creatures from module
  // 0.61.0.
  it.each<[SeatRole, boolean, boolean, string]>([
    ['player', false, true, 'Your Gamemaster chooses in Foundry.'],
    ['gm', false, true, 'Or leave it to Foundry.'],
    [
      'player',
      true,
      true,
      'Choose the creature: the game transforms them as it’s cast.',
    ],
    [
      'gm',
      true,
      true,
      'Choose the creature: the game transforms them as it’s cast.',
    ],
    ['player', false, false, 'You choose in Foundry from the card.'],
    ['gm', false, false, 'You choose in Foundry from the card.'],
    ['gm', true, false, 'You choose in Foundry from the card.'],
  ])(
    'says of its creature at the %s’s seat, none chosen, as it’s cast %p, at a seat that lists them %p: %s',
    (role, atOnce, choosing, words) => {
      expect(transformCreatureWords(atOnce, choosing, role)).toBe(words)
    },
  )

  // One the game makes as it's cast must be made at someone: where no one is listed, it says why
  // and is held; where there's someone, the tap can't be made at no one.
  it('says one made as it’s cast must be made at someone', () => {
    const whom = (someone: boolean, combat?: TableCombat) =>
      whomOf({
        picking: { kind: 'use', action: shapes() },
        combat,
        areas: true,
        selfTargets: false,
        targetless: false,
        moreTargets: true,
        helpful: false,
        base: null,
        castAt: null,
        someone,
      })
    expect(whom(true)).toMatchObject({ kind: 'use', someone: true })
    expect(whom(true)).toHaveProperty('untargeted')
    expect(whom(false)).not.toHaveProperty('someone')
    const fight: TableCombat = {
      id: 'cmbt1',
      name: null,
      underWay: true,
      active: true,
      round: 1,
      combatants: foes('a', 'b'),
    }
    expect(whom(true, fight)).toMatchObject({ kind: 'tap', someone: true })
    expect(whom(false, fight)).not.toHaveProperty('someone')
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
      targetless: false,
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
    targetless: false,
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

  // Item 135 (Q6): the Gamemaster's seat lists the creatures from module 0.61.0, in its own words.
  it.each<[SeatRole, string, string]>([
    [
      'player',
      'Your Gamemaster chooses in Foundry.',
      'Let your Gamemaster choose',
    ],
    ['gm', 'Or leave it to Foundry.', 'Clear'],
  ])(
    'says at the %s’s seat, none chosen, "%s", and names its × "%s"',
    (role, empty, drop) => {
      expect(creatureRowWords(role)).toEqual({ empty, drop })
    },
  )

  it.each<[SeatRole, boolean, string]>([
    [
      'player',
      false,
      'No creature in your campaign’s compendiums fits. Your Gamemaster chooses in Foundry.',
    ],
    [
      'player',
      true,
      'No creature in your campaign’s compendiums fits, so it’s used in Foundry.',
    ],
    ['gm', false, 'Nothing fits: choose in Foundry.'],
    ['gm', true, 'Nothing fits: choose in Foundry.'],
  ])(
    'says at the %s’s seat where none fits, as it’s cast %p: %s',
    (role, atOnce, words) => {
      expect(noCreatureWords(atOnce, role)).toBe(words)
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

/** A use of the action, as the picker opens for it. */
const usedAt = (action: SheetAction) => ({ kind: 'use', action }) as const

/** An attack with the action, as the picker opens for it. */
const attack = (action: SheetAction) =>
  ({
    kind: 'attack',
    action,
    request: { label: action.name, modifier: 5 },
  }) as const

// Who can't be ticked (item 119): the picker lists only the encounter's combatants, and where it
// lists no one for an attack, or a use that picks its targets, it says why.
describe('use-picker utils for why no one is listed (item 119)', () => {
  /** An encounter with only the character in it. */
  const alone: TableCombat = {
    id: 'cmbt1',
    name: null,
    underWay: true,
    active: true,
    round: 1,
    combatants: [
      { id: 'me', name: 'Thorin', initiative: 12, defeated: false, side: 'me' },
    ],
  }
  /** The same, with a goblin. */
  const fought: TableCombat = {
    ...alone,
    combatants: [...alone.combatants, ...foes('goblin')],
  }
  const ANY = { count: null, perLevel: null, area: false, self: false }
  const sword = sheetAction({
    id: 'sword',
    name: 'Longsword',
    type: 'weapon',
    attackId: 'swing',
    toHit: 5,
  })
  const spray = sheetAction({
    id: 'spray',
    name: 'Cone of Spray',
    attackId: 'spray',
    toHit: 5,
    attackArea: { count: 3, perLevel: null, affects: 'creature' },
  })
  const doing = (
    id: string,
    type: SheetUse['type'],
    targets: Partial<SheetUse['targets']>,
    range: string | null = null,
  ) =>
    sheetAction({
      id,
      name: id,
      range,
      activity: {
        id: `${id}Use`,
        type,
        targets: { ...ANY, affects: 'creature', ...targets },
      },
    })
  const cure = doing('Cure Wounds', 'heal', { count: 1, affects: 'ally' })
  const bless = doing('Bless', 'utility', { count: 3, affects: 'ally' })
  const potion = doing('Potion of Healing', 'heal', { count: 1 }, 'Self')
  const shield = doing('Shield', 'utility', { self: true, affects: 'self' })
  const surge = doing('Action Surge', 'utility', { affects: null })

  const whomAt = (
    picking: Exclude<Picking, { kind: 'alone' }>,
    combat: TableCombat | undefined,
    targetless = false,
  ) =>
    whomOf({
      picking,
      combat,
      areas: true,
      selfTargets: true,
      targetless,
      moreTargets: false,
      helpful: false,
      base: null,
      castAt: null,
    })
  it.each<[string, TableCombat | undefined, boolean, string]>([
    [
      'a constant companion with no token',
      undefined,
      true,
      'Not on a scene, so there’s no one to target.',
    ],
    [
      'no encounter',
      undefined,
      false,
      'No encounter, so there’s no one to target.',
    ],
    [
      'an encounter with no one else',
      alone,
      false,
      'No one else in the encounter can be targeted.',
    ],
  ])('says why no one is listed for %s', (_, combat, targetless, words) => {
    expect(untargetedWords(combat, targetless)).toBe(words)
  })

  it.each<
    [
      string,
      Exclude<Picking, { kind: 'alone' }>,
      TableCombat | undefined,
      boolean,
      string,
    ]
  >([
    [
      'an attack out of an encounter',
      attack(sword),
      undefined,
      false,
      'No encounter, so there’s no one to target.',
    ],
    [
      'an area attack out of one',
      attack(spray),
      undefined,
      false,
      'No encounter, so there’s no one to target.',
    ],
    [
      'an attack with only the character in it',
      attack(sword),
      alone,
      false,
      'No one else in the encounter can be targeted.',
    ],
    [
      'a use that picks its targets out of one',
      usedAt(bless),
      undefined,
      false,
      'No encounter, so there’s no one to target.',
    ],
    [
      'Cure Wounds out of one',
      usedAt(cure),
      undefined,
      false,
      'No encounter, so there’s no one to target.',
    ],
    [
      'a constant companion’s attack with no token',
      attack(sword),
      undefined,
      true,
      'Not on a scene, so there’s no one to target.',
    ],
    [
      'a constant companion’s use with no token',
      usedAt(bless),
      undefined,
      true,
      'Not on a scene, so there’s no one to target.',
    ],
  ])('says why for %s', (_, picking, combat, targetless, untargeted) => {
    expect(whomAt(picking, combat, targetless)).toMatchObject({ untargeted })
  })

  it.each<
    [
      string,
      Exclude<Picking, { kind: 'alone' }>,
      TableCombat | undefined,
      Whom['kind'],
    ]
  >([
    ['a potion, At: Self', usedAt(potion), undefined, 'use'],
    ['Shield, on its user alone', usedAt(shield), undefined, 'use'],
    ['Action Surge, at no one', usedAt(surge), undefined, 'use'],
    ['an attack with someone to list', attack(sword), fought, 'tap'],
    [
      'Cure Wounds with only the character, which lists Self',
      usedAt(cure),
      alone,
      'tap',
    ],
  ])('says nothing more for %s', (_, picking, combat, kind) => {
    const whom = whomAt(picking, combat)
    expect(whom.kind).toBe(kind)
    expect(whom).not.toHaveProperty('untargeted')
  })
})

// Module 0.59.0 (item 131): the slot an activity of anything but a spell spends, chosen in the
// picker.
describe('use-picker utils for a feature’s spell slot, from module 0.59.0', () => {
  /** A druid's slots: her 1st spent, two 2nd, one 3rd, none of the 4th; pact magic's too. */
  const book = (values: Record<string, number> = {}): SheetSpellSection[] =>
    (
      [
        ['spell1', '1st Level', 1, 0, 4],
        ['spell2', '2nd Level', 2, 2, 3],
        ['spell3', '3rd Level', 3, 1, 2],
        ['spell4', '4th Level', 4, 0, 0],
        ['pact', 'Pact Magic — 2nd Level', 2, 2, 2],
      ] as const
    ).map(([id, label, level, value, max]) => ({
      id,
      label,
      slots: { value: values[id] ?? value, max, level },
      spells: [],
    }))
  /** Wild Companion, its slot way spending this. */
  const companion = (spellSlot?: SheetSlotSpend): SheetAction => {
    const action = wildCompanionAction()
    return { ...action, activity: { ...action.activity!, spellSlot } }
  }
  const ANY = [1, 2, 3, 4, 5, 6, 7, 8, 9]
  const poolsOf = (action: SheetAction, spellbook = book()) =>
    choicesOf(using(action), spellbook, NO_CASTS).pools.map(({ id }) => id)

  it('offers the levels it may spend that the character has slots of, two or more only, never pact magic', () => {
    expect(poolsOf(companion({ level: 1, amount: 1, levels: ANY }))).toEqual([
      'spell1',
      'spell2',
      'spell3',
    ])
    expect(poolsOf(companion({ level: 1, amount: 1 }))).toEqual([])
    expect(poolsOf(companion(undefined))).toEqual([])
  })

  it.each<[string, SheetSlotSpend, Record<string, number>, string | undefined]>(
    [
      [
        'its own, where enough are left',
        { level: 2, amount: 1, levels: [2, 3] },
        {},
        'spell2',
      ],
      [
        'the lowest with enough, its own spent',
        { level: 1, amount: 1, levels: ANY },
        {},
        'spell2',
      ],
      [
        'the lowest with enough, two at a time',
        { level: 1, amount: 2, levels: ANY },
        { spell2: 1, spell3: 2 },
        'spell3',
      ],
      [
        'none, none having enough',
        { level: 1, amount: 1, levels: [1, 2] },
        { spell2: 0 },
        undefined,
      ],
    ],
  )('is preset to %s', (_name, spend, values, slot) => {
    expect(defaultSlot(companion(spend), book(values))).toBe(slot)
  })

  it('calls its row "Spell slot", as many left as it spends, its creatures the same at any level', () => {
    expect(poolRow(companion({ level: 1, amount: 2, levels: ANY }))).toEqual({
      label: 'Spell slot',
      least: 2,
      levelled: false,
    })
    const missile = sheetAction({
      id: 'missile',
      name: 'Magic Missile',
      type: 'spell',
      level: 1,
    })
    expect(poolRow(missile)).toEqual({
      label: 'Cast at',
      least: 1,
      levelled: true,
    })
    expect(poolRow({ ...missile, consumesSlot: false })).toEqual({
      label: 'At level',
      least: 1,
      levelled: true,
    })
  })

  it('never offers a level with fewer left than it spends', () => {
    const pools: SlotPool[] = [
      { id: 'spell2', label: '2nd Level', level: 2, value: 1, max: 3 },
      { id: 'spell3', label: '3rd Level', level: 3, value: 2, max: 2 },
    ]
    expect(
      poolChips(pools, true, undefined, 2).map(chip => [
        chip.id,
        chip.disabled,
      ]),
    ).toEqual([
      ['spell2', true],
      ['spell3', false],
    ])
  })
})

// Module 0.61.0 (item 144): the slot an activity of anything but a spell gives back, such as Font
// of Magic's, chosen in the picker with what each level costs.
describe('use-picker utils for a slot given back, from module 0.61.0', () => {
  /** A sorcerer's slots: her 1st full, a 2nd and a 3rd used, none of the 4th; pact magic's too. */
  const book: SheetSpellSection[] = (
    [
      ['spell1', '1st Level', 1, 4, 4],
      ['spell2', '2nd Level', 2, 2, 3],
      ['spell3', '3rd Level', 3, 1, 2],
      ['spell4', '4th Level', 4, 0, 0],
      ['pact', 'Pact Magic — 2nd Level', 2, 2, 2],
    ] as const
  ).map(([id, label, level, value, max]) => ({
    id,
    label,
    slots: { value, max, level },
    spells: [],
  }))
  const SORCERY = { counter: { item: 'sorcery' }, amount: null }
  /** Font of Magic's Regain Spell Slot, giving a slot back as said for Sorcery Points. */
  const regain = (
    slotBack?: SheetSlotBack,
    spends: NonNullable<SheetUse['spends']> = [SORCERY],
  ): SheetAction =>
    sheetAction({
      id: 'fontOfMagic',
      name: 'Font of Magic',
      activity: { ...utilityUse('fmRegain', spends), slotBack },
    })
  const FONT = { levels: [1, 2, 3], costs: [2, 3, 5] }
  const pool = (level: number, value: number, max = 3): SlotPool => ({
    id: `spell${level}`,
    label: `${['1st', '2nd', '3rd'][level - 1]} Level`,
    level,
    value,
    max,
  })

  it('offers each of its levels that the character has slots of, a full one too, never pact magic, and asks', () => {
    const action = regain(FONT)
    expect(
      choicesOf(using(action), book, NO_CASTS).pools.map(({ id }) => id),
    ).toEqual(['spell1', 'spell2', 'spell3'])
    expect(asks(using(action), undefined, book)).toBe(true)
  })

  it('offers and asks where it gives a slot back at one level alone, for what it costs', () => {
    const action = regain({ levels: [1], costs: [2] })
    expect(
      choicesOf(using(action), book, NO_CASTS).pools.map(({ id }) => id),
    ).toEqual(['spell1'])
    expect(asks(using(action), undefined, book)).toBe(true)
  })

  it('calls its row "Slot to regain", a full one chosen too, its creatures none', () => {
    expect(poolRow(regain(FONT))).toEqual({
      label: 'Slot to regain',
      least: 0,
      levelled: false,
    })
  })

  it('names each level with whether it’s full and what it costs, one too dear greyed', () => {
    expect(backChips([pool(1, 3), pool(2, 2), pool(3, 1)], FONT, 4)).toEqual([
      {
        id: 'spell1',
        label: '1st Level, full, costs 2',
        name: '1st',
        note: 'full · costs 2',
        disabled: false,
      },
      {
        id: 'spell2',
        label: '2nd Level, costs 3',
        name: '2nd',
        note: 'costs 3',
        disabled: false,
      },
      {
        id: 'spell3',
        label: '3rd Level, costs 5',
        name: '3rd',
        note: 'costs 5',
        disabled: true,
      },
    ])
  })

  it.each<
    [string, SlotPool, SheetSlotBack, number | undefined, Partial<ChipOption>]
  >([
    [
      'a full one, its cost thrown by dice',
      pool(1, 3),
      { levels: [1], costs: [null] },
      0,
      { label: '1st Level, full', note: 'full', disabled: false },
    ],
    [
      'one its cost thrown by dice',
      pool(2, 1),
      { levels: [2], costs: [null] },
      0,
      { label: '2nd Level', disabled: false },
    ],
    [
      'one of levels costing the same',
      pool(2, 1),
      { levels: [1, 2] },
      0,
      { label: '2nd Level', disabled: false },
    ],
    [
      'one costing as much as is left',
      pool(3, 1),
      FONT,
      5,
      { label: '3rd Level, costs 5', note: 'costs 5', disabled: false },
    ],
    [
      'one dear, what’s left not known',
      pool(3, 1),
      FONT,
      undefined,
      { label: '3rd Level, costs 5', note: 'costs 5', disabled: false },
    ],
  ])('names %s', (_name, slots, slotBack, left, chip) => {
    const [named] = backChips([slots], slotBack, left)
    expect(named).toMatchObject(chip)
    if (!chip.note) expect(named).not.toHaveProperty('note')
  })

  it.each<[string, NonNullable<SheetUse['spends']>, number | undefined]>([
    ['the count left of the one counter it spends', [SORCERY], 4],
    ['nothing, where it spends none', [], undefined],
    [
      'nothing, where it spends two',
      [SORCERY, { counter: { item: 'lucky' }, amount: 1 }],
      undefined,
    ],
    [
      'nothing, where the counter isn’t one spent from here',
      [{ counter: { item: 'wand' }, amount: 1 }],
      undefined,
    ],
  ])('pays with %s', (_name, spends, left) => {
    const counters = new Map<string, ShownCounter>([
      [
        counterKey({ item: 'sorcery' }),
        { name: 'Sorcery Points', uses: counted(4, 20, { item: 'sorcery' }) },
      ],
      [
        counterKey({ item: 'lucky' }),
        { name: 'Lucky', uses: counted(3, 3, { item: 'lucky' }) },
      ],
    ])
    expect(backPoints(regain(FONT, spends), counters)).toBe(left)
  })

  it.each<[string, number | undefined, string | undefined]>([
    ['its lowest with a slot used that what’s left pays for', 4, 'spell2'],
    ['its lowest with a slot used, what’s left not known', undefined, 'spell2'],
    ['none, where what’s left pays for none', 1, undefined],
  ])('is preset to %s', (_name, left, slot) => {
    expect(defaultSlot(regain(FONT), book, NO_CASTS, left)).toBe(slot)
  })
})

/** Chromatic Orb, its damage on its own spending these with its Spend switch on. */
const orb = (spends: AloneSpend[]) =>
  chromaticOrb({ tableDamage: { ...chromaticOrb().tableDamage!, spends } })

describe('use-picker utils for a slot above a use’s own level, its own spent (item 139)', () => {
  /** A pool of slots of a level: a spell level's, or pact magic's. */
  const pool = (
    id: string,
    level: number | null,
    value: number,
    max = 2,
  ): SlotPool => ({ id, label: id, level, value, max })
  const mirror = (fields: Partial<SheetAction> = {}) =>
    sheetAction({
      id: 'mirror',
      name: 'Mirror Image',
      type: 'spell',
      level: 2,
      ...fields,
    })
  /** Wild Companion, its slot way spending this. */
  const companion = (spellSlot: SheetSlotSpend): SheetAction => {
    const action = wildCompanionAction()
    return { ...action, activity: { ...action.activity!, spellSlot } }
  }
  const ANY = [1, 2, 3, 4, 5, 6, 7, 8, 9]

  it.each<[string, SheetAction, SlotPool[] | null, string, string | undefined]>(
    [
      [
        'its own level spent, a higher chosen, asks',
        mirror(),
        [pool('spell2', 2, 0), pool('spell3', 3, 1)],
        'spell3',
        'spell3',
      ],
      [
        'one of its own level left asks nothing',
        mirror(),
        [pool('spell2', 2, 1), pool('spell3', 3, 1)],
        'spell3',
        undefined,
      ],
      [
        'its own level chosen asks nothing',
        mirror(),
        [pool('spell2', 2, 0), pool('spell3', 3, 1)],
        'spell2',
        undefined,
      ],
      [
        'no slots of its own level, only pact magic’s, asks nothing',
        mirror({ level: 1 }),
        [pool('pact', 3, 1)],
        'pact',
        undefined,
      ],
      [
        'pact magic’s of its own level spent, a higher spell slot chosen, asks',
        mirror(),
        [pool('pact', 2, 0), pool('spell3', 3, 1)],
        'spell3',
        'spell3',
      ],
      [
        'pact magic’s of its own level left asks nothing',
        mirror(),
        [pool('spell2', 2, 0), pool('pact', 2, 1), pool('spell3', 3, 1)],
        'spell3',
        undefined,
      ],
      [
        'a level an older module didn’t send asks nothing',
        mirror(),
        [pool('spell2', 2, 0), pool('pact', null, 1)],
        'pact',
        undefined,
      ],
      [
        'an activity that spends no slot asks nothing',
        mirror({ consumesSlot: false }),
        [pool('spell2', 2, 0), pool('spell3', 3, 1)],
        'spell3',
        undefined,
      ],
      [
        'a way spending two with one of its own level left asks',
        companion({ level: 1, amount: 2, levels: ANY }),
        [pool('spell1', 1, 1, 4), pool('spell2', 2, 2, 3)],
        'spell2',
        'spell2',
      ],
      [
        'a way spending two with two of its own level left asks nothing',
        companion({ level: 1, amount: 2, levels: ANY }),
        [pool('spell1', 1, 2, 4), pool('spell2', 2, 2, 3)],
        'spell2',
        undefined,
      ],
      [
        'a slot given back asks nothing',
        sheetAction({
          id: 'fontOfMagic',
          name: 'Font of Magic',
          activity: {
            ...utilityUse('fmRegain'),
            slotBack: { levels: [1, 2], costs: [2, 3] },
          },
        }),
        [pool('spell1', 1, 0, 4), pool('spell2', 2, 2, 3)],
        'spell2',
        undefined,
      ],
      [
        'a spell cast without slots asks nothing',
        mirror(),
        null,
        'spell3',
        undefined,
      ],
    ],
  )('raisedSlot: %s', (_, action, pools, slot, raised) => {
    expect(raisedSlot(action, pools, slot)?.id).toBe(raised)
  })

  it.each<[string, SheetAction, SlotPool, string, string]>([
    [
      'a spell slot',
      mirror(),
      pool('spell3', 3, 1),
      'Cast with a 3rd-level spell slot?',
      'No 2nd-level spell slots are left for Mirror Image. 1 of 2 left, 0 once it’s spent.',
    ],
    [
      'pact magic’s',
      mirror(),
      pool('pact', 3, 2),
      'Cast with a pact slot (3rd level)?',
      'No 2nd-level spell slots are left for Mirror Image. 2 of 2 left, 1 once it’s spent.',
    ],
    [
      'a feature’s, spending two',
      companion({ level: 1, amount: 2, levels: ANY }),
      pool('spell2', 2, 3, 3),
      'Use with a 2nd-level spell slot?',
      'No 1st-level spell slots are left for Wild Companion. 3 of 3 left, 1 once it’s spent.',
    ],
  ])('raisedWords: %s', (_, action, raised, title, body) => {
    expect(raisedWords(action, raised)).toEqual({ title, body })
  })

  /** Chromatic Orb's slots: none of the 1st left, one 2nd. */
  const book: SheetSpellSection[] = [
    {
      id: 'spell1',
      label: '1st Level',
      slots: { value: 0, max: 2, level: 1 },
      spells: [sheetSpell({ id: 'orb', name: 'Chromatic Orb' })],
    },
    {
      id: 'spell2',
      label: '2nd Level',
      slots: { value: 1, max: 2, level: 2 },
      spells: [],
    },
  ]
  it.each<[string, Picking, Picked, string | undefined]>([
    [
      'an attack with a higher slot asks',
      {
        kind: 'attack',
        action: orb([]),
        request: { label: 'Orb', modifier: 5 },
      },
      { targets: [], slot: 'spell2' },
      'spell2',
    ],
    [
      'damage on its own spending its slot asks',
      { kind: 'alone', action: orb(['slot']), healing: false, choice: {} },
      { targets: [], slot: 'spell2', consume: true },
      'spell2',
    ],
    [
      'damage on its own spending nothing asks nothing',
      { kind: 'alone', action: orb(['slot']), healing: false, choice: {} },
      { targets: [], slot: 'spell2' },
      undefined,
    ],
    [
      'damage on its own spending no slot asks nothing',
      { kind: 'alone', action: orb(['uses']), healing: false, choice: {} },
      { targets: [], slot: 'spell2', consume: true },
      undefined,
    ],
    [
      'a feature’s slot way with a higher slot, its own level spent, asks',
      { kind: 'use', action: companion({ level: 1, amount: 1, levels: ANY }) },
      { targets: [], slot: 'spell2' },
      'spell2',
    ],
  ])('raisedPick: %s', (_, picking, picked, raised) => {
    expect(raisedPick(picking, book, picked)?.id).toBe(raised)
  })
})

/** A homebrew use marked so, at one creature, and a combat with two to pick. */
const command = sheetAction({
  id: 'order',
  name: 'Command',
  type: 'spell',
  level: 1,
  activity: {
    id: 'ord',
    type: 'order',
    inFoundry: true,
    targets: {
      self: false,
      area: false,
      count: 1,
      perLevel: null,
      affects: 'creature',
    },
  },
})
const commandFight: TableCombat = {
  id: 'cmbt1',
  name: null,
  underWay: true,
  active: true,
  round: 1,
  combatants: foes('a', 'b'),
}
/** The same combat, with the character in it too. */
const commandFightWithMe: TableCombat = {
  ...commandFight,
  combatants: [
    ...commandFight.combatants,
    { id: 'me', name: 'Thorin', initiative: 12, defeated: false, side: 'me' },
  ],
}

/** Whom `command` is made at, where the game takes targets, in `commandFight` or as `at` says. */
const markedWhom = (asIsTargets?: boolean, at: { combat?: TableCombat } = {}) =>
  whomOf({
    picking: { kind: 'use', action: command },
    combat: commandFight,
    areas: true,
    selfTargets: false,
    targetless: false,
    moreTargets: true,
    asIsTargets,
    helpful: false,
    base: 1,
    castAt: 1,
    ...at,
  })

// Module 0.61.0 (item 174): a spell the app can't use itself, cast from here and finished from its
// card in Foundry, by the seat (Q12); at the player's targets where the game takes them.
describe('use-picker utils for a use finished in Foundry, from module 0.61.0', () => {
  it.each<[SeatRole, string]>([
    ['player', 'Your Gamemaster finishes it in Foundry from the card.'],
    ['gm', 'You finish it in Foundry from the card.'],
  ])('says at the %s’s seat: %s', (role, line) => {
    expect(finishLine(role)).toBe(line)
  })

  it('lists the combat to tap one in where the game takes the targets, and no one where it doesn’t', () => {
    expect(markedWhom(true)).toMatchObject({ kind: 'tap' })
    const none = markedWhom()
    expect(none).toMatchObject({ kind: 'use', verb: 'Cast' })
    expect(none).not.toHaveProperty('untargeted')
  })

  it('says out of a combat why no one is listed where the game takes the targets, and nothing where it doesn’t', () => {
    expect(markedWhom(true, { combat: undefined })).toEqual({
      kind: 'use',
      verb: 'Cast',
      untargeted: 'No encounter, so there’s no one to target.',
    })
    expect(markedWhom(false, { combat: undefined })).toEqual({
      kind: 'use',
      verb: 'Cast',
    })
  })

  // Its user too, as Self, as any use of its targets that doesn't harm enemies alone offers them:
  // their combatant, after the rest, in a combat; else `SELF`, where the game makes a use at them.
  it.each([
    [true, ['a', 'b', 'me']],
    [false, []],
  ])(
    'with the game taking the targets %s, lists its user in a combat after the rest: %j',
    (asIsTargets, ids) => {
      expect(
        targetsFor(command, commandFightWithMe, false, asIsTargets).map(
          ({ id }) => id,
        ),
      ).toEqual(ids)
    },
  )

  it.each([
    [true, 'Self', SELF],
    [false, 'no one', undefined],
  ])(
    'with the game taking the targets %s, makes it at %s out of a combat, where the game makes a use at its user',
    (asIsTargets, _name, self) => {
      expect(selfTarget(command, undefined, true, asIsTargets)).toBe(self)
    },
  )

  it.each([
    [true, true],
    [false, false],
  ])(
    'with the game taking the targets %s, asks whom at in a combat: %s',
    (asIsTargets, said) => {
      expect(
        asks(
          using(command),
          commandFight,
          sheet.spells,
          NO_CASTS,
          false,
          false,
          asIsTargets,
        ),
      ).toBe(said)
    },
  )
})

/**
 * A transformation used as it is, at `count` creatures, said to be made only at someone where
 * `someone`: a feature's here, so that nothing but the mark asks. The module marks only a spell's
 * so, Midi-QOL's own, as the integration case's Shape of the Bear is.
 */
const markedShape = (someone: boolean, count = 1) =>
  sheetAction({
    id: 'shape',
    name: 'Shape of the Wolf',
    activity: {
      id: 'shp',
      type: 'transform',
      inFoundry: true,
      targets: {
        self: false,
        area: false,
        count,
        perLevel: null,
        affects: 'creature',
        ...(someone && { someone: true as const }),
      },
    },
  })

// Module 0.62.0 (item 182): a transformation Midi-QOL makes only at its targets, used as it is and
// finished in Foundry, whose sheet says so (`someone`), as it has no `transform` to say it by.
describe('use-picker utils for a use finished in Foundry that needs someone, from module 0.62.0', () => {
  /** Whom it's made at where the game takes the targets, `someone` read as the picker reads it. */
  const whom = (action: SheetAction, combat?: TableCombat) =>
    whomOf({
      picking: { kind: 'use', action },
      combat,
      areas: true,
      selfTargets: false,
      targetless: false,
      moreTargets: true,
      asIsTargets: true,
      helpful: false,
      base: null,
      castAt: null,
      someone: someoneOf(
        transformOf(action.activity),
        action.activity?.targets,
      ),
    })

  // Marked, it offers no "No target" to tap, holds a tick list while none is ticked, and with no
  // one listed holds its button, saying why; unmarked, it's made at no one as any use may be.
  it.each<[string, number, TableCombat | undefined, Partial<Whom>]>([
    ['in a combat, one to tap', 1, commandFight, { kind: 'tap' }],
    ['in a combat, more to tick', 2, commandFight, { kind: 'tick' }],
    [
      'out of a combat, no one listed',
      1,
      undefined,
      {
        kind: 'use',
        untargeted: 'No encounter, so there’s no one to target.',
      },
    ],
  ])(
    'must be made at someone, %s, only where marked',
    (_name, count, combat, said) => {
      expect(whom(markedShape(true, count), combat)).toMatchObject({
        ...said,
        someone: true,
      })
      const unmarked = whom(markedShape(false, count), combat)
      expect(unmarked).toMatchObject(said)
      expect(unmarked).not.toHaveProperty('someone')
    },
  )

  it.each([
    [true, true],
    [false, false],
  ])(
    'marked %s, with no levels or slots, asks out of a combat: %s',
    (someone, said) => {
      expect(
        asks(
          using(markedShape(someone)),
          undefined,
          sheet.spells,
          NO_CASTS,
          false,
          false,
          true,
        ),
      ).toBe(said)
    },
  )
})

// Module 0.61.0 (Q2): a held spell's later parts, used at the level it was cast at, no slot spent.
describe('use-picker utils for a held spell’s later parts, from module 0.61.0', () => {
  it.each([
    [3, 'As cast at the 3rd level · no slot spent'],
    [4, 'As cast at the 4th level · no slot spent'],
  ])('says of one held at the level %i: %s', (level, line) => {
    expect(heldLine(level)).toBe(line)
  })

  it('offers no slot, or level of a spell an item casts, to one held, as it does to one spending none', () => {
    const hex = sheetAction({
      id: 'hex',
      name: 'Hex',
      type: 'spell',
      level: 1,
      consumesSlot: false,
    })
    const spellbook: SheetSpellSection[] = [
      {
        id: 'spell1',
        label: '1st Level',
        slots: { value: 1, max: 2, level: 1 },
        spells: [sheetSpell({ id: 'hex', name: 'Hex' })],
      },
      {
        id: 'spell3',
        label: '3rd Level',
        slots: { value: 1, max: 1, level: 3 },
        spells: [],
      },
    ]
    const poolsOf = (action: SheetAction) =>
      choicesOf(using(action), spellbook, NO_CASTS).pools.map(({ id }) => id)
    expect(poolsOf(hex)).toEqual(['spell1', 'spell3'])
    expect(poolsOf({ ...hex, heldAt: 3 })).toEqual([])
    const [wand] = castingSheet().actions[0].actions
    const free = { ...wand, consumesSlot: false }
    expect(choicesOf(using(free), [], NO_CASTS).levels).toHaveLength(3)
    expect(
      choicesOf(using({ ...free, heldAt: 2 }), [], NO_CASTS),
    ).toMatchObject({
      pools: [],
      levels: [],
    })
  })

  // Item 181: its damage on its own, rolled at the level held, offers no slot either.
  it('offers no slot to damage on its own of one held, though its plan offers levels', () => {
    // Burning Hands as a later part whose plan offers its levels, spending no slot.
    const later = burningHandsAction({
      consumesSlot: false,
      tableDamage: { ...burningHandsAction().tableDamage!, spends: [] },
    })
    expect(
      aloneChoicesOf(later, aloneSpells()).pools.map(({ id }) => id),
    ).toEqual(['spell1', 'spell2'])
    expect(
      aloneChoicesOf({ ...later, heldAt: 2 }, aloneSpells()).pools,
    ).toEqual([])
  })

  // Nor is one picked before the player picks, nor named by the Spend switch, even where its plan
  // says its use spends a slot, which no module sends of one held.
  it('picks no slot for damage on its own of one held, and its Spend switch names none', () => {
    const hands = burningHandsAction({ consumesSlot: false })
    const held = { ...hands, heldAt: 2 }
    const spendOf = (action: SheetAction) =>
      spendLabel(action, aloneSpells(), alonePicksOf(action, aloneSpells()))
    expect(alonePicksOf(hands, aloneSpells())).toEqual({ slot: 'spell1' })
    expect(spendOf(hands)).toBe('Spend a 1st-level spell slot')
    expect(alonePicksOf(held, aloneSpells())).toEqual({})
    expect(spendOf(held)).toBeUndefined()
  })
})

describe('use-picker utils for the area check, from module 0.61.0 (item 175)', () => {
  const fireball = sheetAction({
    id: 'fireball',
    name: 'Fireball',
    type: 'spell',
    level: 3,
    activity: {
      id: 'fireballSave',
      type: 'save',
      targets: {
        self: false,
        area: true,
        count: null,
        perLevel: null,
        affects: 'creature',
      },
    },
  })
  const cast = using(fireball)
  /** An area attack, its attack made at each it catches, as Acid Spray's. */
  const spray = attack(
    sheetAction({
      id: 'spray',
      name: 'Acid Spray',
      attackId: 'spray',
      toHit: 5,
      attackArea: { count: null, perLevel: null, affects: 'creature' },
    }),
  )
  /**
   * An area spell of a kind the app can't use itself, cast from here as it is and finished from its
   * card in Foundry (item 174), ticked at where the game takes its targets (`asIsTargets`).
   */
  const asIs = using({
    ...fireball,
    activity: { ...fireball.activity!, type: 'blast', inFoundry: true },
  })
  /** An area's tick list, or with `area` false one at a count. */
  const ticks = (area: boolean): Whom => ({
    kind: 'tick',
    targets: foes('a', 'b'),
    area,
    most: 20,
    level: 3,
    soft: false,
    spell: true,
    verb: 'Cast at',
    helps: false,
  })
  const tap: Whom = { kind: 'tap', lead: 'Tap who to target.', sections: [] }

  it.each<[string, Whom, boolean, Picking, SeatRole, string | undefined]>([
    [
      'an area’s tick list, at the player’s seat',
      ticks(true),
      true,
      cast,
      'player',
      'Your Gamemaster can check in Foundry who the area catches.',
    ],
    [
      'an area’s tick list, at the Gamemaster’s seat',
      ticks(true),
      true,
      cast,
      'gm',
      'You can check in Foundry who the area catches.',
    ],
    [
      'an area attack’s tick list, at the player’s seat',
      ticks(true),
      true,
      spray,
      'player',
      'Your Gamemaster can check in Foundry who the area catches.',
    ],
    [
      'nothing where the game draws no Place area',
      ticks(true),
      false,
      cast,
      'player',
      undefined,
    ],
    [
      'nothing for a tick list with no area',
      ticks(false),
      true,
      cast,
      'player',
      undefined,
    ],
    ['nothing for a tap list', tap, true, cast, 'gm', undefined],
    [
      'nothing for a use cast from here as it is, finished from its card',
      ticks(true),
      true,
      asIs,
      'player',
      undefined,
    ],
    // Its card keeps Place Measured Template whatever its kind, though the Gamemaster transforms
    // from it rather than finishing it there (`finishedFromCard`).
    [
      'nothing for a transformation cast from here as it is',
      ticks(true),
      true,
      using({
        ...fireball,
        activity: { ...fireball.activity!, type: 'transform', inFoundry: true },
      }),
      'player',
      undefined,
    ],
  ])('says %s', (_, whom, areaCheck, picking, role, line) => {
    expect(areaCheckLine(whom, areaCheck, picking, role)).toBe(line)
  })
})
