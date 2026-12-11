import { render, screen, within } from '@testing-library/react'
import { TakenBack } from './taken-back'
import { DESKTOP, fakeDevice, fakeFullscreen } from '@/mocks/fullscreen'
import type { LoanEnd } from '@/types/loans'

/** Thorin, taken back from Bob while he played him through his own Vex. */
const end = (byGm: boolean): LoanEnd => ({
  name: 'Thorin',
  byGm,
  back: { id: 'char-vex', name: 'Vex' },
})

describe('components/taken-back (item 107, P8)', () => {
  it("keeps the table's header: Back to all characters, the name and Full screen", () => {
    // A desktop browser, which can fill the screen.
    const fullscreen = fakeFullscreen({ enabled: true })
    const device = fakeDevice({ userAgent: DESKTOP })
    try {
      render(<TakenBack end={end(true)} />)

      const header = screen.getByRole('banner')
      expect(
        screen
          .getByRole('heading', { level: 1, name: 'Thorin' })
          .closest('header'),
      ).toBe(header)
      expect(
        screen.getByRole('link', { name: 'All characters' }),
      ).toHaveAttribute('href', '/characters')
      expect(
        within(header).getByRole('button', { name: 'Full screen' }),
      ).toBeInTheDocument()
    } finally {
      fullscreen.restore()
      device.restore()
    }
  })

  it.each([
    [true, 'Your Gamemaster took Thorin back'],
    [false, 'Thorin’s player took Thorin back'],
  ])(
    'says who took the character back (by the Gamemaster: %s)',
    (byGm, who) => {
      render(<TakenBack end={end(byGm)} />)

      expect(
        screen.getByRole('heading', {
          level: 2,
          name: 'Thorin was taken back',
        }),
      ).toBeInTheDocument()
      expect(
        screen.getByText(
          `${who}, so you no longer play Thorin. Rolls you sent that hadn’t reached the game yet were dropped.`,
        ),
      ).toBeInTheDocument()
    },
  )

  it('focuses its heading as it comes, in the table’s place, for a screen reader to read', () => {
    render(<TakenBack end={end(true)} />)

    expect(
      screen.getByRole('heading', { level: 2, name: 'Thorin was taken back' }),
    ).toHaveFocus()
  })

  it("leads back to the guest's own character", () => {
    render(<TakenBack end={end(false)} />)

    expect(screen.getByRole('link', { name: 'Back to Vex' })).toHaveAttribute(
      'href',
      '/characters/char-vex',
    )
  })
})
