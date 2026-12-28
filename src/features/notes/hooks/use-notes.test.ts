import { createElement } from 'react'
import { act, renderHook, waitFor } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { forgetNotes, hasDraft, journalOpen, useNotes } from './use-notes'
import {
  ANSWERED_AGAIN,
  POLL_BUSY_FOR,
  POLL_BUSY_INTERVAL,
  POLL_INTERVAL,
} from '@/constants/polling'
import { JournalCard } from '@/features/notes/components/journal-card/journal-card'
import { emptyBook, serveNotes } from '@/mocks/notes-server'
import { mockNotesView } from '@/mocks/sending-stone'
import { hanging } from '@/utils/test-utils'
import type { NoteDraft } from '@/features/notes/types'
import type { NoteInput, NotesView } from '@/types/notes'

const mockRefresh = jest.fn()
jest.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: mockRefresh }),
}))

const API = '/api/characters/char-1'
const OTHER = '/api/characters/char-2/party/company'

const respond = (status: number, body?: unknown) =>
  Promise.resolve({
    status,
    ok: status >= 200 && status < 300,
    json: async () => {
      if (body === undefined) throw new SyntaxError('no body')
      return body
    },
  } as Response)

/**
 * The notes' routes, as the app answers them: the book, with 204 while the version and liveness
 * asked about are its own; and each write as `answer` says.
 */
const serve = (
  fields: Partial<NotesView> = {},
  answer: (url: string, init: RequestInit) => Promise<Response> = () =>
    respond(201, { id: 'newNoteId0000001', stamp: 'w:new.0' }),
) => {
  const server = { view: mockNotesView(fields), status: 200 }
  globalThis.fetch = jest.fn((async (url: string, init: RequestInit = {}) => {
    if (init.method && init.method !== 'GET') return answer(url, init)
    if (server.status !== 200) return respond(server.status)
    const query = new URL(url, 'http://app').searchParams
    if (
      query.get('version') === String(server.view.version) &&
      query.get('live') === (server.view.live ? '1' : '0')
    ) {
      return respond(204)
    }
    return respond(200, server.view)
  }) as typeof fetch)
  return server
}

/** The book's reads, by the URL each asked. */
const reads = () =>
  jest
    .mocked(fetch)
    .mock.calls.filter(([, init]) => !init?.method || init.method === 'GET')
    .map(([url]) => String(url))

const draft = (fields: Partial<NoteDraft> = {}): NoteDraft => ({
  key: 'new',
  role: 'entry',
  title: '',
  body: '',
  chapterId: null,
  started: { title: '', body: '', chapterId: null },
  opener: 'new',
  ...fields,
})

/** Lets what's waiting on the timers and the fetches run, as far as the time given. */
const pass = (ms = 0) =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(ms)
  })

/** A new note, Wolves, as its editor sends it, by the id it has from there. */
const WOLVES: NoteInput = {
  id: 'madeAfterAll0001',
  role: 'entry',
  title: 'Wolves',
  body: 'Three.',
  chapterId: null,
}

/** Sends a new note, answered as the server answers it. */
const create = async (
  result: { current: ReturnType<typeof useNotes> },
  input = WOLVES,
) => {
  let answer: unknown
  await act(async () => {
    answer = await result.current.create(input)
  })
  return answer
}

/** Holds each of the book's reads from now on, until it's let through. */
const holdReads = () => {
  const held: (() => void)[] = []
  const served = jest.mocked(fetch).getMockImplementation()!
  jest.mocked(fetch).mockImplementation((url, init) =>
    init?.method
      ? served(url, init)
      : Promise.race([
          hanging(init?.signal),
          new Promise<Response>(resolve => {
            held.push(() => resolve(served(url, init)))
          }),
        ]),
  )
  return held
}

const leaving = () => {
  const event = new Event('beforeunload', { cancelable: true })
  globalThis.dispatchEvent(event)
  return event.defaultPrevented
}

describe('hooks/use-notes', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    forgetNotes()
  })

  afterEach(() => {
    act(() => forgetNotes())
    jest.useRealTimers()
    Object.defineProperty(document, 'visibilityState', {
      value: 'visible',
      configurable: true,
    })
  })

  it('reads the book at once when first active, and not before', async () => {
    serve()
    const { result, rerender } = renderHook(
      ({ active }) => useNotes(API, { active }),
      { initialProps: { active: false } },
    )
    await pass(POLL_BUSY_INTERVAL * 3)
    expect(fetch).not.toHaveBeenCalled()
    expect(result.current.state).toBe('loading')

    rerender({ active: true })
    await pass()

    expect(reads()).toEqual([`${API}/notes`])
    expect(fetch).toHaveBeenCalledWith(`${API}/notes`, {
      cache: 'no-store',
      signal: expect.any(AbortSignal),
    })
    expect(result.current.state).toBe('ready')
    expect(result.current.view?.entries.map(({ title }) => title)).toEqual([
      'The goblin cave',
      'Waiting',
    ])
  })

  it('polls with the version and liveness it has, keeping its view while nothing changed', async () => {
    const server = serve()
    const { result } = renderHook(() => useNotes(API, { active: true }))
    await pass()
    const first = result.current.view

    await pass(POLL_BUSY_INTERVAL)
    expect(reads().at(-1)).toBe(`${API}/notes?version=3&live=1`)
    expect(result.current.view).toBe(first)

    server.view = mockNotesView({ version: 4, live: false })
    await pass(POLL_BUSY_INTERVAL)
    expect(result.current.view?.version).toBe(4)
    await pass(POLL_BUSY_INTERVAL)
    expect(reads().at(-1)).toBe(`${API}/notes?version=4&live=0`)
  })

  it.each([
    ['shown to its players', {}, '&private=0'],
    [
      'hidden from every player',
      { withheld: { reason: 'private' as const }, canAdd: false },
      '&private=1',
    ],
    [
      'shown, its journal too large to send',
      { withheld: { reason: 'tooLarge' as const } },
      '&private=0',
    ],
  ])(
    'says with a party’s journal that the party was %s as last seen (206)',
    async (_name, fields, said) => {
      serve({ kind: 'party', ...fields })
      renderHook(() => useNotes(OTHER, { active: true }))
      await pass()
      expect(reads()).toEqual([`${OTHER}/notes`])

      await pass(POLL_BUSY_INTERVAL)
      expect(reads().at(-1)).toBe(`${OTHER}/notes?version=3&live=1${said}`)
    },
  )

  it('stops polling once it’s no longer active', async () => {
    serve()
    const { rerender } = renderHook(({ active }) => useNotes(API, { active }), {
      initialProps: { active: true },
    })
    await pass()
    rerender({ active: false })
    jest.mocked(fetch).mockClear()

    await pass(POLL_BUSY_INTERVAL * 5)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('pauses while the page is hidden, and catches up as soon as it’s shown', async () => {
    serve()
    renderHook(() => useNotes(API, { active: true }))
    await pass()
    Object.defineProperty(document, 'visibilityState', {
      value: 'hidden',
      configurable: true,
    })
    jest.mocked(fetch).mockClear()
    await pass(POLL_BUSY_INTERVAL * 5)
    expect(fetch).not.toHaveBeenCalled()

    Object.defineProperty(document, 'visibilityState', {
      value: 'visible',
      configurable: true,
    })
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await pass()
    expect(reads()).toEqual([`${API}/notes?version=3&live=1`])
  })

  it('reads every three seconds once five minutes have passed with no other version, and each second again once one comes', async () => {
    const server = serve()
    renderHook(() => useNotes(API, { active: true }))
    await pass(POLL_BUSY_FOR)
    jest.mocked(fetch).mockClear()

    // Sent the whole book with the version it had, it goes on resting.
    server.view = mockNotesView({ live: false })
    await pass(POLL_INTERVAL * 2)
    expect(fetch).toHaveBeenCalledTimes(2)

    server.view = mockNotesView({ version: 4 })
    await pass(POLL_INTERVAL + POLL_BUSY_INTERVAL * 3)
    expect(fetch).toHaveBeenCalledTimes(6)
  })

  it('reads each second again as the page is shown again, though a read was on its way', async () => {
    serve()
    renderHook(() => useNotes(API, { active: true }))
    await pass(POLL_BUSY_FOR)
    let answer: ((response: Response) => void) | undefined
    jest.mocked(fetch).mockImplementationOnce(
      () =>
        new Promise(resolve => {
          answer = resolve
        }),
    )
    await pass(POLL_INTERVAL)
    jest.mocked(fetch).mockClear()

    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'))
      answer?.(await respond(204))
    })
    expect(fetch).not.toHaveBeenCalled()
    await pass(POLL_BUSY_INTERVAL * 3)
    expect(fetch).toHaveBeenCalledTimes(3)
  })

  it('is gone on a 404, which takes the book’s view and draft from the page', async () => {
    const server = serve()
    const { result, unmount } = renderHook(() =>
      useNotes(API, { active: true }),
    )
    await pass()
    act(() => result.current.setDraft(draft({ title: 'Half written' })))
    expect(hasDraft(API)).toBe(true)

    server.status = 404
    await pass(POLL_BUSY_INTERVAL)

    expect(result.current.state).toBe('gone')
    expect(result.current.view).toBeUndefined()
    expect(result.current.draft).toBeUndefined()
    expect(hasDraft(API)).toBe(false)
    // And it asks no more.
    jest.mocked(fetch).mockClear()
    await pass(POLL_BUSY_INTERVAL * 5)
    expect(fetch).not.toHaveBeenCalled()
    unmount()

    // Mounted again, it has nothing of the book to show.
    server.status = 200
    const again = renderHook(() => useNotes(API, { active: false }))
    expect(again.result.current.state).toBe('loading')
    expect(again.result.current.view).toBeUndefined()
  })

  it('refreshes the page once signed out, as the table does, and asks no more', async () => {
    serve().status = 401
    const { result } = renderHook(() => useNotes(API, { active: true }))
    await pass()
    expect(mockRefresh).toHaveBeenCalledTimes(1)
    expect(result.current.state).toBe('loading')

    await pass(POLL_BUSY_INTERVAL * 5)
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('says nothing failed once signed out after a failed read, while the page goes to sign in', async () => {
    const server = serve()
    server.status = 500
    const { result } = renderHook(() => useNotes(API, { active: true }))
    await pass()
    expect(result.current.state).toBe('failed')

    server.status = 401
    await pass(POLL_BUSY_INTERVAL * 2)
    expect(mockRefresh).toHaveBeenCalledTimes(1)
    expect(result.current.state).toBe('loading')
    await pass(POLL_BUSY_INTERVAL * 5)
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('backs off while the book can’t be read, as the table does', async () => {
    serve()
    jest.mocked(fetch).mockImplementation(() => respond(500))
    const { result } = renderHook(() => useNotes(API, { active: true }))
    await pass()
    expect(result.current.state).toBe('failed')
    expect(fetch).toHaveBeenCalledTimes(1)

    await pass(POLL_BUSY_INTERVAL * 2 - 1)
    expect(fetch).toHaveBeenCalledTimes(1)
    await pass(1)
    expect(fetch).toHaveBeenCalledTimes(2)
    await pass(POLL_BUSY_INTERVAL * 4)
    expect(fetch).toHaveBeenCalledTimes(3)

    // Read again, it's ready.
    serve()
    await pass(POLL_BUSY_INTERVAL * 8)
    expect(result.current.state).toBe('ready')
  })

  it.each([
    [
      'the browser finds its network again, its waits starting over',
      'online',
      2,
    ],
    [
      'its page is answered again, its waits going on (ROADMAP item 211)',
      ANSWERED_AGAIN,
      16,
    ],
  ])('reads at once as %s', async (_, told, next) => {
    serve()
    jest.mocked(fetch).mockImplementation(() => respond(500))
    const { unmount } = renderHook(() => useNotes(API, { active: true }))
    // Read, in vain, at 0, 2 and 6 seconds: next at 14.
    await pass(POLL_BUSY_INTERVAL * 6)
    expect(fetch).toHaveBeenCalledTimes(3)

    act(() => {
      globalThis.dispatchEvent(new CustomEvent(told, { detail: Date.now() }))
    })
    await pass()
    expect(fetch).toHaveBeenCalledTimes(4)
    await pass(POLL_BUSY_INTERVAL * next - 1)
    expect(fetch).toHaveBeenCalledTimes(4)
    await pass(1)
    expect(fetch).toHaveBeenCalledTimes(5)

    unmount()
    globalThis.dispatchEvent(new CustomEvent(told, { detail: Date.now() }))
    expect(fetch).toHaveBeenCalledTimes(5)
  })

  it.each([
    [
      'a fetch that fails',
      () => {
        globalThis.fetch = jest.fn(() => Promise.reject(new TypeError('down')))
      },
    ],
    [
      'no fetch at all',
      () => {
        // @ts-expect-error -- a browser with no fetch
        globalThis.fetch = undefined
      },
    ],
    [
      'a fetch that answers nothing',
      () => {
        globalThis.fetch = jest.fn() as unknown as typeof fetch
      },
    ],
  ])('never throws with %s', async (_, broken) => {
    broken()
    const { result } = renderHook(() => useNotes(API, { active: true }))
    await pass()
    expect(result.current.state).toBe('failed')
    await act(async () => {
      await expect(
        result.current.create({ role: 'chapter', title: 'Session 1' }),
      ).resolves.toEqual({ ok: false, reason: 'network' })
      await expect(result.current.preview('### Loot')).resolves.toBeUndefined()
    })
  })

  it('sends a new note, then reads the book again at once, before it answers', async () => {
    const server = serve()
    const { result } = renderHook(() => useNotes(API, { active: true }))
    await pass()
    server.view = mockNotesView({ version: 4 })

    let answer: unknown
    await act(async () => {
      answer = await result.current.create({
        role: 'entry',
        title: 'Wolves',
        body: 'Three.',
        chapterId: null,
      })
    })

    expect(answer).toEqual({
      ok: true,
      id: 'newNoteId0000001',
      stamp: 'w:new.0',
    })
    expect(fetch).toHaveBeenCalledWith(`${API}/notes`, {
      method: 'POST',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        role: 'entry',
        title: 'Wolves',
        body: 'Three.',
        chapterId: null,
      }),
    })
    expect(reads().at(-1)).toBe(`${API}/notes?version=3&live=1`)
    expect(result.current.view?.version).toBe(4)
  })

  describe('a create whose answer is lost on its way back', () => {
    const wolves = {
      ...mockNotesView().entries[0],
      id: 'madeAfterAll0001',
      chapterId: null,
      title: 'Wolves',
      body: 'Three.',
      html: '<p>Three.</p>',
      stamp: 'w:made.0',
    }
    it('answers it made, with its id, where the book read again holds it, so it isn’t sent twice', async () => {
      const server = serve({}, async () => {
        // Kept, then the answer lost, as on a phone that drops the network.
        const held = server.view
        server.view = mockNotesView({
          version: held.version + 1,
          entries: [...held.entries, wolves],
        })
        throw new TypeError('Failed to fetch')
      })
      const { result } = renderHook(() => useNotes(API, { active: true }))
      await pass()
      expect(await create(result)).toEqual({
        ok: true,
        id: 'madeAfterAll0001',
        stamp: 'w:made.0',
      })
      expect(reads()).toHaveLength(2)
    })

    it.each([
      ['wasn’t kept', (view: NotesView) => view],
      [
        'is there only as another, with the same words',
        (view: NotesView) => ({
          ...view,
          version: view.version + 1,
          entries: [...view.entries, { ...wolves, id: 'anotherNoteId001' }],
        }),
      ],
      [
        'holds something else',
        (view: NotesView) => ({
          ...view,
          version: view.version + 1,
          entries: [...view.entries, { ...wolves, body: 'Four.' }],
        }),
      ],
    ])(
      'answers that it couldn’t be reached where the note %s',
      async (_, after) => {
        const server = serve({}, async () => {
          server.view = after(server.view)
          throw new TypeError('Failed to fetch')
        })
        const { result } = renderHook(() => useNotes(API, { active: true }))
        await pass()
        expect(await create(result)).toEqual({
          ok: false,
          reason: 'network',
        })
      },
    )

    it('answers that it couldn’t be reached where a chapter is there only as another, with the same title', async () => {
      const server = serve({}, async () => {
        const held = server.view
        server.view = mockNotesView({
          version: held.version + 1,
          chapters: [
            ...held.chapters,
            {
              ...held.chapters[0],
              id: 'anotherChapter01',
              title: 'Session 9',
            },
          ],
        })
        throw new TypeError('Failed to fetch')
      })
      const { result } = renderHook(() => useNotes(API, { active: true }))
      await pass()
      expect(
        await create(result, {
          id: 'madeAfterAll0001',
          role: 'chapter',
          title: 'Session 9',
        }),
      ).toEqual({ ok: false, reason: 'network' })
    })

    it('doesn’t read the book again for a change or a delete answered by nothing', async () => {
      serve({}, () => Promise.reject(new TypeError('Failed to fetch')))
      const { result } = renderHook(() => useNotes(API, { active: true }))
      await pass()
      await act(async () => {
        await expect(
          result.current.remove('goblinCaveNote01', 'n:1'),
        ).resolves.toEqual({ ok: false, reason: 'network' })
      })
      expect(reads()).toHaveLength(1)
    })
  })

  describe('a new note saved again, no answer having come to its first Save (ROADMAP item 218)', () => {
    const { id } = WOLVES
    const chapter = (title: string): NoteInput => ({
      id,
      role: 'chapter',
      title,
    })

    /**
     * The section, over an app that keeps what it's sent, once each of these was saved in turn and
     * nothing came back, as on a phone whose signal goes once it's sent. `line.lost` has the
     * methods whose answers are lost from then on.
     */
    const savedUnheard = async (...inputs: NoteInput[]) => {
      const { books, sent } = serveNotes({ [API]: emptyBook() })
      const served = jest.mocked(fetch).getMockImplementation()!
      const line = { lost: [] as string[] }
      jest.mocked(fetch).mockImplementation(async (url, init) => {
        const answer = await served(url, init)
        if (line.lost.includes(init?.method ?? 'GET')) {
          throw new TypeError('Failed to fetch')
        }
        return answer
      })
      const { result } = renderHook(() => useNotes(API, { active: true }))
      await pass()
      line.lost = ['POST', 'GET']
      for (const input of inputs) {
        expect(await create(result, input)).toEqual({
          ok: false,
          reason: 'network',
        })
      }
      line.lost = []
      return { book: books[API], sent, line, result }
    }

    it.each<[string, NoteInput[], NoteInput, object]>([
      [
        'a line more',
        [WOLVES],
        { ...WOLVES, body: 'Three. Four.' },
        { title: 'Wolves', body: 'Three. Four.', chapterId: null },
      ],
      [
        'a line more, unheard too, then another',
        [WOLVES, { ...WOLVES, body: 'Three. Four.' }],
        { ...WOLVES, body: 'Three. Four. Five.' },
        { title: 'Wolves', body: 'Three. Four. Five.', chapterId: null },
      ],
      [
        'the rest of its title',
        [{ ...WOLVES, title: 'Wol' }],
        WOLVES,
        { title: 'Wolves', body: 'Three.', chapterId: null },
      ],
      [
        'another chapter chosen',
        [WOLVES],
        { ...WOLVES, chapterId: 'sessionChapter01' },
        { title: 'Wolves', body: 'Three.', chapterId: 'sessionChapter01' },
      ],
      [
        'the rest of a chapter’s title',
        [chapter('Session')],
        chapter('Session 1'),
        { title: 'Session 1' },
      ],
    ])(
      'is kept once, as it was typed last: %s',
      async (_, unheard, last, change) => {
        const { book, sent, result } = await savedUnheard(...unheard)

        expect(await create(result, last)).toEqual({
          ok: true,
          id,
          stamp: `w:${id}.1`,
        })
        // Changed as any other note is, from the stamp it has.
        expect(sent.at(-1)).toEqual({
          url: `${API}/notes/${id}`,
          method: 'PATCH',
          body: { ...change, stamp: `w:${id}.0` },
        })
        expect([...book.chapters, ...book.entries]).toEqual([
          expect.objectContaining({ id, ...change }),
        ])
      },
    )

    it('is taken as saved where it says so already, though Foundry trimmed the space it ended in', async () => {
      const typed = { ...WOLVES, body: 'Three. ' }
      const { book, sent, result } = await savedUnheard(typed)
      book.entries[0].body = 'Three.'
      book.version += 1

      expect(await create(result, typed)).toEqual({
        ok: true,
        id,
        stamp: `w:${id}.0`,
      })
      expect(sent.map(({ method }) => method)).toEqual(['POST', 'POST'])
      expect(book.entries).toHaveLength(1)
    })

    it('is refused, as a change would be, where another device changed it since, and nothing there is lost', async () => {
      const { book, sent, result } = await savedUnheard(WOLVES)
      book.entries[0].body = 'Three. Two more, on the hill.'
      book.version += 1

      expect(await create(result, { ...WOLVES, body: 'Three. Four.' })).toEqual(
        { ok: false, reason: 'changed' },
      )
      expect(sent.map(({ method }) => method)).toEqual(['POST', 'POST'])
      expect(book.entries.map(({ body }) => body)).toEqual([
        'Three. Two more, on the hill.',
      ])
    })

    it('couldn’t be reached, rather than was changed by another, where it’s there already but the journal can’t be read; one more Save settles it', async () => {
      const { book, line, result } = await savedUnheard(WOLVES)
      const typed = { ...WOLVES, body: 'Three. Four.' }
      line.lost = ['GET']
      expect(await create(result, typed)).toEqual({
        ok: false,
        reason: 'network',
      })

      line.lost = []
      expect(await create(result, typed)).toEqual({
        ok: true,
        id,
        stamp: `w:${id}.1`,
      })
      expect(book.entries.map(({ body }) => body)).toEqual(['Three. Four.'])
    })

    it('is kept as typed last where the change of it went unheard too', async () => {
      const { book, line, result } = await savedUnheard(WOLVES)
      line.lost = ['PATCH']
      expect(await create(result, { ...WOLVES, body: 'Three. Four.' })).toEqual(
        { ok: false, reason: 'network' },
      )

      line.lost = []
      expect(
        await create(result, { ...WOLVES, body: 'Three. Four. Five.' }),
      ).toEqual({ ok: true, id, stamp: `w:${id}.1` })
      expect(book.entries.map(({ body }) => body)).toEqual([
        'Three. Four. Five.',
      ])
    })

    it('is never changed from the stamp of an older read, where the journal can’t be read now', async () => {
      const { book, sent, line, result } = await savedUnheard(WOLVES)
      await pass(POLL_INTERVAL)
      expect(result.current.view?.entries).toHaveLength(1)
      // The game has made it since, and its stamp is another.
      book.entries[0].stamp = 'n:0000000000000d'
      book.version += 1
      line.lost = ['GET']

      expect(await create(result, { ...WOLVES, body: 'Three. Four.' })).toEqual(
        { ok: false, reason: 'network' },
      )
      expect(sent.map(({ method }) => method)).toEqual(['POST', 'POST'])
    })
  })

  it('changes, deletes and settles notes, and previews one, each at its own address', async () => {
    serve({}, async () => respond(200, { stamp: 'w:abc.1' }))
    const { result } = renderHook(() => useNotes(API, { active: true }))
    await pass()
    await act(async () => {
      await expect(
        result.current.change('goblinCaveNote01', {
          title: 'Goblin cave',
          body: '',
          chapterId: null,
          stamp: 'n:1',
        }),
      ).resolves.toEqual({ ok: true, stamp: 'w:abc.1' })
      await result.current.remove('goblinCaveNote01', 'w:abc.1')
      await result.current.resolve('goblinCaveNote01', {
        resolve: 'mine',
        stamp: 'w:abc.2',
      })
    })
    const writes = jest
      .mocked(fetch)
      .mock.calls.filter(([, init]) => init?.method)
      .map(([url, init]) => [url, init?.method, init?.body])
    expect(writes).toEqual([
      [
        `${API}/notes/goblinCaveNote01`,
        'PATCH',
        JSON.stringify({
          title: 'Goblin cave',
          body: '',
          chapterId: null,
          stamp: 'n:1',
        }),
      ],
      [`${API}/notes/goblinCaveNote01?stamp=w%3Aabc.1`, 'DELETE', undefined],
      [
        `${API}/notes/goblinCaveNote01`,
        'PATCH',
        JSON.stringify({ resolve: 'mine', stamp: 'w:abc.2' }),
      ],
    ])

    jest
      .mocked(fetch)
      .mockImplementationOnce(() =>
        respond(200, { html: '<h5>Loot</h5>', headings: [2, 'x'] }),
      )
    await act(async () => {
      await expect(result.current.preview('### Loot\n#x')).resolves.toEqual({
        html: '<h5>Loot</h5>',
        headings: [2],
      })
    })
    expect(fetch).toHaveBeenLastCalledWith(`${API}/notes/preview`, {
      method: 'POST',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body: '### Loot\n#x' }),
    })
    jest.mocked(fetch).mockImplementationOnce(() => respond(404))
    await act(async () => {
      await expect(result.current.preview('a')).resolves.toBeUndefined()
    })
  })

  it('sends a new order of a group’s notes, and a choice on a refused one, at the order’s address, then reads the book again', async () => {
    serve({}, async () => respond(200, { stamp: 'g:0123456789abcdef' }))
    const { result } = renderHook(() => useNotes(API, { active: true }))
    await pass()
    await act(async () => {
      await expect(
        result.current.reorder({
          chapterId: 'sessionChapter01',
          ids: ['wolvesNote000001', 'goblinCaveNote01'],
          stamp: 'g:fedcba9876543210',
        }),
      ).resolves.toEqual({ ok: true, stamp: 'g:0123456789abcdef' })
    })
    expect(reads()).toHaveLength(2)
    await act(async () => {
      await result.current.resolveOrder({
        chapterId: null,
        resolve: 'theirs',
        stamp: 'g:0123456789abcdef',
      })
    })
    expect(reads()).toHaveLength(3)
    const writes = jest
      .mocked(fetch)
      .mock.calls.filter(([, init]) => init?.method)
      .map(([url, init]) => [url, init?.method, init?.body])
    expect(writes).toEqual([
      [
        `${API}/notes/order`,
        'PUT',
        JSON.stringify({
          chapterId: 'sessionChapter01',
          ids: ['wolvesNote000001', 'goblinCaveNote01'],
          stamp: 'g:fedcba9876543210',
        }),
      ],
      [
        `${API}/notes/order`,
        'PATCH',
        JSON.stringify({
          chapterId: null,
          resolve: 'theirs',
          stamp: 'g:0123456789abcdef',
        }),
      ],
    ])
  })

  it('answers an order refused, with why', async () => {
    serve({}, () => respond(409, { reason: 'changed' }))
    const { result } = renderHook(() => useNotes(API, { active: true }))
    await pass()
    await act(async () => {
      await expect(
        result.current.reorder({ chapterId: null, ids: ['a'], stamp: 'g:1' }),
      ).resolves.toEqual({ ok: false, reason: 'changed' })
    })
  })

  it.each([
    [
      422,
      { reason: 'headings', lines: [2, 4] },
      { ok: false, reason: 'headings', lines: [2, 4] },
    ],
    [
      400,
      { reason: 'invalid', field: 'title' },
      { ok: false, reason: 'invalid', field: 'title' },
    ],
    [409, { reason: 'saving' }, { ok: false, reason: 'saving' }],
    [429, { reason: 'busy' }, { ok: false, reason: 'busy' }],
    [409, { reason: 'something new' }, { ok: false, reason: 'invalid' }],
    [415, undefined, { ok: false, reason: 'invalid' }],
    // The note deleted meanwhile, or the book no longer the seat's, which the read after says.
    [404, undefined, { ok: false, reason: 'changed' }],
    [401, undefined, { ok: false, reason: 'network' }],
    [500, undefined, { ok: false, reason: 'network' }],
  ])('answers a refusal, %s, with why', async (status, body, answer) => {
    serve({}, () => respond(status, body))
    const { result } = renderHook(() => useNotes(API, { active: true }))
    await pass()
    await act(async () => {
      await expect(
        result.current.create({ role: 'chapter', title: 'Session 2' }),
      ).resolves.toEqual(answer)
    })
    // The book is read again, whatever the answer.
    expect(reads()).toHaveLength(2)
  })

  describe('the page’s store', () => {
    it('shows the last view at once when mounted again, and polls from its version', async () => {
      serve()
      const first = renderHook(() => useNotes(API, { active: true }))
      await pass()
      first.unmount()
      jest.mocked(fetch).mockClear()

      const { result } = renderHook(() => useNotes(API, { active: true }))
      expect(result.current.state).toBe('ready')
      expect(result.current.view?.version).toBe(3)
      await pass(POLL_BUSY_INTERVAL - 1)
      expect(fetch).not.toHaveBeenCalled()
      await pass(1)
      expect(reads()).toEqual([`${API}/notes?version=3&live=1`])
    })

    it('keeps a draft across an unmount, one for each book, until it’s cleared', async () => {
      serve()
      const { result, unmount } = renderHook(() =>
        useNotes(API, { active: true }),
      )
      const other = renderHook(() => useNotes(OTHER, { active: false }))
      await pass()
      act(() => result.current.setDraft(draft({ title: 'Wolves' })))
      act(() =>
        result.current.setDraft(held => held && { ...held, body: 'Three.' }),
      )
      expect(other.result.current.draft).toBeUndefined()
      expect(hasDraft(API)).toBe(true)
      expect(hasDraft(OTHER)).toBe(false)
      unmount()

      const again = renderHook(() => useNotes(API, { active: true }))
      expect(again.result.current.draft).toMatchObject({
        title: 'Wolves',
        body: 'Three.',
      })
      act(() => again.result.current.setDraft(undefined))
      expect(again.result.current.draft).toBeUndefined()
      expect(hasDraft(API)).toBe(false)
      // An update of a draft gone is nothing.
      act(() =>
        again.result.current.setDraft(held => held && { ...held, body: 'x' }),
      )
      expect(hasDraft(API)).toBe(false)
    })

    it('keeps the journal open, and what its reader shows, across an unmount', async () => {
      serve()
      const { result, unmount } = renderHook(() =>
        useNotes(API, { active: true }),
      )
      await pass()
      expect(result.current.open).toBeUndefined()
      expect(journalOpen(API)).toBe(false)
      // A pick never opens it.
      act(() => result.current.setPick({ note: 'goblinCaveNote01' }))
      expect(result.current.open).toBeUndefined()

      act(() => result.current.setOpen(true))
      expect(result.current.open).toEqual({})
      expect(journalOpen(API)).toBe(true)
      expect(journalOpen(OTHER)).toBe(false)
      act(() => result.current.setPick({ note: 'goblinCaveNote01' }))
      act(() => result.current.setPick({ group: null }))
      unmount()

      const again = renderHook(() => useNotes(API, { active: false }))
      expect(again.result.current.open).toEqual({ pick: { group: null } })
      // Opened afresh, from the card's button, it holds no pick.
      act(() => again.result.current.setOpen(true))
      expect(again.result.current.open).toEqual({})
      act(() => again.result.current.setOpen(false))
      expect(again.result.current.open).toBeUndefined()
      expect(journalOpen(API)).toBe(false)
      // Closing what's closed is nothing.
      act(() => again.result.current.setOpen(false))
      expect(journalOpen(API)).toBe(false)
    })

    it('keeps a book that’s only open, with no view or draft yet', () => {
      serve()
      const { result } = renderHook(() => useNotes(API, { active: false }))
      act(() => result.current.setOpen(true))
      expect(journalOpen(API)).toBe(true)
      act(() => result.current.setOpen(false))
      expect(journalOpen(API)).toBe(false)
    })

    it('forgets the journal open, and its pick, on a 404', async () => {
      const server = serve()
      const { result } = renderHook(() => useNotes(API, { active: true }))
      await pass()
      act(() => result.current.setOpen(true))
      act(() => result.current.setPick({ note: 'goblinCaveNote01' }))
      server.status = 404
      await pass(POLL_BUSY_INTERVAL)
      expect(result.current.state).toBe('gone')
      expect(result.current.open).toBeUndefined()
      expect(journalOpen(API)).toBe(false)
    })

    it('writes nothing to the browser’s storage', async () => {
      const setItem = jest.spyOn(Storage.prototype, 'setItem')
      try {
        serve()
        const { result } = renderHook(() => useNotes(API, { active: true }))
        await pass()
        act(() => result.current.setDraft(draft({ title: 'Secret plans' })))
        await act(async () => {
          await result.current.create({ role: 'chapter', title: 'Session 2' })
        })
        expect(setItem).not.toHaveBeenCalled()
      } finally {
        setItem.mockRestore()
      }
    })

    it('asks before the page is left while a draft differs from what it started as, with no section mounted too', async () => {
      serve()
      const { result, unmount } = renderHook(() =>
        useNotes(API, { active: true }),
      )
      await pass()
      expect(leaving()).toBe(false)

      // Opened, but nothing written yet.
      act(() => result.current.setDraft(draft()))
      expect(leaving()).toBe(false)
      act(() => result.current.setDraft(draft({ title: 'Wolves' })))
      expect(leaving()).toBe(true)

      // The section unmounted, as on another of the sheet's tabs: the draft still asks.
      unmount()
      expect(leaving()).toBe(true)

      // Saved or discarded, it no longer does.
      const again = renderHook(() => useNotes(API, { active: false }))
      act(() => again.result.current.setDraft(undefined))
      expect(leaving()).toBe(false)
    })

    it('stops asking once the book is gone', async () => {
      const server = serve()
      const { result } = renderHook(() => useNotes(API, { active: true }))
      await pass()
      act(() => result.current.setDraft(draft({ title: 'Wolves' })))
      expect(leaving()).toBe(true)
      server.status = 404
      await pass(POLL_BUSY_INTERVAL)
      expect(leaving()).toBe(false)
    })

    it('holds nothing on a server render, which fetches nothing', () => {
      jest.useRealTimers()
      serve()
      const html = renderToString(
        createElement(JournalCard, {
          api: API,
          role: 'player',
          kind: 'personal',
          name: 'Thorin',
          active: true,
          look: 'sheet',
        }),
      )
      expect(html).toContain('Loading notes…')
      expect(hasDraft(API)).toBe(false)
      expect(journalOpen(API)).toBe(false)
      expect(fetch).not.toHaveBeenCalled()
      // Nothing kept of a book: mounted in the browser after, it starts from nothing.
      const { result } = renderHook(() => useNotes(API, { active: false }))
      expect(result.current.view).toBeUndefined()
    })
  })

  it('reads the book again once a change is answered, even while a read is on its way', async () => {
    let release: (() => void) | undefined
    const server = serve()
    const { result } = renderHook(() => useNotes(API, { active: true }))
    await pass()
    // The next read hangs until released.
    const held = jest.mocked(fetch).getMockImplementation()!
    jest.mocked(fetch).mockImplementation((async (
      url: string,
      init?: RequestInit,
    ) => {
      if (!init?.method && !release) {
        await new Promise<void>(resolve => {
          release = resolve
        })
      }
      return held(url, init)
    }) as typeof fetch)
    await pass(POLL_BUSY_INTERVAL)
    server.view = mockNotesView({ version: 5 })
    let done = false
    act(() => {
      void result.current
        .create({ role: 'chapter', title: 'Session 2' })
        .then(() => {
          done = true
        })
    })
    await pass()
    expect(done).toBe(false)
    release?.()
    await waitFor(() => expect(done).toBe(true))
    expect(result.current.view?.version).toBe(5)
  })

  it('gives up on a read that hangs as its page is answered again, for another, which a change sent waits for; and never says that it failed (ROADMAP item 211)', async () => {
    const server = serve()
    const { result } = renderHook(() => useNotes(API, { active: true }))
    await pass()
    const held = holdReads()
    let answer: unknown
    act(() => {
      void result.current.remove('goblinCaveNote01', 'n:1').then(sent => {
        answer = sent
      })
    })
    await pass(1)
    expect(held).toHaveLength(1)

    globalThis.dispatchEvent(
      new CustomEvent(ANSWERED_AGAIN, { detail: Date.now() }),
    )
    await pass()
    expect(held).toHaveLength(2)
    expect(result.current.failing).toBe(false)
    expect(answer).toBeUndefined()

    server.view = mockNotesView({ version: 4 })
    held[1]()
    await pass()
    expect(answer).toMatchObject({ ok: true })
    expect(result.current.view?.version).toBe(4)
  })
})
