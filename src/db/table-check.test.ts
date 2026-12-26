/**
 * @jest-environment node
 */
import { playerSeat } from './seats'
import { getCampaignStatus } from './table'
import { checkGmTable, checkPlayerTable } from './table-check'
import { prismaFake, queriesMade, resetPrisma } from '@/utils/test-utils-node'
import type { CampaignStatus } from '@/db/types'
import type { SheetSeat } from '@/types/character'

const NOW = Date.parse('2026-12-25T20:00:00.000Z')
const ago = (ms: number) => new Date(NOW - ms)

/**
 * A campaign whose game takes its players' saves, and lets them do all else that one may; with
 * Thorin, whose player types in his dice, Balin, another player's, and one yet to be chosen for.
 */
const campaign = {
  id: 'c1',
  ownerId: 'gm-1',
  version: 7,
  lastSeenAt: ago(5000),
  rollsEnabled: true,
  rollKinds: ['save'],
  rollFeatures: ['manualDice', 'gmRolls'],
  bridgePolledAt: ago(1000),
  transfersEnabled: true,
  removalsEnabled: true,
  favoritesEnabled: true,
  effectsEnabled: true,
  wildShapeEnabled: true,
  hitPointsEnabled: true,
  coinsEnabled: true,
  players: [
    {
      id: 'char-1',
      userId: 'user-1',
      actorId: 'actor-thorin',
      manualDice: true,
    },
    {
      id: 'char-2',
      userId: 'user-2',
      actorId: 'actor-balin',
      manualDice: true,
    },
    { id: 'char-3', userId: 'user-1', actorId: null, manualDice: true },
  ],
}

const thorin = playerSeat(
  {
    id: 'char-1',
    name: 'Thorin',
    gameUrl: 'https://game.forge-vtt.com',
    campaignTitle: 'The Lonely Mountain',
    campaignId: 'c1',
    actorId: 'actor-thorin',
    manualDice: true,
  },
  'user-1',
)
const gm: SheetSeat = {
  ...thorin,
  role: 'gm',
  userId: 'gm-1',
  characterId: null,
  manualDice: undefined,
}

/** The database: the campaign, with these fields, after another of its Gamemaster's. */
const given = (fields: Partial<typeof campaign> = {}) =>
  prismaFake({
    campaign: [
      { ...campaign, id: 'c2', version: 1, players: [] },
      { ...campaign, ...fields },
    ],
    rollRequest: [],
  })

const checkThorin = () => checkPlayerTable('user-1', 'char-1', true)
const checkAsGm = () => checkGmTable('gm-1', 'c1', 'thorin')

describe('db/table-check', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
    resetPrisma()
  })
  afterEach(() => jest.useRealTimers())

  it('finds a table’s status in one statement, a player’s and a Gamemaster’s alike', async () => {
    given()

    expect(await checkThorin()).toEqual({
      campaignId: 'c1',
      characterId: 'char-1',
      status: await getCampaignStatus(thorin),
    })
    // The check's own, then the seat's two.
    expect(queriesMade()).toEqual([
      'campaign.findFirst',
      'campaign.findUnique',
      'rollRequest.findMany',
    ])
    expect(await checkAsGm()).toEqual({
      campaignId: 'c1',
      status: await getCampaignStatus(gm),
    })
    expect(queriesMade().slice(3)).toEqual([
      'campaign.findFirst',
      'campaign.findUnique',
    ])
  })

  // Each thing a page is compared by, changed alone: a check that left it out would call it nothing
  // new.
  it.each<[string, Partial<typeof campaign>, Partial<CampaignStatus>]>([
    ['its version', { version: 8 }, { version: 8 }],
    ['its game gone quiet', { lastSeenAt: ago(180_000) }, { live: false }],
    [
      'a kind of roll its game takes',
      { rollKinds: ['save', 'skill'] },
      { rollsToTable: ['skill', 'save'] },
    ],
    [
      'what else its game does with them',
      { rollFeatures: ['manualDice', 'gmRolls', 'modifiers'] },
      { rollFeatures: ['modifiers', 'manualDice'] },
    ],
    ['moves', { transfersEnabled: false }, { moves: false }],
    ['removals', { removalsEnabled: false }, { removes: false }],
    ['favorites', { favoritesEnabled: false }, { favorites: false }],
    ['effects', { effectsEnabled: false }, { effects: false }],
    ['Wild Shape', { wildShapeEnabled: false }, { wildShape: false }],
    ['hit points', { hitPointsEnabled: false }, { hitPoints: false }],
    ['coins', { coinsEnabled: false }, { coins: false }],
  ])(
    'tells %s changed, and nothing else, as the seat does',
    async (_, fields, changed) => {
      given()
      const before = await checkThorin()
      given(fields)
      const after = await checkThorin()

      expect(after).not.toEqual(before)
      expect(after?.status).toEqual({ ...before?.status, ...changed })
      expect(after?.status).toEqual(await getCampaignStatus(thorin))
    },
  )

  it('tells the Gamemaster where their rolls go, as their seat does', async () => {
    given({ rollFeatures: ['manualDice'] })
    const { status } = (await checkAsGm()) ?? {}

    expect(status).toHaveProperty('gm', { rolls: 'update' })
    expect(status).toEqual(await getCampaignStatus(gm))
  })

  it.each<[string, () => Promise<unknown>]>([
    [
      'another player’s character, as a guest’s page asks for one lent to it',
      () => checkPlayerTable('user-2', 'char-1', true),
    ],
    [
      'a character that plays nobody yet',
      () => checkPlayerTable('user-1', 'char-3', true),
    ],
    [
      'one whose typed dice were switched since, on another device',
      () => checkPlayerTable('user-1', 'char-1', false),
    ],
    [
      'another Gamemaster’s campaign',
      () => checkGmTable('gm-2', 'c1', 'thorin'),
    ],
  ])('finds nothing for %s, which is left to the seat', async (_, check) => {
    given()
    await expect(check()).resolves.toBeUndefined()
  })

  it('asks nothing for what is no character’s id, nor for nobody', async () => {
    given()
    await expect(checkGmTable('gm-1', 'c1', 'a/b')).resolves.toBeUndefined()
    await expect(checkGmTable('', 'c1', 'thorin')).resolves.toBeUndefined()
    expect(queriesMade()).toEqual([])
  })
})
