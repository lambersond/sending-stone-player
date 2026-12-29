import type {
  NoteInput,
  NoteRefusal,
  NotesView,
  NoteWriteAnswer,
} from '@/types/notes'

/** The app's own refusals, as a write's answer names them. */
const REFUSALS = new Set<string>([
  'invalid',
  'not-yours',
  'changed',
  'saving',
  'conflict',
  'chapter',
  'foundry-only',
  'private',
  'unknown',
  'headings',
  'gone',
  'full',
  'busy',
] satisfies NoteRefusal[])

/** A response's JSON, or nothing where it has none. */
export async function bodyOf(
  response: Response,
): Promise<Record<string, unknown>> {
  try {
    const body: unknown = await response.json()
    return body && typeof body === 'object'
      ? (body as Record<string, unknown>)
      : {}
  } catch {
    return {}
  }
}

/** What a write answered, from its response. */
export async function answerOf(response: Response): Promise<NoteWriteAnswer> {
  const body = await bodyOf(response)
  if (response.ok) {
    return {
      ok: true,
      ...(typeof body.id === 'string' && { id: body.id }),
      ...(typeof body.stamp === 'string' && { stamp: body.stamp }),
    }
  }
  // Not there: the note was deleted meanwhile, or the book is no longer the seat's, which the
  // read that follows says.
  if (response.status === 404) return { ok: false, reason: 'changed' }
  // Signed out, or the server failing: nothing was wrong with the note, which is still there.
  if (response.status === 401 || response.status >= 500) {
    return { ok: false, reason: 'network' }
  }
  const reason =
    typeof body.reason === 'string' && REFUSALS.has(body.reason)
      ? (body.reason as NoteRefusal)
      : 'invalid'
  const lines = Array.isArray(body.lines)
    ? body.lines.filter((line): line is number => Number.isInteger(line))
    : undefined
  return {
    ok: false,
    reason,
    ...(typeof body.field === 'string' && { field: body.field }),
    ...(lines && { lines }),
  }
}

/**
 * The note or chapter a create made, where its answer was lost: the one in the book by the id it
 * was sent with, where it says just what was sent. Foundry trims the text it keeps, so both are
 * compared trimmed.
 */
export function madeFrom(
  view: NotesView | undefined,
  input: NoteInput,
): { id: string; stamp: string } | undefined {
  const title = input.title.trim()
  if (input.role === 'chapter') {
    return view?.chapters.find(
      chapter => chapter.id === input.id && chapter.title === title,
    )
  }
  return view?.entries.find(
    entry =>
      entry.id === input.id &&
      entry.title === title &&
      entry.body?.trim() === (input.body ?? '').trim() &&
      (entry.chapterId ?? undefined) === (input.chapterId ?? undefined),
  )
}
