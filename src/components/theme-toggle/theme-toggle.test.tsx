import { useState, type SetStateAction } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useTheme } from 'next-themes'
import { renderToString } from 'react-dom/server'
import { ThemeToggle } from './theme-toggle'

jest.mock('next-themes', () => ({ useTheme: jest.fn() }))

const setTheme = jest.fn()

/** The theme saved as `initial`, kept as next-themes keeps it, each choice told to `setTheme`. */
function saved(initial: string) {
  jest.mocked(useTheme).mockImplementation(() => {
    const [theme, set] = useState(initial)
    return {
      theme,
      setTheme: (next: SetStateAction<string>) => {
        setTheme(next)
        set(next)
      },
      themes: [],
    }
  })
}

/** The toggle between two other controls. */
function Between() {
  return (
    <>
      <button type='button'>Before</button>
      <ThemeToggle />
      <button type='button'>After</button>
    </>
  )
}

const radio = (name: string) => screen.getByRole('radio', { name })

/** The radios that are a Tab stop, by name. */
const stops = () =>
  screen
    .getAllByRole('radio')
    .filter(choice => choice.tabIndex === 0)
    .map(choice => choice.getAttribute('aria-label'))

describe('components/theme-toggle', () => {
  beforeEach(() => {
    jest.mocked(useTheme).mockReturnValue({
      theme: 'system',
      setTheme,
      themes: [],
    })
  })

  it('shows the chosen theme', () => {
    render(<ThemeToggle />)

    expect(screen.getByRole('radiogroup', { name: 'Theme' })).toBeVisible()
    expect(screen.getByRole('radio', { name: 'System' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Light' })).not.toBeChecked()
    expect(screen.getByRole('radio', { name: 'Dark' })).not.toBeChecked()
  })

  it('switches theme', async () => {
    const user = userEvent.setup()
    render(<ThemeToggle />)

    await user.click(screen.getByRole('radio', { name: 'Dark' }))

    expect(setTheme).toHaveBeenCalledWith('dark')
  })

  it('shows no choice when rendered on the server, its one Tab stop Light', () => {
    const html = renderToString(<ThemeToggle />)

    expect(html).not.toContain('aria-checked="true"')
    expect(html.match(/aria-checked="false"/g)).toHaveLength(3)
    const page = new DOMParser().parseFromString(html, 'text/html')
    expect(
      [...page.querySelectorAll<HTMLElement>('[role="radio"]')].map(choice => [
        choice.getAttribute('aria-label'),
        choice.tabIndex,
      ]),
    ).toEqual([
      ['Light', 0],
      ['Dark', -1],
      ['System', -1],
    ])
  })

  it('is one Tab stop, on the chosen theme, and Tab leaves the group', async () => {
    const user = userEvent.setup()
    render(<Between />)
    expect(stops()).toEqual(['System'])

    await user.click(screen.getByRole('button', { name: 'Before' }))
    await user.tab()
    expect(radio('System')).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()
    await user.tab({ shift: true })
    expect(radio('System')).toHaveFocus()
  })

  it.each([
    ['Right the next theme', 'light', '{ArrowRight}', 'Dark'],
    ['Down the next theme', 'light', '{ArrowDown}', 'Dark'],
    [
      'Right the next, wrapping to the first',
      'system',
      '{ArrowRight}',
      'Light',
    ],
    ['Left the one before', 'dark', '{ArrowLeft}', 'Light'],
    ['Up the one before', 'dark', '{ArrowUp}', 'Light'],
    [
      'Left the one before, wrapping to the last',
      'light',
      '{ArrowLeft}',
      'System',
    ],
  ])('chooses with %s, and moves focus to it', async (_, from, key, to) => {
    const user = userEvent.setup()
    saved(from)
    render(<Between />)
    const chosen = screen.getByRole('radio', { checked: true })

    await user.click(screen.getByRole('button', { name: 'Before' }))
    await user.tab()
    expect(chosen).toHaveFocus()
    await user.keyboard(key)

    expect(setTheme).toHaveBeenCalledTimes(1)
    expect(setTheme).toHaveBeenCalledWith(to.toLowerCase())
    expect(radio(to)).toHaveFocus()
    expect(radio(to)).toBeChecked()
    expect(chosen).not.toBeChecked()
    expect(stops()).toEqual([to])
  })

  it('keeps an arrow from scrolling the page, and leaves other keys be', () => {
    render(<ThemeToggle />)

    // fireEvent answers false where the key's default was prevented.
    expect(fireEvent.keyDown(radio('System'), { key: 'ArrowDown' })).toBe(false)
    expect(fireEvent.keyDown(radio('System'), { key: 'ArrowUp' })).toBe(false)
    expect(setTheme).toHaveBeenCalledTimes(2)
    expect(fireEvent.keyDown(radio('System'), { key: 'a' })).toBe(true)
    expect(fireEvent.keyDown(radio('System'), { key: 'Tab' })).toBe(true)
    expect(setTheme).toHaveBeenCalledTimes(2)
  })

  it('leaves an arrow with Alt, Ctrl or Cmd held to the browser (item 152)', () => {
    render(<ThemeToggle />)
    radio('System').focus()

    for (const held of ['altKey', 'ctrlKey', 'metaKey']) {
      for (const key of ['ArrowLeft', 'ArrowRight']) {
        // True: the key's default, such as Back for Alt+Left, isn't prevented.
        expect(fireEvent.keyDown(radio('System'), { key, [held]: true })).toBe(
          true,
        )
      }
    }
    expect(setTheme).not.toHaveBeenCalled()
    expect(radio('System')).toBeChecked()
    expect(radio('System')).toHaveFocus()
  })
})
