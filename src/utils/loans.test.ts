import { areIds, lendOffers, linkNews, orderedLinks } from './loans'
import { combat, combatant } from '@/mocks/sending-stone'
import type { LendPlayer, LoanLink } from '@/types/loans'

const player = (
  id: string,
  userId: string,
  user: string,
  name: string,
  fields: Partial<LendPlayer> = {},
): LendPlayer => ({
  id,
  actorId: `actor-${id.slice(5)}`,
  name,
  userId,
  user: { name: user },
  loansHeld: [],
  ...fields,
})

/** A campaign's players' characters, as Lend reads them, its Gamemaster's among them. */
const PLAYERS = [
  player('char-thorin', 'user-thorin', 'Tom', 'Thorin Oakenshield'),
  player('char-bilbo', 'user-bilbo', 'Beth', 'Bilbo', {
    loansHeld: [{ character: { name: 'Vex', user: { name: 'Val' } } }],
  }),
  player('char-vex', 'user-vex', 'Val', 'Vex'),
  player('char-dori', 'user-dori', 'Anna', 'Dori'),
  player('char-nori', 'user-dori', 'Anna', 'Nori'),
  // Chosen, with no actor yet.
  player('char-new', 'user-new', 'Ned', 'New', { actorId: null }),
  // The Gamemaster's own, as a player of their campaign.
  player('char-gm', 'gm-1', 'Gail', 'Gandalf'),
]

const offered = (row: { characterId?: string }) =>
  lendOffers(PLAYERS, row, 'gm-1').map(
    ({ player, character }) => `${player}: ${character}`,
  )

/** A link to a character lent to the seat's user. */
const lent = (characterId: string, name: string): LoanLink => ({
  characterId,
  name,
  actorId: `actor-${characterId.slice(5)}`,
  manualDice: false,
  status: 'lent',
})

describe('utils/loans', () => {
  describe('lendOffers', () => {
    it.each([
      ['no player has chosen it', {}, []],
      ["it's the Gamemaster's own", { characterId: 'char-gm' }, []],
      ['its character is gone', { characterId: 'char-x' }, []],
      [
        "it's a player's: every other player's character with an actor, by account, then character",
        { characterId: 'char-thorin' },
        ['Anna: Dori', 'Anna: Nori', 'Beth: Bilbo', 'Val: Vex'],
      ],
      [
        "its player has more than one: none of theirs (choice 17: one whose own is lent, as Vex's, is offered)",
        { characterId: 'char-dori' },
        ['Beth: Bilbo', 'Tom: Thorin Oakenshield', 'Val: Vex'],
      ],
    ])('offers, on a row where %s, those it may be lent to', (_, row, want) => {
      expect(offered(row)).toStrictEqual(want)
    })

    it('says, with each, the characters it already plays for others and their players', () => {
      expect(
        lendOffers(PLAYERS, { characterId: 'char-thorin' }, 'gm-1').find(
          ({ characterId }) => characterId === 'char-bilbo',
        ),
      ).toStrictEqual({
        characterId: 'char-bilbo',
        player: 'Beth',
        character: 'Bilbo',
        holds: [{ name: 'Vex', player: 'Val' }],
      })
    })
  })

  describe('linkNews', () => {
    const link = { actorId: 'actor-thorin' }
    const ask = {
      key: 'actor-thorin',
      label: 'Dexterity saving throw',
      expiresAt: '2026-12-11T20:05:00.000Z',
    }
    const thorinsTurn = combat({ combatantId: 'c-thorin' })

    it.each([
      ['nothing', [combat()], [], []],
      ['its turn', [thorinsTurn], [], [{ kind: 'turn' }]],
      [
        'the game asking it, then its turn',
        [thorinsTurn],
        [ask],
        [{ kind: 'ask', label: 'Dexterity saving throw' }, { kind: 'turn' }],
      ],
      [
        "the game asking another's dice: nothing",
        [],
        [{ ...ask, key: 'actor-vex', dice: true as const }],
        [],
      ],
      [
        'the game asking it for dice',
        [],
        [{ ...ask, label: 'Fireball', dice: true as const }],
        [{ kind: 'ask', label: 'Fireball', dice: true }],
      ],
      [
        'no turn while its encounter is not under way',
        [combat({ combatantId: 'c-thorin', started: false })],
        [],
        [],
      ],
      [
        "no turn where it's hidden from the table",
        [
          combat({
            combatantId: 'c-thorin',
            combatants: [
              combatant({
                id: 'c-thorin',
                character: 'actor-thorin',
                hidden: true,
              }),
            ],
          }),
        ],
        [],
        [],
      ],
      [
        'its turn in its own encounter, though another is under way first',
        [
          combat({
            id: 'cmbt-other',
            combatants: [combatant({ id: 'c-boss' })],
          }),
          { ...thorinsTurn, id: 'cmbt-own' },
        ],
        [],
        [{ kind: 'turn' }],
      ],
    ])('says %s', (_, combats, asked, want) => {
      expect(linkNews(link, combats, asked)).toStrictEqual(want)
    })
  })

  describe('orderedLinks', () => {
    const held = [
      lent('char-vex', 'Vex'),
      lent('char-thorin', 'Thorin Oakenshield'),
      lent('char-dori', 'Dori'),
    ]
    const via = {
      id: 'char-bilbo',
      name: 'Bilbo',
      actorId: 'actor-bilbo',
      manualDice: true,
    }

    it("lists, at the guest's own page, those lent to them, by name", () => {
      expect(
        orderedLinks(held, { characterId: 'char-bilbo' }).map(
          ({ name }) => name,
        ),
      ).toStrictEqual(['Dori', 'Thorin Oakenshield', 'Vex'])
    })

    it("lists, at a lent page, the guest's own first, then the others lent to them, by name, never the page's own", () => {
      expect(
        orderedLinks(held, {
          characterId: 'char-thorin',
          guest: { loanId: 'loan-thorin', via },
        }),
      ).toStrictEqual([
        {
          characterId: 'char-bilbo',
          name: 'Bilbo',
          actorId: 'actor-bilbo',
          manualDice: true,
          status: 'own',
        },
        lent('char-dori', 'Dori'),
        lent('char-vex', 'Vex'),
      ])
    })
  })

  describe('areIds', () => {
    it.each([
      [true, 'a string', ['char-1']],
      [true, 'strings', ['char-1', 'loan-1']],
      [false, 'an empty string', ['']],
      [false, 'an object a `where` would read as a filter', [{ not: '' }]],
      [false, 'a number', [1]],
      [false, 'undefined', [undefined]],
      [false, 'null', [null]],
      [false, 'a string and a number', ['char-1', 1]],
    ])('answers %s for %s', (want, _, values) => {
      expect(areIds(...values)).toBe(want)
    })
  })
})
