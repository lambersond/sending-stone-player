import { useState } from 'react'

/**
 * What the game said of something, held from when it said it until the sheet changes from how it
 * was then, as the sheet may come after it; undefined then, or with nothing said, where the sheet
 * is followed. So it is with what the game had said before this was first drawn, as before a tab
 * was come back to: the sheet may have changed since (ROADMAP item 199).
 * @param key - Which saying it is: another is held afresh.
 */
export function useHeld<T>(
  key: string | undefined,
  said: T | undefined,
  sheetKey: string,
): T | undefined {
  // `letGo`: whether the sheet is followed, whatever was said.
  const [held, setHeld] = useState({ key, sheetKey, letGo: true })
  if (key !== held.key) setHeld({ key, sheetKey, letGo: false })
  else if (!held.letGo && held.sheetKey !== sheetKey) {
    setHeld({ ...held, letGo: true })
  }
  return held.letGo ? undefined : said
}
