import { renderHook, waitFor } from '@testing-library/react'
import {
  POLL_BUSY_FOR,
  POLL_BUSY_INTERVAL,
  POLL_GIVE_UP,
  POLL_INTERVAL,
  POLL_MOST_DELAY,
} from '@/constants/polling'
import { useCompanionView } from '@/features/companions/hooks/use-companion-view'
import { forgetNotes, useNotes } from '@/features/notes/hooks/use-notes'
import { usePartySheet } from '@/features/party/hooks/use-party-sheet'
import { useTableView } from '@/features/table/hooks/use-table-view'
import {
  mockCompanionView,
  mockNotesView,
  mockTableView,
  movingPartyView,
} from '@/mocks/sending-stone'
import { advance, hanging, respond } from '@/utils/test-utils'

// A table, a companion's pane, a party sheet and a journal give up on a question by one rule
// (`src/utils/polling.ts`, whose own tests hold each of the waits): here, that each of the four
// does.

const mockRouter = { refresh: jest.fn() }
jest.mock('next/navigation', () => ({ useRouter: () => mockRouter }))

const API = '/api/characters/char-1'
const TABLE = mockTableView()
const PANE = mockCompanionView()

/** Each poll: whether its page says that it can't reach the app, and the view it's sent. */
const POLLS = [
  {
    poll: "a character's table",
    useFailing: () => useTableView(API, TABLE).connection === 'reconnecting',
    view: TABLE,
  },
  {
    poll: "a companion's pane",
    useFailing: () =>
      useCompanionView(`${API}/companions/wolfBrakka`, {
        active: true,
        version: PANE.version,
      }).connection === 'reconnecting',
    view: PANE,
  },
  {
    poll: 'a party sheet',
    useFailing: () =>
      usePartySheet(`${API}/party/company`).connection === 'reconnecting',
    view: movingPartyView(),
  },
  {
    poll: 'a journal',
    useFailing: () => useNotes(API, { active: true }).state === 'failed',
    view: mockNotesView(),
  },
]

beforeEach(() => {
  jest.useFakeTimers()
  jest.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible')
  forgetNotes()
})

afterEach(() => {
  jest.useRealTimers()
  jest.restoreAllMocks()
})

describe.each(POLLS)('the poll of $poll', ({ useFailing, view }) => {
  it('gives up on a question whose answer is too long in coming, says that it is reconnecting, and gives the next one longer', async () => {
    globalThis.fetch = jest.fn(async (_url, init) => ({
      ...respond(200),
      json: () =>
        new Promise((resolve, reject) => {
          setTimeout(() => resolve(view), POLL_GIVE_UP * 1.5)
          init?.signal?.addEventListener('abort', () =>
            reject(new DOMException('Aborted', 'AbortError')),
          )
        }),
    })) as typeof fetch
    const { result } = renderHook(useFailing)

    // Asked at once, or a second after a page that came with its view.
    await advance(POLL_GIVE_UP - 1)
    expect(result.current).toBe(false)
    await advance(POLL_BUSY_INTERVAL + 1)
    expect(result.current).toBe(true)
    expect(fetch).toHaveBeenCalledTimes(1)

    await advance(POLL_INTERVAL * 2 + POLL_GIVE_UP * 1.5)
    expect(result.current).toBe(false)
  })

  it('leaves no clock running of a question that was answered', async () => {
    globalThis.fetch = jest.fn(async () => respond(200, view)) as typeof fetch
    renderHook(useFailing)

    await advance(POLL_INTERVAL)
    // The next question's alone.
    expect(jest.getTimerCount()).toBe(1)
  })
})

/** How an answer comes, or fails to, over the line as it is: the page's, or the journal's. */
type Line = (
  answer: Response,
  signal: AbortSignal | null | undefined,
  ofJournal: boolean,
) => Promise<Response>

const quick: Line = async answer => answer
const refused: Line = () => Promise.reject(new TypeError('Failed to fetch'))
const unanswered: Line = (_, signal) => hanging(signal)
/** `what`, once `ms` have passed, unless what's asked for with `signal` is given up on first. */
const slowly = <T>(what: T, ms: number, signal?: AbortSignal | null) =>
  Promise.race([
    hanging(signal),
    new Promise<T>(resolve => {
      setTimeout(resolve, ms, what)
    }),
  ])

/** How many times the journal has been asked for. */
const journalAsks = () =>
  jest
    .mocked(fetch)
    .mock.calls.filter(([url]) => String(url).includes('/notes')).length

// A page's own poll, and the journal open over it, which asks for its own news.
describe.each([POLLS[0], POLLS[2]])(
  'a journal open over $poll (ROADMAP item 211)',
  ({ useFailing, view }) => {
    let line = quick
    let journalVersion = 1

    /**
     * The two, open for five minutes on a quick line: the page with a change in each answer, and
     * the journal with none, so that it's asked for less often than its page.
     */
    const openBoth = async () => {
      line = quick
      journalVersion = 1
      let version = 1
      globalThis.fetch = jest.fn((url, init) => {
        version += 1
        const ofJournal = String(url).includes('/notes')
        const answer = ofJournal
          ? mockNotesView({ version: journalVersion })
          : { ...view, version }
        return line(respond(200, answer), init?.signal, ofJournal)
      }) as typeof fetch
      const { result } = renderHook(() => ({
        pageFails: useFailing(),
        journal: useNotes(API, { active: true }),
      }))
      await advance(POLL_BUSY_FOR + POLL_INTERVAL)
      return result
    }

    it.each([
      [25_000, 'fails', refused, ''],
      [40_000, 'gets no answer', unanswered, ''],
      // Its page asks at once then, as this can't: its own question still hangs.
      [
        23_000,
        'gets no answer until the browser is back on its network',
        unanswered,
        'online',
      ],
    ])(
      'is read as soon as its page is, once for %i ms what they ask %s, then as often as before',
      async (outage, _, out, told) => {
        const both = await openBoth()
        line = out
        await advance(outage)
        expect(both.current).toMatchObject({
          pageFails: true,
          journal: { failing: true },
        })

        line = quick
        if (told) globalThis.dispatchEvent(new Event(told))
        await waitFor(() => expect(both.current.pageFails).toBe(false), {
          timeout: POLL_MOST_DELAY,
        })
        await advance(0)
        expect(both.current.journal.failing).toBe(false)

        const asks = journalAsks()
        await advance(POLL_INTERVAL * 4)
        expect(journalAsks()).toBe(asks + 4)
      },
    )

    it('is asked for once, where it and its page ask at the same time, as the browser finds its network again', async () => {
      const both = await openBoth()
      line = refused
      await advance(POLL_INTERVAL * 2)
      line = (answer, signal, ofJournal) =>
        slowly(answer, ofJournal ? 200 : 100, signal)
      const asks = journalAsks()
      globalThis.dispatchEvent(new Event('online'))
      await advance(200)
      expect(both.current).toMatchObject({
        pageFails: false,
        journal: { failing: false },
      })
      expect(journalAsks()).toBe(asks + 1)
    })

    it('is read where its answer begins at once but takes long to come, though its page fails and is answered over and over', async () => {
      const both = await openBoth()
      let pageAsks = 0
      line = async (answer, signal, ofJournal) => {
        if (ofJournal) {
          const book: unknown = await answer.json()
          return { ...answer, json: () => slowly(book, 15_000, signal) }
        }
        pageAsks += 1
        if (pageAsks % 2) throw new TypeError('Failed to fetch')
        return answer
      }
      journalVersion = 2
      await advance(POLL_MOST_DELAY * 3)
      expect(both.current.journal.view?.version).toBe(2)
    })
  },
)
