import { useState } from 'react'
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useTheme } from 'next-themes'
import { LAYOUTS } from '../actions-layout/constants'
import { SheetSettings } from './sheet-settings'
import { ShowHelpContext } from '@/features/help/hooks/use-show-help'
import { TableApiContext } from '@/hooks/use-table-api'
import type { TableSeat } from '@/types/character'

jest.mock('next-themes', () => ({ useTheme: jest.fn() }))

const setTheme = jest.fn()

/** The cog that opens the settings. */
const cog = () => screen.getByRole('button', { name: 'Settings' })

/** The settings, open. */
const settings = () => screen.getByRole('dialog', { name: 'Settings' })

/** The switch for entering dice results by hand, among the settings. */
const manualSwitch = () =>
  within(settings()).getByRole('switch', {
    name: 'Enter dice results manually',
  })

/** The switch for damage on its own, among the settings. */
const aloneSwitch = () =>
  within(settings()).getByRole('switch', { name: 'Damage on its own' })

/** A switch's track, which draws it on or off. */
const trackOf = (input: HTMLElement) => input.nextElementSibling as HTMLElement

/** What the cog says of Thorin's loan, lent to the player (item 107), and its button. */
const loan = (onOpen = jest.fn()) => ({
  line: 'Thorin is lent to you.',
  label: 'Give back Thorin',
  onOpen,
})

/** The choice of how rolls show, among the settings. */
const results = () =>
  within(settings()).getByRole('radiogroup', { name: 'Roll results' })

/** The settings, Roll results first, kept as the sheet keeps it, each choice told `onChange`. */
function Results({
  initial,
  onChange,
}: Readonly<{ initial: boolean; onChange: (on: boolean) => void }>) {
  const [on, setOn] = useState(initial)
  return (
    <SheetSettings
      toasts={{
        on,
        onChange: next => {
          setOn(next)
          onChange(next)
        },
      }}
    />
  )
}

describe('components/character-sheet/sheet-settings', () => {
  beforeEach(() => {
    jest.mocked(useTheme).mockReturnValue({
      theme: 'system',
      setTheme,
      themes: [],
    })
  })

  it('opens from a cog to the settings, its first one taking focus', async () => {
    const user = userEvent.setup()
    render(<SheetSettings send={{ on: true, onChange: jest.fn() }} />)

    expect(cog()).toHaveAttribute('aria-haspopup', 'dialog')
    expect(cog()).toHaveAttribute('aria-expanded', 'false')
    expect(cog()).toHaveAttribute('title', 'Settings')
    expect(screen.queryByRole('dialog')).toBeNull()

    await user.click(cog())

    expect(cog()).toHaveAttribute('aria-expanded', 'true')
    const toggle = within(settings()).getByRole('switch', {
      name: 'Send to the table',
    })
    await waitFor(() => expect(toggle).toHaveFocus())
  })

  it("switches this device's rolls to the table or not, as the game takes them", async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    const { rerender } = render(<SheetSettings send={{ on: true, onChange }} />)
    await user.click(cog())

    const toggle = within(settings()).getByRole('switch', {
      name: 'Send to the table',
    })
    expect(toggle).toBeChecked()
    expect(toggle).toHaveAccessibleDescription(
      'Your rolls here are made in your Gamemaster’s game too, with the same dice.',
    )
    await user.click(toggle)
    expect(onChange).toHaveBeenCalledWith(false)

    rerender(<SheetSettings send={{ on: false, onChange }} />)
    expect(
      within(settings()).getByRole('switch', { name: 'Send to the table' }),
    ).not.toBeChecked()

    rerender(<SheetSettings />)
    expect(within(settings()).queryByRole('switch')).toBeNull()
  })

  it('chooses the theme, its chosen one taking focus without the switch', async () => {
    const user = userEvent.setup()
    render(<SheetSettings />)
    await user.click(cog())

    const theme = within(settings()).getByRole('radiogroup', { name: 'Theme' })
    // Changed on purpose (item 141): the theme is one Tab stop, the one chosen, System here.
    const system = within(theme).getByRole('radio', { name: 'System' })
    await waitFor(() => expect(system).toHaveFocus())
    await user.click(within(theme).getByRole('radio', { name: 'Dark' }))

    expect(setTheme).toHaveBeenCalledWith('dark')
    expect(settings()).toBeInTheDocument()
  })

  it('chooses how the Actions tab is laid out, where the sheet offers more than one', async () => {
    const user = userEvent.setup()
    const choose = jest.fn()
    const offered = LAYOUTS.filter(({ id }) => id !== 'columns')
    const { rerender } = render(<SheetSettings />)
    await user.click(cog())
    // Changed on purpose (round 0.39.0 §3.4): the cog has a Help group now, at its end.
    expect(
      within(settings()).queryByRole('radiogroup', { name: 'Actions layout' }),
    ).toBeNull()

    rerender(
      <SheetSettings
        send={{ on: true, onChange: jest.fn() }}
        layouts={{ offered, layout: 'list', choose }}
      />,
    )
    const picker = within(settings()).getByRole('radiogroup', {
      name: 'Actions layout',
    })
    expect(
      within(picker)
        .getAllByRole('radio')
        .map(choice => [
          choice.textContent,
          choice.getAttribute('aria-checked'),
        ]),
    ).toEqual([
      ['List', 'true'],
      ['Table', 'false'],
    ])
    await user.click(within(picker).getByRole('radio', { name: 'Table' }))

    expect(choose).toHaveBeenCalledWith('table')
    expect(settings()).toBeInTheDocument()
    // In order: the switch, the theme, then the layout.
    const theme = within(settings()).getByRole('radiogroup', { name: 'Theme' })
    expect(
      within(settings()).getByRole('switch').compareDocumentPosition(theme),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    expect(theme.compareDocumentPosition(picker)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    )
  })

  it('the Actions layout is one Tab stop, on the layout kept, after the theme; an arrow chooses, the settings staying open', async () => {
    const user = userEvent.setup()
    const choose = jest.fn()
    // Table kept, not the first offered: the layout given is the one checked, the stop and where
    // the arrows start.
    render(
      <SheetSettings
        layouts={{
          offered: LAYOUTS.filter(({ id }) => id !== 'columns'),
          layout: 'table',
          choose,
        }}
      />,
    )
    await user.click(cog())
    const picker = within(settings()).getByRole('radiogroup', {
      name: 'Actions layout',
    })
    const table = within(picker).getByRole('radio', { name: 'Table' })
    expect(
      within(picker)
        .getAllByRole('radio')
        .map(choice => [
          choice.textContent,
          choice.getAttribute('aria-checked'),
          choice.tabIndex,
        ]),
    ).toEqual([
      ['List', 'false', -1],
      ['Table', 'true', 0],
    ])

    await waitFor(() =>
      expect(
        within(settings()).getByRole('radio', { name: 'System' }),
      ).toHaveFocus(),
    )
    await user.tab()
    expect(table).toHaveFocus()
    await user.tab()
    expect(picker).not.toContainElement(document.activeElement as HTMLElement)
    expect(
      within(settings()).getByRole('group', { name: 'Help' }),
    ).toContainElement(document.activeElement as HTMLElement)
    await user.tab({ shift: true })
    expect(table).toHaveFocus()

    await user.keyboard('{ArrowLeft}')
    expect(choose).toHaveBeenCalledTimes(1)
    expect(choose).toHaveBeenCalledWith('list')
    expect(within(picker).getByRole('radio', { name: 'List' })).toHaveFocus()
    expect(settings()).toBeInTheDocument()
  })

  it('closes on Escape, giving the cog back its focus', async () => {
    const user = userEvent.setup()
    render(<SheetSettings send={{ on: true, onChange: jest.fn() }} />)
    await user.click(cog())
    const toggle = within(settings()).getByRole('switch')
    await waitFor(() => expect(toggle).toHaveFocus())

    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(cog()).toHaveAttribute('aria-expanded', 'false')
    await waitFor(() => expect(cog()).toHaveFocus())
  })

  it('closes on a click elsewhere, or on the cog again', async () => {
    const user = userEvent.setup()
    render(
      <>
        <p>Elsewhere</p>
        <SheetSettings />
      </>,
    )

    await user.click(cog())
    await user.click(screen.getByText('Elsewhere'))
    expect(screen.queryByRole('dialog')).toBeNull()

    await user.click(cog())
    expect(settings()).toBeInTheDocument()
    await user.click(cog())
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  describe('entering dice results manually, from module 0.32.0', () => {
    const HINT = 'Type in what your own dice show, instead of rolling here.'

    it('M2 shows only where the game lets the player, a switch they turn, described by its hint, never Coming soon', async () => {
      const user = userEvent.setup()
      const onChange = jest.fn()
      const { rerender } = render(
        <SheetSettings toasts={{ on: true, onChange: jest.fn() }} />,
      )
      await user.click(cog())
      expect(
        within(settings()).queryByRole('switch', {
          name: 'Enter dice results manually',
        }),
      ).toBeNull()

      rerender(
        <SheetSettings
          toasts={{ on: true, onChange: jest.fn() }}
          manualDice={{ on: false, onChange }}
        />,
      )
      expect(manualSwitch()).not.toBeChecked()
      expect(manualSwitch()).toBeEnabled()
      expect(manualSwitch()).toHaveAccessibleDescription(HINT)
      expect(screen.queryByText(/Coming soon/)).toBeNull()
      await user.click(manualSwitch())
      expect(onChange).toHaveBeenLastCalledWith(true)
      expect(settings()).toBeInTheDocument()

      rerender(
        <SheetSettings
          toasts={{ on: true, onChange: jest.fn() }}
          manualDice={{ on: true, onChange }}
        />,
      )
      expect(manualSwitch()).toBeChecked()
      await user.click(manualSwitch())
      expect(onChange).toHaveBeenLastCalledWith(false)
      expect(onChange).toHaveBeenCalledTimes(2)
      expect(screen.queryByText(/Coming soon/)).toBeNull()
    })

    it('M3 comes after Send to the table and before Roll results, taking focus first only without Send', async () => {
      const user = userEvent.setup()
      const { unmount } = render(
        <SheetSettings
          send={{ on: true, onChange: jest.fn() }}
          manualDice={{ on: false, onChange: jest.fn() }}
          toasts={{ on: true, onChange: jest.fn() }}
        />,
      )
      await user.click(cog())
      const send = within(settings()).getByRole('switch', {
        name: 'Send to the table',
      })
      expect(within(settings()).getAllByRole('switch')).toEqual([
        send,
        manualSwitch(),
      ])
      expect(manualSwitch().compareDocumentPosition(results())).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      )
      await waitFor(() => expect(send).toHaveFocus())
      unmount()

      // Without Send to the table, it's the first setting, and takes focus.
      render(
        <SheetSettings
          manualDice={{ on: false, onChange: jest.fn() }}
          toasts={{ on: true, onChange: jest.fn() }}
        />,
      )
      await user.click(cog())
      await waitFor(() => expect(manualSwitch()).toHaveFocus())
    })
  })

  describe('roll results', () => {
    const TOASTS =
      'Each roll pops up at the top of the screen for 4 seconds; one you need to act on stays until you do.'
    const BANNER = 'Your rolls stay in a banner at the bottom of the sheet.'

    it('S1 offers toasts or the banner, one of them, saying more of the one chosen, staying open', async () => {
      const user = userEvent.setup()
      const onChange = jest.fn()
      const { rerender } = render(
        <SheetSettings toasts={{ on: true, onChange }} />,
      )
      await user.click(cog())

      const [toasts, banner] = within(results()).getAllByRole('radio')
      expect(toasts).toHaveAccessibleName('Toasts')
      expect(banner).toHaveAccessibleName('Banner')
      expect(toasts).toHaveAttribute('aria-checked', 'true')
      expect(banner).toHaveAttribute('aria-checked', 'false')
      expect(results()).toHaveAccessibleDescription(TOASTS)
      await user.click(banner)
      expect(onChange).toHaveBeenCalledWith(false)
      expect(settings()).toBeInTheDocument()

      rerender(<SheetSettings toasts={{ on: false, onChange }} />)
      expect(
        within(results()).getByRole('radio', { name: 'Banner' }),
      ).toHaveAttribute('aria-checked', 'true')
      expect(
        within(results()).getByRole('radio', { name: 'Toasts' }),
      ).toHaveAttribute('aria-checked', 'false')
      expect(results()).toHaveAccessibleDescription(BANNER)
      await user.click(within(results()).getByRole('radio', { name: 'Toasts' }))
      expect(onChange).toHaveBeenLastCalledWith(true)
      // A segmented control, as the Actions tab's layouts are picked.
      expect(results()).toHaveClass('flex', 'rounded-lg', 'border')
      // The one chosen, small on the accent's tint, in the accent deep enough to read there.
      expect(
        within(results()).getByRole('radio', { name: 'Banner' }),
      ).toHaveClass('bg-primary/10', 'text-primary-text')
      expect(
        within(results()).getByRole('radio', { name: 'Toasts' }),
      ).not.toHaveClass('text-primary-text')
    })

    it('S2 comes after Send to the table and before the theme, captioned Roll results', async () => {
      const user = userEvent.setup()
      render(
        <SheetSettings
          send={{ on: true, onChange: jest.fn() }}
          toasts={{ on: true, onChange: jest.fn() }}
        />,
      )
      await user.click(cog())

      const send = within(settings()).getByRole('switch', {
        name: 'Send to the table',
      })
      expect(within(settings()).getAllByRole('switch')).toEqual([send])
      expect(within(settings()).queryByText('Roll toasts')).toBeNull()
      expect(within(settings()).getByText('Roll results')).toBeInTheDocument()
      const theme = within(settings()).getByRole('radiogroup', {
        name: 'Theme',
      })
      expect(send.compareDocumentPosition(results())).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      )
      expect(results().compareDocumentPosition(theme)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      )
    })

    it('S3 comes first without Send to the table, taking focus', async () => {
      const user = userEvent.setup()
      render(<SheetSettings toasts={{ on: true, onChange: jest.fn() }} />)
      await user.click(cog())

      await waitFor(() =>
        expect(
          within(results()).getByRole('radio', { name: 'Toasts' }),
        ).toHaveFocus(),
      )
    })

    it('S4 is one Tab stop, the way chosen, which takes focus as the cog opens; Tab goes on to the theme', async () => {
      const user = userEvent.setup()
      render(<SheetSettings toasts={{ on: false, onChange: jest.fn() }} />)
      await user.click(cog())

      const banner = within(results()).getByRole('radio', { name: 'Banner' })
      await waitFor(() => expect(banner).toHaveFocus())
      expect(
        within(results())
          .getAllByRole('radio')
          .map(way => [way.textContent, way.tabIndex]),
      ).toEqual([
        ['Toasts', -1],
        ['Banner', 0],
      ])
      await user.tab()
      expect(
        within(settings()).getByRole('radio', { name: 'System' }),
      ).toHaveFocus()
      await user.tab({ shift: true })
      expect(banner).toHaveFocus()
    })

    it.each([
      ['Right the other way', true, '{ArrowRight}', 'Banner'],
      ['Down the other way', true, '{ArrowDown}', 'Banner'],
      ['Right the other way, wrapping', false, '{ArrowRight}', 'Toasts'],
      ['Left the other way', false, '{ArrowLeft}', 'Toasts'],
      ['Up the other way', false, '{ArrowUp}', 'Toasts'],
      ['Left the other way, wrapping', true, '{ArrowLeft}', 'Banner'],
    ])(
      'S5 chooses with %s, and moves focus to it, saying more of it',
      async (_, initial, key, to) => {
        const user = userEvent.setup()
        const onChange = jest.fn()
        render(<Results initial={initial} onChange={onChange} />)
        await user.click(cog())
        const from = within(results()).getByRole('radio', { checked: true })
        await waitFor(() => expect(from).toHaveFocus())

        await user.keyboard(key)

        expect(onChange).toHaveBeenCalledTimes(1)
        expect(onChange).toHaveBeenCalledWith(!initial)
        const way = within(results()).getByRole('radio', { name: to })
        expect(way).toHaveFocus()
        expect(way).toHaveAttribute('aria-checked', 'true')
        expect(way.tabIndex).toBe(0)
        expect(from).toHaveAttribute('aria-checked', 'false')
        expect(from.tabIndex).toBe(-1)
        expect(results()).toHaveAccessibleDescription(
          to === 'Banner' ? BANNER : TOASTS,
        )
        expect(settings()).toBeInTheDocument()
      },
    )

    it('S6 keeps an arrow from scrolling the settings, and leaves other keys be', async () => {
      const user = userEvent.setup()
      const onChange = jest.fn()
      render(<SheetSettings toasts={{ on: true, onChange }} />)
      await user.click(cog())
      const toasts = within(results()).getByRole('radio', { name: 'Toasts' })

      // fireEvent answers false where the key's default was prevented.
      expect(fireEvent.keyDown(toasts, { key: 'ArrowDown' })).toBe(false)
      expect(onChange).toHaveBeenCalledTimes(1)
      expect(fireEvent.keyDown(toasts, { key: 'a' })).toBe(true)
      expect(onChange).toHaveBeenCalledTimes(1)
    })

    it('leaves an arrow with Alt, Ctrl or Cmd held to the browser (item 152)', async () => {
      const user = userEvent.setup()
      const onChange = jest.fn()
      render(<Results initial={true} onChange={onChange} />)
      await user.click(cog())
      const from = within(results()).getByRole('radio', { checked: true })
      await waitFor(() => expect(from).toHaveFocus())

      for (const held of ['altKey', 'ctrlKey', 'metaKey']) {
        for (const key of ['ArrowLeft', 'ArrowRight']) {
          // True: the key's default, such as Back for Alt+Left, isn't prevented.
          expect(fireEvent.keyDown(from, { key, [held]: true })).toBe(true)
        }
      }
      expect(onChange).not.toHaveBeenCalled()
      expect(from).toHaveAttribute('aria-checked', 'true')
      expect(from).toHaveFocus()
    })
  })

  describe('damage on its own, from module 0.36.0', () => {
    const HINT =
      'Damage you roll goes to your Gamemaster’s game with no attack or saving throw made there, for your Gamemaster to apply.'
    const GM_HINT =
      'Damage you roll goes to your game with no attack or saving throw made there, for you to apply.'

    it('shows only with `alone`, right after Send to the table and before Enter dice results manually, a child of it', async () => {
      const user = userEvent.setup()
      const onChange = jest.fn()
      const { rerender } = render(
        <SheetSettings
          send={{ on: true, onChange: jest.fn() }}
          manualDice={{ on: false, onChange: jest.fn() }}
        />,
      )
      await user.click(cog())
      expect(
        within(settings()).queryByRole('switch', { name: 'Damage on its own' }),
      ).toBeNull()

      rerender(
        <SheetSettings
          send={{ on: true, onChange: jest.fn() }}
          alone={{ on: false, onChange, disabled: false }}
          manualDice={{ on: false, onChange: jest.fn() }}
          toasts={{ on: true, onChange: jest.fn() }}
        />,
      )
      const send = within(settings()).getByRole('switch', {
        name: 'Send to the table',
      })
      expect(within(settings()).getAllByRole('switch')).toEqual([
        send,
        aloneSwitch(),
        manualSwitch(),
      ])
      expect(aloneSwitch()).toHaveAccessibleName('Damage on its own')
      expect(aloneSwitch()).toHaveAccessibleDescription(HINT)
      expect(aloneSwitch()).toBeEnabled()
      expect(aloneSwitch()).not.toBeChecked()
      // Set in beneath Send to the table, with no rule of its own above it.
      const box = aloneSwitch().closest('label')?.parentElement as HTMLElement
      expect(box).toHaveClass('ml-1', 'border-l', 'border-border', 'pl-4')
      expect(box).not.toHaveClass('border-t', 'pt-3')
      expect(send.closest('label')?.parentElement as HTMLElement).toHaveClass(
        'border-t',
        'pt-3',
      )

      await user.click(aloneSwitch())
      expect(onChange).toHaveBeenCalledWith(true)
      expect(settings()).toBeInTheDocument()
    })

    it('says, where the game takes its choices from module 0.41.0, that they are made as it is rolled', async () => {
      const user = userEvent.setup()
      const { rerender } = render(
        <SheetSettings
          send={{ on: true, onChange: jest.fn() }}
          alone={{
            on: true,
            onChange: jest.fn(),
            disabled: false,
            choices: true,
          }}
        />,
      )
      await user.click(cog())
      expect(aloneSwitch()).toHaveAccessibleDescription(
        `${HINT} You choose a spell’s level, a weapon’s mode and its ammunition as you roll, and whether to spend what it uses.`,
      )

      // Without them, today's words.
      rerender(
        <SheetSettings
          send={{ on: true, onChange: jest.fn() }}
          alone={{
            on: true,
            onChange: jest.fn(),
            disabled: false,
            choices: false,
          }}
        />,
      )
      expect(aloneSwitch()).toHaveAccessibleDescription(HINT)

      // And while Send to the table is off, only that it must be on first.
      rerender(
        <SheetSettings
          send={{ on: false, onChange: jest.fn() }}
          alone={{
            on: true,
            onChange: jest.fn(),
            disabled: true,
            choices: true,
          }}
        />,
      )
      expect(aloneSwitch()).toHaveAccessibleDescription(
        'Turn on Send to the table first.',
      )
    })

    it('says so in the Gamemaster’s words at their seat, with its choices', async () => {
      const user = userEvent.setup()
      render(
        <TableApiContext
          value={{
            role: 'gm',
            api: '/api/campaigns/c1/characters/a1',
            key: 'gm:c1:a1',
          }}
        >
          <SheetSettings
            send={{ on: true, onChange: jest.fn() }}
            alone={{
              on: true,
              onChange: jest.fn(),
              disabled: false,
              choices: true,
            }}
          />
        </TableApiContext>,
      )
      await user.click(cog())

      expect(aloneSwitch()).toHaveAccessibleDescription(
        `${GM_HINT} You choose a spell’s level, a weapon’s mode and its ammunition as you roll, and whether to spend what it uses.`,
      )
    })

    it("says, at the Gamemaster's seat, that they apply it", async () => {
      const user = userEvent.setup()
      render(
        <TableApiContext
          value={{
            role: 'gm',
            api: '/api/campaigns/c1/characters/a1',
            key: 'gm:c1:a1',
          }}
        >
          <SheetSettings
            send={{ on: true, onChange: jest.fn() }}
            alone={{ on: true, onChange: jest.fn(), disabled: false }}
          />
        </TableApiContext>,
      )
      await user.click(cog())

      expect(aloneSwitch()).toBeChecked()
      expect(aloneSwitch()).toHaveAccessibleDescription(GM_HINT)
    })

    it('is drawn and announced off while Send to the table is off, though it is stored on, saying why', async () => {
      const user = userEvent.setup()
      const onChange = jest.fn()
      const { rerender } = render(
        <SheetSettings
          send={{ on: false, onChange: jest.fn() }}
          alone={{ on: true, onChange, disabled: true }}
        />,
      )
      await user.click(cog())

      expect(aloneSwitch()).toBeDisabled()
      expect(aloneSwitch()).not.toBeChecked()
      expect(aloneSwitch()).toHaveAccessibleDescription(
        'Turn on Send to the table first.',
      )
      expect(aloneSwitch().closest('label')).toHaveClass(
        'cursor-not-allowed',
        'opacity-60',
      )
      expect(aloneSwitch().closest('label')).not.toHaveClass('cursor-pointer')
      expect(trackOf(aloneSwitch())).toHaveClass('bg-border')
      expect(trackOf(aloneSwitch())).not.toHaveClass('bg-primary')
      expect(trackOf(aloneSwitch()).firstElementChild).toHaveClass('left-0.5')
      await user.click(aloneSwitch())
      expect(onChange).not.toHaveBeenCalled()

      // The stored choice comes back once Send to the table is on.
      rerender(
        <SheetSettings
          send={{ on: true, onChange: jest.fn() }}
          alone={{ on: true, onChange, disabled: false }}
        />,
      )
      expect(aloneSwitch()).toBeEnabled()
      expect(aloneSwitch()).toBeChecked()
      expect(aloneSwitch()).toHaveAccessibleDescription(HINT)
      expect(aloneSwitch().closest('label')).toHaveClass('cursor-pointer')
      expect(trackOf(aloneSwitch())).toHaveClass('bg-primary')
      expect(trackOf(aloneSwitch()).firstElementChild).toHaveClass('left-4.5')
    })

    it('gives every switch a label 44 pixels tall', async () => {
      const user = userEvent.setup()
      render(
        <SheetSettings
          send={{ on: true, onChange: jest.fn() }}
          alone={{ on: false, onChange: jest.fn(), disabled: false }}
          manualDice={{ on: false, onChange: jest.fn() }}
        />,
      )
      await user.click(cog())

      const switches = within(settings()).getAllByRole('switch')
      expect(switches).toHaveLength(3)
      for (const each of switches) {
        expect(each.closest('label')).toHaveClass('min-h-11')
      }
    })
  })

  describe('Turn off Cast with no slots left (item 139)', () => {
    const LABEL = 'Turn off Cast with no slots left'
    const HINT =
      'Cast greys on a spell or feature with no spell slot left for it. Damage still goes to Foundry, and while you concentrate on a spell its later parts are free.'
    const GM_HINT =
      'Cast greys on Thorin’s spells and features with no spell slot left for them. Damage still goes to Foundry, and while Thorin concentrates on a spell its later parts are free.'
    const castOffSwitch = () =>
      within(settings()).getByRole('switch', { name: LABEL })

    it('shows only with `castOff`, after Damage on its own and before Enter dice results manually, a child of Send to the table', async () => {
      const user = userEvent.setup()
      const onChange = jest.fn()
      const shown = (castOff?: { on: boolean; disabled: boolean }) => (
        <SheetSettings
          send={{ on: true, onChange: jest.fn() }}
          alone={{ on: false, onChange: jest.fn(), disabled: false }}
          castOff={castOff && { ...castOff, onChange, name: 'Thorin' }}
          manualDice={{ on: false, onChange: jest.fn() }}
        />
      )
      const { rerender } = render(shown())
      await user.click(cog())
      expect(
        within(settings()).queryByRole('switch', { name: LABEL }),
      ).toBeNull()

      rerender(shown({ on: false, disabled: false }))
      expect(within(settings()).getAllByRole('switch')).toEqual([
        within(settings()).getByRole('switch', { name: 'Send to the table' }),
        aloneSwitch(),
        castOffSwitch(),
        manualSwitch(),
      ])
      expect(castOffSwitch()).toHaveAccessibleDescription(HINT)
      expect(castOffSwitch()).toBeEnabled()
      expect(castOffSwitch()).not.toBeChecked()
      const box = castOffSwitch().closest('label')?.parentElement as HTMLElement
      expect(box).toHaveClass('ml-1', 'border-l', 'border-border', 'pl-4')
      expect(box).not.toHaveClass('border-t', 'pt-3')
      expect(castOffSwitch().closest('label')).toHaveClass('min-h-11')

      await user.click(castOffSwitch())
      expect(onChange).toHaveBeenCalledWith(true)
      expect(settings()).toBeInTheDocument()

      rerender(shown({ on: true, disabled: false }))
      expect(castOffSwitch()).toBeChecked()
      await user.click(castOffSwitch())
      expect(onChange).toHaveBeenLastCalledWith(false)
    })

    it('is drawn and announced off while Send to the table is off, though it is stored on, saying why', async () => {
      const user = userEvent.setup()
      const onChange = jest.fn()
      render(
        <SheetSettings
          send={{ on: false, onChange: jest.fn() }}
          castOff={{ on: true, onChange, disabled: true, name: 'Thorin' }}
        />,
      )
      await user.click(cog())

      expect(castOffSwitch()).toBeDisabled()
      expect(castOffSwitch()).not.toBeChecked()
      expect(castOffSwitch()).toHaveAccessibleDescription(
        'Turn on Send to the table first.',
      )
      expect(castOffSwitch().closest('label')).toHaveClass(
        'cursor-not-allowed',
        'opacity-60',
      )
      await user.click(castOffSwitch())
      expect(onChange).not.toHaveBeenCalled()
    })

    it.each([
      ['the player’s', undefined, HINT],
      [
        'the Gamemaster’s, naming the character',
        {
          role: 'gm',
          api: '/api/campaigns/c1/characters/a1',
          key: 'gm:c1:a1',
        } as const,
        GM_HINT,
      ],
    ] as const)('says %s hint', async (_name, seat, hint) => {
      const user = userEvent.setup()
      const node = (
        <SheetSettings
          send={{ on: true, onChange: jest.fn() }}
          castOff={{
            on: false,
            onChange: jest.fn(),
            disabled: false,
            name: 'Thorin',
          }}
        />
      )
      render(
        seat ? <TableApiContext value={seat}>{node}</TableApiContext> : node,
      )
      await user.click(cog())

      expect(castOffSwitch()).toHaveAccessibleDescription(hint)
    })
  })

  describe('favorites on the Character tab (v0.44)', () => {
    const LABEL = 'Favorites on the Character tab'

    /** The switch for the Character tab's favorites, among the settings. */
    const favoritesSwitch = () =>
      within(settings()).getByRole('switch', { name: LABEL })

    it('shows only with `characterFavorites`, a switch described by its hint, staying open as it turns', async () => {
      const user = userEvent.setup()
      const onChange = jest.fn()
      const { rerender } = render(<SheetSettings />)
      await user.click(cog())
      expect(
        within(settings()).queryByRole('switch', { name: LABEL }),
      ).toBeNull()

      rerender(<SheetSettings characterFavorites={{ on: false, onChange }} />)
      expect(favoritesSwitch()).not.toBeChecked()
      expect(favoritesSwitch()).toHaveAccessibleDescription(
        'Shows the character’s favorites between Skills and Traits.',
      )
      await user.click(favoritesSwitch())
      expect(onChange).toHaveBeenLastCalledWith(true)
      expect(settings()).toBeInTheDocument()

      rerender(<SheetSettings characterFavorites={{ on: true, onChange }} />)
      expect(favoritesSwitch()).toBeChecked()
      await user.click(favoritesSwitch())
      expect(onChange).toHaveBeenLastCalledWith(false)
      expect(onChange).toHaveBeenCalledTimes(2)
    })

    it('comes after the theme and before the Actions layout, Send to the table still taking focus', async () => {
      const user = userEvent.setup()
      render(
        <SheetSettings
          send={{ on: true, onChange: jest.fn() }}
          characterFavorites={{ on: false, onChange: jest.fn() }}
          layouts={{
            offered: LAYOUTS.filter(({ id }) => id !== 'columns'),
            layout: 'list',
            choose: jest.fn(),
          }}
        />,
      )
      await user.click(cog())

      const send = within(settings()).getByRole('switch', {
        name: 'Send to the table',
      })
      await waitFor(() => expect(send).toHaveFocus())
      const theme = within(settings()).getByRole('radiogroup', {
        name: 'Theme',
      })
      expect(theme.compareDocumentPosition(favoritesSwitch())).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      )
      expect(
        favoritesSwitch().compareDocumentPosition(
          within(settings()).getByRole('radiogroup', {
            name: 'Actions layout',
          }),
        ),
      ).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    })
  })

  describe('Configure Magical Cookbook (round 0.39.0)', () => {
    it('is offered with `cookbook` alone, last among the settings, so the first still takes focus', async () => {
      const user = userEvent.setup()
      const { rerender } = render(
        <SheetSettings send={{ on: true, onChange: jest.fn() }} />,
      )
      await user.click(cog())
      expect(
        within(settings()).queryByRole('button', {
          name: 'Configure Magical Cookbook',
        }),
      ).toBeNull()

      rerender(
        <SheetSettings
          send={{ on: true, onChange: jest.fn() }}
          layouts={{
            offered: LAYOUTS.filter(({ id }) => id !== 'columns'),
            layout: 'list',
            choose: jest.fn(),
          }}
          cookbook={{ onOpen: jest.fn() }}
        />,
      )
      const item = within(settings()).getByRole('button', {
        name: 'Configure Magical Cookbook',
      })
      expect(item).toHaveAttribute('aria-haspopup', 'dialog')
      expect(item).toHaveClass('min-h-11')
      // After the Actions layout, and before Help, the settings' last.
      const layout = within(settings()).getByRole('radiogroup', {
        name: 'Actions layout',
      })
      const help = within(settings()).getByRole('group', { name: 'Help' })
      expect(layout.compareDocumentPosition(item)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      )
      expect(item.compareDocumentPosition(help)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      )
      await user.keyboard('{Escape}')
      await user.click(cog())
      await waitFor(() =>
        expect(
          within(settings()).getByRole('switch', { name: 'Send to the table' }),
        ).toHaveFocus(),
      )
    })

    it('gives the cog focus, closes the settings, then opens the book', async () => {
      const user = userEvent.setup()
      const onOpenChange = jest.fn()
      const focused: unknown[] = []
      const onOpen = jest.fn(() => {
        // The cog has focus, and the settings have been told to close already, as it opens.
        focused.push(document.activeElement, onOpenChange.mock.lastCall)
      })
      render(
        <SheetSettings cookbook={{ onOpen }} onOpenChange={onOpenChange} />,
      )
      await user.click(cog())
      expect(onOpenChange).toHaveBeenLastCalledWith(true)
      await user.click(
        within(settings()).getByRole('button', {
          name: 'Configure Magical Cookbook',
        }),
      )
      expect(onOpen).toHaveBeenCalledTimes(1)
      expect(focused).toEqual([cog(), [false]])
      expect(screen.queryByRole('dialog', { name: 'Settings' })).toBeNull()
      expect(onOpenChange).toHaveBeenLastCalledWith(false)
      expect(cog()).toHaveFocus()
    })

    it('tells its owner as it opens and closes, whether or not the book is offered', async () => {
      const user = userEvent.setup()
      const onOpenChange = jest.fn()
      render(<SheetSettings onOpenChange={onOpenChange} />)
      await user.click(cog())
      expect(onOpenChange.mock.calls).toEqual([[true]])
      await user.keyboard('{Escape}')
      expect(onOpenChange.mock.calls).toEqual([[true], [false]])
      await user.click(cog())
      await user.click(cog())
      expect(onOpenChange.mock.calls).toEqual([
        [true],
        [false],
        [true],
        [false],
      ])
    })
  })

  describe('Give back, at a character lent to the player (item 107)', () => {
    it('says the loan with its button, above Configure Magical Cookbook, so the first setting still takes focus', async () => {
      const user = userEvent.setup()
      const { rerender } = render(
        <SheetSettings send={{ on: true, onChange: jest.fn() }} />,
      )
      await user.click(cog())
      expect(
        within(settings()).queryByText('Thorin is lent to you.'),
      ).toBeNull()
      expect(
        within(settings()).queryByRole('button', { name: /Give back/ }),
      ).toBeNull()

      rerender(
        <SheetSettings
          send={{ on: true, onChange: jest.fn() }}
          layouts={{
            offered: LAYOUTS.filter(({ id }) => id !== 'columns'),
            layout: 'list',
            choose: jest.fn(),
          }}
          cookbook={{ onOpen: jest.fn() }}
          loan={loan()}
        />,
      )
      const line = within(settings()).getByText('Thorin is lent to you.')
      const button = within(settings()).getByRole('button', {
        name: 'Give back Thorin',
      })
      expect(button).toHaveAttribute('aria-haspopup', 'dialog')
      expect(button).toHaveAccessibleDescription('Thorin is lent to you.')
      expect(button).toHaveClass('min-h-11')
      // After the Actions layout, the line then its button, then the cookbook's.
      const layout = within(settings()).getByRole('radiogroup', {
        name: 'Actions layout',
      })
      const cookbook = within(settings()).getByRole('button', {
        name: 'Configure Magical Cookbook',
      })
      expect(layout.compareDocumentPosition(line)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      )
      expect(line.compareDocumentPosition(button)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      )
      expect(button.compareDocumentPosition(cookbook)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      )
      // One block, its rule above the line, with no rule between Give back and the cookbook's.
      const block = cookbook.parentElement as HTMLElement
      expect([...block.children]).toEqual([line, button, cookbook])
      expect(block).toHaveClass(
        'flex',
        'flex-col',
        'gap-1',
        'border-t',
        'border-border',
        'pt-3',
      )
      await user.keyboard('{Escape}')
      await user.click(cog())
      await waitFor(() =>
        expect(
          within(settings()).getByRole('switch', { name: 'Send to the table' }),
        ).toHaveFocus(),
      )
    })

    it('gives the cog focus, closes the settings, then asks', async () => {
      const user = userEvent.setup()
      const onOpenChange = jest.fn()
      const focused: unknown[] = []
      const onOpen = jest.fn(() => {
        // The cog has focus, and the settings have been told to close already, as it asks.
        focused.push(document.activeElement, onOpenChange.mock.lastCall)
      })
      render(<SheetSettings loan={loan(onOpen)} onOpenChange={onOpenChange} />)
      await user.click(cog())
      await user.click(
        within(settings()).getByRole('button', { name: 'Give back Thorin' }),
      )
      expect(onOpen).toHaveBeenCalledTimes(1)
      expect(focused).toEqual([cog(), [false]])
      expect(screen.queryByRole('dialog', { name: 'Settings' })).toBeNull()
      expect(cog()).toHaveFocus()
    })
  })

  describe('Help (round 0.39.0)', () => {
    it.each<[string, TableSeat | undefined]>([
      ['a player’s', undefined],
      [
        'the Gamemaster’s',
        { role: 'gm', api: '/api/campaigns/c1/characters/a1', key: 'gm:c1:a1' },
      ],
    ])(
      'ends %s cog with Report a bug and Request a feature, each opening its form in a new tab',
      async (_whose, seat) => {
        const user = userEvent.setup()
        render(
          <TableApiContext value={seat}>
            <SheetSettings
              send={{ on: true, onChange: jest.fn() }}
              cookbook={seat ? undefined : { onOpen: jest.fn() }}
            />
          </TableApiContext>,
        )
        await user.click(cog())
        const help = within(settings()).getByRole('group', { name: 'Help' })
        // Last of all.
        expect(settings().lastElementChild).toBe(help)
        expect(
          within(help)
            .getAllByRole('link')
            .map(link => [
              link.textContent,
              link.getAttribute('href'),
              link.getAttribute('target'),
            ]),
        ).toEqual([
          [
            'Report a bug (opens in a new tab)',
            'https://github.com/lambersond/sending-stone-player/issues/new?template=bug_report.yml',
            '_blank',
          ],
          [
            'Request a feature (opens in a new tab)',
            'https://github.com/lambersond/sending-stone-player/issues/new?template=feature_request.yml',
            '_blank',
          ],
        ])
        // The first setting still takes focus.
        await waitFor(() =>
          expect(
            within(settings()).getByRole('switch', {
              name: 'Send to the table',
            }),
          ).toHaveFocus(),
        )
      },
    )
  })
  describe('How to use Sending Stone (ROADMAP item 12)', () => {
    it('comes first in Help where the page has Help, closing the settings and opening it from the cog', async () => {
      const user = userEvent.setup()
      const focused: unknown[] = []
      const showHelp = jest.fn(() => focused.push(document.activeElement))
      render(
        <ShowHelpContext value={showHelp}>
          <SheetSettings send={{ on: true, onChange: jest.fn() }} />
        </ShowHelpContext>,
      )
      await user.click(cog())
      const help = within(settings()).getByRole('group', { name: 'Help' })
      const entries = [
        ...within(help).getAllByRole('button'),
        ...within(help).getAllByRole('link'),
      ].map(entry => entry.textContent)
      expect(entries).toEqual([
        'How to use Sending Stone',
        'Report a bug (opens in a new tab)',
        'Request a feature (opens in a new tab)',
      ])

      await user.click(
        within(help).getByRole('button', { name: 'How to use Sending Stone' }),
      )
      // Opened with the cog to go back to, which has focus already, as the settings close.
      expect(showHelp).toHaveBeenCalledWith(cog())
      expect(focused).toEqual([cog()])
      expect(screen.queryByRole('dialog', { name: 'Settings' })).toBeNull()
    })

    it('is not there where no page provides Help', async () => {
      const user = userEvent.setup()
      render(<SheetSettings />)
      await user.click(cog())
      expect(
        within(settings()).queryByRole('button', {
          name: 'How to use Sending Stone',
        }),
      ).toBeNull()
    })
  })
})
