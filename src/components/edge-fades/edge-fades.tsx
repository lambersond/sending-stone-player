/**
 * The fades over a row that scrolls sideways, at each edge one of its children runs past, as
 * `useRowFades` measures them: the card's colour fading out over the row, hidden from screen
 * readers and from the pointer. Drawn in the row's box, which places them.
 */
export function EdgeFades({
  left,
  right,
}: Readonly<{ left: boolean; right: boolean }>) {
  return (
    <>
      {left && (
        <div
          aria-hidden
          className='pointer-events-none absolute inset-y-0 left-0 w-10 bg-linear-to-r from-card to-transparent'
        />
      )}
      {right && (
        <div
          aria-hidden
          className='pointer-events-none absolute inset-y-0 right-0 w-10 bg-linear-to-l from-card to-transparent'
        />
      )}
    </>
  )
}
