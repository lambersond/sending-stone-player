import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { UsePicker } from './use-picker'
import {
  asks,
  enchantPicks,
  SELF,
  selfPick,
  targetsOf,
  targetsFor as useTargetsOf,
} from './utils'
import { belongingsOf } from '@/features/sheet/utils/enchantments'
import { TableApiContext } from '@/hooks/use-table-api'
import {
  castingSheet,
  enchantingSheet,
  sheetAction,
  sheetSpell,
  summoningSheet,
  summonProfile,
  transformProfile,
  transformUse,
  WAND_LEVELS,
  wildCompanionAction,
} from '@/mocks/sending-stone'
import { castIndex } from '@/utils/casts'
import { activityActions, itemAction, spellAction } from '@/utils/sheet-actions'
import type { Picking } from './types'
import type { Belonging } from '@/features/sheet/types'
import type { TableSeat } from '@/types/character'
import type {
  SheetAction,
  SheetSlotSpend,
  SheetSpellSection,
  SheetUse,
  CastIndex,
} from '@/types/sending-stone'
import type { TableCombat, TableCombatant } from '@/types/table'

const combatant = (
  fields: Partial<TableCombatant> & Pick<TableCombatant, 'id' | 'name'>,
): TableCombatant => ({
  initiative: 10,
  defeated: false,
  side: 'other',
  ...fields,
})

const fight: TableCombat = {
  id: 'cmbt1',
  name: null,
  underWay: true,
  active: true,
  round: 2,
  combatants: [
    combatant({ id: 'goblin1', name: 'Goblin', initiative: 18 }),
    combatant({ id: 'thorin1', name: 'Thorin Oakenshield', side: 'me' }),
    combatant({ id: 'vex1', name: 'Vex', side: 'party' }),
    combatant({ id: 'boss1', name: 'Goblin Boss', initiative: 4 }),
    combatant({ id: 'wolf1', name: 'Wolf', defeated: true }),
  ],
}

/** The chips a row offers: their text, whether each is chosen, and whether it can be. */
const chips = (row: string) =>
  within(screen.getByRole('radiogroup', { name: row }))
    .getAllByRole('radio')
    .map(radio => [
      radio.textContent,
      radio.getAttribute('aria-checked'),
      (radio as HTMLButtonElement).disabled,
    ])

/** Slots of 1st to 3rd level, the 2nd used up. */
const spellbook: SheetSpellSection[] = [
  {
    id: 'spell1',
    label: '1st Level',
    slots: { value: 2, max: 4, level: 1 },
    spells: [
      sheetSpell({ id: 'bless', name: 'Bless' }),
      sheetSpell({ id: 'cure', name: 'Cure Wounds' }),
      sheetSpell({ id: 'orb', name: 'Chromatic Orb' }),
      sheetSpell({ id: 'shield', name: 'Shield' }),
    ],
  },
  {
    id: 'spell2',
    label: '2nd Level',
    slots: { value: 0, max: 3, level: 2 },
    spells: [],
  },
  {
    id: 'spell3',
    label: '3rd Level',
    slots: { value: 1, max: 2, level: 3 },
    spells: [sheetSpell({ id: 'fireball', name: 'Fireball', level: 3 })],
  },
]

const use = (
  type: SheetUse['type'],
  targets: Partial<SheetUse['targets']> = {},
): SheetUse => ({
  id: 'act',
  type,
  targets: {
    self: false,
    area: false,
    count: null,
    perLevel: null,
    affects: 'creature',
    ...targets,
  },
})

const spell = (
  id: string,
  name: string,
  level: number,
  fields: Partial<SheetAction> = {},
) => sheetAction({ id, name, type: 'spell', level, ...fields })

/** Cure Wounds, one target at every level, its count kept as the 2014 Hold Person's is. */
const cureWounds = (fields: Partial<SheetUse['targets']> = {}) =>
  spell('cure', 'Cure Wounds', 1, {
    activity: use('heal', {
      count: 1,
      perLevel: null,
      affects: 'ally',
      ...fields,
    }),
  })

/** A spell's save each turn, such as Spirit Guardians', after it's cast at its 1st-level slots. */
const aura = spell('shield', 'Shield (Emanation Save)', 1, {
  activity: use('save', { count: 1 }),
  consumesSlot: false,
})

const warhammer = sheetAction({
  id: 'warhammer',
  name: 'Warhammer',
  type: 'weapon',
  attackId: 'swing',
  toHit: 7,
})
const attacking = (action: SheetAction): Picking => ({
  kind: 'attack',
  action,
  request: { label: `${action.name} attack`, modifier: 7 },
})
const using = (action: SheetAction): Picking => ({ kind: 'use', action })

const renderPicker = (
  picking: Picking,
  {
    combat = fight,
    last,
    areas,
    casts,
    selfTargets,
    moreTargets,
    asIsTargets,
    areaCheck,
    seat,
    book = spellbook,
    castOff,
  }: {
    combat?: TableCombat | null
    last?: string
    areas?: boolean
    casts?: CastIndex
    selfTargets?: boolean
    moreTargets?: boolean
    /** Whether the game takes the player's targets on a use finished in Foundry (item 174). */
    asIsTargets?: boolean
    areaCheck?: boolean
    /** The Gamemaster's seat (#156), where it's opened there; a player's page has none. */
    seat?: TableSeat
    /** The slots and spells it's made with, `spellbook`'s unless given. */
    book?: SheetSpellSection[]
    /** Whether the seat's switch greys a use with no slot left for it (item 139). */
    castOff?: boolean
  } = {},
) => {
  const onPick = jest.fn()
  const onClose = jest.fn()
  const picker = (
    <UsePicker
      picking={picking}
      combat={combat ?? undefined}
      spellbook={book}
      casts={casts}
      last={last}
      areas={areas}
      selfTargets={selfTargets}
      moreTargets={moreTargets}
      asIsTargets={asIsTargets}
      areaCheck={areaCheck}
      castOff={castOff}
      onPick={onPick}
      onClose={onClose}
    />
  )
  render(
    seat ? <TableApiContext value={seat}>{picker}</TableApiContext> : picker,
  )
  return { onPick, onClose }
}

/**
 * The picker's own live line, from module 0.56.0, the last in the dialog: what a screen reader is
 * told of the warning, said as more are ticked than it takes.
 */
const warningLine = () =>
  within(screen.getByRole('dialog'))
    .getAllByText(
      (_, element) => element?.getAttribute('aria-live') === 'polite',
    )
    .at(-1)

/** The warning's words where they're shown beside its icon, if they are. */
const shownWords = (words: string) =>
  screen.queryByText(words, { selector: 'div' })

/** The buttons of the picker open, but its Close, as they read. */
const buttons = () =>
  within(screen.getByRole('dialog'))
    .getAllByRole('button')
    .slice(1)
    .map(button => button.textContent)

describe('components/character-sheet/use-picker', () => {
  it('can attack anyone in the combat but the attacker', () => {
    expect(targetsOf(fight).map(({ id }) => id)).toEqual([
      'goblin1',
      'vex1',
      'boss1',
      'wolf1',
    ])
    expect(targetsOf()).toEqual([])
  })

  it('offers help to you and your allies first, and harm to all but you', () => {
    const cure = spell('cure', 'Cure Wounds', 1, {
      activity: use('heal', { count: 1, affects: 'ally' }),
    })
    const fireball = spell('fireball', 'Fireball', 3, {
      activity: use('save', { area: true }),
    })
    const shield = spell('shield', 'Shield', 1, {
      activity: use('utility', { self: true, affects: 'self' }),
    })
    expect(useTargetsOf(cure, fight).map(({ id }) => id)).toEqual([
      'thorin1',
      'vex1',
      'goblin1',
      'boss1',
      'wolf1',
    ])
    // Its caster may be caught in it too, last.
    expect(useTargetsOf(fireball, fight).map(({ id }) => id)).toEqual([
      'goblin1',
      'vex1',
      'boss1',
      'wolf1',
      'thorin1',
    ])
    expect(useTargetsOf(shield, fight)).toEqual([])
    expect(useTargetsOf(fireball)).toEqual([])
  })

  it('asks before an attack or a use only whom at, in a fight, or with what, where there is a choice', () => {
    const shield = spell('shield', 'Shield', 1, {
      activity: use('utility', { self: true, affects: 'self' }),
    })
    const surge = sheetAction({
      id: 'surge',
      name: 'Action Surge',
      activity: use('utility', { affects: null }),
    })
    const cantrip = spell('bolt', 'Fire Bolt', 0, {
      attackId: 'bolt',
      toHit: 5,
    })
    const bow = sheetAction({
      id: 'bow',
      name: 'Longbow',
      type: 'weapon',
      attackId: 'shoot',
      ammunition: [
        { id: 'arrows', name: 'Arrows', quantity: 12 },
        { id: 'silver', name: 'Silvered Arrows', quantity: 3 },
      ],
    })
    expect(asks(attacking(warhammer), fight, spellbook)).toBe(true)
    expect(asks(attacking(warhammer), undefined, spellbook)).toBe(false)
    expect(asks(attacking(cantrip), undefined, spellbook)).toBe(false)
    expect(asks(attacking(bow), undefined, spellbook)).toBe(true)
    // Shield can be cast with 1st- or 3rd-level slots.
    expect(asks(using(shield), fight, spellbook)).toBe(true)
    expect(asks(using(surge), fight, spellbook)).toBe(false)
  })

  it('lists who can be attacked, others first with the last target first among them, then allies, marking the defeated, then no one', async () => {
    const user = userEvent.setup()
    const { onPick } = renderPicker(attacking(warhammer), { last: 'boss1' })

    const dialog = screen.getByRole('dialog', { name: 'Warhammer attack' })
    const [close, ...buttons] = within(dialog).getAllByRole('button')
    expect(close).toHaveAccessibleName('Close')
    expect(buttons.map(button => button.textContent)).toEqual([
      'Goblin BossLast target',
      'Goblin',
      'WolfDefeated',
      'Vex, Ally',
      'No target',
    ])
    await user.click(
      within(dialog).getByRole('button', { name: /^Goblin Boss/ }),
    )
    expect(onPick).toHaveBeenCalledWith({ targets: [fight.combatants[3]] })
    await user.click(within(dialog).getByRole('button', { name: 'No target' }))
    expect(onPick).toHaveBeenLastCalledWith({ targets: [] })
  })

  it('attacks with the ammunition and mode chosen, preset to the first left, out of a fight too', async () => {
    const user = userEvent.setup()
    const bow = sheetAction({
      id: 'bow',
      name: 'Longbow',
      type: 'weapon',
      attackId: 'shoot',
      ammunition: [
        { id: 'broken', name: 'Broken Arrows', quantity: 0 },
        { id: 'arrows', name: 'Arrows', quantity: 12 },
        { id: 'silver', name: 'Silvered Arrows', quantity: 3 },
      ],
      attackModes: [
        { value: 'oneHanded', label: 'One-Handed' },
        { value: 'thrown', label: 'Thrown' },
      ],
    })
    const { onPick } = renderPicker(attacking(bow), { combat: null })

    expect(
      screen.getByRole('radio', { name: 'Broken Arrows, 0 left' }),
    ).toBeDisabled()
    expect(
      screen.getByRole('radio', { name: 'Arrows, 12 left' }),
    ).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('radio', { name: 'One-Handed' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    await user.click(
      screen.getByRole('radio', { name: 'Silvered Arrows, 3 left' }),
    )
    await user.click(screen.getByRole('radio', { name: 'Thrown' }))
    await user.click(screen.getByRole('button', { name: 'Attack' }))

    expect(onPick).toHaveBeenCalledWith({
      targets: [],
      ammunition: 'silver',
      attackMode: 'thrown',
    })
  })

  it('casts a spell attack with the slot chosen, preset as dnd5e would, the slots left showing', async () => {
    const user = userEvent.setup()
    const orb = spell('orb', 'Chromatic Orb', 1, {
      attackId: 'orbCast',
      toHit: 5,
    })
    const { onPick } = renderPicker(attacking(orb))

    expect(
      screen.getByRole('radio', { name: '1st Level, 2 slots left' }),
    ).toHaveAttribute('aria-checked', 'true')
    expect(
      screen.getByRole('radio', { name: '2nd Level, 0 slots left' }),
    ).toBeDisabled()
    await user.click(
      screen.getByRole('radio', { name: '3rd Level, 1 slot left' }),
    )
    await user.click(screen.getByRole('button', { name: /^Goblin$/ }))

    expect(onPick).toHaveBeenCalledWith({
      targets: [fight.combatants[0]],
      slot: 'spell3',
    })
  })

  it('uses an activity that spends no slot at the level chosen, one with none left too', async () => {
    const user = userEvent.setup()
    const { onPick } = renderPicker(using(aura))

    const levels = screen.getByRole('radiogroup', { name: 'At level' })
    expect(
      within(levels)
        .getAllByRole('radio')
        .map(radio => [
          radio.textContent,
          radio.getAttribute('aria-checked'),
          (radio as HTMLButtonElement).disabled,
        ]),
    ).toEqual([
      ['1st', 'true', false],
      ['2nd', 'false', false],
      ['3rd', 'false', false],
    ])
    expect(
      screen.getByText('Choose who to use it at. Up to 1 at 1st level.'),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: '2nd Level' }))
    expect(
      screen.getByText('Choose who to use it at. Up to 1 at 2nd level.'),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /^Goblin$/ }))

    expect(onPick).toHaveBeenCalledWith({
      targets: [fight.combatants[0]],
      slot: 'spell2',
    })
  })

  // ROADMAP item 192: a later roll, at the slot its spell was cast with, while it has it still.
  it.each([
    ['at the slot it’s told to', 'spell3', '3rd'],
    ['as ever, told one it doesn’t offer', 'spell9', '1st'],
  ])('starts %s', (_, startAt, level) => {
    renderPicker({ ...using(aura), startAt })
    expect(chips('At level').find(([, chosen]) => chosen === 'true')).toEqual([
      level,
      'true',
      false,
    ])
  })

  /** Every slot of a spellbook spent. */
  const spentOf = (book: SheetSpellSection[]) =>
    book.map(section => ({
      ...section,
      slots: section.slots && { ...section.slots, value: 0 },
    }))
  const summoner = summoningSheet()
  const enchanter = enchantingSheet()
  /**
   * Each kind of Go a spell is made with, its slots all spent: the picking, its spellbook and what
   * it may enchant, who's ticked first where it's made at those ticked, and its Go's, by name.
   */
  const GOS: {
    goes: string
    picking: Picking
    combat?: TableCombat
    book: SheetSpellSection[]
    belongings?: ReadonlyMap<string, Belonging>
    tick?: RegExp
    names: (string | RegExp)[]
  }[] = [
    {
      goes: 'Cure Wounds’ taps and No target',
      picking: using(cureWounds()),
      combat: fight,
      book: spentOf(spellbook),
      names: [/^Vex/, 'No target'],
    },
    {
      goes: 'Bless’s Cast at those ticked',
      picking: using(
        spell('bless', 'Bless', 1, {
          activity: use('utility', { count: 3, perLevel: 1, affects: 'ally' }),
        }),
      ),
      combat: fight,
      book: spentOf(spellbook),
      tick: /^Vex/,
      names: ['Cast at 1 target'],
    },
    {
      goes: 'Find Familiar’s Cast',
      picking: using(spellAction(summoner.spells[0].spells[0])!),
      combat: fight,
      book: spentOf(summoner.spells),
      names: ['Cast'],
    },
    {
      goes: 'Magic Weapon’s items and Leave it on the card',
      picking: using(spellAction(enchanter.spells[1].spells[0])!),
      combat: fight,
      book: spentOf(enchanter.spells),
      belongings: belongingsOf(enchanter),
      names: ['Longsword', /^Leave it on the card/],
    },
    {
      goes: 'Chromatic Orb’s Attack, out of an encounter',
      picking: attacking(
        spell('orb', 'Chromatic Orb', 1, { attackId: 'orbCast', toHit: 5 }),
      ),
      book: spentOf(spellbook),
      names: ['Attack'],
    },
  ]
  it.each(
    GOS.flatMap(go => [
      { ...go, castOff: true, state: 'on', does: 'held' },
      { ...go, castOff: false, state: 'off', does: 'sent' },
    ]),
  )(
    'with no slot left and the switch $state, $goes: $does (item 139)',
    async ({ picking, combat, book, belongings, tick, names, castOff }) => {
      const user = userEvent.setup()
      const onPick = jest.fn()
      render(
        <UsePicker
          picking={picking}
          combat={combat}
          spellbook={book}
          belongings={belongings}
          castOff={castOff}
          onPick={onPick}
          onClose={jest.fn()}
        />,
      )

      const dialog = screen.getByRole('dialog')
      if (tick)
        await user.click(within(dialog).getByRole('checkbox', { name: tick }))
      const gos = names.map(name =>
        within(dialog).getByRole('button', { name }),
      )
      for (const go of gos) {
        expect((go as HTMLButtonElement).disabled).toBe(castOff)
      }
      await user.click(gos[0])
      expect(onPick).toHaveBeenCalledTimes(castOff ? 0 : 1)
    },
  )

  it('asks first before a slot above a spell’s own level, its own spent, while the switch is on (item 139)', async () => {
    const user = userEvent.setup()
    const onPick = jest.fn()
    const onClose = jest.fn()
    const aid = spell('aid', 'Aid', 2, {
      activity: use('heal', { count: 3, affects: 'ally' }),
    })
    render(
      <UsePicker
        picking={using(aid)}
        combat={fight}
        spellbook={spellbook.map(section =>
          section.id === 'spell2'
            ? { ...section, spells: [sheetSpell({ id: 'aid', name: 'Aid' })] }
            : section,
        )}
        castOff
        onPick={onPick}
        onClose={onClose}
      />,
    )
    const title = 'Cast with a 3rd-level spell slot?'
    const prompt = () => screen.getByRole('dialog', { name: title })
    const go = () =>
      user.click(screen.getByRole('button', { name: 'Cast at 1 target' }))

    // Its own level spent, it opens on the 3rd.
    await user.click(screen.getByRole('checkbox', { name: /^Vex/ }))
    await go()
    expect(
      within(prompt()).getByText(
        'No 2nd-level spell slots are left for Aid. 1 of 2 left, 0 once it’s spent.',
      ),
    ).toBeInTheDocument()
    const back = within(prompt()).getByRole('button', { name: 'Back' })
    expect(back).toHaveFocus()
    expect(
      within(prompt()).getByRole('button', { name: 'Cast' }),
    ).toBeInTheDocument()

    // Back, and Escape, leave the picker as it was, open, sending nothing.
    await user.click(back)
    expect(screen.queryByRole('dialog', { name: title })).toBeNull()
    expect(onClose).not.toHaveBeenCalled()
    await go()
    fireEvent(prompt(), new Event('close'))
    expect(screen.queryByRole('dialog', { name: title })).toBeNull()
    expect(onClose).not.toHaveBeenCalled()
    expect(screen.getByRole('checkbox', { name: /^Vex/ })).toBeChecked()
    expect(
      screen.getByRole('radio', { name: '3rd Level, 1 slot left' }),
    ).toHaveAttribute('aria-checked', 'true')
    expect(onPick).not.toHaveBeenCalled()

    await go()
    await user.click(within(prompt()).getByRole('button', { name: 'Cast' }))
    expect(onPick).toHaveBeenCalledTimes(1)
    expect(onPick).toHaveBeenCalledWith({
      targets: [fight.combatants[2]],
      slot: 'spell3',
    })
  })

  it('heals the one tapped, or no one', async () => {
    const user = userEvent.setup()
    const cure = spell('cure', 'Cure Wounds', 1, {
      activity: use('heal', { count: 1, affects: 'ally' }),
    })
    const { onPick } = renderPicker(using(cure))

    const dialog = screen.getByRole('dialog', { name: 'Cure Wounds' })
    expect(
      within(dialog).getByText(
        'Choose who to cast it at. Up to 1 at 1st level.',
      ),
    ).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: /^Vex/ }))
    expect(onPick).toHaveBeenCalledWith({
      targets: [fight.combatants[2]],
      slot: 'spell1',
    })
  })

  it('names the level a spell at one target is cast at, and says nothing more of its one target (v0.55)', async () => {
    const user = userEvent.setup()
    // A count of 1 that Foundry keeps at every level, as the 2014 Hold Person's is.
    const cure = spell('cure', 'Cure Wounds', 1, {
      activity: use('heal', { count: 1, perLevel: null, affects: 'ally' }),
    })
    renderPicker(using(cure))

    await user.click(
      screen.getByRole('radio', { name: '3rd Level, 1 slot left' }),
    )
    expect(
      screen.getByText('Choose who to cast it at. Up to 1 at 3rd level.'),
    ).toBeInTheDocument()
    cleanup()

    // Anything but a spell names no level.
    const hands = sheetAction({
      id: 'hands',
      name: 'Healing Hands',
      activity: use('heal', { count: 1, affects: 'ally' }),
    })
    renderPicker(using(hands))
    expect(screen.getByText('Choose who to use it at.')).toBeInTheDocument()
  })

  it('casts at those ticked, as many as the slot chosen lets it take', async () => {
    const user = userEvent.setup()
    const bless = spell('bless', 'Bless', 1, {
      activity: use('utility', { count: 3, perLevel: 1, affects: 'ally' }),
    })
    const { onPick } = renderPicker(using(bless))

    expect(
      screen.getByText('Tick who to target. Up to 3 at 1st level.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cast' })).toBeInTheDocument()
    for (const name of [/^Self/, /^Vex/, /^Goblin$/]) {
      await user.click(screen.getByRole('checkbox', { name }))
    }
    expect(
      screen.getByRole('checkbox', { name: /^Goblin Boss/ }),
    ).toBeDisabled()
    // A module before 0.56.0 takes no more: nothing to warn of.
    expect(screen.queryByRole('button', { name: /^Over/ })).toBeNull()
    expect(
      screen.getByRole('button', { name: 'Cast at 3 targets' }),
    ).toBeInTheDocument()

    // Cast at 3rd level, it takes two more.
    await user.click(
      screen.getByRole('radio', { name: '3rd Level, 1 slot left' }),
    )
    expect(
      screen.getByText('Tick who to target. Up to 5 at 3rd level.'),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('checkbox', { name: /^Goblin Boss/ }))
    await user.click(screen.getByRole('checkbox', { name: /^Vex/ }))
    await user.click(screen.getByRole('button', { name: 'Cast at 3 targets' }))

    expect(onPick).toHaveBeenCalledWith({
      targets: [fight.combatants[1], fight.combatants[0], fight.combatants[3]],
      slot: 'spell3',
    })
  })

  it('lets a spell take more than its count where the game takes them, with a warning (module 0.56.0)', async () => {
    const user = userEvent.setup()
    // The table's Bless, its count a plain 3, which Foundry keeps at every level.
    const bless = spell('bless', 'Bless', 1, {
      activity: use('utility', { count: 3, perLevel: null, affects: 'ally' }),
    })
    const { onPick } = renderPicker(using(bless), { moreTargets: true })
    const words = 'Over this spell’s limit of 3 at 3rd level.'

    await user.click(
      screen.getByRole('radio', { name: '3rd Level, 1 slot left' }),
    )
    expect(
      screen.getByText('Tick who to target. Up to 3 at 3rd level.'),
    ).toBeInTheDocument()
    for (const name of [/^Self/, /^Vex/, /^Goblin$/]) {
      await user.click(screen.getByRole('checkbox', { name }))
    }
    expect(screen.queryByRole('button', { name: /^Over/ })).toBeNull()
    expect(warningLine()).toBeEmptyDOMElement()
    const boss = screen.getByRole('checkbox', { name: /^Goblin Boss/ })
    expect(boss).toBeEnabled()
    await user.click(boss)
    expect(boss).toHaveAttribute('aria-checked', 'true')

    // The warning beside the button, its words its name, and said once in the live line.
    const warning = screen.getByRole('button', { name: words })
    expect(screen.getByText(words, { selector: 'p[aria-live="polite"]' })).toBe(
      warningLine(),
    )
    expect(shownWords(words)).toBeNull()
    // Its words show on a hover, and go with it.
    await user.hover(warning)
    expect(await screen.findByText(words, { selector: 'div' })).toBeVisible()
    await user.unhover(warning)
    await waitFor(() => expect(shownWords(words)).toBeNull())
    // A tap shows them; Escape hides them, and only them.
    fireEvent.click(warning)
    expect(await screen.findByText(words, { selector: 'div' })).toBeVisible()
    await user.keyboard('{Escape}')
    expect(shownWords(words)).toBeNull()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    // Nothing is under the lead but the list.
    expect(screen.queryByText(/^In Foundry/)).toBeNull()

    // Back within the count, the warning goes, and the live line says nothing.
    await user.click(boss)
    expect(screen.queryByRole('button', { name: /^Over/ })).toBeNull()
    expect(warningLine()).toBeEmptyDOMElement()
    await user.click(boss)
    await user.click(screen.getByRole('button', { name: 'Cast at 4 targets' }))
    expect(onPick).toHaveBeenCalledTimes(1)
    const [{ targets, slot }] = onPick.mock.calls[0]
    expect(slot).toBe('spell3')
    expect(targets.map(({ id }: TableCombatant) => id).toSorted()).toEqual([
      'boss1',
      'goblin1',
      'thorin1',
      'vex1',
    ])
  })

  it('keeps the stop where the game holds a spell to its count (module 0.56.0, Midi-QOL)', async () => {
    const user = userEvent.setup()
    const bless = spell('bless', 'Bless', 1, {
      activity: use('utility', {
        count: 3,
        perLevel: 1,
        affects: 'ally',
        capped: true,
      }),
    })
    renderPicker(using(bless), { moreTargets: true })

    for (const name of [/^Self/, /^Vex/, /^Goblin$/]) {
      await user.click(screen.getByRole('checkbox', { name }))
    }
    expect(
      screen.getByRole('checkbox', { name: /^Goblin Boss/ }),
    ).toBeDisabled()
    expect(screen.queryByRole('button', { name: /^Over/ })).toBeNull()
    expect(screen.queryByText(/^Over/)).toBeNull()
  })

  it('moves the slot with the arrow keys, Cast at one Tab stop (item 123)', async () => {
    const user = userEvent.setup()
    // Slots of 1st to 3rd level, the 2nd used up.
    const { onPick } = renderPicker(using(cureWounds()))
    const first = screen.getByRole('radio', { name: '1st Level, 2 slots left' })
    const third = screen.getByRole('radio', { name: '3rd Level, 1 slot left' })
    act(() => screen.getByRole('button', { name: 'Close' }).focus())
    await user.tab()
    expect(first).toHaveFocus()

    // Right skips the 2nd, with none left, choosing the 3rd: the lead with it.
    await user.keyboard('{ArrowRight}')
    expect(third).toHaveFocus()
    expect(third).toBeChecked()
    expect(first).not.toBeChecked()
    expect(
      screen.getByText('Choose who to cast it at. Up to 1 at 3rd level.'),
    ).toBeInTheDocument()
    // Right again wraps to the 1st.
    await user.keyboard('{ArrowRight}')
    expect(first).toHaveFocus()
    expect(first).toBeChecked()
    expect(
      screen.getByText('Choose who to cast it at. Up to 1 at 1st level.'),
    ).toBeInTheDocument()

    // Left goes back to the 3rd; Tab leaves the row for the targets, nothing sent till then.
    await user.keyboard('{ArrowLeft}')
    expect(third).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: /^Self/ })).toHaveFocus()
    expect(onPick).not.toHaveBeenCalled()
    await user.keyboard('{Enter}')
    expect(onPick).toHaveBeenCalledWith({
      targets: [fight.combatants[1]],
      slot: 'spell3',
    })
  })

  it('turns a one-target spell cast higher into a tick list where the game takes more, and back (module 0.56.0)', async () => {
    const user = userEvent.setup()
    const { onPick } = renderPicker(using(cureWounds()), {
      combat: crowd,
      moreTargets: true,
    })
    const words = 'Over this spell’s limit of 1 at 3rd level.'

    // At its own level, the tap.
    expect(
      screen.getByText('Choose who to cast it at. Up to 1 at 1st level.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('checkbox')).toBeNull()
    await user.type(searchbox()!, 'gob')
    // Cast higher, a tick list, the chip keeping the focus and the search kept.
    const third = screen.getByRole('radio', { name: '3rd Level, 1 slot left' })
    await user.click(third)
    expect(third).toHaveFocus()
    expect(
      screen.getByText('Tick who to target. Up to 1 at 3rd level.'),
    ).toBeInTheDocument()
    expect(searchbox()).toHaveValue('gob')
    await user.click(screen.getByRole('checkbox', { name: 'Goblin Archer 2' }))
    await user.clear(searchbox()!)
    const vex = screen.getByRole('checkbox', { name: said('Vex, Ally') })
    expect(vex).toBeEnabled()
    await user.click(vex)
    expect(screen.getByRole('button', { name: words })).toBeInTheDocument()
    const live = screen.getByText(words, {
      selector: 'p[aria-live="polite"]',
    })

    // Back at its own level, the tap again; the live line stays in the page, saying nothing.
    const first = screen.getByRole('radio', { name: '1st Level, 2 slots left' })
    await user.click(first)
    expect(first).toHaveFocus()
    expect(
      screen.getByText('Choose who to cast it at. Up to 1 at 1st level.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('checkbox')).toBeNull()
    expect(live).toBeInTheDocument()
    expect(live).toBeEmptyDOMElement()

    // Cast higher again: both still ticked, the warning again, the same line saying it, as a
    // screen reader hears a line whose words change, where one put in the page with them isn't.
    await user.click(third)
    expect(
      screen.getByRole('checkbox', { name: 'Goblin Archer 2' }),
    ).toHaveAttribute('aria-checked', 'true')
    expect(
      screen.getByRole('checkbox', { name: said('Vex, Ally') }),
    ).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('button', { name: words })).toBeInTheDocument()
    expect(live).toHaveTextContent(words)
    await user.click(screen.getByRole('button', { name: 'Cast at 2 targets' }))
    expect(onPick).toHaveBeenCalledTimes(1)
    const [{ targets, slot }] = onPick.mock.calls[0]
    expect(slot).toBe('spell3')
    expect(targets.map(({ id }: TableCombatant) => id).toSorted()).toEqual([
      'archer2',
      'vex1',
    ])
    cleanup()

    // Where the game holds it to one, the tap at 3rd.
    renderPicker(using(cureWounds({ capped: true })), {
      combat: crowd,
      moreTargets: true,
    })
    await user.click(
      screen.getByRole('radio', { name: '3rd Level, 1 slot left' }),
    )
    expect(
      screen.getByText('Choose who to cast it at. Up to 1 at 3rd level.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('checkbox')).toBeNull()
  })

  it('opens a one-target spell as a tick list where the slot it presets is above its level, where the game takes more (module 0.56.0)', () => {
    const cure = cureWounds()
    /** A warlock's slots: two of 3rd level. */
    const pact: SheetSpellSection[] = [
      {
        id: 'pact',
        label: 'Pact Magic',
        slots: { value: 2, max: 2, level: 3 },
        spells: [sheetSpell({ id: 'cure', name: 'Cure Wounds' })],
      },
    ]
    /** The suite's slots with the 1st level's spent: the 3rd's are left. */
    const spent = spellbook.map(section =>
      section.id === 'spell1' && section.slots
        ? { ...section, slots: { ...section.slots, value: 0 } }
        : section,
    )
    const open = (book: SheetSpellSection[], moreTargets: boolean) =>
      render(
        <UsePicker
          picking={using(cure)}
          combat={fight}
          spellbook={book}
          moreTargets={moreTargets}
          onPick={jest.fn()}
          onClose={jest.fn()}
        />,
      )

    open(pact, true)
    expect(
      screen.getByText('Tick who to target. Up to 1 at 3rd level.'),
    ).toBeInTheDocument()
    expect(screen.queryByText(/^Choose who/)).toBeNull()
    cleanup()
    open(spent, true)
    expect(
      screen.getByText('Tick who to target. Up to 1 at 3rd level.'),
    ).toBeInTheDocument()
    cleanup()
    // With a module before 0.56.0, the tap at 3rd.
    open(pact, false)
    expect(
      screen.getByText('Choose who to cast it at. Up to 1 at 3rd level.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('checkbox')).toBeNull()
  })

  it('keeps the tap for a free casting of a one-target spell, at its own level, from module 0.56.0', () => {
    const free = spell('cure', 'Cure Wounds (Cast (free casting))', 1, {
      activity: use('heal', { count: 1, perLevel: null, affects: 'ally' }),
      consumesSlot: false,
      forward: { charges: 1, short: false },
    })
    renderPicker(using(free), { moreTargets: true })

    expect(screen.queryByRole('radio')).toBeNull()
    expect(
      screen.getByText('Choose who to cast it at. Up to 1 at 1st level.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('checkbox')).toBeNull()
  })

  it('casts a spell through its free casting with no slots offered, at its own level, from module 0.21.0', async () => {
    const user = userEvent.setup()
    const free = spell('bless', 'Bless (Cast (free casting))', 1, {
      activity: use('utility', { count: 3, affects: 'ally' }),
      consumesSlot: false,
      forward: { charges: 1, short: false },
    })
    const { onPick } = renderPicker(using(free))

    expect(screen.queryByRole('radio')).toBeNull()
    expect(
      screen.queryByRole('radiogroup', { name: /Cast at|At level/ }),
    ).toBeNull()
    expect(
      screen.getByText('Tick who to target. Up to 3 at 1st level.'),
    ).toBeInTheDocument()
    for (const name of [/^Self/, /^Vex/, /^Goblin$/]) {
      await user.click(screen.getByRole('checkbox', { name }))
    }
    expect(
      screen.getByRole('checkbox', { name: /^Goblin Boss/ }),
    ).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Cast at 3 targets' }))

    expect(onPick).toHaveBeenCalledWith({
      targets: [fight.combatants[1], fight.combatants[2], fight.combatants[0]],
    })
    // Nothing is asked of it out of a fight.
    expect(asks(using(free), undefined, spellbook)).toBe(false)
  })

  it('uses a spell’s check called for once it’s cast at the level chosen, spending none, from module 0.21.0', async () => {
    const user = userEvent.setup()
    // The 2014 Entangle's Escape Plants, which the module uses at the slot's level, as dnd5e does
    // with the slot unticked, spending none.
    const plants = spell('orb', 'Entangle (Escape Plants Check)', 1, {
      activity: use('check', { count: 1 }),
      check: {
        checks: [{ type: 'check', ability: 'str' }],
        dc: 18,
        own: false,
      },
      consumesSlot: false,
    })
    const { onPick } = renderPicker(using(plants))

    expect(chips('At level')).toEqual([
      ['1st', 'true', false],
      ['2nd', 'false', false],
      ['3rd', 'false', false],
    ])
    await user.click(screen.getByRole('radio', { name: '2nd Level' }))
    await user.click(screen.getByRole('button', { name: /^Goblin$/ }))

    expect(onPick).toHaveBeenCalledWith({
      targets: [fight.combatants[0]],
      slot: 'spell2',
    })
  })

  it('ticks who an area catches, with no limit of its own, and casts at none', async () => {
    const user = userEvent.setup()
    const fireball = spell('fireball', 'Fireball', 3, {
      activity: use('save', { area: true }),
    })
    const { onPick } = renderPicker(using(fireball))

    expect(
      screen.getByText('Tick who is caught in the area. Up to 20.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('radio')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cast' }))
    expect(onPick).toHaveBeenCalledWith({ targets: [] })
  })

  it('says beneath an area’s lead, above its rows, that the Gamemaster can check who it catches, where the game draws Place area, in the seat’s words (module 0.61.0, item 175)', () => {
    const fireball = spell('fireball', 'Fireball', 3, {
      activity: use('save', { area: true }),
    })
    const words = 'Your Gamemaster can check in Foundry who the area catches.'
    renderPicker(using(fireball))
    expect(screen.queryByText(words)).not.toBeInTheDocument()

    cleanup()
    renderPicker(using(fireball), { areaCheck: true })
    const lead = screen.getByText('Tick who is caught in the area. Up to 20.')
    const line = screen.getByText(words)
    const [first] = screen.getAllByRole('checkbox')
    expect(
      lead.compareDocumentPosition(line) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(
      line.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()

    // The picker reads its seat for the line: at the Gamemaster's, it's they who check.
    cleanup()
    renderPicker(using(fireball), {
      areaCheck: true,
      seat: { role: 'gm', api: '/api/c', key: 'gm' },
    })
    expect(
      screen.getByText('You can check in Foundry who the area catches.'),
    ).toBeInTheDocument()
  })

  describe('an area attack', () => {
    const breath = sheetAction({
      id: 'breath',
      name: 'Breath Weapon',
      attackId: 'breathAttack',
      toHit: 5,
      attackArea: { count: 2, perLevel: null, affects: 'creature' },
    })

    it('ticks past an area’s count with a warning where the game takes more (module 0.56.0)', async () => {
      const user = userEvent.setup()
      const { onPick } = renderPicker(attacking(breath), {
        areas: true,
        moreTargets: true,
      })

      expect(
        screen.getByText('Tick who is caught in the area. Up to 2.'),
      ).toBeInTheDocument()
      await user.click(screen.getByRole('checkbox', { name: /^Goblin Boss/ }))
      await user.click(screen.getByRole('checkbox', { name: /^Goblin$/ }))
      const vex = screen.getByRole('checkbox', { name: /^Vex/ })
      expect(vex).toBeEnabled()
      await user.click(vex)
      expect(
        screen.getByRole('button', { name: 'Over the limit of 2 targets.' }),
      ).toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: 'Attack 3 targets' }))
      expect(onPick).toHaveBeenCalledWith({
        targets: [
          fight.combatants[0],
          fight.combatants[2],
          fight.combatants[3],
        ],
      })
      cleanup()

      // Where the game holds its count, as Midi-QOL may, it stops there.
      renderPicker(
        attacking({
          ...breath,
          attackArea: { ...breath.attackArea!, capped: true },
        }),
        { areas: true, moreTargets: true },
      )
      await user.click(screen.getByRole('checkbox', { name: /^Goblin Boss/ }))
      await user.click(screen.getByRole('checkbox', { name: /^Goblin$/ }))
      expect(screen.getByRole('checkbox', { name: /^Vex/ })).toBeDisabled()
      expect(screen.queryByRole('button', { name: /^Over/ })).toBeNull()
      cleanup()

      // One that catches one warns of one target.
      renderPicker(
        attacking({
          ...breath,
          attackArea: { ...breath.attackArea!, count: 1 },
        }),
        { areas: true, moreTargets: true },
      )
      await user.click(screen.getByRole('checkbox', { name: /^Goblin Boss/ }))
      await user.click(screen.getByRole('checkbox', { name: /^Goblin$/ }))
      expect(
        screen.getByRole('button', { name: 'Over the limit of 1 target.' }),
      ).toBeInTheDocument()
    })

    it('ticks those it catches, as many as it takes, where the game makes it at them', async () => {
      const user = userEvent.setup()
      const { onPick } = renderPicker(attacking(breath), { areas: true })

      expect(
        screen.getByText('Tick who is caught in the area. Up to 2.'),
      ).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Attack' })).toBeInTheDocument()
      await user.click(screen.getByRole('checkbox', { name: /^Goblin Boss/ }))
      await user.click(screen.getByRole('checkbox', { name: /^Goblin$/ }))
      expect(screen.getByRole('checkbox', { name: /^Vex/ })).toBeDisabled()
      await user.click(screen.getByRole('button', { name: 'Attack 2 targets' }))

      expect(onPick).toHaveBeenCalledWith({
        targets: [fight.combatants[0], fight.combatants[3]],
      })
    })

    it('takes more for each level it is cast above its own, with its only pool of slots, as the game does', () => {
      const ray = spell('ray', 'Scorching Cone', 1, {
        attackId: 'rayAttack',
        toHit: 6,
        attackArea: { count: 1, perLevel: 1, affects: 'creature' },
      })
      render(
        <UsePicker
          picking={attacking(ray)}
          combat={fight}
          spellbook={[
            {
              id: 'pact',
              label: 'Pact Magic',
              slots: { value: 2, max: 2, level: 3 },
              spells: [sheetSpell({ id: 'ray', name: 'Scorching Cone' })],
            },
          ]}
          areas
          onPick={jest.fn()}
          onClose={jest.fn()}
        />,
      )

      // Cast with a 3rd-level pact slot, two levels higher: three targets.
      expect(
        screen.getByText(
          'Tick who is caught in the area. Up to 3 at 3rd level.',
        ),
      ).toBeInTheDocument()
    })

    it('ticks no more than the game takes at once, however many an area may catch', async () => {
      const user = userEvent.setup()
      const crowd: TableCombat = {
        ...fight,
        combatants: Array.from({ length: 22 }, (_, index) =>
          combatant({ id: `foe${index}`, name: `Foe ${index}` }),
        ),
      }
      renderPicker(
        attacking({
          ...breath,
          attackArea: { count: null, perLevel: null, affects: 'creature' },
        }),
        { combat: crowd, areas: true },
      )

      expect(
        screen.getByText('Tick who is caught in the area. Up to 20.'),
      ).toBeInTheDocument()
      for (const index of Array.from({ length: 20 }, (_, at) => at)) {
        await user.click(
          screen.getByRole('checkbox', { name: new RegExp(`^Foe ${index}$`) }),
        )
      }
      expect(screen.getByRole('checkbox', { name: /^Foe 20$/ })).toBeDisabled()
      expect(
        screen.getByRole('button', { name: 'Attack 20 targets' }),
      ).toBeInTheDocument()
    })

    it('says no more than the game takes at once where an area takes more', () => {
      renderPicker(
        attacking({
          ...breath,
          attackArea: { count: 24, perLevel: null, affects: 'creature' },
        }),
        { areas: true },
      )

      expect(
        screen.getByText('Tick who is caught in the area. Up to 20.'),
      ).toBeInTheDocument()
    })

    it('takes one target, as any attack, where the game makes it at one', async () => {
      const user = userEvent.setup()
      const { onPick } = renderPicker(attacking(breath))

      expect(screen.getByText('Choose who to attack.')).toBeInTheDocument()
      expect(screen.queryByRole('checkbox')).toBeNull()
      await user.click(screen.getByRole('button', { name: /^Goblin Boss/ }))
      expect(onPick).toHaveBeenCalledWith({ targets: [fight.combatants[3]] })
    })
  })

  it('uses a feature on oneself with one tap, and lists no one', async () => {
    const user = userEvent.setup()
    const shield = spell('shield', 'Shield', 1, {
      activity: use('utility', { self: true, affects: 'self' }),
    })
    const { onPick } = renderPicker(using(shield))

    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cast' }))
    expect(onPick).toHaveBeenCalledWith({ targets: [], slot: 'spell1' })
  })

  describe('Self, from module 0.22.0', () => {
    /** A potion of healing: healing, its range Self, at any creatures. */
    const potion = sheetAction({
      id: 'potion',
      name: 'Potion of Healing',
      type: 'consumable',
      range: 'Self',
      activity: use('heal', { count: null, fromSelf: true }),
    })
    /** Wild Shape: a utility, its range Self, at a creature. */
    const wildShape = sheetAction({
      id: 'wild',
      name: 'Wild Shape',
      range: 'Self',
      activity: use('utility', { count: 1, fromSelf: true }),
    })
    /** A save at a creature, its range Self, as a Mind Sliver from oneself. */
    const sliver = sheetAction({
      id: 'sliver',
      name: 'Psychic Lash',
      range: 'Self',
      activity: use('save', { count: 1, fromSelf: true }),
    })
    /** Cure Wounds, by touch. */
    const cure = spell('cure', 'Cure Wounds', 1, {
      range: 'Touch',
      activity: use('heal', { count: 1 }),
    })
    /** A fight the player isn't in. */
    const watching: TableCombat = {
      ...fight,
      combatants: fight.combatants.filter(({ side }) => side !== 'me'),
    }
    it('offers Self first, marked the default, for one made at its user by default, still a tap away', async () => {
      const user = userEvent.setup()
      const { onPick } = renderPicker(using(wildShape))

      // Made at its user by default, it lists them and their allies first, though it doesn't heal.
      expect(buttons()).toEqual([
        'Self, YouDefault',
        'Vex, Ally',
        'Goblin',
        'Goblin Boss',
        'WolfDefeated',
        'No target',
      ])
      const self = screen.getByRole('button', { name: /^Self/ })
      expect(self).toHaveClass('border-primary')
      expect(screen.getByRole('button', { name: /^Goblin$/ })).toHaveClass(
        'border-border',
      )
      await user.click(self)
      expect(onPick).toHaveBeenCalledWith({ targets: [fight.combatants[1]] })
    })

    it('offers Self first, unmarked, for healing by touch', () => {
      renderPicker(using(cure))
      expect(buttons()[0]).toBe('Self, You')
      expect(screen.getByRole('button', { name: /^Self/ })).toHaveClass(
        'border-border',
      )
    })

    it('offers Self last, above no one, for a save from oneself', () => {
      renderPicker(using(sliver))
      expect(buttons()).toEqual([
        'Goblin',
        'Goblin Boss',
        'WolfDefeated',
        'Vex, Ally',
        'Self, You',
        'No target',
      ])
    })

    it('ticks Self already for one made at its user by default that takes more', async () => {
      const user = userEvent.setup()
      const { onPick } = renderPicker(using(potion))

      expect(screen.getByRole('checkbox', { name: /^Self/ })).toBeChecked()
      expect(screen.getByRole('checkbox', { name: /^Vex/ })).not.toBeChecked()
      await user.click(screen.getByRole('checkbox', { name: /^Vex/ }))
      await user.click(screen.getByRole('button', { name: 'Use at 2 targets' }))
      expect(onPick).toHaveBeenCalledWith({
        targets: [fight.combatants[1], fight.combatants[2]],
      })
    })

    it('offers Self in a fight the player is not in where the game makes a use at its user as asked, else none', async () => {
      const user = userEvent.setup()
      const { onPick } = renderPicker(using(wildShape), {
        combat: watching,
        selfTargets: true,
      })

      expect(buttons()[0]).toBe('Self, YouDefault')
      await user.click(screen.getByRole('button', { name: /^Self/ }))
      expect(onPick).toHaveBeenCalledWith({ targets: [], self: true })
      expect(useTargetsOf(wildShape, watching, true).at(0)).toBe(SELF)
      // Before module 0.22.0, the game can't.
      expect(useTargetsOf(wildShape, watching).map(({ id }) => id)).toEqual([
        'goblin1',
        'vex1',
        'boss1',
        'wolf1',
      ])
    })

    it('ticks Self with others where the game makes it at its user as asked', async () => {
      const user = userEvent.setup()
      const { onPick } = renderPicker(using(potion), {
        combat: watching,
        selfTargets: true,
      })

      await user.click(screen.getByRole('checkbox', { name: /^Vex/ }))
      await user.click(screen.getByRole('button', { name: 'Use at 2 targets' }))
      expect(onPick).toHaveBeenCalledWith({
        targets: [watching.combatants[1]],
        self: true,
      })
    })

    it('never offers Self to an attack, nor to harm at enemies', () => {
      expect(targetsOf(fight).some(({ side }) => side === 'me')).toBe(false)
      const harm = sheetAction({
        id: 'harm',
        name: 'Harm',
        range: 'Self',
        activity: use('damage', { count: 1, affects: 'enemy', fromSelf: true }),
      })
      expect(
        useTargetsOf(harm, fight, true).some(({ side }) => side === 'me'),
      ).toBe(false)
    })

    it('makes one made at its user by default there where there is no one to pick, saying so', async () => {
      const user = userEvent.setup()
      // Out of a fight, where the game makes it at its user as asked.
      expect(selfPick(wildShape, undefined, true)).toEqual({
        targets: [],
        self: true,
      })
      // In one, at the player's own combatant.
      expect(selfPick(wildShape, fight)).toEqual({
        targets: [fight.combatants[1]],
      })
      // One used on its user alone, at no one, as the game makes it.
      const shield = spell('shield', 'Shield', 1, {
        activity: use('utility', { self: true, affects: 'self' }),
      })
      expect(selfPick(shield)).toEqual({ targets: [] })
      // Nowhere the game can't, nor for any other use.
      expect(selfPick(wildShape)).toBeUndefined()
      expect(selfPick(sliver, undefined, true)).toBeUndefined()

      // A spell cast at its user by default, asked only its slot.
      const healing = spell('cure', 'Healing Word', 1, {
        range: 'Self',
        activity: use('heal', { count: null, fromSelf: true }),
      })
      const { onPick } = renderPicker(using(healing), {
        combat: null,
        selfTargets: true,
      })
      expect(screen.getByText('At: Self')).toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: 'Cast' }))
      expect(onPick).toHaveBeenCalledWith({
        targets: [],
        self: true,
        slot: 'spell1',
      })
    })

    it('says one used on its user alone is at Self, where it asks its slot', () => {
      const shield = spell('shield', 'Shield', 1, {
        activity: use('utility', { self: true, affects: 'self' }),
      })
      renderPicker(using(shield))
      expect(screen.getByText('At: Self')).toBeInTheDocument()
      expect(asks(using(shield), fight, spellbook, undefined, true)).toBe(true)
    })
  })

  describe('a spell an item casts, from module 0.20.0', () => {
    const sheet = castingSheet()
    const casts = castIndex(sheet)
    const [wand, flame] = sheet.actions[0].actions

    /** The Wand's Magic Missile, cast at the levels given, or at its own alone. */
    const wandWith = (levels?: typeof WAND_LEVELS): SheetAction => {
      const cast = { ...wand.cast! }
      delete cast.levels
      return { ...wand, cast: levels ? { ...cast, levels } : cast }
    }

    it('asks at which level it is cast, out of a fight too, where the item casts it higher', () => {
      expect(asks(using(wand), undefined, spellbook, casts)).toBe(true)
      expect(asks(attacking(wand), undefined, spellbook, casts)).toBe(true)
      // Its copy, as the Spells tab lists it, at the levels of the item's Cast of it.
      const copy = spellAction(sheet.spells[0].spells[0])!
      expect(asks(using(copy), undefined, spellbook, casts)).toBe(true)
      expect(asks(using(copy), undefined, spellbook)).toBe(false)
      // Hex, cast at its level alone, asks nothing out of a fight.
      const hex = activityActions(flame)[0]
      expect(asks(using(hex), undefined, spellbook, casts)).toBe(false)
      expect(asks(using(wandWith()), undefined, spellbook, casts)).toBe(false)
    })

    it('offers each level with the charges it spends, preset to its own, and casts at the one chosen', async () => {
      const user = userEvent.setup()
      const { onPick } = renderPicker(using(wand), { combat: null, casts })

      expect(chips('Cast at')).toEqual([
        ['1st · 1 charge', 'true', false],
        ['2nd · 2 charges', 'false', false],
        ['3rd · 3 charges', 'false', false],
      ])
      await user.click(
        screen.getByRole('radio', { name: '2nd Level, 2 charges' }),
      )
      await user.click(screen.getByRole('button', { name: 'Cast' }))
      expect(onPick).toHaveBeenCalledWith({ targets: [], slot: 'spell2' })
    })

    // ROADMAP item 192: such as a later roll of it, at the level it was cast at.
    it('starts at the level it’s told to', () => {
      const picking = { ...using(wand), startAt: 'spell2' }
      renderPicker(picking, { combat: null, casts })
      expect(chips('Cast at').map(([, checked]) => checked)).toEqual([
        'false',
        'true',
        'false',
      ])
    })

    it('casts at its own level unless another is chosen, saying so', async () => {
      const user = userEvent.setup()
      const { onPick } = renderPicker(using(wand), { combat: null, casts })
      await user.click(screen.getByRole('button', { name: 'Cast' }))
      expect(onPick).toHaveBeenCalledWith({ targets: [], slot: 'spell1' })
    })

    it('offers no level it has too few charges left for', () => {
      const shorter = wandWith([
        WAND_LEVELS[0],
        WAND_LEVELS[1],
        { ...WAND_LEVELS[2], short: true },
      ])
      renderPicker(using(shorter), { combat: null, casts })
      expect(chips('Cast at')).toEqual([
        ['1st · 1 charge', 'true', false],
        ['2nd · 2 charges', 'false', false],
        ['3rd · 3 charges', 'false', true],
      ])
    })

    it('uses a later activity that spends nothing at any level, saying no charges', async () => {
      const user = userEvent.setup()
      const higher = castingSheet()
      const [strike, hexCast] = higher.actions[0].actions[1].activities!
      higher.actions[0].actions[1].activities = [
        strike,
        {
          ...hexCast,
          cast: {
            ...hexCast.cast!,
            levels: [
              { level: 1, charges: 1, short: false },
              { level: 2, charges: 2, short: true },
            ],
          },
        },
      ]
      const [bonus] = activityActions(spellAction(higher.spells[0].spells[1])!)
      const { onPick } = renderPicker(using(bonus), {
        casts: castIndex(higher),
      })

      expect(screen.queryByRole('radiogroup', { name: 'Cast at' })).toBeNull()
      expect(chips('At level')).toEqual([
        ['1st', 'true', false],
        ['2nd', 'false', false],
      ])
      expect(
        screen.getByText('Choose who to use it at. Up to 1 at 1st level.'),
      ).toBeInTheDocument()
      await user.click(screen.getByRole('radio', { name: '2nd Level' }))
      expect(
        screen.getByText('Choose who to use it at. Up to 1 at 2nd level.'),
      ).toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: /^Goblin$/ }))
      expect(onPick).toHaveBeenCalledWith({
        targets: [fight.combatants[0]],
        slot: 'spell2',
      })
    })

    it('offers no level, and sends none, for one cast at its level alone', async () => {
      const user = userEvent.setup()
      const { onPick } = renderPicker(using(wandWith()), { casts })
      expect(screen.queryByRole('radio')).not.toBeInTheDocument()
      await user.click(screen.getByRole('checkbox', { name: /^Goblin$/ }))
      await user.click(screen.getByRole('button', { name: 'Cast at 1 target' }))
      expect(onPick).toHaveBeenCalledWith({ targets: [fight.combatants[0]] })
    })

    it('ticks its one target cast higher where the game takes more, from module 0.56.0', async () => {
      const user = userEvent.setup()
      const one: SheetAction = {
        ...wand,
        activity: {
          ...wand.activity!,
          targets: { ...wand.activity!.targets, count: 1, perLevel: null },
        },
      }
      renderPicker(using(one), { casts, moreTargets: true })

      expect(
        screen.getByText(/^Choose who to \w+ it at\. Up to 1 at 1st level\.$/),
      ).toBeInTheDocument()
      await user.click(
        screen.getByRole('radio', { name: '2nd Level, 2 charges' }),
      )
      expect(
        screen.getByText('Tick who to target. Up to 1 at 2nd level.'),
      ).toBeInTheDocument()
    })

    it('takes as many targets more as the level chosen is above its own', async () => {
      const user = userEvent.setup()
      renderPicker(using(wand), { casts })

      expect(
        screen.getByText('Tick who to target. Up to 3 at 1st level.'),
      ).toBeInTheDocument()
      await user.click(
        screen.getByRole('radio', { name: '2nd Level, 2 charges' }),
      )
      expect(
        screen.getByText('Tick who to target. Up to 4 at 2nd level.'),
      ).toBeInTheDocument()
      for (const name of [/^Goblin$/, /^Vex/, /^Goblin Boss/, /^Wolf/]) {
        await user.click(screen.getByRole('checkbox', { name }))
      }
      expect(
        screen.getByRole('button', { name: 'Cast at 4 targets' }),
      ).toBeInTheDocument()
    })
  })

  it('closes, and shows nothing while nothing is picked', async () => {
    const user = userEvent.setup()
    const { onClose } = renderPicker(attacking(warhammer))
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalled()
  })
})

/**
 * A bigger fight, in turn order: Thorin, his allies Éowyn and Vex, a hireling the Gamemaster
 * marked Friendly, a neutral merchant, and others, one of them down.
 */
const crowd: TableCombat = {
  ...fight,
  combatants: [
    combatant({ id: 'archer2', name: 'Goblin Archer 2', initiative: 20 }),
    combatant({ id: 'eowyn1', name: 'Éowyn', side: 'party', initiative: 19 }),
    combatant({
      id: 'mira1',
      name: 'Mira the Hireling',
      stance: 'ally',
      initiative: 17,
    }),
    combatant({
      id: 'thorin1',
      name: 'Thorin Oakenshield',
      side: 'me',
      initiative: 16,
    }),
    combatant({
      id: 'merchant1',
      name: 'Merchant',
      stance: 'neutral',
      initiative: 14,
    }),
    combatant({ id: 'bosun1', name: 'Bo’sun Pete', initiative: 12 }),
    combatant({ id: 'archer3', name: 'Goblin Archer 3', initiative: 9 }),
    combatant({ id: 'vex1', name: 'Vex', side: 'party', initiative: 8 }),
    combatant({ id: 'wolf1', name: 'Wolf', defeated: true, initiative: 3 }),
  ],
}

/** The picker's lists as they read: each one's heading, if any, with its rows. */
const lists = () => {
  const dialog = within(screen.getByRole('dialog'))
  const headings = dialog.queryAllByRole('heading', { level: 3 })
  return dialog.getAllByRole('list').map(list => {
    const heading = list.getAttribute('aria-labelledby')
    return [
      heading && headings.find(({ id }) => id === heading)?.textContent,
      within(list)
        .getAllByRole('listitem')
        .map(item => item.textContent),
    ]
  })
}

/**
 * A row's name as a screen reader is told it, such as "Vex, Ally". jsdom computes no layout, so it
 * takes the spans of a row for blocks and puts a space before the comma that a browser doesn't.
 */
const said = (text: string) => (name: string) =>
  name.replaceAll(' ,', ',') === text

/** The picker's search, where it has one. */
const searchbox = () =>
  screen.queryByRole('searchbox', { name: 'Search targets by name' })

/**
 * What a screen reader is told a search found: the list's own live line, the first in the dialog.
 * Changed on purpose (item 121): from module 0.56.0 the picker's warning line follows the list.
 */
const found = () =>
  within(screen.getByRole('dialog')).getAllByText(
    (_, element) => element?.getAttribute('aria-live') === 'polite',
  )[0]

const heal = (fields: Partial<SheetUse['targets']> = {}) =>
  spell('cure', 'Cure Wounds', 1, {
    range: 'Touch',
    activity: use('heal', { count: 1, ...fields }),
  })
const lash = sheetAction({
  id: 'sliver',
  name: 'Psychic Lash',
  range: 'Self',
  activity: use('save', { count: 1, fromSelf: true }),
})
const wildShape = sheetAction({
  id: 'wild',
  name: 'Wild Shape',
  range: 'Self',
  activity: use('utility', { count: 1, fromSelf: true }),
})
const OTHERS = [
  'Goblin Archer 2',
  'Merchant, Neutral',
  'Bo’sun Pete',
  'Goblin Archer 3',
  'WolfDefeated',
]
const ALLIES = ['Éowyn, Ally', 'Mira the Hireling, Ally', 'Vex, Ally']

describe('components/character-sheet/use-picker allies and others', () => {
  it('lists others first for an attack, each section in turn order under its heading', () => {
    renderPicker(attacking(warhammer), { combat: crowd })
    expect(lists()).toEqual([
      ['Others', OTHERS],
      ['Allies', ALLIES],
    ])
    expect(
      screen.getAllByRole('heading', { level: 3 }).map(h => h.textContent),
    ).toEqual(['Others', 'Allies'])
    expect(screen.getByRole('list', { name: 'Allies' })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Others' })).toBeInTheDocument()
  })

  it('lists others first for a use that harms, the player last of their allies', () => {
    renderPicker(using(lash), { combat: crowd })
    expect(lists()).toEqual([
      ['Others', OTHERS],
      ['Allies', [...ALLIES, 'Self, You']],
    ])
  })

  it('lists others first for an area attack, to tick, as for one at a single target', () => {
    renderPicker(
      attacking({
        ...warhammer,
        attackArea: { count: 2, perLevel: null, affects: 'creature' },
      }),
      { combat: crowd, areas: true },
    )
    expect(screen.getAllByRole('checkbox')).not.toHaveLength(0)
    expect(lists()).toEqual([
      ['Others', OTHERS],
      ['Allies', ALLIES],
    ])
  })

  it('lists others first for a use that harms more than one, to tick, the player last of their allies where it may be made at them', () => {
    // One at enemies alone offers no Self.
    renderPicker(
      using(
        spell('bane', 'Bane', 1, {
          activity: use('save', { count: 3, affects: 'enemy' }),
        }),
      ),
      { combat: crowd },
    )
    expect(screen.getAllByRole('checkbox')).not.toHaveLength(0)
    expect(lists()).toEqual([
      ['Others', OTHERS],
      ['Allies', ALLIES],
    ])
    cleanup()

    renderPicker(
      using(
        sheetAction({
          id: 'darts',
          name: 'Darts',
          activity: use('damage', { count: 3 }),
        }),
      ),
      { combat: crowd },
    )
    expect(screen.getAllByRole('checkbox')).not.toHaveLength(0)
    expect(lists()).toEqual([
      ['Others', OTHERS],
      ['Allies', [...ALLIES, 'Self, You']],
    ])
  })

  it('lists the player and their allies first for a use that helps, in turn order with a Friendly creature among them', () => {
    renderPicker(using(heal()), { combat: crowd })
    // Mira, of no player's, comes between Éowyn and Vex, as in the turn order.
    expect(lists()).toEqual([
      ['Allies', ['Self, You', ...ALLIES]],
      ['Others', OTHERS],
    ])
  })

  it('keeps the player first for a use made at them by default, as Wild Shape, though it doesn’t help', () => {
    renderPicker(using(wildShape), { combat: crowd })
    expect(lists()).toEqual([
      ['Allies', ['Self, YouDefault', ...ALLIES]],
      ['Others', OTHERS],
    ])
  })

  it('puts the last attacked first in their own section, an ally still after the others', () => {
    renderPicker(attacking(warhammer), { combat: crowd, last: 'vex1' })
    expect(lists()).toEqual([
      ['Others', OTHERS],
      [
        'Allies',
        ['Vex, AllyLast target', 'Éowyn, Ally', 'Mira the Hireling, Ally'],
      ],
    ])
  })

  it('puts the last attacked first among the others', () => {
    renderPicker(attacking(warhammer), { combat: crowd, last: 'archer3' })
    expect(lists()[0]).toEqual([
      'Others',
      [
        'Goblin Archer 3Last target',
        'Goblin Archer 2',
        'Merchant, Neutral',
        'Bo’sun Pete',
        'WolfDefeated',
      ],
    ])
  })

  it('heads the sections only where both have someone', () => {
    const foes: TableCombat = {
      ...fight,
      combatants: fight.combatants.filter(({ side }) => side === 'other'),
    }
    renderPicker(attacking(warhammer), { combat: foes })
    expect(lists()).toEqual([[null, ['Goblin', 'Goblin Boss', 'WolfDefeated']]])
    expect(screen.queryByRole('heading', { level: 3 })).toBeNull()
  })

  it('heads no section of allies alone', () => {
    const friends: TableCombat = {
      ...fight,
      combatants: fight.combatants.filter(({ side }) => side !== 'other'),
    }
    renderPicker(using(heal()), { combat: friends })
    expect(lists()).toEqual([[null, ['Self, You', 'Vex, Ally']]])
    expect(screen.queryByRole('heading', { level: 3 })).toBeNull()
  })

  it('marks the player, their allies and neutral creatures with pills, each said apart from the name, and no one as an enemy', () => {
    renderPicker(using(heal()), { combat: crowd })
    const pill = (name: string, word: string) =>
      within(screen.getByRole('button', { name: said(name) })).getByText(word)
    expect(pill('Self, You', 'You')).toHaveClass(
      'rounded-full',
      'bg-primary/10',
      'text-primary-text',
    )
    expect(pill('Vex, Ally', 'Ally')).toHaveClass('bg-party/15', 'text-party')
    expect(pill('Mira the Hireling, Ally', 'Ally')).toHaveClass('text-party')
    expect(pill('Merchant, Neutral', 'Neutral')).toHaveClass(
      'bg-text-secondary/10',
      'text-text-secondary',
    )
    // The comma is for screen readers alone.
    expect(within(pill('Vex, Ally', 'Ally')).getByText(',')).toHaveClass(
      'sr-only',
    )
    // A hostile one, or one whose disposition isn't sent, has none.
    expect(
      screen.getByRole('button', { name: 'Goblin Archer 2' }),
    ).toBeInTheDocument()
    expect(screen.queryByText(/enemy|hostile/i)).toBeNull()
  })

  it('shows a shield, not the crosshair, on an ally to tap, with the allies’ edge', () => {
    renderPicker(attacking(warhammer), { combat: crowd, last: 'archer2' })
    for (const name of ALLIES) {
      const row = screen.getByRole('button', { name: said(name) })
      expect(row.querySelector('.lucide-shield-check')).toHaveClass(
        'text-party',
      )
      expect(row.querySelector('.lucide-crosshair')).toBeNull()
      expect(row).toHaveClass('border-l-4', 'border-l-party')
    }
    const other = screen.getByRole('button', {
      name: said('Merchant, Neutral'),
    })
    expect(other.querySelector('.lucide-crosshair')).toHaveClass('text-attack')
    expect(other.querySelector('.lucide-shield-check')).toBeNull()
    expect(other).not.toHaveClass('border-l-party')
    // The last attacked keeps its own border.
    expect(
      screen.getByRole('button', { name: /^Goblin Archer 2/ }),
    ).toHaveClass('border-primary')
  })

  it('edges the allies to tick too, and ticks no more than it takes across both sections', async () => {
    const user = userEvent.setup()
    const aid = spell('bless', 'Bless', 1, {
      activity: use('utility', { count: 2, affects: 'ally' }),
    })
    const { onPick } = renderPicker(using(aid), { combat: crowd })

    expect(
      screen.getByRole('checkbox', { name: said('Vex, Ally') }),
    ).toHaveClass('border-l-party')
    expect(
      screen.getByRole('checkbox', { name: 'Goblin Archer 2' }),
    ).not.toHaveClass('border-l-party')
    await user.click(screen.getByRole('checkbox', { name: said('Vex, Ally') }))
    await user.click(screen.getByRole('checkbox', { name: 'Goblin Archer 2' }))
    expect(
      screen.getByRole('checkbox', { name: said('Éowyn, Ally') }),
    ).toBeDisabled()
    expect(
      screen.getByRole('checkbox', { name: 'Goblin Archer 3' }),
    ).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Cast at 2 targets' }))
    expect(onPick).toHaveBeenCalledWith({
      targets: [crowd.combatants[7], crowd.combatants[0]],
      slot: 'spell1',
    })
  })
})

describe('components/character-sheet/use-picker search', () => {
  /** A fight of six, Thorin among them: five to attack, six to heal. */
  const six: TableCombat = {
    ...fight,
    combatants: [
      ...fight.combatants,
      combatant({ id: 'imp1', name: 'Imp', initiative: 2 }),
    ],
  }

  it('offers a search for more than five to pick, counting Self and the defeated, but not No target', () => {
    renderPicker(attacking(warhammer), { combat: six })
    expect(searchbox()).toBeNull()
    cleanup()

    renderPicker(using(heal()), { combat: six })
    expect(searchbox()).toHaveAttribute('placeholder', 'Search')
    expect(searchbox()).toHaveClass('text-base')
    cleanup()

    // An area attack, and a use at more than one, too.
    renderPicker(
      attacking({
        ...warhammer,
        attackArea: { count: 2, perLevel: null, affects: 'creature' },
      }),
      { combat: crowd, areas: true },
    )
    expect(searchbox()).toBeInTheDocument()
  })

  it('finds those whose names have each word typed, whatever their case, accents or quotes', async () => {
    const user = userEvent.setup()
    renderPicker(attacking(warhammer), { combat: crowd })
    expect(found()).toHaveTextContent(/^$/)

    await user.type(searchbox()!, 'GOBLIN')
    expect(lists()).toEqual([[null, ['Goblin Archer 2', 'Goblin Archer 3']]])
    expect(found()).toHaveTextContent('2 targets found')
    expect(found()).toHaveClass('sr-only')

    await user.clear(searchbox()!)
    await user.type(searchbox()!, 'gob 2')
    expect(lists()).toEqual([[null, ['Goblin Archer 2']]])
    expect(found()).toHaveTextContent('1 target found')

    await user.clear(searchbox()!)
    await user.type(searchbox()!, 'eowyn')
    expect(lists()).toEqual([[null, ['Éowyn, Ally']]])

    await user.clear(searchbox()!)
    await user.type(searchbox()!, "bo's")
    expect(lists()).toEqual([[null, ['Bo’sun Pete']]])

    // Where both sections have someone found, both are headed.
    await user.clear(searchbox()!)
    await user.type(searchbox()!, 'i')
    expect(lists().map(([heading]) => heading)).toEqual(['Others', 'Allies'])
  })

  it('finds the player’s own row by Self or their name, and no one by a pill’s word', async () => {
    const user = userEvent.setup()
    renderPicker(using(heal()), { combat: crowd })

    await user.type(searchbox()!, 'self')
    expect(lists()).toEqual([[null, ['Self, You']]])
    await user.clear(searchbox()!)
    await user.type(searchbox()!, 'oakenshield')
    expect(lists()).toEqual([[null, ['Self, You']]])

    for (const word of ['ally', 'neutral', 'you', 'defeated']) {
      await user.clear(searchbox()!)
      await user.type(searchbox()!, word)
      expect(screen.queryByRole('list')).toBeNull()
      expect(screen.getByText('No one matches')).toBeInTheDocument()
      expect(found()).toHaveTextContent('0 targets found')
    }
    expect(
      screen.getByRole('button', { name: 'No target' }),
    ).toBeInTheDocument()
  })

  it('keeps those ticked whatever is typed, and still sends them', async () => {
    const user = userEvent.setup()
    const aid = spell('bless', 'Bless', 1, {
      activity: use('utility', { count: 3, affects: 'ally' }),
    })
    const { onPick } = renderPicker(using(aid), { combat: crowd })

    await user.click(screen.getByRole('checkbox', { name: said('Vex, Ally') }))
    await user.type(searchbox()!, 'goblin')
    expect(lists()).toEqual([
      ['Allies', ['Vex, Ally']],
      ['Others', ['Goblin Archer 2', 'Goblin Archer 3']],
    ])
    // Only those it matched are found.
    expect(found()).toHaveTextContent('2 targets found')
    await user.click(screen.getByRole('checkbox', { name: 'Goblin Archer 2' }))
    await user.clear(searchbox()!)
    await user.type(searchbox()!, 'zzz')
    expect(screen.getByText('No one matches')).toBeInTheDocument()
    expect(lists()).toEqual([
      ['Allies', ['Vex, Ally']],
      ['Others', ['Goblin Archer 2']],
    ])
    await user.click(screen.getByRole('button', { name: 'Cast at 2 targets' }))
    expect(onPick).toHaveBeenCalledWith({
      targets: [crowd.combatants[7], crowd.combatants[0]],
      slot: 'spell1',
    })
  })

  it('clears what is typed on Escape, so a second Escape closes the picker', async () => {
    const user = userEvent.setup()
    renderPicker(attacking(warhammer), { combat: crowd })
    await user.type(searchbox()!, 'gob')
    expect(screen.getAllByRole('button')).toHaveLength(4)

    expect(fireEvent.keyDown(searchbox()!, { key: 'Escape' })).toBe(false)
    expect(searchbox()).toHaveValue('')
    expect(lists()).toEqual([
      ['Others', OTHERS],
      ['Allies', ALLIES],
    ])
    expect(fireEvent.keyDown(searchbox()!, { key: 'Escape' })).toBe(true)
  })

  it('picks no one on Enter, only putting the keyboard away', async () => {
    const user = userEvent.setup()
    const { onPick } = renderPicker(attacking(warhammer), { combat: crowd })
    await user.type(searchbox()!, 'gob 2{Enter}')
    expect(onPick).not.toHaveBeenCalled()
    expect(searchbox()).not.toHaveFocus()
    expect(lists()).toEqual([[null, ['Goblin Archer 2']]])
  })

  it('focuses nothing as it opens, so no keyboard covers the list', () => {
    renderPicker(attacking(warhammer), { combat: crowd })
    expect(searchbox()).not.toHaveFocus()
    expect(searchbox()).not.toHaveAttribute('autofocus')
    expect(document.activeElement).toBe(document.body)
  })

  it('keeps what is searched when a slot chosen turns a list to tap into one to tick', async () => {
    const user = userEvent.setup()
    const aid = spell('bless', 'Bless', 1, {
      activity: use('utility', { count: 1, perLevel: 1, affects: 'ally' }),
    })
    renderPicker(using(aid), { combat: crowd })
    expect(screen.queryByRole('checkbox')).toBeNull()
    await user.type(searchbox()!, 'goblin')

    await user.click(
      screen.getByRole('radio', { name: '3rd Level, 1 slot left' }),
    )
    expect(
      screen.getByText('Tick who to target. Up to 3 at 3rd level.'),
    ).toBeInTheDocument()
    expect(searchbox()).toHaveValue('goblin')
    expect(screen.getAllByRole('checkbox').map(box => box.textContent)).toEqual(
      ['Goblin Archer 2', 'Goblin Archer 3'],
    )
  })

  it('keeps the search while anything is typed, though the fight shrinks to five', async () => {
    const user = userEvent.setup()
    const onPick = jest.fn()
    const picker = (combat: TableCombat) => (
      <UsePicker
        picking={attacking(warhammer)}
        combat={combat}
        spellbook={spellbook}
        onPick={onPick}
        onClose={jest.fn()}
      />
    )
    const { rerender } = render(picker(crowd))
    await user.type(searchbox()!, 'zzz')
    rerender(picker(six))
    expect(searchbox()).toHaveValue('zzz')
    await user.clear(searchbox()!)
    expect(searchbox()).toBeNull()
  })

  it('counts only those ticked still in the fight', async () => {
    const user = userEvent.setup()
    const onPick = jest.fn()
    const aid = spell('bless', 'Bless', 1, {
      activity: use('utility', { count: 2, affects: 'ally' }),
    })
    const picker = (combat: TableCombat) => (
      <UsePicker
        picking={using(aid)}
        combat={combat}
        spellbook={spellbook}
        onPick={onPick}
        onClose={jest.fn()}
      />
    )
    const { rerender } = render(picker(crowd))
    await user.click(screen.getByRole('checkbox', { name: said('Vex, Ally') }))
    await user.click(screen.getByRole('checkbox', { name: 'Goblin Archer 2' }))
    expect(screen.getByRole('checkbox', { name: 'Bo’sun Pete' })).toBeDisabled()

    // The goblin leaves the fight while the player picks.
    rerender(
      picker({
        ...crowd,
        combatants: crowd.combatants.filter(({ id }) => id !== 'archer2'),
      }),
    )
    expect(
      screen.getByRole('button', { name: 'Cast at 1 target' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('checkbox', { name: 'Bo’sun Pete' }),
    ).not.toBeDisabled()
  })
})

/** An action whose enchant activity enchants so. */
const enchanting = (
  action: SheetAction,
  enchant: Partial<NonNullable<SheetUse['enchant']>>,
): SheetAction => ({
  ...action,
  activity: {
    ...action.activity!,
    enchant: { ...action.activity!.enchant!, ...enchant },
  },
})

/** Ways to enchant without limits, so many. */
const ways = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    id: `way${index}`,
    name: `Flame Blade (${['Fire', 'Cold', 'Acid', 'Lightning', 'Thunder'][index]})`,
    min: null,
    max: null,
  }))

/** Whether one element comes before another in the page. */
const comesBefore = (one: Element, other: Element) =>
  (one.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0

/** A Longbow, whose ammunition asks, out of an encounter too. */
const longbow = sheetAction({
  id: 'bow',
  name: 'Longbow',
  type: 'weapon',
  attackId: 'shoot',
  toHit: 7,
  ammunition: [
    { id: 'arrows', name: 'Arrows', quantity: 12 },
    { id: 'silver', name: 'Silvered Arrows', quantity: 3 },
  ],
})

/** An encounter with only the player in it. */
const alone: TableCombat = { ...fight, combatants: [fight.combatants[1]] }

describe('components/character-sheet/use-picker, who can be targeted (item 119)', () => {
  const ONLY = 'Only those in the encounter can be targeted.'

  it('says under the list that only those in the encounter can be targeted, to tap and to tick', async () => {
    const user = userEvent.setup()
    renderPicker(attacking(warhammer))
    const line = screen.getByText(ONLY)
    expect(
      comesBefore(
        screen.getByRole('button', { name: said('Vex, Ally') }),
        line,
      ),
    ).toBe(true)
    expect(
      comesBefore(line, screen.getByRole('button', { name: 'No target' })),
    ).toBe(true)
    cleanup()

    renderPicker(
      using(
        spell('bless', 'Bless', 1, {
          activity: use('utility', { count: 3, affects: 'ally' }),
        }),
      ),
    )
    const ticked = screen.getByText(ONLY)
    expect(
      comesBefore(screen.getByRole('checkbox', { name: /^Wolf/ }), ticked),
    ).toBe(true)
    expect(
      comesBefore(ticked, screen.getByRole('button', { name: 'Cast' })),
    ).toBe(true)
    cleanup()

    // Under "No one matches" too, where a search finds no one.
    renderPicker(using(heal()), { combat: crowd })
    await user.type(searchbox()!, 'zzz')
    const searched = screen.getByText(ONLY)
    expect(comesBefore(screen.getByText('No one matches'), searched)).toBe(true)
    expect(
      comesBefore(searched, screen.getByRole('button', { name: 'No target' })),
    ).toBe(true)
  })

  it.each<[string, Picking, TableCombat | null, string, string]>([
    [
      'a Longbow out of an encounter',
      attacking(longbow),
      null,
      'Attack',
      'No encounter, so there’s no one to target.',
    ],
    [
      'Cure Wounds out of one',
      using(cureWounds()),
      null,
      'Cast',
      'No encounter, so there’s no one to target.',
    ],
    [
      'a Longbow with only the player in the encounter',
      attacking(longbow),
      alone,
      'Attack',
      'No one else in the encounter can be targeted.',
    ],
  ])(
    'says why no one is listed for %s, its button described by it',
    (_, picking, combat, verb, words) => {
      renderPicker(picking, { combat, selfTargets: true })
      const go = screen.getByRole('button', { name: verb })
      expect(go).toHaveAccessibleDescription(words)
      expect(comesBefore(screen.getByText(words), go)).toBe(true)
      expect(screen.queryByText(ONLY)).toBeNull()
    },
  )

  it.each<[string, SheetAction, string]>([
    [
      'a potion, At: Self',
      sheetAction({
        id: 'potion',
        name: 'Potion of Healing',
        type: 'consumable',
        range: 'Self',
        activity: use('heal', { count: null, fromSelf: true }),
      }),
      'Use',
    ],
    [
      'Shield, on its user alone',
      spell('shield', 'Shield', 1, {
        activity: use('utility', { self: true, affects: 'self' }),
      }),
      'Cast',
    ],
  ])('says nothing more under %s', (_, action, verb) => {
    renderPicker(using(action), { combat: null, selfTargets: true })
    expect(screen.getByText('At: Self')).toBeInTheDocument()
    expect(screen.queryByText(/no one to target|can be targeted/)).toBeNull()
    expect(
      screen.getByRole('button', { name: verb }),
    ).not.toHaveAccessibleDescription()
  })

  it('lists Self alone for Cure Wounds with only the player in the encounter, the line under it', () => {
    renderPicker(using(cureWounds()), { combat: alone })
    expect(lists()).toEqual([[null, ['Self, You']]])
    expect(screen.getByText(ONLY)).toBeInTheDocument()
    expect(screen.queryByText(/no one to target|No one else/)).toBeNull()
  })
})

describe('components/character-sheet/use-picker for enchant activities, from module 0.21.0', () => {
  const sheet = enchantingSheet()
  const belongings = belongingsOf(sheet)
  const magicWeapon = spellAction(sheet.spells[1].spells[0])!
  const shillelagh = spellAction(sheet.spells[0].spells[0])!
  const [flameTongue, venom] = sheet.inventory.sections[0].items
    .slice(3)
    .map(item => itemAction(item)!)
  const engulf = activityActions(flameTongue)[0]
  const coat = activityActions(venom)[0]

  const renderEnchant = (action: SheetAction) => {
    const onPick = jest.fn()
    render(
      <UsePicker
        picking={using(action)}
        combat={fight}
        spellbook={sheet.spells}
        belongings={belongings}
        onPick={onPick}
        onClose={jest.fn()}
      />,
    )
    return { onPick }
  }

  it('asks which item for one that enchants another, and how for one that enchants its own in more ways than one', () => {
    const ask = (action: SheetAction) =>
      asks(using(action), fight, sheet.spells)
    expect(ask(magicWeapon)).toBe(true)
    expect(ask(shillelagh)).toBe(true)
    expect(asks(using(shillelagh), undefined, sheet.spells)).toBe(true)
    expect(ask(engulf)).toBe(false)
    expect(ask(enchanting(engulf, { profiles: ways(2) }))).toBe(true)
    expect(ask(coat)).toBe(false)
    // The way it's on its own item already isn't one to use it in again.
    expect(
      ask(
        enchanting(coat, {
          profiles: ways(2),
          applied: [{ item: 'venom', effect: 'e1', profile: 'way0' }],
        }),
      ),
    ).toBe(false)
  })

  it('uses one that asks nothing in its first way, at the level it is cast at by default', () => {
    expect(enchantPicks(engulf, sheet.spells)).toEqual({
      enchant: { profile: 'ablazeProfile01' },
    })
    expect(enchantPicks(magicWeapon, sheet.spells)).toEqual({
      slot: 'spell2',
      enchant: { profile: 'SLSudYaACjmmmZsU' },
    })
    expect(enchantPicks(warhammer, sheet.spells)).toEqual({})
  })

  it('offers the ways it enchants at the level chosen, again as it changes, and no level with none', async () => {
    const user = userEvent.setup()
    renderEnchant(magicWeapon)
    expect(chips('Enchantment')).toEqual([['Magic Weapon, +1', 'true', false]])
    await user.click(
      screen.getByRole('radio', { name: '4th Level, 1 slot left' }),
    )
    expect(chips('Enchantment')).toEqual([['Magic Weapon, +2', 'true', false]])
    await user.click(
      screen.getByRole('radio', { name: '2nd Level, 2 slots left' }),
    )
    expect(chips('Enchantment')).toEqual([['Magic Weapon, +1', 'true', false]])
  })

  it('cuts a long way short to the width of its row, saying the whole of it', () => {
    const long = 'Giant’s Bane: Paired Attunement Bonuses and a Great Deal More'
    renderEnchant(
      enchanting(magicWeapon, {
        profiles: [
          { id: 'plusOne', name: long, min: null, max: null },
          { id: 'plusTwo', name: 'Magic Weapon, +2', min: null, max: null },
        ],
      }),
    )
    const row = screen.getByRole('radiogroup', { name: 'Enchantment' })
    // A fieldset is as wide as what's in it unless it's let shrink, so its chips never cut a name
    // short and the picker scrolls sideways on a phone: it's let shrink.
    expect(row.tagName).toBe('FIELDSET')
    expect(row).toHaveClass('min-w-0')
    const chip = within(row).getByRole('radio', { name: long })
    expect(chip).toHaveClass('max-w-full')
    expect(chip.firstElementChild).toHaveClass('block', 'truncate')
  })

  it('offers no level at which it enchants nothing', () => {
    renderEnchant(
      enchanting(magicWeapon, {
        profiles: [
          { id: 'plusOne', name: 'Magic Weapon, +1', min: null, max: 2 },
          { id: 'plusTwo', name: 'Magic Weapon, +2', min: 4, max: 5 },
        ],
      }),
    )
    expect(chips('Cast at')).toEqual([
      ['2nd · 2 left', 'true', false],
      ['3rd · 1 left', 'false', true],
      ['4th · 1 left', 'false', false],
    ])
  })

  it('offers no level an item casts it at where it enchants nothing', () => {
    renderEnchant({
      ...enchanting(magicWeapon, {
        profiles: [
          { id: 'plusOne', name: 'Magic Weapon, +1', min: null, max: 2 },
          { id: 'plusTwo', name: 'Magic Weapon, +2', min: 4, max: 5 },
        ],
      }),
      cast: {
        level: 2,
        concentration: true,
        charges: 2,
        short: false,
        levels: [2, 3, 4].map(level => ({
          level,
          charges: level,
          short: false,
        })),
      },
    })
    expect(chips('Cast at')).toEqual([
      ['2nd · 2 charges', 'true', false],
      ['3rd · 3 charges', 'false', true],
      ['4th · 4 charges', 'false', false],
    ])
  })

  it('lists the items it may enchant with their names and icons, marking those it enchants already', () => {
    renderEnchant(
      enchanting(magicWeapon, {
        applied: [{ item: 'club', effect: 'e1', profile: 'SLSudYaACjmmmZsU' }],
      }),
    )
    expect(screen.getByText('Choose what to enchant.')).toBeInTheDocument()
    const longsword = screen.getByRole('button', { name: 'Longsword' })
    expect(longsword.querySelector('img')).toHaveAttribute(
      'src',
      'https://game.test/longsword.webp',
    )
    expect(
      screen.getByRole('button', {
        name: /^Club\b.*enchanted by it already$/,
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Quarterstaff' }),
    ).toBeInTheDocument()
  })

  it('enchants the item tapped, at once, in the way and with the slot chosen', async () => {
    const user = userEvent.setup()
    const { onPick } = renderEnchant(magicWeapon)
    await user.click(
      screen.getByRole('radio', { name: '4th Level, 1 slot left' }),
    )
    await user.click(screen.getByRole('button', { name: 'Longsword' }))
    expect(onPick).toHaveBeenCalledWith({
      targets: [],
      slot: 'spell4',
      enchant: { profile: '8OhsRxK3dF1JeQXO', item: 'longsword' },
    })
  })

  it('leaves it on its card, enchanting none of the character’s items', async () => {
    const user = userEvent.setup()
    const { onPick } = renderEnchant(shillelagh)
    await user.click(
      screen.getByRole('button', { name: /^Leave it on the card/ }),
    )
    expect(onPick).toHaveBeenCalledWith({
      targets: [],
      enchant: { profile: 'Oy8fP2N3q4R5s6T7' },
    })
  })

  it('says where none of the character’s items can take it, still leaving it on the card', () => {
    renderEnchant(enchanting(shillelagh, { items: [] }))
    expect(
      screen.getByText('None of your items can take it.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /^Leave it on the card/ }),
    ).toBeInTheDocument()
  })

  it('lists more ways than a row has room for one under another, each name said in full', async () => {
    const user = userEvent.setup()
    const { onPick } = renderEnchant(
      enchanting(engulf, { toggle: false, profiles: ways(5) }),
    )
    const group = screen.getByRole('radiogroup', { name: 'Enchantment' })
    expect(within(group).getAllByRole('radio')).toHaveLength(5)
    await user.click(
      within(group).getByRole('radio', { name: 'Flame Blade (Thunder)' }),
    )
    await user.click(screen.getByRole('button', { name: 'Use' }))
    expect(onPick).toHaveBeenCalledWith({
      targets: [],
      enchant: { profile: 'way4' },
    })
  })

  it('never offers one that enchants its own item the way it is on it already', () => {
    renderEnchant(
      enchanting(coat, {
        profiles: ways(3),
        applied: [{ item: 'venom', effect: 'e1', profile: 'way1' }],
      }),
    )
    expect(chips('Enchantment')).toEqual([
      ['Flame Blade (Fire)', 'true', false],
      ['Flame Blade (Acid)', 'false', false],
    ])
    expect(
      screen.queryByText('Choose what to enchant.'),
    ).not.toBeInTheDocument()
  })
})

/** dnd5e's label of a creature by Challenge Rating. */
const cr = (value: string) => `Challenge Rating of ${value} or lower`

describe('components/character-sheet/use-picker for summon activities, from module 0.54.0', () => {
  const sheet = summoningSheet()
  const familiar = spellAction(sheet.spells[0].spells[0])!
  const beast = spellAction(sheet.spells[1].spells[0])!
  const animals = spellAction(sheet.spells[2].spells[0])!

  const renderSummon = (action: SheetAction, seat?: TableSeat) => {
    const onPick = jest.fn()
    const picker = (
      <UsePicker
        picking={using(action)}
        combat={fight}
        spellbook={sheet.spells}
        onPick={onPick}
        onClose={jest.fn()}
      />
    )
    render(
      seat ? <TableApiContext value={seat}>{picker}</TableApiContext> : picker,
    )
    return { onPick }
  }

  it('offers its creatures and types where it offers a choice, says who places it, and casts what was chosen', async () => {
    const user = userEvent.setup()
    const { onPick } = renderSummon(familiar)
    expect(chips('Creature')).toEqual([
      ['Bat', 'true', false],
      ['Cat', 'false', false],
      ['Owl', 'false', false],
    ])
    expect(chips('Type')).toEqual([
      ['Celestial', 'true', false],
      ['Fey', 'false', false],
      ['Fiend', 'false', false],
    ])
    expect(
      screen.queryByRole('radiogroup', { name: 'Size' }),
    ).not.toBeInTheDocument()
    // It's cast at no one: no one to pick.
    expect(screen.queryByText(/^Choose who/)).not.toBeInTheDocument()
    expect(
      screen.getByText('Your Gamemaster places it in Foundry from the card.'),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: 'Owl' }))
    await user.click(screen.getByRole('radio', { name: 'Fey' }))
    await user.click(screen.getByRole('button', { name: 'Cast' }))
    expect(onPick).toHaveBeenCalledWith({
      targets: [],
      slot: 'spell1',
      summon: { profile: 'owlProfile000000', type: 'fey' },
    })
  })

  it('labels its creatures as dnd5e does at the level chosen, again as it changes', async () => {
    const user = userEvent.setup()
    renderSummon(animals)
    expect(chips('Creature').map(([text]) => text)).toEqual([
      `1 × ${cr('2')}`,
      `2 × ${cr('1')}`,
      `4 × ${cr('½')}`,
      `8 × ${cr('¼')}`,
    ])
    // Told a screen reader without the "×".
    expect(
      screen.getByRole('radio', { name: `${cr('1')}, 2 of them` }),
    ).toBeInTheDocument()
    await user.click(
      screen.getByRole('radio', { name: '5th Level, 1 slot left' }),
    )
    expect(chips('Creature').map(([text]) => text)).toEqual([
      `2 × ${cr('2')}`,
      `4 × ${cr('1')}`,
      `8 × ${cr('½')}`,
      `16 × ${cr('¼')}`,
    ])
    expect(
      screen.getByRole('radio', { name: `${cr('1')}, 4 of them` }),
    ).toBeInTheDocument()
  })

  it('offers Air from the 3rd level only, and no level at which it summons nothing', async () => {
    const user = userEvent.setup()
    renderSummon(beast)
    expect(chips('Creature').map(([text]) => text)).toEqual(['Land', 'Sea'])
    await user.click(
      screen.getByRole('radio', { name: '3rd Level, 3 slots left' }),
    )
    expect(chips('Creature').map(([text]) => text)).toEqual([
      'Land',
      'Sea',
      'Air',
    ])
    cleanup()
    const highOnly: SheetAction = {
      ...beast,
      activity: {
        ...beast.activity!,
        summon: {
          ...beast.activity!.summon!,
          profiles: beast.activity!.summon!.profiles.map(profile => ({
            ...profile,
            min: 3,
          })),
        },
      },
    }
    renderSummon(highOnly)
    expect(chips('Cast at')).toEqual([
      ['2nd · 3 left', 'true', true],
      ['3rd · 3 left', 'false', false],
      ['4th · 3 left', 'false', false],
      ['5th · 1 left', 'false', false],
    ])
    expect(
      screen.getByText('It can’t summon anything at this level.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cast' })).toBeDisabled()
  })

  it('offers the sizes it gives a choice of, the first chosen, and casts the size chosen with the type', async () => {
    const user = userEvent.setup()
    const sized: SheetAction = {
      ...familiar,
      activity: {
        ...familiar.activity!,
        summon: {
          ...familiar.activity!.summon!,
          sizes: [
            { key: 'med', label: 'Medium' },
            { key: 'lg', label: 'Large' },
          ],
        },
      },
    }
    const { onPick } = renderSummon(sized)
    expect(chips('Size')).toEqual([
      ['Medium', 'true', false],
      ['Large', 'false', false],
    ])
    await user.click(screen.getByRole('radio', { name: 'Owl' }))
    await user.click(screen.getByRole('radio', { name: 'Fey' }))
    await user.click(screen.getByRole('radio', { name: 'Large' }))
    expect(chips('Size')).toEqual([
      ['Medium', 'false', false],
      ['Large', 'true', false],
    ])
    expect(chips('Type').map(([name, chosen]) => [name, chosen])).toEqual([
      ['Celestial', 'false'],
      ['Fey', 'true'],
      ['Fiend', 'false'],
    ])
    await user.click(screen.getByRole('button', { name: 'Cast' }))
    expect(onPick).toHaveBeenCalledWith({
      targets: [],
      slot: 'spell1',
      summon: { profile: 'owlProfile000000', type: 'fey', size: 'lg' },
    })
  })

  it('falls back to the first creature offered where the level chosen drops the one chosen', async () => {
    const user = userEvent.setup()
    const { onPick } = renderSummon(beast)
    await user.click(
      screen.getByRole('radio', { name: '3rd Level, 3 slots left' }),
    )
    await user.click(screen.getByRole('radio', { name: 'Air' }))
    expect(chips('Creature').map(([name, chosen]) => [name, chosen])).toEqual([
      ['Land', 'false'],
      ['Sea', 'false'],
      ['Air', 'true'],
    ])
    await user.click(
      screen.getByRole('radio', { name: '2nd Level, 3 slots left' }),
    )
    expect(chips('Creature').map(([name, chosen]) => [name, chosen])).toEqual([
      ['Land', 'true'],
      ['Sea', 'false'],
    ])
    await user.click(screen.getByRole('button', { name: 'Cast' }))
    expect(onPick).toHaveBeenCalledWith({
      targets: [],
      slot: 'spell2',
      summon: { profile: 'landProfile00000' },
    })
  })

  it('tells the Gamemaster they place it', () => {
    renderSummon(familiar, { role: 'gm', api: '/api/c', key: 'gm' })
    expect(
      screen.getByText('You place it in Foundry from the card.'),
    ).toBeInTheDocument()
  })
})

/** A creature the game lists, as the module sends it. */
const listedCreature = (name: string, cr: number, size = 'Medium') => ({
  uuid: `Compendium.dnd5e.monsters.Actor.${name.replaceAll(' ', '').padEnd(16, '0')}`,
  name,
  img: null,
  size,
  type: 'Beast',
  cr,
  ac: 12,
  speeds: ['Walk 40 ft'],
  source: 'Monsters (SRD)',
})

/** The picker's title, as its dialog is named. */
const dialogName = () =>
  screen.getByRole('dialog').querySelector('h2')?.textContent

describe('components/character-sheet/use-picker, a summoning’s creature chosen, from module 0.58.0 (item 130)', () => {
  const sheet = summoningSheet()
  const conjure = sheet.spells[2].spells[0]
  // Conjure Animals as the module sends it to an app that reads summons 2: its creature chosen.
  const animals = spellAction({
    ...conjure,
    activity: {
      ...conjure.activity!,
      summon: { ...conjure.activity!.summon!, choosable: true },
    },
  })!
  const LIST = {
    creatures: [
      listedCreature('Black Bear', 0.5),
      listedCreature('Boar', 0.25),
      listedCreature('Wolf', 0.25),
    ],
    more: false,
    cr: 0.5,
  }

  const renderChoosing = (reads = true, seat?: TableSeat) => {
    const onPick = jest.fn()
    const readCreatures = jest.fn(async () => LIST)
    const picker = (
      <UsePicker
        picking={using(animals)}
        combat={fight}
        spellbook={sheet.spells}
        readCreatures={reads ? readCreatures : undefined}
        onPick={onPick}
        onClose={jest.fn()}
      />
    )
    render(
      seat ? <TableApiContext value={seat}>{picker}</TableApiContext> : picker,
    )
    return { onPick, readCreatures }
  }

  it('chooses the creature from its list, its level and band kept, and casts with it', async () => {
    const user = userEvent.setup()
    const { onPick, readCreatures } = renderChoosing()
    expect(
      screen.getByRole('radiogroup', { name: 'How many' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Your Gamemaster chooses in Foundry.'),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: /^5th/ }))
    await user.click(
      screen.getByRole('radio', { name: `${cr('½')}, 8 of them` }),
    )
    await user.click(screen.getByRole('button', { name: 'Choose a creature' }))
    expect(dialogName()).toBe('Choose a creature')
    // Choose… hides with the choices: focus goes to Back.
    expect(screen.getByRole('button', { name: 'Back' })).toHaveFocus()
    // The choices stay, hidden, while the list shows in their place.
    expect(screen.queryByRole('button', { name: 'Cast' })).toBeNull()
    expect(screen.queryByRole('radiogroup', { name: 'How many' })).toBeNull()
    expect(
      screen.getByRole('radiogroup', { name: 'How many', hidden: true }),
    ).toBeInTheDocument()
    expect(readCreatures).toHaveBeenCalledWith({
      item: 'conjureAnimals',
      activity: 'caSummon',
      profile: 'caCrHalf',
      level: 5,
    })
    expect(
      await screen.findByText('3 creatures of CR 1/2 or lower'),
    ).toBeInTheDocument()
    // The arrows check the next card, and the list stays open.
    const group = screen.getByRole('radiogroup', { name: 'Creatures' })
    within(group).getAllByRole('radio')[0].focus()
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(
      within(group)
        .getAllByRole('radio')
        .map(card => card.getAttribute('aria-checked')),
    ).toEqual(['false', 'true', 'false'])
    expect(dialogName()).toBe('Choose a creature')
    await user.click(screen.getByRole('button', { name: 'Choose Boar' }))
    expect(dialogName()).toBe('Conjure Animals')
    expect(
      screen.getByRole('button', { name: 'Change the creature, Boar' }),
    ).toHaveFocus()
    expect(screen.getByText('Medium Beast · CR 1/4')).toBeInTheDocument()
    expect(
      screen.getByRole('radio', { name: /^5th/ }).getAttribute('aria-checked'),
    ).toBe('true')
    expect(
      screen
        .getByRole('radio', { name: `${cr('½')}, 8 of them` })
        .getAttribute('aria-checked'),
    ).toBe('true')
    await user.click(screen.getByRole('button', { name: 'Cast' }))
    expect(onPick).toHaveBeenCalledWith({
      targets: [],
      slot: 'spell5',
      summon: { profile: 'caCrHalf', creature: LIST.creatures[1].uuid },
      creature: 'Boar',
    })
  })

  it('leaves an arrow with Alt, Ctrl or Cmd held to the browser in the creatures (item 152)', async () => {
    const user = userEvent.setup()
    renderChoosing()
    await user.click(screen.getByRole('button', { name: 'Choose a creature' }))
    const group = await screen.findByRole('radiogroup', { name: 'Creatures' })
    const [first] = within(group).getAllByRole('radio')
    await user.click(first)
    expect(first).toHaveFocus()

    for (const held of ['altKey', 'ctrlKey', 'metaKey']) {
      for (const key of ['ArrowUp', 'ArrowDown']) {
        // True: the key's default isn't prevented.
        expect(fireEvent.keyDown(first, { key, [held]: true })).toBe(true)
      }
    }
    expect(
      within(group)
        .getAllByRole('radio')
        .map(card => card.getAttribute('aria-checked')),
    ).toEqual(['true', 'false', 'false'])
    expect(first).toHaveFocus()
  })

  // Item 135 (Q6): from module 0.61.0 the Gamemaster's seat lists the creatures too, in its own
  // words: the creature may be left to Foundry, and the × that lets go of one is "Clear".
  it('lets the Gamemaster’s seat choose the creature from its list, in its own words', async () => {
    const user = userEvent.setup()
    const { onPick, readCreatures } = renderChoosing(true, {
      role: 'gm',
      api: '/api/c',
      key: 'gm',
    })
    expect(screen.getByText('Or leave it to Foundry.')).toBeInTheDocument()
    expect(screen.queryByText('Your Gamemaster chooses in Foundry.')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Choose a creature' }))
    expect(readCreatures).toHaveBeenCalledTimes(1)
    await user.click(await screen.findByRole('radio', { name: /^Wolf/ }))
    await user.click(screen.getByRole('button', { name: 'Choose Wolf' }))
    const clear = screen.getByRole('button', { name: 'Clear' })
    expect(clear).not.toHaveAttribute('title')
    expect(
      screen.queryByRole('button', { name: 'Let your Gamemaster choose' }),
    ).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Cast' }))
    expect(onPick).toHaveBeenCalledWith(
      expect.objectContaining({
        summon: {
          profile: expect.any(String),
          creature: LIST.creatures[2].uuid,
        },
        creature: 'Wolf',
      }),
    )
  })

  it('lets the Gamemaster choose after all, and turns Back to Choose…', async () => {
    const user = userEvent.setup()
    const { onPick } = renderChoosing()
    await user.click(screen.getByRole('button', { name: 'Choose a creature' }))
    await user.click(await screen.findByRole('radio', { name: /^Wolf/ }))
    await user.click(screen.getByRole('button', { name: 'Choose Wolf' }))
    await user.click(
      screen.getByRole('button', { name: 'Let your Gamemaster choose' }),
    )
    await user.click(screen.getByRole('button', { name: 'Choose a creature' }))
    await user.click(screen.getByRole('button', { name: 'Back' }))
    expect(dialogName()).toBe('Conjure Animals')
    expect(
      screen.getByRole('button', { name: 'Choose a creature' }),
    ).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Cast' }))
    expect(onPick.mock.calls[0][0]).not.toHaveProperty('creature')
    expect(onPick.mock.calls[0][0].summon).not.toHaveProperty('creature')
  })

  it('takes the creature checked, named on Choose, though a search hides it', async () => {
    const user = userEvent.setup()
    renderChoosing()
    await user.click(screen.getByRole('button', { name: 'Choose a creature' }))
    await user.click(await screen.findByRole('radio', { name: /^Wolf/ }))
    await user.type(
      screen.getByRole('searchbox', { name: 'Search creatures' }),
      'bear',
    )
    expect(
      within(screen.getByRole('radiogroup', { name: 'Creatures' }))
        .getAllByRole('radio')
        .map(card => card.textContent),
    ).toEqual([expect.stringMatching(/^Black Bear/)])
    await user.click(screen.getByRole('button', { name: 'Choose Wolf' }))
    expect(
      screen.getByRole('button', { name: 'Change the creature, Wolf' }),
    ).toHaveFocus()
  })

  it('drops the creature chosen as the level changes, as it may not fit', async () => {
    const user = userEvent.setup()
    renderChoosing()
    await user.click(screen.getByRole('button', { name: 'Choose a creature' }))
    await user.click(await screen.findByRole('radio', { name: /^Boar/ }))
    await user.click(screen.getByRole('button', { name: 'Choose Boar' }))
    await user.click(screen.getByRole('radio', { name: /^4th/ }))
    expect(
      screen.queryByRole('button', { name: /^Change the creature/ }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Choose a creature' }),
    ).toBeInTheDocument()
  })

  it('offers no creature to choose where the seat lists none', () => {
    renderChoosing(false)
    expect(
      screen.getByRole('radiogroup', { name: 'Creature' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('radiogroup', { name: 'How many' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Choose a creature' }),
    ).not.toBeInTheDocument()
  })
})

/** Wild Companion, its slot way spending this, from module 0.59.0. */
const slotCompanion = (spellSlot: SheetSlotSpend): SheetAction => {
  const action = wildCompanionAction()
  return { ...action, activity: { ...action.activity!, spellSlot } }
}

describe('components/character-sheet/use-picker, a feature’s spell slot, from module 0.59.0 (item 131)', () => {
  /** A druid's slots: her 1st spent, two 2nd and one 3rd left. */
  const book: SheetSpellSection[] = [
    ['spell1', '1st Level', 1, 0, 4],
    ['spell2', '2nd Level', 2, 2, 3],
    ['spell3', '3rd Level', 3, 1, 2],
  ].map(([id, label, level, value, max]) => ({
    id: id as string,
    label: label as string,
    slots: {
      value: value as number,
      max: max as number,
      level: level as number,
    },
    spells: [],
  }))
  const renderCompanion = (action: SheetAction, castOff = false) => {
    const onPick = jest.fn()
    render(
      <UsePicker
        picking={using(action)}
        combat={fight}
        spellbook={book}
        castOff={castOff}
        onPick={onPick}
        onClose={jest.fn()}
      />,
    )
    return { onPick }
  }

  const ANY = [1, 2, 3, 4, 5, 6, 7, 8, 9]

  it('asks which slot it spends, one with too few left not to be chosen, preset to the lowest with enough', async () => {
    const user = userEvent.setup()
    const { onPick } = renderCompanion(
      slotCompanion({ level: 1, amount: 1, levels: ANY }),
    )
    expect(chips('Spell slot')).toEqual([
      ['1st · 0 left', 'false', true],
      ['2nd · 2 left', 'true', false],
      ['3rd · 1 left', 'false', false],
    ])
    await user.click(screen.getByRole('button', { name: 'Use' }))
    expect(onPick).toHaveBeenCalledWith({
      targets: [],
      slot: 'spell2',
      summon: { profile: 'wcProfile0000000' },
    })
  })

  it('spends two at a time only from a level with two left', () => {
    renderCompanion(slotCompanion({ level: 1, amount: 2, levels: ANY }))
    expect(chips('Spell slot')).toEqual([
      ['1st · 0 left', 'false', true],
      ['2nd · 2 left', 'true', false],
      ['3rd · 1 left', 'false', true],
    ])
  })

  it('keeps its creatures, and the one chosen, whichever slot is chosen', async () => {
    const user = userEvent.setup()
    const action = slotCompanion({ level: 1, amount: 1, levels: ANY })
    const { onPick } = renderCompanion({
      ...action,
      activity: {
        ...action.activity!,
        summon: {
          ...action.activity!.summon!,
          profiles: [
            summonProfile('wcProfile0000000', 'Beast'),
            summonProfile('wcProfileFey0000', 'Fey'),
          ],
        },
      },
    })
    await user.click(screen.getByRole('radio', { name: 'Fey' }))
    await user.click(
      screen.getByRole('radio', { name: '3rd Level, 1 slot left' }),
    )
    expect(chips('Creature')).toEqual([
      ['Beast', 'false', false],
      ['Fey', 'true', false],
    ])
    await user.click(screen.getByRole('button', { name: 'Use' }))
    expect(onPick).toHaveBeenCalledWith({
      targets: [],
      slot: 'spell3',
      summon: { profile: 'wcProfileFey0000' },
    })
  })

  it('asks first before a slot above its own level, its own spent, while the switch is on, its button Use (item 139)', async () => {
    const user = userEvent.setup()
    const { onPick } = renderCompanion(
      slotCompanion({ level: 1, amount: 1, levels: ANY }),
      true,
    )
    const title = 'Use with a 2nd-level spell slot?'
    const prompt = () => screen.getByRole('dialog', { name: title })

    await user.click(screen.getByRole('button', { name: 'Use' }))
    expect(
      within(prompt()).getByText(
        'No 1st-level spell slots are left for Wild Companion. 2 of 3 left, 1 once it’s spent.',
      ),
    ).toBeInTheDocument()
    expect(within(prompt()).getByRole('button', { name: 'Back' })).toHaveFocus()
    expect(
      within(prompt()).queryByRole('button', { name: 'Cast' }),
    ).not.toBeInTheDocument()
    expect(onPick).not.toHaveBeenCalled()

    await user.click(within(prompt()).getByRole('button', { name: 'Use' }))
    expect(onPick).toHaveBeenCalledTimes(1)
    expect(onPick).toHaveBeenCalledWith({
      targets: [],
      slot: 'spell2',
      summon: { profile: 'wcProfile0000000' },
    })
  })

  it('asks nothing of one that may spend its own level alone, and names no slot with none of it left', async () => {
    const user = userEvent.setup()
    const { onPick } = renderCompanion(slotCompanion({ level: 1, amount: 1 }))
    expect(
      screen.queryByRole('radiogroup', { name: 'Spell slot' }),
    ).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Use' }))
    expect(onPick).toHaveBeenCalledWith({
      targets: [],
      summon: { profile: 'wcProfile0000000' },
    })
  })
})

// Module 0.59.0 (item 132): a transformation with a choice, cast from here: its form, its creature
// by Challenge Rating chosen from its list, who transforms them, and, where the game transforms
// them as it's cast, made only at someone once its creature is chosen.
describe('components/character-sheet/use-picker, a transformation with a choice, from module 0.59.0 (item 132)', () => {
  const POLYMORPH = 'polymorphCr00000'
  const LIST = {
    creatures: [listedCreature('Ape', 0.5), listedCreature('Wolf', 0.25)],
    more: false,
    cr: 4,
  }
  /** Thorin with Polymorph at the 4th, or another transformation there, as the module sends it. */
  const transforming = (
    transform: Partial<NonNullable<SheetUse['transform']>> = {},
    targets: Partial<SheetUse['targets']> = {},
  ) => {
    const sheet = summoningSheet()
    const activity = transformUse('pmTransform', {
      profiles: [transformProfile(POLYMORPH, cr('4'))],
      ...transform,
    })
    const spell = {
      ...sheet.spells[2].spells[0],
      id: 'polymorph',
      name: 'Polymorph',
      level: 4,
      activity: {
        ...activity,
        targets: { ...activity.targets, ...targets },
      },
    }
    sheet.spells[3].spells = [spell]
    return { sheet, action: spellAction(spell)! }
  }

  const renderTransform = (
    { sheet, action }: ReturnType<typeof transforming>,
    {
      reads = true,
      seat,
      alone = false,
      list = LIST,
    }: {
      reads?: boolean
      seat?: TableSeat
      /** With no combat, so no one listed. */
      alone?: boolean
      /** The creatures listed. */
      list?: typeof LIST
    } = {},
  ) => {
    const onPick = jest.fn()
    const readCreatures = jest.fn(async () => list)
    const picker = (
      <UsePicker
        picking={using(action)}
        combat={alone ? undefined : fight}
        spellbook={sheet.spells}
        readCreatures={reads ? readCreatures : undefined}
        onPick={onPick}
        onClose={jest.fn()}
      />
    )
    render(
      seat ? <TableApiContext value={seat}>{picker}</TableApiContext> : picker,
    )
    return { onPick, readCreatures }
  }

  const GM: TableSeat = { role: 'gm', api: '/api/c', key: 'gm' }

  it('chooses its creature from its list and casts at the one tapped, its Gamemaster transforming them from the card', async () => {
    const user = userEvent.setup()
    const { onPick, readCreatures } = renderTransform(
      transforming({ choosable: true }),
    )
    // One way: no Form to choose.
    expect(screen.queryByRole('radiogroup', { name: 'Form' })).toBeNull()
    expect(
      screen.getByText('Your Gamemaster chooses in Foundry.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'Your Gamemaster transforms them in Foundry from the card.',
      ),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'No target' }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Choose a creature' }))
    expect(readCreatures).toHaveBeenCalledWith({
      item: 'polymorph',
      activity: 'pmTransform',
      profile: POLYMORPH,
      level: 4,
    })
    await user.click(await screen.findByRole('radio', { name: /^Wolf/ }))
    await user.click(screen.getByRole('button', { name: 'Choose Wolf' }))
    expect(dialogName()).toBe('Polymorph')
    // Left to the Gamemaster after all, where they transform them from the card.
    expect(
      screen.getByRole('button', { name: 'Let your Gamemaster choose' }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Goblin' }))
    expect(onPick).toHaveBeenCalledWith({
      targets: [fight.combatants[0]],
      slot: 'spell4',
      transform: { profile: POLYMORPH, creature: LIST.creatures[1].uuid },
      creature: 'Wolf',
    })
  })

  it('drops the creature chosen as the level it’s cast at changes, as it may not fit there', async () => {
    const user = userEvent.setup()
    const { onPick } = renderTransform(transforming({ choosable: true }))
    await user.click(screen.getByRole('button', { name: 'Choose a creature' }))
    await user.click(await screen.findByRole('radio', { name: /^Wolf/ }))
    await user.click(screen.getByRole('button', { name: 'Choose Wolf' }))
    expect(
      screen.getByRole('button', { name: 'Change the creature, Wolf' }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: /^5th/ }))
    expect(
      screen.getByText('Your Gamemaster chooses in Foundry.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Choose a creature' }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Goblin' }))
    expect(onPick).toHaveBeenCalledWith({
      targets: [fight.combatants[0]],
      slot: 'spell5',
      transform: { profile: POLYMORPH },
    })
  })

  it.each([
    ['its Gamemaster choosing in Foundry', false],
    ['held where the game transforms them as it’s cast', true],
  ])(
    'drops the creature chosen as its form changes at the same level, as it may not fit the other, %s',
    async (_name, atOnce) => {
      const user = userEvent.setup()
      const { onPick } = renderTransform(
        transforming({
          choosable: true,
          ...(atOnce && { atOnce }),
          profiles: [
            transformProfile(POLYMORPH, cr('4')),
            transformProfile('polymorphLow0000', cr('2')),
          ],
        }),
      )
      await user.click(
        screen.getByRole('button', { name: 'Choose a creature' }),
      )
      await user.click(await screen.findByRole('radio', { name: /^Wolf/ }))
      await user.click(screen.getByRole('button', { name: 'Choose Wolf' }))
      expect(
        screen.getByRole('button', { name: 'Change the creature, Wolf' }),
      ).toBeInTheDocument()
      await user.click(screen.getByRole('radio', { name: cr('2') }))
      expect(
        screen.getByRole('button', { name: 'Choose a creature' }),
      ).toBeInTheDocument()
      const goblin = screen.getByRole('button', { name: 'Goblin' })
      expect(goblin.hasAttribute('disabled')).toBe(atOnce)
      await user.click(goblin)
      expect(onPick.mock.calls).toEqual(
        atOnce
          ? []
          : [
              [
                {
                  targets: [fight.combatants[0]],
                  slot: 'spell4',
                  transform: { profile: 'polymorphLow0000' },
                },
              ],
            ],
      )
    },
  )

  it.each([
    [
      'its Gamemaster choosing in Foundry',
      false,
      'No creature in your campaign’s compendiums fits. Your Gamemaster chooses in Foundry.',
    ],
    [
      'used in Foundry where the game transforms them as it’s cast',
      true,
      'No creature in your campaign’s compendiums fits, so it’s used in Foundry.',
    ],
  ])('says where no creature fits, %s', async (_name, atOnce, words) => {
    const user = userEvent.setup()
    renderTransform(
      transforming({ choosable: true, ...(atOnce && { atOnce }) }),
      { list: { ...LIST, creatures: [] } },
    )
    await user.click(screen.getByRole('button', { name: 'Choose a creature' }))
    expect(await screen.findByText(words)).toBeInTheDocument()
  })

  it('offers its forms at the level chosen, one from a level on', async () => {
    const user = userEvent.setup()
    const { onPick } = renderTransform(
      transforming({
        profiles: [
          transformProfile('packWolf0000000', 'Wolf'),
          transformProfile('packHorse000000', 'Riding Horse', { min: 5 }),
        ],
      }),
    )
    expect(chips('Form')).toEqual([['Wolf', 'true', false]])
    await user.click(screen.getByRole('radio', { name: /^5th/ }))
    expect(chips('Form')).toEqual([
      ['Wolf', 'true', false],
      ['Riding Horse', 'false', false],
    ])
    expect(
      screen.queryByRole('button', { name: 'Choose a creature' }),
    ).toBeNull()
    await user.click(screen.getByRole('radio', { name: 'Riding Horse' }))
    await user.click(screen.getByRole('button', { name: 'No target' }))
    expect(onPick).toHaveBeenCalledWith({
      targets: [],
      slot: 'spell5',
      transform: { profile: 'packHorse000000' },
    })
  })

  it('says the Gamemaster transforms them, and chooses its creature from the card', () => {
    renderTransform(transforming({ choosable: true }), {
      reads: false,
      seat: GM,
    })
    expect(
      screen.getByText('You transform them in Foundry from the card.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('You choose in Foundry from the card.'),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Choose a creature' }),
    ).toBeNull()
  })

  // Item 135 (Q6): from module 0.61.0, the Gamemaster's seat that lists the creatures says so in
  // its own words, and where none fits, that they choose in Foundry, as it's cast or not.
  it.each([
    [false, 'Or leave it to Foundry.'],
    [true, 'Choose the creature: the game transforms them as it’s cast.'],
  ])(
    'lets the Gamemaster’s seat choose its creature, as it’s cast %p, and says where none fits',
    async (atOnce, empty) => {
      const user = userEvent.setup()
      renderTransform(
        transforming({ choosable: true, ...(atOnce && { atOnce }) }),
        { seat: GM, list: { ...LIST, creatures: [] } },
      )
      expect(screen.getByText(empty)).toBeInTheDocument()
      await user.click(
        screen.getByRole('button', { name: 'Choose a creature' }),
      )
      expect(
        await screen.findByText('Nothing fits: choose in Foundry.'),
      ).toBeInTheDocument()
    },
  )

  it('holds one the game transforms as it’s cast until its creature is chosen, and makes it only at someone', async () => {
    const user = userEvent.setup()
    const { onPick } = renderTransform(
      transforming({ choosable: true, atOnce: true }),
    )
    expect(
      screen.getByText(
        'Choose the creature: the game transforms them as it’s cast.',
      ),
    ).toBeInTheDocument()
    expect(
      screen.getByText('The game transforms them as it’s cast.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'No target' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Goblin' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Choose a creature' }))
    await user.click(await screen.findByRole('radio', { name: /^Ape/ }))
    await user.click(screen.getByRole('button', { name: 'Choose Ape' }))
    // Its creature can be changed, but not left to the Gamemaster.
    expect(
      screen.getByRole('button', { name: 'Change the creature, Ape' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Let your Gamemaster choose' }),
    ).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Goblin' }))
    expect(onPick).toHaveBeenCalledWith({
      targets: [fight.combatants[0]],
      slot: 'spell4',
      transform: { profile: POLYMORPH, creature: LIST.creatures[0].uuid },
      creature: 'Ape',
    })
  })

  it.each([
    ['at a creature', {}],
    // One that lists no one to pick of its own, held as it must be made at someone.
    ['at no one of its own', { affects: null }],
  ])(
    'holds one the game transforms as it’s cast with no one listed, %s, saying why alone',
    (_name, targets) => {
      renderTransform(transforming({ atOnce: true }, targets), { alone: true })
      expect(screen.getByRole('button', { name: 'Cast' })).toBeDisabled()
      expect(
        screen.getByText('No encounter, so there’s no one to target.'),
      ).toBeInTheDocument()
      expect(
        screen.queryByText('The game transforms them as it’s cast.'),
      ).toBeNull()
    },
  )

  it('holds one the game transforms as it’s cast at none ticked', async () => {
    const user = userEvent.setup()
    const { onPick } = renderTransform(
      transforming({ atOnce: true }, { count: 2 }),
    )
    expect(screen.getByRole('button', { name: 'Cast' })).toBeDisabled()
    await user.click(screen.getByRole('checkbox', { name: 'Goblin' }))
    await user.click(screen.getByRole('button', { name: 'Cast at 1 target' }))
    expect(onPick).toHaveBeenCalledWith({
      targets: [fight.combatants[0]],
      slot: 'spell4',
      transform: { profile: POLYMORPH },
      creature: cr('4'),
    })
  })
})

/**
 * `spellbook` with so many 1st- and 3rd-level slots left, its 2nd's spent, and these spells listed
 * at the 1st besides its own.
 */
const slotsLeft = (
  first: number,
  third: number,
  listed: SheetSpellSection['spells'] = [],
): SheetSpellSection[] => {
  const [one, two, three] = spellbook
  return [
    {
      ...one,
      slots: { ...one.slots!, value: first },
      spells: [...one.spells, ...listed],
    },
    two,
    { ...three, slots: { ...three.slots!, value: third } },
  ]
}

// Module 0.61.0 (item 174): a spell the app can't use itself, of a kind it doesn't know, cast from
// here: who finishes it said above Cast. Its targets where the game takes them are the pane's
// wiring, in character-pane.integration.test.tsx.
describe('components/character-sheet/use-picker for a use finished in Foundry, from module 0.61.0 (item 174)', () => {
  const command = spell('command', 'Command', 1, {
    activity: { ...use('order', { count: 1 }), inFoundry: true },
  })

  it('says who finishes it above Cast, and casts it at no one where the game takes no targets', async () => {
    const user = userEvent.setup()
    const { onPick } = renderPicker(using(command))
    expect(
      comesBefore(
        screen.getByText(
          'Your Gamemaster finishes it in Foundry from the card.',
        ),
        screen.getByRole('button', { name: 'Cast' }),
      ),
    ).toBe(true)
    expect(screen.queryByText(/^Choose who/)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cast' }))
    expect(onPick).toHaveBeenCalledWith({ targets: [] })
  })

  it("says at the Gamemaster's seat that they finish it, above Cast", () => {
    renderPicker(using(command), {
      seat: { role: 'gm', api: '/api/c', key: 'gm' },
    })
    expect(
      comesBefore(
        screen.getByText('You finish it in Foundry from the card.'),
        screen.getByRole('button', { name: 'Cast' }),
      ),
    ).toBe(true)
    expect(screen.queryByText(/^Your Gamemaster finishes/)).toBeNull()
  })

  /** Command listed at the 1st level, whose slots it's cast with. */
  const listed = [sheetSpell({ id: 'command', name: 'Command' })]

  // Item 139's switch on: it greys as any spell with no slot left, still saying who finishes it.
  it('greys Cast with every slot spent and the switch on, still saying who finishes it (item 139)', () => {
    renderPicker(using(command), {
      book: slotsLeft(0, 0, listed),
      castOff: true,
    })
    expect(
      screen.getByText('Your Gamemaster finishes it in Foundry from the card.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cast' })).toBeDisabled()
  })

  it('asks first with only a higher slot left and the switch on, then casts with it (item 139, Q3)', async () => {
    const user = userEvent.setup()
    const { onPick } = renderPicker(using(command), {
      book: slotsLeft(0, 1, listed),
      castOff: true,
    })
    await user.click(screen.getByRole('button', { name: 'Cast' }))
    const asked = screen.getByRole('dialog', {
      name: 'Cast with a 3rd-level spell slot?',
    })
    await user.click(within(asked).getByRole('button', { name: 'Cast' }))
    expect(onPick).toHaveBeenCalledWith({ targets: [], slot: 'spell3' })
  })
})

/**
 * A transformation used as it is, at `count` creatures of the kind it affects, said to be made only
 * at someone where `someone`: a feature's here, so that nothing but the mark asks. The module marks
 * only a spell's so, Midi-QOL's own, as the integration case's Shape of the Bear is.
 */
const markedShape = (
  someone: boolean,
  count = 1,
  affects: SheetUse['targets']['affects'] = 'creature',
) =>
  sheetAction({
    id: 'shape',
    name: 'Shape of the Wolf',
    activity: {
      ...use('transform', {
        count,
        affects,
        ...(someone && { someone: true as const }),
      }),
      inFoundry: true,
    },
  })

// Module 0.62.0 (item 182): a transformation Midi-QOL makes only at its targets, used as it is, its
// sheet saying so (`someone`): made only at someone, as one the game transforms as it's cast is.
describe('components/character-sheet/use-picker for a use finished in Foundry that needs someone, from module 0.62.0 (item 182)', () => {
  it.each([
    [true, false],
    [false, true],
  ])(
    'marked %s, in a combat where the game takes the targets, offers No target: %s',
    (someone, offered) => {
      renderPicker(using(markedShape(someone)), { asIsTargets: true })
      expect(screen.getByRole('button', { name: 'Goblin' })).toBeEnabled()
      expect(screen.queryByRole('button', { name: 'No target' }) !== null).toBe(
        offered,
      )
    },
  )

  it('holds one marked at none ticked', async () => {
    const user = userEvent.setup()
    const { onPick } = renderPicker(using(markedShape(true, 2)), {
      asIsTargets: true,
    })
    expect(screen.getByRole('button', { name: 'Use' })).toBeDisabled()
    await user.click(screen.getByRole('checkbox', { name: 'Goblin' }))
    await user.click(screen.getByRole('button', { name: 'Use at 1 target' }))
    expect(onPick).toHaveBeenCalledWith({ targets: [fight.combatants[0]] })
  })

  // One marked that names no kind it affects, as the module may mark Midi-QOL's own, still lists
  // those in the fight and goes at the one tapped, as the game makes it only at someone.
  it('lists the fight for one marked that names no kind it affects, and goes at the one tapped', async () => {
    const user = userEvent.setup()
    const { onPick } = renderPicker(using(markedShape(true, 1, null)), {
      asIsTargets: true,
    })
    expect(
      screen.queryByText('No one else in the encounter can be targeted.'),
    ).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Goblin' }))
    expect(onPick).toHaveBeenCalledWith({ targets: [fight.combatants[0]] })
  })
})

/** Spirit Guardians' save each turn, the spell held at 3rd level, at one target or an area. */
const heldAura = (targets: Partial<SheetUse['targets']>) =>
  spell('shield', 'Shield (Emanation Save)', 1, {
    activity: use('save', targets),
    consumesSlot: false,
    heldAt: 3,
  })

// Module 0.61.0 (Q2): a held spell's later part, used at the level it was cast at, spending none:
// the level said in place of its slots.
describe('components/character-sheet/use-picker for a held spell’s later part, from module 0.61.0 (Q2)', () => {
  it('says the level it’s held at in place of the slots, and uses it at that level with none', async () => {
    const user = userEvent.setup()
    const { onPick } = renderPicker(using(heldAura({ count: 1 })))

    expect(
      screen.getByText('As cast at the 3rd level · no slot spent'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('radio')).toBeNull()
    expect(
      screen.getByText('Choose who to use it at. Up to 1 at 3rd level.'),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /^Goblin$/ }))
    expect(onPick).toHaveBeenCalledWith({ targets: [fight.combatants[0]] })
  })

  // Item 139's switch on: a held part spends no slot, so it's never greyed, and never asks before a
  // higher one, which only a slot left above its level could ask of.
  it.each([
    ['every slot spent', slotsLeft(0, 0)],
    ['its 1st-level slots spent and a 3rd left', slotsLeft(0, 1)],
  ])(
    'is used at once with %s and the switch on (item 139)',
    async (_name, book) => {
      const user = userEvent.setup()
      const { onPick } = renderPicker(using(heldAura({ count: 1 })), {
        book,
        castOff: true,
      })
      await user.click(screen.getByRole('button', { name: /^Goblin$/ }))
      expect(onPick).toHaveBeenCalledWith({ targets: [fight.combatants[0]] })
    },
  )

  // Module 0.61.0 (item 175): an area's held part says its level first, as any held part, and its
  // list still says who can check the area, as any area's.
  it('says the level it’s held at above an area’s list, which says who can check the area (item 175)', () => {
    renderPicker(using(heldAura({ area: true })), { areaCheck: true })
    expect(
      comesBefore(
        screen.getByText('As cast at the 3rd level · no slot spent'),
        screen.getByText(/^Tick who is caught in the area\./),
      ),
    ).toBe(true)
    expect(
      screen.getByText(
        'Your Gamemaster can check in Foundry who the area catches.',
      ),
    ).toBeInTheDocument()
  })
})
