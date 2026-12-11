// The boxes a list of characters to choose one from is drawn in: the chooser's, the invite's
// skeleton's while the invite is read (v0.48.0), so that its characters sit where the chooser's
// will, and the Gamemaster's Lend's (item 107).

/** The characters to choose from, 8 px apart, under their question. */
export const CHOOSER_CHOICES = 'grid gap-2'

/** One character to choose: its radio, its avatar and its name. */
export const CHOOSER_OPTION =
  'flex items-center gap-3 rounded-2xl border border-border bg-card p-3'
