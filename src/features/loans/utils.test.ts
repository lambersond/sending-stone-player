import {
  endedSaid,
  giveBackWords,
  lentCogWords,
  lentOutCogWords,
  lentOutWords,
  linkLabel,
  newlySaid,
  newsKey,
  newsSaid,
  newsWords,
  statusLine,
  takeBackWords,
  takenBackWords,
} from './utils'
import type { AlsoLink, LinkNews } from '@/types/loans'

const TURN: LinkNews = { kind: 'turn' }
const SAVE: LinkNews = { kind: 'ask', label: 'Dexterity saving throw' }
const DICE: LinkNews = { kind: 'ask', label: 'Longsword', dice: true }
const SOME_DICE: LinkNews = { kind: 'ask', label: '', dice: true }
const WISDOM_SAVE: LinkNews = { kind: 'ask', label: 'Wisdom saving throw' }
const SOME_ASK: LinkNews = { kind: 'ask', label: '' }

/** Thorin, lent to the guest, with the news given. */
const thorin = (...news: LinkNews[]): AlsoLink => ({
  characterId: 'char-thorin',
  name: 'Thorin',
  status: 'lent',
  news,
})

/** Bram, lent to the guest too, with the news given. */
const bram = (...news: LinkNews[]): AlsoLink => ({
  characterId: 'char-bram',
  name: 'Bram',
  status: 'lent',
  news,
})

describe('newsWords and newsSaid', () => {
  it.each([
    ['its turn', 'Thorin', TURN, 'Thorin’s turn', 'Thorin’s turn.'],
    [
      'a save asked',
      'Thorin',
      SAVE,
      'Asked for a Dexterity saving throw',
      'Thorin is asked for a Dexterity saving throw.',
    ],
    [
      'the dice of a roll asked',
      'Thorin',
      DICE,
      'Asked for the dice of Longsword',
      'Thorin is asked for the dice of Longsword.',
    ],
    [
      'dice asked with nothing naming them',
      'Thorin',
      SOME_DICE,
      'Asked for dice',
      'Thorin is asked for dice.',
    ],
    [
      'a name ending in "s" its turn',
      'Bras',
      TURN,
      'Bras’s turn',
      'Bras’s turn.',
    ],
  ])('say %s', (_, name, news, words, said) => {
    expect(newsWords(name, news)).toBe(words)
    expect(newsSaid(name, news)).toBe(said)
  })
})

describe('statusLine and linkLabel', () => {
  it.each([
    [
      'the guest’s own, with no news',
      { ...thorin(), name: 'Vex', status: 'own' as const },
      'Your character',
      'Vex, your character',
    ],
    ['one lent, with no news', thorin(), 'Lent to you', 'Thorin, lent to you'],
    ['its turn', thorin(TURN), 'Thorin’s turn', 'Thorin, Thorin’s turn'],
    [
      'an ask',
      thorin(SAVE),
      'Asked for a Dexterity saving throw',
      'Thorin, asked for a Dexterity saving throw',
    ],
    [
      'an ask and its turn, in the order the view gives them',
      thorin(SAVE, TURN),
      'Asked for a Dexterity saving throw · Thorin’s turn',
      'Thorin, asked for a Dexterity saving throw, Thorin’s turn',
    ],
    [
      'the dice asked and its turn',
      thorin(DICE, TURN),
      'Asked for the dice of Longsword · Thorin’s turn',
      'Thorin, asked for the dice of Longsword, Thorin’s turn',
    ],
    [
      'a name ending in "s", its turn',
      { ...thorin(TURN), name: 'Bras' },
      'Bras’s turn',
      'Bras, Bras’s turn',
    ],
  ])('say %s', (_, link, line, label) => {
    expect(statusLine(link)).toBe(line)
    expect(linkLabel(link)).toBe(label)
  })
})

describe('endedSaid', () => {
  it('says the link’s character was taken back', () => {
    expect(endedSaid('Thorin')).toBe('Thorin was taken back.')
  })
})

describe('newlySaid and newsKey', () => {
  it.each([
    ['nothing with nothing new', [thorin(SAVE)], [thorin(SAVE)], ''],
    [
      'a new ask',
      [thorin()],
      [thorin(SAVE)],
      'Thorin is asked for a Dexterity saving throw.',
    ],
    [
      'only the news that’s new, not what was there',
      [thorin(SAVE)],
      [thorin(SAVE, TURN)],
      'Thorin’s turn.',
    ],
    ['nothing as news goes', [thorin(SAVE, TURN)], [thorin(TURN)], ''],
    [
      'another ask in its place',
      [thorin(SAVE)],
      [thorin(DICE)],
      'Thorin is asked for the dice of Longsword.',
    ],
    [
      'another ask, only its name changed',
      [thorin(SAVE)],
      [thorin(WISDOM_SAVE)],
      'Thorin is asked for a Wisdom saving throw.',
    ],
    [
      'another ask, only its dice changed',
      [thorin(SOME_ASK)],
      [thorin(SOME_DICE)],
      'Thorin is asked for dice.',
    ],
    [
      'each link’s, in the order the view gives them',
      [thorin(), bram()],
      [thorin(SAVE, TURN), bram(DICE)],
      'Thorin is asked for a Dexterity saving throw. Thorin’s turn. Bram is asked for the dice of Longsword.',
    ],
    ['a link gone', [thorin(SAVE), bram()], [bram()], 'Thorin was taken back.'],
    [
      'a new link’s news, not that it came',
      [thorin()],
      [thorin(), bram(TURN)],
      'Bram’s turn.',
    ],
  ])('say %s', (_, before, now, said) => {
    expect(newlySaid(before, now)).toBe(said)
  })

  it.each([
    [
      'the same as the view is read again',
      [thorin(SAVE)],
      [thorin(SAVE)],
      true,
    ],
    [
      'the same as a name changes',
      [thorin()],
      [{ ...thorin(), name: 'T' }],
      true,
    ],
    ['changed as news comes', [thorin()], [thorin(TURN)], false],
    ['changed as an ask changes', [thorin(SAVE)], [thorin(DICE)], false],
    [
      'changed as only an ask’s name changes',
      [thorin(SAVE)],
      [thorin(WISDOM_SAVE)],
      false,
    ],
    [
      'changed as only an ask’s dice change',
      [thorin(SOME_ASK)],
      [thorin(SOME_DICE)],
      false,
    ],
    ['changed as a link goes', [thorin()], [], false],
  ])('keys the links and their news, %s', (_, before, now, same) => {
    expect(newsKey(before) === newsKey(now)).toBe(same)
  })
})

describe('lentCogWords and giveBackWords', () => {
  it.each([
    [
      'Thorin',
      'Thorin is lent to you.',
      'Give back Thorin',
      'Give back Thorin?',
      'You stop playing Thorin. Your Gamemaster can lend Thorin to you again.',
    ],
    [
      'Bras',
      'Bras is lent to you.',
      'Give back Bras',
      'Give back Bras?',
      'You stop playing Bras. Your Gamemaster can lend Bras to you again.',
    ],
  ])('says %s is lent, and asks first', (name, line, label, title, body) => {
    expect(lentCogWords(name)).toEqual({ line, label })
    expect(giveBackWords(name)).toEqual({ title, body, confirm: 'Give back' })
  })
})

describe('takenBackWords', () => {
  it.each([
    [true, 'Your Gamemaster took Thorin back'],
    [false, 'Thorin’s player took Thorin back'],
  ])(
    'says who took the character back (by the Gamemaster: %s), and the way back',
    (byGm, who) => {
      expect(
        takenBackWords({
          name: 'Thorin',
          byGm,
          back: { id: 'char-vex', name: 'Vex' },
        }),
      ).toEqual({
        heading: 'Thorin was taken back',
        body: `${who}, so you no longer play Thorin. Rolls you sent that hadn’t reached the game yet were dropped.`,
        back: 'Back to Vex',
      })
    },
  )

  it('makes no special case of a name ending in s', () => {
    expect(
      takenBackWords({
        name: 'Bras',
        byGm: false,
        back: { id: 'char-vex', name: 'Vex' },
      }).body,
    ).toMatch(/^Bras’s player took Bras back,/)
  })
})

describe('lentOutWords, lentOutCogWords and takeBackWords, the absent player’s (item 107)', () => {
  it.each([
    [
      'Vex',
      'Thorin',
      'Vex’s player is playing Thorin for you, lent by your Gamemaster.',
      'Take back Thorin',
      'Take back Thorin?',
      'Vex’s player stops playing Thorin. Rolls they’ve sent that haven’t reached your Gamemaster’s game yet are dropped.',
    ],
    [
      'Bras',
      'Thorin',
      'Bras’s player is playing Thorin for you, lent by your Gamemaster.',
      'Take back Thorin',
      'Take back Thorin?',
      'Bras’s player stops playing Thorin. Rolls they’ve sent that haven’t reached your Gamemaster’s game yet are dropped.',
    ],
    [
      'Vex',
      'Bras',
      'Vex’s player is playing Bras for you, lent by your Gamemaster.',
      'Take back Bras',
      'Take back Bras?',
      'Vex’s player stops playing Bras. Rolls they’ve sent that haven’t reached your Gamemaster’s game yet are dropped.',
    ],
  ])(
    'says %s’s player plays %s, lent by the Gamemaster, and asks first',
    (guest, name, line, label, title, body) => {
      expect(lentOutWords(guest, name)).toBe(line)
      expect(lentOutCogWords(guest, name)).toEqual({ line, label })
      expect(takeBackWords(guest, name)).toEqual({
        title,
        body,
        confirm: 'Take back',
      })
    },
  )
})
