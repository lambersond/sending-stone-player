import { createContext, useContext, useLayoutEffect } from 'react'
import type { ToastPlaceShare } from './types'

/**
 * What a character's page shares with each sheet's pane for its toasts (ROADMAP item 147): the turn
 * panel's strip and the table's bar, which the roll results start below and stop above, and how the
 * shown pane hands up its row of tabs and its prompts for the turn's card. Unset, as for a pane
 * drawn alone, none of them, and nothing handed up.
 */
export const ToastPlaceContext = createContext<ToastPlaceShare>({
  panel: null,
  bar: null,
  setSheet: () => {},
})

/** The turn panel's strip, the table's bar and the hand-up, as the page shares them. */
export function useToastPlace(): ToastPlaceShare {
  return useContext(ToastPlaceContext)
}

/**
 * Hands the page a pane's row of tabs and its prompts while it's the one shown, for the turn's
 * card to start below them, and takes them back as it's hidden or goes, unless another pane's have
 * taken their place meanwhile, as when one is hidden as the other is shown, in one render.
 * @param shown - Whether the pane is the one shown, of the character's and its companions'.
 * @param tabs - The pane's row of tabs.
 * @param prompts - The game's prompts beneath the row, while it asks any.
 */
export function useHandSheetPlace(
  shown: boolean,
  tabs: HTMLElement | null,
  prompts: HTMLElement | null,
): void {
  const { setSheet } = useToastPlace()
  useLayoutEffect(() => {
    if (!shown) return
    const own = { tabs, prompts }
    setSheet(own)
    return () => setSheet(now => (now === own ? undefined : now))
  }, [shown, tabs, prompts, setSheet])
}
