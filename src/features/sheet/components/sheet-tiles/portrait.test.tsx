import { render } from '@testing-library/react'
import { Portrait } from './portrait'

describe('components/sheet-tiles/portrait', () => {
  it('draws its box with no letters, not a “?”, for a name that has none and no image (item 159)', () => {
    const { container } = render(<Portrait name='  ' />)

    expect(container.querySelector('img')).toBeNull()
    expect(container.firstChild).toBeInstanceOf(HTMLSpanElement)
    expect(container.textContent).toBe('')
  })
})
