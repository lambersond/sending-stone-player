import { act, renderHook } from '@testing-library/react'
import { useCompanionView } from './use-companion-view'
import {
  POLL_GIVE_UP,
  POLL_INTERVAL,
  READ_AGAIN_AFTER,
} from '@/constants/polling'
import { mockCompanionSheet, mockCompanionView } from '@/mocks/sending-stone'
import { toTableSheet } from '@/utils/table-view'
import { advance, hanging, respond } from '@/utils/test-utils'
import type { Connection } from '@/types/table'

const API = '/api/characters/char-1/companions/wolfBrakka'

type Pane = {
  active: boolean
  version: number
  tableConnection?: Connection
}

/** Its pane shown, and hidden, its table having the version that its stand-in view has. */
const SHOWN: Pane = { active: true, version: 7 }
const HIDDEN: Pane = { active: false, version: 7 }
/** Its pane shown as its table can't reach the app. */
const TABLE_FAILS: Pane = { ...SHOWN, tableConnection: 'reconnecting' }

const renderPane = (initialProps: Pane) =>
  renderHook((props: Pane) => useCompanionView(API, props), { initialProps })

let visibility: DocumentVisibilityState = 'visible'

describe('hooks/use-companion-view', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    visibility = 'visible'
    jest
      .spyOn(document, 'visibilityState', 'get')
      .mockImplementation(() => visibility)
    globalThis.fetch = jest.fn().mockResolvedValue(respond(204))
  })

  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  it('asks with everything the server compares, as the last answer has it', async () => {
    jest.mocked(fetch).mockResolvedValueOnce(
      respond(
        200,
        mockCompanionView({
          gm: { rolls: 'update' },
          gmRollsKey: 'r1:done',
          manualDice: { offered: true, on: true },
          // Changed on purpose (v0.44): from module 0.44.0, its player may set its hit points.
          hitPoints: true,
          sheetVersion: '2026-10-25T09:00:00.000Z',
        }),
      ),
    )
    renderPane(SHOWN)
    await advance(0)
    expect(fetch).toHaveBeenCalledWith(`${API}/table`, {
      cache: 'no-store',
      signal: expect.any(AbortSignal),
    })

    await advance(POLL_INTERVAL)

    const url = new URL(
      jest.mocked(fetch).mock.lastCall?.[0] as string,
      'https://app.test',
    )
    expect(url.pathname).toBe(`${API}/table`)
    expect(Object.fromEntries(url.searchParams)).toEqual({
      version: '7',
      live: '1',
      rolls: 'attack,damage,use,itemDamage,recharge;modifiers',
      gm: 'update',
      gmrolls: 'r1:done',
      typed: '1',
      hitpoints: '1',
      sheet: '2026-10-25T09:00:00.000Z',
    })
  })

  it('leaves out what the view has none of', async () => {
    jest.mocked(fetch).mockResolvedValueOnce(
      respond(
        200,
        mockCompanionView({
          live: false,
          rollsToTable: [],
          rollFeatures: [],
        }),
      ),
    )
    renderPane(SHOWN)
    await advance(POLL_INTERVAL)

    expect(fetch).toHaveBeenLastCalledWith(
      `${API}/table?version=7&live=0`,
      expect.anything(),
    )
  })

  it('asks once as it mounts though not shown, and never again while not shown, whatever its table hears of', async () => {
    jest.mocked(fetch).mockResolvedValueOnce(respond(200, mockCompanionView()))
    const { result, rerender } = renderPane(HIDDEN)
    await advance(0)
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(result.current.view?.version).toBe(7)

    await advance(POLL_INTERVAL * 4)
    rerender({ ...HIDDEN, version: 8 })
    await advance(POLL_INTERVAL)
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('asks at once when shown again, once though its table has heard of a change since, then every few seconds while shown', async () => {
    const { rerender } = renderPane(HIDDEN)
    await advance(0)
    expect(fetch).toHaveBeenCalledTimes(1)

    rerender({ ...SHOWN, version: 8 })
    await advance(0)
    expect(fetch).toHaveBeenCalledTimes(2)

    await advance(POLL_INTERVAL)
    expect(fetch).toHaveBeenCalledTimes(3)
    await advance(POLL_INTERVAL)
    expect(fetch).toHaveBeenCalledTimes(4)

    rerender(HIDDEN)
    await advance(POLL_INTERVAL * 3)
    expect(fetch).toHaveBeenCalledTimes(4)
  })

  it('reads again at once while shown as a roll the game answered ends, and once more a moment later; nothing once hidden, its poll ended (ROADMAP item 39)', async () => {
    const { result, rerender } = renderPane(SHOWN)
    await advance(0)
    expect(fetch).toHaveBeenCalledTimes(1)

    act(() => result.current.readAgain())
    await advance(0)
    expect(fetch).toHaveBeenCalledTimes(2)
    await advance(READ_AGAIN_AFTER)
    expect(fetch).toHaveBeenCalledTimes(3)
    await advance(POLL_INTERVAL - 1)
    expect(fetch).toHaveBeenCalledTimes(3)

    rerender(HIDDEN)
    act(() => result.current.readAgain())
    await advance(POLL_INTERVAL * 2)
    expect(fetch).toHaveBeenCalledTimes(3)
  })

  it('reads at once as its table hears of a change it hasn’t, then every few seconds again', async () => {
    jest.mocked(fetch).mockResolvedValueOnce(respond(200, mockCompanionView()))
    const { rerender } = renderPane(SHOWN)
    await advance(READ_AGAIN_AFTER)
    expect(fetch).toHaveBeenCalledTimes(1)

    rerender({ ...SHOWN, version: 8 })
    await advance(0)
    expect(fetch).toHaveBeenCalledTimes(2)
    await advance(POLL_INTERVAL - 1)
    expect(fetch).toHaveBeenCalledTimes(2)
    await advance(1)
    expect(fetch).toHaveBeenCalledTimes(3)
  })

  it.each([
    ['the version it has', 8],
    ['one it is past', 9],
  ])(
    'reads nothing more as its table hears of %s, from a read of its own',
    async (_, version) => {
      jest
        .mocked(fetch)
        .mockResolvedValueOnce(respond(200, mockCompanionView({ version })))
      const { rerender } = renderPane(SHOWN)
      await advance(READ_AGAIN_AFTER)

      rerender({ ...SHOWN, version: 8 })
      await advance(0)
      expect(fetch).toHaveBeenCalledTimes(1)
    },
  )

  it('waits for its next read where its table hears of a change while one is on its way', async () => {
    let answer: ((response: Response) => void) | undefined
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(200, mockCompanionView()))
      .mockImplementationOnce(
        () =>
          new Promise(resolve => {
            answer = resolve
          }),
      )
    const { rerender } = renderPane(SHOWN)
    await advance(POLL_INTERVAL)
    expect(fetch).toHaveBeenCalledTimes(2)

    rerender({ ...SHOWN, version: 8 })
    await advance(0)
    expect(fetch).toHaveBeenCalledTimes(2)
    await act(async () => answer?.(respond(204)))
    await advance(POLL_INTERVAL - 1)
    expect(fetch).toHaveBeenCalledTimes(2)
    await advance(1)
    expect(fetch).toHaveBeenCalledTimes(3)
  })

  it('asks nothing while the page is in the background, and at once when it comes back', async () => {
    renderPane(SHOWN)
    await advance(0)
    expect(fetch).toHaveBeenCalledTimes(1)

    visibility = 'hidden'
    await advance(POLL_INTERVAL * 2)
    expect(fetch).toHaveBeenCalledTimes(1)

    visibility = 'visible'
    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('keeps the sheet it has when the server leaves an unchanged one out', async () => {
    const sheet = toTableSheet(mockCompanionSheet(), 'https://my-game.test')
    const sheetVersion = '2026-10-25T09:00:00.000Z'
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(
        respond(200, mockCompanionView({ sheet, sheetVersion })),
      )
      .mockResolvedValueOnce(
        respond(200, mockCompanionView({ version: 8, sheetVersion })),
      )
    const { result } = renderPane(SHOWN)
    await advance(0)
    expect(result.current.view?.sheet).toEqual(sheet)

    await advance(POLL_INTERVAL)

    expect(result.current.view?.version).toBe(8)
    expect(result.current.view?.sheet).toEqual(sheet)
  })

  it('is gone once the server answers 404, its last view kept with nothing to roll, and asks no more', async () => {
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(200, mockCompanionView()))
      .mockResolvedValueOnce(respond(404))
    const { result } = renderPane(SHOWN)
    await advance(0)
    expect(result.current.gone).toBe(false)

    await advance(POLL_INTERVAL)

    expect(result.current.gone).toBe(true)
    expect(result.current.view).toMatchObject({
      version: 7,
      companion: { key: 'wolfBrakka' },
      connected: false,
    })
    expect(result.current.view?.rollsToTable).toBeUndefined()

    await advance(POLL_INTERVAL * 3)
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('asks no more once signed out', async () => {
    jest.mocked(fetch).mockResolvedValueOnce(respond(401))
    const { result } = renderPane(SHOWN)
    await advance(POLL_INTERVAL * 3)
    // Nor as a roll ends.
    act(() => result.current.readAgain())
    await advance(READ_AGAIN_AFTER)

    expect(fetch).toHaveBeenCalledTimes(1)
    expect(result.current).toEqual({
      gone: false,
      connection: 'live',
      readAgain: expect.any(Function),
    })
  })

  it('backs off while the server cannot be reached, saying it is reconnecting, then recovers', async () => {
    jest
      .mocked(fetch)
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(respond(503))
      .mockResolvedValueOnce(respond(200, mockCompanionView()))
    const { result } = renderPane(SHOWN)
    await advance(0)
    expect(result.current.connection).toBe('reconnecting')
    expect(result.current.view).toBeUndefined()

    await advance(POLL_INTERVAL * 2 - 1)
    expect(fetch).toHaveBeenCalledTimes(1)
    await advance(1)
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(result.current.connection).toBe('reconnecting')

    await advance(POLL_INTERVAL * 4)
    expect(fetch).toHaveBeenCalledTimes(3)
    expect(result.current.connection).toBe('live')
    expect(result.current.view?.version).toBe(7)
  })

  it('asks at once as the browser finds its network again, its waits starting over', async () => {
    jest.mocked(fetch).mockRejectedValue(new TypeError('Failed to fetch'))
    const { unmount } = renderPane(SHOWN)
    // Asked, in vain, at 0, 6 and 18 seconds: next at 42.
    await advance(POLL_INTERVAL * 6)
    expect(fetch).toHaveBeenCalledTimes(3)

    await act(async () => {
      globalThis.dispatchEvent(new Event('online'))
    })
    expect(fetch).toHaveBeenCalledTimes(4)
    await advance(POLL_INTERVAL * 2)
    expect(fetch).toHaveBeenCalledTimes(5)

    unmount()
    globalThis.dispatchEvent(new Event('online'))
    expect(fetch).toHaveBeenCalledTimes(5)
  })

  it('asks at once as its table is answered again after it couldn’t be, its waits starting over (ROADMAP item 211)', async () => {
    jest.mocked(fetch).mockRejectedValue(new TypeError('Failed to fetch'))
    const { result, rerender } = renderPane(SHOWN)
    // Asked, in vain, at 0, 6 and 18 seconds: next at 42. Its table's failing asks nothing.
    await advance(POLL_INTERVAL * 6)
    rerender(TABLE_FAILS)
    await advance(0)
    expect(fetch).toHaveBeenCalledTimes(3)

    rerender({ ...SHOWN, tableConnection: 'live' })
    await advance(0)
    expect(fetch).toHaveBeenCalledTimes(4)
    expect(result.current.connection).toBe('reconnecting')
    jest.mocked(fetch).mockResolvedValue(respond(200, mockCompanionView()))
    await advance(POLL_INTERVAL * 2)
    expect(fetch).toHaveBeenCalledTimes(5)
    expect(result.current.connection).toBe('live')
  })

  it('gives up a question that hangs as its table is answered again, and asks anew once, never saying it’s reconnecting', async () => {
    jest.mocked(fetch).mockResolvedValueOnce(respond(200, mockCompanionView()))
    const { result, rerender } = renderPane(SHOWN)
    await advance(0)
    let hung: AbortSignal | null | undefined
    jest.mocked(fetch).mockImplementationOnce(async (_url, init) => {
      hung = init?.signal
      return hanging(hung)
    })
    await advance(POLL_INTERVAL)
    rerender(TABLE_FAILS)
    expect(hung?.aborted).toBe(false)

    // Its table hears of a change with the answer that finds the app again.
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(200, mockCompanionView({ version: 9 })))
    rerender({ active: true, version: 9, tableConnection: 'live' })
    expect(hung?.aborted).toBe(true)
    await advance(0)
    expect(fetch).toHaveBeenCalledTimes(3)
    expect(result.current).toMatchObject({
      connection: 'live',
      view: { version: 9 },
    })
    await advance(POLL_INTERVAL - 1)
    expect(fetch).toHaveBeenCalledTimes(3)
    await advance(1)
    expect(fetch).toHaveBeenCalledTimes(4)
  })

  it('gives what it asks as its table is answered again twice a question’s usual time, and what it asks next no more than that', async () => {
    const { result, rerender } = renderPane(SHOWN)
    // Its table fails and is answered again, twice: the first time the pane is answered too.
    rerender(TABLE_FAILS)
    rerender(SHOWN)
    await advance(0)
    jest.mocked(fetch).mockImplementation((_, init) => hanging(init?.signal))
    rerender(TABLE_FAILS)
    rerender(SHOWN)
    await advance(POLL_GIVE_UP * 2 - 1)
    expect(result.current.connection).toBe('live')
    await advance(1)
    expect(result.current.connection).toBe('reconnecting')

    // Asked again six seconds later, and answered; then again in three, and not.
    jest.mocked(fetch).mockResolvedValueOnce(respond(204))
    await advance(POLL_INTERVAL * 2)
    expect(result.current.connection).toBe('live')
    await advance(POLL_INTERVAL + POLL_GIVE_UP)
    expect(result.current.connection).toBe('reconnecting')
  })

  it('gives what it asks as it’s shown a question’s usual time, though its table was answered again while it was hidden', async () => {
    const { result, rerender } = renderPane(HIDDEN)
    await advance(0)
    rerender({ ...HIDDEN, tableConnection: 'reconnecting' })
    rerender(HIDDEN)
    jest.mocked(fetch).mockImplementation((_, init) => hanging(init?.signal))
    rerender(SHOWN)
    await advance(POLL_GIVE_UP - 1)
    expect(result.current.connection).toBe('live')
    await advance(1)
    expect(result.current.connection).toBe('reconnecting')
  })

  it('is read where every answer is slow, though its table fails and is answered over and over, which cuts what it asks short', async () => {
    // Slower than a second question may wait; its table is answered again every 40 seconds.
    const SLOW = POLL_GIVE_UP * 2.5
    jest.mocked(fetch).mockImplementation((_url, init) =>
      Promise.race([
        hanging(init?.signal),
        new Promise<Response>(resolve => {
          setTimeout(resolve, SLOW, respond(200, mockCompanionView()))
        }),
      ]),
    )
    const { result, rerender } = renderPane(SHOWN)
    for (let times = 0; times < 2; times += 1) {
      rerender(TABLE_FAILS)
      await advance(40_000 - SLOW)
      rerender(SHOWN)
      await advance(SLOW)
    }
    expect(result.current).toMatchObject({
      connection: 'live',
      view: { version: 7 },
    })
  })

  it.each([
    ['hidden', respond(204), HIDDEN],
    ['told that it’s gone', respond(404), SHOWN],
    ['signed out', respond(401), SHOWN],
  ])(
    'asks nothing as its table is answered again once %s',
    async (_, answer, pane) => {
      jest.mocked(fetch).mockResolvedValueOnce(answer)
      const { rerender } = renderPane(pane)
      await advance(0)

      rerender({ ...pane, tableConnection: 'reconnecting' })
      await advance(POLL_INTERVAL * 2)
      rerender({ ...pane, tableConnection: 'live' })
      await advance(POLL_INTERVAL * 2)
      expect(fetch).toHaveBeenCalledTimes(1)
    },
  )

  it.each([404, 401])(
    'is live again, asking no more, when a failed read is followed by a %i',
    async status => {
      jest
        .mocked(fetch)
        .mockResolvedValueOnce(respond(500))
        .mockResolvedValueOnce(respond(status))
      const { result } = renderPane(SHOWN)
      await advance(0)
      expect(result.current.connection).toBe('reconnecting')

      await advance(POLL_INTERVAL * 20)

      expect(fetch).toHaveBeenCalledTimes(2)
      expect(result.current.connection).toBe('live')
      expect(result.current.gone).toBe(status === 404)
    },
  )
})
