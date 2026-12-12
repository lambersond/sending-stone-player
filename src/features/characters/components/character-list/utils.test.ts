import { deleteEnds, listRows, rowLine } from './utils'
import type { Character } from '@/types/character'
import type { HeldLoan, ListedCharacter } from '@/types/loans'

const character = (id: string, name: string): Character => ({
  id,
  name,
  gameUrl: 'https://erebor.forge-vtt.com',
  campaignTitle: 'Erebor',
  campaignId: 'c1',
  actorId: `actor-${id}`,
})

/** One of the player's own characters, with those lent to them through it. */
const own = (name: string, ...held: HeldLoan[]): ListedCharacter => ({
  ...character(name.toLowerCase(), name),
  held,
})

/** A character lent to the player, by its loan. */
const lent = (name: string): HeldLoan => ({
  ...character(name.toLowerCase(), name),
  loanId: `loan-${name.toLowerCase()}`,
})

/** The rows, by name, each lent one with the id of the player's own it's held through. */
const named = (characters: ListedCharacter[]) =>
  listRows(characters).map(row =>
    row.kind === 'own'
      ? row.character.name
      : `${row.loan.name} (${row.loan.loanId}) through ${row.backId}`,
  )

describe('listRows (item 107, choice 13)', () => {
  it.each([
    ['none', [], []],
    [
      'their own alone, in the order read',
      [own('Vex'), own('Ada')],
      ['Vex', 'Ada'],
    ],
    [
      'those lent through one right after it, by name',
      [own('Ada'), own('Vex', lent('Thorin'), lent('Bram')), own('Zed')],
      [
        'Ada',
        'Vex',
        'Bram (loan-bram) through vex',
        'Thorin (loan-thorin) through vex',
        'Zed',
      ],
    ],
    [
      'each own character’s after it',
      [own('Ada', lent('Thorin')), own('Vex', lent('Bram'))],
      [
        'Ada',
        'Thorin (loan-thorin) through ada',
        'Vex',
        'Bram (loan-bram) through vex',
      ],
    ],
  ])('lists %s', (_, characters, rows) => {
    expect(named(characters)).toEqual(rows)
  })
})

describe('rowLine', () => {
  it.each([
    ['Erebor', 'Erebor · erebor.forge-vtt.com'],
    ['', 'No campaign · erebor.forge-vtt.com'],
  ])('says the campaign %p and the game', (campaignTitle, line) => {
    expect(rowLine({ ...character('vex', 'Vex'), campaignTitle })).toBe(line)
  })
})

describe('deleteEnds (item 107)', () => {
  it.each<[string, { name: string } | undefined, { name: string }[], string[]]>(
    [
      [
        'nothing of a character neither lent nor held through',
        undefined,
        [],
        [],
      ],
      [
        'its guest’s play, by their character, while it’s lent',
        { name: 'Vex' },
        [],
        ['Vex’s player stops playing Thorin too.'],
      ],
      [
        'the player’s own of each character lent to them through it',
        undefined,
        [{ name: 'Bram' }, { name: 'Gimli' }],
        ['You stop playing Bram too.', 'You stop playing Gimli too.'],
      ],
      [
        'both, its guest’s first',
        { name: 'Vex' },
        [{ name: 'Bram' }],
        [
          'Vex’s player stops playing Thorin too.',
          'You stop playing Bram too.',
        ],
      ],
    ],
  )('says %s', (_, lentTo, held, ends) => {
    expect(deleteEnds('Thorin', lentTo, held)).toEqual(ends)
  })
})
