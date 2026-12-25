import { renderHook } from '@testing-library/react'
import {
  POLL_BUSY_INTERVAL,
  POLL_GIVE_UP,
  POLL_INTERVAL,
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
import { advance, respond } from '@/utils/test-utils'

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

describe.each(POLLS)('the poll of $poll', ({ useFailing, view }) => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible')
    forgetNotes()
  })

  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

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
