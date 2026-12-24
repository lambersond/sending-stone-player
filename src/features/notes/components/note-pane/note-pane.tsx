'use client'

import { useId } from 'react'
import clsx from 'clsx'
import {
  ChevronLeft,
  ChevronRight,
  Lock,
  Pencil,
  PenLine,
  Trash2,
  User,
} from 'lucide-react'
import { MoveMenu } from '../move-menu/move-menu'
import { NoteProblem } from '../note-problem/note-problem'
import { Pane } from '../pane/pane'
import { LastChanged } from '@/features/notes/components/note-lines/last-changed'
import { NoteText } from '@/features/notes/components/note-lines/note-text'
import { Written } from '@/features/notes/components/note-lines/written'
import { NoteChip } from '@/features/notes/components/note-problem/note-chip'
import { hasProblem } from '@/features/notes/components/note-problem/utils'
import {
  FOUNDRY_ONLY,
  LOOSE_TITLE,
  JOURNAL_ICON_BUTTON,
} from '@/features/notes/constants'
import { mayDelete, mayEdit, mayMove } from '@/features/notes/utils/permissions'
import type { NotePaneProps } from './types'
import type { ReadingStep } from '@/features/notes/types'

const ICON_BUTTON = `${JOURNAL_ICON_BUTTON} disabled:pointer-events-none disabled:opacity-40`
const NAV_CARD =
  'flex min-w-0 flex-col gap-0.5 rounded-xl border border-border px-3 py-2 transition-colors hover:border-primary/50 hover:bg-primary/5'

/**
 * One note, read (round 0.35.0 §8.8): its chapter's number and its tools in the bar, Move, Edit
 * and Delete where the seat may, then where it is among the book's notes and the arrows to the
 * one before and after; its chapter's title over its own, who wrote it and who changed it last,
 * where it stands, and its text, at the reader's size; and Previous and Next, pinned below. Past
 * the book's last note, Next goes on to what follows it, the character's Tidy 5e Sheets entries.
 */
export function NotePane({
  entry,
  group,
  order,
  after,
  chapters,
  role,
  canAdd,
  tooLarge,
  contents,
  onPick,
  onEdit,
  onDelete,
  onMove,
  onResolve,
  moving,
  busy,
}: Readonly<NotePaneProps>) {
  const titleId = useId()
  const at = order.findIndex(({ id }) => id === entry.id)
  const previous = at > 0 ? order[at - 1] : undefined
  const nextNote = at >= 0 ? order[at + 1] : undefined
  const next: ReadingStep | undefined = nextNote
    ? { pick: { note: nextNote.id }, title: nextNote.title }
    : after
  const moves = mayMove(entry, canAdd, chapters)
  const edits = mayEdit(entry, canAdd)
  const deletes = mayDelete(entry, canAdd)
  const { n } = group

  const bar = (
    <>
      {contents}
      {/* The rest of the bar goes by the room left for it, not by the modal's width: beside the
          contents from 640 px, or after the Contents button below, it has less than the modal,
          and all of it but the chapter's number keeps its width. Its number shortens below 360 px
          of room, and its place among the notes shows from 420, so Next is never cut off; past
          that, the number gives way first. */}
      <div className='flex min-w-0 flex-1 items-center gap-1 @container/bar'>
        {n !== undefined && (
          <p className='min-w-0 truncate px-1 text-xs font-semibold tracking-wider whitespace-nowrap text-text-secondary uppercase @min-[360px]/bar:px-2'>
            <span className='@max-[360px]/bar:hidden'>Chapter {n}</span>
            <span aria-hidden className='@min-[360px]/bar:hidden'>
              Ch. {n}
            </span>
            <span className='sr-only @min-[360px]/bar:hidden'>Chapter {n}</span>
          </p>
        )}
        <span className='flex-1' />
        {moves && (
          <MoveMenu
            entry={entry}
            chapters={chapters}
            busy={moving}
            onMove={onMove}
          />
        )}
        {edits && (
          <button
            type='button'
            aria-label={`Edit ${entry.title}`}
            title='Edit'
            data-note-opener='edit'
            data-note={entry.id}
            onClick={() => onEdit('edit')}
            className={ICON_BUTTON}
          >
            <Pencil aria-hidden className='size-5' />
          </button>
        )}
        {deletes && (
          <button
            type='button'
            aria-label={`Delete ${entry.title}`}
            aria-haspopup='dialog'
            title='Delete'
            onClick={onDelete}
            className={clsx(ICON_BUTTON, 'hover:text-danger')}
          >
            <Trash2 aria-hidden className='size-5' />
          </button>
        )}
        {(moves || edits || deletes) && (
          <span
            aria-hidden
            className='mx-1 h-6 w-px shrink-0 bg-border @max-[360px]/bar:hidden'
          />
        )}
        <span className='hidden shrink-0 px-1 text-xs whitespace-nowrap text-text-secondary tabular-nums @min-[420px]/bar:inline'>
          {at + 1} of {order.length}
        </span>
        <button
          type='button'
          aria-label='Previous note'
          title={previous && `Previous: ${previous.title}`}
          disabled={!previous}
          onClick={() => previous && onPick({ note: previous.id }, 'previous')}
          className={ICON_BUTTON}
        >
          <ChevronLeft aria-hidden className='size-5' />
        </button>
        <button
          type='button'
          aria-label='Next note'
          title={next && `Next: ${next.title}`}
          disabled={!next}
          onClick={() => next && onPick(next.pick, 'next')}
          className={ICON_BUTTON}
        >
          <ChevronRight aria-hidden className='size-5' />
        </button>
      </div>
    </>
  )

  const footer = (previous || next) && (
    <nav aria-label='Other notes' className='grid grid-cols-2 gap-2'>
      {previous ? (
        <button
          type='button'
          onClick={() => onPick({ note: previous.id })}
          className={clsx(NAV_CARD, 'items-start text-left')}
        >
          <span className='inline-flex items-center gap-1 text-xs text-text-secondary'>
            <ChevronLeft aria-hidden className='size-3.5' />
            Previous
          </span>
          <span className='w-full truncate text-sm font-medium'>
            {previous.title}
          </span>
        </button>
      ) : (
        <span />
      )}
      {next ? (
        <button
          type='button'
          onClick={() => onPick(next.pick)}
          className={clsx(NAV_CARD, 'items-end text-right')}
        >
          <span className='inline-flex items-center gap-1 text-xs text-text-secondary'>
            Next
            <ChevronRight aria-hidden className='size-3.5' />
          </span>
          <span className='w-full truncate text-sm font-medium'>
            {next.title}
          </span>
        </button>
      ) : (
        <span />
      )}
    </nav>
  )

  return (
    <Pane bar={bar} footer={footer || undefined}>
      <article
        aria-labelledby={titleId}
        className='mx-auto flex w-full max-w-[44rem] flex-col gap-4 px-4 py-5 @min-[640px]:px-8 @min-[640px]:py-8'
      >
        {/* 44 px to tap, in the article's top padding and the gap under it, its words where
            they'd be at their own height; over the title's first line, whose glyphs reach a
            pixel above its box. */}
        <button
          type='button'
          onClick={() => onPick({ group: group.chapterId })}
          className='relative -mt-5 -mb-2 min-h-11 w-fit min-w-11 rounded-md pt-5 pb-2 text-left text-xs font-semibold tracking-wider text-text-secondary uppercase transition-colors hover:text-primary-text'
        >
          {group.chapter ? group.title : LOOSE_TITLE}
        </button>
        <h3
          id={titleId}
          tabIndex={-1}
          data-reader-heading
          className='-mt-2 text-2xl leading-tight font-semibold text-balance break-words outline-none'
        >
          {entry.title}
        </h3>
        <p className='-mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-text-secondary'>
          <span className='inline-flex min-w-0 items-center gap-1'>
            <User aria-hidden className='size-3.5 shrink-0' />
            <span>
              <Written entry={entry} />
            </span>
          </span>
          <span className='inline-flex min-w-0 items-center gap-1'>
            <PenLine aria-hidden className='size-3.5 shrink-0' />
            <span>
              <LastChanged entry={entry} />
            </span>
          </span>
        </p>
        {entry.state !== 'synced' && <NoteChip state={entry.state} />}
        {hasProblem(entry.state) && (
          <NoteProblem
            state={entry.state}
            reason={entry.reason}
            modifiedBy={entry.modifiedBy}
            mine={entry.mine}
            role={role}
            tooLarge={tooLarge}
            onEdit={edits ? () => onEdit('problem-edit') : undefined}
            editFor={{ note: entry.id }}
            onResolve={onResolve}
            busy={busy}
          />
        )}
        <NoteText html={entry.html} lifted />
        {entry.foundryOnly && (
          <p className='inline-flex items-start gap-1.5 text-sm text-text-secondary'>
            <Lock aria-hidden className='mt-0.5 size-3.5 shrink-0' />
            {FOUNDRY_ONLY[entry.foundryOnly]}
          </p>
        )}
      </article>
    </Pane>
  )
}
