import { focusRowIfLost } from './utils'

/** A favorite's row, as an action's is drawn: its own control its name's button. */
const actionRow = () => {
  const row = document.createElement('li')
  const name = document.createElement('button')
  name.textContent = 'Longsword'
  row.append(document.createElement('div'))
  row.firstElementChild?.append(name)
  document.body.append(row)
  return { row, name }
}

/** A button elsewhere on the page. */
const elsewhere = () => {
  const button = document.createElement('button')
  document.body.append(button)
  return button
}

describe('favorites/utils', () => {
  afterEach(() => {
    jest.restoreAllMocks()
    document.body.replaceChildren()
  })

  it.each<[string, () => Element | null, boolean]>([
    ['on the page, its body', () => document.body, true],
    ['nowhere', () => null, true],
    // As where its row was drawn anew, and the old one, with focus, taken from the page.
    [
      'on an element gone from the page',
      () => document.createElement('button'),
      true,
    ],
    ['somewhere else on the page', elsewhere, false],
  ])(
    'focusRowIfLost gives a row’s own control focus where focus is %s, and only where it was lost',
    (_where, focused, gives) => {
      const { row, name } = actionRow()
      const active = focused()
      jest.spyOn(document, 'activeElement', 'get').mockReturnValue(active)
      const focus = jest.spyOn(name, 'focus')

      focusRowIfLost(row)

      expect(focus).toHaveBeenCalledTimes(gives ? 1 : 0)
    },
  )
})
