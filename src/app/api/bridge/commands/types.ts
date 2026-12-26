import type { DishCommand } from '@/types/cookbook'
import type { NoteCommand } from '@/types/notes'
import type { RollCommand } from '@/utils/requests/types'

/** What a fetch hands over, for the module to make in its game. */
export type HandedCommand = RollCommand | NoteCommand | DishCommand

/**
 * What a claim says: the commands taken; or that it took none, as the fetch was replaced, its page
 * the last to say hello as it began, and another's the last now.
 */
export type Claimed = HandedCommand[] | 'replaced'

/** What a held fetch asks each time round; each answers nothing where it can't be read. */
export type HeldFetch = {
  /**
   * Whether a command waits, or since the fetch began a character has opened or closed, or another
   * page has said hello.
   */
  look: () => Promise<boolean | undefined>
  /** The commands that wait, taken for this fetch alone to hand over, unless it was replaced. */
  claim: () => Promise<Claimed | undefined>
  /** The characters open in the app, by their actors' ids. */
  readOpen: () => Promise<string[] | undefined>
}
