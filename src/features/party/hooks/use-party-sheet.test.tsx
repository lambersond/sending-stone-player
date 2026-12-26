import { act, renderHook } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import { usePartySheet } from './use-party-sheet'
import {
  POLL_BUSY_FOR,
  POLL_BUSY_INTERVAL,
  POLL_INTERVAL,
  POLL_MOST_DELAY,
} from '@/constants/polling'
import { advance, respond } from '@/utils/test-utils'
import type { PartyView } from '@/types/party'

jest.mock('next/navigation', () => ({ useRouter: jest.fn() }))

const refresh = jest.fn()

const API = '/api/characters/char-1/party/company'

const sheet: NonNullable<PartyView['sheet']> = {
  members: [{ id: 'thorin', name: 'Thorin Oakenshield', own: true }],
  inventory: {
    sections: [],
    containers: [],
    currency: [],
    encumbrance: null,
    attunement: null,
  },
  description: null,
}
const initial: PartyView = {
  version: 3,
  live: true,
  campaign: { title: 'The Lonely Mountain' },
  group: { id: 'company', name: 'The Company', primary: true },
  sheet,
  sheetVersion: '2026-10-19T12:00:00.000Z',
}

let visibility: DocumentVisibilityState = 'visible'

describe('hooks/use-party-sheet', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    visibility = 'visible'
    jest
      .spyOn(document, 'visibilityState', 'get')
      .mockImplementation(() => visibility)
    globalThis.fetch = jest.fn()
    jest.mocked(useRouter).mockReturnValue({ refresh } as any)
  })

  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  it('asks for news with the version, liveness and sheet it has, keeping its view on 204', async () => {
    jest.mocked(fetch).mockResolvedValueOnce(respond(204))
    const { result } = renderHook(() => usePartySheet(API, initial))

    expect(result.current).toEqual({
      view: initial,
      state: 'ready',
      connection: 'live',
    })
    await advance(POLL_BUSY_INTERVAL)

    expect(fetch).toHaveBeenCalledWith(
      `${API}?version=3&live=1&sheet=2026-10-19T12%3A00%3A00.000Z`,
      { cache: 'no-store', signal: expect.any(AbortSignal) },
    )
    expect(result.current.view).toBe(initial)
  })

  it('takes a newer view, keeping the sheet it has where it was left out as unchanged', async () => {
    const newer = { ...initial, version: 4, live: false, sheet: undefined }
    jest.mocked(fetch).mockResolvedValueOnce(respond(200, newer))
    const { result } = renderHook(() => usePartySheet(API, initial))

    await advance(POLL_BUSY_INTERVAL)

    expect(result.current.view).toEqual({ ...newer, sheet })
    jest.mocked(fetch).mockResolvedValueOnce(respond(204))
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      `${API}?version=4&live=0&sheet=2026-10-19T12%3A00%3A00.000Z`,
      expect.anything(),
    )
  })

  it('asks for news saying whether the seat might take from it, as it has it, from module 0.31.0', async () => {
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(200, { ...initial, version: 4 }))
    renderHook(() => usePartySheet(API, { ...initial, moves: {} }))

    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      `${API}?version=3&live=1&moves=1&sheet=2026-10-19T12%3A00%3A00.000Z`,
      expect.anything(),
    )
    jest.mocked(fetch).mockResolvedValueOnce(respond(204))
    await advance(POLL_BUSY_INTERVAL)
    expect(fetch).toHaveBeenLastCalledWith(
      `${API}?version=4&live=1&sheet=2026-10-19T12%3A00%3A00.000Z`,
      expect.anything(),
    )
  })

  it('takes a new sheet, and none where the sheet has gone', async () => {
    const changed = {
      ...initial,
      version: 4,
      sheet: { ...sheet, description: 'b4c5d6e7f8091a' },
      sheetVersion: '2026-10-19T12:05:00.000Z',
    }
    jest.mocked(fetch).mockResolvedValueOnce(respond(200, changed))
    const { result } = renderHook(() => usePartySheet(API, initial))

    await advance(POLL_BUSY_INTERVAL)
    expect(result.current.view).toEqual(changed)

    const withheld = {
      ...initial,
      version: 5,
      sheet: undefined,
      sheetVersion: undefined,
      withheld: { reason: 'tooLarge' as const },
    }
    jest.mocked(fetch).mockResolvedValueOnce(respond(200, withheld))
    await advance(POLL_BUSY_INTERVAL)
    expect(result.current.view).toEqual(withheld)
    expect(result.current.view).not.toHaveProperty('sheet', sheet)
  })

  it('without a view, fetches one at once, loading until then', async () => {
    jest.mocked(fetch).mockResolvedValueOnce(respond(200, initial))
    const { result } = renderHook(() => usePartySheet(API))

    expect(result.current).toEqual({
      view: undefined,
      state: 'loading',
      connection: 'live',
    })
    await advance(0)

    expect(fetch).toHaveBeenCalledWith(API, expect.anything())
    expect(result.current).toEqual({
      view: initial,
      state: 'ready',
      connection: 'live',
    })
  })

  it('is gone on 404, then asks seldom, but at once as its page is come back to (ROADMAP item 206)', async () => {
    jest.mocked(fetch).mockResolvedValue(respond(404))
    const { result } = renderHook(() => usePartySheet(API, initial))

    await advance(POLL_BUSY_INTERVAL)
    expect(result.current.state).toBe('gone')
    await advance(POLL_MOST_DELAY - 1)
    expect(fetch).toHaveBeenCalledTimes(1)
    await advance(1)
    expect(fetch).toHaveBeenCalledTimes(2)

    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    expect(fetch).toHaveBeenCalledTimes(3)
    await advance(POLL_MOST_DELAY - 1)
    expect(fetch).toHaveBeenCalledTimes(3)
    expect(result.current.state).toBe('gone')
    expect(refresh).not.toHaveBeenCalled()
  })

  it.each([
    ['changed since', respond(200, { ...initial, version: 4 }), 4],
    ['as it was', respond(204), 3],
  ])(
    'is back by itself once its party is the seat’s to see again, %s, asking each second as before',
    async (_, answer, version) => {
      jest
        .mocked(fetch)
        .mockResolvedValue(respond(204))
        .mockResolvedValueOnce(respond(404))
        .mockResolvedValueOnce(answer)
      const { result } = renderHook(() => usePartySheet(API, initial))
      await advance(POLL_BUSY_INTERVAL)
      expect(result.current.state).toBe('gone')

      await advance(POLL_MOST_DELAY)
      expect(result.current).toMatchObject({
        state: 'ready',
        view: { version, sheet },
      })
      await advance(POLL_BUSY_INTERVAL * 2)
      expect(fetch).toHaveBeenCalledTimes(4)
    },
  )

  it('is loading, then gone, then ready where it was hidden before it was ever read', async () => {
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(404))
      .mockResolvedValueOnce(respond(200, initial))
    const { result } = renderHook(() => usePartySheet(API))
    expect(result.current.state).toBe('loading')
    await advance(0)
    expect(result.current.state).toBe('gone')

    await advance(POLL_MOST_DELAY)
    expect(result.current).toEqual({
      view: initial,
      state: 'ready',
      connection: 'live',
    })
  })

  it('once gone, asks again as soon as any page does while it can’t be asked, and is live, asking seldom, once told that it’s gone still', async () => {
    jest
      .mocked(fetch)
      .mockResolvedValue(respond(404))
      .mockResolvedValueOnce(respond(404))
      .mockRejectedValueOnce(new Error('offline'))
    const { result } = renderHook(() => usePartySheet(API, initial))
    await advance(POLL_BUSY_INTERVAL + POLL_MOST_DELAY)
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(result.current).toMatchObject({
      state: 'gone',
      connection: 'reconnecting',
    })

    await advance(POLL_BUSY_INTERVAL * 2)
    expect(fetch).toHaveBeenCalledTimes(3)
    expect(result.current).toMatchObject({ state: 'gone', connection: 'live' })
    await advance(POLL_MOST_DELAY - 1)
    expect(fetch).toHaveBeenCalledTimes(3)
    await advance(1)
    expect(fetch).toHaveBeenCalledTimes(4)
  })

  it('once signed out, renders the page again, which sends the viewer to sign in, and asks no more', async () => {
    jest.mocked(fetch).mockResolvedValueOnce(respond(401))
    const { result } = renderHook(() => usePartySheet(API, initial))

    await advance(POLL_BUSY_INTERVAL)
    expect(refresh).toHaveBeenCalledTimes(1)
    // Nothing was taken away in Foundry: the sheet stays as it was until the page is rendered
    // again.
    expect(result.current).toEqual({
      view: initial,
      state: 'ready',
      connection: 'live',
    })
    await advance(POLL_BUSY_INTERVAL * 5)
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('says it is reconnecting while the server cannot be reached, waiting longer each time', async () => {
    jest
      .mocked(fetch)
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(respond(500))
      .mockResolvedValueOnce(respond(204))
    const { result } = renderHook(() => usePartySheet(API, initial))

    await advance(POLL_BUSY_INTERVAL)
    expect(result.current.connection).toBe('reconnecting')
    expect(result.current.view).toBe(initial)
    await advance(POLL_BUSY_INTERVAL * 2)
    expect(fetch).toHaveBeenCalledTimes(2)
    await advance(POLL_BUSY_INTERVAL * 4)
    expect(fetch).toHaveBeenCalledTimes(3)
    expect(result.current.connection).toBe('live')
  })

  it('asks at once as the browser finds its network again, its waits starting over', async () => {
    jest.mocked(fetch).mockRejectedValue(new Error('offline'))
    const { unmount } = renderHook(() => usePartySheet(API, initial))
    // Asked, in vain, at 1, 3 and 7 seconds: next at 15.
    await advance(POLL_BUSY_INTERVAL * 7)
    expect(fetch).toHaveBeenCalledTimes(3)

    await act(async () => {
      globalThis.dispatchEvent(new Event('online'))
    })
    expect(fetch).toHaveBeenCalledTimes(4)
    await advance(POLL_BUSY_INTERVAL * 2)
    expect(fetch).toHaveBeenCalledTimes(5)

    unmount()
    globalThis.dispatchEvent(new Event('online'))
    expect(fetch).toHaveBeenCalledTimes(5)
  })

  it('waits while the page is in the background, and catches up once it is back', async () => {
    visibility = 'hidden'
    jest.mocked(fetch).mockResolvedValue(respond(204))
    renderHook(() => usePartySheet(API, initial))

    await advance(POLL_BUSY_INTERVAL * 3)
    expect(fetch).not.toHaveBeenCalled()

    visibility = 'visible'
    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('asks every three seconds once five minutes have passed with no other version, and each second again once one comes', async () => {
    jest.mocked(fetch).mockResolvedValue(respond(204))
    renderHook(() => usePartySheet(API, initial))
    await advance(POLL_BUSY_FOR)
    jest.mocked(fetch).mockClear()

    // Sent the whole view with the version it had, it goes on resting.
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(200, { ...initial, live: false }))
    await advance(POLL_INTERVAL * 2)
    expect(fetch).toHaveBeenCalledTimes(2)

    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(200, { ...initial, version: 4 }))
    await advance(POLL_INTERVAL + POLL_BUSY_INTERVAL * 3)
    expect(fetch).toHaveBeenCalledTimes(6)
  })

  it('asks each second again as the page is shown again, though a question was on its way', async () => {
    jest.mocked(fetch).mockResolvedValue(respond(204))
    renderHook(() => usePartySheet(API, initial))
    await advance(POLL_BUSY_FOR)
    let answer: ((response: Response) => void) | undefined
    jest.mocked(fetch).mockImplementationOnce(
      () =>
        new Promise(resolve => {
          answer = resolve
        }),
    )
    await advance(POLL_INTERVAL)
    jest.mocked(fetch).mockClear()

    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'))
      answer?.(respond(204))
    })
    expect(fetch).not.toHaveBeenCalled()
    await advance(POLL_BUSY_INTERVAL * 3)
    expect(fetch).toHaveBeenCalledTimes(3)
  })

  it('stops asking once it is gone from the page', async () => {
    const { unmount } = renderHook(() => usePartySheet(API, initial))

    unmount()
    await advance(POLL_BUSY_INTERVAL * 3)
    expect(fetch).not.toHaveBeenCalled()
  })
})
