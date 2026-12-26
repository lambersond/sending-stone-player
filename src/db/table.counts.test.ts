/**
 * @jest-environment node
 */
import { playerSeat } from './seats'
import { getTableView } from './table'
import { heldIceKnife } from '@/mocks/dice-asks'
import { combat, mockCompanionEntry, PARTY } from '@/mocks/sending-stone'
import { prismaFake, queriesMade, resetPrisma } from '@/utils/test-utils-node'
import type { SheetSeat } from '@/types/character'
import type { TableView } from '@/types/table'

/*
 * What a table's view reads of what its campaign has only now and then. The campaign's own read
 * counts each kind, and only a kind it counted any of is read: over a database that counts its own
 * rows by what the app asks, so a count that left out what a read would find shows here.
 */

const NOW = Date.parse('2026-12-25T20:00:00.000Z')
const ORIGIN = 'https://my-game.forge-vtt.com'
/** A moment this many milliseconds before now, or after it where it's negative. */
const ago = (ms: number) => new Date(NOW - ms)
const DAY = 86_400_000

/** Bilbo's player at Bilbo's own page, who types in their dice. */
const bilbo: SheetSeat = {
  ...playerSeat(
    {
      id: 'char-bilbo',
      name: 'Bilbo',
      gameUrl: ORIGIN,
      campaignTitle: 'The Lonely Mountain',
      campaignId: 'c1',
      actorId: 'bilbo',
    },
    'user-bilbo',
  ),
  manualDice: true,
}
const gm: SheetSeat = {
  ...bilbo,
  role: 'gm',
  userId: 'user-gm',
  characterId: null,
}

const campaign = {
  id: 'c1',
  origin: ORIGIN,
  title: 'The Lonely Mountain',
  version: 7,
  worldTitle: 'Middle-earth',
  lastSeenAt: ago(5000),
  characters: [
    { id: 'bilbo', name: 'Bilbo' },
    { id: PARTY.thorin, name: 'Thorin' },
    { id: PARTY.vex, name: 'Vex' },
  ],
  companions: [mockCompanionEntry({ of: ['bilbo'] })],
  rollsEnabled: true,
  rollKinds: ['save', 'dice'],
  rollFeatures: [
    'prompts',
    'companionPrompts',
    'manualDice',
    'diceAsks',
    'gmRolls',
  ],
  bridgePolledAt: ago(1000),
}

/** A save Midi-QOL asks of an actor, or a companion by its key, still open. */
const save = (actorId: string, fields: object = {}) => ({
  campaignId: 'c1',
  promptId: `m1-${actorId}`,
  actorId,
  data: {
    type: 'save',
    abilities: ['dex'],
    dc: 13,
    label: 'Fireball',
    messageId: 'm1',
    source: 'midi',
  },
  openedAt: ago(20_000),
  expiresAt: ago(-10_000),
  closedAt: null,
  closedReason: null,
  ...fields,
})

/** The dice the game asks for of an actor, or a companion in its character's runs, still open. */
const dice = (actorId: string, fields: object = {}) => ({
  campaignId: 'c1',
  ...heldIceKnife({ actorId, askedAt: ago(5000), expiresAt: ago(-55_000) }),
  ...fields,
})

/** A roll the Gamemaster made as Bilbo a minute ago, said to have been made. */
const roll = (fields: object = {}) => ({
  id: 'roll-gm',
  campaignId: 'c1',
  actorId: 'bilbo',
  role: 'gm',
  kind: 'save',
  label: 'Dexterity saving throw',
  payload: { kind: 'save', ability: 'dex' },
  status: 'done',
  createdAt: ago(60_000),
  claimedAt: ago(59_000),
  completedAt: ago(58_000),
  result: { id: 'roll-gm', status: 'done' },
  ...fields,
})

/** Thorin, lent to Bilbo's player, who types in his dice. */
const thorinLent = {
  id: 'loan-thorin',
  campaignId: 'c1',
  characterId: 'char-thorin',
  guestCharacterId: 'char-bilbo',
  actorId: PARTY.thorin,
  manualDice: true,
  character: { name: 'Thorin' },
  guestCharacter: { name: 'Bilbo' },
}

const fight = { campaignId: 'c1', data: combat() }

/** What a view asks of a campaign with these rows, beside the campaign, its chat and its sheet. */
const viewOver = async (
  seat: SheetSeat,
  rows: Parameters<typeof prismaFake>[0],
) => {
  const database = prismaFake({
    campaign: [campaign, { ...campaign, id: 'c2' }],
    chatMessage: [],
    actorSheet: [],
    combat: [],
    rollPrompt: [],
    rollRequest: [],
    diceAsk: [],
    characterLoan: [],
    ...rows,
  })
  const view = await getTableView(seat)
  const always = new Set([
    'campaign.findUnique',
    'chatMessage.findMany',
    'actorSheet.findUnique',
  ])
  const [{ args }] = database.calls
  const { select } = args as { select: { _count: { select: object } } }
  return {
    view,
    read: queriesMade().filter(query => !always.has(query)),
    counted: Object.keys(select._count.select),
  }
}

describe('db/table, what its campaign has only now and then', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
    resetPrisma()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it.each<
    [string, Parameters<typeof prismaFake>[0], string[], Partial<TableView>]
  >([
    [
      'a fight',
      { combat: [fight] },
      ['combat.findMany'],
      { combats: [expect.objectContaining({ id: 'cmbt1' })] },
    ],
    [
      'a save asked of the character',
      { rollPrompt: [save('bilbo')] },
      ['rollPrompt.findMany', 'rollPrompt.findMany'],
      { prompts: [expect.objectContaining({ id: 'm1-bilbo' })] },
    ],
    [
      'a save whose time ran out moments ago, which the game may still take',
      { rollPrompt: [save('bilbo', { expiresAt: ago(10_000) })] },
      ['rollPrompt.findMany', 'rollPrompt.findMany'],
      { prompts: [expect.objectContaining({ id: 'm1-bilbo' })] },
    ],
    [
      'a save that closed just now, to say how',
      {
        rollPrompt: [
          save('bilbo', { closedAt: ago(3000), closedReason: 'rolled' }),
        ],
      },
      ['rollPrompt.findMany', 'rollPrompt.findMany'],
      { prompts: [expect.objectContaining({ closed: 'rolled' })] },
    ],
    [
      'a save asked only of a companion',
      { rollPrompt: [save('wolfBrakka')] },
      ['rollPrompt.findMany', 'rollPrompt.findMany'],
      {
        prompts: [],
        companionPrompts: [expect.objectContaining({ key: 'wolfBrakka' })],
      },
    ],
    [
      'dice asked for only in a companion’s run',
      { diceAsk: [dice('wolfBrakka', { ofActorId: 'bilbo' })] },
      ['diceAsk.findMany', 'diceAsk.findMany'],
      {
        companionPrompts: [
          expect.objectContaining({ key: 'wolfBrakka', dice: true }),
        ],
      },
    ],
    [
      'a save asked only of a character lent to the player',
      { characterLoan: [thorinLent], rollPrompt: [save(PARTY.thorin)] },
      [
        'rollPrompt.findMany',
        'rollPrompt.findMany',
        'characterLoan.findMany',
        'rollPrompt.findMany',
      ],
      {
        alsoPlaying: [
          expect.objectContaining({
            characterId: 'char-thorin',
            news: [{ kind: 'ask', label: 'Dexterity saving throw' }],
          }),
        ],
      },
    ],
    [
      'dice asked for only of a character lent to the player, who types them',
      { characterLoan: [thorinLent], diceAsk: [dice(PARTY.thorin)] },
      [
        'diceAsk.findMany',
        'diceAsk.findMany',
        'characterLoan.findMany',
        'diceAsk.findMany',
      ],
      {
        alsoPlaying: [
          expect.objectContaining({
            news: [
              { kind: 'ask', label: 'Ice Knife: Shard Explosion', dice: true },
            ],
          }),
        ],
      },
    ],
    [
      'a roll the Gamemaster made as the character',
      { rollRequest: [roll()] },
      ['rollRequest.findMany'],
      { gmRolls: [expect.objectContaining({ id: 'roll-gm' })] },
    ],
    [
      'the character lent to another player',
      {
        characterLoan: [
          {
            ...thorinLent,
            characterId: 'char-bilbo',
            guestCharacterId: 'char-dori',
            guestCharacter: { name: 'Dori' },
          },
        ],
      },
      ['characterLoan.findMany'],
      { lentTo: { loanId: 'loan-thorin', name: 'Dori' } },
    ],
  ])(
    'reads %s where its campaign has it, and nothing else',
    async (_, rows, asked, shown) => {
      const { view, read } = await viewOver(bilbo, rows)

      expect(read).toEqual(asked)
      expect(view).toMatchObject(shown)
    },
  )

  it('reads only the chat and the sheet where all there is of them is over, or another campaign’s or player’s', async () => {
    await viewOver(bilbo, {
      combat: [{ ...fight, campaignId: 'c2' }],
      rollPrompt: [
        save('bilbo', { campaignId: 'c2' }),
        save('bilbo', { expiresAt: ago(16_000) }),
        save('bilbo', { closedAt: ago(7000), closedReason: 'rolled' }),
        save('bilbo', { closedAt: ago(1000), closedReason: 'gone' }),
      ],
      rollRequest: [
        roll({ campaignId: 'c2' }),
        roll({ actorId: PARTY.thorin }),
        roll({ role: 'player' }),
        roll({ kind: 'summonCreatures' }),
        roll({ createdAt: ago(DAY) }),
      ],
      diceAsk: [
        dice('bilbo', { campaignId: 'c2' }),
        dice('bilbo', { expiresAt: ago(1000) }),
        dice('bilbo', { closedAt: ago(1000), closedReason: 'answered' }),
      ],
      characterLoan: [
        { ...thorinLent, guestCharacterId: 'char-dori' },
        {
          ...thorinLent,
          characterId: 'char-vex',
          guestCharacterId: 'char-ori',
        },
      ],
    })

    // The chat and the sheet, always.
    expect(queriesMade()).toEqual([
      'campaign.findUnique',
      'chatMessage.findMany',
      'actorSheet.findUnique',
    ])
  })

  it.each<[string, SheetSeat, string[], string[]]>([
    [
      'the Gamemaster’s page: only the fights and the saves',
      gm,
      ['combats', 'rollPrompts'],
      ['combat.findMany', 'rollPrompt.findMany', 'rollPrompt.findMany'],
    ],
    [
      'a character that plays nobody yet: no roll of the Gamemaster’s, as each is made as another',
      { ...bilbo, actorId: null },
      ['combats', 'rollPrompts', 'diceAsks', 'loans'],
      ['combat.findMany', 'characterLoan.findMany'],
    ],
    [
      'a character lent to them: the Gamemaster’s rolls as it, and the loans of their own',
      {
        ...bilbo,
        name: 'Thorin',
        actorId: PARTY.thorin,
        characterId: 'char-thorin',
        guest: {
          loanId: 'loan-thorin',
          via: {
            id: 'char-bilbo',
            name: 'Bilbo',
            actorId: 'bilbo',
            manualDice: false,
          },
        },
      },
      ['combats', 'rollPrompts', 'rollRequests', 'diceAsks', 'loans'],
      [
        'combat.findMany',
        'rollPrompt.findMany',
        // Its own dice, and its companions' none, as it has none; then the loan, and their own
        // character's saves on the strip.
        'diceAsk.findMany',
        'characterLoan.findMany',
        'rollPrompt.findMany',
      ],
    ],
  ])('counts, and reads, at %s', async (_, seat, counts, asked) => {
    const { read, counted } = await viewOver(seat, {
      combat: [fight],
      rollPrompt: [save('bilbo')],
      rollRequest: [roll()],
      diceAsk: [dice('bilbo')],
      characterLoan: [thorinLent],
    })

    expect(counted).toEqual(counts)
    expect(read).toEqual(asked)
  })
})
