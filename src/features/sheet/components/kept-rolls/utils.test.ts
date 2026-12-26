import { otherActivities } from '../action-entry/utils'
import { keptRolls, laterRollOf, spellCastOf, startsAt } from './utils'
import { usedBy } from '@/mocks/alone'
import {
  activityOf,
  bookOf,
  dealing,
  FREE,
  heroism,
  spellOf,
} from '@/mocks/later-rolls'
import { characterSheet, sheetAction } from '@/mocks/sending-stone'
import { castIndex } from '@/utils/casts'
import { spellAction } from '@/utils/sheet-actions'
import type { KeptRoll } from './types'
import type { LocalUse, SpellCast, TableRollState } from '@/types/roll'
import type {
  SheetAction,
  SheetActivity,
  SheetCast,
  SheetConcentrationEffect,
  SheetSpell,
} from '@/types/sending-stone'

/** An activity of an item's pressed, as its row, or a favorite of it, has it. */
const press = (item: string, activity: string) =>
  sheetAction({
    id: item,
    name: 'Pressed',
    activity: usedBy(activity, 'save'),
  })

/** A held spell's activity after its first, as the module sends each at the level held. */
const at = (level: number) => ({ ...FREE, heldAt: level })
/** What the sheet says a spell is held at, and which of its later rolls spend a slot otherwise. */
const heldAt = (
  level: number,
  spendsSlot: string[] = [],
): Partial<SheetConcentrationEffect> => ({ level, spendsSlot })
/** A spell that takes concentration, held or not. */
const held = (
  name: string,
  activities: SheetActivity[],
  fields: Partial<SheetSpell> = {},
) => spellOf('spell', name, activities, { concentration: true, ...fields })

const moonbeam = held(
  'Moonbeam',
  [
    activityOf(
      'cast',
      'Cast',
      'save',
      dealing('2d10', 'Radiant', { 3: '3d10' }),
    ),
  ],
  { level: 2 },
)
/** Wall of Fire held at the 4th: its Damage free by its own data, its Create Ring but for that. */
const wallOfFire = held(
  'Wall of Fire',
  [
    activityOf('line', 'Cast', 'save', dealing('5d8', 'Fire')),
    activityOf('ring', 'Create Ring', 'save', {
      ...at(4),
      ...dealing('5d8', 'Fire'),
    }),
    activityOf('burn', 'Damage', 'damage', {
      ...at(4),
      ...dealing('5d8', 'Fire'),
    }),
  ],
  { level: 4 },
)
/** Fire Shield, which takes no concentration, and its damage to whoever hits its caster. */
const fireShield = spellOf(
  'shield',
  'Fire Shield',
  [
    activityOf('cast', 'Cast', 'utility'),
    activityOf('burst', 'Shield Retaliation Damage', 'damage', {
      ...FREE,
      ...dealing('2d8', 'Cold'),
    }),
  ],
  { level: 4 },
)

const explosion = (id: string, formula: string) =>
  activityOf(id, 'Shard Explosion', 'save', {
    ...FREE,
    ...dealing(formula, 'Cold'),
  })
/** Ice Knife, which takes no concentration, with a roll more than a row keeps. */
const iceKnife = (fields: Partial<SheetSpell>) =>
  spellOf(
    'knife',
    'Ice Knife',
    [
      activityOf('throw', 'Cast', 'attack', dealing('1d10', 'Piercing')),
      explosion('burst', '2d6'),
      activityOf('second', 'Second Throw', 'attack', FREE),
      explosion('third', '2d8'),
    ],
    fields,
  )

/**
 * The slot this activity of Ice Knife starts at, the spell cast with a 3rd-level slot; or where
 * another spell was used after it, that one.
 */
const starts = (
  key: string,
  { last = 'knife', ...fields }: Partial<SheetSpell> & { last?: string } = {},
) => {
  const spells = bookOf([iceKnife(fields)])
  const knife = spellAction(iceKnife(fields))!
  const other = otherActivities(knife, spells).find(
    ({ activity }) => activity.id === key,
  )
  return startsAt(other?.action ?? knife, spells, {
    spell: last,
    slot: 'spell3',
  })
}

/** What this device sends to the game: uses, damage on its own too, or nothing. */
type Sends = 'uses' | 'alone' | 'nothing'
type Rolls = Parameters<typeof keptRolls>[3]

/** Rolls kept and left, each by its name and dice. */
const said = (rolls: KeptRoll[]) =>
  rolls.map(roll => {
    const [part] = 'target' in roll ? [roll.target] : roll.activity.damage
    return [roll.name, part?.formula].filter(Boolean).join(' ')
  })
/** This row's rolls, those it keeps and those it leaves folded away, with these spells there. */
const rollsOf = (
  action: SheetAction,
  spells: SheetSpell[],
  {
    held: effect,
    sends = 'uses',
    ...rolls
  }: Partial<Rolls> & {
    held?: Partial<SheetConcentrationEffect>
    sends?: Sends
  } = {},
  items: SheetAction[] = [],
) => {
  const spellbook = bookOf(spells)
  return keptRolls(
    action,
    otherActivities(action, spellbook),
    {
      spellbook,
      casts: castIndex(
        characterSheet({
          actions: [{ id: 'action', label: 'Actions', actions: items }],
        }),
      ),
      held: new Map(
        effect
          ? [['spell', { id: 'effect', name: 'It', item: 'spell', ...effect }]]
          : [],
      ),
      ...(sends !== 'nothing' && {
        use: { onUse: jest.fn(), sendsAlone: sends === 'alone' },
      }),
      damage: {
        onRoll: jest.fn(),
        onMenu: jest.fn(),
        menuOf: jest.fn(),
        goesAlone: ({ alone }) =>
          (sends === 'alone' || (sends === 'uses' && !!alone?.free)) &&
          !!alone?.plan,
        owes: () => false,
        asksKind: () => false,
      },
    },
    { takesDamage: true, closed: new Set(), ...rolls },
  )
}
/** The same, each roll by its name and dice. */
const keeps = (...given: Parameters<typeof rollsOf>) => {
  const { kept, rest } = rollsOf(...given)
  return { kept: said(kept), rest: said(rest) }
}
/** What a spell's own row keeps. */
const row = (spell: SheetSpell, options?: Parameters<typeof keeps>[2]) =>
  keeps(spellAction(spell)!, [spell], options)

describe('features/sheet/components/kept-rolls/utils', () => {
  describe('laterRollOf', () => {
    /** What a press on a spell's later activity is, both as the sheet says them. */
    const pressed = (
      later: Partial<SheetActivity>,
      spell: Partial<SheetSpell>,
      [item, activity] = ['spell', 'later'],
    ) =>
      laterRollOf(
        press(item, activity),
        bookOf([
          spellOf(
            'spell',
            'Spell',
            [
              activityOf('first', 'Cast', 'save', {
                ...FREE,
                ...dealing('5d8', 'Fire'),
              }),
              activityOf('later', 'Later', 'save', { ...FREE, ...later }),
            ],
            spell,
          ),
        ]),
      )
    const fire = dealing('5d8', 'Fire')
    const spending = (amount: number | null) => ({
      ...fire,
      activity: {
        ...usedBy('later', 'save'),
        spends: [{ counter: { item: 'spell' }, amount }],
      },
    })
    const staff = { castFrom: { id: 'staff', name: 'Staff of Fire' } }

    it.each<[string, Partial<SheetActivity>, Partial<SheetSpell>]>([
      ['damage that spends no slot', fire, {}],
      ['a formula', { rollFormula: { formula: '1d4', name: null } }, {}],
      ['a cantrip’s', { ...fire, consumesSlot: undefined }, { level: 0 }],
      ['one of an item’s copy that says it spends nothing', fire, staff],
      ['one whose cost comes to none', spending(0), {}],
    ])('is %s', (_, later, spell) => {
      expect(pressed(later, spell)).toEqual({
        item: 'spell',
        activity: 'later',
      })
    })

    it.each<[string, Partial<SheetActivity>, Partial<SheetSpell>]>([
      ['one that rolls nothing, as Hex’s Curse New Creature', {}, {}],
      [
        'another way to cast it, for a slot, as Wall of Fire’s Create Ring',
        { ...fire, consumesSlot: undefined },
        {},
      ],
      [
        'one of an item’s copy that casts it from the item again',
        { ...fire, consumesSlot: undefined },
        staff,
      ],
      [
        'a free casting',
        { ...fire, forward: { charges: 1, short: false } },
        {},
      ],
      ['one that spends a use', spending(1), {}],
      ['one whose cost can’t be counted', spending(null), {}],
      [
        'one that spends Hit Dice, which only its plan says',
        {
          ...fire,
          tableDamage: { ...fire.tableDamage!, spends: ['uses' as const] },
        },
        {},
      ],
      [
        'one used only in Foundry',
        { ...fire, type: 'transform', activity: null },
        {},
      ],
    ])('isn’t %s', (_, later, spell) => {
      expect(pressed(later, spell)).toBeUndefined()
    })

    it('isn’t what casts the spell, nor anything of another item', () => {
      expect(pressed(fire, {}, ['spell', 'first'])).toBeUndefined()
      expect(pressed(fire, {}, ['feature', 'later'])).toBeUndefined()
    })
  })

  describe('keptRolls', () => {
    it.each<
      [
        string,
        SheetSpell,
        Partial<SheetConcentrationEffect>,
        string[],
        string[],
      ]
    >([
      [
        'its free later roll, never another way to cast it',
        wallOfFire,
        heldAt(4, ['ring']),
        ['Damage 5d8'],
        ['Create Ring 5d8'],
      ],
      [
        'its own damage again where it has no later roll, dealt each turn or once',
        moonbeam,
        heldAt(2),
        ['Damage again 2d10'],
        [],
      ],
      [
        'its own at the level it’s held at',
        moonbeam,
        heldAt(3),
        ['Damage again 3d10'],
        [],
      ],
      [
        'its own healing, a number alone too, as the 2024 Heroism’s',
        { ...heroism, id: 'spell' },
        heldAt(1),
        ['Healing again 4'],
        [],
      ],
      [
        'no number alone from an older module, which would refuse it',
        { ...heroism, id: 'spell' },
        {},
        [],
        [],
      ],
      [
        'nothing the game doesn’t plan, as before module 0.36.0',
        held('Aura of Vitality', [
          activityOf('cast', 'Cast', 'heal', {
            damage: [{ formula: '2d6', type: 'Healing', healing: true }],
          }),
        ]),
        {},
        [],
        [],
      ],
      [
        'its own, then what’s free only while it’s held',
        held('Call Lightning', [
          activityOf('cast', 'Cast', 'save', dealing('3d10', 'Lightning')),
          activityOf('storm', 'Damage', 'damage', {
            ...at(1),
            ...dealing('4d10', 'Lightning'),
          }),
        ]),
        heldAt(1, ['storm']),
        ['Damage again 3d10', 'Damage 4d10'],
        [],
      ],
      [
        'its own alone from an older module, whose later rolls all may cast it, the same dice once',
        wallOfFire,
        {},
        ['Damage again 5d8'],
        ['Create Ring 5d8', 'Damage 5d8'],
      ],
      [
        'its own, never a later roll that spends a use',
        held('Tsunami', [
          activityOf('cast', 'Cast', 'save', dealing('6d10', 'Bludgeoning')),
          activityOf('later', 'Later Turns', 'save', {
            ...at(1),
            ...dealing('5d10', 'Bludgeoning'),
            activity: {
              ...usedBy('later', 'save'),
              spends: [{ counter: { item: 'spell' }, amount: 1 }],
            },
          }),
        ]),
        heldAt(1),
        ['Damage again 6d10'],
        ['Later Turns 5d10'],
      ],
      [
        'any spell’s, by no name, and nothing that rolls nothing',
        held('Homebrew Beam', [
          activityOf('cast', 'Cast', 'utility'),
          activityOf('curse', 'Move It', 'utility', at(1)),
          activityOf('burn', 'Burn', 'save', {
            ...at(1),
            ...dealing('2d10', 'Radiant'),
          }),
        ]),
        heldAt(1),
        ['Burn 2d10'],
        ['Move It'],
      ],
      [
        'two at most, the same dice and kind once',
        held('Storm of Vengeance', [
          activityOf('cast', 'Cast', 'save', dealing('2d6', 'Thunder')),
          ...(
            [
              ['acid', 'Acid Rain', '4d6', 'Acid'],
              ['drip', 'More Rain', '4d6', 'Acid'],
              ['bolts', 'Hot Rain', '4d6', 'Fire'],
              ['hail', 'Hailstones', '2d6', 'Bludgeoning'],
            ] as const
          ).map(([id, name, formula, type]) =>
            activityOf(id, name, 'damage', {
              ...at(1),
              ...dealing(formula, type),
            }),
          ),
        ]),
        heldAt(1),
        ['Acid Rain 4d6', 'Hot Rain 4d6'],
        ['More Rain 4d6', 'Hailstones 2d6'],
      ],
      [
        'two at most, its own again among them',
        held('Homebrew Storm', [
          activityOf('cast', 'Cast', 'save', dealing('2d6', 'Thunder')),
          ...['3d6', '4d6'].map((formula, turn) =>
            activityOf(`turn${turn}`, `Turn ${turn + 2}`, 'save', {
              ...at(1),
              ...dealing(formula, 'Cold'),
            }),
          ),
        ]),
        heldAt(1, ['turn0', 'turn1']),
        ['Damage again 2d6', 'Turn 2 3d6'],
        ['Turn 3 4d6'],
      ],
      [
        'a later attack, though its dice are those of damage before it',
        held('Flame Blade', [
          activityOf('cast', 'Cast', 'utility'),
          activityOf('burn', 'Burn', 'damage', {
            ...at(1),
            ...dealing('3d6', 'Fire'),
          }),
          activityOf('swing', 'Attack', 'attack', {
            ...at(1),
            ...dealing('3d6', 'Fire'),
          }),
        ]),
        heldAt(1),
        ['Burn 3d6', 'Attack 3d6'],
        [],
      ],
      [
        'nothing of an attack’s own, which would cast it again, though it’s held higher',
        held('Vampiric Touch', [
          activityOf(
            'cast',
            'Cast',
            'attack',
            dealing('3d6', 'Necrotic', { 2: '4d6' }),
          ),
        ]),
        heldAt(2),
        [],
        [],
      ],
    ])('keeps %s', (_, spell, effect, kept, rest) => {
      expect(row(spell, { held: effect })).toEqual({ kept, rest })
    })

    it.each<[string, number]>([
      ['Radiant · no slot spent', 2],
      ['Radiant · nothing spent', 0],
    ])(
      'says beneath its own again “%s” of one of level %i',
      (detail, level) => {
        const spell = { ...moonbeam, level }
        const { kept } = rollsOf(spellAction(spell)!, [spell], { held: {} })
        expect(kept).toMatchObject([{ detail }])
      },
    )

    it('keeps nothing of a spell that takes concentration once it’s ended', () => {
      const cloudkill = held('Cloudkill', [
        activityOf('cast', 'Cast', 'save', dealing('5d8', 'Poison')),
        activityOf('later', 'Later Turns', 'save', {
          ...FREE,
          ...dealing('4d8', 'Poison'),
        }),
      ])
      expect(row(cloudkill, { made: { spell: 'spell' } }).kept).toEqual([])
    })

    it.each<[string, Sends, number, string[]]>([
      [
        'its own again beside a number that asks its level',
        'alone',
        2,
        ['Damage again 2d10'],
      ],
      ['nothing its number rolls as it is', 'nothing', 2, []],
      [
        'its own again at a level its number doesn’t roll',
        'nothing',
        3,
        ['Damage again 3d10'],
      ],
    ])('keeps %s', (_, sends, level, kept) => {
      expect(row(moonbeam, { sends, held: heldAt(level) }).kept).toEqual(kept)
    })

    it('leaves what repeats its own out with it, where its number rolls that', () => {
      expect(row(wallOfFire, { sends: 'nothing', held: {} })).toEqual({
        kept: [],
        rest: ['Create Ring 5d8', 'Damage 5d8'],
      })
    })

    // The Actions tab has a row for each kind of action it takes, with that kind's activities.
    it('draws in each row on the Actions tab what’s that row’s own of the whole spell', () => {
      const heat = activityOf('cast', 'Cast', 'damage', dealing('2d8', 'Fire'))
      const free = activityOf('reheat', 'Reheat', 'damage', {
        ...at(1),
        ...dealing('2d8', 'Cold'),
      })
      const heatMetal = held('Heat Metal', [heat, free])
      const first = { ...spellAction(heatMetal)!, activities: undefined }
      // Its later roll is the whole spell's, so its own damage isn't kept in this row's place.
      expect(keeps(first, [heatMetal], { held: heldAt(1) }).kept).toEqual([])

      // Led by a later roll, a row casts nothing, so it has nothing to roll again.
      const { activity, ...led } = spellAction(moonbeam)!
      const later = {
        ...led,
        activityName: 'Move the Beam',
        activity: { ...activity!, id: 'move' },
      }
      expect(keeps(later, [moonbeam], { held: heldAt(2) }).kept).toEqual([])
    })

    describe('an item’s spell', () => {
      const from = { castFrom: { id: 'staff', name: 'Staff of Fire' } }
      const cast: SheetCast = {
        level: 4,
        concentration: true,
        charges: 4,
        short: false,
      }
      /** A Cast of the staff's, of the spell whose copy this is. */
      const castOf = (
        id: string,
        name: string,
        fields: Partial<SheetCast>,
      ): SheetActivity => ({
        ...activityOf(`cast-${id}`, name, 'save'),
        type: 'cast',
        spellId: id,
        cast: { ...cast, ...fields },
      })
      /** A staff that leads with its attack, its Casts beneath it, this one of the spell. */
      const staff = (fields: Partial<SheetCast> = {}) =>
        sheetAction({
          id: 'staff',
          name: 'Staff of Fire',
          type: 'weapon',
          toHit: 5,
          attackId: 'strike',
          activities: [
            activityOf('strike', 'Strike', 'attack'),
            castOf('hands-copy', 'Burning Hands', {
              level: 1,
              concentration: false,
            }),
            castOf('spell', 'Wall of Fire', fields),
          ],
        })
      /** Wall of Fire's copy, its Damage free or it casting it from the staff again. */
      const copy = (burn: Partial<SheetActivity> = {}) => {
        const [line, ring, damage] = wallOfFire.activities!
        return held(
          'Wall of Fire',
          [
            line,
            { ...ring, consumesSlot: undefined, heldAt: undefined },
            { ...damage, heldAt: undefined, ...burn },
          ],
          { level: 4, ...from },
        )
      }
      const hands = spellOf(
        'hands-copy',
        'Burning Hands',
        [activityOf('cast', 'Cast', 'save', dealing('3d6', 'Fire'))],
        from,
      )

      it.each<[string, SheetSpell, Partial<SheetCast>, string[], string[]]>([
        [
          'its free later roll, never another way to cast it',
          copy(),
          {},
          ['Wall of Fire (Damage) 5d8'],
          ['Damage 5d8'],
        ],
        [
          'its own damage again, named for it, where it has no later roll',
          copy({ consumesSlot: undefined }),
          {},
          ['Wall of Fire (Damage again) 5d8'],
          ['Damage again 5d8'],
        ],
        [
          'nothing of its own, cast at a level the sheet doesn’t say',
          copy({ consumesSlot: undefined }),
          {
            levels: [4, 5].map(level => ({ level, charges: 4, short: false })),
          },
          [],
          [],
        ],
      ])(
        'keeps %s, alike in its item’s row and in its own on Spells',
        (_, spell, fields, inStaff, inOwn) => {
          const given = staff(fields)
          const spells = [hands, spell]
          const options = { held: {} }
          expect(keeps(given, spells, options, [given]).kept).toEqual(inStaff)
          expect(
            keeps(spellAction(spell)!, spells, options, [given]).kept,
          ).toEqual(inOwn)
        },
      )

      // Damage on its own is on, and the copy has no level to ask and nothing to spend.
      it('keeps nothing its own row’s number rolls on its own already', () => {
        const spell = copy({ consumesSlot: undefined })
        const { kept } = keeps(spellAction(spell)!, [spell], {
          held: {},
          sends: 'alone',
        })
        expect(kept).toEqual([])
      })
    })

    describe('of a spell with no concentration', () => {
      it.each<[string, SpellCast | undefined, string[]]>([
        [
          'its later roll while it’s the spell used last',
          { spell: 'shield' },
          ['Shield Retaliation Damage 2d8'],
        ],
        ['nothing once another is', { spell: 'spell' }, []],
        ['nothing where the page knows of no use', undefined, []],
      ])('keeps %s', (_, made, kept) => {
        expect(row(fireShield, { made }).kept).toEqual(kept)
      })

      it('keeps none of its own damage, as False Life’s healing', () => {
        const falseLife = spellOf('life', 'False Life', [
          activityOf(
            'cast',
            'Cast',
            'heal',
            dealing('2d4', 'Temporary Hit Points', {}, true),
          ),
        ])
        expect(row(falseLife, { made: { spell: 'life' } }).kept).toEqual([])
      })
    })

    describe('until its first roll is made', () => {
      const use: LocalUse = {
        kind: 'use',
        id: 'u1',
        label: 'Moonbeam',
        spell: true,
        at: 0,
      }
      const done: TableRollState = {
        status: 'done',
        requestId: 'req-1',
        cast: { spell: 'spell' },
      }
      const due: TableRollState = {
        ...done,
        damage: { critical: false, plannable: true, rolls: [] },
      }
      const damage = {
        kind: 'damage' as const,
        id: 'd1',
        label: 'Moonbeam damage',
        total: 11,
        critical: false,
        healing: false,
        parts: [],
        at: 0,
      }
      /** Whether Moonbeam, held, keeps its damage, its last use come to this. */
      const keepsIt = (last: Rolls['last'], takesDamage = true) =>
        row(moonbeam, { held: heldAt(2), last, takesDamage }).kept.length > 0

      it.each<[string, Rolls['last']]>([
        ['cast', { use, state: { ...done, status: 'rolling' } }],
        ['damage owed', { use, state: due }],
        [
          'damage on its way',
          {
            use,
            state: { ...due, damaged: true },
            after: { state: { status: 'rolling' }, damage },
          },
        ],
        [
          'dice in the air, though the game has answered them',
          {
            use,
            state: { ...due, damaged: true },
            after: { state: { status: 'done' } },
          },
        ],
        [
          'damage turned down, so owed again',
          {
            use,
            state: due,
            after: { state: { status: 'refused' }, damage },
          },
        ],
      ])('keeps nothing with its %s', (_, last) => {
        expect(keepsIt(last)).toBe(false)
      })

      it.each<[string, Rolls['last'], boolean]>([
        [
          'its damage is rolled and the game has answered it',
          {
            use,
            state: { ...due, damaged: true },
            after: { state: { status: 'done' }, damage },
          },
          true,
        ],
        ['its cast is made, which owes nothing', { use, state: done }, true],
        ['what it owes can’t be rolled here', { use, state: due }, false],
        [
          'another spell’s cast is on its way, of the same item or not',
          {
            use,
            state: { status: 'rolling', cast: { spell: 'hands-copy' } },
          },
          true,
        ],
        [
          'one of its own that casts nothing is on its way',
          {
            use: { ...use, spell: false },
            state: {
              ...done,
              status: 'rolling',
              source: { item: 'spell', activity: 'later' },
            },
          },
          true,
        ],
      ])('keeps its own once %s', (_, last, takesDamage) => {
        expect(keepsIt(last, takesDamage)).toBe(true)
      })

      it('keeps nothing with the damage owed of one said to spend no slot', () => {
        const beam = { ...dealing('2d10', 'Radiant'), ...FREE }
        const free = held(
          'Homebrew Beam',
          [activityOf('cast', 'Cast', 'save', beam)],
          FREE,
        )
        const last = {
          use: { ...use, spell: false },
          state: { ...due, source: { item: 'spell', activity: 'cast' } },
        }
        const now = { held: heldAt(1), last }
        expect(row(free, now).kept).toEqual([])
        expect(row(free, { ...now, last: undefined }).kept).toHaveLength(1)
      })

      it.each<[string, Rolls['last']]>([
        ['owed', { use, state: due }],
        [
          'on its way',
          {
            use,
            state: { ...due, damaged: true },
            after: { state: { status: 'rolling' } },
          },
        ],
      ])(
        'keeps its own with its damage %s once its player has closed its line, no other’s',
        (_, last) => {
          const closed = (id: string) =>
            row(moonbeam, {
              held: heldAt(2),
              last,
              closed: new Set([id]),
            }).kept
          expect(closed('u0')).toEqual([])
          expect(closed('u1')).toEqual(['Damage again 2d10'])
        },
      )

      it('keeps nothing while its line offers the roll, damage taken by the game or not', () => {
        const offered = { use, state: { ...due, offer: true as const } }
        expect(keepsIt(offered, false)).toBe(false)
      })
    })
  })

  describe('spellCastOf', () => {
    const levels = [4, 5].map(level => ({ level, charges: 4, short: false }))
    const wand: SheetCast = {
      level: 4,
      concentration: false,
      charges: 4,
      short: false,
      levels,
    }
    const casts = new Map([['copy', wand]])
    const cast = spellAction(fireShield)!
    const later = { ...cast, ...FREE }
    const item = sheetAction({ id: 'wand', name: 'Wand', type: 'weapon' })

    it.each<
      [string, SheetAction, Parameters<typeof spellCastOf>[4], SpellCast?]
    >([
      ['the slot chosen', cast, 'spell5', { spell: 'shield', slot: 'spell5' }],
      [
        'the slot the game takes',
        cast,
        undefined,
        { spell: 'shield', slot: 'spell4' },
      ],
      [
        'the level an item casts it at',
        { ...item, spellId: 'copy', cast: wand },
        undefined,
        { spell: 'copy', slot: 'spell4' },
      ],
      ['nothing of anything but a spell', item, undefined, undefined],
    ])('says %s', (_, action, chosen, says) => {
      const spells = bookOf([fireShield])
      expect(spellCastOf(action, spells, casts, undefined, chosen)).toEqual(
        says,
      )
    })

    it('keeps the slot its spell was cast with for one used after, not for a free casting', () => {
      const spells = bookOf([fireShield])
      const made = { spell: 'shield', slot: 'spell5' }
      const none = { spell: 'shield' }
      expect(spellCastOf(later, spells, casts, made)).toBe(made)
      expect(spellCastOf(later, spells, casts, { spell: 'other' })).toEqual(
        none,
      )
      const free = { ...later, forward: { charges: 1, short: false } }
      expect(spellCastOf(free, spells, casts, made)).toEqual(none)
    })
  })

  describe('startsAt', () => {
    it('is the slot its spell was cast with, for damage and an attack it keeps', () => {
      expect(starts('burst')).toBe('spell3')
      expect(starts('second')).toBe('spell3')
    })

    it.each<[string, Parameters<typeof starts>]>([
      ['one it doesn’t keep', ['third']],
      ['the spell cast anew', ['throw']],
      ['a held spell’s', ['burst', { concentration: true }]],
      ['one whose spell isn’t the one used last', ['burst', { last: 'other' }]],
    ])('is none for %s', (_, pressed) => {
      expect(starts(...pressed)).toBeUndefined()
    })
  })
})
