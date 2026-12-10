import { render } from '@testing-library/react'
import { SwitchTrack } from './switch-track'

/** The track drawn, and its one child, the knob. */
function drawn(on: boolean, className?: string) {
  const { container } = render(<SwitchTrack on={on} className={className} />)
  const track = container.firstElementChild as HTMLElement
  return { track, knob: track.firstElementChild as HTMLElement }
}

describe('components/switch-track (item 149)', () => {
  it.each([
    ['on', true, 'bg-primary', 'left-4.5', 'bg-border', 'left-0.5'],
    ['off', false, 'bg-border', 'left-0.5', 'bg-primary', 'left-4.5'],
  ])(
    'draws a switch %s, hidden from screen readers, and never the other way',
    (_, on, colour, place, otherColour, otherPlace) => {
      const { track, knob } = drawn(on)
      expect(track).toHaveAttribute('aria-hidden', 'true')
      expect(track.children).toHaveLength(1)
      expect(track).toHaveClass(colour)
      expect(track).not.toHaveClass(otherColour)
      expect(knob).toHaveClass(place)
      expect(knob).not.toHaveClass(otherPlace)
    },
  )

  it.each([true, false])(
    'rings while the hidden checkbox before it has keyboard focus, on %p, and never shrinks in its row',
    on => {
      const { track } = drawn(on)
      // The only mark of focus every switch drawn after a hidden checkbox has.
      expect(track).toHaveClass(
        'peer-focus-visible:ring-2',
        'peer-focus-visible:ring-primary',
        'shrink-0',
      )
    },
  )

  it('keeps a place given it beside its own look', () => {
    const { track } = drawn(true, 'mt-0.5')
    expect(track).toHaveClass('mt-0.5', 'h-5', 'w-9')
  })
})
