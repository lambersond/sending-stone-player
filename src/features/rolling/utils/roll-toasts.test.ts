import {
  clearOfFocus,
  dropToast,
  dueToasts,
  FOCUS_RING,
  keyboardFocusUnder,
  NO_TOASTS,
  popToasts,
  settledMark,
  TOAST_CAP,
  TOAST_FADE,
  TOAST_FOR,
  TOAST_GAP,
  toastTop,
} from './roll-toasts'
import type { ToastBook } from '../types'
import type {
  LocalCheck,
  LocalRoll,
  LocalUse,
  TableRollState,
} from '@/types/roll'

/** A check, thrown at `at`. */
const check = (id: string, at = 0): LocalCheck => ({
  kind: 'check',
  id,
  label: `${id} check`,
  total: 12,
  modifier: 2,
  d20s: [10],
  natural: 10,
  extras: [],
  at,
})

/** The rolls' ways to the game, by their ids, as a new map each time, as each poll makes one. */
const ways = (...entries: [string, TableRollState][]) => new Map(entries)

const NONE = ways()

/** The game's answer to a roll it made, as a new object each time, as each poll makes one. */
const done = (): TableRollState => ({
  status: 'done',
  visible: true,
  total: 14,
})

/** An attack's damage the game would roll, as it says it once the attack is made. */
const preview = {
  critical: false,
  plannable: true,
  rolls: [
    {
      formula: '1d8 + 4',
      type: 'slashing',
      dice: [{ faces: 8, number: 1 }],
    },
  ],
}

/** An attack the game made, a hit, its damage still to roll. */
const hit = (fields: Partial<TableRollState> = {}): TableRollState => ({
  status: 'done',
  visible: true,
  total: 19,
  requestId: 'req-a',
  attack: { critical: false, fumble: false, outcome: 'hit' },
  damage: preview,
  ...fields,
})

/** The ways to the game of attacks that hit, by their ids, all waiting for their damage. */
const waiting = (...ids: string[]) =>
  ways(...ids.map((id): [string, TableRollState] => [id, hit()]))

/** The ids of the toasts showing, top first. */
const ids = (book: ToastBook) => book.shown.map(({ id }) => id)

/** An element laid out at these bounds, in pixels. */
const laid = (top: number, bottom: number, width = 390) => {
  const element = document.createElement('div')
  element.getBoundingClientRect = () =>
    ({ top, bottom, height: bottom - top, width }) as DOMRect
  return element
}

/** A box at these bounds, in pixels. */
const box = (top: number, bottom: number, left: number, right: number) =>
  DOMRect.fromRect({
    x: left,
    y: top,
    width: right - left,
    height: bottom - top,
  })

/** A new element of the page, at this z-index where one is given, as Tailwind's classes set it. */
const element = <K extends keyof HTMLElementTagNameMap>(tag: K, z?: number) => {
  const made = document.createElement(tag)
  if (z !== undefined) made.style.zIndex = String(z)
  return made
}

describe('utils/roll-toasts', () => {
  it('U1 pops a new roll up on top, for four seconds', () => {
    const a = check('a')
    const b = check('b', 1)
    const once = popToasts(NO_TOASTS, [a], NONE, 1000, true)
    expect(once.shown).toEqual([{ id: 'a', poppedAt: 1000, until: 5000 }])
    expect(TOAST_FOR).toBe(4000)

    const twice = popToasts(once, [b, a], NONE, 1500, true)
    expect(twice.shown).toEqual([
      { id: 'b', poppedAt: 1500, until: 5500 },
      { id: 'a', poppedAt: 1000, until: 5000 },
    ])
  })

  it('U2 puts the roll that landed last on top, whenever it was thrown', () => {
    // A is thrown first, but B's dice land first: the page keeps them by when they were thrown.
    const a = check('a', 1)
    const b = check('b', 2)
    const landed = popToasts(NO_TOASTS, [b], NONE, 100, true)
    const both = popToasts(landed, [b, a], NONE, 200, true)

    expect(ids(both)).toEqual(['a', 'b'])
    // Of rolls met at once, the newest thrown is on top.
    expect(ids(popToasts(NO_TOASTS, [b, a], NONE, 100, true))).toEqual([
      'b',
      'a',
    ])
  })

  it('U3 shows three at most, a fourth dropping the oldest at once', () => {
    const rolls = ['a', 'b', 'c', 'd'].map((id, at) => check(id, at))
    let book = NO_TOASTS
    for (const at of rolls.keys()) {
      book = popToasts(
        book,
        rolls.slice(0, at + 1).toReversed(),
        NONE,
        at * 100,
        true,
      )
    }

    expect(TOAST_CAP).toBe(3)
    expect(ids(book)).toEqual(['d', 'c', 'b'])
    // Of rolls met at once, each shows, the cap catching up as the next pops up.
    const all = popToasts(NO_TOASTS, rolls.toReversed(), NONE, 0, true)
    expect(ids(all)).toEqual(['d', 'c', 'b', 'a'])
    expect(popToasts(all, rolls.toReversed(), NONE, 100, true)).toBe(all)
    const e = check('e', 4)
    expect(
      ids(popToasts(all, [e, ...rolls.toReversed()], NONE, 200, true)),
    ).toEqual(['e', 'd', 'c'])
  })

  it('U4 gives a toast its full time again where it is, as its roll is made at the table', () => {
    const a = check('a', 1)
    const b = check('b', 2)
    let book = popToasts(
      NO_TOASTS,
      [a],
      ways(['a', { status: 'sending' }]),
      0,
      true,
    )
    book = popToasts(
      book,
      [b, a],
      ways(['a', { status: 'sending' }], ['b', { status: 'sending' }]),
      500,
      true,
    )

    const settled = popToasts(
      book,
      [b, a],
      ways(
        ['a', { status: 'done', visible: true, total: 14 }],
        ['b', { status: 'sending' }],
      ),
      1500,
      true,
    )

    expect(settled.shown).toEqual([
      { id: 'b', poppedAt: 500, until: 4500 },
      { id: 'a', poppedAt: 0, until: 5500 },
    ])
  })

  it.each([
    ['its time was up', (book: ToastBook) => dueToasts(book, 4000)],
    ['it was tapped away', (book: ToastBook) => dropToast(book, 'a')],
  ])(
    'U5 pops a roll up again on top as it is made at the table, where %s',
    (_, gone) => {
      const a = check('a', 1)
      const b = check('b', 2)
      const book = popToasts(
        NO_TOASTS,
        [a],
        ways(['a', { status: 'sending' }]),
        0,
        true,
      )
      const away = popToasts(
        gone(book),
        [b, a],
        ways(['a', { status: 'sending' }]),
        100,
        true,
      )
      expect(ids(away)).toEqual(['b'])

      const again = popToasts(
        away,
        [b, a],
        ways(['a', { status: 'failed', reason: 'busy' }]),
        6000,
        true,
      )

      expect(again.shown).toEqual([
        { id: 'a', poppedAt: 6000, until: 10_000 },
        { id: 'b', poppedAt: 100, until: 4100 },
      ])
    },
  )

  it('U6 pops a roll made by the time it landed once, the same ways polled again changing nothing', () => {
    const a = check('a')
    const book = popToasts(NO_TOASTS, [a], ways(['a', done()]), 0, true)
    expect(book.shown).toEqual([{ id: 'a', poppedAt: 0, until: 4000 }])
    expect(book.told.get('a')).toBe('done:')

    expect(popToasts(book, [a], ways(['a', done()]), 1000, true)).toBe(book)
    const gone = dueToasts(book, 4000)
    expect(popToasts(gone, [a], ways(['a', done()]), 5000, true)).toBe(gone)
  })

  it.each<[string, TableRollState, TableRollState]>([
    [
      'too long, then made',
      { status: 'failed', reason: 'timeout' },
      { status: 'done', visible: true, total: 9 },
    ],
    [
      'lost, then made',
      { status: 'lost' },
      { status: 'done', visible: true, total: 9 },
    ],
  ])(
    'U7 pops a roll up again each time its end changes: %s',
    (_, first, then) => {
      const a = check('a')
      let book = NO_TOASTS
      // When each toast popped up, as the page polls the game and the toasts' times run out.
      const popped = new Set<number>()
      const poll = (state: TableRollState, now: number) => {
        book = popToasts(
          dueToasts(book, now),
          [a],
          ways(['a', state]),
          now,
          true,
        )
        for (const { poppedAt } of book.shown) popped.add(poppedAt)
      }

      poll(first, 0)
      poll(first, 1000)
      poll(first, 5000)
      poll(then, 6000)
      poll(then, 7000)

      expect([...popped]).toEqual([0, 6000])
      expect(book.told.get('a')).toBe('done:')
    },
  )

  it('U8 gives no toast more time as a roll goes from sent to being made, or as dice sent one after another go', () => {
    const a = check('a')
    const book = popToasts(
      NO_TOASTS,
      [a],
      ways(['a', { status: 'sending' }]),
      0,
      true,
    )

    expect(
      popToasts(book, [a], ways(['a', { status: 'rolling' }]), 1000, true),
    ).toBe(book)
    const first = popToasts(
      book,
      [a],
      ways(['a', { status: 'sending', together: { count: 3, made: 1 } }]),
      1000,
      true,
    )
    expect(first).toBe(book)
    expect(
      popToasts(
        first,
        [a],
        ways(['a', { status: 'sending', together: { count: 3, made: 2 } }]),
        2000,
        true,
      ),
    ).toBe(book)
  })

  it('U9 pops nothing while toasts are off, nor ever for the rolls made meanwhile', () => {
    const a = check('a', 1)
    const b = check('b', 2)
    const off = popToasts(
      NO_TOASTS,
      [a],
      ways(['a', { status: 'sending' }]),
      0,
      false,
    )
    expect(off.shown).toEqual([])
    expect(off.quiet.has('a')).toBe(true)

    const on = popToasts(
      off,
      [a],
      ways(['a', { status: 'sending' }]),
      100,
      true,
    )
    expect(on.shown).toEqual([])
    const made = popToasts(
      on,
      [a],
      ways(['a', { status: 'done', visible: true, total: 9 }]),
      200,
      true,
    )
    expect(made.shown).toEqual([])

    const next = popToasts(
      made,
      [b, a],
      ways(['a', { status: 'done', visible: true, total: 9 }]),
      300,
      true,
    )
    expect(ids(next)).toEqual(['b'])
  })

  it('U10 takes every toast away as toasts are turned off', () => {
    const a = check('a')
    const book = popToasts(NO_TOASTS, [a], NONE, 0, true)

    const off = popToasts(book, [a], NONE, 100, false)

    expect(off.shown).toEqual([])
    expect(off.quiet.has('a')).toBe(false)
  })

  it('U10 pops nothing up as toasts are turned on again for a roll toasted before and made at the table meanwhile', () => {
    const a = check('a')
    const sending = ways(['a', { status: 'sending' }])
    let book = popToasts(NO_TOASTS, [a], sending, 0, true)
    book = popToasts(book, [a], sending, 100, false)
    // The page keeps looking while toasts are off, so that how the roll ended is known.
    book = popToasts(book, [a], ways(['a', done()]), 200, false)

    const on = popToasts(book, [a], ways(['a', done()]), 300, true)

    expect(on.shown).toEqual([])
    expect(on.told.get('a')).toBe('done:')
  })

  it('U11 keeps a toast until its time is up', () => {
    const book = popToasts(NO_TOASTS, [check('a')], NONE, 0, true)

    expect(dueToasts(book, 3999)).toBe(book)
    expect(dueToasts(book, 4000).shown).toEqual([])
  })

  it('U12 takes away the toast of a roll the page no longer keeps', () => {
    const a = check('a', 1)
    const b = check('b', 2)
    const book = popToasts(NO_TOASTS, [b, a], NONE, 0, true)

    expect(ids(popToasts(book, [b], NONE, 100, true))).toEqual(['b'])
  })

  it('U13 marks how a roll ended, and nothing while it is on its way', () => {
    expect(settledMark()).toBeUndefined()
    expect(settledMark({ status: 'sending' })).toBeUndefined()
    expect(settledMark({ status: 'rolling' })).toBeUndefined()
    expect(settledMark({ status: 'done', visible: true, total: 3 })).toBe(
      'done:',
    )
    expect(settledMark({ status: 'failed', reason: 'timeout' })).toBe(
      'failed:timeout',
    )
    expect(settledMark({ status: 'expired' })).toBe('expired:')
    expect(settledMark({ status: 'lost' })).toBe('lost:')
    expect(settledMark({ status: 'refused', reason: 'network' })).toBe(
      'refused:network',
    )
  })

  describe('a toast that waits for the player', () => {
    const FOREVER = Number.POSITIVE_INFINITY

    it('U14 never goes while its damage waits, from popping or once made at the table', () => {
      const a = check('a')
      const landed = popToasts(NO_TOASTS, [a], ways(['a', hit()]), 0, true)
      expect(landed.shown).toEqual([{ id: 'a', poppedAt: 0, until: FOREVER }])
      expect(dueToasts(landed, 1_000_000)).toBe(landed)

      // On its way at first, then made: from then, it waits.
      const sent = popToasts(
        NO_TOASTS,
        [a],
        ways(['a', { status: 'sending' }]),
        0,
        true,
      )
      expect(sent.shown[0].until).toBe(TOAST_FOR)
      const made = popToasts(sent, [a], ways(['a', hit()]), 1000, true)
      expect(made.shown).toEqual([{ id: 'a', poppedAt: 0, until: FOREVER }])
      expect(popToasts(made, [a], ways(['a', hit()]), 9000, true)).toBe(made)
    })

    it('U15 is never dropped by the cap, the oldest of the others going instead, more than three showing while all wait', () => {
      const rolls = ['a', 'b', 'c', 'd', 'e'].map((id, at) => check(id, at))
      let book = NO_TOASTS
      for (const at of rolls.keys()) {
        book = popToasts(
          book,
          rolls.slice(0, at + 1).toReversed(),
          waiting('a'),
          at * 100,
          true,
        )
      }
      expect(ids(book)).toEqual(['e', 'd', 'a'])

      const all = popToasts(
        NO_TOASTS,
        rolls.toReversed(),
        waiting('a', 'b', 'c', 'd', 'e'),
        0,
        true,
      )
      expect(TOAST_CAP).toBe(3)
      expect(ids(all)).toEqual(['e', 'd', 'c', 'b', 'a'])
    })

    it('U20 shows a roll that pops up over three that wait, for its own time, never dropping it as it pops up', () => {
      const attacks = ['a1', 'a2', 'a3'].map((id, at) => check(id, at))
      let book = NO_TOASTS
      for (const at of attacks.keys()) {
        const met = attacks.slice(0, at + 1)
        book = popToasts(
          book,
          met.toReversed(),
          waiting(...met.map(({ id }) => id)),
          at * 100,
          true,
        )
      }
      expect(ids(book)).toEqual(['a3', 'a2', 'a1'])
      const save = check('s', 3)
      const rolls = [save, ...attacks.toReversed()]
      const as = (state?: TableRollState) =>
        ways(
          ...attacks.map(({ id }): [string, TableRollState] => [id, hit()]),
          ...(state ? [['s', state] as [string, TableRollState]] : []),
        )

      const sent = popToasts(book, rolls, as({ status: 'sending' }), 1000, true)
      expect(ids(sent)).toEqual(['s', 'a3', 'a2', 'a1'])
      expect(sent.shown[0]).toEqual({
        id: 's',
        poppedAt: 1000,
        until: 1000 + TOAST_FOR,
      })
      // Asked again, the game says the same: it stays, over the cap, for its time.
      const polled = popToasts(
        sent,
        rolls,
        as({ status: 'sending' }),
        2000,
        true,
      )
      expect(polled).toBe(sent)
      // Made at the table, it takes its full time again where it is.
      const made = popToasts(polled, rolls, as(done()), 3000, true)
      expect(made.shown[0]).toEqual({
        id: 's',
        poppedAt: 1000,
        until: 3000 + TOAST_FOR,
      })
      expect(ids(dueToasts(made, 3000 + TOAST_FOR - 1))).toEqual([
        's',
        'a3',
        'a2',
        'a1',
      ])
      expect(ids(dueToasts(made, 3000 + TOAST_FOR))).toEqual(['a3', 'a2', 'a1'])

      // A roll never sent, popping up, takes the place of the one over the cap.
      const next = check('n', 4)
      expect(
        ids(popToasts(made, [next, ...rolls], as(done()), 4000, true)),
      ).toEqual(['n', 'a3', 'a2', 'a1'])
      // Met as all three wait, it shows, as it would were none to wait.
      expect(
        ids(popToasts(book, [next, ...attacks.toReversed()], as(), 1000, true)),
      ).toEqual(['n', 'a3', 'a2', 'a1'])
    })

    it("U21 pops up the damage rolled for a fourth attack over three that wait, the attack's going with its fade", () => {
      const attacks = ['a1', 'a2', 'a3', 'a4'].map((id, at) => check(id, at))
      const damage = check('d', 4)
      let book = popToasts(
        NO_TOASTS,
        attacks.toReversed(),
        waiting('a1', 'a2', 'a3', 'a4'),
        0,
        true,
      )
      expect(ids(book)).toEqual(['a4', 'a3', 'a2', 'a1'])
      const rolled = ways(
        ...['a1', 'a2', 'a3'].map((id): [string, TableRollState] => [
          id,
          hit(),
        ]),
        ['a4', hit({ damaged: true })],
      )

      // Its damage lands before the game says it's rolled.
      book = popToasts(
        book,
        [damage, ...attacks.toReversed()],
        waiting('a1', 'a2', 'a3', 'a4'),
        1000,
        true,
      )
      expect(ids(book)).toEqual(['d', 'a4', 'a3', 'a2', 'a1'])
      book = popToasts(
        book,
        [damage, ...attacks.toReversed()],
        rolled,
        2000,
        true,
      )
      expect(book.shown[1]).toEqual({
        id: 'a4',
        poppedAt: 0,
        until: 2000 + TOAST_FADE,
      })
      expect(ids(dueToasts(book, 2000 + TOAST_FADE))).toEqual([
        'd',
        'a3',
        'a2',
        'a1',
      ])

      // Or after: the damage's toast shows all the same.
      const said = popToasts(
        popToasts(NO_TOASTS, attacks.toReversed(), rolled, 0, true),
        [damage, ...attacks.toReversed()],
        rolled,
        1000,
        true,
      )
      expect(ids(said)).toEqual(['d', 'a3', 'a2', 'a1'])
    })

    it('U22 takes its full time over the cap once it stops waiting otherwise, rather than going at once', () => {
      const attacks = ['a', 'b', 'c', 'd'].map((id, at) => check(id, at))
      const book = popToasts(
        NO_TOASTS,
        attacks.toReversed(),
        waiting('a', 'b', 'c', 'd'),
        0,
        true,
      )

      const ended = popToasts(
        book,
        attacks.toReversed(),
        ways(
          ...['b', 'c', 'd'].map((id): [string, TableRollState] => [id, hit()]),
          ['a', hit({ damage: null })],
        ),
        7000,
        true,
      )

      expect(ended.shown).toEqual([
        ...book.shown.slice(0, 3),
        { id: 'a', poppedAt: 0, until: 7000 + TOAST_FOR },
      ])
    })

    it('U16 goes at once, with its fade, as its damage is rolled', () => {
      const a = check('a')
      const book = popToasts(NO_TOASTS, [a], ways(['a', hit()]), 0, true)

      const rolled = popToasts(
        book,
        [a],
        ways(['a', hit({ damaged: true })]),
        30_000,
        true,
      )

      expect(rolled.shown).toEqual([
        { id: 'a', poppedAt: 0, until: 30_000 + TOAST_FADE },
      ])
      expect(dueToasts(rolled, 30_000 + TOAST_FADE).shown).toEqual([])
    })

    it('U17 takes its full time from then where it stops waiting otherwise', () => {
      const a = check('a')
      const book = popToasts(NO_TOASTS, [a], ways(['a', hit()]), 0, true)
      const ended = popToasts(
        book,
        [a],
        ways(['a', hit({ damage: null })]),
        7000,
        true,
      )

      expect(ended.shown).toEqual([
        { id: 'a', poppedAt: 0, until: 7000 + TOAST_FOR },
      ])
    })

    it('U18 never pops up again once closed, however often the game is asked', () => {
      const a = check('a')
      const b = check('b', 1)
      const book = popToasts(NO_TOASTS, [a], ways(['a', hit()]), 0, true)

      let closed = dropToast(book, 'a')
      for (const now of [1000, 5000, 60_000]) {
        closed = popToasts(closed, [b, a], ways(['a', hit()]), now, true)
      }

      expect(ids(closed)).toEqual(['b'])
    })

    it('U19 waits for a use only while its kind of damage is to be chosen, as any other is rolled at once', () => {
      const breath: LocalUse = {
        kind: 'use',
        id: 'u',
        label: 'Dragon’s Breath',
        spell: true,
        at: 0,
      }
      const choosing = hit({
        attack: undefined,
        damage: {
          ...preview,
          rolls: [
            {
              formula: '3d6',
              type: 'acid',
              types: [
                { key: 'acid', label: 'Acid' },
                { key: 'fire', label: 'Fire' },
              ],
              dice: [{ faces: 6, number: 3 }],
            },
          ],
        },
      })

      expect(
        popToasts(NO_TOASTS, [breath], ways(['u', choosing]), 0, true).shown,
      ).toEqual([{ id: 'u', poppedAt: 0, until: FOREVER }])
      expect(
        popToasts(
          NO_TOASTS,
          [breath],
          ways(['u', hit({ attack: undefined })]),
          0,
          true,
        ).shown,
      ).toEqual([{ id: 'u', poppedAt: 0, until: TOAST_FOR }])
    })

    describe('after a miss', () => {
      /** An area attack's outcome at each of its targets, in order. */
      const area = (...outcomes: ('hit' | 'miss' | null)[]) =>
        hit({
          attack: {
            critical: false,
            fumble: false,
            outcome: null,
            targets: outcomes.map((outcome, at) => ({
              combatId: 'c1',
              combatantId: `g${at}`,
              outcome,
            })),
          },
        })
      /** A single-target attack's outcome. */
      const single = (outcome: 'hit' | 'miss' | null) =>
        hit({ attack: { critical: false, fumble: false, outcome } })

      it.each<[string, TableRollState, number]>([
        [
          'an attack that missed, its damage still offered',
          single('miss'),
          1000 + TOAST_FOR,
        ],
        ['an attack that hit', single('hit'), FOREVER],
        [
          'an attack whose outcome the game kept to itself',
          single(null),
          FOREVER,
        ],
        [
          'an attack the game says nothing of',
          hit({ attack: undefined }),
          FOREVER,
        ],
        [
          'an area attack that missed everyone',
          area('miss', 'miss'),
          1000 + TOAST_FOR,
        ],
        ['an area attack that hit one of them', area('miss', 'hit'), FOREVER],
        [
          'an area attack that missed everyone it says of',
          area('miss', null),
          1000 + TOAST_FOR,
        ],
        [
          'an area attack whose outcomes the game kept',
          area(null, null),
          FOREVER,
        ],
        [
          'an area attack at one, which missed',
          hit({
            attack: {
              critical: false,
              fumble: false,
              outcome: 'miss',
              targets: [{ combatId: 'c1', combatantId: 'g0', outcome: 'miss' }],
            },
          }),
          1000 + TOAST_FOR,
        ],
      ])(
        'U23 %s: goes four seconds after it settles, or waits',
        (_, state, until) => {
          const a = check('a')
          const sent = popToasts(
            NO_TOASTS,
            [a],
            ways(['a', { status: 'sending' }]),
            0,
            true,
          )
          const made = popToasts(sent, [a], ways(['a', state]), 1000, true)
          expect(made.shown).toEqual([{ id: 'a', poppedAt: 0, until }])
          // Landing made, it pops up for the same time from then.
          expect(
            popToasts(NO_TOASTS, [a], ways(['a', state]), 1000, true).shown,
          ).toEqual([{ id: 'a', poppedAt: 1000, until }])
        },
      )

      it('U25 lets the cap drop a miss, as any other, before an earlier attack that hit, which waits', () => {
        const attacks = ['a', 'b', 'c', 'd'].map((id, at) => check(id, at))
        let book = NO_TOASTS
        for (const index of attacks.keys()) {
          book = popToasts(
            book,
            attacks.slice(0, index + 1).toReversed(),
            ways(['a', hit()], ['b', single('miss')]),
            index * 100,
            true,
          )
        }
        // The miss, b, goes first, as any other toast would; the hit, a, stays.
        expect(ids(book)).toEqual(['d', 'c', 'a'])
      })
    })
  })

  describe("a favorite's own move, said and not drawn (ROADMAP item 104)", () => {
    /** A favorite moved a place by its own menu's Move up or Move down, from module 0.47.0. */
    const step = (id: string, at = 0): LocalUse => ({
      kind: 'use',
      id,
      label: 'Longsword',
      spell: false,
      favorite: 'order',
      step: true,
      at,
    })
    /** The favorites put in order by Reorder's Save order, many at once. */
    const reordered: LocalUse = {
      kind: 'use',
      id: 'r',
      label: 'Favorites',
      spell: false,
      favorite: 'order',
      at: 0,
    }
    const added: LocalUse = {
      kind: 'use',
      id: 'f',
      label: 'Hempen Rope',
      spell: false,
      favorite: 'add',
      at: 0,
    }
    /** Rolls met one after another, oldest first, 100 ms apart, with these ways. */
    const metInTurn = (
      rolls: LocalRoll[],
      states: ReadonlyMap<string, TableRollState> = NONE,
    ) => {
      let book = NO_TOASTS
      for (const at of rolls.keys()) {
        book = popToasts(
          book,
          rolls.slice(0, at + 1).toReversed(),
          states,
          at * 100,
          true,
        )
      }
      return book
    }

    it.each<[string, LocalRoll, TableRollState | undefined, boolean]>([
      ['a check', check('c'), done(), false],
      ['a favorite added', added, { status: 'sending' }, false],
      ["Reorder's order", reordered, { status: 'rolling' }, false],
      ['a step not yet sent', step('s'), undefined, true],
      ['a step on its way', step('s'), { status: 'sending' }, true],
      ['a step being made', step('s'), { status: 'rolling' }, true],
      ['a step made', step('s'), done(), true],
      [
        "a step not made, Foundry's favorites changed meanwhile",
        step('s'),
        { status: 'failed', reason: 'changed' },
        false,
      ],
      [
        'a step the game took too long to make',
        step('s'),
        { status: 'failed', reason: 'timeout' },
        false,
      ],
      [
        'a step the app refused',
        step('s'),
        { status: 'refused', reason: 'network' },
        false,
      ],
      ['a step expired', step('s'), { status: 'expired' }, false],
      ['a step lost', step('s'), { status: 'lost' }, false],
    ])(
      'draws the toast of %s, but for a step whose order is on its way or made',
      (_what, roll, state, unseen) => {
        const book = popToasts(
          NO_TOASTS,
          [roll],
          state ? ways([roll.id, state]) : NONE,
          0,
          true,
        )
        // Left out where it's drawn, never false, as every toast was before.
        expect(book.shown).toStrictEqual([
          {
            id: roll.id,
            poppedAt: 0,
            until: TOAST_FOR,
            ...(unseen && { unseen: true }),
          },
        ])
      },
    )

    it("draws a step's toast in place from when its order isn't made, and on once it's made late after all", () => {
      const s = step('s')
      const making = popToasts(
        NO_TOASTS,
        [s],
        ways(['s', { status: 'rolling' }]),
        0,
        true,
      )
      expect(making.shown).toStrictEqual([
        { id: 's', poppedAt: 0, until: TOAST_FOR, unseen: true },
      ])

      // Not made in time: the same toast, where it is, drawn now, saying why.
      const late = popToasts(
        making,
        [s],
        ways(['s', { status: 'failed', reason: 'timeout' }]),
        1000,
        true,
      )
      expect(late.shown).toStrictEqual([
        { id: 's', poppedAt: 0, until: 1000 + TOAST_FOR },
      ])

      // Gone, then made after all, as a late "done" follows a timeout: popped again, drawn.
      const gone = dueToasts(late, 1000 + TOAST_FOR)
      expect(gone.shown).toEqual([])
      const made = popToasts(gone, [s], ways(['s', done()]), 5500, true)
      expect(made.shown).toStrictEqual([
        { id: 's', poppedAt: 5500, until: 5500 + TOAST_FOR },
      ])
    })

    it.each<
      [
        string,
        LocalRoll[],
        ReadonlyMap<string, TableRollState>,
        string[],
        ReadonlyMap<string, TableRollState>?,
      ]
    >([
      [
        'two checks and two steps showing, a third check popping up: all five, as the steps take no place',
        [check('a'), check('b', 1), step('s', 2), step('t', 3), check('c', 4)],
        NONE,
        ['c', 't', 's', 'b', 'a'],
      ],
      [
        'three attacks waiting for their damage and a check showing, a step popping up: all five, as a step drops none',
        [
          check('w1'),
          check('w2', 1),
          check('w3', 2),
          check('k', 3),
          step('s', 4),
        ],
        waiting('w1', 'w2', 'w3'),
        ['s', 'k', 'w3', 'w2', 'w1'],
      ],
      [
        'a step and three checks showing, a fourth check popping up: the oldest check goes, never the step',
        [step('s'), check('a', 1), check('b', 2), check('c', 3), check('d', 4)],
        NONE,
        ['d', 'c', 'b', 's'],
      ],
      [
        "a step and three checks showing, the step's order then not made: the step drawn where it is takes a place as one popping up, and the oldest check goes",
        [step('s'), check('a', 1), check('b', 2), check('c', 3)],
        ways(['s', { status: 'rolling' }]),
        ['c', 'b', 's'],
        ways(['s', { status: 'failed', reason: 'changed' }]),
      ],
      [
        "three attacks waiting and a check showing, one attack's damage then no longer waited for as the check's way ends where it shows: all four, as a toast drawn already takes no new place",
        [check('w1'), check('w2', 1), check('w3', 2), check('k', 3)],
        new Map([...waiting('w1', 'w2', 'w3'), ['k', { status: 'rolling' }]]),
        ['k', 'w3', 'w2', 'w1'],
        ways(
          ['w1', hit({ damage: null })],
          ['w2', hit()],
          ['w3', hit()],
          ['k', done()],
        ),
      ],
    ])(
      'counts only drawn toasts toward the three, and drops only a drawn one as a drawn one pops up: %s',
      (_what, rolls, states, shown, then = states) => {
        // Then, 100 ms after the last is met, the game's answers where a row gives them; else the
        // same ways again, which change nothing.
        const book = popToasts(
          metInTurn(rolls, states),
          rolls.toReversed(),
          then,
          rolls.length * 100,
          true,
        )
        expect(ids(book)).toEqual(shown)
      },
    )
  })

  describe('where the toasts start', () => {
    it('U24 starts them 8 pixels below the first laid out on screen, the row of tabs before the header', () => {
      expect(TOAST_GAP).toBe(8)
      expect(toastTop([laid(64, 108), laid(0, 64)])).toBe(116)
      // A row not laid out, as on a phone showing combat or the chat: below the header.
      expect(toastTop([laid(0, 0, 0), laid(0, 64)])).toBe(72)
      expect(toastTop([null, laid(0, 64)])).toBe(72)
      expect(toastTop([undefined, laid(0, 64)])).toBe(72)
      // Never above a row that ends part way down a pixel.
      expect(toastTop([laid(64.2, 108.4)])).toBe(117)
      // Out of sight, above the screen or below it.
      expect(toastTop([laid(-60, -16), laid(0, 64)])).toBe(72)
      expect(
        toastTop([
          laid(globalThis.innerHeight, globalThis.innerHeight + 44),
          laid(0, 64),
        ]),
      ).toBe(72)
      // Neither: at the top of the screen, as the toasts' own classes have it.
      expect(toastTop([laid(0, 0, 0), null])).toBeUndefined()
      expect(toastTop([])).toBeUndefined()
    })

    // At 1366 pixels: the log, 448 wide and centred, 80 tall from 8 below the row of tabs.
    const LOG = box(116, 196, 459, 907)
    const AT_1366 = { own: 116, toasts: LOG, first: 80, height: 768 }
    it.each<
      [string, Partial<Parameters<typeof clearOfFocus>[0]>, number | undefined]
    >([
      ['nothing with keyboard focus', { focus: undefined }, 116],
      ['a control above their place', { focus: box(60, 100, 500, 600) }, 116],
      ['a control below it', { focus: box(220, 264, 500, 600) }, 116],
      // As the first list's favorites at 1366, left of the log.
      ['a control beside it', { focus: box(130, 174, 16, 440) }, 116],
      [
        'a control just its ring away from it',
        { focus: box(130, 174, 16, 455) },
        116,
      ],
      [
        'a control under it, its bottom rounded up',
        { focus: box(130, 174.4, 470, 790) },
        183,
      ],
      [
        'a control whose ring alone lies under it',
        { focus: box(130, 174, 16, 456) },
        182,
      ],
      [
        'a control whose ring alone reaches its right',
        { focus: box(130, 174, 910, 1000) },
        182,
      ],
      [
        'a control whose ring alone reaches its top',
        { focus: box(60, 113, 500, 600) },
        121,
      ],
      [
        'a control whose ring alone reaches its foot',
        { focus: box(199, 240, 500, 600) },
        248,
      ],
      // A log 0 pixels tall, nothing drawn in it, and a control across the line it lies on.
      [
        'a control across it, with nothing drawn',
        { focus: box(110, 150, 470, 790), toasts: box(116, 116, 459, 907) },
        116,
      ],
      [
        'a control under it with no room below it for the first toast',
        { focus: box(600, 700, 470, 790), toasts: box(116, 768, 459, 907) },
        116,
      ],
      [
        'a control under it with room below it for the first toast alone',
        { focus: box(600, 680, 470, 790), toasts: box(116, 768, 459, 907) },
        688,
      ],
      // Where nothing is above them, at the top of the screen, as the region's own 8 pixels.
      [
        'a control under them at the top of the screen',
        {
          own: undefined,
          toasts: box(8, 88, 459, 907),
          focus: box(10, 50, 470, 790),
        },
        58,
      ],
      [
        'nothing under them at the top of the screen',
        {
          own: undefined,
          toasts: box(8, 88, 459, 907),
          focus: box(120, 160, 470, 790),
        },
        undefined,
      ],
    ])(
      'U26 starts them clear of keyboard focus, with %s',
      (_what, given, want) => {
        expect(FOCUS_RING).toBe(4)
        expect(clearOfFocus({ ...AT_1366, focus: undefined, ...given })).toBe(
          want,
        )
      },
    )
  })

  describe('what has keyboard focus under the toasts (ROADMAP item 109)', () => {
    let region: HTMLElement
    let control: HTMLButtonElement
    /**
     * Focus given to `control`, showing its ring or not, as `:focus-visible` says; jsdom may read
     * that as plain focus, so it's mocked.
     */
    const focusOn = (shows: boolean | 'unknown') => {
      control.focus()
      const matches = control.matches.bind(control)
      jest.spyOn(control, 'matches').mockImplementation(selector => {
        if (selector !== ':focus-visible') return matches(selector)
        if (shows === 'unknown') throw new SyntaxError(selector)
        return shows
      })
    }

    beforeEach(() => {
      region = element('div', 100_001)
      control = element('button')
      document.body.append(region)
    })

    afterEach(() => {
      jest.restoreAllMocks()
      document.body.replaceChildren()
    })

    it('U27 is the control with focus where it shows its ring, as after a key', () => {
      document.body.append(control)
      focusOn(true)

      expect(keyboardFocusUnder(region)).toBe(control)
    })

    it.each<[string, () => void]>([
      [
        'focus given by a click or a tap, showing no ring',
        () => {
          document.body.append(control)
          focusOn(false)
        },
      ],
      [
        'a browser that knows no :focus-visible',
        () => {
          document.body.append(control)
          focusOn('unknown')
        },
      ],
      ['focus on the page', () => document.body.append(control)],
      [
        'focus in the toasts, a waiting one’s Roll damage',
        () => {
          region.append(control)
          focusOn(true)
        },
      ],
      [
        'focus in an open dialog, as the use picker',
        () => {
          const dialog = element('dialog')
          dialog.open = true
          dialog.append(control)
          document.body.append(dialog)
          focusOn(true)
        },
      ],
      [
        'focus in what lies over the toasts, as the cog’s settings',
        () => {
          const settings = element('div', 100_002)
          settings.append(element('div'))
          settings.firstElementChild?.append(control)
          document.body.append(settings)
          focusOn(true)
        },
      ],
    ])('U27 is nothing with %s', (_what, arrange) => {
      arrange()

      expect(keyboardFocusUnder(region)).toBeUndefined()
    })

    it('U27 is the control with focus in what lies under the toasts, by their region’s own z-index, read from it', () => {
      region.style.zIndex = '100003'
      const under = element('div', 100_002)
      under.append(control)
      document.body.append(under)
      focusOn(true)

      expect(keyboardFocusUnder(region)).toBe(control)
    })

    it('U27 is nothing where the toasts aren’t drawn', () => {
      document.body.append(control)
      focusOn(true)

      expect(keyboardFocusUnder(null)).toBeUndefined()
    })

    it("U27 is a row's menu, under the toasts, where an item in it has focus, so that they step below all of it", () => {
      const menu = element('div', 50)
      menu.setAttribute('role', 'menu')
      menu.append(control)
      document.body.append(menu)
      focusOn(true)

      expect(keyboardFocusUnder(region)).toBe(menu)
    })
  })
})
