import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CharacterPane } from '../components/character-pane/character-pane'
import { TOASTS_KEY } from '@/features/rolling/utils/roll-toasts'
import { TableApiContext } from '@/hooks/use-table-api'
import {
  sheetSpell,
  summoningSheet,
  transformProfile,
  transformUse,
} from '@/mocks/sending-stone'
import { toTableSheet } from '@/utils/table-view'
import type { TableSeat } from '@/types/character'

/*
 * Transformations with a choice, from module 0.59.0 (item 132), at each seat: under Midi-QOL, the
 * game transforms its targets as it's cast, so Polymorph by Challenge Rating needs its creature
 * chosen first, which only its player can at their own pane. At the Gamemaster's it has no Cast,
 * used in Foundry; Shapes of the Pack, into a creature set, is cast from either.
 */

// Without WebGL the renderer is never ready, so rolls resolve at once, without dice.
jest.mock(
  '@lambersond/3d-dice-react',
  () => jest.requireActual('@/mocks/dice-renderer').NO_DICE_RENDERER,
)

const GAME = 'https://my-game.forge-vtt.com'

/** Thorin's druid, with Polymorph and Shapes of the Pack at the 4th, as Midi-QOL casts them. */
const transformingSheet = () => {
  const sheet = summoningSheet()
  const spell = (id: string, name: string, activity = transformUse(id)) =>
    sheetSpell({ id, name, level: 4, prepared: 1, damage: [], activity })
  sheet.spells[3].spells = [
    spell(
      'polymorph',
      'Polymorph',
      transformUse('pmTransform', { choosable: true, atOnce: true }),
    ),
    spell(
      'shapesOfPack',
      'Shapes of the Pack',
      transformUse('spTransform', {
        profiles: [transformProfile('packWolf0000000', 'Wolf')],
        atOnce: true,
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

  it.each<[string, TableSeat | undefined, number]>([
    ['the player’s', undefined, 1],
    ['the Gamemaster’s', GM, 0],
  ])(
    'casts Polymorph by Challenge Rating as it’s cast from %s seat: %p Cast',
    async (_seat, seat, polymorphs) => {
      const user = userEvent.setup()
      const pane = (
        <CharacterPane
          characterId='char-thorin'
          name='Thorin'
          sheet={transformingSheet()}
          rollsToTable={['use', 'summonCreatures']}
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
