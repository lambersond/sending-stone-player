import {
  allLabelOf,
  anyUnprepared,
  emptyLevelOf,
  emptyOf,
  foundOf,
  hiddenOf,
  listedOf,
  spellCount,
} from './utils'
import { sheetSpell } from '@/mocks/sending-stone'
import type { Listed } from './types'
import type { SheetSpell, SheetSpellSection } from '@/types/sending-stone'

// The Spells tab's All or Prepared (v0.55; All's count, v0.56): what's listed, how many are hidden,
// how many there are, and the words.

// Nothing here is stored, but each test starts with this browser's storage empty all the same.
afterEach(() => localStorage.clear())

const spell = (
  id: string,
  name: string,
  prepared: SheetSpell['prepared'],
  fields: Partial<SheetSpell> = {},
) => sheetSpell({ id, name, prepared, ...fields })

const section = (
  id: string,
  slots: SheetSpellSection['slots'],
  spells: SheetSpell[],
): SheetSpellSection => ({ id, label: id, slots, spells })

/**
 * A spellbook of every kind Prepared keeps or hides: a cantrip, one prepared, one not, one always
 * prepared; a level with slots whose only spell isn't prepared; one with slots and no spells;
 * innate spells, one an item casts and one at will; and rituals not prepared, with no slots.
 */
const spellbook = [
  section('spell0', null, [spell('bolt', 'Fire Bolt', null, { level: 0 })]),
  section('spell1', { value: 2, max: 4, level: 1 }, [
    spell('shield', 'Shield', 1),
    spell('alarm', 'Alarm', 0),
    spell('cure', 'Cure Wounds', 2),
  ]),
  section('spell2', { value: 1, max: 3, level: 2 }, [spell('web', 'Web', 0)]),
  section('spell3', { value: 2, max: 2, level: 3 }, []),
  section('innate', null, [spell('misty', 'Misty Step', null)]),
  section('item', null, [
    spell('missile', 'Magic Missile', null, {
      castFrom: { name: 'Wand of Magic Missiles', usable: true },
    } as Partial<SheetSpell>),
  ]),
  section('atwill', null, [spell('light', 'Light', null)]),
  section('rituals', null, [spell('identify', 'Identify', 0)]),
]

/** A search's finds, as the sections it lists: these spells, each prepared. */
const found = (names: string[]) => [
  section(
    'spell1',
    null,
    names.map(name => spell(name, name, 1)),
  ),
]

/** What's listed, by section: its id, its spells' names, and how many it hides. */
const listed = ({ sections, hidden }: Listed) => ({
  sections: sections.map(({ id, spells, hidden: held }) => [
    id,
    spells.map(({ name }) => name),
    held,
  ]),
  hidden,
})

describe('spells-tab utils, All or Prepared (v0.55, v0.56)', () => {
  it.each<[string, SheetSpellSection[], boolean]>([
    ['nothing not prepared', [spellbook[0], spellbook[4]], false],
    ['one not prepared', spellbook, true],
    [
      'only prepared, always prepared and unsaid',
      [section('spell1', null, [spell('a', 'A', 1), spell('b', 'B', 2)])],
      false,
    ],
    ['no spells', [], false],
  ])('offers All or Prepared for %s', (_name, book, offered) => {
    expect(anyUnprepared(book)).toBe(offered)
  })

  it('lists every spell under All, counting those Prepared would hide', () => {
    expect(listed(listedOf(spellbook, { query: '', prepared: false }))).toEqual(
      {
        sections: [
          ['spell0', ['Fire Bolt'], 0],
          ['spell1', ['Shield', 'Alarm', 'Cure Wounds'], 1],
          ['spell2', ['Web'], 1],
          ['spell3', [], 0],
          ['innate', ['Misty Step'], 0],
          ['item', ['Magic Missile'], 0],
          ['atwill', ['Light'], 0],
          ['rituals', ['Identify'], 1],
        ],
        hidden: 3,
      },
    )
  })

  it('hides under Prepared only what is sent as not prepared, keeping every level with slots', () => {
    expect(listed(listedOf(spellbook, { query: '', prepared: true }))).toEqual({
      sections: [
        ['spell0', ['Fire Bolt'], 0],
        ['spell1', ['Shield', 'Cure Wounds'], 1],
        // A level with slots, its only spell hidden: kept, with its dots.
        ['spell2', [], 1],
        ['spell3', [], 0],
        ['innate', ['Misty Step'], 0],
        ['item', ['Magic Missile'], 0],
        ['atwill', ['Light'], 0],
        // No slots, and nothing left: not listed, its hidden spell counted.
      ],
      hidden: 3,
    })
  })

  it.each<[string, boolean, Listed['hidden'], [string, string[], number][]]>([
    ['alarm', false, 1, [['spell1', ['Alarm'], 1]]],
    // Nothing left of what it found: no level is listed for its slots while searching.
    ['alarm', true, 1, []],
    // Only what it matches is counted: Identify, not listed, among it.
    ['shield', true, 0, [['spell1', ['Shield'], 0]]],
    [
      'i',
      true,
      1,
      [
        ['spell0', ['Fire Bolt'], 0],
        ['spell1', ['Shield'], 0],
        ['innate', ['Misty Step'], 0],
        ['item', ['Magic Missile'], 0],
        ['atwill', ['Light'], 0],
      ],
    ],
  ])(
    'searches for “%s” in what is listed, Prepared %s, %i hidden',
    (query, prepared, hidden, sections) => {
      expect(listed(listedOf(spellbook, { query, prepared }))).toEqual({
        sections,
        hidden,
      })
    },
  )

  it('says what a search found, and how many Prepared hides of it', () => {
    expect(foundOf(found(['A', 'B']))).toBe('2 spells found')
    expect(foundOf(found(['A', 'B']), 1)).toBe('2 spells found, 1 hidden')
    expect(foundOf(found(['A']), 0)).toBe('1 spell found')
    expect(foundOf([], 2)).toBe('No spells found, 2 hidden')
    expect(foundOf([])).toBe('No spells found')
  })

  it.each<[string, SheetSpellSection[], number]>([
    // A cantrip, prepared, not, always, innate, an item's, at will and a ritual; 3rd adds none.
    ['every kind', spellbook, 9],
    ['a level with slots and no spells', [spellbook[3]], 0],
    ['nothing', [], 0],
  ])('counts every spell of %s', (_name, book, count) => {
    expect(spellCount(book)).toBe(count)
  })

  it.each([
    [1, { shown: 'All (1)', said: 'All, 1 spell' }],
    [9, { shown: 'All (9)', said: 'All, 9 spells' }],
  ])('words All with %i', (total, words) => {
    expect(allLabelOf(total)).toEqual(words)
  })

  it('says how many Prepared hides', () => {
    expect(hiddenOf(1)).toBe('1 spell hidden')
    expect(hiddenOf(9)).toBe('9 spells hidden')
  })

  it('says of a level listed empty whether Prepared hid its spells', () => {
    expect(emptyLevelOf({ ...spellbook[2], spells: [], hidden: 1 })).toBe(
      'No prepared spells of this level.',
    )
    expect(emptyLevelOf({ ...spellbook[3], hidden: 0 })).toBe(
      'No spells of this level.',
    )
  })

  it.each([
    [
      'a search under Prepared that hides a match',
      { search: true, query: ' cure ', prepared: true, hidden: 1 },
      { words: 'No prepared spells match “cure”.', showAll: true },
    ],
    [
      'a search finding nothing at all',
      { search: true, query: 'cure', prepared: true, hidden: 0 },
      { words: 'No spells match “cure”.', showAll: false },
    ],
    [
      'a search under All',
      { search: true, query: 'cure', prepared: false, hidden: 1 },
      { words: 'No spells match “cure”.', showAll: false },
    ],
    [
      'Prepared with nothing left',
      { search: false, query: '', prepared: true, hidden: 2 },
      { words: 'No prepared spells.', showAll: true },
    ],
    [
      'no spells yet',
      { search: false, query: '', prepared: false, hidden: 0 },
      { words: 'No spells to show yet.', showAll: false },
    ],
  ])('says, with nothing listed, for %s: %o', (_name, given, said) => {
    expect(emptyOf(given)).toEqual(said)
  })
})
