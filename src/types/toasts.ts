// Where the roll results and the turn's card start, and the room below them (ROADMAP item 147):
// what the placement rules and the table share.

/** What the toasts start below, and stop above: each element as the page holds it, or none. */
export type ToastPlace = {
  /** The game's prompts under the sheet's row of tabs, while it asks any. */
  prompts?: Element | null
  /** The sheet's row of tabs. */
  tabs?: Element | null
  /** The turn panel's sticky strip on the Combat tab, below 1024 pixels only. */
  panel?: Element | null
  /** The table's header, or the Also playing strip under it. */
  header?: Element | null
  /** The table's tabs: a bar at a phone's foot, else a rail beside the page, or nothing. */
  bar?: Element | null
}

/** The shown pane's row of tabs and its prompts, as it hands them up to the table. */
export type SheetPlace = {
  tabs: HTMLElement | null
  prompts: HTMLElement | null
}
