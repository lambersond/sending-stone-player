import type { DishCommand } from '@/types/cookbook'
import type { NoteCommand } from '@/types/notes'
import type { RollCommand } from '@/utils/requests/types'

/** What a fetch hands over, for the module to make in its game. */
export type HandedCommand = RollCommand | NoteCommand | DishCommand

/** What a held fetch asks each time round; each answers nothing where it can't be read. */
export type HeldFetch = {
  /** Whether a command waits, or a character has opened or closed since the fetch began. */
  look: () => Promise<boolean | undefined>
  /** The commands that wait, taken for this fetch alone to hand over. */
  claim: () => Promise<HandedCommand[] | undefined>
  /** The characters open in the app, by their actors' ids. */
  readOpen: () => Promise<string[] | undefined>
}
