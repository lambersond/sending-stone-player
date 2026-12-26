import { act, renderHook } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import { useTableView } from './use-table-view'
import {
  POLL_BUSY_FOR,
  POLL_BUSY_INTERVAL,
  POLL_GIVE_UP,
  POLL_INTERVAL,
  READ_AGAIN_AFTER,
} from '@/constants/polling'
import { advance, hanging, respond } from '@/utils/test-utils'
import type { TableView } from '@/types/table'

jest.mock('next/navigation', () => ({ useRouter: jest.fn() }))

const refresh = jest.fn()
const initial: TableView = {
  version: 3,
  live: true,
  connected: true,
  messages: [],
}
const newer: TableView = {
  ...initial,
  version: 4,
  live: false,
  campaign: { title: 'The Lonely Mountain' },
}

let visibility: DocumentVisibilityState = 'visible'

describe('hooks/use-table-view', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    visibility = 'visible'
    jest
      .spyOn(document, 'visibilityState', 'get')
      .mockImplementation(() => visibility)
    jest.mocked(useRouter).mockReturnValue({ refresh } as any)
    globalThis.fetch = jest.fn()
  })

  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  it('asks for news with the version and liveness it has, and takes a newer view', async () => {
    jest.mocked(fetch).mockResolvedValueOnce(respond(200, newer))
    const { result } = renderHook(() =>
      useTableView('/api/characters/char-1', initial),
    )

    expect(result.current).toEqual({
      view: initial,
      connection: 'live',
      readAgain: expect.any(Function),
    })
    await advance(POLL_BUSY_INTERVAL)

    expect(fetch).toHaveBeenCalledWith(
      '/api/characters/char-1/table?version=3&live=1',
      {
        cache: 'no-store',
        signal: expect.any(AbortSignal),
      },
    )
    expect(result.current.view).toBe(newer)

    jest.mocked(fetch).mockResolvedValueOnce(respond(204))
    await advance(POLL_BUSY_INTERVAL)

    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=4&live=0',
      expect.anything(),
    )
    expect(result.current.view).toBe(newer)
  })

  it('asks for news with the rolls the game takes from the player, as it has them', async () => {
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(200, { ...newer, rollsToTable: [] }))
    renderHook(() =>
      useTableView('/api/characters/char-1', {
        ...initial,
        rollsToTable: ['skill', 'save'],
      }),
    )

    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=3&live=1&rolls=skill%2Csave',
      expect.anything(),
    )

    jest.mocked(fetch).mockResolvedValueOnce(respond(204))
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=4&live=0',
      expect.anything(),
    )
  })

  it("asks for news at the Gamemaster's seat with where their rolls go, as it has it (#156)", async () => {
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(
        respond(200, { ...newer, gm: { rolls: 'update' } }),
      )
    renderHook(() =>
      useTableView('/api/campaigns/c1/characters/balin', {
        ...initial,
        rollsToTable: ['skill'],
        gm: { rolls: 'made' },
      }),
    )

    // Without it the server, which compares it too, never says nothing is new.
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/campaigns/c1/characters/balin/table?version=3&live=1&rolls=skill&gm=made',
      expect.anything(),
    )

    jest.mocked(fetch).mockResolvedValueOnce(respond(204))
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/campaigns/c1/characters/balin/table?version=4&live=0&gm=update',
      expect.anything(),
    )
  })

  it("asks for news with where the Gamemaster's rolls as the player's character stand, as it has it (#156)", async () => {
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(200, { ...newer, gmRollsKey: 'key-2' }))
    renderHook(() =>
      useTableView('/api/characters/char-1', {
        ...initial,
        gmRollsKey: 'key-1',
      }),
    )

    // Without it the server, which compares it too, never says nothing is new.
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=3&live=1&gmrolls=key-1',
      expect.anything(),
    )
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=4&live=0&gmrolls=key-2',
      expect.anything(),
    )
  })

  it('asks for news saying whether the seat may move items and coins, as it has it, from module 0.31.0', async () => {
    const moves = { parties: [], characters: [{ id: 'vex', name: 'Vex' }] }
    jest.mocked(fetch).mockResolvedValueOnce(respond(200, { ...newer, moves }))
    renderHook(() => useTableView('/api/characters/char-1', initial))

    // Without it the server, which compares it too, never says nothing is new once moves are on.
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=3&live=1',
      expect.anything(),
    )
    jest.mocked(fetch).mockResolvedValueOnce(respond(200, newer))
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=4&live=0&moves=1',
      expect.anything(),
    )
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=4&live=0',
      expect.anything(),
    )
  })

  it('keeps the sheet it has when the server leaves out an unchanged one', async () => {
    const sheet = { ac: 18 } as TableView['sheet']
    const start = {
      ...initial,
      sheet,
      sheetVersion: '2026-10-05T12:00:00.000Z',
    }
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(
        respond(200, { ...newer, sheetVersion: start.sheetVersion }),
      )
    const { result } = renderHook(() =>
      useTableView('/api/characters/char-1', start),
    )

    await advance(POLL_BUSY_INTERVAL)

    expect(fetch).toHaveBeenCalledWith(
      '/api/characters/char-1/table?version=3&live=1&sheet=2026-10-05T12%3A00%3A00.000Z',
      expect.anything(),
    )
    expect(result.current.view).toEqual({
      ...newer,
      sheet,
      sheetVersion: start.sheetVersion,
    })

    // A changed sheet replaces it; no sheet at all clears it.
    const changed = { ac: 20 } as TableView['sheet']
    jest.mocked(fetch).mockResolvedValueOnce(
      respond(200, {
        ...newer,
        version: 5,
        sheet: changed,
        sheetVersion: 'v2',
      }),
    )
    await advance(POLL_BUSY_INTERVAL)
    expect(result.current.view.sheet).toBe(changed)

    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(200, { ...newer, version: 6 }))
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=5&live=0&sheet=v2',
      expect.anything(),
    )
    expect(result.current.view.sheet).toBeUndefined()
  })

  it('asks each second, and every three once five minutes have passed with no change', async () => {
    jest.mocked(fetch).mockResolvedValue(respond(204))
    renderHook(() => useTableView('/api/characters/char-1', initial))

    await advance(POLL_BUSY_FOR)
    const busy = POLL_BUSY_FOR / POLL_BUSY_INTERVAL
    expect(fetch).toHaveBeenCalledTimes(busy)
    await advance(POLL_INTERVAL - 1)
    expect(fetch).toHaveBeenCalledTimes(busy)
    await advance(1)
    expect(fetch).toHaveBeenCalledTimes(busy + 1)
    await advance(POLL_INTERVAL * 3)
    expect(fetch).toHaveBeenCalledTimes(busy + 4)
  })

  it('at rest, asks each second again once another version comes, but not where it is sent the one it had', async () => {
    jest.mocked(fetch).mockResolvedValue(respond(204))
    renderHook(() => useTableView('/api/characters/char-1', initial))
    await advance(POLL_BUSY_FOR)
    jest.mocked(fetch).mockClear()

    // The whole view, the version its own: another of the things it's asked with is new, or the
    // page is older than the release that answers it, which sends it at every question.
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(200, { ...initial, live: false }))
    await advance(POLL_INTERVAL)
    expect(fetch).toHaveBeenCalledTimes(1)
    await advance(POLL_INTERVAL - 1)
    expect(fetch).toHaveBeenCalledTimes(1)

    jest.mocked(fetch).mockResolvedValueOnce(respond(200, newer))
    await advance(1)
    expect(fetch).toHaveBeenCalledTimes(2)
    await advance(POLL_BUSY_INTERVAL * 3)
    expect(fetch).toHaveBeenCalledTimes(5)
  })

  it('at rest, asks at once and then each second as it is shown again', async () => {
    jest.mocked(fetch).mockResolvedValue(respond(204))
    renderHook(() => useTableView('/api/characters/char-1', initial))
    await advance(POLL_BUSY_FOR)
    jest.mocked(fetch).mockClear()

    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    expect(fetch).toHaveBeenCalledTimes(1)
    await advance(POLL_BUSY_INTERVAL * 3)
    expect(fetch).toHaveBeenCalledTimes(4)
  })

  it('backs off while the server is unreachable, then recovers', async () => {
    jest
      .mocked(fetch)
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(respond(503))
      .mockResolvedValueOnce(respond(204))
    const { result } = renderHook(() =>
      useTableView('/api/characters/char-1', initial),
    )

    await advance(POLL_BUSY_INTERVAL)
    expect(result.current.connection).toBe('reconnecting')

    await advance(POLL_BUSY_INTERVAL * 2 - 1)
    expect(fetch).toHaveBeenCalledTimes(1)
    await advance(1)
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(result.current.connection).toBe('reconnecting')

    await advance(POLL_BUSY_INTERVAL * 4)
    expect(fetch).toHaveBeenCalledTimes(3)
    expect(result.current.connection).toBe('live')
  })

  it.each([
    [
      'that is never answered',
      (init: RequestInit = {}) => hanging(init.signal),
    ],
    [
      'whose answer never ends',
      async (init: RequestInit = {}) => ({
        ...respond(200),
        json: () => hanging(init.signal),
      }),
    ],
  ])(
    'gives up on a question %s, reconnecting, and asks again',
    async (_, answer) => {
      jest
        .mocked(fetch)
        .mockImplementationOnce((_url, init) => answer(init))
        .mockResolvedValueOnce(respond(200, newer))
      const { result } = renderHook(() =>
        useTableView('/api/characters/char-1', initial),
      )

      await advance(POLL_BUSY_INTERVAL + POLL_GIVE_UP - 1)
      expect(result.current.connection).toBe('live')
      await advance(1)
      expect(result.current.connection).toBe('reconnecting')
      expect(fetch).toHaveBeenCalledTimes(1)

      await advance(POLL_BUSY_INTERVAL * 2)
      expect(fetch).toHaveBeenCalledTimes(2)
      expect(result.current).toMatchObject({ view: newer, connection: 'live' })
    },
  )

  it('asks at once as the browser finds its network again, its waits starting over', async () => {
    jest.mocked(fetch).mockRejectedValue(new TypeError('Failed to fetch'))
    const { unmount } = renderHook(() =>
      useTableView('/api/characters/char-1', initial),
    )
    // Asked, in vain, at 1, 3 and 7 seconds: next at 15.
    await advance(POLL_BUSY_INTERVAL * 7)
    expect(fetch).toHaveBeenCalledTimes(3)

    await act(async () => {
      globalThis.dispatchEvent(new Event('online'))
    })
    expect(fetch).toHaveBeenCalledTimes(4)
    // Again in vain, it's the first in a row: the next comes 2 seconds later.
    await advance(POLL_BUSY_INTERVAL * 2)
    expect(fetch).toHaveBeenCalledTimes(5)

    unmount()
    globalThis.dispatchEvent(new Event('online'))
    expect(fetch).toHaveBeenCalledTimes(5)
  })

  it('leaves a question on its way as the network is found again to end by itself', async () => {
    jest
      .mocked(fetch)
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockImplementationOnce((_, init) => hanging(init?.signal))
      .mockResolvedValue(respond(204))
    renderHook(() => useTableView('/api/characters/char-1', initial))
    await advance(POLL_BUSY_INTERVAL * 3)
    expect(fetch).toHaveBeenCalledTimes(2)

    globalThis.dispatchEvent(new Event('online'))
    // It has the twelve seconds it was given; and once it's given up on, the waits start over.
    await advance(POLL_GIVE_UP * 2 + POLL_BUSY_INTERVAL * 2 - 1)
    expect(fetch).toHaveBeenCalledTimes(2)
    await advance(1)
    expect(fetch).toHaveBeenCalledTimes(3)
  })

  it.each([401, 404])('stops and lets the page explain a %s', async status => {
    jest.mocked(fetch).mockResolvedValue(respond(status))
    renderHook(() => useTableView('/api/characters/char-1', initial))

    await advance(POLL_BUSY_INTERVAL)
    await advance(POLL_BUSY_INTERVAL * 10)

    expect(refresh).toHaveBeenCalledTimes(1)
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('reads again at once as a roll the game answered ends, and once more a moment later, then at its own pace (ROADMAP item 39)', async () => {
    jest.mocked(fetch).mockResolvedValue(respond(204))
    const { result } = renderHook(() =>
      useTableView('/api/characters/char-1', initial),
    )

    await advance(POLL_BUSY_INTERVAL - 1)
    act(() => result.current.readAgain())
    await advance(0)
    expect(fetch).toHaveBeenCalledTimes(1)
    await advance(READ_AGAIN_AFTER)
    expect(fetch).toHaveBeenCalledTimes(2)
    await advance(POLL_BUSY_INTERVAL - 1)
    expect(fetch).toHaveBeenCalledTimes(2)
    await advance(1)
    expect(fetch).toHaveBeenCalledTimes(3)

    // With a read on its way, the next comes a moment after it rather than at once.
    let answer: ((response: Response) => void) | undefined
    jest.mocked(fetch).mockImplementationOnce(
      () =>
        new Promise(resolve => {
          answer = resolve
        }),
    )
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenCalledTimes(4)
    act(() => result.current.readAgain())
    await advance(0)
    expect(fetch).toHaveBeenCalledTimes(4)
    await act(async () => answer?.(respond(204)))
    await advance(READ_AGAIN_AFTER)
    expect(fetch).toHaveBeenCalledTimes(5)
  })

  it('rests in the background and catches up on return', async () => {
    jest.mocked(fetch).mockResolvedValue(respond(204))
    renderHook(() => useTableView('/api/characters/char-1', initial))

    visibility = 'hidden'
    await advance(POLL_BUSY_INTERVAL * 3)
    expect(fetch).not.toHaveBeenCalled()

    visibility = 'visible'
    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('stops when the page goes away', async () => {
    let request: RequestInit | undefined
    jest.mocked(fetch).mockImplementation((_, init) => {
      request = init
      return new Promise(() => {})
    })
    const { unmount } = renderHook(() =>
      useTableView('/api/characters/char-1', initial),
    )

    await advance(POLL_BUSY_INTERVAL)
    unmount()

    expect(request?.signal?.aborted).toBe(true)
  })

  it('ignores a request aborted on the way out', async () => {
    jest.mocked(fetch).mockImplementation((_, init) => hanging(init?.signal))
    const { result, unmount } = renderHook(() =>
      useTableView('/api/characters/char-1', initial),
    )

    await advance(POLL_BUSY_INTERVAL)
    unmount()
    await advance(0)

    expect(result.current.connection).toBe('live')
  })
})

describe('hooks/use-table-view, typing in their own dice, from module 0.32.0', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible')
    jest.mocked(useRouter).mockReturnValue({ refresh } as any)
    globalThis.fetch = jest.fn()
  })

  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  it("says the player's choice is on where the view it has says so, and only then", async () => {
    const typing: TableView = {
      ...initial,
      manualDice: { offered: true, on: true },
    }
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(
        respond(200, { ...typing, manualDice: { offered: true, on: false } }),
      )
      .mockResolvedValueOnce(respond(204))
    renderHook(() => useTableView('/api/characters/char-1', typing))

    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=3&live=1&typed=1',
      expect.anything(),
    )
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=3&live=1',
      expect.anything(),
    )
  })
})

describe('hooks/use-table-view, removing items, from module 0.33.0', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible')
    jest.mocked(useRouter).mockReturnValue({ refresh } as any)
    globalThis.fetch = jest.fn()
  })

  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  it('asks for news saying whether the seat may remove items, as it has it', async () => {
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(200, { ...initial, removes: true }))
      .mockResolvedValueOnce(respond(200, initial))
      .mockResolvedValueOnce(respond(204))
    renderHook(() => useTableView('/api/characters/char-1', initial))

    // Without it the server, which compares it too, never says nothing is new once removals are.
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=3&live=1',
      expect.anything(),
    )
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=3&live=1&removes=1',
      expect.anything(),
    )
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=3&live=1',
      expect.anything(),
    )
  })
})

describe('hooks/use-table-view, favorites, from module 0.37.0', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible')
    jest.mocked(useRouter).mockReturnValue({ refresh } as any)
    globalThis.fetch = jest.fn()
  })

  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  it('asks for news saying whether the player may change the favorites, as it has it', async () => {
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(200, { ...initial, favorites: true }))
      .mockResolvedValueOnce(respond(200, initial))
      .mockResolvedValueOnce(respond(204))
    renderHook(() => useTableView('/api/characters/char-1', initial))

    // Without it, a page answered 204 would go on offering favorites once its game stopped
    // fetching.
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=3&live=1',
      expect.anything(),
    )
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=3&live=1&favorites=1',
      expect.anything(),
    )
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=3&live=1',
      expect.anything(),
    )
  })

  it('asks with removes before favorites, where the seat may do both', async () => {
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(
        respond(200, { ...initial, removes: true, favorites: true }),
      )
      .mockResolvedValueOnce(respond(204))
    renderHook(() => useTableView('/api/characters/char-1', initial))

    await advance(POLL_BUSY_INTERVAL)
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=3&live=1&removes=1&favorites=1',
      expect.anything(),
    )
  })
})

describe("hooks/use-table-view, a player's own effects, from module 0.39.0", () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible')
    jest.mocked(useRouter).mockReturnValue({ refresh } as any)
    globalThis.fetch = jest.fn()
  })

  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  it('asks for news saying whether the player may change the effects, as it has it', async () => {
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(200, { ...initial, effects: true }))
      .mockResolvedValueOnce(respond(200, initial))
      .mockResolvedValueOnce(respond(204))
    renderHook(() => useTableView('/api/characters/char-1', initial))

    // Without it, a page answered 204 would go on offering the controls once its game stopped
    // fetching, or its campaign's switch went off.
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=3&live=1',
      expect.anything(),
    )
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=3&live=1&effects=1',
      expect.anything(),
    )
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=3&live=1',
      expect.anything(),
    )
  })

  it('asks with favorites before effects, where the player may change both', async () => {
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(
        respond(200, { ...initial, favorites: true, effects: true }),
      )
      .mockResolvedValueOnce(respond(204))
    renderHook(() => useTableView('/api/characters/char-1', initial))

    await advance(POLL_BUSY_INTERVAL)
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=3&live=1&favorites=1&effects=1',
      expect.anything(),
    )
  })

  it('asks for news saying whether the player may use Wild Shape, as it has it, from module 0.40.0', async () => {
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(200, { ...initial, wildShape: true }))
      .mockResolvedValueOnce(respond(200, initial))
      .mockResolvedValueOnce(respond(204))
    renderHook(() => useTableView('/api/characters/char-1', initial))

    // Without it, a page answered 204 would go on offering Change and Return once its game
    // stopped fetching, or its campaign's switch went off.
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=3&live=1',
      expect.anything(),
    )
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=3&live=1&wildshape=1',
      expect.anything(),
    )
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=3&live=1',
      expect.anything(),
    )
  })

  it('asks with Wild Shape before hit points, and saying whether the player may set them, from module 0.44.0', async () => {
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(
        respond(200, { ...initial, wildShape: true, hitPoints: true }),
      )
      .mockResolvedValueOnce(respond(204))
    renderHook(() => useTableView('/api/characters/char-1', initial))

    // Without it, a page answered 204 would go on offering the hit points' editor once its game
    // stopped fetching, or its campaign's switch went off.
    await advance(POLL_BUSY_INTERVAL)
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=3&live=1&wildshape=1&hitpoints=1',
      expect.anything(),
    )
  })

  it('asks with hit points before coins, saying whether the seat may add and take them away, from module 0.49.0', async () => {
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(
        respond(200, {
          ...initial,
          hitPoints: true,
          coins: { change: false },
        }),
      )
      .mockResolvedValueOnce(respond(204))
    renderHook(() => useTableView('/api/characters/char-1', initial))

    // Without it, a page answered 204 would go on offering Add or remove once its game stopped
    // fetching, or its campaign's switch went off.
    await advance(POLL_BUSY_INTERVAL)
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=3&live=1&hitpoints=1&coins=1',
      expect.anything(),
    )
  })

  it('asks with effects before Wild Shape, where the player may use both', async () => {
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(
        respond(200, { ...initial, effects: true, wildShape: true }),
      )
      .mockResolvedValueOnce(respond(204))
    renderHook(() => useTableView('/api/characters/char-1', initial))

    await advance(POLL_BUSY_INTERVAL)
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/characters/char-1/table?version=3&live=1&effects=1&wildshape=1',
      expect.anything(),
    )
  })
})
