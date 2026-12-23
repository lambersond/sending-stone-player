import {
  atOnceOf,
  needsCreature,
  offeredTransforms,
  someoneOf,
  transformChoiceOf,
  transformChoosable,
  transformLabelAt,
  transformLabels,
  transformOf,
  transformUsableAt,
} from './transforms'
import {
  summonUse,
  transformProfile,
  transformUse,
} from '@/mocks/sending-stone'
import type { SheetTransform, SheetUseTargets } from '@/types/sending-stone'

const cr = (value: string) => `Challenge Rating of ${value} or lower`

/** Shapes of the Pack's first two ways, as the module sends them: the horse from the 3rd. */
const pack = [
  transformProfile('packWolf0000000', 'Wolf'),
  transformProfile('packHorse000000', 'Riding Horse', { min: 3 }),
]

/** Polymorph's one way, written otherwise at the 5th. */
const polymorph = transformProfile('polymorphCr00000', cr('4'), {
  higher: [{ level: 5, name: cr('5') }],
})

describe('utils/transforms', () => {
  it('reads a transformation with a choice, and nothing of any other use', () => {
    const use = transformUse('t', { profiles: pack })
    expect(transformOf(use)).toEqual({ profiles: pack })
    expect(transformOf(summonUse('s'))).toBeUndefined()
    expect(transformOf({ ...use, transform: undefined })).toBeUndefined()
    expect(transformOf(null)).toBeUndefined()
  })

  it.each<[string, number | null, string[]]>([
    ['below the level a way is offered from', 2, ['Wolf']],
    ['at it', 3, ['Wolf', 'Riding Horse']],
    ['above it', 6, ['Wolf', 'Riding Horse']],
    ['at a level not known', null, ['Wolf']],
  ])('offers its ways %s', (_name, level, names) => {
    expect(
      offeredTransforms({ profiles: pack }, level).map(({ name }) => name),
    ).toEqual(names)
  })

  it.each<[number | null, string]>([
    [4, cr('4')],
    [5, cr('5')],
    [6, cr('4')],
    [null, cr('4')],
  ])('labels a way at the %p as dnd5e does there: %s', (level, label) => {
    expect(transformLabelAt(polymorph, level)).toBe(label)
    expect(transformLabels([polymorph, pack[0]], level)).toEqual([
      label,
      'Wolf',
    ])
  })

  it('asks for the creature only where one was chosen', () => {
    expect(
      transformChoiceOf('polymorphCr00000', 'Compendium.a.b.Actor.c'),
    ).toEqual({
      profile: 'polymorphCr00000',
      creature: 'Compendium.a.b.Actor.c',
    })
    expect(transformChoiceOf('packWolf0000000')).toEqual({
      profile: 'packWolf0000000',
    })
    expect(transformChoiceOf('packWolf0000000', '')).toEqual({
      profile: 'packWolf0000000',
    })
  })

  // Where its player chooses the creature (`choosable`) and the game transforms them as it's cast
  // (`atOnce`), the creature is needed before it's cast: cast from the seat its player chooses it
  // at, and used in Foundry from any other.
  it.each<[string, SheetTransform | undefined, boolean, boolean, boolean]>([
    ['none', undefined, false, false, false],
    ['a set way, from the card', { profiles: pack }, false, false, false],
    [
      'one by Challenge Rating, from the card',
      { profiles: [polymorph], choosable: true },
      true,
      false,
      false,
    ],
    [
      'a set way, as it’s cast',
      { profiles: pack, atOnce: true },
      false,
      true,
      false,
    ],
    [
      'one by Challenge Rating, as it’s cast',
      { profiles: [polymorph], choosable: true, atOnce: true },
      true,
      true,
      true,
    ],
  ])('reads %s', (_name, transform, choosable, atOnce, needed) => {
    expect(transformChoosable(transform)).toBe(choosable)
    expect(atOnceOf(transform)).toBe(atOnce)
    expect(needsCreature(transform)).toBe(needed)
    expect(transformUsableAt(transform, true)).toBe(true)
    expect(transformUsableAt(transform, false)).toBe(!needed)
  })

  // A use must be made at someone where the game transforms them as it's cast (`atOnce`), or from
  // module 0.62.0 where a use finished in Foundry says the game makes it only at someone
  // (`someone`), as Midi-QOL's own transformations, which have no `transform`.
  it.each<
    [
      string,
      SheetTransform | undefined,
      Pick<SheetUseTargets, 'someone'> | undefined,
      boolean,
    ]
  >([
    ['as it’s cast alone', { profiles: pack, atOnce: true }, {}, true],
    ['marked alone', undefined, { someone: true }, true],
    ['both', { profiles: pack, atOnce: true }, { someone: true }, true],
    ['neither', { profiles: pack }, {}, false],
    ['no transform, nor targets', undefined, undefined, false],
  ])(
    'says whether it’s made at someone: %s',
    (_name, transform, targets, someone) => {
      expect(someoneOf(transform, targets)).toBe(someone)
    },
  )
})
