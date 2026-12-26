import { follow } from './lifecycle'
import { CHECK_EVERY, FOLLOW_FOR } from '@/constants/lifecycle'
import { POLL_GIVE_UP, POLL_MOST_DELAY } from '@/constants/polling'
import { advance, hanging, respond } from '@/utils/test-utils'
import type { RollRequestInput } from '@/types/roll'

const api = '/api/characters/char-1'
/** The GM's fall, 4 damage taken from 22 and 3 temporary, as the editor's Save sends it. */
const fall: RollRequestInput = {
  kind: 'hitPoints',
  hitPoints: { op: 'set', value: 21, temp: 0, from: { value: 22, temp: 3 } },
  mode: 0,
  explicit: false,
  extras: [],
  dice: [],
}

describe('utils/lifecycle, follow', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    globalThis.fetch = jest.fn()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('keeps the hit points the game says are set apart from the request’s own marker (module 0.44.0)', async () => {
    const hitPoints = { value: 21, temp: 0, max: 30 }
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(202, { id: 'req-hp' }))
      .mockResolvedValue(
        respond(200, {
          id: 'req-hp',
          status: 'done',
          visible: true,
          rolls: [],
          hitPoints,
        }),
      )
    const update = jest.fn()

    void follow(api, fall, new AbortController().signal, update, jest.fn())
    await advance(CHECK_EVERY)

    expect(update).toHaveBeenCalledWith({
      id: 'req-hp',
      status: 'done',
      visible: true,
      rolls: [],
      hitPointsNow: hitPoints,
      requestId: 'req-hp',
    })
  })
  it('keeps the creatures a summoning lists apart, as its listing (module 0.58.0, item 130)', async () => {
    const summonCreatures = { creatures: [], more: false, cr: 1 }
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(202, { id: 'req-list' }))
      .mockResolvedValue(
        respond(200, {
          id: 'req-list',
          status: 'done',
          visible: true,
          rolls: [],
          summonCreatures,
        }),
      )
    const update = jest.fn()
    const listing: RollRequestInput = {
      kind: 'summonCreatures',
      summonCreatures: {
        item: 'conjureAnimals',
        activity: 'caSummon',
        profile: 'caCr1',
        level: 3,
      },
      mode: 0,
      explicit: false,
      extras: [],
      dice: [],
    }

    void follow(api, listing, new AbortController().signal, update, jest.fn())
    await advance(CHECK_EVERY)

    expect(update).toHaveBeenCalledWith({
      id: 'req-list',
      status: 'done',
      visible: true,
      rolls: [],
      summonListed: summonCreatures,
      requestId: 'req-list',
    })
  })
  it('holds its time to be made while the game asks for the dice of a later roll in its run (module 0.44.0)', async () => {
    const held = { id: 'req-ice', status: 'rolling', diceAsked: true }
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(202, { id: 'req-ice' }))
      .mockResolvedValue(respond(200, held))
    const update = jest.fn()

    void follow(api, fall, new AbortController().signal, update, jest.fn())
    // Long past its time, it's still followed while it's held, never told lost.
    await advance(FOLLOW_FOR + 10 * CHECK_EVERY)
    expect(update).toHaveBeenLastCalledWith({ ...held, requestId: 'req-ice' })
    expect(update).not.toHaveBeenCalledWith(
      expect.objectContaining({ status: 'lost' }),
    )

    // Once no longer held, its time runs on from where it stood.
    jest
      .mocked(fetch)
      .mockResolvedValue(respond(200, { id: 'req-ice', status: 'rolling' }))
    await advance(FOLLOW_FOR + CHECK_EVERY)
    expect(update).toHaveBeenLastCalledWith({
      status: 'lost',
      requestId: 'req-ice',
    })
  })
  it('gives up on a question about a roll whose answer never ends, and asks again', async () => {
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(202, { id: 'req-hp' }))
      // One that fails at once, as with no network, leaves the next no longer.
      .mockRejectedValueOnce(new TypeError('offline'))
      .mockImplementationOnce(async (_, init) => ({
        ...respond(200),
        json: () => hanging(init?.signal),
      }))
      .mockResolvedValue(respond(200, { id: 'req-hp', status: 'done' }))
    const update = jest.fn()

    void follow(api, fall, new AbortController().signal, update, jest.fn())
    await advance(2 * CHECK_EVERY + POLL_GIVE_UP + CHECK_EVERY - 1)
    expect(fetch).toHaveBeenCalledTimes(3)
    expect(update).not.toHaveBeenCalled()

    await advance(1)
    expect(fetch).toHaveBeenCalledTimes(4)
    expect(update.mock.calls).toEqual([
      [{ id: 'req-hp', status: 'done', requestId: 'req-hp' }],
    ])
  })
  it('hears of a roll though every answer takes longer than a question first waits: held for as long as the game holds it, then made', async () => {
    const held = { id: 'req-ice', status: 'rolling', diceAsked: true }
    let view: object = held
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(202, { id: 'req-ice' }))
      .mockImplementation((_, init) =>
        Promise.race([
          hanging(init?.signal),
          new Promise<Response>(resolve => {
            setTimeout(() => resolve(respond(200, view)), POLL_GIVE_UP + 1000)
          }),
        ]),
      )
    const update = jest.fn()

    void follow(api, fall, new AbortController().signal, update, jest.fn())
    await advance(3 * FOLLOW_FOR)
    expect(update).toHaveBeenLastCalledWith({ ...held, requestId: 'req-ice' })

    view = { id: 'req-ice', status: 'done' }
    await advance(3 * POLL_GIVE_UP)
    expect(update).toHaveBeenLastCalledWith({ ...view, requestId: 'req-ice' })
  })
  it.each([
    ['two minutes, between two questions', CHECK_EVERY, 0, 120_000],
    ['two minutes, with a question on its way', 0, CHECK_EVERY, 120_000],
    ['a minute, once a minute has gone by', 60_000, 0, 60_000],
  ])(
    'hears of a roll the game made while the page slept, as on a locked phone: %s',
    async (_, before, onItsWay, asleep) => {
      jest
        .mocked(fetch)
        .mockResolvedValueOnce(respond(202, { id: 'req-hp' }))
        .mockImplementation(async () =>
          respond(200, { id: 'req-hp', status: 'rolling' }),
        )
      const update = jest.fn()

      void follow(api, fall, new AbortController().signal, update, jest.fn())
      await advance(before)
      // The question on its way, or else the first as it wakes, is never answered.
      jest
        .mocked(fetch)
        .mockImplementationOnce((_url, init) => hanging(init?.signal))
        .mockResolvedValue(respond(200, { id: 'req-hp', status: 'done' }))
      await advance(onItsWay)
      // Asleep, its clock goes on and its timers don't.
      jest.setSystemTime(Date.now() + asleep)
      await advance(2 * CHECK_EVERY + POLL_GIVE_UP)

      expect(update).toHaveBeenLastCalledWith({
        id: 'req-hp',
        status: 'done',
        requestId: 'req-hp',
      })
    },
  )
  it('hears of a roll the game made while the page slept, though the first question as it wakes fails at once', async () => {
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(202, { id: 'req-hp' }))
      .mockImplementation(async () =>
        respond(200, { id: 'req-hp', status: 'rolling' }),
      )
    const update = jest.fn()

    void follow(api, fall, new AbortController().signal, update, jest.fn())
    await advance(CHECK_EVERY)
    // As before its network is back.
    jest
      .mocked(fetch)
      .mockRejectedValueOnce(new TypeError('offline'))
      .mockResolvedValue(respond(200, { id: 'req-hp', status: 'done' }))
    jest.setSystemTime(Date.now() + 120_000)
    await advance(2 * CHECK_EVERY)

    expect(update).toHaveBeenLastCalledWith({
      id: 'req-hp',
      status: 'done',
      requestId: 'req-hp',
    })
  })
  it('tells a roll lost in time where no question about it is ever answered', async () => {
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(202, { id: 'req-hp' }))
      .mockImplementation((_, init) => hanging(init?.signal))
    const update = jest.fn()

    void follow(api, fall, new AbortController().signal, update, jest.fn())
    await advance(FOLLOW_FOR + CHECK_EVERY + POLL_MOST_DELAY)

    expect(update.mock.calls).toEqual([
      [{ status: 'lost', requestId: 'req-hp' }],
    ])
  })
  it('never gives up on sending a roll, however long the app takes to answer', async () => {
    let answer: ((response: Response) => void) | undefined
    jest
      .mocked(fetch)
      .mockImplementationOnce((_, init) =>
        Promise.race([
          hanging(init?.signal),
          new Promise<Response>(resolve => {
            answer = resolve
          }),
        ]),
      )
      .mockResolvedValue(respond(200, { id: 'req-hp', status: 'done' }))
    const update = jest.fn()

    void follow(api, fall, new AbortController().signal, update, jest.fn())
    await advance(POLL_GIVE_UP * 20)
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(update).not.toHaveBeenCalled()

    answer?.(respond(202, { id: 'req-hp' }))
    await advance(CHECK_EVERY)
    expect(update.mock.calls).toEqual([
      [{ id: 'req-hp', status: 'done', requestId: 'req-hp' }],
    ])
  })
  it('settles a request the game answered though its callback throws on it, asked after once and no more (ROADMAP item 44)', async () => {
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(202, { id: 'req-hp' }))
      .mockResolvedValue(respond(200, { id: 'req-hp', status: 'done' }))
    const update = jest.fn(() => {
      throw new Error('the page’s own')
    })

    const followed = follow(
      api,
      fall,
      new AbortController().signal,
      update,
      jest.fn(),
    )
    await advance(5 * CHECK_EVERY)

    // The post, then one ask after it.
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(update).toHaveBeenCalledTimes(1)
    await expect(followed).resolves.toBeUndefined()
  })
  it('follows a request the app took though its taken callback throws, never told refused (ROADMAP item 50)', async () => {
    jest
      .mocked(fetch)
      .mockResolvedValueOnce(respond(202, { id: 'req-hp' }))
      .mockResolvedValue(respond(200, { id: 'req-hp', status: 'done' }))
    const update = jest.fn()
    const taken = jest.fn(() => {
      throw new Error('the page’s own')
    })

    void follow(api, fall, new AbortController().signal, update, taken)
    await advance(CHECK_EVERY)

    expect(taken).toHaveBeenCalledWith('req-hp')
    expect(update.mock.calls).toEqual([
      [{ id: 'req-hp', status: 'done', requestId: 'req-hp' }],
    ])
  })
})
