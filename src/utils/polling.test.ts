/**
 * @jest-environment node
 */
import { pollDelay, questionSignal, retryDelay } from './polling'
import {
  POLL_BUSY_FOR,
  POLL_BUSY_INTERVAL,
  POLL_GIVE_UP,
} from '@/constants/polling'
import { OPEN_WITHIN, TABLE_SEEN_EVERY } from '@/constants/sending-stone'

describe('utils/polling', () => {
  it.each([
    [0, 3000],
    [1, 6000],
    [2, 12_000],
    [3, 24_000],
    [4, 30_000],
    [10, 30_000],
  ])(
    'waits, every 3 s and at most 30 s, after %i failed attempts in a row, %i ms',
    (failures, delay) => {
      expect(retryDelay(3000, failures, 30_000)).toBe(delay)
    },
  )

  it.each([
    ['while its table is busy', 0, 0, 1000],
    ['until it has been quiet for five minutes', POLL_BUSY_FOR - 1, 0, 1000],
    ['once it has', POLL_BUSY_FOR, 0, 3000],
    ['after a question that failed while busy', 0, 1, 2000],
    ['after one while quiet', POLL_BUSY_FOR, 1, 6000],
    ['after many', 0, 10, 30_000],
  ])('has a page ask again, %s', (_, sinceChange, failures, delay) => {
    expect(pollDelay(sinceChange, failures)).toBe(delay)
  })

  // An open page's mark, which Midi-QOL waits for its player by, is written at most every
  // TABLE_SEEN_EVERY. At worst the page asks just before it's due again: the next question hangs,
  // and the one after that must still renew it before it runs out.
  it('has a page in play renew its mark after one question that hangs, with a second to spare', () => {
    const renewed =
      TABLE_SEEN_EVERY + POLL_BUSY_INTERVAL + POLL_GIVE_UP + pollDelay(0, 1)
    expect(OPEN_WITHIN - renewed).toBeGreaterThanOrEqual(1000)
  })

  describe('questionSignal', () => {
    beforeEach(() => jest.useFakeTimers())
    afterEach(() => jest.useRealTimers())

    it.each([
      [0, 6000],
      [1, 12_000],
      [2, 24_000],
      [9, 30_000],
    ])(
      'after %i failed in a row, gives a question up once it has gone unanswered for %i ms',
      (failures, within) => {
        const { signal } = questionSignal(
          new AbortController().signal,
          failures,
        )
        jest.advanceTimersByTime(within - 1)
        expect(signal.aborted).toBe(false)
        jest.advanceTimersByTime(1)
        expect(signal.aborted).toBe(true)
      },
    )

    it('gives it up as its poll stops, and never once it is over', () => {
      const poll = new AbortController()
      const asked = questionSignal(poll.signal, 0)
      const answered = questionSignal(poll.signal, 0)
      answered.over()
      poll.abort()

      expect(asked.signal.aborted).toBe(true)
      expect(answered.signal.aborted).toBe(false)
      jest.advanceTimersByTime(60_000)
      expect(answered.signal.aborted).toBe(false)
      expect(questionSignal(poll.signal, 0).signal.aborted).toBe(true)
    })
  })
})
