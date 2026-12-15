import type { RollRequestInput, TableRollState } from '@/types/roll'
import type { SheetPlace } from '@/types/toasts'
import type { Dispatch, SetStateAction } from 'react'

/** Send a request to the game and follow it, as `useFollow` gives it. */
export type Follow = (
  api: string,
  input: RollRequestInput,
  onState: (state: TableRollState) => void,
  onTaken?: (id: string) => void,
) => void

/**
 * What a character's page shares with each sheet's pane for its toasts (`ToastPlaceContext`,
 * ROADMAP item 147): the turn panel's sticky strip on the Combat tab below 1024 pixels, the table's
 * bar, and how the shown pane hands up its row of tabs and its prompts, which the turn's card
 * starts below.
 */
export type ToastPlaceShare = {
  panel: HTMLElement | null
  bar: HTMLElement | null
  setSheet: Dispatch<SetStateAction<SheetPlace | undefined>>
}
