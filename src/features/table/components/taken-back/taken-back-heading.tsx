'use client'

import { useEffect, useRef } from 'react'

/**
 * The heading of a guest's page for a character taken back (item 107, P8), which takes focus as
 * it mounts: the page comes in place of the table as the poll refreshes it, which no route change
 * announces, the table's controls gone with focus in them. So a screen reader reads that it was
 * taken back, and focus has a place to go on from.
 */
export function TakenBackHeading({ heading }: Readonly<{ heading: string }>) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    ref.current?.focus()
  }, [])
  return (
    <h2
      ref={ref}
      tabIndex={-1}
      className='mt-4 text-lg font-semibold outline-none'
    >
      {heading}
    </h2>
  )
}
