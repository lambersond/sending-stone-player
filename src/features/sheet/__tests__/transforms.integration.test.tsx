import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CharacterPane } from '../components/character-pane/character-pane'
import { TOASTS_KEY } from '@/features/rolling/utils/roll-toasts'
import { TableApiContext } from '@/hooks/use-table-api'
import {
  counted,
  mockTurnCombat,
  sheetSpell,
  summoningSheet,
  transformProfile,
  transformUse,
} from '@/mocks/sending-stone'
import { toTableSheet } from '@/utils/table-view'
import type { TableSeat } from '@/types/character'
import type { RollKind } from '@/types/roll'

/*
 * Transformations with a choice, from module 0.59.0 (item 132), at each seat: under Midi-QOL, the
 * game transforms its targets as it's cast, so Polymorph by Challenge Rating needs its creature
 * chosen first, which only its player can at their own pane. At the Gamemaster's it has no Cast,
 * used in Foundry; Shapes of the Pack, into a creature set, is cast from either. And, from item
 * 151, what a cast from the player's pane asks of the game and what the tray then says: Polymorph
 * as the creature chosen at the one tapped, under dnd5e and under Midi-QOL, and a transformation
 * with nothing to pick, in the way dnd5e presets.
 */

// Without WebGL the renderer is never ready, so rolls resolve at once, without dice.
jest.mock(
  '@lambersond/3d-dice-react',
  () => jest.requireActual('@/mocks/dice-renderer').NO_DICE_RENDERER,
)

const GAME = 'https://my-game.forge-vtt.com'

/**
 * Thorin's druid, with Polymorph and Shapes of the Pack at the 4th, as Midi-QOL casts them, or
 * without `atOnce` as dnd5e does, its Gamemaster transforming from the card.
 */
const transformingSheet = (atOnce = true) => {
  const sheet = summoningSheet()
  const spell = (id: string, name: string, activity = transformUse(id)) =>
    sheetSpell({ id, name, level: 4, prepared: 1, damage: [], activity })
  sheet.spells[3].spells = [
    spell(
      'polymorph',
      'Polymorph',
      transformUse('pmTransform', {
        choosable: true,
        ...(atOnce && { atOnce }),
      }),
    ),
    spell(
      'shapesOfPack',
      'Shapes of the Pack',
      transformUse('spTransform', {
        profiles: [transformProfile('packWolf0000000', 'Wolf')],
        ...(atOnce && { atOnce }),
      }),
    ),
  ]
  return toTableSheet(sheet, GAME)
}

const GM: TableSeat = { role: 'gm', api: '/api/campaigns/c1/gm', key: 'gm' }

describe('a transformation with a choice at each seat, from module 0.59.0', () => {
  beforeEach(() => {
    globalThis.localStorage.clear()
    globalThis.localStorage.setItem(TOASTS_KEY, 'off')
  })

  it.each<[string, TableSeat | undefined, RollKind[], number]>([
    ['the player’s', undefined, ['use', 'summonCreatures'], 1],
    // Changed on purpose (item 135): from module 0.61.0 the Gamemaster's seat lists the creatures
    // where it takes the listing (`gmCreatures`), and casts it; with an older module, not.
    ['the Gamemaster’s', GM, ['use', 'summonCreatures'], 1],
    ['the Gamemaster’s', GM, ['use'], 0],
  ])(
    'casts Polymorph by Challenge Rating as it’s cast from %s seat, taking %j: %p Cast',
    async (_seat, seat, kinds, polymorphs) => {
      const user = userEvent.setup()
      const pane = (
        <CharacterPane
          characterId='char-thorin'
          name='Thorin'
          sheet={transformingSheet()}
          rollsToTable={kinds}
        />
      )
      render(
        seat ? <TableApiContext value={seat}>{pane}</TableApiContext> : pane,
      )
      await user.click(screen.getByRole('tab', { name: /^Spells/ }))
      expect(
        screen.queryAllByRole('button', { name: 'Cast Polymorph' }),
      ).toHaveLength(polymorphs)
      expect(
        screen.getByRole('button', { name: 'Cast Shapes of the Pack' }),
      ).toBeEnabled()
    },
  )
})

/**
 * The game, which makes each request as it answers it by its id: everything posted, in order. One
 * it hasn't answered is still on its way.
 */
const answering = (answers: Record<string, Record<string, unknown>>) => {
  const posted: Record<string, unknown>[] = []
  globalThis.fetch = jest.fn(async (url: string, init?: RequestInit) => {
    if (init?.method === 'POST') {
      posted.push(JSON.parse(String(init.body)) as Record<string, unknown>)
      return {
        ok: true,
        status: 202,
        json: async () => ({ id: `req-${posted.length}` }),
      } as Response
    }
    const id = String(url).split('/').at(-1) ?? ''
    const answer = answers[id] ?? { status: 'pending' }
    return {
      ok: true,
      status: 200,
      json: async () => ({ id, ...answer }),
    } as Response
  }) as typeof fetch
  return posted
}

/** A transformation cast, as the game made it: its card posted. */
const CAST = {
  status: 'done',
  visible: true,
  rolls: [],
  use: { type: 'transform' },
  damage: null,
}

const WOLF = 'Compendium.dnd5e.monsters.Actor.poolWolf00000000'

/** The game's listing: Polymorph's Beasts of Challenge Rating 4 or lower, the Wolf among them. */
const LISTED = {
  status: 'done',
  visible: true,
  rolls: [],
  summonCreatures: {
    creatures: [
      {
        uuid: WOLF,
        name: 'Wolf',
        img: null,
        size: 'Medium',
        type: 'Beast',
        cr: 0.25,
        ac: 13,
        speeds: ['Walk 40 ft'],
        source: 'Monsters (SRD)',
      },
    ],
    more: false,
    cr: 4,
  },
}

/**
 * Thorin with Shape of the Wolf, a feature into the Wolf alone: a transformation the app uses
 * itself, with one way, which from module 0.61.0 the sheet says is into set creatures (`set`),
 * standing for the preset path rather than dnd5e's own; or, `marked`, one used as it is, its card
 * finished in Foundry, the creature it turns into named (`form`), as the module sends dnd5e's own.
 */
const wolfShapeSheet = (marked = false) => {
  const sheet = summoningSheet()
  const [packOfWolves] = sheet.features[0].features
  const transform = transformUse('swTransform', {
    profiles: [transformProfile('wolfProfile00000', 'Wolf')],
    // Changed on purpose (item 150): from module 0.61.0, into a set creature, said so.
    set: true,
  })
  sheet.features[0].features.push({
    ...packOfWolves,
    id: 'shapeOfTheWolf0',
    name: 'Shape of the Wolf',
    uses: counted(1, 1, { item: 'shapeOfTheWolf0' }),
    activity: marked
      ? {
          id: 'swTransform',
          type: 'transform',
          targets: transform.targets,
          inFoundry: true,
          form: 'Wolf',
        }
      : transform,
  })
  return toTableSheet(sheet, GAME)
}

/**
 * Thorin with Shape of the Bear, as the module sends Midi-QOL's own transformation from 0.62.0 to
 * an app that reads `inFoundry` 3: a spell's, used as it is, its card finished in Foundry, made
 * only at someone (`someone`). It's a 5th-level spell, the one level of his slots it's cast at, so
 * that nothing else asks.
 */
const bearShapeSheet = () => {
  const sheet = summoningSheet()
  const { targets } = transformUse('sbTransform')
  sheet.spells[4].spells = [
    sheetSpell({
      id: 'shapeOfTheBear',
      name: 'Shape of the Bear',
      level: 5,
      prepared: 1,
      damage: [],
      activity: {
        id: 'sbTransform',
        type: 'transform',
        targets: { ...targets, someone: true },
        inFoundry: true,
      },
    }),
  ]
  return toTableSheet(sheet, GAME)
}

/** A tab of the sheet, shown. */
const show = (user: ReturnType<typeof userEvent.setup>, name: string) =>
  user.click(screen.getByRole('tab', { name: new RegExp(`^${name}`) }))

// The game is asked after a request twice a second, which a busy machine may be slow to get to.
jest.setTimeout(20_000)

describe('a transformation’s request and tray words, from module 0.59.0 (item 151)', () => {
  beforeEach(() => {
    globalThis.localStorage.clear()
    // These test the tray, whose words a roll's toast would say again.
    globalThis.localStorage.setItem(TOASTS_KEY, 'off')
  })

  it.each<[string, boolean, string]>([
    [
      'dnd5e',
      false,
      'Cast at the table · your Gamemaster transforms Goblin into a Wolf from the card',
    ],
    ['Midi-QOL', true, 'Cast at the table · Goblin transformed into a Wolf'],
  ])(
    'casts Polymorph under %s as the Wolf chosen at the Goblin tapped, and the tray says whom into what',
    async (_game, atOnce, said) => {
      const user = userEvent.setup()
      const posted = answering({ 'req-1': LISTED, 'req-2': CAST })
      render(
        <CharacterPane
          characterId='char-thorin'
          name='Thorin'
          sheet={transformingSheet(atOnce)}
          rollsToTable={['use', 'summonCreatures']}
          combat={mockTurnCombat()}
        />,
      )
      await show(user, 'Spells')
      await user.click(screen.getByRole('button', { name: 'Cast Polymorph' }))
      const picker = screen.getByRole('dialog', { name: 'Polymorph' })
      await user.click(
        within(picker).getByRole('button', { name: 'Choose a creature' }),
      )
      expect(posted[0]).toEqual({
        kind: 'summonCreatures',
        summonCreatures: {
          item: 'polymorph',
          activity: 'pmTransform',
          profile: 'polymorphCr00000',
          level: 4,
        },
        mode: 0,
        explicit: false,
        extras: [],
        dice: [],
      })
      await user.click(
        await within(picker).findByRole(
          'radio',
          { name: /^Wolf/ },
          { timeout: 5000 },
        ),
      )
      await user.click(
        within(picker).getByRole('button', { name: 'Choose Wolf' }),
      )
      await user.click(within(picker).getByRole('button', { name: /^Goblin/ }))

      expect(posted[1]).toEqual({
        kind: 'use',
        item: 'polymorph',
        activity: 'pmTransform',
        targets: [{ combatId: 'cmbt1', combatantId: 'c-goblin' }],
        slot: 'spell4',
        transform: { profile: 'polymorphCr00000', creature: WOLF },
        mode: 0,
        explicit: false,
        extras: [],
        dice: [],
      })
      await waitFor(
        () => expect(screen.getByRole('status')).toHaveTextContent(said),
        { timeout: 5000 },
      )
    },
  )

  // Changed on purpose (item 150): from module 0.61.0, the tray names the set creature it
  // transforms into.
  it('uses Shape of the Wolf at once, with nothing to pick, in its one way, and says the Gamemaster transforms the targets into a Wolf', async () => {
    const user = userEvent.setup()
    const posted = answering({ 'req-1': CAST })
    render(
      <CharacterPane
        characterId='char-thorin'
        name='Thorin'
        sheet={wolfShapeSheet()}
        rollsToTable={['use', 'summonCreatures']}
      />,
    )
    await show(user, 'Features')

    await user.click(
      screen.getByRole('button', { name: 'Use Shape of the Wolf' }),
    )

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(posted[0]).toEqual({
      kind: 'use',
      item: 'shapeOfTheWolf0',
      activity: 'swTransform',
      targets: [],
      slot: null,
      transform: { profile: 'wolfProfile00000' },
      mode: 0,
      explicit: false,
      extras: [],
      dice: [],
    })
    await waitFor(
      () =>
        expect(screen.getByRole('status')).toHaveTextContent(
          'Used at the table · your Gamemaster transforms the targets into a Wolf from the card',
        ),
      { timeout: 5000 },
    )
  })

  // Module 0.61.0 (item 150): one used as it is, its card finished in Foundry, names the creature
  // the sheet says it turns into.
  it('uses a marked Shape of the Wolf as it is, and says the Gamemaster transforms the targets into a Wolf from its card in Foundry', async () => {
    const user = userEvent.setup()
    const posted = answering({ 'req-1': CAST })
    render(
      <CharacterPane
        characterId='char-thorin'
        name='Thorin'
        sheet={wolfShapeSheet(true)}
        rollsToTable={['use', 'summonCreatures']}
      />,
    )
    await show(user, 'Features')

    await user.click(
      screen.getByRole('button', { name: 'Use Shape of the Wolf' }),
    )

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(posted[0]).toEqual({
      kind: 'use',
      item: 'shapeOfTheWolf0',
      activity: 'swTransform',
      targets: [],
      slot: null,
      mode: 0,
      explicit: false,
      extras: [],
      dice: [],
    })
    await waitFor(
      () =>
        expect(screen.getByRole('status')).toHaveTextContent(
          'Used at the table · your Gamemaster transforms the targets into a Wolf from its card in Foundry',
        ),
      { timeout: 5000 },
    )
  })

  // Module 0.62.0 (item 182): Midi-QOL's own transformation, a spell's used as it is and said to be
  // made only at someone, opens the picker out of a combat, with nothing else to ask, and can't be
  // cast there: no No target, its Cast held, saying why, and nothing sent.
  it('opens the picker for a marked Shape of the Bear that needs someone, out of a combat, and sends nothing', async () => {
    const user = userEvent.setup()
    const posted = answering({ 'req-1': CAST })
    render(
      <CharacterPane
        characterId='char-thorin'
        name='Thorin'
        sheet={bearShapeSheet()}
        rollsToTable={['use', 'summonCreatures']}
      />,
    )
    await show(user, 'Spells')

    await user.click(
      screen.getByRole('button', { name: 'Cast Shape of the Bear' }),
    )

    const dialog = screen.getByRole('dialog', { name: 'Shape of the Bear' })
    expect(
      within(dialog).queryByRole('button', { name: 'No target' }),
    ).toBeNull()
    expect(within(dialog).getByRole('button', { name: 'Cast' })).toBeDisabled()
    expect(
      within(dialog).getByText('No encounter, so there’s no one to target.'),
    ).toBeInTheDocument()
    expect(posted).toEqual([])
  })
})
