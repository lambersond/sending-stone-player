import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from 'react'
import { useRouter } from 'next/navigation'
import { ANSWERED_AGAIN, POLL_BUSY_INTERVAL } from '@/constants/polling'
import { answerOf, bodyOf, madeFrom } from '@/features/notes/utils/answers'
import { pollDelay, questionSignal } from '@/utils/polling'
import { seenQuery } from '@/utils/seen-query'
import type {
  Book,
  DraftChange,
  NoteDraft,
  NotePick,
  NotesState,
} from '@/features/notes/types'
import type {
  NoteChange,
  NoteInput,
  NoteOrder,
  NoteOrderResolve,
  NoteResolve,
  NotesView,
  NoteWriteAnswer,
} from '@/types/notes'

/*
 * The page's store of books, by the seat's API base, for as long as the page is loaded: in memory
 * only, never in the browser's storage, as a note's text never goes there. An API base is one
 * user's, as its routes answer only them, so nothing of one user's is shown another. The Biography
 * tab and the party's Description unmount whenever another tab is chosen, the sheet arriving moves
 * the journal's card to another place, and the party panel unmounts as it closes: the store is what
 * keeps the book in view, an open editor's text, and the journal open, across all of them. It's
 * written only on the client, in effects and event handlers, so a server render, which shares the
 * module with every request, never holds a book.
 */
const books = new Map<string, Book>()
const listeners = new Map<string, Set<() => void>>()

function subscribe(api: string, listener: () => void): () => void {
  const held = listeners.get(api) ?? new Set()
  held.add(listener)
  listeners.set(api, held)
  return () => {
    held.delete(listener)
    if (held.size === 0) listeners.delete(api)
  }
}

/** Keeps what a page holds of a book, or forgets it, and tells each section showing it. */
function put(api: string, book?: Book): void {
  if (
    book &&
    (book.view !== undefined ||
      book.draft !== undefined ||
      book.open !== undefined)
  ) {
    books.set(api, book)
  } else {
    books.delete(api)
  }
  for (const listener of listeners.get(api) ?? []) listener()
  guardLeaving()
}

/** Has the draft been changed from what it started as? */
export function draftChanged(draft: NoteDraft): boolean {
  const { started } = draft
  return (
    draft.title !== started.title ||
    draft.body !== started.body ||
    draft.chapterId !== started.chapterId
  )
}

/** Asks the browser's own "Leave site?" question. */
function askBeforeLeaving(event: BeforeUnloadEvent): void {
  event.preventDefault()
}

let guarding = false

/**
 * While any book's draft differs from what it started as, leaving the page asks first. The store
 * keeps the handler, not the sections, as a draft waits with its section unmounted, on another of
 * the sheet's tabs or with the party panel closed, and still asks.
 */
function guardLeaving(): void {
  const unsaved = [...books.values()].some(
    ({ draft }) => draft !== undefined && draftChanged(draft),
  )
  if (unsaved === guarding) return
  guarding = unsaved
  if (unsaved) globalThis.addEventListener('beforeunload', askBeforeLeaving)
  else globalThis.removeEventListener('beforeunload', askBeforeLeaving)
}

/** What a server render holds of a book: nothing, ever. */
function onServer(): Book | undefined {
  return
}

/**
 * Is something being written in this book? A host reads it to choose the tab it opens on (§9.3).
 */
export function hasDraft(api: string): boolean {
  return books.get(api)?.draft !== undefined
}

/**
 * Is this book's journal open? A host reads it to choose the tab it opens on, so a journal open
 * where the card was is open again where the card is now (round 0.35.0 §8.2-§8.3).
 */
export function journalOpen(api: string): boolean {
  return books.get(api)?.open !== undefined
}

/**
 * Forgets what was read of a book its seat may no longer see: shown to them again, it's read anew
 * before any of it shows. What's being written in it, and that its journal is open, are kept.
 */
export function forgetRead(api: string): void {
  const held = books.get(api)
  if (held?.view) put(api, { ...held, view: undefined })
}

/**
 * What each new note was sent as at every Save, by its id, until it's known to be kept: where no
 * answer came, any of them may be what the app has (ROADMAP item 218).
 */
const sentAs = new Map<string, NoteInput[]>()

/** What leaves open whether a new note was kept: no answer, and that its id is there already. */
const LEFT_OPEN = new Set(['network', 'changed'])

/** Forgets every book the page holds, and what was sent to them, as a reload does. */
export function forgetNotes(): void {
  for (const api of books.keys()) put(api)
  sentAs.clear()
}

/**
 * What the page says it holds of a book, to be told only of what's new: its version, whether its
 * game was live, and of a party's whether it was hidden from every player, which changes what may
 * be done in its journal with no new version of it (ROADMAP item 206).
 */
function seenOf({ version, live, kind, withheld }: NotesView) {
  return {
    version,
    live,
    ...(kind === 'party' && { private: withheld?.reason === 'private' }),
  }
}

/**
 * Reads a book while it's active: at once without a view kept, else after a while, then at the
 * table's own pace (`pollDelay`) while the page is visible, backing off on failures, but at once as
 * the browser finds its network again or its page is answered again (`ANSWERED_AGAIN`); one read at
 * a time, and one asked for meanwhile once it's done. 404 is gone, and nothing of it stays. 401
 * stops it, as no failure, and the page is rendered again, as the table's poll does.
 * @returns whether the seat may no longer see the book, whether its last read failed, `refresh`,
 * which reads it at once while it's polled, and `upToDate`: whether the last read was answered, so
 * that what the page holds of the book is how it stands.
 */
function useBookReads(
  api: string,
  active: boolean,
): {
  gone: boolean
  failing: boolean
  refresh: RefObject<(() => Promise<void>) | undefined>
  upToDate: RefObject<boolean>
} {
  // The book the seat may no longer see, and whether its last read failed.
  const [goneFrom, setGoneFrom] = useState<string>()
  const [failing, setFailing] = useState(false)
  const gone = goneFrom === api
  // Reads the book at once, while it's polled: after a change, so the list shows it.
  const refresh = useRef<() => Promise<void>>(undefined)
  const upToDate = useRef(false)
  const router = useRouter()
  // Signed out, as in another tab, or once the session lapsed: the page is rendered again, which
  // sends them to sign in and back.
  const signedOut = useEffectEvent(() => router.refresh())

  useEffect(() => {
    if (!active || gone) return
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined
    let failures = 0
    // When the book last changed, or it was opened or its page come back to.
    let changedAt = Date.now()
    let stopped = false
    let running: Promise<void> | undefined
    let again = false
    // The last question, until something of its answer comes.
    let unanswered: ReturnType<typeof questionSignal> | undefined

    const poll = async () => {
      upToDate.current = false
      const held = books.get(api)?.view
      const query = held ? `?${seenQuery(seenOf(held))}` : ''
      const question = questionSignal(controller.signal, failures)
      unanswered = question
      try {
        const response = await fetch(`${api}/notes${query}`, {
          cache: 'no-store',
          signal: question.signal,
        })
        unanswered = undefined
        // Read for a section since unmounted, or no longer in view: nothing of it is kept.
        if (controller.signal.aborted) return
        if (response.status === 404) {
          // No longer the seat's to see: nothing of it stays on the page.
          stopped = true
          put(api)
          setGoneFrom(api)
          return
        }
        if (response.status === 401) {
          stopped = true
          setFailing(false)
          signedOut()
          return
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        if (response.status === 200) {
          const view = (await response.json()) as NotesView
          if (controller.signal.aborted) return
          // Only another version is a change, as for the table's view.
          if (view.version !== held?.version) changedAt = Date.now()
          put(api, { ...books.get(api), view })
        }
        failures = 0
        upToDate.current = true
        setFailing(false)
      } catch {
        // The card went, or it was given up for another, asked at once: neither is a failure.
        if (
          controller.signal.aborted ||
          question.signal.reason === ANSWERED_AGAIN
        ) {
          return
        }
        failures += 1
        setFailing(true)
      } finally {
        question.over()
      }
    }

    // One read at a time; one asked for meanwhile runs once it's done, as a change may have
    // been made after the read started.
    const read = async () => {
      if (running) {
        again = true
        return running
      }
      running = (async () => {
        do {
          again = false
          await poll()
        } while (again && !stopped && !controller.signal.aborted)
      })()
      try {
        await running
      } finally {
        running = undefined
      }
    }

    const schedule = () => {
      clearTimeout(timer)
      if (stopped || controller.signal.aborted) return
      timer = setTimeout(tick, pollDelay(Date.now() - changedAt, failures))
    }

    const tick = async () => {
      timer = undefined
      if (document.visibilityState !== 'hidden') await read()
      schedule()
    }

    refresh.current = async () => {
      clearTimeout(timer)
      timer = undefined
      await read()
      schedule()
    }

    // Read at once, unless a read is on its way.
    const readNow = () => {
      if (timer) {
        clearTimeout(timer)
        void tick()
      }
    }

    const onVisibilityChange = () => {
      if (document.visibilityState !== 'visible') return
      changedAt = Date.now()
      readNow()
    }

    // The browser has found its network again: the waits start over.
    const onOnline = () => {
      failures = 0
      readNow()
    }

    // The page's own question is answered again, as this one's may be: it's read at once. If this
    // one's last question was asked before the page's, and nothing of its answer has come yet, it's
    // taken to hang, and given up for another. But on a weak line the page fails and is answered
    // over and over, and a big book takes long to come: so a question whose answer has begun to
    // come is left to, and the waits go on as they were, as each failure gives the next one longer.
    const onAnsweredAgain = (event: Event) => {
      const { detail: pageAsked } = event as CustomEvent<number>
      if (unanswered && unanswered.asked < pageAsked) {
        again = true
        unanswered.giveUp(ANSWERED_AGAIN)
      }
      readNow()
    }

    // Without a view to show, it's read at once; with one kept from before, it's asked after in
    // a while, from the version it has.
    timer = setTimeout(tick, books.get(api)?.view ? POLL_BUSY_INTERVAL : 0)
    document.addEventListener('visibilitychange', onVisibilityChange)
    globalThis.addEventListener('online', onOnline)
    globalThis.addEventListener(ANSWERED_AGAIN, onAnsweredAgain)
    return () => {
      controller.abort()
      clearTimeout(timer)
      refresh.current = undefined
      upToDate.current = false
      document.removeEventListener('visibilitychange', onVisibilityChange)
      globalThis.removeEventListener('online', onOnline)
      globalThis.removeEventListener(ANSWERED_AGAIN, onAnsweredAgain)
    }
  }, [api, active, gone])

  return { gone, failing, refresh, upToDate }
}

/**
 * A book of notes through a seat's API (its base + '/notes'): fetched when first active, then
 * polled as the table is while active and the page is visible, with ?version=&live=, and a party's
 * &private=, for 204 while nothing changed; at once after each change sent. 404 is 'gone'. Backs
 * off on failures as useTableView does. What it last held of the book, and what's being written in
 * it, are kept in the page's store by book, so a card mounted again starts from them; and so is
 * whether its journal is open, with what its reader shows, so a card mounted again, as when the
 * sheet arrives, shows it open again where it was.
 */
export function useNotes(
  api: string,
  { active }: { active: boolean },
): {
  view?: NotesView
  state: NotesState
  /** Whether it can't be read now, though what was last read of it may show (ROADMAP item 211). */
  failing: boolean
  create(input: NoteInput): Promise<NoteWriteAnswer>
  change(id: string, change: NoteChange): Promise<NoteWriteAnswer>
  remove(id: string, stamp: string): Promise<NoteWriteAnswer>
  resolve(id: string, choice: NoteResolve): Promise<NoteWriteAnswer>
  /** Sends a new order of a group's notes (module 0.35.0). */
  reorder(order: NoteOrder): Promise<NoteWriteAnswer>
  /** Sends the seat's choice where the game didn't take a group's order (module 0.35.0). */
  resolveOrder(choice: NoteOrderResolve): Promise<NoteWriteAnswer>
  preview(
    body: string,
  ): Promise<{ html: string; headings: number[] } | undefined>
  /** What's being written in this book, if anything: one thing at a time. */
  draft?: NoteDraft
  setDraft(draft: DraftChange): void
  /** The journal open, and what its reader shows; none while it's closed. */
  open?: { pick?: NotePick }
  /** Opens the journal afresh, its reader on nothing picked yet, or closes it. */
  setOpen(open: boolean): void
  /** What the reader shows, kept while the journal is open, so a card mounted again shows it. */
  setPick(pick: NotePick): void
} {
  const book = useSyncExternalStore(
    useCallback(listener => subscribe(api, listener), [api]),
    () => books.get(api),
    onServer,
  )
  const { gone, failing, refresh, upToDate } = useBookReads(api, active)

  const write = useCallback(
    async (
      path: string,
      method: 'POST' | 'PUT' | 'PATCH' | 'DELETE',
      body?: unknown,
    ): Promise<NoteWriteAnswer> => {
      let answer: NoteWriteAnswer
      try {
        const response = await fetch(`${api}/notes${path}`, {
          method,
          cache: 'no-store',
          ...(body !== undefined && {
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          }),
        })
        answer = await answerOf(response)
      } catch {
        answer = { ok: false, reason: 'network' }
        // It may have been kept all the same. For a new note the book is read again, which tells.
        // For a change or a delete it isn't: one that was kept, and is sent again, is refused, as
        // the note has changed since or is gone (ROADMAP item 221), but for a move alone once the
        // game has made it, which is then taken again to no harm.
        if (method !== 'POST') return answer
      }
      // Kept or refused, the book is read again at once, so the list shows what's there now.
      await refresh.current?.()
      return answer
    },
    [api, refresh],
  )

  const change = useCallback(
    (id: string, made: NoteChange) =>
      write(`/${encodeURIComponent(id)}`, 'PATCH', made),
    [write],
  )
  const create = useCallback(
    async (input: NoteInput): Promise<NoteWriteAnswer> => {
      const { id = '', role, title, body, chapterId } = input
      const before = sentAs.get(id) ?? []
      sentAs.set(id, [input, ...before])
      let answer = await write('', 'POST', input)
      if (!answer.ok && LEFT_OPEN.has(answer.reason)) {
        // It may have been kept all the same, by this Save or one before it. The book, read again
        // since, tells; where that read failed too, one more Save settles it.
        if (!upToDate.current) return { ok: false, reason: 'network' }
        const view = books.get(api)?.view
        const kept = madeFrom(view, input)
        const older = before.map(each => madeFrom(view, each)).find(Boolean)
        if (kept) {
          answer = { ok: true, stamp: kept.stamp }
        } else if (older) {
          // It says what an earlier Save sent: it's changed to this one's, as any other note is.
          const entry = role === 'entry' && { body, chapterId }
          answer = await change(id, { title, ...entry, stamp: older.stamp })
        }
      }
      if (!answer.ok) return answer
      sentAs.delete(id)
      return { ...answer, id: answer.id ?? id }
    },
    [api, write, change, upToDate],
  )
  const remove = useCallback(
    (id: string, stamp: string) =>
      write(
        `/${encodeURIComponent(id)}?${new URLSearchParams({ stamp })}`,
        'DELETE',
      ),
    [write],
  )
  const resolve = useCallback(
    (id: string, choice: NoteResolve) =>
      write(`/${encodeURIComponent(id)}`, 'PATCH', choice),
    [write],
  )
  const reorder = useCallback(
    (order: NoteOrder) => write('/order', 'PUT', order),
    [write],
  )
  const resolveOrder = useCallback(
    (choice: NoteOrderResolve) => write('/order', 'PATCH', choice),
    [write],
  )
  const preview = useCallback(
    async (body: string) => {
      try {
        const response = await fetch(`${api}/notes/preview`, {
          method: 'POST',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ body }),
        })
        if (!response.ok) return
        const shown = await bodyOf(response)
        if (typeof shown.html !== 'string') return
        const headings = Array.isArray(shown.headings)
          ? shown.headings.filter((line): line is number =>
              Number.isInteger(line),
            )
          : []
        return { html: shown.html, headings }
      } catch {
        return
      }
    },
    [api],
  )
  const setDraft = useCallback(
    (next: DraftChange) => {
      const held = books.get(api)
      const draft = typeof next === 'function' ? next(held?.draft) : next
      if (draft === held?.draft) return
      put(api, { ...held, draft })
    },
    [api],
  )
  const setOpen = useCallback(
    (open: boolean) => {
      const held = books.get(api)
      if (!open && held?.open === undefined) return
      put(api, { ...held, open: open ? {} : undefined })
    },
    [api],
  )
  const setPick = useCallback(
    (pick: NotePick) => {
      const held = books.get(api)
      // Only while it's open: a pick never opens it.
      if (!held?.open) return
      put(api, { ...held, open: { pick } })
    },
    [api],
  )

  const view = gone ? undefined : book?.view
  let state: NotesState = 'loading'
  if (gone) state = 'gone'
  else if (view) state = 'ready'
  else if (failing) state = 'failed'
  return {
    view,
    state,
    failing,
    create,
    change,
    remove,
    resolve,
    reorder,
    resolveOrder,
    preview,
    draft: gone ? undefined : book?.draft,
    setDraft,
    open: gone ? undefined : book?.open,
    setOpen,
    setPick,
  }
}
