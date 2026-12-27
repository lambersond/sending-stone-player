import {
  cloneElement,
  isValidElement,
  Suspense,
  type ReactElement,
  type ReactNode,
  type SuspenseProps,
} from 'react'
import { act } from '@testing-library/react'

/*
 * The jsdom suites' test kit (v0.43): fetch's answers, fake timers moved on, what a screen reader
 * hears, the requests a test made, a roll server, times and broken images, the normalizer that
 * makes the times a page prints the same from run to run and machine to machine, and a page's
 * content as it streams in (v0.48.0). Tests import it; nothing else does.
 */

/** A fetch answer: its status, `ok` as the status says, and what `json()` reads. */
export const respond = (status: number, body?: unknown) =>
  ({
    status,
    ok: status >= 200 && status < 300,
    json: async () => body,
  }) as Response

/** `respond`'s answer, already a promise, as fetch hands it back. */
export const responding = (status: number, body?: unknown) =>
  Promise.resolve(respond(status, body))

/**
 * What never comes, as on a line gone quiet: an answer, or an answer's body, asked for with
 * `signal`. It fails only once that aborts, as fetch's own does.
 */
export const hanging = (signal?: AbortSignal | null) =>
  new Promise<never>((_, reject) => {
    signal?.addEventListener('abort', () =>
      reject(new DOMException('Aborted', 'AbortError')),
    )
  })

/** Fake timers moved on by `ms`, with what they set off settled inside `act`. */
export const advance = (ms: number) =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(ms)
  })

/**
 * What a screen reader hears inside `where` from here on: what each live region already there says,
 * each time it changes, and nothing as one empties. A region that comes with its words in it isn't
 * counted, as those aren't sure to be heard.
 * @returns What's been heard so far, added to as it comes.
 */
export const hearing = (where: Element) => {
  const heard: string[] = []
  for (const region of where.querySelectorAll('[aria-live], [role="status"]')) {
    new MutationObserver(() => {
      if (region.textContent) heard.push(region.textContent)
    }).observe(region, { childList: true, characterData: true, subtree: true })
  }
  return heard
}

/**
 * Two of the page's frames, in milliseconds, under Jest's fake timers, which draw one every 16:
 * within this of any moment two have been drawn, as a wait for what the page does once it has
 * drawn (End turn's count, ROADMAP item 79).
 */
export const TWO_FRAMES = 32

/** What was posted, and where: each POST's URL and its body, parsed. */
export const posts = () =>
  jest
    .mocked(fetch)
    .mock.calls.filter(([, init]) => init?.method === 'POST')
    .map(([url, init]) => ({ url, body: JSON.parse(String(init?.body)) }))

/** Code-unit order, the same on every machine (no locale). */
const byKey = ([a]: [string, unknown], [b]: [string, unknown]) => {
  if (a === b) return 0
  return a < b ? -1 : 1
}

/** A request's headers as one object, sorted by name, however they were given. */
const headersOf = (
  headers: HeadersInit | undefined,
): Record<string, string> => {
  if (headers === undefined) return {}
  let pairs: [string, string][]
  if (Array.isArray(headers))
    pairs = headers.map(([name, value]) => [name, value])
  else if (typeof (headers as Headers).entries === 'function') {
    pairs = [...(headers as Headers).entries()]
  } else pairs = Object.entries(headers as Record<string, string>)
  return Object.fromEntries(pairs.toSorted(byKey))
}

/** Where a fetch went, however it was given. */
const urlOf = (input: RequestInfo | URL): string => {
  if (typeof input === 'string') return input
  return 'href' in input ? input.href : input.url
}

/**
 * Every request fetch was asked for, in order, whole: its URL, method (GET where none was given),
 * headers as one object sorted by name, the body as the raw string sent (key order and all), the
 * rest of what was asked of fetch (such as `cache`) sorted by name, and `signal: true` where one
 * was given.
 */
export const sent = () =>
  jest.mocked(fetch).mock.calls.map(([input, init = {}]) => {
    const { method = 'GET', headers, body, signal, ...rest } = init
    return {
      url: urlOf(input),
      method,
      headers: headersOf(headers),
      body: body === undefined || body === null ? undefined : String(body),
      ...Object.fromEntries(Object.entries(rest).toSorted(byKey)),
      ...(signal && { signal: true }),
    }
  })

/**
 * A server for a sheet's rolls: each POST is taken (202, `{id: 'req-N'}`, its body kept in the
 * list given back, in order), and each roll asked after answers as `answers` says by its id, or
 * pending. Fetch is replaced for the rest of the test file.
 * @param answers - What each roll asked after answers, by its id.
 */
export const rollServer = (
  answers: Record<string, Record<string, unknown>> = {},
) => {
  const posted: Record<string, unknown>[] = []
  globalThis.fetch = jest.fn(async (url: string, init?: RequestInit) => {
    if (init?.method === 'POST') {
      posted.push(JSON.parse(String(init.body)) as Record<string, unknown>)
      return {
        ok: true,
        status: 202,
        json: async () => ({ id: `req-${posted.length}` }),
      } as Response
    }
    const id = String(url).split('/').at(-1) ?? ''
    return {
      ok: true,
      status: 200,
      json: async () => ({ id, ...(answers[id] ?? { status: 'pending' }) }),
    } as Response
  }) as typeof fetch
  return posted
}

/** A time `minutes` before now, as an ISO string. */
export const minutesAgo = (minutes: number) =>
  new Date(Date.now() - minutes * 60_000).toISOString()

/**
 * Every image broken before the page mounts: it has loaded, with no width, before React hydrates,
 * so its error never reaches `onError`, and it has nothing to decode.
 */
export const brokenImages = () => {
  jest
    .spyOn(HTMLImageElement.prototype, 'complete', 'get')
    .mockReturnValue(true)
  jest
    .spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get')
    .mockReturnValue(0)
  Object.defineProperty(HTMLImageElement.prototype, 'decode', {
    configurable: true,
    writable: true,
    value: () => Promise.reject(new Error('EncodingError')),
  })
}

/** What's shown inside a `<time>`, its `dateTime` aside. */
const TIME_TEXT = /(<time\b[^>]*>)[^<]+(<\/time>)/g
/** A clock time: `7:30 PM` (a space, or the narrow one some locales print, or none), `19:30`. */
const CLOCK = String.raw`\d{1,2}:\d{2}(?:\s?[AP]M)?`
/** A note's full time, as its title gives it: `Sunday, October 4, 2026 at 7:30 PM`. */
const FULL_TIME = new RegExp(
  String.raw`(?:[A-Z][a-z]+, )?[A-Z][a-z]+ \d{1,2}, \d{4}(?:,| at) ${CLOCK}`,
  'g',
)
/** LocalTime's time on another day: `Oct 4, 7:30 PM`. */
const DAY_TIME = new RegExp(String.raw`[A-Z][a-z]{2} \d{1,2}, ${CLOCK}`, 'g')
/** A clock time on its own, never one inside an ISO time (`T19:30:00`). */
const LONE_CLOCK = new RegExp(String.raw`(?<![\dT:])${CLOCK}(?![\d:])`, 'g')
/** A note's day, as its list gives one before yesterday: `4 Oct`, `4 Oct 2025`. */
const NOTE_DAY =
  /\b\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)(?: \d{4})?\b/g

/**
 * Times as words that hang on the machine's locale and clock, each as `⟨time⟩`: in markup, what
 * each `<time>` shows (its `dateTime` kept); and anywhere, in text or an attribute such as a
 * title, the clock times and days LocalTime and a note's time print. "just now", "3 minutes ago"
 * and "yesterday" stay, as words.
 */
export const normalizeTimes = (text: string) =>
  text
    .replaceAll(TIME_TEXT, '$1⟨time⟩$2')
    .replaceAll(FULL_TIME, '⟨time⟩')
    .replaceAll(DAY_TIME, '⟨time⟩')
    .replaceAll(LONE_CLOCK, '⟨time⟩')
    .replaceAll(NOTE_DAY, '⟨time⟩')

/**
 * Fake timers, with the clock at `iso`; what tests then advance.
 * @returns The time, in milliseconds.
 */
export const atFixedTime = (iso: string) => {
  const now = new Date(iso)
  jest.useFakeTimers({ now })
  return now.getTime()
}

/**
 * A value as JSON, one space a level, its keys in the order they're in: the only way a snapshot
 * pins key order, as snapshots sort an object's keys.
 */
export const ordered = (value: unknown) => JSON.stringify(value, undefined, 1)

/**
 * A page with each of its Suspense boundaries given back as `at` draws it: at the page's root, or
 * among the children it hands to what it draws at once. Its other elements stay as they are.
 */
const throughSuspense = async (
  page: ReactNode,
  at: (boundary: SuspenseProps) => ReactNode | Promise<ReactNode>,
): Promise<ReactNode> => {
  if (Array.isArray(page)) {
    return Promise.all(page.map(child => throughSuspense(child, at)))
  }
  if (!isValidElement(page)) return page
  if (page.type === Suspense) return at(page.props as SuspenseProps)
  const { children } = page.props as { children?: ReactNode }
  if (children === undefined) return page
  const found = await throughSuspense(children, at)
  if (!Array.isArray(found)) {
    return found === children ? page : cloneElement(page, undefined, found)
  }
  const written = children as ReactNode[]
  if (found.every((child, index) => child === written[index])) return page
  // Its children as they were written, one by one, so that React keys none of them.
  return cloneElement(page, undefined, ...(found as ReactNode[]))
}

/**
 * A page's content as it streams in (v0.48.0). A page that reads more once its checks have passed
 * gives a Suspense, a skeleton its fallback, around an async component that does those reads: each
 * is given back as what that component draws once they're done, as React would render it. A page
 * that streams nothing is given back as it is.
 */
export const streamed = (page: ReactNode): Promise<ReactNode> =>
  throughSuspense(page, ({ children }) => {
    const content = children as ReactElement<
      object,
      (props: object) => Promise<ReactNode>
    >
    return content.type(content.props)
  })

/**
 * A page as it's first sent (v0.48.0): what it knows once its checks have passed, each Suspense
 * given back as its fallback, the skeleton of what's still being read.
 */
export const firstSent = (page: ReactNode): Promise<ReactNode> =>
  throughSuspense(page, ({ fallback }) => fallback)
