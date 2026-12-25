/**
 * @jest-environment node
 */
import { playerSeat } from './seats'
import { getCampaignStatus } from './table'
import { checkGmTable, checkPlayerTable } from './table-check'
import { prismaMock, queriesMade } from '@/utils/test-utils-node'

/** A campaign whose game takes players' saves, and lets them change favorites and hit points. */
const campaign = {
  id: 'c1',
  version: 7,
  lastSeenAt: new Date(),
  rollsEnabled: true,
  rollKinds: ['save', 'gmRolls'],
  rollFeatures: ['manualDice'],
  bridgePolledAt: new Date(),
  favoritesEnabled: true,
  hitPointsEnabled: true,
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

describe('db/table-check', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: campaign.lastSeenAt })
    prismaMock.rollRequest.findMany.mockResolvedValue([])
  })
  afterEach(() => jest.useRealTimers())

  it("finds a player's own table's status in one statement, the same as by their seat", async () => {
    prismaMock.campaign.findFirst.mockResolvedValue(campaign as any)

    const check = await checkPlayerTable('user-1', 'char-1', true)

    expect(queriesMade()).toEqual(['campaign.findFirst'])
    // Only where it's theirs, plays someone, and is typed for as the page last saw.
    expect(prismaMock.campaign.findFirst.mock.calls[0][0]).toMatchObject({
      where: {
        players: {
          some: {
            id: 'char-1',
            userId: 'user-1',
            actorId: { not: null },
            manualDice: true,
          },
        },
      },
    })
    prismaMock.campaign.findUnique.mockResolvedValue(campaign as any)
    expect(check).toEqual({
      campaignId: 'c1',
      characterId: 'char-1',
      status: await getCampaignStatus(thorin),
    })
  })

  it("finds a Gamemaster's in one statement, the same as by their seat", async () => {
    prismaMock.campaign.findFirst.mockResolvedValue(campaign as any)

    const check = await checkGmTable('gm-1', 'c1', 'thorin')

    expect(queriesMade()).toEqual(['campaign.findFirst'])
    expect(prismaMock.campaign.findFirst.mock.calls[0][0]).toMatchObject({
      where: { id: 'c1', ownerId: 'gm-1' },
    })
    prismaMock.campaign.findUnique.mockResolvedValue(campaign as any)
    expect(check).toEqual({
      campaignId: 'c1',
      status: await getCampaignStatus({
        ...thorin,
        role: 'gm',
        userId: 'gm-1',
        characterId: null,
        manualDice: undefined,
      }),
    })
  })

  it('finds nothing where the asker may not look, nor for no one or what is no character’s id', async () => {
    prismaMock.campaign.findFirst.mockResolvedValue(null)
    await expect(
      checkPlayerTable('user-2', 'char-1', false),
    ).resolves.toBeUndefined()
    await expect(checkGmTable('gm-2', 'c1', 'balin')).resolves.toBeUndefined()

    prismaMock.campaign.findFirst.mockClear()
    await expect(checkGmTable('gm-1', 'c1', 'a/b')).resolves.toBeUndefined()
    await expect(checkGmTable('', 'c1', 'balin')).resolves.toBeUndefined()
    expect(prismaMock.campaign.findFirst).not.toHaveBeenCalled()
  })
})
