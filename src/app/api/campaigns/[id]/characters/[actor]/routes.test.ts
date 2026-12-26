/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server'
import { GET as getRoll } from './rolls/[roll]/route'
import { POST as postRoll } from './rolls/route'
import { GET as getTable } from './table/route'
import { GET as getText } from './texts/[hash]/route'
import {
  createRollRequest,
  getRollRequestView,
  notePlayersSeen,
  noteTableOpen,
} from '@/db/roll-requests'
import { getGmSeat } from '@/db/seats'
import { getSheetText } from '@/db/sheet-texts'
import { getCampaignStatus, getTableView } from '@/db/table'
import { checkGmTable } from '@/db/table-check'
import { getCurrentUser } from '@/lib/session'
import { guardNoDb } from '@/utils/test-utils-node'

guardNoDb()

jest.mock('@/db/seats', () => ({ getGmSeat: jest.fn() }))
jest.mock('@/db/roll-requests', () => ({
  createRollRequest: jest.fn(),
  getRollRequestView: jest.fn(),
  notePlayersSeen: jest.fn(),
  noteTableOpen: jest.fn(),
}))
jest.mock('@/db/sheet-texts', () => ({ getSheetText: jest.fn() }))
jest.mock('@/db/table', () => ({
  getCampaignStatus: jest.fn(),
  getTableView: jest.fn(),
}))
jest.mock('@/db/table-check', () => ({ checkGmTable: jest.fn() }))
jest.mock('@/lib/session', () => ({ getCurrentUser: jest.fn() }))

/** The campaign's Gamemaster at Balin's sheet. */
const seat = {
  name: 'Balin',
  gameUrl: 'https://my-game.forge-vtt.com',
  campaignTitle: 'Ashlands',
  campaignId: 'camp1',
  actorId: 'balin',
  role: 'gm' as const,
  userId: 'gm-1',
  characterId: null,
}
const HASH = '1a2b3c4d5e6f70'
const BASE = 'https://player.example/api/campaigns/camp1/characters/balin'
const params = <T extends object>(more: T = {} as T) => ({
  params: Promise.resolve({ id: 'camp1', actor: 'balin', ...more }),
})
const perception = {
  kind: 'skill',
  key: 'prc',
  mode: 0,
  explicit: false,
  extras: [],
  dice: [{ faces: 20, results: [14] }],
}
const view = {
  version: 7,
  live: true,
  connected: true,
  messages: [],
  gm: { rolls: 'made' as const },
}

/** Each of the four routes, asked as its page asks it. */
const routes = {
  table: (query = '') =>
    getTable(new NextRequest(`${BASE}/table${query}`), params()),
  rolls: (body: unknown = perception) =>
    postRoll(
      new NextRequest(`${BASE}/rolls`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
      params(),
    ),
  roll: () =>
    getRoll(
      new NextRequest(`${BASE}/rolls/req-gm`),
      params({ roll: 'req-gm' }),
    ),
  text: () =>
    getText(new NextRequest(`${BASE}/texts/${HASH}`), params({ hash: HASH })),
}

describe('app/api/campaigns/[id]/characters/[actor] (#156)', () => {
  beforeEach(() => {
    jest.mocked(getCurrentUser).mockResolvedValue({ id: 'gm-1' } as any)
    // As the real lookup: only this user's campaign, and only a character in its roster. Each
    // route's arguments are all strings, so only this shows them given in their order.
    jest
      .mocked(getGmSeat)
      .mockImplementation(async (userId, campaignId, actorId) =>
        userId === 'gm-1' && campaignId === 'camp1' && actorId === 'balin'
          ? seat
          : undefined,
      )
    jest.mocked(getTableView).mockResolvedValue(view)
    // The check finds the campaign's status as the seat does, for its owner alone.
    jest
      .mocked(checkGmTable)
      .mockImplementation(async (userId, campaignId, actorId) =>
        userId === 'gm-1' && campaignId === 'camp1' && actorId === 'balin'
          ? { campaignId, status: await getCampaignStatus(seat) }
          : undefined,
      )
    jest.mocked(getCampaignStatus).mockResolvedValue({
      version: 7,
      live: true,
      rollsToTable: ['skill'],
      rollFeatures: [],
      gm: { rolls: 'made' },
      moves: false,
      typed: false,
      removes: false,
      // Changed on purpose (round 0.37.0 §7.15): never the Gamemaster's.
      favorites: false,
      // Changed on purpose (round 0.39.0 §1.10): never the Gamemaster's either.
      effects: false,
      // Changed on purpose (round 0.40.0 §10.3): nor Wild Shape.
      wildShape: false,
      hitPoints: false,
      coins: false,
    })
    jest.mocked(createRollRequest).mockResolvedValue({ id: 'req-gm' })
    jest
      .mocked(getRollRequestView)
      .mockResolvedValue({ id: 'req-gm', status: 'sending' })
    jest.mocked(getSheetText).mockResolvedValue('<p>Stonecunning.</p>')
  })

  it("serves the campaign's owner the character's sheet, rolls and descriptions, as its Gamemaster", async () => {
    const table = await routes.table()
    expect(table.status).toBe(200)
    await expect(table.json()).resolves.toEqual(view)
    expect(getGmSeat).toHaveBeenLastCalledWith('gm-1', 'camp1', 'balin')
    expect(getTableView).toHaveBeenCalledWith(seat, { sheetVersion: undefined })
    // The Gamemaster at the table may roll, so the module waits for their rolls too; but the
    // character is open in the app only on its player's page, which alone the module waits for to
    // answer what Midi-QOL asks.
    expect(notePlayersSeen).toHaveBeenCalledWith('camp1')
    expect(noteTableOpen).not.toHaveBeenCalled()

    const rolled = await routes.rolls()
    expect(rolled.status).toBe(202)
    await expect(rolled.json()).resolves.toEqual({ id: 'req-gm' })
    expect(createRollRequest).toHaveBeenCalledWith(seat, perception)
    expect(getGmSeat).toHaveBeenLastCalledWith('gm-1', 'camp1', 'balin')

    const roll = await routes.roll()
    expect(roll.status).toBe(200)
    expect(getRollRequestView).toHaveBeenCalledWith(seat, 'req-gm')
    expect(getGmSeat).toHaveBeenLastCalledWith('gm-1', 'camp1', 'balin')

    const text = await routes.text()
    expect(text.status).toBe(200)
    await expect(text.json()).resolves.toEqual({ html: '<p>Stonecunning.</p>' })
    expect(getSheetText).toHaveBeenCalledWith(seat, HASH)
    expect(getGmSeat).toHaveBeenLastCalledWith('gm-1', 'camp1', 'balin')
    expect(getGmSeat).toHaveBeenCalledTimes(4)
  })

  it('has nothing new only while where the rolls go is as the page last saw it too', async () => {
    const known = '?version=7&live=1&rolls=skill'
    await expect(routes.table(`${known}&gm=made`)).resolves.toHaveProperty(
      'status',
      204,
    )
    // By the check alone: no seat is looked up.
    expect(getGmSeat).not.toHaveBeenCalled()
    await expect(routes.table(`${known}&gm=update`)).resolves.toHaveProperty(
      'status',
      200,
    )
    await expect(routes.table(known)).resolves.toHaveProperty('status', 200)
  })

  it('says that nothing is new by the check alone; else finds the seat, and sends the view without asking the status again', async () => {
    const known = 'live=1&rolls=skill&gm=made'

    expect(await routes.table(`?version=7&${known}`)).toHaveProperty(
      'status',
      204,
    )
    expect(checkGmTable).toHaveBeenCalledWith('gm-1', 'camp1', 'balin')
    expect(getGmSeat).not.toHaveBeenCalled()
    expect(notePlayersSeen).toHaveBeenCalledWith('camp1')

    jest.mocked(getCampaignStatus).mockClear()
    const newer = await routes.table(`?version=6&${known}`)
    await expect(newer.json()).resolves.toEqual(view)
    expect(getGmSeat).toHaveBeenCalledWith('gm-1', 'camp1', 'balin')
    // The check's own.
    expect(getCampaignStatus).toHaveBeenCalledTimes(1)
  })

  it('goes by the seat where the check finds nothing: not found once the character is no longer listed', async () => {
    jest.mocked(checkGmTable).mockResolvedValue(undefined)
    const known = '?version=7&live=1&rolls=skill&gm=made'

    expect(await routes.table(known)).toHaveProperty('status', 204)
    expect(getCampaignStatus).toHaveBeenCalledWith(seat)

    jest.mocked(getGmSeat).mockResolvedValue(undefined)
    expect(await routes.table(known)).toHaveProperty('status', 404)
  })

  it('refuses a roll that says whose it is, as a player’s', async () => {
    await expect(
      routes.rolls({ ...perception, by: 'gm' }),
    ).resolves.toHaveProperty('status', 400)
    expect(createRollRequest).not.toHaveBeenCalled()
  })

  it.each(Object.keys(routes) as (keyof typeof routes)[])(
    '%s: not found, saying nothing, for another user’s campaign or a character not in its roster; 401 signed out',
    async name => {
      jest.mocked(getGmSeat).mockResolvedValue(undefined)
      const missing = await routes[name]()
      expect(missing.status).toBe(404)
      expect(missing.headers.get('Cache-Control')).toBe('no-store')
      await expect(missing.text()).resolves.toBe('')

      jest.mocked(getCurrentUser).mockResolvedValue(undefined)
      jest.mocked(getGmSeat).mockClear()
      const signedOut = await routes[name]()
      expect(signedOut.status).toBe(401)
      expect(signedOut.headers.get('Cache-Control')).toBe('no-store')
      expect(getGmSeat).not.toHaveBeenCalled()
      for (const reader of [
        getTableView,
        createRollRequest,
        getRollRequestView,
        getSheetText,
      ]) {
        expect(reader).not.toHaveBeenCalled()
      }
    },
  )

  it("is not found for a roll that isn't this Gamemaster's as this character", async () => {
    jest.mocked(getRollRequestView).mockResolvedValue(undefined)
    await expect(routes.roll()).resolves.toHaveProperty('status', 404)
  })
})
