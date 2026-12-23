'use client'

import { useState } from 'react'
import clsx from 'clsx'
import { createPortal } from 'react-dom'
import { UndoButton } from './undo-button'
import { useToastFoot } from './use-toast-foot'
import { useTurnToastCard } from './use-turn-toast-card'
import { takenBack, wordsOf } from './utils'
import { TOASTS_BESIDE } from '@/constants/toasts'
import { useClearOfFocus } from '@/hooks/use-clear-of-focus'
import { useHydrated } from '@/hooks/use-hydrated'
import { useTableRole } from '@/hooks/use-table-api'
import { useToastTop } from '@/hooks/use-toast-top'
import { cardStart, ONE_RESULT, TOAST_GAP } from '@/utils/toast-place'
import type { EndTurnState, UndoState } from '@/features/table/types'
import type { TableCombat } from '@/types/table'
import type { ToastPlace } from '@/types/toasts'

/**
 * The turn's toast (module 0.36.0), as the user's End Turn prototype draws it: one card at a time,
 * each replacing the last, below the sheet's row of tabs or the game's prompts under it, or below
 * the turn panel on a phone's or a tablet's Combat tab, where that leaves room for the card and one
 * roll result; else, and on a phone turned sideways, below the page's header (ROADMAP item 147;
 * `cardStart`). A hold of the Combat tab says at half a second that it's ending the turn, then,
 * past its end, how its End Turn is on its way; let go early, the card it took the place of comes
 * back, as nothing was sent. Once the game has ended the turn, the button's or the hold's, and the
 * page shows its combat moved on, it says so, with who acts now, and offers Undo for as long as
 * that's offered, eight seconds; as Undo is taken, it says so until the page shows the turn back.
 * A hold's End Turn that wasn't made says why, as does the button's where the combat isn't shown
 * to say it. Each lasts five seconds but those that follow a press or a way, its time paused while
 * the pointer is over it or focus is in it. Where it would lie over a control with keyboard focus,
 * its ring showing, it starts just below it instead, where that leaves room for one roll result
 * below it (ROADMAP item 147, `clearOfFocus`). It stays where it is while its time is paused, and
 * while a press is down in either toast area, so that Undo isn't moved from under the pointer, a
 * press or focus; but under the pointer alone it follows a start lower than where it lies, so that
 * what comes above it, as the game's prompts, doesn't cover it, and never a higher one; and a
 * resize or turn of the window places it anyway (ROADMAP items 178 to 180). No close button, and
 * nothing happens on a tap. Its region is there, empty, with the character's page, so that each
 * card is announced, politely, as one; it has no role, as the page's one status is its live state.
 * Shown whatever the roll results setting says: it answers the player's End Turn, not a roll.
 * @param via - How the last End Turn was sent, by the button or by a hold.
 * @param held - Whether a hold of the Combat tab is past half a second, and not yet let go.
 * @param combatShown - Whether the combat pane is shown, whose panel says why its button's End
 *   Turn wasn't made.
 * @param focusTurn - Moves focus to the turn panel's heading, or to the Combat tab where the
 *   panel isn't shown: where focus goes as Undo goes from under it.
 * @param combat - The combat as the page shows it.
 * @param place - What the toast starts below and stops above: the shown pane's row of tabs and
 *   its prompts, the turn panel's strip below 1024 pixels, the page's header and the table's bar.
 * @param beside - Whether the sheet is beside the combat and chat column, from 1024 pixels wide:
 *   the toast is then over the sheet, clear of the column's tabs, so that a hold of its Combat tab
 *   shows its fill, and the card with Undo never comes up under the pointer still on the tab, whose
 *   time would wait for it to move.
 * @param onFoot - Told where the card ends as it shows, moves or goes, for the roll toasts.
 */
export function TurnToast({
  ending,
  undoing,
  via,
  held,
  combatShown,
  focusTurn,
  combat,
  place,
  beside = false,
  onFoot,
}: Readonly<{
  ending: EndTurnState
  undoing: UndoState
  via?: 'button' | 'hold'
  held: boolean
  combatShown: boolean
  focusTurn: () => void
  combat?: TableCombat
  place?: ToastPlace
  beside?: boolean
  onFoot?: (foot: number | undefined) => void
}>) {
  const role = useTableRole()
  const hydrated = useHydrated()
  // Measured with no card too, so that its region's top is there before one shows.
  const own = useToastTop(true, place ?? {}, cardStart)
  const { card, rest, takeBack, resting } = useTurnToastCard({
    ending,
    undoing,
    via,
    held,
    combatShown,
    combat,
  })
  const { sent } = ending
  const { offer } = undoing
  // From item 147, below a control with keyboard focus under it, with room for a result below it
  // above the table's bar; held where it is while the pointer is on it, focus in it or a press down
  // in either toast area, though under the pointer alone it follows a lower start, and a resize or
  // turn places it anyway (items 178 to 180).
  const [log, setLog] = useState<HTMLDivElement | null>(null)
  const top = useClearOfFocus(log, own, hydrated, {
    bar: place?.bar,
    after: TOAST_GAP + ONE_RESULT,
    held: resting,
  })
  // Where it ends, for the roll toasts to start below it, as it shows, moves, changes or goes.
  const setElement = useToastFoot(onFoot, top)

  if (!hydrated) return
  // Undo's card goes in the very render in which the panel shows the turn back, not one after it.
  const showing = card && !takenBack(card, combat) ? card : undefined
  const shown = showing && wordsOf(showing, sent, role)
  const undoable =
    showing?.kind === 'ended' && showing.undo && offer?.requestId === showing.id
  // Beside the sheet, it keeps to the sheet's side of the screen, in one column with the roll
  // results (item 147): the column is the page's width clamped as GameTable sizes it, which a fixed
  // region's padding reads the screen's width for. A toast area: focus in it steps neither toast
  // below it. The card in a wrapper as wide, drawn only while one shows, which the step measures.
  return createPortal(
    <div
      data-toast-area
      aria-live='polite'
      aria-atomic='true'
      className={clsx(
        'pointer-events-none fixed inset-x-0 top-[max(0.5rem,env(safe-area-inset-top))] z-[100001] flex justify-center pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))]',
        beside && TOASTS_BESIDE,
      )}
      style={top === undefined ? undefined : { top }}
    >
      {showing && shown && (
        <div ref={setLog} className='w-full max-w-[420px]'>
          <div
            key={showing.serial}
            ref={setElement}
            data-turn-toast={showing.kind}
            onPointerEnter={() => rest({ pointer: true })}
            onPointerLeave={() => rest({ pointer: false })}
            onFocus={() => rest({ focus: true })}
            onBlur={event => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                rest({ focus: false })
              }
            }}
            className='pointer-events-auto flex w-full items-center gap-3 rounded-2xl border border-border bg-card py-2.5 pr-2.5 pl-3.5 text-sm text-text-primary shadow-[0_12px_28px_-12px_rgb(0_0_0/0.35)] motion-safe:animate-toast-in'
          >
            <p className='min-w-0 flex-1'>
              {shown.words}
              {shown.line && (
                <small className='block text-xs text-text-secondary'>
                  {shown.line}
                </small>
              )}
            </p>
            {undoable && <UndoButton onUndo={takeBack} onGone={focusTurn} />}
          </div>
        </div>
      )}
    </div>,
    document.body,
  )
}
