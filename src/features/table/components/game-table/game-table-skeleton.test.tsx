import { render, within } from '@testing-library/react'
import { GameTableSkeleton } from './game-table-skeleton'
import { Skeleton } from '@/components/skeleton/skeleton'
import { AlsoPlaying } from '@/features/loans/components/also-playing/also-playing'
import { ALSO_PLAYING_BOX } from '@/features/loans/constants'
import { CharacterSheet } from '@/features/sheet/components/character-sheet/character-sheet'
import { GmNote } from '@/features/table/components/gm-note/gm-note'
import { TableHeader } from '@/features/table/components/table-header/table-header'
import { TABLE_HEADER_BAR } from '@/features/table/constants'
import { fakeFullscreen } from '@/mocks/fullscreen'
import { characterSheet } from '@/mocks/sending-stone'
import { tableViewOf } from '@/mocks/switches'
import { toTableSheet } from '@/utils/table-view'

// The table's skeleton (v0.48.0) draws the Character tab's top in the sheet's own boxes, so that
// nothing moves as the sheet takes its place: here, box for box, against the sheet of a character
// with one size of hit die and no conditions, as most have.

/** The sheet's Character tab, Thorin's, with his fighter's d10s and no conditions. */
const renderSheet = () =>
  render(
    <CharacterSheet
      name='Thorin Oakenshield'
      sheet={toTableSheet(
        characterSheet({
          classes: [
            {
              name: 'Fighter',
              levels: 5,
              subclass: 'Champion',
              hitDice: { die: 'd10', value: 3, max: 5 },
            },
          ],
        }),
        'https://my-game.forge-vtt.com',
      )}
      onRoll={jest.fn()}
    />,
  ).container

/** The classes of each of an element's children. */
const childClasses = (element: Element) =>
  [...element.children].map(child => child.getAttribute('class'))

/** The skeleton's one box with exactly an element's classes. */
const drawnIn = (skeleton: Element, element: Element) => {
  const found = [...skeleton.querySelectorAll('*')].filter(
    box => box.getAttribute('class') === element.getAttribute('class'),
  )
  expect(found).toHaveLength(1)
  return found[0]
}

/**
 * An element's classes, in order, but those of its look that a pattern names, which neither its
 * size nor its place depends on.
 */
const classesBut = (element: Element, look: RegExp) =>
  [...element.classList].filter(name => !look.test(name)).toSorted()

/** A header button's look: its corners, its colours and how they change as it's hovered. */
const BUTTON_LOOK = /^(rounded-|text-text-|transition-|hover:)/

/**
 * An ability's check's or save's look: its colours, how they change as it's hovered, and how it
 * answers a long press, as a roll's button does.
 */
const PART_LOOK =
  /^(transition-|hover:|focus-visible:|bg-|select-|touch-|\[-webkit-touch-callout)/

it("draws the sheet's card, its six tiles and the abilities in the sheet's own boxes, tile for tile", () => {
  const sheet = renderSheet()
  const skeleton = render(
    <GameTableSkeleton name='Thorin Oakenshield' />,
  ).container
  const drawn = (element: Element) => drawnIn(skeleton, element)

  // The card: who the character is, then its tiles, with no row of conditions between them; the
  // tiles its hit points and hit dice a pair, then armor class, proficiency, initiative and speed.
  const card = sheet.querySelector('header') as HTMLElement
  expect(childClasses(drawn(card))).toEqual(childClasses(card))
  const tiles = card.querySelector('dl') as HTMLElement
  expect(childClasses(drawn(tiles))).toEqual(childClasses(tiles))
  expect(tiles.children).toHaveLength(6)

  // The abilities, their six tiles, and in each its check over its save.
  const section = within(sheet).getByRole('region', { name: 'Abilities' })
  drawn(section)
  const abilities = section.querySelector('ul') as HTMLElement
  const drawnAbilities = drawn(abilities)
  expect(childClasses(drawnAbilities)).toEqual(childClasses(abilities))
  // Each part of a tile with exactly the sheet's classes, both ways, but for its look's (as it's
  // hovered, focused, pressed long or marked for a beast), which its size and place don't need.
  const [tile] = abilities.children
  const [drawnTile] = drawnAbilities.children
  expect(drawnTile.children).toHaveLength(tile.children.length)
  for (const [index, part] of [...drawnTile.children].entries()) {
    expect(classesBut(part, PART_LOOK)).toEqual(
      classesBut(tile.children[index], PART_LOOK),
    )
  }
})

describe('the header', () => {
  let fullscreen: ReturnType<typeof fakeFullscreen>
  beforeEach(() => {
    fullscreen = fakeFullscreen()
  })
  afterEach(() => fullscreen.restore())

  it.each([
    ["player's", false, false],
    ["Gamemaster's", true, false],
    ["guest's, at a character lent to them (item 107),", false, true],
  ])(
    "draws the header in TableHeader's own boxes at the %s seat, its buttons' among them",
    (_, gm, lent) => {
      const header = render(
        <TableHeader
          ref={null}
          character={{
            id: 'char-1',
            name: 'Thorin Oakenshield',
            gameUrl: 'https://my-game.forge-vtt.com',
            campaignTitle: 'The Lonely Mountain',
            campaignId: 'c1',
            actorId: 'thorin',
          }}
          gm={gm}
          lent={lent}
          playing
          view={tableViewOf()}
          tab='character'
          connection='live'
          onHelp={jest.fn()}
          deleteCharacter={gm || lent ? undefined : jest.fn()}
        />,
      ).container.querySelector('header')!
      const skeleton = render(
        <GameTableSkeleton name='Thorin Oakenshield' gm={gm} lent={lent} />,
      ).container

      // Its two rows: back and the name, then the buttons.
      const bar = drawnIn(skeleton, header)
      expect(childClasses(bar)).toEqual(childClasses(header))
      const [lead, buttons] = header.children
      const [drawnLead, drawnButtons] = bar.children
      // The name's row: the name alone, or at the Gamemaster's seat and a lent character's the
      // name and its pill, the pill's word the header's.
      const row = lead.querySelector('h1')!.closest('.overflow-hidden')!
      const drawnRow = drawnIn(skeleton, row)
      expect(childClasses(drawnRow)).toEqual(childClasses(row))
      if (gm || lent) {
        expect(childClasses(drawnRow.firstElementChild!)).toEqual(
          childClasses(row.firstElementChild!),
        )
        expect(drawnRow.firstElementChild).toHaveTextContent(
          gm ? /^Thorin OakenshieldGM$/ : /^Thorin OakenshieldLent$/,
        )
      }
      // Each button, back among them, in its slot's box exactly, but for the button's look; and
      // its glyph the size of the slot's block exactly, but for the block's look, the shimmer and
      // its corners, and the names lucide gives its icons.
      const controls = [
        lead.querySelector('a')!,
        ...buttons.querySelectorAll('button'),
      ]
      const slots = [
        drawnLead.firstElementChild!,
        ...[...drawnButtons.children].slice(1),
      ]
      expect(controls).toHaveLength(gm || lent ? 3 : 4)
      expect(slots).toHaveLength(controls.length)
      const blockLook = new Set(
        render(<Skeleton />).container.firstElementChild!.classList,
      )
      for (const [index, slot] of slots.entries()) {
        const control = controls[index]
        expect([...slot.classList].toSorted()).toEqual(
          classesBut(control, BUTTON_LOOK),
        )
        const glyph = classesBut(slot.firstElementChild!, /^rounded-/)
        expect(glyph.filter(name => !blockLook.has(name))).toEqual(
          classesBut(control.querySelector('svg')!, /^lucide/),
        )
      }
    },
  )
})

describe("the Gamemaster's note", () => {
  it("is drawn under the header at the Gamemaster's seat, in GmNote's box, with its words as they'll wrap while the game makes the rolls", () => {
    const note = render(<GmNote name='Thorin Oakenshield' rolls='made' />)
      .container.firstElementChild!
    const skeleton = render(
      <GameTableSkeleton name='Thorin Oakenshield' gm />,
    ).container

    const drawn = within(skeleton).getByText(
      "You're at Thorin Oakenshield's sheet as the Gamemaster.",
    )
    expect(drawn.previousElementSibling).toHaveTextContent(
      /^Thorin OakenshieldGM$/,
    )
    expect(drawn.nextElementSibling).toBe(
      within(skeleton).getByText('Thorin Oakenshield').closest('.flex-col')!
        .lastElementChild,
    )
    // GmNote's box exactly, but for its colours, the game's answer in GmNote's and the page's in
    // the skeleton's; its words GmNote's, the rest of them unseen.
    const colours = /^(bg|border)-(primary|warning|border)/
    expect(classesBut(drawn, colours)).toEqual(classesBut(note, colours))
    expect(drawn.textContent).toBe(note.textContent)
    expect(drawn.closest('[aria-hidden="true"]')).toBe(drawn)
    expect(drawn.querySelector('.invisible')).toHaveTextContent(
      /^What you roll here is made in your game as Thorin Oakenshield's, marked as yours\.$/,
    )
  })

  it("isn't drawn at the player's seat", () => {
    const skeleton = render(
      <GameTableSkeleton name='Thorin Oakenshield' />,
    ).container

    expect(within(skeleton).queryByText(/as the Gamemaster/)).toBeNull()
  })
})

describe('the "Also playing" strip (item 107)', () => {
  it("keeps its room under a lent character's header, in the strip's own boxes, one link's", () => {
    const strip = render(
      <AlsoPlaying
        characterId='char-thorin'
        links={[
          { characterId: 'char-vex', name: 'Vex', status: 'own', news: [] },
        ]}
      />,
    ).container.querySelector('nav')!
    const skeleton = render(
      <GameTableSkeleton name='Thorin Oakenshield' lent />,
    ).container

    const box = drawnIn(skeleton, strip)
    expect(box.previousElementSibling).toHaveAttribute(
      'class',
      TABLE_HEADER_BAR,
    )
    const row = strip.querySelector('ul')!
    expect(box.firstElementChild).toHaveAttribute(
      'class',
      row.getAttribute('class'),
    )
    // Its link's box, but for its look and its width, which its height doesn't depend on; a link
    // as tall as its initials, its name over its line, and its arrow.
    const look = /^(border-|bg-|hover:|max-w-)/
    const link = row.querySelector('a')!
    const slot = box.firstElementChild!.firstElementChild!
    expect(classesBut(slot, look)).toEqual(classesBut(link, look))
    expect(slot.children).toHaveLength(link.children.length)
    expect(slot.firstElementChild).toHaveClass('size-7')
  })

  it.each([
    ["player's", false],
    ["Gamemaster's", true],
  ])("isn't drawn at the %s seat", (_, gm) => {
    const skeleton = render(
      <GameTableSkeleton name='Thorin Oakenshield' gm={gm} />,
    ).container

    expect(
      [...skeleton.querySelectorAll('*')].filter(
        box => box.getAttribute('class') === ALSO_PLAYING_BOX,
      ),
    ).toHaveLength(0)
  })
})
