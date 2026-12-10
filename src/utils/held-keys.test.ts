import { modifierHeld } from './held-keys'

describe('utils/held-keys (item 152)', () => {
  const none = { altKey: false, ctrlKey: false, metaKey: false }

  it.each([
    ['nothing', {}, false],
    ['Alt', { altKey: true }, true],
    ['Ctrl', { ctrlKey: true }, true],
    ['Meta (Cmd)', { metaKey: true }, true],
    // Shift alone isn't counted: it's no browser's shortcut with an arrow.
    ['Shift alone', { shiftKey: true }, false],
  ])('with %s held (%j), the key is the browser’s: %s', (_, held, browsers) => {
    expect(modifierHeld({ ...none, ...held })).toBe(browsers)
  })
})
