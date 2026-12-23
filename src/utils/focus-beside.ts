/*
 * Where keyboard focus goes as something goes from the page with focus on it: the places beside it,
 * read from the page as it stood. A sheet's row is an `li` whose own control is a summary, a row
 * that takes focus for its menu, or an action's name; a container's row holds its contents' rows.
 * Or, as a notice under a table's header goes, the panel shown under it. Or, as a dialog closes,
 * what opened it, or where that has gone, the cog that offers it now.
 */

/** A row's own control: a `SheetEntry`'s summary or focusable row, an `ActionEntry`'s name. */
const ROW_CONTROL =
  ':scope > details > summary, :scope > [tabindex="0"], :scope > button, :scope > div > button'

/** The cog of the character's own pane, which stands once its sheet has come. */
const OWN_COG = '#creature-panel-self button[aria-label="Settings"]'

/**
 * A row's own control, the one that opens it or takes focus for its menu; none for no row, or one
 * with none.
 */
export function rowControlOf(
  row: Element | null | undefined,
): HTMLElement | undefined {
  return row?.querySelector<HTMLElement>(ROW_CONTROL) ?? undefined
}

/**
 * Whether focus was lost, as with what it was on: to the page's body, to nothing, or to what's no
 * longer on the page. Never where the player has it somewhere else.
 */
export function isFocusLost(): boolean {
  const active = document.activeElement
  return !active || active === document.body || !active.isConnected
}

/**
 * Where focus may go as an element goes, in order: the other buttons in its own group, as the
 * Currency row's Add or remove beside its Give; its row's own control, where only the element goes;
 * the next row's, then the previous row's; then the row its row is in, as a container's for the
 * last thing in it; then the tab's panel. As a deleted effect's row hands it to the row beside it,
 * else the tab (module 0.39.0).
 * @param element - What may go, as the page stands before it does.
 */
export function placesBeside(element: HTMLElement): HTMLElement[] {
  const group = element.closest('[role="group"]')
  const together = group
    ? [...group.querySelectorAll<HTMLElement>('button')]
    : []
  const row = element.closest('li')
  const panel = element.closest<HTMLElement>('[role="tabpanel"]')
  return [
    ...together,
    rowControlOf(row),
    rowControlOf(row?.nextElementSibling),
    rowControlOf(row?.previousElementSibling),
    rowControlOf(row?.parentElement?.closest('li')),
    panel ?? undefined,
  ].filter(
    (place): place is HTMLElement => place !== undefined && place !== element,
  )
}

/**
 * The panel shown under a table's notices, which takes focus as one goes: Wild Shape's ended banner
 * dismissed, or the absent player's line gone with Take back (item 107). The first of the ids found
 * on the page, in turn; none where none is.
 * @param panels - The ids to look for, as `shownPanels` gives them.
 */
export function firstPanel(panels: readonly string[]): HTMLElement | undefined {
  return panels
    .map(id => document.querySelector<HTMLElement>(`#${CSS.escape(id)}`))
    .find((panel): panel is HTMLElement => panel !== null)
}

/**
 * Gives focus back once a dialog has closed. The browser does as it closes; this does where it
 * didn't, focus left on the page or in the dialog: to what opened it, or where that has gone, as a
 * button under why there's no sheet once the sheet comes, to the cog of the character's own pane,
 * which offers the same in its place. Nowhere where neither is on the page.
 * @param opener - What had focus as the dialog opened.
 */
export function focusBack(opener: HTMLElement): void {
  const active = document.activeElement
  if (active && active !== document.body && !active.closest('dialog')) return
  const place = opener.isConnected
    ? opener
    : document.querySelector<HTMLElement>(OWN_COG)
  place?.focus()
}
