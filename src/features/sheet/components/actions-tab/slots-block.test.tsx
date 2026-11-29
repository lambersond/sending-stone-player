import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Charging } from '../charging/charging'
import { SlotsBlock } from './slots-block'
import type { ChargeActions } from '../charging/types'
import type { SheetSpellSection } from '@/types/sending-stone'

// The Actions tab's Spell slots box (v0.55): its rows, its dots where the game takes them, and its
// fold, kept for the character on this device.

const spellbook: SheetSpellSection[] = [
  { id: 'spell0', label: 'Cantrips', slots: null, spells: [] },
  {
    id: 'pact',
    label: 'Pact Magic — 3rd Level',
    slots: { value: 1, max: 2, level: 3 },
    spells: [],
  },
  {
    id: 'spell1',
    label: '1st Level',
    slots: { value: 3, max: 4, level: 1 },
    spells: [],
  },
  {
    id: 'spell2',
    label: '2nd Level',
    slots: { value: 0, max: 0, level: 2 },
    spells: [],
  },
]

const renderBlock = ({
  characterId = 'char-1',
  book = spellbook,
  charging,
}: {
  characterId?: string
  book?: SheetSpellSection[]
  charging?: ChargeActions
} = {}) => {
  const block = <SlotsBlock characterId={characterId} spellbook={book} />
  return render(
    charging ? <Charging actions={charging}>{block}</Charging> : block,
  )
}

describe('components/character-sheet/actions-tab/slots-block', () => {
  afterEach(() => localStorage.clear())

  it('shows nothing for a character with no slots', () => {
    const { container } = renderBlock({
      book: [spellbook[0], spellbook[3]],
    })
    expect(container).toBeEmptyDOMElement()
  })

  it('lists each pool, in the spellbook’s order, its dots buttons named to spend or restore where the game takes them', () => {
    renderBlock({ charging: { slot: jest.fn() } })
    const box = screen.getByRole('region', { name: 'Spell slots' })
    expect(
      within(box)
        .getAllByRole('listitem')
        .map(row => row.firstChild?.textContent),
    ).toEqual(['Pact Magic — 3rd Level', '1st Level'])
    expect(
      within(
        within(box).getByRole('group', {
          name: 'Pact Magic slots (3rd level)',
        }),
      )
        .getAllByRole('button')
        .map(dot => dot.getAttribute('aria-label')),
    ).toEqual([
      'Spend a pact slot (3rd level), 1 of 2 left',
      'Restore a pact slot (3rd level), 1 of 2 left',
    ])
  })

  it('keeps every row’s dots, a wrapped line of them too, at its right, so the counts line up', () => {
    renderBlock({ charging: { slot: jest.fn() } })
    const groups = within(
      screen.getByRole('region', { name: 'Spell slots' }),
    ).getAllByRole('group')
    expect(groups.map(group => group.getAttribute('aria-label'))).toEqual([
      'Pact Magic slots (3rd level)',
      '1st-level spell slots',
    ])
    for (const group of groups) expect(group).toHaveClass('justify-end')
  })

  it('shows the count only where the game takes no slots from here', () => {
    renderBlock()
    const box = screen.getByRole('region', { name: 'Spell slots' })
    expect(
      within(box).queryAllByRole('button', { name: /^(Spend|Restore)/ }),
    ).toEqual([])
    expect(within(box).getByText('3 of 4 spell slots left')).toBeInTheDocument()
  })

  it('folds away, and stays folded for that character alone', async () => {
    const user = userEvent.setup()
    renderBlock()
    const heading = screen.getByRole('button', { name: 'Spell slots' })
    expect(heading).toHaveAttribute('aria-expanded', 'true')
    await user.click(heading)
    expect(heading).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()

    cleanup()
    renderBlock()
    expect(screen.getByRole('button', { name: 'Spell slots' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    cleanup()
    renderBlock({ characterId: 'char-2' })
    expect(screen.getByRole('button', { name: 'Spell slots' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })

  it('keeps its fold under a key of its own, leaving the Favorites strip’s open', async () => {
    const user = userEvent.setup()
    renderBlock()
    await user.click(screen.getByRole('button', { name: 'Spell slots' }))
    expect(localStorage.getItem('sending-stone:spell-slots-shown:char-1')).toBe(
      'closed',
    )
    expect(
      localStorage.getItem('sending-stone:favorites-shown:char-1'),
    ).toBeNull()
  })

  it('opens again from its heading, and stays open', async () => {
    const user = userEvent.setup()
    renderBlock()
    await user.click(screen.getByRole('button', { name: 'Spell slots' }))
    await user.click(screen.getByRole('button', { name: 'Spell slots' }))
    expect(screen.getAllByRole('listitem')).toHaveLength(2)

    cleanup()
    renderBlock()
    expect(screen.getByRole('button', { name: 'Spell slots' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })
})
