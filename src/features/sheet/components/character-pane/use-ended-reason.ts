import { useCallback, useLayoutEffect, useRef } from 'react'
import { endedReason } from './utils'
import type { PressedPart } from './types'
import type { TableSheet } from '@/types/table'

/**
 * Why what was pressed isn't made, where it's one of a held spell's later parts that would cast its
 * spell anew, ended since (`endedReason`), by the sheet as it is at each call: a list of targets, a
 * menu or the dice's dialog left open holds the part as it was when pressed (ROADMAP item 203).
 */
export function useEndedReason(
  sheet: TableSheet,
): (pressed: PressedPart | undefined) => string | undefined {
  const sheetNow = useRef(sheet)
  useLayoutEffect(() => {
    sheetNow.current = sheet
  }, [sheet])
  return useCallback(pressed => endedReason(pressed, sheetNow.current), [])
}
