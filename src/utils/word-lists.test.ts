import { listed } from './word-lists'

describe('utils/word-lists (item 159)', () => {
  it.each([
    [[], undefined, ''],
    [['Thorin'], undefined, 'Thorin'],
    [['Thorin', 'Vex'], undefined, 'Thorin and Vex'],
    [['Thorin', 'Vex', 'Rook'], undefined, 'Thorin, Vex and Rook'],
    [['Thorin', 'Vex', 'Rook'], 'or', 'Thorin, Vex or Rook'],
  ])('lists %j, the last after %j, as %j', (words, last, sentence) => {
    expect(listed(words, last)).toBe(sentence)
  })
})
