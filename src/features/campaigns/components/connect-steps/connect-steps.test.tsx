import { render, screen } from '@testing-library/react'
import { ConnectSteps } from './connect-steps'

describe('components/campaigns/connect-steps', () => {
  it('tells a Gamemaster which version of the module goes with their D&D Fifth Edition, what Foundry lists it as, and where its settings are', () => {
    render(<ConnectSteps destination='https://stone.example' />)
    const [install, settings] = screen.getAllByRole('listitem')

    expect(install).toHaveTextContent(
      'version 0.65.0 or later with D&D Fifth Edition 6.1 or later, or 0.64.0 with D&D Fifth Edition 5. Foundry lists it as illagria/sending-stone.',
    )
    expect(
      [...install.querySelectorAll('em')].map(name => name.textContent),
    ).toEqual(['illagria/sending-stone'])
    // Its settings' section keeps the module's name (round 0.37.0 §3.1).
    expect(settings).toHaveTextContent(
      'In Configure Settings, choose Open Settings under Sending Stone',
    )
  })
})
