import {
  counterKey,
  counterOf,
  isRestoringModule,
  shownCounters,
  spendableCounters,
} from './sheet-counters'
import {
  chargingSheet,
  counted,
  sheetAction,
  utilityUse,
} from '@/mocks/sending-stone'

// The counters a sheet shows, each named as its row is, which the server's checks of charges spent
// or (module 0.58.0, item 128) restored and the sheet's own rows read alike.

describe('shownCounters', () => {
  it("names each count of uses as its row is, an activity's for both, a favorite's as listed", () => {
    const sheet = chargingSheet()
    sheet.actions[0].actions.push(
      sheetAction({
        id: 'staff',
        name: 'Staff of Stars',
        activities: [
          {
            id: 'staffWisp001',
            name: 'Starry Wisp',
            type: 'utility',
            activation: 'Action',
            range: null,
            target: null,
            toHit: null,
            save: null,
            damage: [],
            activity: utilityUse('staffWisp001'),
            uses: counted(2, 2, { item: 'staff', activity: 'staffWisp001' }),
          },
        ],
      }),
    )
    expect(
      shownCounters(sheet).map(({ name, uses }) => [name, uses.value]),
    ).toEqual([
      ['Sorcery Points', 8],
      ['Lucky', 0],
      ['Replicate Magic Item', 3],
      ['Wand of Secrets', 2],
      ['Potion of Healing', 1],
      ['Sorcery Points', 8],
      ['Lucky', 0],
      ['Staff of Stars (Starry Wisp)', 2],
      ['Superiority Dice', 3],
    ])
  })
})

describe('spendableCounters', () => {
  it('keys the first count of each counter that may be spent from here, and none of the rest', () => {
    const counters = spendableCounters(chargingSheet())
    expect(
      [...counters].map(([key, { name, uses }]) => [key, name, uses.value]),
    ).toEqual([
      ['item:sorcery:', 'Sorcery Points', 8],
      ['item:lucky:', 'Lucky', 0],
      ['item:replicate:', 'Replicate Magic Item', 3],
      ['item:wand:', 'Wand of Secrets', 2],
      ['resource:primary', 'Superiority Dice', 3],
    ])
  })
})

describe('counterOf', () => {
  it('finds the first count of a counter that may be spent from here, by how the module names it', () => {
    const sheet = chargingSheet()
    expect(counterOf(sheet, { item: 'lucky' })).toEqual({
      name: 'Lucky',
      uses: counted(0, 3, { item: 'lucky' }),
    })
    expect(counterOf(sheet, { resource: 'primary' })?.uses.value).toBe(3)
  })

  it.each([
    ['one only using its item spends', { item: 'potion' }],
    ['one the sheet shows nowhere', { item: 'nowhere' }],
    [
      "an activity's, where only its item's is shown",
      { item: 'sorcery', activity: 'spUtility' },
    ],
    ['none', undefined],
  ])('finds none for %s', (_name, counter) => {
    expect(counterOf(chargingSheet(), counter)).toBeUndefined()
  })
})

describe('counterKey', () => {
  it("keys an item's, an activity's and a resource's apart, and the same counter alike", () => {
    expect(
      new Set([
        counterKey({ item: 'staff' }),
        counterKey({ item: 'staff', activity: 'staffWisp001' }),
        counterKey({ resource: 'primary' }),
      ]).size,
    ).toBe(3)
    expect(counterKey({ item: 'staff' })).toBe(
      counterKey({ item: 'staff', activity: undefined }),
    )
  })
})

describe('isRestoringModule', () => {
  it.each([
    ['0.58.0', true],
    ['0.58.1', true],
    ['1.0.0', true],
    ['0.57.0', false],
    [null, false],
    ['next', false],
  ])(
    'says whether module %s restores uses spent from here: %s',
    (version, restores) => {
      expect(isRestoringModule({ id: 'sending-stone', version })).toBe(restores)
    },
  )

  it('says none does where the hello names no module', () => {
    expect(isRestoringModule(undefined)).toBe(false)
  })
})
