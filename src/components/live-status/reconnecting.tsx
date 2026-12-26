import clsx from 'clsx'
import { RECONNECTING } from './constants'

/**
 * "Reconnecting", as the live status says it, for what asks for its own news over the page: a
 * party's side panel and an open journal, which cover the page's live status (ROADMAP item 211).
 * It's a live region, there with nothing in it while all is well, so that a screen reader hears it
 * once, as it begins, and nothing as it's over. It's no status of its own, as the page's one status
 * is whether the game is live.
 * @param on - Whether the app can't be reached.
 */
export function Reconnecting({ on }: Readonly<{ on: boolean }>) {
  const { label, dot, hint } = RECONNECTING
  return (
    <span
      aria-live='polite'
      title={on ? hint : undefined}
      // With nothing in it, it's there but takes no room, nor a gap, on its line.
      className='inline-flex items-center gap-1.5 font-semibold empty:absolute'
    >
      {on && (
        <>
          <span aria-hidden className={clsx('size-2 rounded-full', dot)} />
          {label}
          <span className='sr-only'>. {hint}</span>
        </>
      )}
    </span>
  )
}
