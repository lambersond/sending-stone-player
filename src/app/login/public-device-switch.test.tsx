import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { setPublicDevice } from './actions'
import { PublicDeviceSwitch } from './public-device-switch'

jest.mock('./actions', () => ({ setPublicDevice: jest.fn() }))

const HINT =
  'For a phone or tablet the table shares. Discord and Google ask every time you sign in.'
const NOTE =
  "Sign out before you hand the device on, or the next player is in as you. Signing out of Sending Stone doesn't sign you out of Discord or Google. Their screen shows whose account they'll use. If it isn't yours, switch account there, or sign out on their own site first."

const save = jest.mocked(setPublicDevice)
const deviceSwitch = () => screen.getByRole('switch', { name: 'Public device' })

describe('app/login/public-device-switch', () => {
  beforeEach(() => {
    save.mockResolvedValue()
  })

  it.each([
    [false, 'bg-border'],
    [true, 'bg-primary'],
  ])(
    'is a switch named Public device, described by its hint, checked %p as given and drawn so',
    (on, colour) => {
      render(<PublicDeviceSwitch on={on} />)

      expect(deviceSwitch()).toHaveAccessibleDescription(
        on ? `${HINT} ${NOTE}` : HINT,
      )
      expect(deviceSwitch()).toHaveProperty('checked', on)
      // Its track, just after it.
      expect(deviceSwitch().nextElementSibling).toHaveClass(colour)
    },
  )

  it('saves a tap as on, and the next, once the page is drawn again, as off', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<PublicDeviceSwitch on={false} />)

    await user.click(deviceSwitch())
    expect(save).toHaveBeenLastCalledWith(true)
    // The Server Action's answer draws Sign in again with the cookie set.
    rerender(<PublicDeviceSwitch on />)
    expect(deviceSwitch()).toBeChecked()

    await user.click(deviceSwitch())
    expect(save).toHaveBeenLastCalledWith(false)
    expect(save).toHaveBeenCalledTimes(2)
  })

  it('turns with Enter, as with a tap', async () => {
    const user = userEvent.setup()
    render(<PublicDeviceSwitch on={false} />)

    deviceSwitch().focus()
    await user.keyboard('{Enter}')

    expect(save).toHaveBeenCalledWith(true)
  })

  it('shows the note only while it is on', async () => {
    const saving = Promise.withResolvers<void>()
    save.mockReturnValue(saving.promise)
    const user = userEvent.setup()
    const { rerender } = render(<PublicDeviceSwitch on={false} />)
    expect(screen.queryByText(NOTE)).not.toBeInTheDocument()

    // At once, while it saves.
    await user.click(deviceSwitch())
    expect(deviceSwitch()).toBeChecked()
    expect(screen.getByText(NOTE)).toBeVisible()

    saving.resolve()
    rerender(<PublicDeviceSwitch on />)
    await waitFor(() => expect(screen.getByText(NOTE)).toBeVisible())
    rerender(<PublicDeviceSwitch on={false} />)
    expect(screen.queryByText(NOTE)).not.toBeInTheDocument()
  })

  it('turns back and says so when saving fails, until it is turned again', async () => {
    save.mockRejectedValueOnce(new Error('offline'))
    const user = userEvent.setup()
    render(<PublicDeviceSwitch on={false} />)

    await user.click(deviceSwitch())

    expect(await screen.findByRole('alert')).toHaveTextContent(
      "Couldn't save that. Try again.",
    )
    expect(deviceSwitch()).not.toBeChecked()
    expect(screen.queryByText(NOTE)).not.toBeInTheDocument()

    await user.click(deviceSwitch())
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
