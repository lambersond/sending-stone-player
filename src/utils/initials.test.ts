import { initials } from './initials'

describe('utils/initials', () => {
  describe('with `?` for none, as a speaker’s avatar and a creature’s tab draw it', () => {
    it.each([
      ['Thorin Oakenshield', 'TO'],
      ['vex', 'V'],
      ['Gimli son of Gloin', 'GS'],
      ['🐉 Ember', '🐉E'],
      ['  ', '?'],
    ])('%j -> %j', (name, expected) => {
      expect(initials(name)).toBe(expected)
    })
  })

  describe('with nothing for none, as a portrait and a player’s seat draw it (item 159)', () => {
    it.each([
      ['Alice', 'A'],
      ['alice smith', 'AS'],
      ['Mary Jane Watson', 'MJ'],
      ['  Bob   Brown ', 'BB'],
      ['Éowyn of Rohan', 'ÉO'],
      ['', ''],
    ])('draws %j as %j', (name, letters) => {
      expect(initials(name, '')).toBe(letters)
    })
  })
})
