import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CharacterPane } from '../components/character-pane/character-pane'
import { TOASTS_KEY } from '@/features/rolling/utils/roll-toasts'
import { summoningSheet } from '@/mocks/sending-stone'
import { toTableSheet } from '@/utils/table-view'
import type { RollKind } from '@/types/roll'

/*
 * Summon activities, from module 0.54.0, as Thorin's sheet casts them at the table: Find Familiar
 * from the Spells tab, its creature and type chosen in the picker; Conjure Animals at the 5th, its
 * one beast two there; and Pack of Wolves from the Features tab, used at once with its one
 * creature. Nothing is placed from the app: the tray says who places the creature, or the
 * creatures, by the count at the level cast, in Foundry, from the card.
 */

// Without WebGL the renderer is never ready, so rolls resolve at once, without dice.
jest.mock(
  '@lambersond/3d-dice-react',
  () => jest.requireActual('@/mocks/dice-renderer').NO_DICE_RENDERER,
)

const GAME = 'https://my-game.forge-vtt.com'

/** The rolls the game takes: spells and features used. */
const KINDS: RollKind[] = ['use']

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

/** A summon activity used, as the game made it: its card posted, nothing placed. */
const CAST = {
  status: 'done',
  visible: true,
  rolls: [],
  use: { type: 'summon' },
  damage: null,
}

const pane = () => (
  <CharacterPane
    characterId='char-thorin'
    name='Thorin'
    sheet={toTableSheet(summoningSheet(), GAME)}
    rollsToTable={KINDS}
  />
)

/** A tab of the sheet, shown. */
const show = (user: ReturnType<typeof userEvent.setup>, name: string) =>
  user.click(screen.getByRole('tab', { name: new RegExp(`^${name}`) }))

// The game is asked after a request twice a second, which a busy machine may be slow to get to.
jest.setTimeout(20_000)

describe('summon activities at the table, from module 0.54.0', () => {
  beforeEach(() => {
    globalThis.localStorage.clear()
    // These test the tray, whose words a roll's toast would say again.
    globalThis.localStorage.setItem(TOASTS_KEY, 'off')
  })

  it('casts Find Familiar as the creature and type chosen, at no one, and says who places it', async () => {
    const user = userEvent.setup()
    const posted = answering({ 'req-1': CAST })
    render(pane())
    await show(user, 'Spells')

    await user.click(screen.getByRole('button', { name: 'Cast Find Familiar' }))
    const picker = screen.getByRole('dialog', { name: 'Find Familiar' })
    await user.click(within(picker).getByRole('radio', { name: 'Owl' }))
    await user.click(within(picker).getByRole('radio', { name: 'Fey' }))
    expect(fetch).not.toHaveBeenCalled()
    await user.click(within(picker).getByRole('button', { name: 'Cast' }))

    expect(posted[0]).toEqual({
      kind: 'use',
      item: 'findFamiliar',
      activity: 'ffSummon',
      targets: [],
      slot: 'spell1',
      summon: { profile: 'owlProfile000000', type: 'fey' },
      mode: 0,
      explicit: false,
      extras: [],
      dice: [],
    })
    await waitFor(
      () =>
        expect(screen.getByRole('status')).toHaveTextContent(
          'Cast at the table · your Gamemaster places the creature in Foundry',
        ),
      { timeout: 5000 },
    )
  })

  it('says the creatures are placed by the count at the level cast, Conjure Animals’ one beast of Challenge Rating 2 two at the 5th', async () => {
    const user = userEvent.setup()
    const posted = answering({ 'req-1': CAST })
    render(pane())
    await show(user, 'Spells')

    await user.click(
      screen.getByRole('button', { name: 'Cast Conjure Animals' }),
    )
    const picker = screen.getByRole('dialog', { name: 'Conjure Animals' })
    await user.click(
      within(picker).getByRole('radio', { name: '5th Level, 1 slot left' }),
    )
    await user.click(
      within(picker).getByRole('radio', {
        name: 'Challenge Rating of 2 or lower, 2 of them',
      }),
    )
    await user.click(within(picker).getByRole('button', { name: 'Cast' }))

    expect(posted[0]).toMatchObject({
      kind: 'use',
      item: 'conjureAnimals',
      activity: 'caSummon',
      slot: 'spell5',
      summon: { profile: 'caCr2' },
    })
    await waitFor(
      () =>
        expect(screen.getByRole('status')).toHaveTextContent(
          'Cast at the table · your Gamemaster places the creatures in Foundry',
        ),
      { timeout: 5000 },
    )
  })

  it('uses Pack of Wolves at once with its one creature, and says the creatures are placed', async () => {
    const user = userEvent.setup()
    const posted = answering({ 'req-1': CAST })
    render(pane())
    await show(user, 'Features')

    await user.click(screen.getByRole('button', { name: 'Use Pack of Wolves' }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(posted[0]).toEqual({
      kind: 'use',
      item: 'packOfWolves',
      activity: 'pwSummon',
      targets: [],
      slot: null,
      summon: { profile: 'wolvesProfile000' },
      mode: 0,
      explicit: false,
      extras: [],
      dice: [],
    })
    await waitFor(
      () =>
        expect(screen.getByRole('status')).toHaveTextContent(
          'Used at the table · your Gamemaster places the creatures in Foundry',
        ),
      { timeout: 5000 },
    )
  })
})

/** Thorin's sheet as the module sends it to an app that reads summons 2. */
const choosingSheet = () => {
  const sheet = summoningSheet()
  sheet.spells[2].spells[0].activity!.summon!.choosable = true
  return sheet
}

describe('a summoning’s creature chosen at the table, from module 0.58.0 (item 130)', () => {
  beforeEach(() => {
    globalThis.localStorage.clear()
    globalThis.localStorage.setItem(TOASTS_KEY, 'off')
  })

  const BOAR = 'Compendium.dnd5e.monsters.Actor.poolBoar00000000'
  /** The game's listing: the Beasts of Challenge Rating ½ or lower. */
  const LISTED = {
    status: 'done',
    visible: true,
    rolls: [],
    summonCreatures: {
      creatures: [
        {
          uuid: BOAR,
          name: 'Boar',
          img: null,
          size: 'Medium',
          type: 'Beast',
          cr: 0.25,
          ac: 11,
          speeds: ['Walk 40 ft'],
          source: 'Monsters (SRD)',
        },
      ],
      more: false,
      cr: 0.5,
    },
  }

  it('lists Conjure Animals’ creatures, casts it as the Boar chosen, and says the Gamemaster places 4 × Boar', async () => {
    const user = userEvent.setup()
    const posted = answering({ 'req-1': LISTED, 'req-2': CAST })
    render(
      <CharacterPane
        characterId='char-thorin'
        name='Thorin'
        sheet={toTableSheet(choosingSheet(), GAME)}
        rollsToTable={['use', 'summonCreatures']}
      />,
    )
    await show(user, 'Spells')
    await user.click(
      screen.getByRole('button', { name: 'Cast Conjure Animals' }),
    )
    const picker = screen.getByRole('dialog', { name: 'Conjure Animals' })
    await user.click(
      within(picker).getByRole('radio', {
        name: 'Challenge Rating of ½ or lower, 4 of them',
      }),
    )
    await user.click(
      within(picker).getByRole('button', { name: 'Choose a creature' }),
    )
    expect(posted[0]).toEqual({
      kind: 'summonCreatures',
      summonCreatures: {
        item: 'conjureAnimals',
        activity: 'caSummon',
        profile: 'caCrHalf',
        level: 3,
      },
      mode: 0,
      explicit: false,
      extras: [],
      dice: [],
    })
    await user.click(
      await within(picker).findByRole(
        'radio',
        { name: /^Boar/ },
        { timeout: 5000 },
      ),
    )
    // Laid out, as jsdom lays nothing out: a second tap in one spot isn't put to Cast.
    const rect = jest.spyOn(Element.prototype, 'getBoundingClientRect')
    rect.mockReturnValue(DOMRect.fromRect({ height: 700 }))
    await user.click(
      within(picker).getByRole('button', { name: 'Choose Boar' }),
    )
    rect.mockRestore()
    await user.click(within(picker).getByRole('button', { name: 'Cast' }))
    expect(posted).toHaveLength(1)
    await new Promise(resolve => setTimeout(resolve, 500))
    await user.click(within(picker).getByRole('button', { name: 'Cast' }))

    expect(posted[1]).toMatchObject({
      kind: 'use',
      item: 'conjureAnimals',
      activity: 'caSummon',
      slot: 'spell3',
      summon: { profile: 'caCrHalf', creature: BOAR },
    })
    await waitFor(
      () =>
        expect(screen.getByRole('status')).toHaveTextContent(
          'Cast at the table · your Gamemaster places 4 × Boar in Foundry',
        ),
      { timeout: 5000 },
    )
  })
})
