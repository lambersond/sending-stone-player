/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server'
import { GET } from './route'
import { getCharacter } from '@/db/characters'
import { heldLoan } from '@/db/loans'
import { notePlayersSeen, noteTableOpen } from '@/db/roll-requests'
import { playerSeat } from '@/db/seats'
import { getCampaignStatus, getTableView } from '@/db/table'
import { checkPlayerTable } from '@/db/table-check'
import { getCurrentUser } from '@/lib/session'
import { guardNoDb } from '@/utils/test-utils-node'
import type { RollKind } from '@/types/roll'

guardNoDb()

jest.mock('@/db/characters', () => ({ getCharacter: jest.fn() }))
// From item 107 a seat may be a character lent to the user: here none is (`heldLoan` finds none).
jest.mock('@/db/loans', () => ({ heldLoan: jest.fn() }))
jest.mock('@/db/roll-requests', () => ({
  notePlayersSeen: jest.fn(),
  noteTableOpen: jest.fn(),
}))
jest.mock('@/db/table', () => ({
  getCampaignStatus: jest.fn(),
  getTableView: jest.fn(),
}))
jest.mock('@/db/table-check', () => ({ checkPlayerTable: jest.fn() }))
jest.mock('@/lib/session', () => ({ getCurrentUser: jest.fn() }))

const character = {
  id: 'char-1',
  name: 'Thorin',
  gameUrl: 'https://my-game.forge-vtt.com',
  campaignTitle: 'The Lonely Mountain',
  campaignId: 'c1',
  actorId: 'actor-thorin',
}
/** Its player at its sheet. */
const seat = playerSeat(character, 'user-1')
const view = { version: 7, live: true, connected: true, messages: [] }

const get = (query = '') =>
  GET(
    new NextRequest(
      `https://player.example/api/characters/char-1/table${query}`,
    ),
    {
      params: Promise.resolve({ id: 'char-1' }),
    },
  )

describe('app/api/characters/[id]/table', () => {
  beforeEach(() => {
    jest.mocked(getCurrentUser).mockResolvedValue({ id: 'user-1' } as any)
    jest.mocked(getCharacter).mockResolvedValue(character)
    jest.mocked(getCampaignStatus).mockResolvedValue({
      version: 7,
      live: true,
      rollsToTable: [],
      rollFeatures: [],
      moves: false,
      typed: false,
      removes: false,
      // Changed on purpose (round 0.37.0 §7.15): whether the player may change its favorites.
      favorites: false,
      // Changed on purpose (round 0.39.0 §1.10): whether the player may change its effects.
      effects: false,
      // Changed on purpose (round 0.40.0 §10.3): whether the player may use Wild Shape.
      wildShape: false,
      hitPoints: false,
      coins: false,
    })
    // The check of a page that says what it last saw finds the campaign's status as its seat does.
    jest.mocked(checkPlayerTable).mockImplementation(async () => ({
      campaignId: 'c1',
      characterId: 'char-1',
      status: await getCampaignStatus(seat),
    }))
    jest.mocked(getTableView).mockResolvedValue(view)
  })

  it("returns the character's view, never cached", async () => {
    const response = await get()

    expect(response.status).toBe(200)
    expect(response.headers.get('Cache-Control')).toBe('no-store')
    await expect(response.json()).resolves.toEqual(view)
    expect(getCharacter).toHaveBeenCalledWith('user-1', 'char-1')
    expect(getTableView).toHaveBeenCalledWith(seat, {
      sheetVersion: undefined,
    })
    // A page with nothing yet has nothing to check.
    expect(checkPlayerTable).not.toHaveBeenCalled()
  })

  it('passes on the version of the sheet the viewer has, to leave it out if unchanged', async () => {
    await get('?version=6&live=1&sheet=2026-10-05T12%3A00%3A00.000Z')

    expect(getTableView).toHaveBeenCalledWith(seat, {
      sheetVersion: '2026-10-05T12:00:00.000Z',
    })
    // Asked for by the check alone, which has said already that something is new.
    expect(getCampaignStatus).toHaveBeenCalledTimes(1)
  })

  it('has nothing new for a viewer already up to date', async () => {
    const response = await get('?version=7&live=1')

    expect(response.status).toBe(204)
    // By the check alone: no seat is looked up.
    expect(checkPlayerTable).toHaveBeenCalledWith('user-1', 'char-1', false)
    expect(getCharacter).not.toHaveBeenCalled()
    expect(getTableView).not.toHaveBeenCalled()

    jest.mocked(getCampaignStatus).mockResolvedValue({
      version: 7,
      live: true,
      rollsToTable: ['skill', 'save'],
      rollFeatures: [],
      moves: false,
      typed: false,
      removes: false,
      // Changed on purpose (round 0.37.0 §7.15): whether the player may change its favorites.
      favorites: false,
      // Changed on purpose (round 0.39.0 §1.10): whether the player may change its effects.
      effects: false,
      // Changed on purpose (round 0.40.0 §10.3): whether the player may use Wild Shape.
      wildShape: false,
      hitPoints: false,
      coins: false,
    })
    const withRolls = await get('?version=7&live=1&rolls=skill,save')
    expect(withRolls.status).toBe(204)

    jest.mocked(getCampaignStatus).mockResolvedValue({
      version: 7,
      live: true,
      rollsToTable: ['skill', 'damage'],
      rollFeatures: ['modifiers'],
      moves: false,
      typed: false,
      removes: false,
      // Changed on purpose (round 0.37.0 §7.15): whether the player may change its favorites.
      favorites: false,
      // Changed on purpose (round 0.39.0 §1.10): whether the player may change its effects.
      effects: false,
      // Changed on purpose (round 0.40.0 §10.3): whether the player may use Wild Shape.
      wildShape: false,
      hitPoints: false,
      coins: false,
    })
    const withFeatures = await get(
      `?version=7&live=1&rolls=${encodeURIComponent('skill,damage;modifiers')}`,
    )
    expect(withFeatures.status).toBe(204)
    // A viewer who missed the game taking changed damage is sent the view.
    const without = await get('?version=7&live=1&rolls=skill,damage')
    expect(without.status).toBe(200)
  })

  it('finds the seat once the check says that something is new, and sends the view without asking the status again', async () => {
    const response = await get('?version=6&live=1')

    await expect(response.json()).resolves.toEqual(view)
    expect(getCharacter).toHaveBeenCalledWith('user-1', 'char-1')
    // The check's own.
    expect(getCampaignStatus).toHaveBeenCalledTimes(1)
  })

  it('has nothing new for a viewer who says that their campaign no longer lists their character, whatever it lets those it lists, until its version moves', async () => {
    jest.mocked(getCampaignStatus).mockResolvedValue({
      version: 7,
      live: true,
      rollsToTable: ['skill'],
      rollFeatures: [],
      moves: true,
      typed: false,
      removes: true,
      favorites: true,
      effects: true,
      wildShape: true,
      hitPoints: true,
      coins: true,
    })
    const known = 'live=1&rolls=skill'

    expect(await get(`?version=7&${known}&out=1`)).toHaveProperty('status', 204)
    // By the check alone, the player noted at the table all the same.
    expect(getCharacter).not.toHaveBeenCalled()
    expect(noteTableOpen).toHaveBeenCalledWith('char-1')

    // Listed again, which moved the version; or listed, and yet to be told what it's let.
    expect(await get(`?version=6&${known}&out=1`)).toHaveProperty('status', 200)
    expect(await get(`?version=7&${known}`)).toHaveProperty('status', 200)

    // By the seat, as for a guest, alike.
    jest.mocked(checkPlayerTable).mockResolvedValue(undefined)
    expect(await get(`?version=7&${known}&out=1`)).toHaveProperty('status', 204)
  })

  it("sends the view to a viewer who missed a roll of the Gamemaster's as their character moving on (#156)", async () => {
    const status = {
      version: 7,
      live: true,
      rollsToTable: [],
      rollFeatures: [],
      moves: false,
      typed: false,
      removes: false,
      // Changed on purpose (round 0.37.0 §7.15): whether the player may change its favorites.
      favorites: false,
      // Changed on purpose (round 0.39.0 §1.10): whether the player may change its effects.
      effects: false,
      // Changed on purpose (round 0.40.0 §10.3): whether the player may use Wild Shape.
      wildShape: false,
      hitPoints: false,
      coins: false,
    }
    jest
      .mocked(getCampaignStatus)
      .mockResolvedValue({ ...status, gmRollsKey: 'key-now' })
    const answers = [
      await get('?version=7&live=1&gmrolls=key-now'),
      await get('?version=7&live=1&gmrolls=key-before'),
      // Or the Gamemaster's first.
      await get('?version=7&live=1'),
    ]
    // And one who has one, once nothing tells them apart: each has ended (item 106).
    jest.mocked(getCampaignStatus).mockResolvedValue(status)
    answers.push(await get('?version=7&live=1&gmrolls=key-now'))

    expect(answers.map(({ status }) => status)).toEqual([204, 200, 200, 200])
    // Those that have seen one go by the seat: the check knows none of the Gamemaster's rolls.
    expect(checkPlayerTable).toHaveBeenCalledTimes(1)
  })

  it.each<[string, string, boolean?, RollKind[]?]>([
    ['behind', '?version=6&live=1'],
    ['who thinks the game is offline', '?version=7&live=0'],
    ['who missed it going offline', '?version=7&live=1', false],
    [
      'who missed the game starting to take rolls',
      '?version=7&live=1',
      true,
      ['skill'],
    ],
    ['who missed it no longer taking them', '?version=7&live=1&rolls=skill'],
  ])(
    'sends the view to a viewer %s',
    async (_, query, live = true, rollsToTable = []) => {
      jest.mocked(getCampaignStatus).mockResolvedValue({
        version: 7,
        live,
        rollsToTable,
        rollFeatures: [],
        moves: false,
        typed: false,
        removes: false,
        // Changed on purpose (round 0.37.0 §7.15): whether the player may change its favorites.
        favorites: false,
        // Changed on purpose (round 0.39.0 §1.10): whether the player may change its effects.
        effects: false,
        // Changed on purpose (round 0.40.0 §10.3): whether the player may use Wild Shape.
        wildShape: false,
        hitPoints: false,
        coins: false,
      })
      const response = await get(query)

      expect(response.status).toBe(200)
    },
  )

  it('sends the view to a viewer who missed the game taking moves of items and coins, or no longer taking them (module 0.31.0)', async () => {
    const status = {
      version: 7,
      live: true,
      rollsToTable: [],
      rollFeatures: [],
      typed: false,
      removes: false,
      // Changed on purpose (round 0.37.0 §7.15): whether the player may change its favorites.
      favorites: false,
      // Changed on purpose (round 0.39.0 §1.10): whether the player may change its effects.
      effects: false,
      // Changed on purpose (round 0.40.0 §10.3): whether the player may use Wild Shape.
      wildShape: false,
      hitPoints: false,
      coins: false,
    }
    jest.mocked(getCampaignStatus).mockResolvedValue({ ...status, moves: true })
    const answers = [
      await get('?version=7&live=1&moves=1'),
      // Its module began fetching them, with no new version.
      await get('?version=7&live=1'),
    ]
    jest
      .mocked(getCampaignStatus)
      .mockResolvedValue({ ...status, moves: false })
    answers.push(
      await get('?version=7&live=1'),
      // Its module stopped fetching them.
      await get('?version=7&live=1&moves=1'),
    )

    expect(answers.map(({ status }) => status)).toEqual([204, 200, 204, 200])
  })

  it('sends the view to a viewer who missed the game removing items, or no longer removing them (module 0.33.0)', async () => {
    const status = {
      version: 7,
      live: true,
      rollsToTable: [],
      rollFeatures: [],
      moves: false,
      typed: false,
      // Changed on purpose (round 0.37.0 §7.15): whether the player may change its favorites.
      favorites: false,
      // Changed on purpose (round 0.39.0 §1.10): whether the player may change its effects.
      effects: false,
      // Changed on purpose (round 0.40.0 §10.3): whether the player may use Wild Shape.
      wildShape: false,
      hitPoints: false,
      coins: false,
    }
    jest
      .mocked(getCampaignStatus)
      .mockResolvedValue({ ...status, removes: true })
    const answers = [
      await get('?version=7&live=1&removes=1'),
      // Its module began fetching, with no new version.
      await get('?version=7&live=1'),
    ]
    jest
      .mocked(getCampaignStatus)
      .mockResolvedValue({ ...status, removes: false })
    answers.push(
      await get('?version=7&live=1'),
      // Its module stopped fetching.
      await get('?version=7&live=1&removes=1'),
    )

    expect(answers.map(({ status }) => status)).toEqual([204, 200, 204, 200])
  })

  it('sends the view to a viewer who missed the game taking favorites, or no longer taking them (module 0.37.0)', async () => {
    const status = {
      version: 7,
      live: true,
      rollsToTable: [],
      rollFeatures: [],
      moves: false,
      typed: false,
      removes: false,
      // Changed on purpose (round 0.39.0 §1.10): whether the player may change its effects.
      effects: false,
      // Changed on purpose (round 0.40.0 §10.3): whether the player may use Wild Shape.
      wildShape: false,
      hitPoints: false,
      coins: false,
    }
    jest
      .mocked(getCampaignStatus)
      .mockResolvedValue({ ...status, favorites: true })
    const answers = [
      await get('?version=7&live=1&favorites=1'),
      // Its module began fetching, with no new version.
      await get('?version=7&live=1'),
    ]
    jest
      .mocked(getCampaignStatus)
      .mockResolvedValue({ ...status, favorites: false })
    answers.push(
      await get('?version=7&live=1'),
      // Its module stopped fetching: the page would go on offering favorites.
      await get('?version=7&live=1&favorites=1'),
    )

    expect(answers.map(({ status }) => status)).toEqual([204, 200, 204, 200])
  })

  it('sends the view to a viewer who missed the game taking effects, or no longer taking them (module 0.39.0)', async () => {
    const status = {
      version: 7,
      live: true,
      rollsToTable: [],
      rollFeatures: [],
      moves: false,
      typed: false,
      removes: false,
      favorites: false,
      // Changed on purpose (round 0.40.0 §10.3): whether the player may use Wild Shape.
      wildShape: false,
      hitPoints: false,
      coins: false,
    }
    jest
      .mocked(getCampaignStatus)
      .mockResolvedValue({ ...status, effects: true })
    const answers = [
      await get('?version=7&live=1&effects=1'),
      // Its campaign let its players, and its module began fetching, with no new version.
      await get('?version=7&live=1'),
    ]
    jest
      .mocked(getCampaignStatus)
      .mockResolvedValue({ ...status, effects: false })
    answers.push(
      await get('?version=7&live=1'),
      // Its module stopped fetching: the page would go on offering its controls.
      await get('?version=7&live=1&effects=1'),
    )

    expect(answers.map(({ status }) => status)).toEqual([204, 200, 204, 200])
  })

  it('sends the view to a viewer who missed the game taking Wild Shape, or no longer taking it (module 0.40.0)', async () => {
    const status = {
      version: 7,
      live: true,
      rollsToTable: [],
      rollFeatures: [],
      moves: false,
      typed: false,
      removes: false,
      favorites: false,
      effects: false,
      hitPoints: false,
      coins: false,
    }
    jest
      .mocked(getCampaignStatus)
      .mockResolvedValue({ ...status, wildShape: true })
    const answers = [
      await get('?version=7&live=1&wildshape=1'),
      // Its campaign let its players, and its module began fetching, with no new version.
      await get('?version=7&live=1'),
    ]
    jest
      .mocked(getCampaignStatus)
      .mockResolvedValue({ ...status, wildShape: false })
    answers.push(
      await get('?version=7&live=1'),
      // Its module stopped fetching: the page would go on offering Change and Return.
      await get('?version=7&live=1&wildshape=1'),
    )

    expect(answers.map(({ status }) => status)).toEqual([204, 200, 204, 200])
  })

  it('sends the view to a viewer who missed the game taking hit points, or no longer taking them (module 0.44.0)', async () => {
    const status = {
      version: 7,
      live: true,
      rollsToTable: [],
      rollFeatures: [],
      moves: false,
      typed: false,
      removes: false,
      favorites: false,
      effects: false,
      wildShape: false,
      coins: false,
    }
    jest
      .mocked(getCampaignStatus)
      .mockResolvedValue({ ...status, hitPoints: true })
    const answers = [
      await get('?version=7&live=1&hitpoints=1'),
      // Its campaign let its players, and its module began fetching, with no new version.
      await get('?version=7&live=1'),
    ]
    jest
      .mocked(getCampaignStatus)
      .mockResolvedValue({ ...status, hitPoints: false })
    answers.push(
      await get('?version=7&live=1'),
      // Its module stopped fetching: the page would go on offering the hit points' editor.
      await get('?version=7&live=1&hitpoints=1'),
    )

    expect(answers.map(({ status }) => status)).toEqual([204, 200, 204, 200])
  })

  it('sends the view to a viewer who missed the game taking coins, or no longer taking them (module 0.49.0)', async () => {
    const status = {
      version: 7,
      live: true,
      rollsToTable: [],
      rollFeatures: [],
      moves: false,
      typed: false,
      removes: false,
      favorites: false,
      effects: false,
      wildShape: false,
      hitPoints: false,
    }
    jest.mocked(getCampaignStatus).mockResolvedValue({ ...status, coins: true })
    const answers = [
      await get('?version=7&live=1&coins=1'),
      // Its campaign let its players, and its module began fetching, with no new version.
      await get('?version=7&live=1'),
    ]
    jest
      .mocked(getCampaignStatus)
      .mockResolvedValue({ ...status, coins: false })
    answers.push(
      await get('?version=7&live=1'),
      // Its module stopped fetching: the page would go on offering Add or remove.
      await get('?version=7&live=1&coins=1'),
    )

    expect(answers.map(({ status }) => status)).toEqual([204, 200, 204, 200])
  })

  it("notes a player at the campaign's table, as one who may roll", async () => {
    await get('?version=7&live=1')
    expect(notePlayersSeen).toHaveBeenCalledWith('c1')

    jest
      .mocked(getCharacter)
      .mockResolvedValue({ ...character, campaignId: null })
    jest.mocked(notePlayersSeen).mockClear()
    await get()
    expect(notePlayersSeen).not.toHaveBeenCalled()
  })

  it('notes the character open in the app, whether or not anything is new, for the module to wait for its answers', async () => {
    await get()
    await get('?version=7&live=1')

    expect(noteTableOpen).toHaveBeenCalledTimes(2)
    expect(noteTableOpen).toHaveBeenCalledWith('char-1')
  })

  it('serves the view, and notes the player at the table, even when the character cannot be noted open', async () => {
    const consoleError = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {})
    jest.mocked(noteTableOpen).mockRejectedValueOnce(new Error('db down'))

    const response = await get()

    expect(response.status).toBe(200)
    expect(notePlayersSeen).toHaveBeenCalledWith('c1')
    expect(consoleError).toHaveBeenCalledWith(
      'Failed to note a character open at the table',
      expect.any(Error),
    )
    consoleError.mockRestore()
  })

  it('serves the view even when the player cannot be noted', async () => {
    const consoleError = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {})
    jest.mocked(notePlayersSeen).mockRejectedValueOnce(new Error('db down'))

    const response = await get()

    expect(response.status).toBe(200)
    expect(consoleError).toHaveBeenCalledWith(
      'Failed to note a player at the table',
      expect.any(Error),
    )
    consoleError.mockRestore()
  })

  it('goes by the seat where the check finds nothing: not found once they no longer play it', async () => {
    jest.mocked(checkPlayerTable).mockResolvedValue(undefined)

    expect(await get('?version=7&live=1')).toHaveProperty('status', 204)
    expect(getCampaignStatus).toHaveBeenCalledWith(seat)

    jest.mocked(getCharacter).mockResolvedValue(undefined)
    expect(await get('?version=7&live=1')).toHaveProperty('status', 404)
  })

  it('refuses someone not signed in', async () => {
    jest.mocked(getCurrentUser).mockResolvedValue(undefined)

    const response = await get()

    expect(response.status).toBe(401)
    expect(getCharacter).not.toHaveBeenCalled()
  })

  it("is not found for a character that isn't the user's", async () => {
    jest.mocked(getCharacter).mockResolvedValue(undefined)

    const response = await get()

    expect(response.status).toBe(404)
  })
})

describe('app/api/characters/[id]/table, a guest at a character lent to them, from item 107', () => {
  // Thorin lent to the user through their own Bilbo, as `heldLoan` reads it; the seat made of it is
  // the real `getPlayerSeat`'s.
  const loan = {
    id: 'loan-1',
    campaignId: 'c1',
    actorId: 'actor-thorin',
    chatReadAt: new Date('2026-12-11T19:30:00.000Z'),
    manualDice: true,
    character: {
      ...character,
      campaign: { title: 'The Lonely Mountain', origin: character.gameUrl },
    },
    guestCharacter: {
      id: 'char-bilbo',
      name: 'Bilbo',
      campaignId: 'c1',
      actorId: 'actor-bilbo',
      manualDice: false,
    },
  }

  beforeEach(() => {
    jest.mocked(getCurrentUser).mockResolvedValue({ id: 'user-1' } as any)
    jest.mocked(getCharacter).mockResolvedValue(undefined)
    jest.mocked(getTableView).mockResolvedValue(view)
  })

  it("answers a guest's poll with the lent character's view, then, once the loan is gone, not found", async () => {
    jest.mocked(heldLoan).mockResolvedValue(loan)

    const lent = await get()

    expect(lent.status).toBe(200)
    await expect(lent.json()).resolves.toEqual(view)
    expect(heldLoan).toHaveBeenCalledWith('user-1', 'char-1')
    expect(getTableView).toHaveBeenCalledWith(
      {
        ...seat,
        chatReadAt: '2026-12-11T19:30:00.000Z',
        manualDice: true,
        guest: {
          loanId: 'loan-1',
          via: {
            id: 'char-bilbo',
            name: 'Bilbo',
            actorId: 'actor-bilbo',
            manualDice: false,
          },
        },
      },
      { sheetVersion: undefined },
    )
    // Noted through the guest's own character, so either of their pages counts both.
    expect(noteTableOpen).toHaveBeenCalledWith('char-bilbo')

    jest.mocked(heldLoan).mockResolvedValue(undefined)
    jest.mocked(getTableView).mockClear()

    const ended = await get()

    expect(ended.status).toBe(404)
    expect(getTableView).not.toHaveBeenCalled()
  })
})

describe('app/api/characters/[id]/table, typing in their own dice, from module 0.32.0', () => {
  const status = {
    version: 7,
    live: true,
    rollsToTable: [],
    rollFeatures: [],
    moves: false,
    removes: false,
    // Changed on purpose (round 0.37.0 §7.15): whether the player may change its favorites.
    favorites: false,
    // Changed on purpose (round 0.39.0 §1.10): whether the player may change its effects.
    effects: false,
    // Changed on purpose (round 0.40.0 §10.3): whether the player may use Wild Shape.
    wildShape: false,
    hitPoints: false,
    coins: false,
  }

  beforeEach(() => {
    jest.mocked(getCurrentUser).mockResolvedValue({ id: 'user-1' } as any)
    jest.mocked(getCharacter).mockResolvedValue({
      ...character,
      manualDice: true,
    })
    // The check finds only a character typed for as the page says: here its seat decides.
    jest.mocked(checkPlayerTable).mockResolvedValue(undefined)
    jest.mocked(getTableView).mockResolvedValue(view)
  })

  it("has nothing new only while the viewer has the player's choice as it's stored, so another device's change reaches it", async () => {
    jest.mocked(getCampaignStatus).mockResolvedValue({ ...status, typed: true })
    const answers = [
      await get('?version=7&live=1&typed=1'),
      // Turned on on another device, with no new version.
      await get('?version=7&live=1'),
    ]
    jest
      .mocked(getCampaignStatus)
      .mockResolvedValue({ ...status, typed: false })
    answers.push(
      await get('?version=7&live=1'),
      // Turned off on another device.
      await get('?version=7&live=1&typed=1'),
    )

    expect(answers.map(({ status }) => status)).toEqual([204, 200, 204, 200])
    expect(getCampaignStatus).toHaveBeenCalledWith({
      ...seat,
      manualDice: true,
    })
    // Each checked as its page last saw it.
    expect(jest.mocked(checkPlayerTable).mock.calls).toEqual(
      [true, false, false, true].map(typed => ['user-1', 'char-1', typed]),
    )
  })
})
