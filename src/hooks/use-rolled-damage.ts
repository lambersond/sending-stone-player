import { createContext, useContext } from 'react'

/** None: the same set each time, for what's made of it to stay the same too. */
const NONE: ReadonlySet<string> = new Set()

/**
 * The attacks and uses whose damage or healing the page's chat says was rolled (ROADMAP item 214),
 * by their messages' ids: as `GameTable` keeps them, for the character's pane and its companions'
 * alike, whose own views have no chat. Unset, none.
 */
export const RolledDamageContext = createContext<ReadonlySet<string>>(NONE)

/** The attacks and uses whose damage or healing the page's chat says was rolled. */
export function useRolledDamage(): ReadonlySet<string> {
  return useContext(RolledDamageContext)
}
