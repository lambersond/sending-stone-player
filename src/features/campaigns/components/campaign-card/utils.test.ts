import { loanControl, removeEnds } from './utils'
import type { CharacterRow } from './types'
import type { LendOffer } from '@/types/loans'

const VEX: LendOffer = {
  characterId: 'char-vex',
  player: 'Bob',
  character: 'Vex',
  holds: [],
}
const LENT_TO = { loanId: 'loan-1', player: 'Bob' }

describe('campaign-card/utils (item 107)', () => {
  describe('loanControl', () => {
    it.each<[string, Partial<CharacterRow>, ReturnType<typeof loanControl>]>([
      ['a row no player has chosen', { offers: [VEX] }, undefined],
      // A row with no one to offer, its Gamemaster's own among them, as listOwnedCampaigns gives
      // it, its offers left out; and with them given, but none. Each catches what the other
      // doesn't: a Lend drawn for offers left out, and one drawn for an empty list.
      [
        'a row with no one to offer, as its Gamemaster’s own',
        { characterId: 'char-gm' },
        undefined,
      ],
      [
        'a row whose offers are empty',
        { characterId: 'char-1', offers: [] },
        undefined,
      ],
      [
        'a row with someone to offer',
        { characterId: 'char-1', offers: [VEX] },
        { kind: 'lend', offers: [VEX] },
      ],
      // Never both: it can't be lent again until it's taken back.
      [
        'a lent row, though others are offered',
        { characterId: 'char-1', lentTo: LENT_TO, offers: [VEX] },
        { kind: 'take-back', lentTo: LENT_TO },
      ],
    ])('%s', (_, row, control) => {
      expect(loanControl({ characterId: undefined, ...row })).toEqual(control)
    })
  })

  describe('removeEnds', () => {
    it.each<[string, Partial<CharacterRow>, string[]]>([
      ['a row with no loans', {}, []],
      ['a lent row', { lentTo: LENT_TO }, ['Bob stops playing Thorin too.']],
      [
        'a row whose player plays others lent to them',
        {
          holds: [
            { name: 'Bram', player: 'Carol' },
            { name: 'Gimli', player: 'Dain' },
          ],
        },
        [
          'Alice stops playing Bram for Carol too.',
          'Alice stops playing Gimli for Dain too.',
        ],
      ],
      [
        'both, its own guest first',
        { lentTo: LENT_TO, holds: [{ name: 'Bram', player: 'Carol' }] },
        [
          'Bob stops playing Thorin too.',
          'Alice stops playing Bram for Carol too.',
        ],
      ],
    ])('%s', (_, row, ends) => {
      expect(removeEnds({ name: 'Thorin', player: 'Alice', ...row })).toEqual(
        ends,
      )
    })
  })
})
