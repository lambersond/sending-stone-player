import {
  asks,
  heldNote,
  heldOf,
  leadFor,
  saidLevel,
  summonLine,
  summonPicks,
  tapLead,
} from './utils'
import { summonProfile, summoningSheet } from '@/mocks/sending-stone'
import { sheetActions } from '@/utils/sheet-actions'
import type { Picking } from './types'
import type { SheetAction, SheetUse } from '@/types/sending-stone'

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

  it.each<
    [
      string,
      Parameters<typeof heldOf>[0],
      number | null,
      number | null,
      ReturnType<typeof heldOf>,
    ]
  >([
    [
      'one used on its user',
      { self: true, count: 3, perLevel: null },
      1,
      2,
      undefined,
    ],
    ['a count with no limit', { count: null, perLevel: null }, 1, 2, undefined],
    ['one target', { count: 1, perLevel: null }, 1, 2, undefined],
    ['a count that grows', { count: 3, perLevel: 1 }, 1, 2, undefined],
    [
      'anything but a spell',
      { count: 3, perLevel: null },
      null,
      null,
      undefined,
    ],
    ['a cantrip', { count: 3, perLevel: null }, 0, 0, undefined],
    ['its own level', { count: 3, perLevel: null }, 1, 1, undefined],
    ['below its own level', { count: 3, perLevel: null }, 2, 1, undefined],
    [
      'no level to be cast at',
      { count: 3, perLevel: null },
      1,
      null,
      undefined,
    ],
    [
      'three cast higher',
      { count: 3, perLevel: null },
      1,
      2,
      { count: 3, level: 1 },
    ],
    // A spell an item casts, above the level it casts it at by default.
    [
      'an item’s cast higher',
      { count: 2, perLevel: null },
      2,
      3,
      { count: 2, level: 2 },
    ],
  ])('holds the count for %s', (_name, given, base, castAt, held) => {
    expect(heldOf(given, base, castAt)).toEqual(held)
  })

  it.each<[number, number, 'player' | 'gm', string]>([
    [
      3,
      1,
      'player',
      'In Foundry this spell takes 3 targets at every level. If casting it higher should add targets, your Gamemaster can write its target count as a formula of its level, such as @item.level + 2.',
    ],
    [
      3,
      1,
      'gm',
      'In Foundry this spell takes 3 targets at every level. If casting it higher should add targets, you can write its target count as a formula of its level, such as @item.level + 2.',
    ],
    [
      2,
      2,
      'player',
      'In Foundry this spell takes 2 targets at every level. If casting it higher should add targets, your Gamemaster can write its target count as a formula of its level, such as @item.level.',
    ],
    [
      2,
      3,
      'gm',
      'In Foundry this spell takes 2 targets at every level. If casting it higher should add targets, you can write its target count as a formula of its level, such as @item.level - 1.',
    ],
  ])(
    'says %i targets held at level %i, at the %s seat',
    (count, level, role, note) => {
      expect(heldNote({ count, level }, role)).toBe(note)
    },
  )
})
