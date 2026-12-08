import { useState } from 'react'
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CharacterPane } from '../components/character-pane/character-pane'
import { Effecting } from '../components/effect-controls/effecting'
import { useEffectControls } from '../components/effect-controls/use-effect-controls'
import { FavoriteMarks } from '../components/favorite-mark/favorite-marks'
import { FavoritesStrip } from '../components/favorites/favorites'
import { FavoritesColumn } from '../components/favorites/favorites-column'
import { Favoriting } from '../components/favoriting/favoriting'
import { Preparing } from '../components/preparing/preparing'
import { usePreparing } from '../components/preparing/use-preparing'
import { arrangeEntries } from '../utils/favorite-order'
import { Transferring } from '@/features/transfers/components/transferring/transferring'
import {
  castingSheet,
  fullerSheet,
  offeringFavorites,
  sheetAction,
  sheetFavorites,
  sheetItem,
  sheetSpell,
  TEXTS,
  wolfForm,
} from '@/mocks/sending-stone'
import { favoriteEntries } from '@/utils/favorites'
import { toTableSheet } from '@/utils/table-view'
import type {
  CharacterSheet,
  SheetEffect,
  SheetFavorite,
  SheetUses,
  EffectOp,
} from '@/types/sending-stone'

// For the pane the favorites are shown in while shaped (module 0.40.0): without WebGL the renderer
// is never ready, so rolls resolve at once, without dice.
jest.mock(
  '@lambersond/3d-dice-react',
  () => jest.requireActual('@/mocks/dice-renderer').NO_DICE_RENDERER,
)

const GAME = 'https://my-game.forge-vtt.com'

const onRoll = jest.fn()
const onRollDamage = jest.fn()

/** The favorites' props, for a sheet. */
const propsFor = (sheet: CharacterSheet) => {
  const table = toTableSheet(sheet, GAME)
  return {
    characterId: 'char-1',
    sheet: table,
    entries: favoriteEntries(table),
    onRoll,
    onRollDamage,
  }
}

/** Thorin's sheet, with these favorites. */
const withFavorites = (favorites: SheetFavorite[] = sheetFavorites()) =>
  fullerSheet({ favorites })

/** Every element this many pixels wide, as a browser would lay them out. */
const wide = (width: number) =>
  jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(width)

/** An item made a favorite, by its id. */
const item = (id: string, itemType: string, name = id): SheetFavorite => ({
  type: 'item',
  id,
  itemType,
  name,
  img: null,
})

/** A javelin's attack, as each of its activities makes it. */
const JAVELIN_ATTACK = {
  type: 'attack',
  activation: 'Action',
  target: null,
  toHit: 7,
  save: null,
  damage: [{ formula: '1d6 + 4', type: 'Piercing', healing: false }],
  uses: null,
}

/** The sheet, a Javelin carried that attacks or is thrown: its Throw is its other activity. */
const withJavelin = (sheet: CharacterSheet) => {
  sheet.inventory.sections[0].items.push(
    sheetItem({
      id: 'javelin',
      name: 'Javelin',
      type: 'weapon',
      range: 'reach 5 ft',
      toHit: 7,
      attackId: 'stab',
      damage: JAVELIN_ATTACK.damage,
      text: TEXTS.rope,
      activities: [
        { ...JAVELIN_ATTACK, id: 'stab', name: 'Attack', range: 'reach 5 ft' },
        { ...JAVELIN_ATTACK, id: 'throw', name: 'Throw', range: '30/120 ft' },
      ],
    }),
  )
  return sheet
}

/** None left of 1 use, back after a short rest. */
const NONE_LEFT: SheetUses = { value: 0, max: 1, recovery: 'Short Rest' }

/** An old-style resource, standing for the feature the module says. */
const resource = (
  name: string,
  itemId: string | null,
  uses = NONE_LEFT,
): SheetFavorite => ({ type: 'resource', id: 'secondary', name, uses, itemId })

/** The rows' texts, in order. */
const rows = () =>
  screen.getAllByRole('listitem').map(row => row.textContent ?? '')

describe('components/character-sheet/favorites', () => {
  beforeEach(() => {
    globalThis.fetch = jest.fn(
      async () =>
        ({
          ok: true,
          json: async () => ({ html: '<p>Fifty feet of rope.</p>' }),
        }) as Response,
    )
  })

  afterEach(() => {
    jest.restoreAllMocks()
    localStorage.clear()
  })

  it('shows each favorite as the sheet shows it where it lists it, in the order dnd5e shows them', () => {
    render(<FavoritesStrip {...propsFor(withFavorites())} />)

    expect(rows()).toEqual([
      expect.stringMatching(/^Superiority DiceShort Rest3\/4/),
      expect.stringMatching(/^WarhammerAction · reach 5 ft · Bludgeoning/),
      expect.stringMatching(
        /^Cast FireballStaff of Fire · Action · 150 ft · Fire/,
      ),
      expect.stringMatching(/^Bless9 Rounds/),
      // A check's ability stands for its icon.
      'WISPerceptionWisdom · Proficient · Passive 14+4',
      "DEXThieves' ToolsDexterity · Proficient+5",
      expect.stringMatching(/^1st LevelSpell slots/),
    ])
    expect(screen.getByText('3 of 4 uses left')).toBeInTheDocument()
    expect(screen.getByText('1 of 2 spell slots left')).toBeInTheDocument()
  })

  it('rolls an attack, damage and checks as the sheet rolls them where it lists them', async () => {
    const user = userEvent.setup()
    render(<FavoritesStrip {...propsFor(withFavorites())} />)

    await user.click(
      screen.getByRole('button', { name: 'Warhammer attack, +7' }),
    )
    expect(onRoll).toHaveBeenLastCalledWith({
      label: 'Warhammer attack',
      modifier: 7,
      advantage: undefined,
      // The attack, for the Gamemaster's game to make it too.
      source: {
        kind: 'attack',
        item: 'warhammer',
        activity: 'warhammerAttack',
      },
      explicit: false,
    })

    await user.click(
      screen.getByRole('button', { name: 'Cast Fireball damage, 8d6' }),
    )
    expect(onRollDamage).toHaveBeenLastCalledWith({
      label: 'Cast Fireball damage',
      parts: [{ terms: [{ count: 8, sides: 6, sign: 1 }], type: 'Fire' }],
      healing: false,
      critical: false,
    })

    const perception = screen.getByRole('button', {
      name: 'Perception check, +4 (proficient, passive 14)',
    })
    // Its ability's badge, small on the accent's tint, in the accent deep enough to read there.
    expect(perception.querySelector('span[aria-hidden]')).toHaveClass(
      'bg-primary/10',
      'text-primary-text',
    )
    await user.click(perception)
    expect(onRoll).toHaveBeenLastCalledWith({
      label: 'Perception check',
      modifier: 4,
      advantage: undefined,
      source: { kind: 'skill', key: 'prc' },
      explicit: false,
    })

    await user.click(
      screen.getByRole('button', {
        name: "Thieves' Tools check, +5 (proficient)",
      }),
    )
    expect(onRoll).toHaveBeenLastCalledWith({
      label: "Thieves' Tools check",
      modifier: 5,
      advantage: undefined,
      source: { kind: 'tool', key: 'thief' },
      explicit: false,
    })
  })

  it('offers other ways to roll a check, and damage as a critical hit', async () => {
    const user = userEvent.setup()
    render(<FavoritesStrip {...propsFor(withFavorites())} />)

    fireEvent.contextMenu(
      screen.getByRole('button', { name: /^Perception check/ }),
    )
    await user.click(
      screen.getByRole('menuitem', { name: 'Roll with advantage' }),
    )
    expect(onRoll).toHaveBeenLastCalledWith({
      label: 'Perception check',
      modifier: 4,
      advantage: 'adv',
      source: { kind: 'skill', key: 'prc' },
      explicit: true,
    })

    fireEvent.contextMenu(
      screen.getByRole('button', { name: 'Warhammer damage, 1d8 + 4' }),
    )
    await user.click(
      screen.getByRole('menuitem', { name: 'Roll critical damage' }),
    )
    expect(onRollDamage).toHaveBeenLastCalledWith(
      expect.objectContaining({ label: 'Warhammer damage', critical: true }),
    )
  })

  it('shows a spell, a thing carried, a feature, a class and anything else the sheet lists nowhere else as their rows elsewhere do', () => {
    render(
      <FavoritesStrip
        {...propsFor(
          withFavorites([
            item('cure', 'spell'),
            item('cloak', 'equipment'),
            item('darkvision', 'feat'),
            item('fighter', 'class'),
            item('soldier', 'background', 'Soldier'),
            item('handaxe', 'weapon'),
          ]),
        )}
      />,
    )

    expect(rows()).toEqual([
      'Cure Wounds1 Action · SelfAlwaysAlways prepared',
      expect.stringMatching(/^Cloak of ProtectionEquipped · Attuned/),
      expect.stringMatching(/^DarkvisionPassive/),
      // Its hit dice first, as the row cuts its end short.
      'Fighter 5Hit dice 3/5 d10 · Champion',
      'SoldierBackground',
      expect.stringMatching(/^Handaxe×2 · Action/),
    ])
  })

  it("uses a class's hit dice from its favorite, a tap a die, or more at once from its popover", async () => {
    const user = userEvent.setup()
    const onRollFormula = jest.fn()
    render(
      <FavoritesStrip
        {...propsFor(withFavorites([item('fighter', 'class')]))}
        onRollFormula={onRollFormula}
      />,
    )

    // Beside its hit dice, a button with their die that says Use, named for it, then the size
    // and how many are left.
    expect(rows()).toEqual(['Fighter 5Hit dice 3/5 d10 · ChampionUse'])
    const use = screen.getByRole('button', {
      name: 'Use a d10 hit die, 3 of 5 left',
    })
    expect(use.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    await user.click(use)
    expect(onRollFormula).toHaveBeenLastCalledWith(
      expect.objectContaining({
        label: 'Hit die (d10)',
        source: { kind: 'hitDie', denomination: 'd10' },
      }),
    )

    // From the keyboard's context menu key, its popover offers as many as are left.
    fireEvent.contextMenu(use, { button: -1 })
    const popover = screen.getByRole('dialog', { name: 'Use d10 hit dice' })
    const more = within(popover).getByRole('button', { name: 'One die more' })
    for (let press = 0; press < 3; press++) await user.click(more)
    expect(popover).toHaveTextContent('3 of 3')
    expect(more).toHaveAttribute('aria-disabled', 'true')
    await user.click(
      within(popover).getByRole('button', { name: 'Use 3 d10 hit dice' }),
    )
    expect(onRollFormula).toHaveBeenLastCalledWith(
      expect.objectContaining({
        label: 'Hit dice (3d10)',
        source: {
          kind: 'hitDice',
          hitDice: [{ denomination: 'd10', count: 3 }],
        },
      }),
    )
  })

  it("goes by its class's own hit dice, and its popover by every class's of that size, as dnd5e spends them", async () => {
    const user = userEvent.setup()
    const onRollFormula = jest.fn()
    const sheet = withFavorites([
      item('fighter', 'class'),
      item('paladin', 'class'),
    ])
    sheet.classes = [
      {
        id: 'fighter',
        identifier: 'fighter',
        name: 'Fighter',
        levels: 3,
        subclass: null,
        hitDice: { die: 'd10', value: 0, max: 3 },
      },
      {
        id: 'paladin',
        identifier: 'paladin',
        name: 'Paladin',
        levels: 2,
        subclass: null,
        hitDice: { die: 'd10', value: 2, max: 2 },
      },
    ]
    render(
      <FavoritesStrip {...propsFor(sheet)} onRollFormula={onRollFormula} />,
    )

    // Each as its row says: the fighter's spent, the paladin's not.
    expect(rows()).toEqual([
      'Fighter 3Hit dice 0/3 d10Use',
      'Paladin 2Hit dice 2/2 d10Use',
    ])
    const fighter = screen.getByRole('button', {
      name: 'Use a d10 hit die, 0 of 3 left',
    })
    expect(fighter).toBeDisabled()
    expect(fighter).toHaveAttribute('title', 'None left')
    const paladin = screen.getByRole('button', {
      name: 'Use a d10 hit die, 2 of 2 left',
    })
    expect(paladin).toBeEnabled()

    // Its popover offers the d10s left of both classes, which are the paladin's.
    fireEvent.contextMenu(paladin, { button: -1 })
    const popover = screen.getByRole('dialog', { name: 'Use d10 hit dice' })
    expect(popover).toHaveTextContent('1 of 2')
    await user.click(
      within(popover).getByRole('button', { name: 'Use 1 d10 hit die' }),
    )
    expect(onRollFormula).toHaveBeenLastCalledWith(
      expect.objectContaining({
        label: 'Hit die (d10)',
        source: { kind: 'hitDie', denomination: 'd10' },
      }),
    )
  })

  it("uses none from a class's favorite at full hit points, saying why only in its button's title", async () => {
    const user = userEvent.setup()
    const onRollFormula = jest.fn()
    render(
      <FavoritesStrip
        {...propsFor({
          ...withFavorites([item('fighter', 'class')]),
          hp: { value: 44, max: 44, temp: 0 },
        })}
        onRollFormula={onRollFormula}
      />,
    )

    const use = screen.getByRole('button', {
      name: 'Use a d10 hit die, 3 of 5 left',
    })
    expect(use).toBeDisabled()
    expect(use).toHaveAccessibleDescription('At full hit points')
    expect(rows()).toEqual(['Fighter 5Hit dice 3/5 d10 · ChampionUse'])
    await user.click(use)
    expect(onRollFormula).not.toHaveBeenCalled()
  })

  it("offers no hit die from a class's favorite of a size the game doesn't have, nor says why at full hit points", () => {
    render(
      <FavoritesStrip
        {...propsFor({
          ...withFavorites([item('oddity', 'class')]),
          hp: { value: 44, max: 44, temp: 0 },
          classes: [
            {
              id: 'oddity',
              identifier: 'oddity',
              name: 'Oddity',
              levels: 1,
              subclass: null,
              hitDice: { die: 'd3', value: 1, max: 1 },
            },
          ],
        })}
        onRollFormula={jest.fn()}
      />,
    )

    expect(rows()).toEqual(['Oddity 1Hit dice 1/1 d3'])
    expect(screen.queryByRole('button', { name: /d3/ })).toBeNull()
  })

  it('says whether an effect is off, or unavailable for now', () => {
    render(
      <FavoritesStrip
        {...propsFor(
          withFavorites([
            {
              type: 'effect',
              id: 'rage',
              name: 'Rage',
              img: null,
              disabled: true,
              suppressed: false,
            },
            {
              type: 'effect',
              id: 'blessed',
              name: 'Bless',
              img: null,
              disabled: false,
              suppressed: true,
            },
          ]),
        )}
      />,
    )

    expect(rows()).toEqual(['RageOff', 'Bless9 RoundsUnavailable'])
  })

  it('gives an effect among them the controls its row on the Effects tab has, from module 0.39.0, and one drawn from the favorite’s own data none', async () => {
    const user = userEvent.setup()
    const sheet = withFavorites([
      {
        type: 'effect',
        id: 'blessed',
        name: 'Bless',
        img: null,
        disabled: false,
        suppressed: false,
      },
      // None the Effects tab lists: drawn from the favorite alone.
      {
        type: 'effect',
        id: 'rage',
        name: 'Rage',
        img: null,
        disabled: true,
        suppressed: false,
      },
    ])
    function Pane() {
      const props = propsFor(sheet)
      const effects = useEffectControls({
        on: true,
        character: 'Thorin Oakenshield',
        effects: props.sheet.effects,
        states: new Map(),
        send: () => 'use-1',
      })
      return (
        <Effecting value={effects}>
          <FavoritesStrip {...props} />
        </Effecting>
      )
    }
    render(<Pane />)
    await user.click(screen.getByText('Bless'))
    const bless = screen.getByText('Bless').closest('li') as HTMLElement
    expect(
      within(bless)
        .getAllByRole('button')
        .map(button => button.getAttribute('aria-label')),
    ).toEqual(['Turn off Bless', 'Delete Bless'])
    const rage = screen.getByText('Rage').closest('li') as HTMLElement
    expect(rage.querySelector('details')).toBeNull()
    expect(within(rage).queryByRole('button')).toBeNull()
  })

  it('opens a favorite to its description', async () => {
    const user = userEvent.setup()
    render(
      <FavoritesStrip {...propsFor(withFavorites([item('rope', 'loot')]))} />,
    )

    await user.click(screen.getByText('Hempen Rope'))

    expect(await screen.findByText('Fifty feet of rope.')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledWith(
      `/api/characters/char-1/texts/${TEXTS.rope}`,
      { signal: expect.any(AbortSignal) },
    )
  })

  it("marks none of them a favorite, as all of them are, though they're marked elsewhere", () => {
    render(
      <FavoriteMarks keys={new Set(['item:warhammer', 'effect:blessed'])}>
        <FavoritesStrip {...propsFor(withFavorites())} />
      </FavoriteMarks>,
    )

    expect(screen.queryByText(', favorite')).toBeNull()
  })

  it('hides its favorites under its heading, and shows them again, as this browser remembers for the character', async () => {
    const user = userEvent.setup()
    const props = propsFor(withFavorites())
    render(<FavoritesStrip {...props} />)

    const toggle = screen.getByRole('button', { name: /^Favorites\s*, 7$/ })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(
      screen.getByRole('region', { name: 'Favorites' }),
    ).toBeInTheDocument()
    await user.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('listitem')).toBeNull()
    expect(localStorage.getItem('sending-stone:favorites-shown:char-1')).toBe(
      'closed',
    )

    cleanup()
    render(<FavoritesStrip {...props} />)
    expect(screen.queryByRole('listitem')).toBeNull()

    cleanup()
    render(<FavoritesStrip {...props} characterId='char-2' />)
    expect(screen.getAllByRole('listitem')).toHaveLength(7)

    cleanup()
    render(<FavoritesStrip {...props} />)
    await user.click(screen.getByRole('button', { name: /^Favorites\s*, 7$/ }))
    expect(screen.getAllByRole('listitem')).toHaveLength(7)
  })

  it('lays them out in two lists side by side where they are wide enough, the first half first', () => {
    wide(720)
    render(<FavoritesStrip {...propsFor(withFavorites())} />)

    const [first, second] = screen.getAllByRole('list')
    expect(
      within(first)
        .getAllByRole('listitem')
        .map(row => row.textContent?.slice(0, 9)),
    ).toEqual(['Superiori', 'Warhammer', 'Cast Fire', 'Bless9 Ro'])
    expect(within(second).getAllByRole('listitem')).toHaveLength(3)
  })

  it('keeps them in one list where they are narrower, or when there is only one', () => {
    wide(719)
    render(<FavoritesStrip {...propsFor(withFavorites())} />)
    expect(screen.getAllByRole('list')).toHaveLength(1)

    cleanup()
    wide(800)
    render(
      <FavoritesStrip {...propsFor(withFavorites([sheetFavorites()[0]]))} />,
    )
    expect(screen.getAllByRole('list')).toHaveLength(1)
  })

  it('has them in a column of their own beside the sheet, named for them', () => {
    render(<FavoritesColumn {...propsFor(withFavorites())} />)

    const column = screen.getByRole('complementary', { name: 'Favorites' })
    expect(within(column).getAllByRole('listitem')).toHaveLength(7)
    expect(
      within(column).queryByRole('button', { name: /^Favorites/ }),
    ).toBeNull()
  })

  it("opens what there is to read of an item's other activities from beside each, as its tab does", async () => {
    const user = userEvent.setup()
    const sheet = withJavelin(
      withFavorites([item('javelin', 'weapon', 'Javelin')]),
    )
    render(
      <FavoritesStrip
        {...propsFor(sheet)}
        // Of its own, as descriptions already loaded are kept by character.
        characterId='char-3'
      />,
    )

    await user.click(
      screen.getByRole('button', { name: /^Javelin/, expanded: false }),
    )
    // Its row says what it did before.
    expect(
      within(
        screen.getByRole('list', { name: 'Javelin: its other activities' }),
      ).getByRole('listitem'),
    ).toHaveTextContent(/^ThrowAction · 30\/120 ft · Piercing\+71d6 \+ 4$/)
    await user.click(
      screen.getByRole('button', { name: 'About Javelin (Throw)' }),
    )
    const dialog = screen.getByRole('dialog', { name: 'Throw' })
    expect(within(dialog).getByText('From Javelin')).toBeVisible()
    expect(
      await within(
        within(dialog).getByRole('region', { name: 'Javelin' }),
      ).findByText('Fifty feet of rope.'),
    ).toBeInTheDocument()
  })

  it('shows an activity with what the sheet lists of its item, opening to its description', async () => {
    const user = userEvent.setup()
    const sheet = withFavorites([
      {
        type: 'activity',
        id: 'swing',
        itemId: 'handaxe',
        itemType: 'weapon',
        itemName: 'Handaxe',
        name: 'Throw',
        img: null,
        activation: 'Action',
        range: '20/60 ft',
        target: null,
        toHit: 7,
        save: null,
        damage: [{ formula: '1d6 + 4', type: 'Slashing', healing: false }],
        uses: null,
      },
    ])
    sheet.inventory.sections[0].items[1] = sheetItem({
      ...sheet.inventory.sections[0].items[1],
      text: TEXTS.backpack,
    })
    render(<FavoritesStrip {...propsFor(sheet)} />)

    expect(rows()).toEqual([
      expect.stringMatching(/^ThrowHandaxe · Action · 20\/60 ft · Slashing/),
    ])
    expect(
      screen.getByRole('button', { name: 'Throw attack, +7' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /^Throw Handaxe/ }))
    expect(await screen.findByText('Fifty feet of rope.')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledWith(
      `/api/characters/char-1/texts/${TEXTS.backpack}`,
      { signal: expect.any(AbortSignal) },
    )
    expect(screen.getByText('Weapon')).toBeInTheDocument()
  })

  it("lists a favorite Cast's spell's later activities beneath it, as its tab does, from module 0.20.0", async () => {
    const user = userEvent.setup()
    const sheet = castingSheet({
      favorites: [
        {
          type: 'activity',
          id: 'cast-hex',
          itemId: 'flame',
          itemType: 'weapon',
          itemName: 'Bardic Flame',
          name: 'Hex',
          img: null,
          activation: 'Bonus Action',
          range: '90 ft',
          target: null,
          toHit: null,
          save: null,
          damage: [],
          uses: null,
          activity: {
            id: 'cast-hex',
            type: 'utility',
            targets: {
              self: false,
              area: false,
              count: 1,
              perLevel: null,
              affects: 'enemy',
            },
          },
          cast: { level: 1, concentration: true, charges: 1, short: false },
          spellId: 'hex',
        },
      ],
    })
    render(<FavoritesStrip {...propsFor(sheet)} onUse={jest.fn()} />)

    expect(rows()).toEqual([
      'HexBardic Flame · Bonus Action · 90 ft · 1 charge · 1 moreCast',
    ])
    await user.click(screen.getByRole('button', { name: /^Hex Bardic Flame/ }))
    expect(
      within(
        screen.getByRole('list', { name: 'Hex: its other activities' }),
      ).getByRole('listitem'),
    ).toHaveTextContent(/^Hex \(Bonus Hex Damage\)Special · Necrotic1d6$/)
  })

  it('uses an activity in the game from its chips while the game takes it, as its item', async () => {
    const user = userEvent.setup()
    const onUse = jest.fn()
    const exhale: SheetFavorite = {
      type: 'activity',
      id: 'exhale',
      itemId: 'breath',
      itemType: 'feat',
      itemName: 'Fire Breath',
      name: 'Exhale',
      img: null,
      activation: 'Action',
      range: '15 ft',
      target: '15 ft Cone',
      toHit: null,
      save: { ability: 'DEX', dc: 13 },
      damage: [{ formula: '2d6', type: 'Fire', healing: false }],
      uses: null,
      activity: {
        id: 'exhale',
        type: 'save',
        targets: {
          self: false,
          area: true,
          count: null,
          perLevel: null,
          affects: 'creature',
        },
      },
    }
    const props = propsFor(withFavorites([exhale]))
    const { rerender } = render(<FavoritesStrip {...props} onUse={onUse} />)

    await user.click(
      screen.getByRole('button', { name: 'Exhale, DEX saving throw DC 13' }),
    )
    await user.click(screen.getByRole('button', { name: 'Exhale damage, 2d6' }))
    expect(onUse).toHaveBeenCalledTimes(2)
    expect(onUse).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'breath',
        activity: expect.objectContaining({ id: 'exhale', type: 'save' }),
      }),
    )

    // While the game takes none, its damage is rolled here.
    rerender(<FavoritesStrip {...props} />)
    expect(
      screen.queryByRole('button', { name: 'Exhale, DEX saving throw DC 13' }),
    ).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Exhale damage, 2d6' }))
    expect(onRollDamage).toHaveBeenCalledTimes(1)
    expect(onUse).toHaveBeenCalledTimes(2)
  })

  it('rolls a favorite spell, item or feature as its tab rolls it', async () => {
    const user = userEvent.setup()
    const onUse = jest.fn()
    const sheet = withFavorites([
      item('bolt', 'spell'),
      item('potion', 'consumable'),
      item('surge', 'feat'),
    ])
    const [cantrips, ...spellbook] = sheet.spells
    sheet.spells = [
      {
        ...cantrips,
        spells: [
          sheetSpell({
            id: 'bolt',
            name: 'Fire Bolt',
            level: 0,
            toHit: 5,
            attackId: 'boltAttack',
            damage: [{ formula: '2d10', type: 'Fire', healing: false }],
          }),
        ],
      },
      ...spellbook,
    ]
    const self = {
      self: true,
      area: false,
      count: null,
      perLevel: null,
      affects: 'self',
    }
    sheet.inventory.sections[1].items.push(
      sheetItem({
        id: 'potion',
        name: 'Potion of Healing',
        type: 'consumable',
        activity: { id: 'drink', type: 'heal', targets: self },
        damage: [{ formula: '2d4 + 2', type: 'Healing', healing: true }],
      }),
    )
    sheet.features[0].features.push({
      id: 'surge',
      name: 'Surge',
      img: null,
      kind: null,
      requirements: null,
      activation: 'Special',
      passive: false,
      uses: null,
      text: null,
      activity: { id: 'go', type: 'utility', targets: self },
    })
    render(<FavoritesStrip {...propsFor(sheet)} onUse={onUse} />)

    await user.click(
      screen.getByRole('button', { name: 'Fire Bolt attack, +5' }),
    )
    expect(onRoll).toHaveBeenLastCalledWith(
      expect.objectContaining({
        source: { kind: 'attack', item: 'bolt', activity: 'boltAttack' },
      }),
    )
    await user.click(
      screen.getByRole('button', {
        name: 'Potion of Healing healing, 2d4 + 2',
      }),
    )
    await user.click(screen.getByRole('button', { name: 'Use Surge' }))
    expect(onUse.mock.calls.map(([action]) => action.id)).toEqual([
      'potion',
      'surge',
    ])
    // Nothing is marked a favorite among them, as every one is.
    expect(screen.queryByText(', favorite')).toBeNull()
  })

  describe('a resource that stands for a feature, from module 0.23.0', () => {
    it("shows the feature's action, with the resource's uses, opening to its description", async () => {
      const user = userEvent.setup()
      render(
        <FavoritesStrip
          {...propsFor(withFavorites([resource('Second Wind', 'second-wind')]))}
        />,
      )

      // As on the Actions tab, but with the resource's uses, not its own 1/1.
      expect(rows()).toEqual([
        'Second WindBonus Action · Self · Healing0/10 of 1 uses left1d10 + 5',
      ])
      expect(screen.getByText('0 of 1 uses left').parentElement).toHaveClass(
        'text-ruby',
      )
      // Shown in a list however narrow, which its own uses beside what it rolls are not.
      expect(screen.getByText('0 of 1 uses left').closest('.hidden')).toBeNull()
      expect(screen.queryByText('1 of 1 uses left')).toBeNull()

      await user.click(screen.getByText('Second Wind'))

      expect(screen.getByText('0 of 1 left, Short Rest')).toBeInTheDocument()
      expect(await screen.findByText('Fifty feet of rope.')).toBeInTheDocument()
      expect(fetch).toHaveBeenCalledWith(
        `/api/characters/char-1/texts/${TEXTS.secondWind}`,
        { signal: expect.any(AbortSignal) },
      )
    })

    it("uses the sheet's own action in the game from its chips", async () => {
      const user = userEvent.setup()
      const onUse = jest.fn()
      const sheet = withFavorites([resource('Second Wind', 'second-wind')])
      const [, bonus] = sheet.actions
      bonus.actions[0] = {
        ...bonus.actions[0],
        activity: {
          id: 'breather',
          type: 'heal',
          targets: {
            self: true,
            area: false,
            count: null,
            perLevel: null,
            affects: 'self',
          },
        },
      }
      const props = propsFor(sheet)
      render(<FavoritesStrip {...props} onUse={onUse} />)

      await user.click(
        screen.getByRole('button', { name: 'Second Wind healing, 1d10 + 5' }),
      )

      expect(onUse).toHaveBeenCalledTimes(1)
      expect(onUse.mock.calls[0][0]).toBe(props.sheet.actions[1].actions[0])
      expect(onUse.mock.calls[0][0].uses).toEqual({
        value: 1,
        max: 1,
        recovery: 'Short Rest, Long Rest',
      })
    })

    it('names the resource first where it stands for a feature of another name', () => {
      render(
        <FavoritesStrip
          {...propsFor(
            withFavorites([
              resource('Ki', 'second-wind', {
                value: 3,
                max: 5,
                recovery: 'Short Rest',
              }),
            ]),
          )}
        />,
      )

      expect(rows()).toEqual([
        'Second WindKi · Bonus Action · Self · Healing3/53 of 5 uses left1d10 + 5',
      ])
    })

    it('names the resource first before a passive feature of another name', () => {
      render(
        <FavoritesStrip
          {...propsFor(withFavorites([resource('Ki', 'darkvision')]))}
        />,
      )

      expect(rows()).toEqual(['DarkvisionKi · Passive0/10 of 1 uses left'])
    })

    it("shows the resource's uses on a feature that rolls but isn't among the actions", () => {
      const sheet = withFavorites([
        resource('Ki', 'second-wind', {
          value: 3,
          max: 5,
          recovery: 'Short Rest',
        }),
      ])
      // As a player may take it off Tidy 5e's Actions list, while it still rolls on Features.
      const [, bonus] = sheet.actions
      bonus.actions = bonus.actions.filter(({ id }) => id !== 'second-wind')
      const [fighter] = sheet.features
      fighter.features[0] = {
        ...fighter.features[0],
        damage: [{ formula: '1d10 + 5', type: 'Healing', healing: true }],
      }
      render(<FavoritesStrip {...propsFor(sheet)} />)

      expect(rows()).toEqual([
        'Second WindKi · 1 Bonus Action · Healing3/53 of 5 uses left1d10 + 5',
      ])
      expect(screen.getByText('3 of 5 uses left').closest('.hidden')).toBeNull()
      expect(screen.queryByText('1 of 1 uses left')).toBeNull()
    })

    it("shows a passive feature as its tab does, with the resource's uses, opening to its description", async () => {
      const user = userEvent.setup()
      const sheet = withFavorites([resource('Darkvision', 'darkvision')])
      sheet.features[1].features[0].text = TEXTS.fighter
      render(<FavoritesStrip {...propsFor(sheet)} />)

      expect(rows()).toEqual(['DarkvisionPassive0/10 of 1 uses left'])

      await user.click(screen.getByText('Darkvision'))

      expect(await screen.findByText('Fifty feet of rope.')).toBeInTheDocument()
      expect(fetch).toHaveBeenCalledWith(
        `/api/characters/char-1/texts/${TEXTS.fighter}`,
        { signal: expect.any(AbortSignal) },
      )
    })

    it('keeps a counter of one the module says stands for nothing', () => {
      render(
        <FavoritesStrip
          {...propsFor(withFavorites([resource('Second Wind', null)]))}
        />,
      )

      expect(rows()).toEqual(['Second WindShort Rest0/10 of 1 uses left'])
    })
  })

  it('shows what it can of a favorite the sheet says little of', () => {
    const sheet = withFavorites([
      {
        type: 'tool',
        id: 'odd',
        name: 'Odd Kit',
        ability: null,
        total: -1,
        passive: null,
        proficiency: 0,
        mode: -1,
      },
      { type: 'resource', id: 'tertiary', name: 'Luck', uses: null },
      item('wizard', 'class'),
      item('sorcerer', 'class'),
      item('lost', 'weapon', 'Lost Blade'),
    ])
    sheet.classes = [
      {
        id: 'wizard',
        name: 'Wizard',
        levels: null,
        subclass: null,
        hitDice: { die: 'd6', value: null, max: null },
      },
      { id: 'sorcerer', name: 'Sorcerer', levels: 1, subclass: null },
    ]
    render(<FavoritesStrip {...propsFor(sheet)} />)

    expect(rows()).toEqual([
      'Odd KitCheckDis−1',
      'Luck',
      'WizardHit dice –/– d6',
      'Sorcerer 1',
      'Lost Blade',
    ])
    expect(
      screen.getByRole('button', {
        name: 'Odd Kit check, −1, with disadvantage',
      }),
    ).toBeInTheDocument()
    // Its icon, for want of an ability to name.
    expect(screen.getAllByRole('listitem')[0].querySelector('svg')).toHaveClass(
      'size-4',
    )
  })
})

/** A menu's items, by their names. */
const itemsOf = (menu: HTMLElement) =>
  within(menu)
    .getAllByRole('menuitem')
    .map(item => item.textContent)

/** What a menu offers, opened by a right-click on this, named for `name`; closed again after. */
const offeredOn = async (control: HTMLElement, name: string) => {
  fireEvent.contextMenu(control, { button: 2 })
  const items = itemsOf(screen.getByRole('menu', { name }))
  await userEvent.keyboard('{Escape}')
  return items
}

/** A plain row's part that would open a menu, by its name. */
const rowOf = (name: string) => {
  const item = screen.getByText(name).closest('li') as HTMLElement
  return (item.querySelector(':scope > details > summary') ??
    item.firstElementChild) as HTMLElement
}

describe('components/character-sheet/favorites, removed from the app, from module 0.37.0', () => {
  beforeEach(() => {
    globalThis.fetch = jest.fn(() => new Promise<Response>(() => {}))
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  /** The strip, inside a pane that offers favorites, each of these one. */
  const renderOffered = (favorites: SheetFavorite[] = sheetFavorites()) => {
    const offering = offeringFavorites([
      'item:warhammer',
      'activity:staff.cast-fireball',
      'effect:blessed',
    ])
    render(
      <Favoriting value={offering.value}>
        <FavoritesStrip {...propsFor(withFavorites(favorites))} />
      </Favoriting>,
    )
    return offering
  }

  it('offers Remove from favorites on an item among them, which removes the item', async () => {
    const user = userEvent.setup()
    const offering = renderOffered()
    fireEvent.contextMenu(
      screen.getByRole('button', { name: /^Warhammer/, expanded: false }),
      { button: 2 },
    )
    const menu = screen.getByRole('menu', { name: 'Warhammer' })
    expect(itemsOf(menu)).toEqual(['Remove from favorites'])
    await user.click(within(menu).getByRole('menuitem'))
    expect(offering.chosen).toEqual([
      {
        target: { type: 'item', id: 'warhammer' },
        name: 'Warhammer',
        op: 'remove',
      },
    ])
  })

  it('removes an activity among them as the activity, never its item', async () => {
    const user = userEvent.setup()
    const offering = renderOffered()
    fireEvent.contextMenu(
      screen.getByRole('button', { name: /^Cast Fireball/, expanded: false }),
      { button: 2 },
    )
    await user.click(
      within(screen.getByRole('menu', { name: 'Cast Fireball' })).getByRole(
        'menuitem',
        { name: 'Remove from favorites' },
      ),
    )
    expect(offering.chosen).toEqual([
      {
        target: { type: 'activity', id: 'cast-fireball', item: 'staff' },
        name: 'Cast Fireball',
        op: 'remove',
      },
    ])
  })

  it.each([
    ['a class', item('fighter', 'class'), 'Fighter 5'],
    [
      'anything else the sheet lists nowhere else',
      item('soldier', 'background', 'Soldier'),
      'Soldier',
    ],
  ])(
    'offers Remove from favorites on %s among them, which removes it as its item',
    async (_kind, favorite, name) => {
      const user = userEvent.setup()
      const offering = offeringFavorites([`item:${favorite.id}`])
      render(
        <Favoriting value={offering.value}>
          <FavoritesStrip {...propsFor(withFavorites([favorite]))} />
        </Favoriting>,
      )
      fireEvent.contextMenu(rowOf(name), { button: 2 })
      const menu = screen.getByRole('menu', { name })
      expect(itemsOf(menu)).toEqual(['Remove from favorites'])
      await user.click(within(menu).getByRole('menuitem'))
      expect(offering.chosen).toEqual([
        { target: { type: 'item', id: favorite.id }, name, op: 'remove' },
      ])
    },
  )

  it('removes an effect among them as the effect', async () => {
    const user = userEvent.setup()
    const offering = renderOffered()
    fireEvent.contextMenu(rowOf('Bless'), { button: 2 })
    await user.click(
      within(screen.getByRole('menu', { name: 'Bless' })).getByRole('menuitem'),
    )
    expect(offering.chosen).toEqual([
      {
        target: { type: 'effect', id: 'blessed' },
        name: 'Bless',
        op: 'remove',
      },
    ])
  })

  it('offers an effect among them, after Remove from favorites, the Turn off and Delete… its row on the Effects tab has, from module 0.39.0', async () => {
    const user = userEvent.setup()
    const offering = offeringFavorites(['effect:blessed'])
    const send = jest.fn<string, [SheetEffect, EffectOp]>(() => 'use-1')
    const props = propsFor(withFavorites())
    function Pane() {
      const effects = useEffectControls({
        on: true,
        character: 'Thorin Oakenshield',
        effects: props.sheet.effects,
        states: new Map(),
        send,
      })
      return (
        <Favoriting value={offering.value}>
          <Effecting value={effects}>
            <FavoritesStrip {...props} />
          </Effecting>
        </Favoriting>
      )
    }
    render(<Pane />)
    fireEvent.contextMenu(rowOf('Bless'), { button: 2 })
    const menu = screen.getByRole('menu', { name: 'Bless' })
    expect(itemsOf(menu)).toEqual([
      'Remove from favorites',
      'Turn off',
      'Delete…',
    ])
    await user.click(within(menu).getByRole('menuitem', { name: 'Turn off' }))
    expect(send.mock.calls.map(([effect, op]) => [effect.id, op])).toEqual([
      ['blessed', 'disable'],
    ])
    expect(offering.chosen).toEqual([])
  })

  it('offers none on a resource or spell slots, and a skill its roll menu alone, where the favorites aren’t put in order', () => {
    renderOffered()
    for (const name of ['Superiority Dice', '1st Level']) {
      expect(fireEvent.contextMenu(rowOf(name), { button: 2 })).toBe(true)
      expect(screen.queryByRole('menu')).toBeNull()
    }
    fireEvent.contextMenu(
      screen.getByRole('button', { name: /^Perception check/ }),
    )
    expect(itemsOf(screen.getByRole('menu'))).toEqual([
      'Roll with advantage',
      'Roll with disadvantage',
      'Modify roll…',
    ])
  })

  it('offers none on a feature a resource stands for, whose place is the resource’s', () => {
    renderOffered([resource('Second Wind', 'second-wind')])
    const name = screen.getByRole('button', {
      name: /^Second Wind/,
      expanded: false,
    })
    expect(fireEvent.contextMenu(name, { button: 2 })).toBe(true)
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('leaves an action’s chips their roll menus', () => {
    renderOffered()
    fireEvent.contextMenu(
      screen.getByRole('button', { name: 'Warhammer damage, 1d8 + 4' }),
    )
    expect(screen.getByRole('menu')).not.toHaveAccessibleName('Warhammer')
  })
})

/** Reorder, beneath the favorites, from module 0.47.0. */
const reorder = () => screen.getByRole('button', { name: 'Reorder favorites' })

/** Shows an order of the favorites, by key; none, the sheet's own again, as one not made. */
type ShowOrder = (keys?: string[]) => void

/**
 * The strip of this sheet's favorites, after a button elsewhere on the page, inside a pane that
 * offers favorites and takes orders, each order sent shown as `onSave` says: at once, as the pane
 * shows one on its way, unless it says otherwise.
 */
function Moving({
  sheet,
  onSave,
}: Readonly<{
  sheet: CharacterSheet
  onSave: (keys: string[], show: ShowOrder) => void
}>) {
  const [order, setOrder] = useState<string[]>()
  const offering = offeringFavorites([
    'item:warhammer',
    'activity:staff.cast-fireball',
    'effect:blessed',
  ])
  return (
    <>
      <button type='button'>Elsewhere</button>
      <Favoriting
        value={offering.value}
        ordering={{
          on: true,
          arrange: entries =>
            order ? arrangeEntries(entries, order) : entries,
          save: keys => onSave(keys, setOrder),
        }}
      >
        <FavoritesStrip {...propsFor(sheet)} />
      </Favoriting>
    </>
  )
}

/** Shows each order at once, as the pane does with one on its way. */
const showAtOnce = (keys: string[], show: ShowOrder) => show(keys)

/** Until Floating UI's focus, given back in a microtask as a menu closes, has been. */
const settle = () =>
  act(async () => {
    await new Promise(resolve => setTimeout(resolve, 0))
  })

/**
 * Watches sizes as a browser does: each watch told of a change to its element's size until it
 * ends. How to tell them all.
 */
const watchSizes = () => {
  const watching = new Set<() => void>()
  globalThis.ResizeObserver = jest.fn((callback: () => void) => {
    const told = () => callback()
    watching.add(told)
    return {
      observe: jest.fn(),
      unobserve: jest.fn(),
      disconnect: () => watching.delete(told),
    }
  }) as unknown as typeof ResizeObserver
  return () => {
    for (const told of watching) told()
  }
}

/** The favorites' card's lists, as they're laid out: one, or two side by side. */
const listsIn = () => [
  ...screen
    .getByRole('region', { name: 'Favorites' })
    .querySelectorAll<HTMLElement>(':scope > div > div > ul'),
]

/** Warhammer's name, which opens it and its menu. */
const warhammerName = () =>
  screen.getByRole('button', { name: /^Warhammer/, expanded: false })

/** Perception's roll, which rolls its check and opens its menu. */
const perceptionRoll = () =>
  screen.getByRole('button', { name: /^Perception check/ })
/** The sheet with Misty Step among its actions, as a spell that's prepared is listed. */
const withMistyAction = (sheet: CharacterSheet) => {
  sheet.actions.push({
    id: 'prepared',
    label: 'Actions',
    actions: [
      sheetAction({
        id: 'misty',
        name: 'Misty Step',
        type: 'spell',
        level: 2,
      }),
    ],
  })
  return sheet
}
/** Opens a favorite's menu from what has focus for it, and chooses a move there. */
const moveFrom = async (
  control: () => HTMLElement,
  menu: string | RegExp,
  move: string,
) => {
  control().focus()
  fireEvent.contextMenu(control())
  await userEvent.setup().click(
    within(screen.getByRole('menu', { name: menu })).getByRole('menuitem', {
      name: move,
    }),
  )
  await settle()
}

/** Damage, which makes a row roll. */
const ROLLS = [{ formula: '1d6', type: 'Force', healing: false }]
/** The sheet, its `id` taken off the Actions list, as Tidy 5e lets a player do. */
const offActions = (sheet: CharacterSheet, id: string) => {
  for (const group of sheet.actions) {
    group.actions = group.actions.filter(action => action.id !== id)
  }
  return sheet
}
/** The sheet as it is. */
const asIs = (sheet: CharacterSheet) => sheet
/** A favorite's row among the card's, by its name. */
const favoriteIn = (name: string) =>
  listsIn()
    .flatMap(list => [...list.children])
    .find(
      row => row.querySelector('.font-medium')?.textContent === name,
    ) as HTMLElement
/** What opens a favorite's row: an action's name, or a row's summary. */
const openerOf = (name: string) =>
  favoriteIn(name).querySelector(
    ':scope > details > summary, :scope > div > button[aria-expanded]',
  ) as HTMLElement
/** Whether what opens a row has it open. */
const isOpen = (opener: HTMLElement) =>
  opener.tagName === 'SUMMARY'
    ? (opener.parentElement as HTMLDetailsElement).open
    : opener.getAttribute('aria-expanded') === 'true'

describe('components/character-sheet/favorites, put in order, from module 0.47.0', () => {
  const Observer = globalThis.ResizeObserver
  beforeEach(() => {
    globalThis.fetch = jest.fn(() => new Promise<Response>(() => {}))
  })

  afterEach(() => {
    jest.restoreAllMocks()
    globalThis.ResizeObserver = Observer
  })

  /**
   * The strip of these favorites, inside a pane that offers favorites and takes orders, each order
   * saved as given.
   */
  const renderOrdering = (favorites: SheetFavorite[] = sheetFavorites()) => {
    const save = jest.fn()
    const offering = offeringFavorites([
      'item:warhammer',
      'activity:staff.cast-fireball',
      'effect:blessed',
    ])
    render(
      <Favoriting
        value={offering.value}
        ordering={{ on: true, arrange: entries => entries, save }}
      >
        <FavoritesStrip {...propsFor(withFavorites(favorites))} />
      </Favoriting>,
    )
    return save
  }
  /** The strip of this sheet's favorites, its orders shown as `onSave` says (at once). */
  const renderMoving = (
    sheet: CharacterSheet,
    onSave: (keys: string[], show: ShowOrder) => void = showAtOnce,
  ) => render(<Moving sheet={sheet} onSave={onSave} />)

  it('lays them out in two lists again once Reorder closes, by Cancel or by Save order (ROADMAP item 75)', async () => {
    const user = userEvent.setup()
    // As a browser does: each watch told of a change to its element's size until it ends, and an
    // element gone from the page 0 wide.
    const report = watchSizes()
    jest
      .spyOn(HTMLElement.prototype, 'offsetWidth', 'get')
      .mockImplementation(function (this: HTMLElement) {
        // eslint-disable-next-line unicorn/no-this-outside-of-class -- the element it's read of
        return this.isConnected ? 720 : 0
      })
    renderMoving(withFavorites())
    expect(listsIn()).toHaveLength(2)

    await user.click(reorder())
    act(report)
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(listsIn()).toHaveLength(2)

    await user.click(reorder())
    await user.click(
      screen.getByRole('button', { name: 'Move Warhammer down' }),
    )
    act(report)
    await user.click(screen.getByRole('button', { name: 'Save order' }))
    expect(listsIn()).toHaveLength(2)
    expect(
      within(listsIn()[0])
        .getAllByRole('listitem')
        .map(row => row.textContent?.slice(0, 9)),
    ).toEqual(['Superiori', 'Cast Fire', 'Warhammer', 'Bless9 Ro'])
  })

  // Six favorites at 720, three and three: Superiority Dice, the old-style resource, left out.
  const [, warhammer, fireball, bless, perception, tools, slots] =
    sheetFavorites()
  it.each([
    [
      'an item moved from its own menu on its name',
      [fireball, bless, warhammer, perception, tools, slots],
      warhammerName,
      'Warhammer',
      'Move down',
      1,
    ],
    [
      "a skill moved from its roll's menu",
      [fireball, bless, warhammer, perception, tools, slots],
      () => screen.getByRole('button', { name: /^Perception check/ }),
      /^Perception check/,
      'Move up',
      0,
    ],
    [
      'spell slots moved from a menu of their own',
      [fireball, bless, warhammer, slots, perception, tools],
      () => rowOf('1st Level'),
      '1st Level',
      'Move up',
      0,
    ],
    [
      'an effect moved from the row that opens it',
      [fireball, warhammer, bless, perception, tools, slots],
      () => rowOf('Bless'),
      'Bless',
      'Move down',
      1,
    ],
  ])(
    'keeps focus on %s to the other of two lists, as within one (ROADMAP item 74)',
    async (_what, favorites, control, menu, move, list) => {
      wide(720)
      renderMoving(withFavorites(favorites))
      const [first] = listsIn()
      const before = first.contains(control()) ? 0 : 1
      expect(before).toBe(1 - list)

      await moveFrom(control, menu, move)

      expect(control()).toHaveFocus()
      expect(listsIn()[list]).toContainElement(control())
    },
  )

  it('keeps focus on a favorite moved to the other list, never on a row listed inside one open above it (ROADMAP item 74)', async () => {
    wide(720)
    renderMoving(
      withFavorites([
        fireball,
        item('backpack', 'container', 'Backpack'),
        warhammer,
        perception,
        tools,
        slots,
      ]),
    )
    // Open in the first list, the Backpack lists what it holds, rows of its own.
    await userEvent.setup().click(openerOf('Backpack'))
    expect(
      within(favoriteIn('Backpack')).getAllByRole('listitem'),
    ).toHaveLength(2)

    await moveFrom(warhammerName, 'Warhammer', 'Move down')

    expect(warhammerName()).toHaveFocus()
    expect(listsIn()[1].firstElementChild).toBe(favoriteIn('Warhammer'))
  })

  it('keeps focus on an item with a move of its own moved to the other list, never on the row beside it that its row hands focus to as it goes (ROADMAP items 74 and 85)', async () => {
    wide(720)
    // Where transfers reach the favorites, an item's row with a move hands focus, as it goes, to
    // the row beside it (item 85): Bless, beside the Hempen Rope last of the first list.
    render(
      <Transferring controls={{ send: () => jest.fn() }}>
        <Moving
          sheet={withFavorites([
            fireball,
            bless,
            item('rope', 'loot'),
            perception,
            tools,
            slots,
          ])}
          onSave={showAtOnce}
        />
      </Transferring>,
    )
    expect(listsIn()[0].lastElementChild).toBe(favoriteIn('Hempen Rope'))

    await moveFrom(() => openerOf('Hempen Rope'), 'Hempen Rope', 'Move down')

    expect(openerOf('Hempen Rope')).toHaveFocus()
    expect(listsIn()[1].firstElementChild).toBe(favoriteIn('Hempen Rope'))
  })

  /** Orders sent and held back, each shown as it's called, as `holdBack` keeps them. */
  const held: (() => void)[] = []
  const holdBack = (keys: string[], show: ShowOrder) => {
    held.push(() => show(keys))
  }
  afterEach(() => {
    held.length = 0
  })

  it.each([
    ['again, once the move has shown', showAtOnce],
    ["for a move the list didn't show at once", holdBack],
  ])('never moves focus %s', async (_what, onSave) => {
    wide(720)
    const favorites = [fireball, bless, warhammer, perception, tools, slots]
    const { rerender } = renderMoving(withFavorites(favorites), onSave)
    await moveFrom(warhammerName, 'Warhammer', 'Move down')
    act(() => (document.activeElement as HTMLElement).blur())

    // The list's next commit, as a sheet arrives, gives no row focus, whatever order it shows;
    // nor, where the order was held back, a later one that shows that very order.
    rerender(<Moving sheet={withFavorites([...favorites])} onSave={onSave} />)
    await settle()
    expect(document.body).toHaveFocus()
    act(() => held.shift()?.())
    await settle()

    expect(listsIn()[1]).toContainElement(warhammerName())
    expect(document.body).toHaveFocus()
  })

  it('never moves focus from where it is as the move shows', async () => {
    wide(720)
    renderMoving(
      withFavorites([fireball, bless, warhammer, perception, tools, slots]),
      (keys, show) => {
        screen.getByRole('button', { name: 'Elsewhere' }).focus()
        show(keys)
      },
    )
    await moveFrom(warhammerName, 'Warhammer', 'Move down')

    expect(screen.getByRole('button', { name: 'Elsewhere' })).toHaveFocus()
    expect(listsIn()[1]).toContainElement(warhammerName())
  })

  /** Orders sent, each shown at once and put back when called, as one whose order isn't made. */
  const putBack: (() => void)[] = []
  const showThenPutBack = (keys: string[], show: ShowOrder) => {
    show(keys)
    putBack.push(() => show())
  }
  afterEach(() => {
    putBack.length = 0
  })

  it.each([
    [
      'an item moved from its own menu',
      warhammerName,
      'Warhammer',
      'Move down',
      [0, 1],
    ],
    [
      "a skill moved from its roll's menu",
      perceptionRoll,
      /^Perception check/,
      'Move up',
      [1, 0],
    ],
  ])(
    "gives focus back to %s whose move isn't made, where it's put back (ROADMAP item 110)",
    async (_what, control, menu, move, [from, to]) => {
      wide(720)
      renderMoving(
        withFavorites([fireball, bless, warhammer, perception, tools, slots]),
        showThenPutBack,
      )
      await moveFrom(control, menu, move)
      expect(control()).toHaveFocus()
      expect(listsIn()[to]).toContainElement(control())

      // Not made: the sheet's own order shows again, and it's drawn anew where it was.
      act(() => putBack.shift()?.())
      await settle()

      expect(listsIn()[from]).toContainElement(control())
      expect(control()).toHaveFocus()
    },
  )

  it.each([
    [
      'elsewhere meanwhile',
      () => screen.getByRole('button', { name: 'Elsewhere' }).focus(),
      () => screen.getByRole('button', { name: 'Elsewhere' }),
    ],
    [
      'to the page',
      () => (document.activeElement as HTMLElement).blur(),
      () => document.body,
    ],
  ])(
    "never gives focus back to a favorite whose move isn't made where focus went %s (ROADMAP item 110)",
    async (_where, go, there) => {
      wide(720)
      renderMoving(
        withFavorites([fireball, bless, warhammer, perception, tools, slots]),
        showThenPutBack,
      )
      await moveFrom(warhammerName, 'Warhammer', 'Move down')
      act(go)
      await settle()

      act(() => putBack.shift()?.())
      await settle()

      expect(listsIn()[0]).toContainElement(warhammerName())
      expect(there()).toHaveFocus()
    },
  )

  const misty = item('misty', 'spell')
  const rope = item('rope', 'loot')
  /** How a test draws the list anew: with a new sheet, or with its card's width changed. */
  type Redraw = {
    sheet: (sheet: CharacterSheet) => void
    width: (width: number) => void
  }
  it.each<
    [
      string,
      SheetFavorite[],
      () => HTMLElement,
      (redraw: Redraw) => void,
      number,
    ]
  >([
    [
      'an order made in Foundry or on another device, moving it to the other list',
      [fireball, bless, warhammer, perception, tools, slots],
      warhammerName,
      redraw =>
        redraw.sheet(
          withFavorites([fireball, bless, perception, warhammer, tools, slots]),
        ),
      1,
    ],
    [
      'the card narrowed from two lists to one',
      [fireball, bless, warhammer, perception, tools, slots],
      perceptionRoll,
      redraw => redraw.width(700),
      0,
    ],
    [
      'a favorite added before it, moving it to the other list',
      [fireball, bless, warhammer, perception, tools],
      warhammerName,
      redraw =>
        redraw.sheet(
          withFavorites([fireball, bless, rope, warhammer, perception, tools]),
        ),
      1,
    ],
    [
      'a spell drawn as an action in its place, once prepared',
      [fireball, bless, misty, perception, tools, slots],
      () => openerOf('Misty Step'),
      redraw =>
        redraw.sheet(
          withMistyAction(
            withFavorites([fireball, bless, misty, perception, tools, slots]),
          ),
        ),
      0,
    ],
  ])(
    'keeps focus on a favorite the list draws anew, for %s (ROADMAP item 110)',
    async (_what, favorites, control, change, list) => {
      const report = watchSizes()
      const width = wide(720)
      const { rerender } = renderMoving(withFavorites(favorites))
      act(() => control().focus())
      const was = control()

      change({
        sheet: sheet => rerender(<Moving sheet={sheet} onSave={showAtOnce} />),
        width: wider => {
          width.mockReturnValue(wider)
          act(report)
        },
      })
      await settle()

      expect(control()).not.toBe(was)
      expect(control()).toHaveFocus()
      expect(listsIn()[list]).toContainElement(control())
    },
  )

  it('forgets a favorite with focus once it’s no longer listed, giving it none as it’s listed again (ROADMAP item 110)', async () => {
    wide(720)
    const favorites = [fireball, bless, warhammer, perception, tools, slots]
    const { rerender } = renderMoving(withFavorites(favorites))
    act(() => perceptionRoll().focus())

    // Removed in Foundry, its row goes with focus in it, and focus is on the page.
    rerender(
      <Moving
        sheet={withFavorites(favorites.filter(one => one !== perception))}
        onSave={showAtOnce}
      />,
    )
    await settle()
    expect(
      screen.queryByRole('button', { name: /^Perception check/ }),
    ).toBeNull()
    expect(document.body).toHaveFocus()

    // Its removal put back: listed again, and focus stays where it is.
    rerender(<Moving sheet={withFavorites(favorites)} onSave={showAtOnce} />)
    await settle()

    expect(perceptionRoll()).not.toHaveFocus()
    expect(document.body).toHaveFocus()
  })

  it('keeps focus on a favorite reached from another, as by Tab, as the list draws it anew (ROADMAP item 110)', async () => {
    wide(720)
    const favorites = [fireball, bless, warhammer, perception, tools, slots]
    const { rerender } = renderMoving(withFavorites(favorites))
    // An order made elsewhere: Perception last of the first list, Warhammer first of the second.
    rerender(
      <Moving
        sheet={withFavorites([
          fireball,
          bless,
          perception,
          warhammer,
          tools,
          slots,
        ])}
        onSave={showAtOnce}
      />,
    )
    await settle()
    // From one favorite to the next, as Tab goes, focus never leaving the card.
    act(() => perceptionRoll().focus())
    act(() => warhammerName().focus())
    await settle()
    const was = warhammerName()

    // The sheet's own order again, which draws it anew in the first list.
    rerender(<Moving sheet={withFavorites(favorites)} onSave={showAtOnce} />)
    await settle()

    expect(warhammerName()).not.toBe(was)
    expect(warhammerName()).toHaveFocus()
    expect(listsIn()[0]).toContainElement(warhammerName())
  })

  it('keeps focus on a favorite the list draws anew, never on a row listed inside one open above it (ROADMAP item 110)', async () => {
    wide(720)
    const backpack = item('backpack', 'container', 'Backpack')
    const { rerender } = renderMoving(
      withFavorites([fireball, backpack, warhammer, perception, tools, slots]),
    )
    // Open in the first list, the Backpack lists what it holds, rows of its own.
    await userEvent.setup().click(openerOf('Backpack'))
    expect(
      within(favoriteIn('Backpack')).getAllByRole('listitem'),
    ).toHaveLength(2)
    act(() => warhammerName().focus())
    const was = warhammerName()

    // An order made elsewhere, which draws it anew in the second list.
    rerender(
      <Moving
        sheet={withFavorites([
          fireball,
          backpack,
          perception,
          warhammer,
          tools,
          slots,
        ])}
        onSave={showAtOnce}
      />,
    )
    await settle()

    expect(warhammerName()).not.toBe(was)
    expect(warhammerName()).toHaveFocus()
    expect(listsIn()[1]).toContainElement(warhammerName())
  })

  // One row for each way the list's open state reaches the row it's drawn as.
  it.each([
    ["an action's row", warhammer, 'Warhammer', 'BUTTON', asIs],
    [
      "a spell that rolls but isn't among the actions",
      item('misty', 'spell'),
      'Misty Step',
      'BUTTON',
      (sheet: CharacterSheet) => {
        const misty = sheet.spells
          .flatMap(level => level.spells)
          .find(({ id }) => id === 'misty')
        Object.assign(misty ?? {}, { damage: ROLLS })
        return sheet
      },
    ],
    [
      'a spell that rolls nothing',
      item('cure', 'spell'),
      'Cure Wounds',
      'SUMMARY',
      asIs,
    ],
    [
      "a thing carried that rolls but isn't among the actions",
      item('warhammer', 'weapon'),
      'Warhammer',
      'BUTTON',
      (sheet: CharacterSheet) => {
        const warhammer = sheet.inventory.sections
          .flatMap(section => section.items)
          .find(({ id }) => id === 'warhammer')
        Object.assign(warhammer ?? {}, { damage: ROLLS })
        return offActions(sheet, 'warhammer')
      },
    ],
    [
      'a thing carried that rolls nothing',
      item('rope', 'loot'),
      'Hempen Rope',
      'SUMMARY',
      asIs,
    ],
    [
      "a feature that rolls but isn't among the actions",
      item('second-wind', 'feat'),
      'Second Wind',
      'BUTTON',
      (sheet: CharacterSheet) => {
        const [fighter] = sheet.features
        fighter.features[0] = { ...fighter.features[0], damage: ROLLS }
        return offActions(sheet, 'second-wind')
      },
    ],
    [
      'a feature that rolls nothing',
      item('darkvision', 'feat'),
      'Darkvision',
      'SUMMARY',
      asIs,
    ],
  ])(
    'keeps %s open to its description as it moves to the other list (ROADMAP item 74)',
    async (_what, favorite, name, drawn, sheetOf) => {
      const user = userEvent.setup()
      wide(720)
      renderMoving(
        sheetOf(
          withFavorites([fireball, bless, favorite, perception, tools, slots]),
        ),
      )
      // Drawn as the row says, last of the first list.
      expect(openerOf(name).tagName).toBe(drawn)
      expect(listsIn()[0].lastElementChild).toBe(favoriteIn(name))

      await user.click(openerOf(name))
      await settle()
      expect(isOpen(openerOf(name))).toBe(true)
      fireEvent.contextMenu(openerOf(name))
      await user.click(
        within(screen.getByRole('menu', { name })).getByRole('menuitem', {
          name: 'Move down',
        }),
      )
      await settle()

      expect(listsIn()[1].firstElementChild).toBe(favoriteIn(name))
      expect(isOpen(openerOf(name))).toBe(true)
    },
  )

  // An action's row is open only as the list says, so it couldn't close again; a row that rolls
  // nothing closes its own details, and would open again as it's drawn anew.
  it.each([
    ["an action's row", warhammer, 'Warhammer'],
    ['a row that rolls nothing', item('rope', 'loot'), 'Hempen Rope'],
  ])(
    'closes %s again, and it stays closed as it moves to the other list (ROADMAP item 74)',
    async (_what, favorite, name) => {
      const user = userEvent.setup()
      wide(720)
      renderMoving(
        withFavorites([fireball, bless, favorite, perception, tools, slots]),
      )
      await user.click(openerOf(name))
      await settle()
      expect(isOpen(openerOf(name))).toBe(true)

      await user.click(openerOf(name))
      await settle()
      expect(isOpen(openerOf(name))).toBe(false)
      fireEvent.contextMenu(openerOf(name))
      await user.click(
        within(screen.getByRole('menu', { name })).getByRole('menuitem', {
          name: 'Move down',
        }),
      )
      await settle()

      expect(listsIn()[1].firstElementChild).toBe(favoriteIn(name))
      expect(isOpen(openerOf(name))).toBe(false)
    },
  )

  it('opens a favorite again as it was once Reorder closes, by Cancel or by Save order (ROADMAP item 74)', async () => {
    const user = userEvent.setup()
    renderMoving(withFavorites())
    await user.click(warhammerName())
    const before = favoriteIn('Warhammer')
    expect(isOpen(openerOf('Warhammer'))).toBe(true)

    await user.click(reorder())
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    // Drawn anew, as Reorder took the card's place, and open as it was.
    expect(before.isConnected).toBe(false)
    expect(isOpen(openerOf('Warhammer'))).toBe(true)

    await user.click(reorder())
    await user.click(
      screen.getByRole('button', { name: 'Move Warhammer down' }),
    )
    await user.click(screen.getByRole('button', { name: 'Save order' }))
    expect(isOpen(openerOf('Warhammer'))).toBe(true)
  })

  it('takes focus to Reorder’s heading as it opens, and back to Reorder as Cancel or Save order closes it', async () => {
    const user = userEvent.setup()
    const save = renderOrdering()
    await user.click(reorder())
    const heading = screen.getByRole('heading', {
      level: 3,
      name: 'Reorder favorites',
    })
    expect(heading).toHaveFocus()
    expect(
      screen.getByRole('region', { name: 'Reorder favorites' }),
    ).toContainElement(screen.getByRole('button', { name: 'Save order' }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(reorder()).toHaveFocus()

    await user.click(reorder())
    await user.click(
      screen.getByRole('button', { name: 'Move Warhammer down' }),
    )
    await user.click(screen.getByRole('button', { name: 'Save order' }))
    expect(save).toHaveBeenCalledTimes(1)
    expect(reorder()).toHaveFocus()
  })

  it('offers Move down alone on the first that moves, which sends the order with it second', async () => {
    const user = userEvent.setup()
    const save = renderOrdering()
    fireEvent.contextMenu(
      screen.getByRole('button', { name: /^Warhammer/, expanded: false }),
      { button: 2 },
    )
    const menu = screen.getByRole('menu', { name: 'Warhammer' })
    expect(itemsOf(menu)).toEqual(['Remove from favorites', 'Move down'])
    await user.click(within(menu).getByRole('menuitem', { name: 'Move down' }))
    expect(save).toHaveBeenCalledWith(
      [
        'activity:staff.cast-fireball',
        'item:warhammer',
        'effect:blessed',
        'skill:prc',
        'tool:thief',
        'slots:spell1',
      ],
      'Warhammer',
      // A step from its own menu (ROADMAP item 104).
      true,
    )
  })

  it.each([
    [
      "one of an item's other activities",
      'Javelin',
      'Javelin: its other activities',
      'Throw',
    ],
    ['what a container holds', 'Backpack', 'In the Backpack', 'Hempen Rope'],
  ])(
    'offers Move up and Move down on a favorite listed inside another, %s, only on its own row (ROADMAP item 103)',
    async (_what, opened, list, name) => {
      const save = jest.fn()
      const sheet = withJavelin(
        withFavorites([
          item('javelin', 'weapon', 'Javelin'),
          {
            ...JAVELIN_ATTACK,
            type: 'activity',
            id: 'throw',
            itemId: 'javelin',
            itemType: 'weapon',
            itemName: 'Javelin',
            name: 'Throw',
            img: null,
            range: '30/120 ft',
          },
          item('backpack', 'container', 'Backpack'),
          item('rope', 'loot', 'Hempen Rope'),
          warhammer,
        ]),
      )
      const offering = offeringFavorites([
        'item:javelin',
        'activity:javelin.throw',
        'item:backpack',
        'item:rope',
        'item:warhammer',
      ])
      render(
        <Favoriting
          value={offering.value}
          ordering={{ on: true, arrange: entries => entries, save }}
        >
          <FavoritesStrip {...propsFor(sheet)} />
        </Favoriting>,
      )
      await userEvent.setup().click(openerOf(opened))
      const inside = within(screen.getByRole('list', { name: list }))
        .getByText(name)
        .closest('summary, [tabindex="0"]') as HTMLElement

      // Where it's listed inside the other, it keeps its place; among them, it moves.
      expect(await offeredOn(inside, name)).toEqual(['Remove from favorites'])
      expect(await offeredOn(openerOf(name), name)).toEqual([
        'Remove from favorites',
        'Move up',
        'Move down',
      ])
      expect(save).not.toHaveBeenCalled()
    },
  )

  // ROADMAP item 47: a skill, a tool and spell slots, which have no favorites entry of their own.
  it.each([
    [
      'a skill',
      'Perception check',
      'Move up',
      ['skill:prc', 'effect:blessed'],
      'Perception',
    ],
    [
      'a tool',
      "Thieves' Tools check",
      'Move down',
      ['slots:spell1', 'tool:thief'],
      "Thieves' Tools",
    ],
  ])(
    'offers Move up and Move down on %s among them, after its ways to roll, which rolls nothing',
    async (_kind, button, move, moved, name) => {
      const user = userEvent.setup()
      const save = renderOrdering()
      onRoll.mockClear()
      fireEvent.contextMenu(
        screen.getByRole('button', { name: new RegExp(`^${button}`) }),
      )
      const menu = screen.getByRole('menu', { name: new RegExp(`^${button}`) })
      expect(itemsOf(menu)).toEqual([
        'Roll with advantage',
        'Roll with disadvantage',
        'Modify roll…',
        'Move up',
        'Move down',
      ])
      await user.click(within(menu).getByRole('menuitem', { name: move }))
      expect(screen.queryByRole('menu')).toBeNull()
      expect(save).toHaveBeenCalledTimes(1)
      const [[order, label, step]] = save.mock.calls
      expect(order.join(' ')).toContain(moved.join(' '))
      expect(label).toBe(name)
      expect(step).toBe(true)
      expect(onRoll).not.toHaveBeenCalled()
    },
  )

  it('gives spell slots among them a menu of their own, Move up alone as they are last, on a row that takes focus for it', async () => {
    const user = userEvent.setup()
    const save = renderOrdering()
    const row = rowOf('1st Level')
    expect(row).toHaveAttribute('tabindex', '0')
    fireEvent.contextMenu(row, { button: 2 })
    const menu = screen.getByRole('menu', { name: '1st Level' })
    expect(itemsOf(menu)).toEqual(['Move up'])
    await user.click(within(menu).getByRole('menuitem'))
    expect(save).toHaveBeenCalledWith(
      [
        'item:warhammer',
        'activity:staff.cast-fireball',
        'effect:blessed',
        'skill:prc',
        'slots:spell1',
        'tool:thief',
      ],
      '1st Level',
      true,
    )
    // An old-style resource stays first: no menu, no moves.
    expect(
      fireEvent.contextMenu(rowOf('Superiority Dice'), { button: 2 }),
    ).toBe(true)
    expect(screen.queryByRole('menu')).toBeNull()
  })

  // One favorite alone that moves has nowhere to go, so nothing is offered of it: here spell slots
  // beside an old-style resource, which never moves.
  it('offers no Reorder, and spell slots no menu, on a row that takes no focus, where they alone among them may move', () => {
    renderOrdering(
      sheetFavorites().filter(
        ({ type }) => type === 'resource' || type === 'slots',
      ),
    )
    expect(rows()).toHaveLength(2)
    expect(
      screen.queryByRole('button', { name: 'Reorder favorites' }),
    ).toBeNull()
    const row = rowOf('1st Level')
    expect(row).not.toHaveAttribute('tabindex')
    expect(fireEvent.contextMenu(row, { button: 2 })).toBe(true)
    expect(screen.queryByRole('menu')).toBeNull()
  })
})

/** Shows a tab of the sheet, in the pane. */
const show = (name: string) =>
  userEvent
    .setup()
    .click(screen.getByRole('tab', { name: new RegExp(`^${name}`) }))

/** A favorite in the pane's strip, as its menu opens from it, by its name. */
const favoriteRow = (name: string) => {
  const item = within(screen.getByRole('region', { name: 'Favorites' }))
    .getByText(name)
    .closest('li') as HTMLElement
  return (item.querySelector(':scope > details > summary') ??
    within(item).getAllByRole('button', { expanded: false })[0]) as HTMLElement
}

/** A feature's row in the pane, as its menu opens from it: its summary. */
const featureRow = (name: string) =>
  (screen.getByText(name).closest('li') as HTMLElement).querySelector(
    ':scope > details > summary',
  ) as HTMLElement

describe('components/character-sheet/favorites, while the sheet is a form’s, from module 0.40.0', () => {
  beforeEach(() => {
    globalThis.fetch = jest.fn(() => new Promise<Response>(() => {}))
  })

  afterEach(() => {
    jest.restoreAllMocks()
    localStorage.clear()
  })

  /** Thorin's pane, its game taking favorites, as his sheet says: his own, or a form's. */
  const pane = (sheet: CharacterSheet) => (
    <CharacterPane
      characterId='char-1'
      name='Thorin Oakenshield'
      sheet={toTableSheet(sheet, GAME)}
      favorites
    />
  )

  it('offers neither Remove from favorites on them nor Add to favorites elsewhere, and both again once the sheet is the character’s own (round 0.40.0 §5.9)', async () => {
    const thorin = withFavorites()
    const { rerender } = render(pane({ ...thorin, form: wolfForm() }))

    await show('Actions')
    // An item, an activity and an effect among them: no menu at all, the browser's own.
    for (const name of ['Warhammer', 'Cast Fireball', 'Bless']) {
      expect(fireEvent.contextMenu(favoriteRow(name), { button: 2 })).toBe(true)
      expect(screen.queryByRole('menu')).toBeNull()
    }
    await show('Features')
    expect(fireEvent.contextMenu(featureRow('Darkvision'), { button: 2 })).toBe(
      true,
    )
    expect(screen.queryByRole('menu')).toBeNull()

    rerender(pane(thorin))
    fireEvent.contextMenu(featureRow('Darkvision'), { button: 2 })
    expect(itemsOf(screen.getByRole('menu', { name: 'Darkvision' }))).toEqual([
      'Add to favorites',
    ])
    await userEvent.keyboard('{Escape}')
    await show('Actions')
    for (const name of ['Warhammer', 'Cast Fireball', 'Bless']) {
      fireEvent.contextMenu(favoriteRow(name), { button: 2 })
      expect(itemsOf(screen.getByRole('menu', { name }))).toEqual([
        'Remove from favorites',
      ])
      await userEvent.keyboard('{Escape}')
    }
  })
})

/** What a favorite's menu offers, opened by a right-click on what opens it. */
const favoriteMenuOf = async (name: string) => {
  fireEvent.contextMenu(favoriteRow(name), { button: 2 })
  const items = itemsOf(screen.getByRole('menu', { name }))
  await userEvent.keyboard('{Escape}')
  return items
}

describe('components/character-sheet/favorites, spells prepared and unprepared, from module 0.42.1 (round 0.42.1 §P.4)', () => {
  beforeEach(() => {
    globalThis.fetch = jest.fn(() => new Promise<Response>(() => {}))
  })

  afterEach(() => {
    jest.restoreAllMocks()
    localStorage.clear()
  })

  const witchBolt = {
    name: 'Witch Bolt',
    toHit: 4,
    attackId: 'witchAttack',
    damage: [{ formula: '1d12', type: 'Lightning', healing: false }],
  }

  /**
   * Thorin's sheet, Witch Bolt and Alarm his favorites: Witch Bolt prepared or not, and once
   * prepared listed among his actions, as the module lists a spell that attacks, so drawn as one.
   */
  const preparing = (witch: 0 | 1): CharacterSheet => {
    const sheet = withFavorites([
      item('witch', 'spell', 'Witch Bolt'),
      item('alarm', 'spell', 'Alarm'),
    ])
    const [cantrips, first, ...spellbook] = sheet.spells
    return {
      ...sheet,
      actions:
        witch === 1
          ? [
              {
                id: 'action',
                label: 'Actions',
                actions: [
                  sheetAction({
                    id: 'witch',
                    type: 'spell',
                    level: 1,
                    ...witchBolt,
                  }),
                ],
              },
            ]
          : [],
      spells: [
        cantrips,
        {
          ...first,
          spells: [
            ...first.spells,
            sheetSpell({ id: 'witch', prepared: witch, ...witchBolt }),
          ],
        },
        ...spellbook,
      ],
    }
  }

  /** The strip inside a pane that offers favorites and prepares spells, as the pane does. */
  function Preparer({ sheet }: Readonly<{ sheet: CharacterSheet }>) {
    const props = propsFor(sheet)
    const value = usePreparing({
      on: true,
      spells: props.sheet.spells,
      states: new Map(),
      send: () => 'use-1',
    })
    return (
      <Favoriting value={offeringFavorites(['item:witch', 'item:alarm']).value}>
        <Preparing value={value}>
          <FavoritesStrip {...props} />
        </Preparing>
      </Favoriting>
    )
  }

  it('offers Prepare after Remove from favorites on a spell not prepared, drawn as a spell', async () => {
    render(<Preparer sheet={preparing(0)} />)
    expect(await favoriteMenuOf('Witch Bolt')).toEqual([
      'Remove from favorites',
      'Prepare',
    ])
    // One that rolls nothing, by its row.
    expect(await favoriteMenuOf('Alarm')).toEqual([
      'Remove from favorites',
      'Prepare',
    ])
  })

  it('offers Unprepare after Remove from favorites on a prepared spell drawn as an action, as the Actions tab lists it', async () => {
    const { rerender } = render(<Preparer sheet={preparing(0)} />)
    rerender(<Preparer sheet={preparing(1)} />)
    // The same favorite, an action's row now: its name has no summary.
    expect(
      screen.getByRole('button', { name: /^Witch Bolt/, expanded: false }),
    ).toBeInTheDocument()
    expect(await favoriteMenuOf('Witch Bolt')).toEqual([
      'Remove from favorites',
      'Unprepare',
    ])
  })

  it('offers neither outside a pane that prepares spells', async () => {
    render(
      <Favoriting value={offeringFavorites(['item:witch', 'item:alarm']).value}>
        <FavoritesStrip {...propsFor(preparing(1))} />
      </Favoriting>,
    )
    expect(await favoriteMenuOf('Witch Bolt')).toEqual([
      'Remove from favorites',
    ])
    expect(await favoriteMenuOf('Alarm')).toEqual(['Remove from favorites'])
  })
})
