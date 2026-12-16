import { onItsWayWords, usedWords } from './tray-words'
import type { Creature } from '../types'
import type { LocalUse, TableRollState } from '@/types/roll'

// Hit points set from the app (module 0.44.0), as the tray's line and the toasts say their way:
// the change made as the game says the numbers are, and why one wasn't.

/** Thorin's change, the GM's fall: 22 → 21, temporary 3 → 0. */
const fall: LocalUse = {
  kind: 'use',
  id: 'u-hp',
  label: 'Hit points',
  spell: false,
  hitPoints: { value: 21, temp: 0, from: { value: 22, temp: 3 } },
  at: 0,
}
const wolf: Creature = {
  name: 'Wolf',
  relation: { kind: 'owned', of: 'Thorin' },
  character: 'Thorin',
}
const way = (fields: Partial<TableRollState>): TableRollState => ({
  status: 'done',
  hitPoints: true,
  ...fields,
})

describe('features/rolling/utils/tray-words, hit points set', () => {
  it.each([
    [
      'on its way',
      way({ status: 'sending' }),
      undefined,
      'Sending to your Gamemaster’s game…',
    ],
    [
      'being set',
      way({ status: 'rolling' }),
      undefined,
      'Setting it in your Gamemaster’s game…',
    ],
    [
      'set, as the game says',
      way({ hitPointsNow: { value: 21, temp: 0, max: 30 } }),
      undefined,
      'Hit points now 21 / 30',
    ],
    [
      'a companion’s, set',
      way({ hitPointsNow: { value: 7, temp: 0, max: 11 } }),
      wolf,
      'Wolf’s hit points now 7 / 11',
    ],
    [
      'refused, changed in Foundry',
      way({ status: 'refused', reason: 'changed' }),
      undefined,
      'Couldn’t set your hit points: they changed in Foundry; look again',
    ],
    [
      'refused by the server, one on its way',
      way({ status: 'refused', reason: 'moving' }),
      undefined,
      'Couldn’t set your hit points: a change to these hit points is still on its way',
    ],
    [
      'stopped in Foundry',
      way({ status: 'failed', reason: 'cancelled' }),
      undefined,
      'Couldn’t set your hit points: a module in Foundry stopped it',
    ],
    [
      'a companion’s, no longer its character’s',
      way({ status: 'failed', reason: 'unknown' }),
      wolf,
      'Couldn’t set Wolf’s hit points: Wolf isn’t one of Thorin’s companions in your Gamemaster’s game now',
    ],
  ])('says one %s', (_name, state, creature, words) => {
    expect(usedWords(fall, state, 'player', creature)).toBe(words)
  })
})

describe('features/rolling/utils/tray-words, the dice the game asks for (module 0.44.0)', () => {
  it('says a roll the game holds asking for them waits for the player’s dice', () => {
    expect(
      onItsWayWords({ status: 'rolling', diceAsked: true }, 'player'),
    ).toBe('Waiting for your dice…')
    expect(onItsWayWords({ status: 'rolling' }, 'player')).toBe(
      'Rolling in your Gamemaster’s game…',
    )
  })
})

describe('features/rolling/utils/tray-words, a summoning cast (module 0.54.0)', () => {
  /** Find Familiar cast, an Owl, or Pack of Wolves used, two wolves. */
  const familiar: LocalUse = {
    kind: 'use',
    id: 'u-ff',
    label: 'Find Familiar',
    spell: true,
    placing: 'one',
    at: 0,
  }
  const wolves: LocalUse = {
    ...familiar,
    id: 'u-pw',
    label: 'Pack of Wolves',
    spell: false,
    placing: 'many',
  }

  it.each<[string, LocalUse, 'player' | 'gm', string]>([
    [
      'one creature, at the player’s seat',
      familiar,
      'player',
      'Cast at the table · your Gamemaster places the creature in Foundry',
    ],
    [
      'more, at the player’s seat',
      wolves,
      'player',
      'Used at the table · your Gamemaster places the creatures in Foundry',
    ],
    [
      'one creature, at the Gamemaster’s',
      familiar,
      'gm',
      'Cast at the table · you place the creature in Foundry',
    ],
    [
      'more, at the Gamemaster’s',
      wolves,
      'gm',
      'Used at the table · you place the creatures in Foundry',
    ],
  ])('says who places %s once it’s cast', (_name, roll, role, words) => {
    expect(usedWords(roll, { status: 'done' }, role)).toBe(words)
  })

  it('says nothing of placing for one refused, failed or on its way', () => {
    for (const state of [
      { status: 'refused', reason: 'creature' },
      { status: 'failed', reason: 'cancelled' },
      { status: 'sending' },
    ] as TableRollState[]) {
      expect(usedWords(familiar, state, 'player')).not.toMatch(/places/)
    }
    expect(
      usedWords(familiar, { status: 'refused', reason: 'creature' }, 'player'),
    ).toBe(
      'Not cast at the table: that creature can’t be summoned that way at that level',
    )
  })
})

// Module 0.58.0 (item 128): a counter's uses spent restored, as the tray's line says it, and why
// one wasn't, made only from the count the page showed, never past the most.
describe('features/rolling/utils/tray-words, a summoning’s creature chosen (module 0.58.0, item 130)', () => {
  const animals: LocalUse = {
    kind: 'use',
    id: 'u-ca',
    label: 'Conjure Animals',
    spell: true,
    placing: 'many',
    creature: '2 × Wolf',
    at: 0,
  }

  it.each<[string, LocalUse, 'player' | 'gm', string]>([
    [
      'two wolves, at the player’s seat',
      animals,
      'player',
      'Cast at the table · your Gamemaster places 2 × Wolf in Foundry',
    ],
    [
      'one owl, at the Gamemaster’s',
      {
        ...animals,
        placing: 'one',
        creature: 'Owl',
        label: 'Wild Companion',
        spell: false,
      },
      'gm',
      'Used at the table · you place Owl in Foundry',
    ],
  ])('names the creature chosen, %s', (_name, roll, role, words) => {
    expect(usedWords(roll, { status: 'done' }, role)).toBe(words)
  })
})

describe('features/rolling/utils/tray-words, charges restored (module 0.58.0)', () => {
  /** One of Wild Shape restored. */
  const restored: LocalUse = {
    kind: 'use',
    id: 'u-rs',
    label: 'Wild Shape',
    spell: false,
    restored: 1,
    at: 0,
  }

  it.each<[string, TableRollState, string]>([
    ['made', { status: 'done' }, 'Restored 1 at the table'],
    [
      'refused at full',
      { status: 'refused', reason: 'full', restore: true },
      'Not restored at the table: none is used yet',
    ],
    [
      'refused as changed',
      { status: 'refused', reason: 'changed', restore: true },
      'Not restored at the table: the uses changed in Foundry; look again',
    ],
  ])('says one %s', (_name, state, words) => {
    expect(usedWords(restored, state, 'player')).toBe(words)
  })
})

// Module 0.58.0 (item 129): a use made as it is says what's left to the Gamemaster in Foundry.
describe('features/rolling/utils/tray-words, a use finished in Foundry (module 0.58.0)', () => {
  const lost: LocalUse = {
    kind: 'use',
    id: 'u-lost',
    label: 'Conjure Animals',
    spell: true,
    finishing: 'card',
    at: 0,
  }
  const shape: LocalUse = {
    ...lost,
    id: 'u-shape',
    label: 'Shape of the Wolf',
    spell: false,
    finishing: 'transform',
  }

  // Changed on purpose (item 174, Q12): from module 0.62.0 any use finished from its card, a
  // summoning whose creature isn't in Foundry among them, says who finishes it there.
  it.each<[string, LocalUse, 'player' | 'gm', string]>([
    [
      'a use finished from its card, at the player’s seat',
      lost,
      'player',
      'Cast at the table · your Gamemaster finishes it from its card in Foundry',
    ],
    [
      'a use finished from its card, at the Gamemaster’s',
      lost,
      'gm',
      'Cast at the table · you finish it from its card in Foundry',
    ],
    [
      'a transformation, at the player’s seat',
      shape,
      'player',
      'Used at the table · your Gamemaster transforms from its card in Foundry',
    ],
    [
      'a transformation, at the Gamemaster’s',
      shape,
      'gm',
      'Used at the table · you transform from its card in Foundry',
    ],
    // Module 0.62.0 (item 150): one whose creature the sheet names says it, with its article.
    [
      'a transformation into a creature named, at the player’s seat',
      { ...shape, creature: 'Wolf' },
      'player',
      'Used at the table · your Gamemaster transforms the targets into a Wolf from its card in Foundry',
    ],
    [
      'a transformation into a creature named, at the Gamemaster’s',
      { ...shape, creature: 'Wolf' },
      'gm',
      'Used at the table · you transform the targets into a Wolf from its card in Foundry',
    ],
    [
      'a transformation into an Owl',
      { ...shape, creature: 'Owl' },
      'player',
      'Used at the table · your Gamemaster transforms the targets into an Owl from its card in Foundry',
    ],
  ])('says what’s left of %s', (_name, roll, role, words) => {
    expect(usedWords(roll, { status: 'done' }, role)).toBe(words)
  })

  // A transformation made as it is is refused "activity" for several causes: a spell's cast at a
  // level where dnd5e doesn't offer it one creature, or any at its own level (a feature's always
  // is), where Midi-QOL now makes its uses or the item changed since the sheet was sent. The words
  // name no cause, at either seat; any other refusal, or a summoning's, as before.
  it.each<[string, LocalUse, string, string]>([
    [
      'a spell’s transformation at a level with a choice',
      { ...shape, label: 'Shapes of the Pack', spell: true },
      'activity',
      'Not cast at the table: it can’t be cast from Sending Stone now, so cast it in Foundry',
    ],
    [
      'a feature’s, at its own level',
      shape,
      'activity',
      'Not used at the table: it can’t be used from Sending Stone now, so use it in Foundry',
    ],
    [
      'a transformation with nothing left',
      shape,
      'consume',
      'Not used at the table: there’s nothing left to use it with',
    ],
    [
      'a summoning',
      lost,
      'activity',
      'Not cast at the table: it can’t be used from Sending Stone',
    ],
  ])('says why %s was refused', (_name, roll, reason, words) => {
    for (const role of ['player', 'gm'] as const) {
      expect(usedWords(roll, { status: 'failed', reason }, role)).toBe(words)
    }
  })
})
// Module 0.59.0 (item 132): a transformation with a choice cast from here says whom it transforms,
// into what, and who does: the Gamemaster from its card, or the game as it was cast.
describe('features/rolling/utils/tray-words, a transformation with a choice (module 0.59.0)', () => {
  const polymorph: LocalUse = {
    kind: 'use',
    id: 'u-poly',
    label: 'Polymorph',
    spell: true,
    finishing: 'transform',
    transforming: { into: 'Wolf', whom: 'Gorrak', transformed: false },
    at: 0,
  }
  const cast = (transforming: LocalUse['transforming']): LocalUse => ({
    ...polymorph,
    finishing: transforming?.transformed ? undefined : 'transform',
    transforming,
  })

  it.each<[string, LocalUse, 'player' | 'gm', string]>([
    [
      'into a creature chosen, at the player’s seat',
      polymorph,
      'player',
      'Cast at the table · your Gamemaster transforms Gorrak into a Wolf from the card',
    ],
    [
      'into a creature chosen, at the Gamemaster’s',
      polymorph,
      'gm',
      'Cast at the table · you transform Gorrak into a Wolf from the card',
    ],
    [
      'with none chosen, at no one',
      cast({ into: null, whom: null, transformed: false }),
      'player',
      'Cast at the table · your Gamemaster transforms the targets from the card',
    ],
    [
      'as it was cast',
      cast({ into: 'Ape', whom: 'Gorrak and Vex', transformed: true }),
      'player',
      'Cast at the table · Gorrak and Vex transformed into an Ape',
    ],
    [
      'as it was cast, at its user',
      cast({ into: 'Riding Horse', whom: null, transformed: true }),
      'gm',
      'Cast at the table · transformed into a Riding Horse',
    ],
    [
      'as it was cast, into nothing named',
      cast({ into: null, whom: 'Gorrak', transformed: true }),
      'player',
      'Cast at the table',
    ],
  ])('says one cast %s', (_name, roll, role, words) => {
    expect(usedWords(roll, { status: 'done' }, role)).toBe(words)
  })

  it.each<[string, string, string]>([
    [
      'a creature the game found didn’t fit',
      'creature',
      'Not cast at the table: that creature can’t be chosen for it at that level',
    ],
    [
      'an activity it no longer takes, naming no transformation as it is',
      'activity',
      'Not cast at the table: it can’t be used from Sending Stone',
    ],
  ])('says why one was refused: %s', (_name, reason, words) => {
    for (const role of ['player', 'gm'] as const) {
      expect(usedWords(polymorph, { status: 'failed', reason }, role)).toBe(
        words,
      )
    }
  })
})
