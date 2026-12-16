import { useMemo, useState } from 'react'
import type { ToastPlaceShare } from '@/hooks/types'
import type { SheetPlace, ToastPlace } from '@/types/toasts'

/**
 * What a character's page knows of where its toasts start (ROADMAP item 147): the turn panel's
 * strip, the table's bar and the shown pane's row of tabs and prompts, each as it's drawn. The
 * strip only while it isn't beside the sheet, below 1024 pixels: from 1024 it's in the column, and
 * neither toast starts below it.
 * @param above - The table's header, or the Also playing strip under it while it's drawn.
 * @param sideBySide - Whether the sheet and the column sit side by side, from 1024 pixels.
 * @returns `share`, for each pane's roll results and hand-up (`ToastPlaceContext`); `place`, the
 *   turn's card's; and the strip's and the bar's refs.
 */
export function useToastShare(above: HTMLElement | null, sideBySide: boolean) {
  const [panel, setPanel] = useState<HTMLElement | null>(null)
  const [bar, setBar] = useState<HTMLElement | null>(null)
  const [sheet, setSheet] = useState<SheetPlace>()
  const strip = sideBySide ? null : panel
  const share = useMemo<ToastPlaceShare>(
    () => ({ panel: strip, bar, setSheet }),
    [strip, bar],
  )
  const place: ToastPlace = {
    header: above,
    tabs: sheet?.tabs,
    prompts: sheet?.prompts,
    panel: strip,
    bar,
  }
  return { share, place, setPanel, setBar }
}
