import { useLayoutEffect, useRef } from 'react'
import { useRowFades } from '@/hooks/use-row-fades'

/**
 * A fade at each edge of a strip's row that one of its links runs past, as the creature
 * switcher's (`useRowFades`): measured as the row is drawn, as its links change, as it changes
 * size and as it's scrolled.
 * @param faces - What the row's links draw, which their widths follow; empty while none is drawn.
 * @returns The row's ref, its fades, and what measures them as it's scrolled.
 */
export function useEdgeFades(faces: string) {
  const row = useRef<HTMLUListElement>(null)
  const { fades, measure } = useRowFades(row)
  useLayoutEffect(() => {
    measure()
    const element = row.current
    if (!element) return
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [faces, measure])
  return { row, fades, measure }
}
