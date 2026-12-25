/**
 * @jest-environment node
 */
import { anythingWaits } from './bridge-look'
import { PRUNE_EVERY } from '@/db/constants'
import { prismaMock, queriesMade } from '@/utils/test-utils-node'

const NOW = Date.parse('2026-12-10T20:00:00.000Z')

describe('db/bridge-look', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
    prismaMock.campaign.findFirst.mockResolvedValue(null)
  })
  afterEach(() => jest.useRealTimers())

  it('has the claims run unasked at first and every ten minutes, and between looks in one statement', async () => {
    await expect(anythingWaits('c-look', ['thorin'])).resolves.toBe(true)
    expect(queriesMade()).toEqual([])

    await expect(anythingWaits('c-look', ['thorin'])).resolves.toBe(false)
    prismaMock.campaign.findFirst.mockResolvedValue({ id: 'c-look' } as any)
    await expect(anythingWaits('c-look', ['thorin'])).resolves.toBe(true)
    expect(queriesMade()).toEqual(['campaign.findFirst', 'campaign.findFirst'])

    jest.setSystemTime(NOW + PRUNE_EVERY)
    await expect(anythingWaits('c-look', ['thorin'])).resolves.toBe(true)
    expect(prismaMock.campaign.findFirst).toHaveBeenCalledTimes(2)
  })

  it('counts one whose table was never open as closed, which no NOT of its mark would', async () => {
    await anythingWaits('c-closed', [])
    await anythingWaits('c-closed', ['thorin'])

    const [[query]] = prismaMock.campaign.findFirst.mock.calls
    const closed = (query?.where?.OR as any[]).at(-1).players.some
    expect(closed.actorId).toEqual({ in: ['thorin'] })
    expect(closed.AND[0].OR).toContainEqual({ tableSeenAt: null })
    expect(JSON.stringify(query?.where)).not.toContain('"NOT"')
  })
})
