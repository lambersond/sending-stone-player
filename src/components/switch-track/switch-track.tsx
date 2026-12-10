import clsx from 'clsx'

/**
 * A switch's track and knob, drawn alike in every switch: the knob to the right on the primary
 * colour while it's on, to the left on the border's while it's off. Hidden from screen readers, as
 * the control it's drawn in says whether it's on. Drawn just after a hidden checkbox, its `peer`,
 * it rings while that has keyboard focus; inside a button the button's own outline shows focus,
 * and the ring never shows, as no `peer` comes before it. `className` places it where it stands.
 */
export function SwitchTrack({
  on,
  className,
}: Readonly<{ on: boolean; className?: string }>) {
  return (
    <span
      aria-hidden
      className={clsx(
        'relative h-5 w-9 shrink-0 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-primary',
        on ? 'bg-primary' : 'bg-border',
        className,
      )}
    >
      <span
        className={clsx(
          'absolute top-0.5 size-4 rounded-full bg-card shadow-sm transition-[left]',
          on ? 'left-4.5' : 'left-0.5',
        )}
      />
    </span>
  )
}
