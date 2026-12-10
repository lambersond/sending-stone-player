import { capitalized } from './capitals'

describe('utils/capitals (item 136)', () => {
  it.each([
    ['your Gamemaster’s game', 'Your Gamemaster’s game'],
    ['fire', 'Fire'],
    ['Proficient', 'Proficient'],
    // No letter first: nothing to put in capitals.
    ['1st-level spell slot', '1st-level spell slot'],
    ['', ''],
  ])('%j starts a sentence as %j', (text, sentence) => {
    expect(capitalized(text)).toBe(sentence)
  })
})
