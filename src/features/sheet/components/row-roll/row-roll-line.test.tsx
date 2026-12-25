import { useRef, useState, type ReactNode } from 'react'
import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RowRollContext } from './context'
import { RowRollLine } from './row-roll-line'
import { tellSizes } from '@/mocks/page-foot'
import type { PressedRow, RowRoll, RowRolls } from './types'
import type { DueDamage } from '@/features/rolling/types'
import type { LocalDamage, TableRollState } from '@/types/roll'

/** What the game says it will roll of the healing, its kinds to choose from if any. */
const due = (...types: string[]): DueDamage['damage'] => ({
  critical: false,
  healing: true,
  plannable: true,
  rolls: [
    {
      formula: '1d4 + 4',
      type: 'temphp',
      dice: [{ faces: 4, number: 1 }],
      ...(types.length > 0 && {
        types: types.map(label => ({ key: label.toLowerCase(), label })),
      }),
    },
  ],
})

/** False Life, cast: its healing owed, unless told. */
const cast = (fields: Partial<TableRollState> = {}): RowRoll => ({
  use: { kind: 'use', id: 'u1', label: 'False Life', spell: true, at: 0 },
  state: {
    status: 'done',
    visible: true,
    requestId: 'req-1',
    source: { item: 'false-life', activity: 'ward' },
    damage: due(),
    offer: true,
    ...fields,
  },
})

/** Its healing, rolled. */
const rolled: LocalDamage = {
  kind: 'damage',
  id: 'd1',
  label: 'False Life healing',
  total: 7,
  critical: false,
  healing: true,
  parts: [],
  at: 0,
}

/**
 * A row, its name the one pressed: that, its last use's line until it's closed or gone, beneath so
 * many rolls it keeps, and something else to focus.
 */
function Row({
  last,
  part,
  above,
  gone = false,
  children,
  ...rolls
}: Readonly<
  {
    last: RowRoll
    part?: string
    above?: number
    gone?: boolean
    children?: ReactNode
  } & Partial<RowRolls>
>) {
  const [closed, setClosed] = useState(false)
  const nameRef = useRef<HTMLButtonElement>(null)
  const pressed = useRef<PressedRow>(null)
  return (
    <RowRollContext
      value={{
        later: [],
        closed: new Set(),
        onClose: () => setClosed(true),
        rollDue: jest.fn(),
        takesDamage: true,
        pressed,
        ...rolls,
      }}
    >
      <button
        ref={name => {
          nameRef.current = name
          pressed.current = name && { name, at: name.getBoundingClientRect() }
        }}
        type='button'
      >
        Name
      </button>
      {!closed && !gone && (
        <RowRollLine used={{ last, part }} nameRef={nameRef} above={above} />
      )}
      <button type='button'>Elsewhere</button>
      {children}
    </RowRollContext>
  )
}

/** Its healing on its way, and that made. */
const rolling: RowRoll = {
  ...cast({ damaged: true }),
  after: { state: { status: 'sending' } },
}
const made: RowRoll = {
  ...cast({ damaged: true }),
  after: { state: { status: 'done' }, damage: rolled },
}

const line = () => document.querySelector('[data-row-roll]')
const words = () => line()?.querySelector('p > span')
const button = (name: string) => screen.getByRole('button', { name })
/**
 * The row laid out in a page 773 pixels tall: its name 685 down it, and its line 48 more, and 40
 * more for each roll kept above it; that 78 tall with a button beneath its words, else 40, or as
 * tall as it's kept.
 */
const laidOut = (page: HTMLElement, above = () => 0) => {
  const own = line() as HTMLElement
  Object.defineProperty(own, 'offsetHeight', {
    get: () =>
      within(own).queryByRole('button', { name: /^Roll/ })
        ? 78
        : Number.parseInt(own.style.minHeight) || 40,
  })
  const at = (y: number, height: number) =>
    DOMRect.fromRect({ y: y - page.scrollTop, height })
  page.getBoundingClientRect = () => DOMRect.fromRect({ height: 773 })
  button('Name').getBoundingClientRect = () => at(685, 48)
  own.getBoundingClientRect = () => at(733 + 40 * above(), own.offsetHeight)
}
/** Once the page has settled: the microtask focus waits for has run. */
const settled = () => act(async () => {})

const Observer = globalThis.ResizeObserver
afterEach(() => {
  globalThis.ResizeObserver = Observer
})

describe('features/sheet/components/row-roll/row-roll-line', () => {
  it('offers what the use still owes, named for it, and rolls that', async () => {
    const user = userEvent.setup()
    const rollDue = jest.fn()
    render(<Row last={cast()} rollDue={rollDue} />)

    // Said aloud by its toast and the banner already, never here too.
    expect(screen.queryByRole('status')).toBeNull()
    expect(line()?.closest('[aria-live]')).toBeNull()
    const roll = button('Roll healing for False Life')
    expect(roll).toHaveTextContent(/^Roll healing$/)
    await user.click(roll)
    expect(rollDue).toHaveBeenCalledTimes(1)
    expect(rollDue).toHaveBeenCalledWith('False Life', {
      use: 'req-1',
      damage: due(),
    })
  })

  it('offers each kind there is to choose from, named for it', async () => {
    const user = userEvent.setup()
    const rollDue = jest.fn()
    render(
      <Row
        last={cast({ damage: due('Healing', 'Temporary'), offer: undefined })}
        rollDue={rollDue}
      />,
    )

    await user.click(button('Roll Temporary for False Life'))
    expect(rollDue).toHaveBeenCalledWith(
      'False Life',
      expect.objectContaining({ use: 'req-1' }),
      'temporary',
    )
    expect(button('Roll Healing for False Life')).toBeInTheDocument()
  })

  it('offers nothing where the pane rolls none, and names the part that was used', () => {
    render(<Row last={cast()} rollDue={undefined} part='Bonus Hex Damage' />)
    expect(
      within(line() as HTMLElement)
        .getAllByRole('button')
        .map(each => each.getAttribute('aria-label')),
    ).toEqual(['Close False Life’s result'])
    // "At the table" is kept whole, by the spaces it's written with.
    expect(line()?.textContent).toMatch(
      /^Bonus Hex Damage: Cast at\u00A0the\u00A0table/,
    )
  })

  it.each([
    ['what the game turned down, while it takes any', false, true, true],
    [
      'nothing of it while it takes none, as it would be the player’s alone',
      false,
      false,
      false,
    ],
    ['what the tray offers, whatever the game takes', true, false, true],
  ])('offers %s', (_, offer, takesDamage, offered) => {
    const last = offer
      ? cast()
      : {
          ...cast({ offer: undefined }),
          after: { state: { status: 'refused' as const }, damage: rolled },
        }
    render(<Row last={last} takesDamage={takesDamage} />)
    expect(
      screen.queryAllByRole('button', { name: 'Roll healing for False Life' }),
    ).toHaveLength(offered ? 1 : 0)
  })

  it('outlines its button on a refusal’s tint, for its words to read', () => {
    const { rerender } = render(<Row last={cast()} />)
    expect(button('Roll healing for False Life')).toHaveClass('bg-primary/10')

    // Rolled, and turned down there: still owed, on the warning's colour.
    const after = { state: { status: 'refused' as const }, damage: rolled }
    rerender(<Row last={{ ...cast(), after }} />)
    expect(line()).toHaveClass('bg-warning/10')
    expect(button('Roll healing for False Life')).toHaveClass('bg-card')
  })

  it('breaks a name too long for the row, rather than widen it', () => {
    render(<Row last={cast()} part='Donaudampfschifffahrt' />)
    expect(screen.getByText('Donaudampfschifffahrt:')).toHaveClass(
      'min-w-0',
      'wrap-anywhere',
    )
  })

  it('is cut short at two lines on its way, never where it says why something was turned down', () => {
    const { rerender } = render(<Row last={cast({ status: 'sending' })} />)
    expect(words()).toHaveClass('line-clamp-2')
    rerender(<Row last={cast({ status: 'refused', reason: 'off' })} />)
    expect(words()).not.toHaveClass('line-clamp-2')
  })

  it('breaks what it came to with the rest of its words, never as a box of its own', () => {
    const state = { status: 'done' as const, visible: true, total: 7 }
    const after = { state, damage: rolled }
    render(<Row last={{ ...cast({ damaged: true }), after }} />)
    expect(screen.getByText('7')).not.toHaveClass('inline-block')
  })

  // ROADMAP item 192: a second press where its button was would meet the row beneath.
  it('stays as tall as it was with its button until its roll is made', () => {
    const { container, rerender } = render(<Row last={cast()} />)
    laidOut(container)
    const heights = [cast(), rolling, made].map(last => {
      rerender(<Row last={last} />)
      return (line() as HTMLElement).offsetHeight
    })
    expect(heights).toEqual([78, 78, 40])
  })

  it('has the page scrolled by its own height, not the one it kept, as another of its spell’s rolls comes in once its is made', () => {
    tellSizes()
    const page = document.createElement('div')
    page.dataset.scroller = ''
    document.body.append(page)
    let kept = 0
    const row = (last: RowRoll) => <Row last={last} above={kept} />
    const { rerender } = render(row(cast()), { container: page })
    laidOut(page, () => kept)
    const scrolled = [cast(), rolling, made].map((last, index) => {
      kept = [1, 1, 2][index]
      rerender(row(last))
      return page.scrollTop
    })
    expect(scrolled).toEqual([78, 78, 80])
  })

  it('hands focus to the row’s name as × closes it', async () => {
    const user = userEvent.setup()
    render(<Row last={cast()} />)
    await user.click(button('Close False Life’s result'))
    await settled()

    expect(line()).toBeNull()
    expect(button('Name')).toHaveFocus()
  })

  it('hands focus to the row’s name as its button goes with focus on it, the line still there', async () => {
    const { rerender } = render(<Row last={cast()} />)
    button('Roll healing for False Life').focus()
    rerender(<Row last={cast({ damaged: true })} />)
    await settled()

    expect(screen.queryByRole('button', { name: /^Roll/ })).toBeNull()
    expect(line()).toBeInTheDocument()
    expect(button('Name')).toHaveFocus()
  })

  it('hands focus to the row’s name as what’s owed is rolled from its button’s menu', async () => {
    const user = userEvent.setup()
    function Owing() {
      const [last, setLast] = useState(cast())
      return (
        <Row
          last={last}
          modifies
          rollDue={() => setLast(cast({ damaged: true }))}
        />
      )
    }
    render(<Owing />)
    await user.pointer({
      keys: '[MouseRight]',
      target: button('Roll healing for False Life'),
    })
    await user.click(
      await screen.findByRole('menuitem', { name: 'Roll maximum healing' }),
    )
    await settled()

    expect(screen.queryByRole('button', { name: /^Roll/ })).toBeNull()
    expect(button('Name')).toHaveFocus()
  })

  it('leaves focus where the player has it as the button and the line go', async () => {
    const { rerender } = render(<Row last={cast()} />)
    button('Elsewhere').focus()
    rerender(<Row last={cast({ damaged: true })} />)
    await settled()
    expect(button('Elsewhere')).toHaveFocus()

    // Nor where something else took it as they went.
    button('Close False Life’s result').focus()
    rerender(
      <Row gone last={cast({ damaged: true })}>
        <input autoFocus aria-label='Taker' />
      </Row>,
    )
    await settled()
    expect(screen.getByRole('textbox', { name: 'Taker' })).toHaveFocus()
  })

  it('leaves the row’s name alone as what has focus elsewhere goes with the line', async () => {
    const toast = <button type='button'>Roll, in its toast</button>
    const { rerender } = render(<Row last={cast()}>{toast}</Row>)
    button('Roll, in its toast').focus()
    rerender(<Row gone last={cast()} />)
    await settled()
    expect(document.body).toHaveFocus()
  })
})
