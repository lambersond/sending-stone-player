import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CharacterPane } from '../components/character-pane/character-pane'
import { TOASTS_KEY } from '@/features/rolling/utils/roll-toasts'
import { chargingSheet } from '@/mocks/sending-stone'
import { toTableSheet } from '@/utils/table-view'
import type { RollKind } from '@/types/roll'
import type { CharacterSheet } from '@/types/sending-stone'

/*
 * A counter's uses spent restored from a row's menu, from module 0.58.0 (ROADMAP item 128): what
 * the row's Use spends, and its own, each offered once, as many as one Use spends, from the count
 * the sheet shows; none where the game takes none. The menus' and the uses button's own rules are
 * their units' to pin; this is the wiring from the row to the request and the tray.
 */

// Without WebGL the renderer is never ready, so rolls resolve at once, without dice.
jest.mock(
  '@lambersond/3d-dice-react',
  () => jest.requireActual('@/mocks/dice-renderer').NO_DICE_RENDERER,
)

const GAME = 'https://my-game.forge-vtt.com'

/** What a game of module 0.58.0 takes: a use, charges spent, and charges restored. */
const KINDS: RollKind[] = ['use', 'spend', 'restore']

/** What a request that throws nothing throws. */
const PLAIN = { mode: 0, explicit: false, extras: [], dice: [] }

/** The game, which makes each request at once: everything posted, in order. */
const answering = () => {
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
    return {
      ok: true,
      status: 200,
      json: async () => ({ id, status: 'done', visible: true, rolls: [] }),
    } as Response
  }) as typeof fetch
  return posted
}

const pane = (sheet: CharacterSheet, kinds: RollKind[] = KINDS) => (
  <CharacterPane
    characterId='char-ember'
    name='Ember'
    sheet={toTableSheet(sheet, GAME)}
    rollsToTable={kinds}
  />
)

/** A Use chip, by what it uses. */
const useOf = (name: string) =>
  screen.getByRole('button', { name: `Use ${name}` })

/** What a right-click on this offers to restore, by its items' names: none where no menu opens. */
const menuOf = (element: HTMLElement) => {
  fireEvent.contextMenu(element, { button: 2, clientX: 40, clientY: 40 })
  return screen
    .queryAllByRole('menuitem')
    .map(item => item.textContent ?? '')
    .filter(name => name.startsWith('Restore'))
}

// The game is asked after a request twice a second, which a busy machine may be slow to get to.
jest.setTimeout(20_000)

beforeEach(() => {
  globalThis.localStorage.clear()
  // These test the tray, whose words a roll's toast would say again.
  globalThis.localStorage.setItem(TOASTS_KEY, 'off')
})

describe('restoring a use from a row, from module 0.58.0', () => {
  it('restores one of what a Use spends, from its menu, from the count shown, and the tray says so', async () => {
    const user = userEvent.setup()
    const posted = answering()
    render(pane(chargingSheet()))
    await user.click(screen.getByRole('tab', { name: /^Actions/ }))

    // Lucky is used up, so its Use is greyed; its menu still opens, by its Use.
    expect(menuOf(useOf('Lucky'))).toEqual(['Restore 1 · Lucky0 of 3 left'])
    await user.click(
      screen.getByRole('menuitem', { name: /^Restore 1 · Lucky/ }),
    )
    expect(posted).toEqual([
      {
        kind: 'restore',
        counter: { item: 'lucky' },
        count: 1,
        from: 0,
        ...PLAIN,
      },
    ])
    await waitFor(
      () =>
        expect(screen.getByRole('status')).toHaveTextContent(
          'LuckyRestored 1 at the table',
        ),
      { timeout: 5000 },
    )
  })

  it('offers none where the game takes no charges restored, as before module 0.58.0', async () => {
    const user = userEvent.setup()
    answering()
    render(pane(chargingSheet(), ['use', 'spend']))
    await user.click(screen.getByRole('tab', { name: /^Actions/ }))

    expect(menuOf(useOf('Sorcery Points'))).toEqual([])
  })
})
