/**
 * @jest-environment node
 */
import { entryDetail, firstInFoundry, viewOf } from '../action-entry/utils'
import {
  endedReason,
  paneOffers,
  paneSettings,
  seatedSheet,
  transformingOf,
} from './utils'
import { usedBy } from '@/mocks/alone'
import {
  characterSheet,
  sheetAction,
  sheetFavorites,
  sheetItem,
  sheetSpell,
  summonUse,
  transformProfile,
  transformUse,
  wildCompanionAction,
} from '@/mocks/sending-stone'
import type { PaneTable } from './types'
import type {
  SheetAction,
  SheetActivityFavorite,
  SheetUse,
} from '@/types/sending-stone'
import type { CreatureFacts, TableCombatant, TableSheet } from '@/types/table'

/** Thorin's Wolf, at its own pane. */
const WOLF: CreatureFacts = {
  name: 'Wolf',
  relation: { kind: 'owned', of: 'Thorin' },
}

describe('features/sheet/components/character-pane/utils, paneOffers', () => {
  it.each([
    ['the player, at the character’s pane', 'player', undefined, false, true],
    ['the player, while shaped, the form’s', 'player', undefined, true, true],
    ['the player, at a companion’s pane, its own', 'player', WOLF, false, true],
    ['the Gamemaster, at the character’s page', 'gm', undefined, false, false],
    ['the Gamemaster, at a companion’s pane', 'gm', WOLF, false, false],
  ] as const)(
    'offers hit points set from here (module 0.44.0) to %s: %s',
    (_name, role, creature, shaped, offered) => {
      const offers = paneOffers({
        prepares: false,
        hitPoints: true,
        creature,
        role,
        shaped,
      })
      expect(offers.hitPoints).toBe(offered)
    },
  )

  it('offers none where the campaign doesn’t let the player', () => {
    expect(
      paneOffers({ prepares: false, role: 'player', shaped: false }).hitPoints,
    ).toBe(false)
  })
})

describe('features/sheet/components/character-pane/utils, paneSettings', () => {
  const setOn = jest.fn()
  /** The settings offered where the game takes rolls or not, and Send to the table on or off. */
  const offered = (available: boolean, sending: boolean) =>
    paneSettings({
      table: {
        available,
        sending,
        setSending: jest.fn(),
        aloneOffered: false,
      } as unknown as PaneTable,
      toasts: { on: true, onChange: jest.fn() },
      characterFavorites: { on: false, onChange: jest.fn() },
      hasFavorites: false,
      actionsLayout: { offered: [], layout: 'list', choose: jest.fn() },
      hasActions: false,
      cookbookOn: false,
      cookbookEntry: {
        shown: false,
        onCogOpenChange: jest.fn(),
        open: jest.fn(),
      },
      castOff: { on: true, setOn, name: 'Thorin' },
    })

  it.each([
    ['not at all, where the game takes no rolls', false, false, undefined],
    [
      'with Send to the table, enabled while it is on',
      true,
      true,
      { on: true, onChange: setOn, disabled: false, name: 'Thorin' },
    ],
    [
      'disabled while it is off',
      true,
      false,
      { on: true, onChange: setOn, disabled: true, name: 'Thorin' },
    ],
  ])(
    'offers Turn off Cast with no slots left (item 139) %s',
    (_name, available, sending, castOff) => {
      const settings = offered(available, sending)
      expect(settings.castOff).toEqual(castOff)
      expect(settings.send !== undefined).toBe(available)
    },
  )
})

/** One of a spell's later parts, at the level it's held at, if it is. */
const part = (id: string, activity: string, heldAt?: number) =>
  sheetAction({
    id,
    name: id,
    activity: usedBy(activity, 'save'),
    ...(heldAt && { heldAt }),
  })

// Whether what was pressed while its spell was held is made (ROADMAP item 203).
describe('features/sheet/components/character-pane/utils, endedReason', () => {
  const bolt = { item: 'lightning', activity: 'boltSave', held: true }
  const listing = (...actions: SheetAction[]) =>
    characterSheet({ actions: [{ id: 'action', label: 'Actions', actions }] })

  it.each<[string, SheetAction[], string | undefined]>([
    ['it’s held', [part('lightning', 'boltSave', 3)], undefined],
    ['it’s held no more', [part('lightning', 'boltSave')], 'concentration'],
    // As the 2024 Delayed Blast Fireball's Trigger Explosion, which is made as its spell ends.
    [
      'it’s held no more, and spends no slot, held or not',
      [{ ...part('lightning', 'boltSave'), consumesSlot: false }],
      undefined,
    ],
    // As an item that casts both may be.
    [
      'another part of its item is held in its place',
      [part('lightning', 'boltSave'), part('lightning', 'beamSave', 2)],
      'concentration',
    ],
    [
      'any row of it says it’s held',
      [part('lightning', 'boltSave'), part('lightning', 'boltSave', 3)],
      undefined,
    ],
    // As a druid's form may; dnd5e's own packs give many an activity the same id.
    [
      'the sheet lists it no more, but another by its id',
      [part('moonbeam', 'boltSave')],
      undefined,
    ],
  ])('answers for one that was, where %s', (_name, actions, reason) => {
    expect(endedReason(bolt, listing(...actions))).toBe(reason)
  })

  it('says nothing of a part that wasn’t held as it was pressed', () => {
    const sheet = listing(part('lightning', 'boltSave'))
    expect(endedReason({ ...bolt, held: false }, sheet)).toBeUndefined()
  })
})

/** Combatants of these names, as the picker gives them. */
const at = (...names: string[]) =>
  names.map(name => ({ name }) as TableCombatant)

// Module 0.59.0 (item 132): what the tray says of a transformation with a choice, as it's cast.
describe('features/sheet/components/character-pane/utils, transformingOf', () => {
  const use = transformUse('pmTransform')
  const chosen = { profile: 'polymorphCr00000' }
  // Midi-QOL's own Shape of the Wolf, on its user alone, its target Self, as the game makes it.
  const wolf = transformUse('swTransform', {
    profiles: [transformProfile('wolfShape000000', 'Wolf')],
    atOnce: true,
  })
  const alone: SheetUse = {
    ...wolf,
    targets: { ...wolf.targets, self: true, count: null, affects: null },
  }

  it.each([
    [
      'into a creature chosen, at two',
      use,
      { targets: at('Gorrak', 'Vex'), transform: chosen, creature: 'Wolf' },
      { into: 'Wolf', whom: 'Gorrak and Vex', transformed: false },
    ],
    [
      'at its user too, none chosen',
      use,
      { targets: at('Gorrak'), self: true as const, transform: chosen },
      { into: null, whom: 'Thorin and Gorrak', transformed: false },
    ],
    [
      'at no one, as the game makes it',
      wolf,
      { targets: [], transform: chosen, creature: 'Riding Horse' },
      { into: 'Riding Horse', whom: null, transformed: true },
    ],
    [
      'on its user alone, its target Self, at them',
      alone,
      {
        targets: [],
        transform: { profile: 'wolfShape000000' },
        creature: 'Wolf',
      },
      { into: 'Wolf', whom: 'Thorin', transformed: true },
    ],
  ])('says one cast %s', (_name, sheetUse, picked, said) => {
    expect(transformingOf(sheetUse, picked, 'Thorin')).toEqual(said)
  })

  it('says nothing of any other use, or one cast in no way', () => {
    expect(
      transformingOf(
        summonUse('wcSummon'),
        { targets: [], transform: chosen },
        'Thorin',
      ),
    ).toBeUndefined()
    expect(transformingOf(use, { targets: [] }, 'Thorin')).toBeUndefined()
  })
})

describe('features/sheet/components/character-pane/utils, seatedSheet', () => {
  // Module 0.59.0 (item 132): Polymorph by Challenge Rating, which under Midi-QOL the game
  // transforms its target by as it's cast, its creature chosen first, at the player's seat alone.
  const polymorph = transformUse('pmTransform', {
    choosable: true,
    atOnce: true,
  })
  // Shapes of the Pack, into a set creature, as it's cast: cast from any seat.
  const pack = transformUse('spTransform', {
    profiles: [transformProfile('packWolf0000000', 'Wolf')],
    atOnce: true,
  })
  const [base] = wildCompanionAction().activities!
  /** A row used through one activity, the use's. */
  const usedThrough = (id: string, activity: SheetUse) => ({
    activity,
    activities: [{ ...base, id, name: id, type: 'transform', activity }],
  })
  const fireball = sheetFavorites().find(
    (each): each is SheetActivityFavorite => each.type === 'activity',
  )!
  const sheet: TableSheet = characterSheet({
    actions: [
      {
        id: 'action',
        label: 'Action',
        actions: [
          sheetAction({
            id: 'polymorph',
            name: 'Polymorph',
            ...usedThrough('pm', polymorph),
          }),
        ],
      },
    ],
    spells: [
      {
        id: 'spell4',
        label: '4th Level',
        slots: null,
        spells: [
          sheetSpell({
            id: 'polymorph',
            name: 'Polymorph',
            level: 4,
            ...usedThrough('pm', polymorph),
          }),
          sheetSpell({
            id: 'pack',
            name: 'Shapes of the Pack',
            ...usedThrough('sp', pack),
          }),
        ],
      },
    ],
    features: [
      {
        id: 'wizard',
        label: 'Wizard Features',
        text: null,
        features: [
          {
            id: 'shift',
            name: 'Shifting Ward',
            img: null,
            kind: 'Class Feature',
            requirements: null,
            activation: 'Special',
            passive: false,
            uses: null,
            text: null,
            ...usedThrough('shift', polymorph),
          },
        ],
      },
    ],
    inventory: {
      ...characterSheet().inventory,
      sections: [
        {
          id: 'equipment',
          label: 'Equipment',
          items: [
            sheetItem({
              id: 'wand',
              name: 'Wand of Polymorph',
              ...usedThrough('wand', polymorph),
            }),
          ],
        },
      ],
      containers: [
        {
          ...sheetItem({ id: 'bag', name: 'Bag', type: 'container' }),
          capacity: null,
          contents: [
            sheetItem({
              id: 'staff',
              name: 'Staff of Polymorph',
              ...usedThrough('cast', polymorph),
            }),
          ],
        },
      ],
    },
    favorites: [
      {
        ...fireball,
        id: 'cast',
        itemId: 'staff',
        activity: polymorph,
      },
    ],
  })
  const uses = (seated: TableSheet) => {
    const [row] = seated.actions[0].actions
    const [spell, shapes] = seated.spells[0].spells
    const [staff] = seated.inventory.containers[0].contents!
    const [feature] = seated.features[0].features
    const [wand] = seated.inventory.sections[0].items
    const [favorite] = seated.favorites as SheetActivityFavorite[]
    return [row, spell, shapes, staff, feature, wand, favorite].map(each => [
      each.activity?.id ?? null,
      'activities' in each ? (each.activities?.[0].activity?.id ?? null) : '',
    ])
  }

  it('leaves the sheet as it came at the seat its player chooses creatures at', () => {
    const seated = seatedSheet(sheet, true)
    expect(seated).toBe(sheet)
    expect(uses(seated)).toEqual([
      ['pmTransform', 'pmTransform'],
      ['pmTransform', 'pmTransform'],
      ['spTransform', 'spTransform'],
      ['pmTransform', 'pmTransform'],
      ['pmTransform', 'pmTransform'],
      ['pmTransform', 'pmTransform'],
      ['pmTransform', ''],
    ])
  })

  it('uses one by Challenge Rating cast as it’s cast in Foundry at any other, wherever it’s listed', () => {
    const seated = seatedSheet(sheet, false)
    expect(uses(seated)).toEqual([
      [null, null],
      [null, null],
      ['spTransform', 'spTransform'],
      [null, null],
      [null, null],
      [null, null],
      [null, ''],
    ])
    // Its row says so, as any used only in Foundry, with no Cast, which it has as it came.
    const using = { onUse: jest.fn(), sendsAlone: false }
    const shown = (row: SheetAction) => {
      const view = viewOf(row, { spellbook: [], use: using })
      return [
        firstInFoundry(row),
        entryDetail(row, {
          view,
          cast: undefined,
          more: 0,
          uses: null,
          role: 'player',
        }),
        view.uses.chip === undefined,
      ]
    }
    expect(shown(seated.actions[0].actions[0])).toEqual([
      true,
      'Action · Used in Foundry',
      true,
    ])
    expect(shown(sheet.actions[0].actions[0])).toEqual([false, 'Action', false])
  })

  it('leaves a sheet with none such as it came', () => {
    const [level] = sheet.spells
    const none = characterSheet({
      spells: [{ ...level, spells: level.spells.slice(1) }],
    })
    expect(seatedSheet(none, false)).toBe(none)
  })
})
