import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LONG_PRESS } from '../../constants'
import { briefOf } from '../../utils/brief'
import { RollToasts } from '../roll-toasts/roll-toasts'
import { RollsButton } from '../rolls-button/rolls-button'
import { RollTray } from './roll-tray'
import { answeredRoll } from '@/features/rolling/utils/dice-ask-entry'
import { gmRollsOf } from '@/features/rolling/utils/gm-rolls'
import { NO_EFFECTS } from '@/features/sheet/components/effect-controls/constants'
import { Effecting } from '@/features/sheet/components/effect-controls/effecting'
import { CreatureContext } from '@/hooks/use-creature'
import { RollsLocked } from '@/hooks/use-rolls-locked'
import { TableApiContext } from '@/hooks/use-table-api'
import { sparksAgain, twoRollsAsk } from '@/mocks/dice-asks'
import type { RollBrief, TableRolls } from '../../types'
import type { Effects } from '@/features/sheet/components/effect-controls/types'
import type { TableSeat } from '@/types/character'
import type {
  GmRollView,
  LocalAsk,
  LocalCheck,
  LocalDamage,
  LocalFormula,
  LocalUse,
  TableRollState,
} from '@/types/roll'
import type { SheetEffect, EffectOp } from '@/types/sending-stone'

const roll = (fields: Partial<LocalCheck> = {}): LocalCheck => ({
  kind: 'check',
  id: 'r1',
  label: 'Perception check',
  total: 16,
  modifier: 4,
  d20s: [12],
  natural: 12,
  extras: [],
  at: 0,
  ...fields,
})

/** The latest roll's total in the banner, in its badge. */
const latestTotal = () =>
  screen.getByRole('status').querySelector('.size-12') as HTMLElement

/** The least the latest roll's place in the banner is kept to be; '' where it isn't kept. */
const leastTall = () =>
  screen.getByRole('status').parentElement?.style.minHeight

const damage = (fields: Partial<LocalDamage> = {}): LocalDamage => ({
  kind: 'damage',
  id: 'd1',
  label: 'Flame Tongue damage',
  total: 16,
  critical: false,
  healing: false,
  parts: [
    {
      type: 'Slashing',
      total: 9,
      terms: [
        { text: '1d8', values: [5], value: 5 },
        { text: '+4', values: [], value: 4 },
      ],
    },
    {
      type: 'Fire',
      total: 7,
      terms: [{ text: '+2d6', values: [3, 4], value: 7 }],
    },
  ],
  at: 0,
  ...fields,
})

/** A hit die spent: a d10 that came up 7, and +2 for Constitution. */
const hitDie = (fields: Partial<LocalFormula> = {}): LocalFormula => ({
  kind: 'formula',
  id: 'h1',
  label: 'Hit die (d10)',
  total: 9,
  healing: true,
  terms: [
    { text: '1d10', values: [7], value: 7 },
    { text: '+2', values: [], value: 2 },
  ],
  at: 0,
  ...fields,
})

/**
 * That what was made of hit dice spent at once, and why not the rest, are one run of text after the
 * status line's icon, so that why reads on from what was made rather than in a column beside it.
 */
const expectOneRun = (made: HTMLElement) => {
  const line = made.closest('p') as HTMLElement
  expect(
    [...line.childNodes].filter(node => node.nodeName.toLowerCase() !== 'svg'),
  ).toHaveLength(1)
}

describe('components/character-sheet/roll-tray', () => {
  it('invites a roll, and says rolls stay with the player for now', () => {
    render(<RollTray rolls={[]} rolling={false} />)

    expect(screen.getByRole('status')).toHaveTextContent(
      'Tap an ability, skill or attack to roll it.',
    )
    expect(
      screen.getByText(/They aren't sent to your Gamemaster's game/),
    ).toBeInTheDocument()
  })

  it('says when the dice are rolling', () => {
    render(<RollTray rolls={[roll()]} rolling />)

    expect(screen.getByRole('status')).toHaveTextContent('Rolling…')
  })

  it('shows the latest roll: its total, the die and the modifier', () => {
    render(<RollTray rolls={[roll()]} rolling={false} />)

    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('16Perception check')
    expect(status).toHaveTextContent('d20 12 +4')
    expect(screen.queryByText(/Earlier rolls/)).toBeNull()
  })

  it.each([
    ['adv' as const, [7, 15], 15, 'Advantage', '7'],
    ['dis' as const, [7, 15], 7, 'Disadvantage', '15'],
  ])(
    'shows a roll with %s, striking out the die that did not count',
    (advantage, d20s, natural, word, dropped) => {
      render(
        <RollTray
          rolls={[roll({ advantage, d20s, natural, total: natural + 4 })]}
          rolling={false}
        />,
      )

      const status = screen.getByRole('status')
      expect(status).toHaveTextContent(word)
      expect(within(status).getByText(dropped).tagName).toBe('S')
    },
  )

  it('shows what the player added, each term with its dice', () => {
    render(
      <RollTray
        rolls={[
          roll({
            total: 18,
            extras: [
              { text: '+1d4', values: [3], value: 3 },
              { text: '−1d6', values: [2], value: -2 },
              { text: '+1', values: [], value: 1 },
            ],
          }),
        ]}
        rolling={false}
      />,
    )

    expect(screen.getByRole('status')).toHaveTextContent(
      'd20 12 +4 +1d4 (3) −1d6 (2) +1',
    )
  })

  it.each([
    [20, 'Natural 20', 'bg-gold'],
    [1, 'Natural 1', 'bg-ruby'],
  ])('marks a natural %d', (natural, words, color) => {
    render(
      <RollTray
        rolls={[roll({ d20s: [natural], natural, total: natural + 4 })]}
        rolling={false}
      />,
    )

    const status = screen.getByRole('status')
    expect(status).toHaveTextContent(words)
    expect(within(status).getByText(String(natural + 4))).toHaveClass(color)
  })

  it('shows damage: its total, and each part with its dice and kind, a critical hit’s in gold', () => {
    render(
      <RollTray
        rolls={[
          damage({
            parts: [
              {
                type: 'Slashing',
                total: 9,
                terms: [
                  { text: '2d8', values: [3, 2], value: 5 },
                  { text: '+4', values: [], value: 4 },
                ],
              },
              {
                type: 'Fire',
                total: 7,
                terms: [{ text: '+2d6', values: [3, 4], value: 7 }],
              },
            ],
            critical: true,
          }),
        ]}
        rolling={false}
      />,
    )

    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('16Flame Tongue damage')
    expect(status).toHaveTextContent(
      '2d8 (3, 2) +4 Slashing +2d6 (3, 4) Fire · Critical hit',
    )
    // In the gold of a natural 20, as the toast's badge is.
    expect(within(status).getByText('16')).toHaveClass(
      'bg-gold',
      'text-on-gold',
    )
    expect(within(status).getByText('16')).not.toHaveClass('text-damage')
  })

  it('shows damage that isn’t a critical hit’s, and a critical hit’s healing, in their own colours', () => {
    const { rerender } = render(
      <RollTray rolls={[damage({ critical: false })]} rolling={false} />,
    )
    expect(latestTotal()).toHaveClass('bg-damage/15', 'text-damage')
    expect(latestTotal()).not.toHaveClass('bg-gold')

    rerender(
      <RollTray
        rolls={[damage({ critical: true, healing: true })]}
        rolling={false}
      />,
    )
    expect(latestTotal()).toHaveClass('bg-primary/10', 'text-primary')
    expect(latestTotal()).not.toHaveClass('bg-gold')
  })

  it('shows healing in the accent', () => {
    render(
      <RollTray
        rolls={[
          damage({
            label: 'Cure Wounds healing',
            total: 8,
            healing: true,
            parts: [
              {
                type: 'Healing',
                total: 8,
                terms: [{ text: '2d8', values: [5, 3], value: 8 }],
              },
            ],
          }),
        ]}
        rolling={false}
      />,
    )

    expect(within(screen.getByRole('status')).getByText('8')).toHaveClass(
      'text-primary',
    )
  })

  it('keeps earlier rolls a tap away', async () => {
    const user = userEvent.setup()
    render(
      <RollTray
        rolls={[
          roll({
            id: 'r4',
            label: 'Athletics check',
            total: 20,
            extras: [{ text: '+1d4', values: [4], value: 4 }],
          }),
          roll({ id: 'r3', label: 'Strength saving throw', total: 9 }),
          damage({ id: 'r3b' }),
          roll({
            id: 'r2',
            label: 'Stealth check',
            total: 3,
            modifier: -1,
            natural: 4,
          }),
          roll({ id: 'r1' }),
        ]}
        rolling={false}
      />,
    )

    await user.click(screen.getByText('Earlier rolls (4)'))

    const earlier = screen.getAllByRole('listitem')
    expect(earlier.map(item => item.textContent)).toEqual([
      'Strength saving throw12 +4 = 9',
      'Flame Tongue damage9 Slashing + 7 Fire = 16',
      'Stealth check4 −1 = 3',
      'Perception check12 +4 = 16',
    ])
    expect(screen.getByRole('status')).toHaveTextContent('+1d4 (4)')
  })

  it('shows a hit die spent: its total, its die and Constitution, and the least it gives back', () => {
    const { rerender } = render(<RollTray rolls={[hitDie()]} rolling={false} />)

    expect(screen.getByRole('status')).toHaveTextContent(
      '9Hit die (d10)1d10 (7) +2',
    )

    rerender(
      <RollTray
        rolls={[
          hitDie({
            total: 1,
            terms: [
              { text: '1d10', values: [1], value: 1 },
              { text: '−3', values: [], value: -3 },
            ],
            minimum: 1,
          }),
        ]}
        rolling={false}
      />,
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      '1Hit die (d10)1d10 (1) −3 · at least 1',
    )
  })

  it('shows hit dice spent at once as one roll: their total, every die, Constitution for each, and the least each gives back', async () => {
    const user = userEvent.setup()
    const three = hitDie({
      id: 'h3',
      label: 'Hit dice (3d10)',
      total: 8,
      terms: [
        { text: '3d10', values: [1, 8, 5], value: 14 },
        { text: '−9', values: [], value: -9 },
      ],
      minimum: 1,
      times: 3,
    })
    render(<RollTray rolls={[three, { ...three, id: 'h2' }]} rolling={false} />)

    expect(screen.getByRole('status')).toHaveTextContent(
      '8Hit dice (3d10)3d10 (1, 8, 5) −9 · at least 1 each',
    )
    await user.click(screen.getByText('Earlier rolls (1)'))
    expect(screen.getByRole('listitem')).toHaveTextContent(
      'Hit dice (3d10)14 −9, at least 1 each = 8',
    )
  })

  it('shows a formula rolled, and keeps it among the earlier rolls', async () => {
    const user = userEvent.setup()
    render(
      <RollTray
        rolls={[
          hitDie({
            id: 'f1',
            label: 'Eternal Flame: Light radius',
            total: 6,
            healing: false,
            terms: [
              { text: '2d4', values: [2, 3], value: 5 },
              { text: '+1', values: [], value: 1 },
            ],
          }),
          hitDie(),
        ]}
        rolling={false}
      />,
    )

    expect(screen.getByRole('status')).toHaveTextContent(
      '6Eternal Flame: Light radius2d4 (2, 3) +1',
    )
    await user.click(screen.getByText('Earlier rolls (1)'))
    expect(screen.getByRole('listitem')).toHaveTextContent(
      'Hit die (d10)7 +2 = 9',
    )
  })

  it('says among the earlier rolls when a hit die gave back its least', async () => {
    const user = userEvent.setup()
    render(
      <RollTray
        rolls={[
          hitDie({ id: 'h2' }),
          hitDie({
            total: 1,
            terms: [
              { text: '1d6', values: [1], value: 1 },
              { text: '−2', values: [], value: -2 },
            ],
            minimum: 1,
          }),
        ]}
        rolling={false}
      />,
    )

    await user.click(screen.getByText('Earlier rolls (1)'))
    expect(screen.getByRole('listitem')).toHaveTextContent(
      'Hit die (d10)1 −2, at least 1 = 1',
    )
  })

  describe('at the table', () => {
    const table = (
      states: [string, TableRollState][] = [],
      fields: Partial<TableRolls> = {},
    ): TableRolls => ({
      states: new Map(states),
      available: true,
      sending: true,
      ...fields,
    })

    it.each<[string, TableRollState, string]>([
      [
        'on its way',
        { status: 'sending' },
        'Sending to your Gamemaster’s game…',
      ],
      [
        'being made',
        { status: 'rolling' },
        'Rolling in your Gamemaster’s game…',
      ],
      [
        "made, with the game's total",
        { status: 'done', visible: true, total: 23 },
        'At the table: 23',
      ],
      [
        'made blind',
        { status: 'done', visible: false },
        'Rolled at the table, hidden by your Gamemaster',
      ],
      [
        'refused',
        { status: 'refused', reason: 'not-dying' },
        'Not made at the table: you aren’t dying',
      ],
      [
        'failed in the game',
        { status: 'failed', reason: 'already-rolled' },
        'Not made at the table: you have rolled initiative already',
      ],
      [
        'not fetched',
        { status: 'expired' },
        'Not made at the table: your Gamemaster’s game didn’t pick it up',
      ],
      [
        'never answered',
        { status: 'lost' },
        'Not made at the table: no answer from your Gamemaster’s game',
      ],
      [
        'taken with nothing to follow it by',
        { status: 'done', unfollowed: true },
        'Sent to your Gamemaster’s game',
      ],
      [
        'failed for a reason it does not know',
        { status: 'failed', reason: 'gremlins' },
        'Not made at the table',
      ],
      [
        'made, answering what the game asked, saved',
        { status: 'done', visible: true, total: 16, outcome: 'success' },
        'At the table: 16 · Saved',
      ],
      [
        'made, answering what the game asked, failed',
        { status: 'done', visible: true, total: 7, outcome: 'failure' },
        'At the table: 7 · Failed',
      ],
      [
        'answering what the game no longer asks',
        { status: 'failed', reason: 'prompt' },
        'Not made at the table: your Gamemaster’s game isn’t asking for it any more',
      ],
      [
        'refused a spell slot',
        { status: 'refused', reason: 'slot' },
        'Not made at the table: that spell slot can’t cast it',
      ],
      [
        'an attack of a spell an item casts, refused at a level the item no longer offers',
        { status: 'refused', reason: 'slot', itemCast: true },
        'Not made at the table: the item can’t cast it at that level now',
      ],
      [
        'an attack of a spell an item casts, failed in the game at that level',
        { status: 'failed', reason: 'slot', itemCast: true },
        'Not made at the table: the item can’t cast it at that level now',
      ],
      [
        'an attack of a spell an item casts, failed for another reason',
        { status: 'failed', reason: 'consume', itemCast: true },
        'Not made at the table: there’s nothing left to use it with',
      ],
    ])('says where the latest roll is when %s', (_, state, text) => {
      render(
        <RollTray
          rolls={[roll()]}
          rolling={false}
          table={table([['r1', state]])}
        />,
      )

      expect(screen.getByRole('status')).toHaveTextContent(
        new RegExp(`${text}$`),
      )
    })

    describe('attacks', () => {
      const attack = roll({ label: 'Longsword attack', total: 19 })
      const preview = {
        critical: false,
        plannable: true,
        rolls: [
          {
            formula: '1d8 + 4',
            type: 'slashing',
            dice: [{ faces: 8, number: 1 }],
          },
        ],
      }
      const made = (fields: Partial<TableRollState> = {}): TableRollState => ({
        status: 'done',
        visible: true,
        total: 19,
        requestId: 'req-1',
        attack: { critical: false, fumble: false, outcome: 'hit' },
        damage: preview,
        ...fields,
      })

      it.each<[string, TableRollState['attack'], string]>([
        ['a hit', { critical: false, fumble: false, outcome: 'hit' }, 'Hit'],
        ['a miss', { critical: false, fumble: true, outcome: 'miss' }, 'Miss'],
        [
          'a critical hit',
          { critical: true, fumble: false, outcome: 'hit' },
          'Critical hit',
        ],
        [
          'a critical hit, the target hidden',
          { critical: true, fumble: false, outcome: null },
          'Critical hit',
        ],
      ])('says the game made %s', (_, outcome, text) => {
        render(
          <RollTray
            rolls={[attack]}
            rolling={false}
            table={table([['r1', made({ attack: outcome })]])}
          />,
        )

        expect(screen.getByRole('status')).toHaveTextContent(
          `At the table: 19 · ${text}`,
        )
      })

      it('says how many of those in its area an area attack hit, and which', () => {
        render(
          <RollTray
            rolls={[roll({ label: 'Breath Weapon attack', total: 17 })]}
            rolling={false}
            table={table([
              [
                'r1',
                made({
                  total: 17,
                  attack: {
                    critical: false,
                    fumble: false,
                    outcome: null,
                    targets: [
                      { combatId: 'c1', combatantId: 'g1', outcome: 'hit' },
                      { combatId: 'c1', combatantId: 'g2', outcome: 'miss' },
                      { combatId: 'c1', combatantId: 'g3', outcome: 'hit' },
                    ],
                  },
                  targetNames: { g1: 'Goblin', g2: 'Hobgoblin' },
                }),
              ],
            ])}
          />,
        )

        const status = screen.getByRole('status')
        expect(status).toHaveTextContent('At the table: 17 · Hit 2 of 3')
        const targets = within(status).getByRole('list', { name: 'Targets' })
        expect(
          within(targets)
            .getAllByRole('listitem')
            .map(item => item.textContent),
        ).toEqual(['Goblin: Hit', 'Hobgoblin: Miss', 'A target: Hit'])
        // A name too long for a line is broken to fit, which only this class does here (item 168):
        // in the line, where a move of an item writes one, and among the targets.
        expect(
          within(status)
            .getByText(/At the table/)
            .closest('p'),
        ).toHaveClass('wrap-anywhere')
        expect(targets).toHaveClass('wrap-anywhere')
      })

      it('says nothing of whom an area attack hit where the Gamemaster shows no hits', () => {
        render(
          <RollTray
            rolls={[roll({ label: 'Breath Weapon attack', total: 17 })]}
            rolling={false}
            table={table([
              [
                'r1',
                made({
                  total: 17,
                  attack: {
                    critical: true,
                    fumble: false,
                    outcome: null,
                    targets: [
                      { combatId: 'c1', combatantId: 'g1', outcome: null },
                      { combatId: 'c1', combatantId: 'g2', outcome: null },
                    ],
                  },
                }),
              ],
            ])}
          />,
        )

        expect(screen.getByRole('status')).toHaveTextContent(
          /At the table: 17 · Critical hit$/,
        )
        expect(screen.queryByRole('list', { name: 'Targets' })).toBeNull()
      })

      it('says no more than the total when the Gamemaster shows no hits', () => {
        render(
          <RollTray
            rolls={[attack]}
            rolling={false}
            table={table([
              [
                'r1',
                made({
                  attack: { critical: false, fumble: false, outcome: null },
                }),
              ],
            ])}
          />,
        )

        expect(screen.getByRole('status')).toHaveTextContent(
          /At the table: 19$/,
        )
      })

      it("offers the attack's damage to roll, as the game said it will be", async () => {
        const user = userEvent.setup()
        const rollDamage = jest.fn()
        render(
          <RollTray
            rolls={[attack]}
            rolling={false}
            table={table([['r1', made()]], { rollDamage })}
          />,
        )

        await user.click(screen.getByRole('button', { name: 'Roll damage' }))
        expect(rollDamage).toHaveBeenCalledWith('Longsword', {
          use: 'req-1',
          damage: preview,
        })
      })

      it('offers to roll it at its highest, or changed, where the game takes it so', async () => {
        const user = userEvent.setup()
        const rollDamage = jest.fn()
        const { rerender } = render(
          <RollTray
            rolls={[attack]}
            rolling={false}
            table={table([['r1', made()]], { rollDamage })}
          />,
        )
        fireEvent.contextMenu(
          screen.getByRole('button', { name: 'Roll damage' }),
        )
        expect(screen.queryByRole('menu')).toBeNull()

        rerender(
          <RollTray
            rolls={[attack]}
            rolling={false}
            table={table([['r1', made()]], { rollDamage, modifies: true })}
          />,
        )
        fireEvent.contextMenu(
          screen.getByRole('button', { name: 'Roll damage' }),
        )
        const menu = screen.getByRole('menu', {
          name: 'Longsword damage 1d8 + 4',
        })
        await user.click(
          within(menu).getByRole('menuitem', { name: 'Roll maximum damage' }),
        )
        expect(rollDamage).toHaveBeenLastCalledWith(
          'Longsword',
          { use: 'req-1', damage: preview },
          undefined,
          { maximize: true },
        )

        // A die more, as the game will throw it.
        fireEvent.contextMenu(
          screen.getByRole('button', { name: 'Roll damage' }),
        )
        await user.click(
          screen.getByRole('menuitem', { name: 'Modify damage…' }),
        )
        const dialog = screen.getByRole('dialog', { name: 'Modify damage' })
        await user.click(
          within(dialog).getByRole('button', { name: 'One die more' }),
        )
        expect(within(dialog).getByRole('status')).toHaveTextContent(
          '2d8 + 4 slashing',
        )
        // The game decides a critical hit.
        expect(
          within(dialog).queryByRole('switch', { name: /^Critical/ }),
        ).toBe(null)
        await user.click(within(dialog).getByRole('button', { name: 'Roll' }))
        expect(rollDamage).toHaveBeenLastCalledWith(
          'Longsword',
          { use: 'req-1', damage: preview },
          undefined,
          { extra: 1 },
        )
      })

      it("changes a critical hit's own first die, never its critical damage's, and offers no die to change where it has none of its own", async () => {
        const user = userEvent.setup()
        const rollDamage = jest.fn()
        // A greataxe's critical hit: 3d12 + 3, and the weapon's 1d6.
        const greataxe = {
          ...preview,
          critical: true,
          rolls: [
            {
              formula: '3d12 + 3 + 1d6',
              type: 'Slashing',
              dice: [
                { faces: 12, number: 3 },
                { faces: 6, number: 1, added: true as const },
              ],
              perDie: 2,
            },
          ],
        }
        const { unmount } = render(
          <RollTray
            rolls={[attack]}
            rolling={false}
            table={table([['r1', made({ damage: greataxe })]], {
              rollDamage,
              modifies: true,
            })}
          />,
        )
        fireEvent.contextMenu(
          screen.getByRole('button', { name: 'Roll critical damage' }),
        )
        await user.click(
          screen.getByRole('menuitem', { name: 'Modify damage…' }),
        )
        const dialog = screen.getByRole('dialog', { name: 'Modify damage' })
        await user.click(
          within(dialog).getByRole('button', { name: 'One die more' }),
        )
        await user.click(within(dialog).getByRole('radio', { name: 'd10' }))
        expect(within(dialog).getByRole('status')).toHaveTextContent(
          '5d10 + 3 + 1d6 Slashing',
        )
        unmount()

        // "3 + 1d6": a number, and the weapon's critical damage.
        render(
          <RollTray
            rolls={[attack]}
            rolling={false}
            table={table(
              [
                [
                  'r1',
                  made({
                    damage: {
                      ...greataxe,
                      rolls: [
                        {
                          ...greataxe.rolls[0],
                          formula: '3 + 1d6',
                          dice: [{ faces: 6, number: 1, added: true }],
                        },
                      ],
                    },
                  }),
                ],
              ],
              { rollDamage, modifies: true },
            )}
          />,
        )
        fireEvent.contextMenu(
          screen.getByRole('button', { name: 'Roll critical damage' }),
        )
        expect(
          within(screen.getByRole('menu'))
            .getAllByRole('menuitem')
            .map(item => item.textContent),
        ).toEqual(['Roll maximum damage'])
      })

      describe('that takes a die away', () => {
        /** A greataxe under Reduce, as the game marks it: 1d12 + 3, less 1d4. */
        const reduced = {
          ...preview,
          rolls: [
            {
              formula: '1d12 + 3 - 1d4',
              type: 'Slashing',
              dice: [
                { faces: 12, number: 1 },
                { faces: 4, number: 1, subtracted: true as const },
              ],
            },
          ],
        }
        /** A Reduced Unarmed Strike: 1 + 3, less 1d4, which adds no die of its own. */
        const unarmed = {
          ...preview,
          rolls: [
            {
              formula: '1 + 3 - 1d4',
              type: 'Bludgeoning',
              dice: [{ faces: 4, number: 1, subtracted: true as const }],
            },
          ],
        }
        const rendered = (damage: typeof preview, rollDamage = jest.fn()) =>
          render(
            <RollTray
              rolls={[attack]}
              rolling={false}
              table={table([['r1', made({ damage })]], {
                rollDamage,
                modifies: true,
              })}
            />,
          )

        it('offers no menu where there is nothing to change, a long-press doing nothing and a tap rolling it', () => {
          const rollDamage = jest.fn()
          rendered(unarmed, rollDamage)
          const button = screen.getByRole('button', { name: 'Roll damage' })

          fireEvent.contextMenu(button)
          expect(screen.queryByRole('menu')).toBeNull()
          jest.useFakeTimers()
          try {
            fireEvent.pointerDown(button, {
              pointerType: 'touch',
              clientX: 20,
              clientY: 10,
            })
            act(() => jest.advanceTimersByTime(LONG_PRESS))
            expect(screen.queryByRole('menu')).toBeNull()
            fireEvent.pointerUp(button, { pointerType: 'touch' })
            fireEvent.click(button)
            expect(rollDamage).not.toHaveBeenCalled()
          } finally {
            jest.useRealTimers()
          }

          fireEvent.click(button)
          expect(rollDamage).toHaveBeenCalledWith('Longsword', {
            use: 'req-1',
            damage: unarmed,
          })
        })

        it('changes the die it adds, never at its highest, the die it takes away as it is', async () => {
          const user = userEvent.setup()
          const rollDamage = jest.fn()
          rendered(reduced, rollDamage)

          fireEvent.contextMenu(
            screen.getByRole('button', { name: 'Roll damage' }),
          )
          const menu = screen.getByRole('menu', {
            name: 'Longsword damage 1d12 + 3 - 1d4',
          })
          expect(
            within(menu)
              .getAllByRole('menuitem')
              .map(item => item.textContent),
          ).toEqual(['Modify damage…'])
          await user.click(
            within(menu).getByRole('menuitem', { name: 'Modify damage…' }),
          )
          const dialog = screen.getByRole('dialog', { name: 'Modify damage' })
          expect(
            within(dialog).queryByRole('switch', { name: /^Maximum/ }),
          ).toBeNull()
          await user.click(
            within(dialog).getByRole('button', { name: 'One die more' }),
          )
          expect(within(dialog).getByRole('status')).toHaveTextContent(
            '2d12 + 3 − 1d4 Slashing',
          )
          await user.click(within(dialog).getByRole('button', { name: 'Roll' }))
          expect(rollDamage).toHaveBeenLastCalledWith(
            'Longsword',
            { use: 'req-1', damage: reduced },
            undefined,
            { extra: 1 },
          )
        })

        it.each<[string, typeof preview, RegExp]>([
          [
            'the first it adds, never one it takes away',
            reduced,
            /^The first die it adds, never one it takes away, such as a versatile/,
          ],
          [
            'its first die, where it takes none away',
            {
              ...preview,
              rolls: [
                {
                  formula: '1d8 + 3',
                  type: 'Slashing',
                  dice: [{ faces: 8, number: 1 }],
                },
              ],
            },
            /^Its first die, such as a versatile weapon's in two hands/,
          ],
        ])('says which die is changed: %s', async (_, damage, hint) => {
          const user = userEvent.setup()
          rendered(damage)

          fireEvent.contextMenu(
            screen.getByRole('button', { name: 'Roll damage' }),
          )
          await user.click(
            screen.getByRole('menuitem', { name: 'Modify damage…' }),
          )
          const dialog = screen.getByRole('dialog', { name: 'Modify damage' })
          expect(within(dialog).getByText(hint)).toBeInTheDocument()
        })

        it.each<[string, string, string[] | undefined]>([
          ['takes a die away: no menu', '1d3 + 3 - 1d4', undefined],
          [
            'takes one away as Foundry may wrap a leading die: no menu',
            '(1d4 * -1) + 2d6',
            undefined,
          ],
          [
            'takes none away: at its highest',
            '1d3 + 3',
            ['Roll maximum damage'],
          ],
          ['explodes a die: no menu', '1d6x + 1d3', undefined],
        ])(
          'offers damage the game rolls itself, whose formula %s',
          (_, formula, items) => {
            rendered({
              ...preview,
              plannable: false,
              rolls: [{ formula, type: 'Bludgeoning', dice: [] }],
            })
            fireEvent.contextMenu(
              screen.getByRole('button', { name: 'Roll damage' }),
            )
            const menu = screen.queryByRole('menu')
            if (items) {
              expect(
                within(menu as HTMLElement)
                  .getAllByRole('menuitem')
                  .map(item => item.textContent),
              ).toEqual(items)
            } else {
              expect(menu).toBeNull()
            }
          },
        )

        it('offers no maximum where its formula explodes a die, though the app reads it as its dice alone', () => {
          // More than the app reads as a number: its die alone, no explosion to be seen.
          rendered({
            ...preview,
            rolls: [
              {
                formula: '1d6x + 120',
                type: 'Thunder',
                dice: [{ faces: 6, number: 1 }],
              },
            ],
          })
          fireEvent.contextMenu(
            screen.getByRole('button', { name: 'Roll damage' }),
          )
          expect(
            within(screen.getByRole('menu'))
              .getAllByRole('menuitem')
              .map(item => item.textContent),
          ).toEqual(['Modify damage…'])
        })

        it('changes none of the dice where a module before 0.21.0 would change the one it takes away', () => {
          // "-1d4 + 2d6", unmarked: such a module would add to the d4.
          rendered({
            ...preview,
            rolls: [
              {
                formula: '- 1d4 + 2d6',
                type: 'Necrotic',
                dice: [
                  { faces: 4, number: 1 },
                  { faces: 6, number: 2 },
                ],
              },
            ],
          })
          fireEvent.contextMenu(
            screen.getByRole('button', { name: 'Roll damage' }),
          )
          expect(screen.queryByRole('menu')).toBeNull()
        })
      })

      it("offers a critical hit's damage as such", () => {
        render(
          <RollTray
            rolls={[attack]}
            rolling={false}
            table={table(
              [['r1', made({ damage: { ...preview, critical: true } })]],
              { rollDamage: jest.fn() },
            )}
          />,
        )

        expect(
          screen.getByRole('button', { name: 'Roll critical damage' }),
        ).toBeInTheDocument()
      })

      it.each<[string, TableRollState]>([
        ['once its damage is on its way', made({ damaged: true })],
        ['when no damage follows', made({ damage: null })],
        ['until the game has made it', { status: 'rolling' }],
        [
          'when the game did not make it',
          { status: 'failed', reason: 'target' },
        ],
      ])('offers no damage %s', (_, state) => {
        render(
          <RollTray
            rolls={[attack]}
            rolling={false}
            table={table([['r1', state]], { rollDamage: jest.fn() })}
          />,
        )

        expect(screen.queryByRole('button', { name: /damage/ })).toBeNull()
      })

      it("says where an attack's damage is at the table, and its total there", () => {
        const { rerender } = render(
          <RollTray
            rolls={[damage()]}
            rolling={false}
            table={table([['d1', { status: 'rolling' }]])}
          />,
        )
        expect(screen.getByRole('status')).toHaveTextContent(
          /Rolling in your Gamemaster’s game…$/,
        )

        rerender(
          <RollTray
            rolls={[damage()]}
            rolling={false}
            table={table([
              ['d1', { status: 'done', visible: true, total: 16 }],
            ])}
          />,
        )
        expect(screen.getByRole('status')).toHaveTextContent(
          /At the table: 16$/,
        )

        rerender(
          <RollTray
            rolls={[damage()]}
            rolling={false}
            table={table([['d1', { status: 'refused', reason: 'damaged' }]])}
          />,
        )
        expect(screen.getByRole('status')).toHaveTextContent(
          /Not made at the table: its damage is rolled already$/,
        )
      })

      it('shows the total of damage the game rolls itself, once it has', async () => {
        const user = userEvent.setup()
        const theirs = damage({
          label: 'Club damage',
          total: 0,
          parts: [{ type: 'bludgeoning', total: 0, terms: [] }],
        })
        const { rerender } = render(
          <RollTray
            rolls={[theirs]}
            rolling={false}
            table={table([['d1', { status: 'rolling' }]])}
          />,
        )
        expect(screen.getByRole('status')).toHaveTextContent(
          '…Club damageIts dice are rolled in your Gamemaster’s game',
        )

        const made = table([
          ['d1', { status: 'done', visible: true, total: 3 }],
        ])
        rerender(<RollTray rolls={[theirs]} rolling={false} table={made} />)
        expect(screen.getByRole('status')).toHaveTextContent(
          /^3Club damage.*At the table: 3$/,
        )

        rerender(
          <RollTray
            rolls={[roll({ id: 'r2' }), theirs]}
            rolling={false}
            table={made}
          />,
        )
        await user.click(screen.getByText('Earlier rolls (1)'))
        expect(screen.getByRole('listitem')).toHaveTextContent(
          'Club damagerolled at the table· table 3',
        )
      })

      it("shows the game's total of a critical hit's whose dice its rules change as only it adds them up, once it says", () => {
        const critical = damage({
          label: 'Flame damage',
          total: 10,
          critical: true,
          gameTotal: true,
          described: true,
          parts: [
            {
              type: 'fire',
              total: 10,
              terms: [{ text: '4d6', values: [1, 2, 3, 4], value: 10 }],
            },
          ],
        })
        const { rerender } = render(
          <RollTray
            rolls={[critical]}
            rolling={false}
            table={table([['d1', { status: 'rolling' }]])}
          />,
        )
        expect(screen.getByRole('status')).toHaveTextContent(
          /^10Flame damage4d6 \(1, 2, 3, 4\) fire · Critical hit/,
        )

        rerender(
          <RollTray
            rolls={[critical]}
            rolling={false}
            table={table([
              ['d1', { status: 'done', visible: true, total: 24 }],
            ])}
          />,
        )
        expect(screen.getByRole('status')).toHaveTextContent(
          /^24Flame damage4d6 \(1, 2, 3, 4\) fire · Critical hit.*At the table: 24$/,
        )

        // One the game didn't take is the player's own.
        rerender(
          <RollTray
            rolls={[critical]}
            rolling={false}
            table={table([['d1', { status: 'refused', reason: 'dice' }]])}
          />,
        )
        expect(screen.getByRole('status')).toHaveTextContent(/^10Flame damage/)
      })

      it('strikes through the dice rerolled or dropped of a roll of the player’s own; at the table, shows only the first throw, which the game was sent, and the game’s total, once it says', async () => {
        const user = userEvent.setup()
        const rerolled = damage({
          label: 'Greatsword damage',
          total: 16,
          gameTotal: true,
          parts: [
            {
              type: 'slashing',
              total: 16,
              terms: [
                {
                  text: '2d6r<=2',
                  values: [1, 5],
                  value: 9,
                  thrown: [
                    { value: 1, active: false, rerolled: true },
                    { value: 5, active: true },
                    { value: 4, active: true },
                  ],
                },
                { text: '+7', values: [], value: 7 },
              ],
            },
          ],
        })
        // The player's own: every die thrown here, the 1 rerolled struck through.
        const { rerender } = render(
          <RollTray rolls={[rerolled]} rolling={false} />,
        )
        const status = screen.getByRole('status')
        expect(status).toHaveTextContent(
          /^16Greatsword damage2d6r<=2 \(1, 5, 4\) \+7 slashing$/,
        )
        expect(within(status).getByText('1').tagName).toBe('S')

        // At the table, the game throws the 1 again with its own dice: the first throw, and no
        // total until the game says.
        rerender(
          <RollTray
            rolls={[rerolled]}
            rolling={false}
            table={table([['d1', { status: 'rolling' }]])}
          />,
        )
        expect(status).toHaveTextContent(
          /^…Greatsword damage2d6r<=2 \(1, 5\) \+7 slashing · Rerolls thrown in your/,
        )
        expect(within(status).queryByText('4')).not.toBeInTheDocument()
        expect(status.querySelector('s')).toBeNull()

        rerender(
          <RollTray
            rolls={[rerolled]}
            rolling={false}
            table={table([
              ['d1', { status: 'done', visible: true, total: 18 }],
            ])}
          />,
        )
        expect(status).toHaveTextContent(
          /^18Greatsword damage2d6r<=2 \(1, 5\) \+7 slashing · Rerolls thrown/,
        )

        // Among the earlier rolls, it says the game threw again, with the game's total, not this
        // phone's.
        rerender(
          <RollTray
            rolls={[roll({ id: 'r2' }), rerolled]}
            rolling={false}
            table={table([
              ['d1', { status: 'done', visible: true, total: 18 }],
            ])}
          />,
        )
        await user.click(screen.getByText('Earlier rolls (1)'))
        expect(screen.getByRole('listitem')).toHaveTextContent(
          'Greatsword damagethrown again at the table· table 18',
        )

        // One the game didn't take is the player's own, every die thrown here.
        rerender(
          <RollTray
            rolls={[rerolled]}
            rolling={false}
            table={table([['d1', { status: 'refused', reason: 'dice' }]])}
          />,
        )
        expect(screen.getByRole('status')).toHaveTextContent(
          /^16Greatsword damage2d6r<=2 \(1, 5, 4\) \+7 slashing/,
        )

        // A formula's, the same.
        const exploded: LocalFormula = {
          kind: 'formula',
          id: 'f1',
          label: 'Wild Magic roll',
          total: 6,
          healing: false,
          gameTotal: true,
          terms: [
            {
              text: '1d4x',
              values: [4],
              value: 6,
              thrown: [
                { value: 4, active: true, exploded: true },
                { value: 2, active: true },
              ],
            },
          ],
          at: 0,
        }
        rerender(<RollTray rolls={[exploded]} rolling={false} />)
        expect(screen.getByRole('status')).toHaveTextContent(
          /^6Wild Magic roll1d4x \(4, 2\)$/,
        )
        rerender(
          <RollTray
            rolls={[exploded]}
            rolling={false}
            table={table([['f1', { status: 'rolling' }]])}
          />,
        )
        expect(screen.getByRole('status')).toHaveTextContent(
          /^…Wild Magic roll1d4x \(4\) · Rerolls thrown in your Gamemaster’s game/,
        )
        rerender(
          <RollTray
            rolls={[exploded]}
            rolling={false}
            table={table([['f1', { status: 'done', visible: true, total: 9 }]])}
          />,
        )
        expect(screen.getByRole('status')).toHaveTextContent(
          /^9Wild Magic roll1d4x \(4\)/,
        )
      })

      it('keeps every die of a roll whose dice Foundry only keeps or drops, which the game works out from the same throw', () => {
        const kept = damage({
          label: 'Lucky damage',
          total: 9,
          gameTotal: true,
          parts: [
            {
              type: 'fire',
              total: 9,
              terms: [
                {
                  text: '4d6kh3',
                  values: [1, 2, 3, 4],
                  value: 9,
                  thrown: [
                    { value: 1, active: false },
                    { value: 2, active: true },
                    { value: 3, active: true },
                    { value: 4, active: true },
                  ],
                },
              ],
            },
          ],
        })
        render(
          <RollTray
            rolls={[kept]}
            rolling={false}
            table={table([['d1', { status: 'rolling' }]])}
          />,
        )
        const status = screen.getByRole('status')
        expect(status).toHaveTextContent(
          /^9Lucky damage4d6kh3 \(1, 2, 3, 4\) fire/,
        )
        expect(status).not.toHaveTextContent('Rerolls thrown')
        expect(within(status).getByText('1').tagName).toBe('S')
      })

      it('names attacks among the rolls made at the table, when the game takes them', () => {
        render(
          <RollTray
            rolls={[]}
            rolling={false}
            table={table([], { takes: kind => kind === 'attack' })}
          />,
        )

        expect(
          screen.getByText(
            'Checks, saves and attacks you roll here are made in your Gamemaster’s game too, with the same dice.',
          ),
        ).toBeInTheDocument()
      })

      it('offers the kinds of damage the game lets the attacker choose, a button each', async () => {
        const user = userEvent.setup()
        const rollDamage = jest.fn()
        const orb = {
          ...preview,
          rolls: [
            {
              formula: '3d8',
              type: 'acid',
              types: [
                { key: 'acid', label: 'Acid' },
                { key: 'fire', label: 'Fire' },
              ],
              dice: [{ faces: 8, number: 3 }],
            },
          ],
        }
        render(
          <RollTray
            rolls={[roll({ label: 'Chromatic Orb attack', total: 17 })]}
            rolling={false}
            table={table([['r1', made({ damage: orb })]], { rollDamage })}
          />,
        )

        expect(screen.getByRole('status')).toHaveTextContent(
          'Choose its kind of damage:AcidFire',
        )
        expect(screen.queryByRole('button', { name: 'Roll damage' })).toBeNull()
        await user.click(
          screen.getByRole('button', { name: 'Roll Fire damage' }),
        )
        expect(rollDamage).toHaveBeenCalledWith(
          'Chromatic Orb',
          { use: 'req-1', damage: orb },
          'fire',
        )
      })
    })

    describe('spells and features', () => {
      const fireball: LocalUse = {
        kind: 'use',
        id: 'u1',
        label: 'Fireball',
        spell: true,
        at: 0,
      }
      const secondWind: LocalUse = {
        ...fireball,
        label: 'Second Wind',
        spell: false,
      }
      // Cast from a wand, at a level it offers, and Hex's damage after it's cast from a flame.
      const wandMissile: LocalUse = {
        ...fireball,
        label: 'Magic Missile',
        itemCast: true,
      }
      const hexDamage: LocalUse = {
        ...fireball,
        label: 'Bonus Hex Damage',
        spell: false,
        itemCast: true,
      }
      const fire = {
        critical: false,
        plannable: true,
        rolls: [
          { formula: '8d6', type: 'fire', dice: [{ faces: 6, number: 8 }] },
        ],
      }
      const heal = {
        critical: false,
        plannable: true,
        healing: true,
        rolls: [
          {
            formula: '1d10 + 5',
            type: 'healing',
            dice: [{ faces: 10, number: 1 }],
          },
        ],
      }
      const used = (fields: Partial<TableRollState> = {}): TableRollState => ({
        status: 'done',
        visible: true,
        requestId: 'req-1',
        use: { type: 'save' },
        damage: fire,
        ...fields,
      })

      // ROADMAP item 192: the banner is at the foot of the sheet, which comes down as it's shorter.
      it('has the latest’s place as tall as it was while dice roll, or a use is on its way or yet to roll its damage', () => {
        const tall = jest
          .spyOn(HTMLElement.prototype, 'offsetHeight', 'get')
          .mockReturnValue(76)
        const banner = (state: TableRollState, rolling = false) => (
          <RollTray
            rolls={[fireball]}
            rolling={rolling}
            table={table([[fireball.id, state]])}
          />
        )
        const offered = used({ offer: true })
        const { rerender } = render(banner(offered))
        const seen = [leastTall()]
        for (const each of [
          banner(offered, true),
          banner({ status: 'sending' }),
          banner({ status: 'rolling' }),
          banner(used()),
          banner(offered),
          banner(used({ damaged: true })),
        ]) {
          rerender(each)
          seen.push(leastTall())
        }
        expect(seen).toEqual(['', '76px', '76px', '76px', '76px', '', ''])
        tall.mockRestore()
      })

      it.each<[string, LocalUse, TableRollState, string]>([
        [
          'on its way',
          fireball,
          { status: 'sending' },
          'Sending to your Gamemaster’s game…',
        ],
        [
          'being cast',
          fireball,
          { status: 'rolling' },
          'Casting it in your Gamemaster’s game…',
        ],
        [
          'being used',
          secondWind,
          { status: 'rolling' },
          'Using it in your Gamemaster’s game…',
        ],
        [
          'cast, its damage to follow',
          fireball,
          used(),
          'Cast at the table, its damage to follow',
        ],
        [
          'used, its healing to follow',
          secondWind,
          used({ use: { type: 'heal' }, damage: heal }),
          'Used at the table, its healing to follow',
        ],
        [
          'cast, with nothing to follow',
          fireball,
          used({ use: { type: 'utility' }, damage: null }),
          'Cast at the table',
        ],
        [
          'cast, its damage sent',
          fireball,
          used({ damaged: true }),
          'Cast at the table',
        ],
        [
          'taken with nothing to follow it by',
          fireball,
          { status: 'done', unfollowed: true },
          'Sent to your Gamemaster’s game',
        ],
        [
          'refused',
          fireball,
          { status: 'refused', reason: 'slot' },
          'Not cast at the table: that spell slot can’t cast it',
        ],
        [
          'failed in the game',
          secondWind,
          { status: 'failed', reason: 'consume' },
          'Not used at the table: there’s nothing left to use it with',
        ],
        [
          'cast from an item, refused at a level it no longer offers',
          wandMissile,
          { status: 'refused', reason: 'slot', itemCast: true },
          'Not cast at the table: the item can’t cast it at that level now',
        ],
        [
          'cast from an item, failed in the game at a level it no longer offers',
          wandMissile,
          { status: 'failed', reason: 'slot', itemCast: true },
          'Not cast at the table: the item can’t cast it at that level now',
        ],
        [
          'used after it’s cast from an item, at a level the item no longer offers',
          hexDamage,
          { status: 'failed', reason: 'slot', itemCast: true },
          'Not used at the table: the item can’t cast it at that level now',
        ],
        [
          'cast from an item, with no charges left',
          wandMissile,
          { status: 'failed', reason: 'consume', itemCast: true },
          'Not cast at the table: there’s nothing left to use it with',
        ],
        [
          'failed for a reason it does not know',
          secondWind,
          { status: 'failed', reason: 'gremlins' },
          'Not used at the table',
        ],
      ])('says where a use is when %s', (_, use, state, text) => {
        render(
          <RollTray
            rolls={[use]}
            rolling={false}
            table={table([['u1', state]], { rollDamage: jest.fn() })}
          />,
        )

        expect(screen.getByRole('status')).toHaveTextContent(
          new RegExp(`^${use.label}${text}$`),
        )
        // Its damage or healing is rolled for it, with no button.
        expect(screen.queryByRole('button')).toBeNull()
      })

      it.each([
        ['activity', 'it can’t be used from Sending Stone'],
        ['target', 'it had no target, too many, or one that can’t be picked'],
        ['type', 'it can’t deal that kind of damage'],
        ['mode', 'the weapon can’t attack that way'],
        ['ammo', 'you have none of that ammunition left'],
        ['no-damage', 'no damage follows it'],
      ])('says why when the game refuses it for %s', (reason, text) => {
        render(
          <RollTray
            rolls={[fireball]}
            rolling={false}
            table={table([['u1', { status: 'failed', reason }]])}
          />,
        )

        expect(screen.getByRole('status')).toHaveTextContent(
          `Not cast at the table: ${text}`,
        )
      })

      it('offers the kinds of damage the game lets the caster choose, a button each, before it is rolled', async () => {
        const user = userEvent.setup()
        const rollDamage = jest.fn()
        const breath = {
          ...fire,
          rolls: [
            {
              formula: '3d6',
              type: 'acid',
              types: [
                { key: 'acid', label: 'Acid' },
                { key: 'cold', label: 'Cold' },
                { key: 'fire', label: 'Fire' },
              ],
              dice: [{ faces: 6, number: 3 }],
            },
          ],
        }
        render(
          <RollTray
            rolls={[{ ...fireball, label: 'Dragon’s Breath' }]}
            rolling={false}
            table={table([['u1', used({ damage: breath })]], { rollDamage })}
          />,
        )

        expect(screen.getByRole('status')).toHaveTextContent(
          /^Dragon’s BreathCast at the tableChoose its kind of damage:AcidColdFire$/,
        )
        await user.click(
          screen.getByRole('button', { name: 'Roll Cold damage' }),
        )
        expect(rollDamage).toHaveBeenCalledWith(
          'Dragon’s Breath',
          { use: 'req-1', damage: breath },
          'cold',
        )
      })

      it('offers the kinds of healing to choose by their names', () => {
        render(
          <RollTray
            rolls={[secondWind]}
            rolling={false}
            table={table(
              [
                [
                  'u1',
                  used({
                    damage: {
                      ...heal,
                      rolls: [
                        {
                          ...heal.rolls[0],
                          types: [
                            { key: 'healing', label: 'Healing' },
                            { key: 'temphp', label: 'Temporary Hit Points' },
                          ],
                        },
                      ],
                    },
                  }),
                ],
              ],
              { rollDamage: jest.fn() },
            )}
          />,
        )

        expect(screen.getByRole('status')).toHaveTextContent(
          'Choose its kind of healing:',
        )
        expect(
          screen.getAllByRole('button').map(button => button.ariaLabel),
        ).toEqual(['Roll Healing', 'Roll Temporary Hit Points'])
      })

      it('marks each earlier use with how it went at the table', async () => {
        const user = userEvent.setup()
        render(
          <RollTray
            rolls={[
              roll({ id: 'r1' }),
              fireball,
              { ...secondWind, id: 'u2' },
              { ...fireball, id: 'u3', label: 'Shield' },
            ]}
            rolling={false}
            table={table([
              ['u1', used()],
              ['u2', { status: 'rolling' }],
              ['u3', { status: 'failed', reason: 'reaction' }],
            ])}
          />,
        )

        await user.click(screen.getByText('Earlier rolls (3)'))

        expect(
          screen.getAllByRole('listitem').map(item => item.textContent),
        ).toEqual([
          'Fireballcast· at the table',
          'Second Windused· sending',
          'Shieldcast· not at the table',
        ])
      })

      it('names spells among the rolls made at the table, when the game takes them', () => {
        render(
          <RollTray
            rolls={[]}
            rolling={false}
            table={table([], {
              takes: kind => ['attack', 'use'].includes(kind),
            })}
          />,
        )

        expect(
          screen.getByText(
            'Checks, saves, attacks and spells you roll or cast here are made in your Gamemaster’s game too, with the same dice.',
          ),
        ).toBeInTheDocument()
      })
    })

    it('says how many hit points a hit die spent at the table gave back', () => {
      render(
        <RollTray
          rolls={[hitDie()]}
          rolling={false}
          table={table([
            ['h1', { status: 'done', visible: true, total: 9, healed: 4 }],
          ])}
        />,
      )

      expect(screen.getByRole('status')).toHaveTextContent(
        /1d10 \(7\) \+2At the table: 9 · 4 HP regained$/,
      )
    })

    it.each([
      ['self-test', 'your Gamemaster’s game can’t make it with your dice'],
      ['area', 'your Gamemaster’s game can’t make that area attack from here'],
    ])(
      'says what the game refusing it as %s means, whatever was rolled',
      (reason, text) => {
        render(
          <RollTray
            rolls={[hitDie()]}
            rolling={false}
            table={table([['h1', { status: 'failed', reason }]])}
          />,
        )

        expect(screen.getByRole('status')).toHaveTextContent(
          `Not made at the table: ${text}`,
        )
      },
    )

    describe('hit dice spent at once, a request a die', () => {
      const three = hitDie({
        label: 'Hit dice (3d10)',
        total: 22,
        terms: [
          { text: '3d10', values: [6, 2, 5], value: 13 },
          { text: '+9', values: [], value: 9 },
        ],
        times: 3,
      })
      const renderState = (state: TableRollState, seat?: TableSeat) => {
        const tray = (
          <RollTray
            rolls={[three, { ...three, id: 'h0' }]}
            rolling={false}
            table={table([
              ['h1', state],
              ['h0', state],
            ])}
          />
        )
        return render(
          seat ? <TableApiContext value={seat}>{tray}</TableApiContext> : tray,
        )
      }

      it.each<[string, TableRollState, string]>([
        [
          'the first on its way',
          { status: 'sending', together: { count: 3, made: 0 } },
          'Sending die 1 of 3 to your Gamemaster’s game… Keep this page open until they’re all sent.',
        ],
        [
          'the second being made',
          {
            status: 'rolling',
            visible: true,
            total: 9,
            healed: 9,
            together: { count: 3, made: 1 },
          },
          'Rolling die 2 of 3 in your Gamemaster’s game… Keep this page open until they’re all sent.',
        ],
      ])(
        'says where they are, %s, and that the rest are sent from this page',
        (_, state, text) => {
          renderState(state)

          expect(screen.getByRole('status')).toHaveTextContent(
            new RegExp(`${text}$`),
          )
        },
      )

      it('says what they all came to at the table, and gave back, once each is made', async () => {
        const user = userEvent.setup()
        renderState({
          status: 'done',
          visible: true,
          total: 22,
          healed: 20,
          together: { count: 3, made: 3 },
        })

        expect(screen.getByRole('status')).toHaveTextContent(
          /3d10 \(6, 2, 5\) \+9At the table: 22 · 20 HP regained$/,
        )
        await user.click(screen.getByText('Earlier rolls (1)'))
        expect(screen.getByRole('listitem')).toHaveTextContent(
          'Hit dice (3d10)13 +9 = 22· table 22',
        )
      })

      it('says how many were made before one was not, what they gave back, and why not the rest', async () => {
        const user = userEvent.setup()
        renderState({
          status: 'refused',
          reason: 'no-hit-dice',
          visible: true,
          total: 9,
          healed: 9,
          together: { count: 3, made: 1 },
        })

        expect(screen.getByRole('status')).toHaveTextContent(
          new RegExp(
            String.raw`\+91 of 3 made at the table · 9 HP regained\. ` +
              'Not the rest: you have no hit dice of that size left$',
          ),
        )
        expectOneRun(screen.getByText(/made at the table/))
        await user.click(screen.getByText('Earlier rolls (1)'))
        expect(screen.getByRole('listitem')).toHaveTextContent(
          /= 22· 1 of 3 at the table$/,
        )
      })

      it.each<[string, TableSeat | undefined, string]>([
        ['', undefined, 'your Gamemaster’s game'],
        [
          ', at the Gamemaster’s seat',
          {
            role: 'gm',
            api: '/api/campaigns/c1/characters/thorin',
            key: 'gm:c1:thorin',
          },
          'your game',
        ],
      ])(
        'says how many were sent, not made, before one was not, where one was taken with nothing to follow it by%s',
        async (_, seat, game) => {
          const user = userEvent.setup()
          renderState(
            {
              status: 'refused',
              reason: 'no-hit-dice',
              visible: false,
              together: { count: 3, made: 1, unfollowed: true },
            },
            seat,
          )

          expect(screen.getByRole('status')).toHaveTextContent(
            new RegExp(
              String.raw`\+91 of 3 sent to ${game}\. ` +
                'Not the rest: you have no hit dice of that size left$',
            ),
          )
          expectOneRun(screen.getByText(new RegExp(`sent to ${game}`)))
          await user.click(screen.getByText('Earlier rolls (1)'))
          expect(screen.getByRole('listitem')).toHaveTextContent(
            /= 22· 1 of 3 sent$/,
          )
        },
      )

      it('says none was made where the first was not', () => {
        renderState({
          status: 'failed',
          reason: 'no-hit-dice',
          together: { count: 3, made: 0 },
        })

        expect(screen.getByRole('status')).toHaveTextContent(
          /\+9Not made at the table: you have no hit dice of that size left$/,
        )
      })
    })

    describe('hit dice spent at once as one request, from module 0.20.0', () => {
      const three = hitDie({
        label: 'Hit dice (2d10 + 1d8)',
        total: 22,
        terms: [
          { text: '2d10', values: [6, 2], value: 8 },
          { text: '+1d8', values: [5], value: 5 },
          { text: '+9', values: [], value: 9 },
        ],
        times: 3,
      })
      const renderState = (state: TableRollState) =>
        render(
          <RollTray
            rolls={[three, { ...three, id: 'h0' }]}
            rolling={false}
            table={table([
              ['h1', state],
              ['h0', state],
            ])}
          />,
        )

      it.each<[string, TableRollState, string]>([
        ['on their way', { status: 'sending' }, 'Sending to'],
        ['being made', { status: 'rolling' }, 'Rolling in'],
      ])(
        'says where they are, %s, as one, with nothing more to send from this page',
        (_, state, text) => {
          renderState(state)

          const status = screen.getByRole('status')
          expect(status).toHaveTextContent(
            new RegExp(String.raw`\+9${text} your Gamemaster’s game…$`),
          )
          expect(status).not.toHaveTextContent(/die \d of \d/)
          expect(status).not.toHaveTextContent('Keep this page open')
        },
      )

      it('says what they all came to at the table, and gave back', () => {
        renderState({
          status: 'done',
          visible: true,
          total: 22,
          healed: 20,
          spent: { count: 3, made: 3 },
        })

        expect(screen.getByRole('status')).toHaveTextContent(
          /2d10 \(6, 2\) \+1d8 \(5\) \+9At the table: 22 · 20 HP regained$/,
        )
      })

      it('says how many the game made before it stopped, what they gave back, and why not the rest', async () => {
        const user = userEvent.setup()
        renderState({
          status: 'failed',
          reason: 'full-hp',
          visible: true,
          total: 9,
          healed: 9,
          spent: { count: 3, made: 1 },
          together: { count: 3, made: 1 },
        })

        expect(screen.getByRole('status')).toHaveTextContent(
          new RegExp(
            String.raw`\+91 of 3 made at the table · 9 HP regained\. ` +
              'Not the rest: you’re at full hit points$',
          ),
        )
        expectOneRun(screen.getByText(/made at the table/))
        await user.click(screen.getByText('Earlier rolls (1)'))
        expect(screen.getByRole('listitem')).toHaveTextContent(
          /= 22· 1 of 3 at the table$/,
        )
      })

      it('says how many the game made before it stopped, but not what they gave back, where it made them blind', () => {
        renderState({
          status: 'failed',
          reason: 'timeout',
          visible: false,
          spent: { count: 3, made: 2 },
          together: { count: 3, made: 2 },
        })

        expect(screen.getByRole('status')).toHaveTextContent(
          /\+92 of 3 made at the table\. Not the rest: the game took too long$/,
        )
      })

      it('says none was made where the game spent none, as at full hit points', () => {
        renderState({ status: 'failed', reason: 'full-hp' })

        expect(screen.getByRole('status')).toHaveTextContent(
          /\+9Not made at the table: you’re at full hit points$/,
        )
      })

      it.each<[string, TableRollState, string]>([
        [
          'refused before any was spent',
          { status: 'refused', reason: 'no-hit-dice', hitDice: true },
          String.raw`\+9Not made at the table`,
        ],
        [
          'refused in the game before any was spent',
          { status: 'failed', reason: 'no-hit-dice', hitDice: true },
          String.raw`\+9Not made at the table`,
        ],
        [
          'stopped part way',
          {
            status: 'failed',
            reason: 'no-hit-dice',
            hitDice: true,
            visible: true,
            total: 9,
            healed: 9,
            spent: { count: 3, made: 1 },
            together: { count: 3, made: 1 },
          },
          String.raw`\+91 of 3 made at the table · 9 HP regained\. Not the rest`,
        ],
      ])(
        'says there are not that many left, not none of a size, where they were %s for want of dice',
        (_, state, text) => {
          renderState(state)

          const status = screen.getByRole('status')
          expect(status).toHaveTextContent(
            new RegExp(`${text}: you haven’t that many hit dice left$`),
          )
          expect(status).not.toHaveTextContent('of that size')
        },
      )
    })

    it('says why a hit die was not spent at the table', () => {
      render(
        <RollTray
          rolls={[hitDie()]}
          rolling={false}
          table={table([['h1', { status: 'failed', reason: 'no-hit-dice' }]])}
        />,
      )

      expect(screen.getByRole('status')).toHaveTextContent(
        'Not made at the table: you have no hit dice of that size left',
      )
    })

    it.each([
      [['hitDie'], 'Checks, saves and hit dice you roll or spend here'],
      [
        ['attack', 'hitDie'],
        'Checks, saves, attacks and hit dice you roll or spend here',
      ],
    ])(
      'names hit dice among what is made at the table without spells too (%j)',
      (kinds, text) => {
        render(
          <RollTray
            rolls={[]}
            rolling={false}
            table={table([], { takes: kind => kinds.includes(kind) })}
          />,
        )

        expect(
          screen.getByText(
            `${text} are made in your Gamemaster’s game too, with the same dice.`,
          ),
        ).toBeInTheDocument()
      },
    )

    it('names hit dice among what is made at the table, when the game takes them', () => {
      render(
        <RollTray
          rolls={[]}
          rolling={false}
          table={table([], {
            takes: kind => ['attack', 'use', 'hitDie'].includes(kind),
          })}
        />,
      )

      expect(
        screen.getByText(
          'Checks, saves, attacks, spells and hit dice you roll, cast or spend here are made in your Gamemaster’s game too, with the same dice.',
        ),
      ).toBeInTheDocument()
    })

    it('marks each earlier roll with how it went at the table', async () => {
      const user = userEvent.setup()
      render(
        <RollTray
          rolls={[
            roll({ id: 'r6' }),
            roll({ id: 'r5' }),
            roll({ id: 'r4' }),
            roll({ id: 'r3' }),
            roll({ id: 'r2' }),
            roll({ id: 'r1' }),
          ]}
          rolling={false}
          table={table([
            ['r5', { status: 'done', unfollowed: true }],
            [
              'r4',
              { status: 'done', visible: true, total: 19, outcome: 'success' },
            ],
            ['r3', { status: 'done', visible: false }],
            ['r2', { status: 'rolling' }],
            ['r1', { status: 'refused', reason: 'busy' }],
          ])}
        />,
      )

      await user.click(screen.getByText('Earlier rolls (5)'))

      expect(
        screen.getAllByRole('listitem').map(item => item.textContent),
      ).toEqual([
        'Perception check12 +4 = 16· sent',
        'Perception check12 +4 = 16· table 19, saved',
        'Perception check12 +4 = 16· hidden',
        'Perception check12 +4 = 16· sending',
        'Perception check12 +4 = 16· not at the table',
      ])
    })

    // ROADMAP item 214: it's offered no more then, and nothing else here says why.
    it('says beneath an earlier attack or use that what it owed was rolled in the game', async () => {
      const user = userEvent.setup()
      const damage = { critical: false, plannable: true, rolls: [] }
      const rolled: TableRollState = {
        status: 'done',
        visible: true,
        total: 19,
        damage,
        damaged: true,
      }
      render(
        <RollTray
          rolls={[
            roll({ id: 'r4' }),
            roll({ id: 'r3', label: 'Longsword attack' }),
            roll({ id: 'r2', label: 'Longsword attack' }),
            {
              kind: 'use',
              id: 'r1',
              label: 'Second Wind',
              spell: false,
              at: 0,
            },
          ]}
          rolling={false}
          table={table([
            ['r3', { ...rolled, fromCard: true }],
            // Rolled from here, in a line of its own.
            ['r2', rolled],
            [
              'r1',
              {
                ...rolled,
                damage: { ...damage, healing: true },
                fromCard: true,
              },
            ],
          ])}
        />,
      )

      await user.click(screen.getByText('Earlier rolls (3)'))

      expect(
        screen.getAllByRole('listitem').map(item => item.textContent),
      ).toEqual([
        'Longsword attack12 +4 = 16· table 19damage rolled in the game',
        'Longsword attack12 +4 = 16· table 19',
        'Second Windused· at the tablehealing rolled in the game',
      ])
    })

    it('says rolls go to the table, or that Settings keeps them on this device, with no switch of its own', () => {
      const { rerender } = render(
        <RollTray rolls={[]} rolling={false} table={table()} />,
      )

      expect(
        screen.getByText(
          /made in your Gamemaster’s game too, with the same dice/,
        ),
      ).toBeInTheDocument()
      expect(screen.queryByRole('switch')).toBeNull()

      rerender(
        <RollTray
          rolls={[]}
          rolling={false}
          table={table([], { sending: false })}
        />,
      )
      expect(screen.queryByRole('switch')).toBeNull()
      expect(
        screen.getByText(
          'Only you see these rolls: Send to the table is off in Settings.',
        ),
      ).toBeInTheDocument()
    })

    it('offers no switch while the game takes no rolls', () => {
      render(
        <RollTray
          rolls={[]}
          rolling={false}
          table={table([], { available: false })}
        />,
      )

      expect(screen.queryByRole('switch')).toBeNull()
      expect(
        screen.getByText(/They aren't sent to your Gamemaster's game/),
      ).toBeInTheDocument()
    })
  })

  describe('from descriptions', () => {
    const table = (states: [string, TableRollState][] = []): TableRolls => ({
      states: new Map(states),
      available: true,
      sending: true,
    })
    const save = roll({
      id: 's1',
      label: 'Dexterity saving throw',
      modifier: 1,
      d20s: [13],
      natural: 13,
      total: 14,
      dc: 15,
      described: true,
    })
    const asked: LocalAsk = {
      kind: 'ask',
      id: 'a1',
      label: 'DC 15 Dexterity saving throw',
      at: 0,
    }

    it('says whether a saving throw made against its DC here was made, and that only the player sees it', () => {
      const { rerender } = render(<RollTray rolls={[save]} rolling={false} />)

      const status = screen.getByRole('status')
      expect(status).toHaveTextContent('d20 13 +1 · DC 15 · Failed')
      expect(status).toHaveTextContent(/Only you see this roll$/)

      rerender(
        <RollTray
          rolls={[{ ...save, total: 15, natural: 14, d20s: [14] }]}
          rolling={false}
        />,
      )
      expect(screen.getByRole('status')).toHaveTextContent(
        'd20 14 +1 · DC 15 · Saved',
      )
    })

    it.each<[string, TableRollState, string]>([
      [
        'made there, by its total where the game says nothing of it',
        { status: 'done', visible: true, total: 17 },
        'd20 13 +1 · DC 15At the table: 17 · Saved',
      ],
      [
        'made there, by a total that meets the DC',
        { status: 'done', visible: true, total: 15 },
        'd20 13 +1 · DC 15At the table: 15 · Saved',
      ],
      [
        'made there, as the game says',
        { status: 'done', visible: true, total: 14, outcome: 'failure' },
        'd20 13 +1 · DC 15At the table: 14 · Failed',
      ],
      [
        'hidden there',
        { status: 'done', visible: false },
        'd20 13 +1 · DC 15Rolled at the table, hidden by your Gamemaster',
      ],
      [
        'on its way',
        { status: 'sending' },
        'd20 13 +1 · DC 15Sending to your Gamemaster’s game…',
      ],
      [
        'not made there, by this roll',
        { status: 'refused', reason: 'gone' },
        'd20 13 +1 · DC 15 · FailedNot made at the table: it can’t be found in the game any more',
      ],
    ])(
      'says whether a saving throw against its DC was made, %s',
      (_, state, text) => {
        render(
          <RollTray
            rolls={[save]}
            rolling={false}
            table={table([['s1', state]])}
          />,
        )

        expect(screen.getByRole('status')).toHaveTextContent(
          `14Dexterity saving throw${text}`,
          { normalizeWhitespace: false },
        )
        expect(screen.queryByText('Only you see this roll')).toBeNull()
      },
    )

    describe('a check against its DC', () => {
      const athletics = roll({
        id: 'c1',
        label: 'Strength (Athletics) check',
        modifier: 7,
        d20s: [7],
        natural: 7,
        total: 14,
        dc: 15,
        verdict: 'check',
        described: true,
      })

      it('says whether it passed here, and that only the player sees it', () => {
        const { rerender } = render(
          <RollTray rolls={[athletics]} rolling={false} />,
        )

        const status = screen.getByRole('status')
        expect(status).toHaveTextContent('d20 7 +7 · DC 15 · Failed')
        expect(status).toHaveTextContent(/Only you see this roll$/)

        rerender(
          <RollTray
            rolls={[{ ...athletics, total: 15, natural: 8, d20s: [8] }]}
            rolling={false}
          />,
        )
        expect(screen.getByRole('status')).toHaveTextContent(
          'd20 8 +7 · DC 15 · Passed',
        )
      })

      it.each<[string, TableRollState, string]>([
        [
          'by its total where the game says nothing of it',
          { status: 'done', visible: true, total: 16 },
          'At the table: 16 · Passed',
        ],
        [
          'as the game says',
          { status: 'done', visible: true, total: 16, outcome: 'failure' },
          'At the table: 16 · Failed',
        ],
        [
          'as the game says it passed',
          { status: 'done', visible: true, total: 12, outcome: 'success' },
          'At the table: 12 · Passed',
        ],
      ])('says whether it passed at the table, %s', (_name, state, text) => {
        render(
          <RollTray
            rolls={[athletics]}
            rolling={false}
            table={table([['c1', state]])}
          />,
        )

        expect(screen.getByRole('status')).toHaveTextContent(
          `14Strength (Athletics) checkd20 7 +7 · DC 15${text}`,
          { normalizeWhitespace: false },
        )
      })

      it('says whether it passed at the table, as the game says, where the description keeps its DC from the player', () => {
        render(
          <RollTray
            rolls={[{ ...athletics, dc: undefined }]}
            rolling={false}
            table={table([
              [
                'c1',
                {
                  status: 'done',
                  visible: true,
                  total: 14,
                  outcome: 'success',
                },
              ],
            ])}
          />,
        )

        expect(screen.getByRole('status')).toHaveTextContent(
          '14Strength (Athletics) checkd20 7 +7At the table: 14 · Passed',
          { normalizeWhitespace: false },
        )
      })

      it('says whether it passed among the earlier rolls', async () => {
        const user = userEvent.setup()
        render(
          <RollTray
            rolls={[
              roll({ id: 'r9', label: 'Perception check' }),
              athletics,
              { ...athletics, id: 'c2', total: 18 },
              { ...athletics, id: 'c3' },
            ]}
            rolling={false}
            table={table([
              ['c2', { status: 'done', visible: true, total: 18 }],
              ['c3', { status: 'done', visible: true, total: 9 }],
            ])}
          />,
        )

        await user.click(screen.getByText('Earlier rolls (3)'))

        expect(
          screen.getAllByRole('listitem').map(item => item.textContent),
        ).toEqual([
          'Strength (Athletics) check7 +7 = 14· DC 15, failed',
          'Strength (Athletics) check7 +7 = 18· table 18, passed',
          'Strength (Athletics) check7 +7 = 14· table 9, failed',
        ])
      })
    })

    it('says only the player sees damage or a roll from a description the game didn’t take', () => {
      const { rerender } = render(
        <RollTray
          rolls={[damage({ described: true })]}
          rolling={false}
          table={table()}
        />,
      )
      expect(screen.getByRole('status')).toHaveTextContent(
        /Only you see this roll$/,
      )

      rerender(
        <RollTray
          rolls={[hitDie({ described: true, healing: false })]}
          rolling={false}
          table={table()}
        />,
      )
      expect(screen.getByRole('status')).toHaveTextContent(
        /Only you see this roll$/,
      )

      // Nor of a roll that isn't one, which the footer says of already.
      rerender(<RollTray rolls={[damage()]} rolling={false} table={table()} />)
      expect(screen.queryByText('Only you see this roll')).toBeNull()
    })

    it.each<[string, TableRollState | undefined, string]>([
      [
        'on its way',
        { status: 'sending' },
        'Sending to your Gamemaster’s game…',
      ],
      [
        'being posted',
        { status: 'rolling' },
        'Posting it in your Gamemaster’s game…',
      ],
      [
        'posted',
        { status: 'done', visible: true, rolls: [] },
        'Posted to the table’s chat',
      ],
      [
        'asked a moment ago',
        { status: 'failed', reason: 'busy' },
        'Not posted to the table: the table was asked a moment ago. Wait a little before asking again',
      ],
      [
        'in a secret',
        { status: 'failed', reason: 'secret' },
        'Not posted to the table: it’s in a secret part of the description',
      ],
      [
        'no such link',
        { status: 'failed', reason: 'link' },
        'Not posted to the table: your Gamemaster’s game doesn’t find that in its description',
      ],
      [
        'no longer on the sheet',
        { status: 'refused', reason: 'gone' },
        'Not posted to the table: it can’t be found in the game any more',
      ],
      ['not sent', undefined, 'Not posted to the table'],
    ])('says where the table asked is when %s', (_, state, text) => {
      render(
        <RollTray
          rolls={[asked]}
          rolling={false}
          table={table(state ? [['a1', state]] : [])}
        />,
      )

      expect(screen.getByRole('status')).toHaveTextContent(
        new RegExp(`^DC 15 Dexterity saving throw${text}$`),
      )
    })

    it('marks earlier asks and saves against a DC with how they went at the table', async () => {
      const user = userEvent.setup()
      render(
        <RollTray
          rolls={[roll({ id: 'r9' }), asked, { ...asked, id: 'a2' }, save]}
          rolling={false}
          table={table([
            ['a1', { status: 'done', visible: true }],
            ['a2', { status: 'failed', reason: 'busy' }],
            ['s1', { status: 'done', visible: true, total: 18 }],
          ])}
        />,
      )

      await user.click(screen.getByText('Earlier rolls (3)'))

      expect(
        screen.getAllByRole('listitem').map(item => item.textContent),
      ).toEqual([
        'DC 15 Dexterity saving throwasked· posted',
        'DC 15 Dexterity saving throwasked· not posted',
        'Dexterity saving throw13 +1 = 14· table 18, saved',
      ])
    })

    it('marks earlier saves against a DC the game didn’t make with whether they were made here, and one it made by a total meeting the DC as saved', async () => {
      const user = userEvent.setup()
      const made = { ...save, id: 's2', natural: 14, d20s: [14], total: 15 }
      render(
        <RollTray
          rolls={[
            roll({ id: 'r9' }),
            save,
            made,
            { ...save, id: 's3' },
            { ...made, id: 's4' },
          ]}
          rolling={false}
          table={table([
            ['s3', { status: 'refused', reason: 'gone' }],
            ['s4', { status: 'done', visible: true, total: 15 }],
          ])}
        />,
      )

      await user.click(screen.getByText('Earlier rolls (4)'))

      expect(
        screen.getAllByRole('listitem').map(item => item.textContent),
      ).toEqual([
        'Dexterity saving throw13 +1 = 14· DC 15, failed',
        'Dexterity saving throw14 +1 = 15· DC 15, saved',
        'Dexterity saving throw13 +1 = 14· DC 15, failed· not at the table',
        'Dexterity saving throw14 +1 = 15· table 15, saved',
      ])
    })
  })
})

/** The table, with these rolls' ways to it. */
const tableOf = (states: [string, TableRollState][]): TableRolls => ({
  states: new Map(states),
  available: true,
  sending: true,
})

/** An enchant activity used, or an enchantment ended, at the table, what it did said. */
const done = (
  enchantment: TableRollState['enchantment'],
  fields: Partial<TableRollState> = {},
): TableRollState => ({
  status: 'done',
  visible: true,
  rolls: [],
  use: { type: 'enchant' },
  damage: null,
  ...(enchantment && { enchantment }),
  ...fields,
})

describe('components/character-sheet/roll-tray for enchant activities, from module 0.21.0', () => {
  const magicWeapon: LocalUse = {
    kind: 'use',
    id: 'u1',
    label: 'Magic Weapon',
    spell: true,
    at: 0,
  }
  const ablaze: LocalUse = {
    kind: 'use',
    id: 'u2',
    label: 'Ablaze',
    spell: false,
    ending: true,
    at: 0,
  }
  const enchanted = {
    item: 'longsword',
    itemName: 'Longsword',
    effect: 'effect000000002',
    profile: 'SLSudYaACjmmmZsU',
    name: 'Magic Weapon, +1',
  }
  const ended = {
    item: 'flametongue',
    itemName: 'Flame Tongue',
    effect: 'ablazeEffect001',
    name: 'Ablaze',
  }
  it('says what a use put on which item, once the game made it', () => {
    render(
      <RollTray
        rolls={[magicWeapon]}
        rolling={false}
        table={tableOf([['u1', done({ enchanted, ended: null })]])}
      />,
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      'Magic WeaponCast at the table · Magic Weapon, +1 on Longsword',
    )
  })

  it('says an enchantment was ended, where it is on its way, and once it is', () => {
    const { rerender } = render(
      <RollTray
        rolls={[ablaze]}
        rolling={false}
        table={tableOf([['u2', { status: 'rolling' }]])}
      />,
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      'Ending it in your Gamemaster’s game…',
    )
    rerender(
      <RollTray
        rolls={[ablaze]}
        rolling={false}
        table={tableOf([
          ['u2', done({ enchanted: null, ended }, { use: undefined })],
        ])}
      />,
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      'AblazeEnded at the table',
    )
    expect(screen.getByRole('status')).not.toHaveTextContent('hidden')
  })

  it('marks each earlier one with what it put on, what it ended, or the card alone, never as hidden', async () => {
    const user = userEvent.setup()
    render(
      <RollTray
        rolls={[
          roll({ id: 'r1' }),
          magicWeapon,
          ablaze,
          { ...magicWeapon, id: 'u3', label: 'Shillelagh' },
          { ...ablaze, id: 'u4', label: 'Venom' },
        ]}
        rolling={false}
        table={tableOf([
          ['u1', done({ enchanted, ended: null })],
          [
            'u2',
            done({ enchanted: null, ended }, { visible: true, use: undefined }),
          ],
          ['u3', done({ enchanted: null, ended: null }, { visible: false })],
          ['u4', { status: 'failed', reason: 'enchantment' }],
        ])}
      />,
    )

    await user.click(screen.getByText('Earlier rolls (4)'))

    expect(
      screen.getAllByRole('listitem').map(item => item.textContent),
    ).toEqual([
      'Magic Weaponcast· Magic Weapon, +1 on Longsword',
      'Ablazeended· ended Ablaze',
      'Shillelaghcast· at the table',
      'Venomended· not at the table',
    ])
  })

  it.each([
    [
      'profile',
      'Not cast at the table: that enchantment isn’t offered at that level',
    ],
    [
      'enchant-target',
      'Not cast at the table: that item can’t take that enchantment',
    ],
    ['applied', 'Not cast at the table: that enchantment is on it already'],
    [
      'enchant',
      'Not cast at the table: it was used, but the enchantment wasn’t applied: your Gamemaster can apply it from the card',
    ],
  ])('says why a use was not made, for %s', (reason, said) => {
    render(
      <RollTray
        rolls={[magicWeapon]}
        rolling={false}
        table={tableOf([['u1', { status: 'failed', reason }]])}
      />,
    )
    expect(screen.getByRole('status')).toHaveTextContent(said)
  })

  it('says an enchantment was not applied without sending the Gamemaster to a card the game has not', () => {
    render(
      <RollTray
        rolls={[magicWeapon]}
        rolling={false}
        table={tableOf([
          ['u1', { status: 'failed', reason: 'enchant', card: false }],
        ])}
      />,
    )
    const status = screen.getByRole('status')
    expect(status).toHaveTextContent(
      /Not cast at the table: it was used, but the enchantment wasn’t applied$/,
    )
    expect(status).not.toHaveTextContent('card')
  })

  it('says why an enchantment was not ended', () => {
    render(
      <RollTray
        rolls={[ablaze]}
        rolling={false}
        table={tableOf([['u2', { status: 'refused', reason: 'enchantment' }]])}
      />,
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      'Not ended at the table: that enchantment can’t be ended from here',
    )
  })
})

describe('components/character-sheet/roll-tray, in brief for its toast', () => {
  /** A damage roll the game rolls itself, with no dice here. */
  const theirs = damage({
    id: 'd2',
    label: 'Club damage',
    total: 0,
    parts: [{ type: 'Bludgeoning', total: 0, terms: [] }],
  })
  /** Damage with a die rerolled here, which the game throws again itself. */
  const rerolled = damage({
    id: 'd3',
    label: 'Greatsword damage',
    total: 9,
    parts: [
      {
        type: 'Slashing',
        total: 9,
        terms: [
          {
            text: '2d6r<=2',
            values: [1, 4],
            value: 9,
            thrown: [
              { value: 1, active: false, rerolled: true },
              { value: 4, active: true },
              { value: 5, active: true },
            ],
          },
        ],
      },
    ],
  })
  const shown: TableRollState = { status: 'done', visible: true, total: 23 }

  it.each<
    [string, Parameters<typeof briefOf>, string, number | string | undefined]
  >([
    [
      'a natural 20',
      [roll({ natural: 20, d20s: [20], total: 24 })],
      'critical',
      24,
    ],
    ['a natural 1', [roll({ natural: 1, d20s: [1], total: 5 })], 'fumble', 5],
    ['any other check', [roll()], 'plain', 16],
    ['damage', [damage()], 'damage', 16],
    ['healing', [damage({ healing: true })], 'healing', 16],
    [
      'damage the game rolls, on its way',
      [theirs, { status: 'sending' }],
      'damage',
      '…',
    ],
    [
      'damage the game rolls, made blind',
      [theirs, { status: 'done', visible: false }],
      'damage',
      '…',
    ],
    ['damage the game rolled', [theirs, shown], 'damage', 23],
    [
      'damage thrown again there, on its way',
      [rerolled, { status: 'rolling' }],
      'damage',
      '…',
    ],
    ['damage thrown again there, made', [rerolled, shown], 'damage', 23],
    [
      'damage thrown again there, refused',
      [rerolled, { status: 'refused', reason: 'busy' }],
      'damage',
      9,
    ],
    [
      'damage the game adds up, once made',
      [damage({ gameTotal: true }), shown],
      'damage',
      23,
    ],
    ['a hit die', [hitDie()], 'plain', 9],
    [
      'a use',
      [{ kind: 'use', id: 'u1', label: 'Bless', spell: true, at: 0 }],
      'use',
      undefined,
    ],
    [
      'an ask',
      [{ kind: 'ask', id: 'a1', label: 'DC 15 Dexterity saving throw', at: 0 }],
      'ask',
      undefined,
    ],
  ])(
    'B1 colours %s as the tray does, with its total',
    (_, args, badge, total) => {
      const brief = briefOf(...args)
      expect(brief.badge).toBe(badge)
      expect(brief.total).toBe(total)
      if (args[0].kind === 'use' || args[0].kind === 'ask') {
        expect(brief.dice).toBeUndefined()
        return
      }
      // The tray shows the same total, in the same colours.
      render(
        <RollTray
          rolls={[args[0]]}
          rolling={false}
          table={{
            states: new Map(args[1] ? [[args[0].id, args[1]]] : []),
            available: true,
            sending: true,
          }}
        />,
      )
      const badgeOf = (screen.getByRole('status').querySelector('span') ??
        undefined) as HTMLElement
      expect(badgeOf).toHaveTextContent(String(total))
      const colour = {
        critical: 'bg-gold',
        fumble: 'bg-ruby',
        plain: 'bg-primary/10',
        damage: 'bg-damage/15',
        healing: 'bg-primary/10',
      }[badge]
      expect(badgeOf).toHaveClass(colour as string)
    },
  )

  it.each<[string, Parameters<typeof briefOf>, string]>([
    [
      'a check with advantage, against a DC this roll saved',
      [
        roll({
          natural: 14,
          d20s: [9, 14],
          modifier: 3,
          total: 17,
          advantage: 'adv',
          dc: 15,
        }),
      ],
      'd20 14 +3 · Advantage · DC 15 · Saved',
    ],
    [
      'a check against a DC this roll passed',
      [
        roll({ dc: 15, verdict: 'check' }),
        { status: 'refused', reason: 'busy' },
      ],
      'd20 12 +4 · DC 15 · Passed',
    ],
    [
      'a save against a DC this roll failed, where the game did not make it',
      [roll({ dc: 18 }), { status: 'expired' }],
      'd20 12 +4 · DC 18 · Failed',
    ],
    [
      'a save against a DC the game made',
      [roll({ dc: 15 }), { status: 'done', visible: true, total: 16 }],
      'd20 12 +4 · DC 15',
    ],
    [
      'a save against a DC on its way',
      [roll({ dc: 15 }), { status: 'sending' }],
      'd20 12 +4 · DC 15',
    ],
    [
      'a check with what the player added, with disadvantage, a natural 1',
      [
        roll({
          natural: 1,
          d20s: [1, 15],
          total: 10,
          advantage: 'dis',
          extras: [
            { text: '+1d4', values: [3], value: 3 },
            { text: '+2', values: [], value: 2 },
          ],
        }),
      ],
      'd20 1 +4 +1d4 (3) +2 · Disadvantage · Natural 1',
    ],
    [
      'a natural 20 with a penalty',
      [roll({ natural: 20, d20s: [20], modifier: -1, total: 19 })],
      'd20 20 −1 · Natural 20',
    ],
    [
      'damage',
      [damage({ critical: true })],
      '9 Slashing + 7 Fire · Critical hit',
    ],
    [
      'damage at its highest',
      [damage({ maximized: true })],
      '9 Slashing + 7 Fire · Maximum',
    ],
    [
      'damage the game rolls',
      [theirs, { status: 'sending' }],
      'rolled at the table',
    ],
    [
      'damage thrown again there',
      [rerolled, shown],
      'thrown again at the table',
    ],
    ['a hit die', [hitDie()], '7 +2'],
    ['a hit die, at its least', [hitDie({ minimum: 1 })], '7 +2, at least 1'],
  ])('B2 says the dice of %s in a line', (_, args, dice) => {
    expect(briefOf(...args).dice).toBe(dice)
  })

  /** Each kind of roll the tray shows, as it's sent to the table. */
  const kinds: [
    string,
    LocalCheck | LocalDamage | LocalFormula | LocalUse | LocalAsk,
  ][] = [
    ['a check', roll()],
    ['a check against a DC', roll({ dc: 15, verdict: 'check' })],
    ['damage', damage()],
    ['damage the game rolls', theirs],
    ['hit dice', hitDie()],
    [
      'a spell',
      { kind: 'use', id: 'u1', label: 'Fireball', spell: true, at: 0 },
    ],
    [
      'a feature',
      { kind: 'use', id: 'u2', label: 'Second Wind', spell: false, at: 0 },
    ],
    [
      'an enchantment ended',
      {
        kind: 'use',
        id: 'u3',
        label: 'Ablaze',
        spell: false,
        ending: true,
        at: 0,
      },
    ],
    [
      'an ask',
      { kind: 'ask', id: 'a1', label: 'DC 15 Dexterity saving throw', at: 0 },
    ],
  ]
  const attack = (fields: Partial<NonNullable<TableRollState['attack']>>) => ({
    critical: false,
    fumble: false,
    outcome: null,
    ...fields,
  })
  const preview = {
    critical: false,
    plannable: true,
    rolls: [{ formula: '8d6', type: 'fire', dice: [{ faces: 6, number: 8 }] }],
  }
  /** Each way to the game the tray says, and whether it's on its way, made there, or not. */
  const ways: [string, TableRollState, 'pending' | 'made' | 'not'][] = [
    ['sent', { status: 'sending' }, 'pending'],
    ['being made', { status: 'rolling' }, 'pending'],
    [
      'sent, a die of three',
      { status: 'sending', together: { count: 3, made: 1 } },
      'pending',
    ],
    [
      'being made, a die of three',
      { status: 'rolling', together: { count: 3, made: 2 } },
      'pending',
    ],
    ['made', { ...shown }, 'made'],
    ['made, its total unsaid', { status: 'done', visible: true }, 'made'],
    ['a hit', { ...shown, attack: attack({ outcome: 'hit' }) }, 'made'],
    ['a miss', { ...shown, attack: attack({ outcome: 'miss' }) }, 'made'],
    [
      'a critical hit',
      { ...shown, attack: attack({ critical: true, outcome: 'hit' }) },
      'made',
    ],
    [
      'an area attack',
      {
        ...shown,
        attack: attack({
          targets: [
            { combatId: 'c1', combatantId: 'g1', outcome: 'hit' },
            { combatId: 'c1', combatantId: 'g2', outcome: 'miss' },
            { combatId: 'c1', combatantId: 'g3', outcome: 'hit' },
          ],
        }),
        targetNames: { g1: 'Goblin' },
      },
      'made',
    ],
    ['saved', { ...shown, outcome: 'success' }, 'made'],
    ['failed', { ...shown, total: 7, outcome: 'failure' }, 'made'],
    ['healing', { ...shown, total: 9, healed: 9 }, 'made'],
    ['made blind', { status: 'done', visible: false }, 'made'],
    [
      'used, its damage to follow',
      {
        status: 'done',
        visible: true,
        use: { type: 'save' },
        damage: preview,
        requestId: 'req-1',
      },
      'made',
    ],
    [
      'an enchantment applied',
      {
        status: 'done',
        visible: true,
        use: { type: 'enchant' },
        damage: null,
        enchantment: {
          enchanted: {
            item: 'longsword',
            itemName: 'Longsword',
            effect: 'effect000000002',
            profile: 'SLSudYaACjmmmZsU',
            name: 'Magic Weapon, +1',
          },
          ended: null,
        },
      },
      'made',
    ],
    ['refused, too many at once', { status: 'refused', reason: 'busy' }, 'not'],
    ['refused, unreached', { status: 'refused', reason: 'network' }, 'not'],
    ['refused, for an error', { status: 'refused', reason: 'error' }, 'not'],
    ['refused, out of slots', { status: 'refused', reason: 'slots' }, 'not'],
    ['failed, too long', { status: 'failed', reason: 'timeout' }, 'not'],
    [
      'failed, at a slot an item cast it',
      { status: 'failed', reason: 'slot', itemCast: true },
      'not',
    ],
    [
      'failed, out of hit dice',
      { status: 'failed', reason: 'no-hit-dice', hitDice: true },
      'not',
    ],
    [
      'failed, its enchantment on no card',
      { status: 'failed', reason: 'enchant', card: false },
      'not',
    ],
    [
      'failed, for a reason unknown',
      { status: 'failed', reason: 'gremlins' },
      'not',
    ],
    ['expired', { status: 'expired' }, 'not'],
    ['lost', { status: 'lost' }, 'not'],
    [
      'made in part',
      {
        status: 'failed',
        reason: 'full-hp',
        together: { count: 3, made: 1 },
        healed: 9,
      },
      'not',
    ],
  ]

  it.each(
    kinds.flatMap(([kind, sent]) =>
      ways.map(
        ([way, state, tone]) => [`${kind}, ${way}`, sent, state, tone] as const,
      ),
    ),
  )('B3 says of %s what the tray says', (_, sent, state, tone) => {
    const brief = briefOf(sent, state)
    render(
      <RollTray
        rolls={[sent]}
        rolling={false}
        table={{
          states: new Map([[sent.id, state]]),
          available: true,
          sending: true,
        }}
      />,
    )
    const status = screen.getByRole('status')

    expect(brief.label).toBe(sent.label)
    expect(brief.table?.text).toBeTruthy()
    expect(status.textContent).toContain(brief.table?.text)
    expect(brief.table?.tone).toBe(tone)
    // As the tray colours its line: a warning where it wasn't made, a spinner while on its way.
    expect(status.querySelector('.text-warning') !== null).toBe(tone === 'not')
    expect(status.querySelector('[class*="animate-spin"]') !== null).toBe(
      tone === 'pending',
    )
  })

  it.each([
    ['a check', roll()],
    ['damage', damage()],
    ['hit dice', hitDie()],
    [
      'a use',
      { kind: 'use', id: 'u1', label: 'Bless', spell: true, at: 0 } as LocalUse,
    ],
  ])('B3 says nothing of the table for %s never sent', (_, kept) => {
    expect(briefOf(kept).table).toBeUndefined()
  })

  it.each<[string, TableRollState | undefined, string]>([
    [
      'too soon after another',
      { status: 'refused', reason: 'busy' },
      'Not posted to the table: the table was asked a moment ago. Wait a little before asking again',
    ],
    ['never sent', undefined, 'Not posted to the table'],
    ['posted', { status: 'done', visible: true }, 'Posted to the table’s chat'],
    [
      'being posted',
      { status: 'rolling' },
      'Posting it in your Gamemaster’s game…',
    ],
  ])('B4 says an ask %s in its own words', (_, state, text) => {
    const ask: LocalAsk = {
      kind: 'ask',
      id: 'a1',
      label: 'DC 15 Dexterity saving throw',
      at: 0,
    }
    expect(briefOf(ask, state).table?.text).toBe(text)
  })

  it.each<[string, Parameters<typeof briefOf>, string]>([
    [
      'too many at once',
      [roll(), { status: 'refused', reason: 'busy' }],
      'Not made at the table: too many rolls at once. Wait a moment',
    ],
    [
      'unreached',
      [roll(), { status: 'refused', reason: 'network' }],
      'Not made at the table: Sending Stone couldn’t be reached',
    ],
    [
      'unpicked',
      [roll(), { status: 'expired' }],
      'Not made at the table: your Gamemaster’s game didn’t pick it up',
    ],
    [
      'for an unknown reason',
      [roll(), { status: 'failed', reason: 'gremlins' }],
      'Not made at the table',
    ],
    [
      'out of slots',
      [
        { kind: 'use', id: 'u1', label: 'Fireball', spell: true, at: 0 },
        { status: 'refused', reason: 'slots' },
      ],
      'Not cast at the table: you have no spell slots left for it',
    ],
    [
      'an attack hit',
      [roll(), { ...shown, attack: attack({ outcome: 'hit' }) }],
      'At the table: 23 · Hit',
    ],
    [
      'three hit dice, one made',
      [
        hitDie(),
        {
          status: 'failed',
          reason: 'full-hp',
          together: { count: 3, made: 1 },
          healed: 9,
        },
      ],
      '1 of 3 made at the table · 9 HP regained. Not the rest: you’re at full hit points',
    ],
    [
      'three hit dice, one sent with nothing to follow it by',
      [
        hitDie(),
        {
          status: 'failed',
          reason: 'full-hp',
          visible: false,
          together: { count: 3, made: 1, unfollowed: true },
        },
      ],
      '1 of 3 sent to your Gamemaster’s game. Not the rest: you’re at full hit points',
    ],
    [
      'three hit dice, one sent with nothing to follow it by, at the Gamemaster’s seat',
      [
        hitDie(),
        {
          status: 'failed',
          reason: 'full-hp',
          visible: false,
          together: { count: 3, made: 1, unfollowed: true },
        },
        'gm',
      ],
      '1 of 3 sent to your game. Not the rest: you’re at full hit points',
    ],
    [
      'hit dice sent one by one',
      [hitDie(), { status: 'sending', together: { count: 3, made: 1 } }],
      'Sending die 2 of 3 to your Gamemaster’s game…',
    ],
    [
      'an enchantment ended',
      [
        {
          kind: 'use',
          id: 'u3',
          label: 'Ablaze',
          spell: false,
          ending: true,
          at: 0,
        },
        { status: 'done', visible: true },
      ],
      'Ended at the table',
    ],
  ])('B3 reads, %s, as the contract words it', (_, args, text) => {
    expect(briefOf(...args).table?.text).toBe(text)
  })

  it.each<[string, Parameters<typeof briefOf>, RollBrief['accent']]>([
    [
      'a roll not made at the table',
      [roll(), { status: 'refused', reason: 'busy' }],
      'warning',
    ],
    [
      'a natural 20 not made at the table',
      [roll({ natural: 20, d20s: [20] }), { status: 'failed', reason: 'off' }],
      'warning',
    ],
    ['damage not made at the table', [damage(), { status: 'lost' }], 'warning'],
    [
      'a use not made at the table',
      [
        { kind: 'use', id: 'u1', label: 'Bless', spell: true, at: 0 },
        { status: 'refused', reason: 'slots' },
      ],
      'warning',
    ],
    [
      'an ask never posted',
      [{ kind: 'ask', id: 'a1', label: 'DC 15 Dexterity saving throw', at: 0 }],
      'warning',
    ],
    ['a natural 20', [roll({ natural: 20, d20s: [20] })], 'gold'],
    [
      'a critical hit on a 19',
      [
        roll({ natural: 19, d20s: [19] }),
        {
          ...shown,
          attack: { critical: true, fumble: false, outcome: 'hit' },
        },
      ],
      'gold',
    ],
    ['a natural 1', [roll({ natural: 1, d20s: [1] })], 'ruby'],
    [
      'a miss',
      [
        roll(),
        {
          ...shown,
          attack: { critical: false, fumble: false, outcome: 'miss' },
        },
      ],
      'ruby',
    ],
    [
      'an area attack that hit no one',
      [
        roll(),
        {
          ...shown,
          attack: {
            critical: false,
            fumble: false,
            outcome: null,
            targets: [
              { combatId: 'c1', combatantId: 'g1', outcome: 'miss' },
              { combatId: 'c1', combatantId: 'g2', outcome: 'miss' },
            ],
          },
        },
      ],
      'ruby',
    ],
    [
      'a saving throw the game asked for, failed',
      [roll(), { ...shown, outcome: 'failure' }],
      'ruby',
    ],
    [
      'a check against a DC, failed at the table',
      [roll({ dc: 25, verdict: 'check' }), shown],
      'ruby',
    ],
    ['a save against a DC, failed here', [roll({ dc: 20 }), undefined], 'ruby'],
    ['damage', [damage()], 'damage'],
    ['a critical hit’s damage', [damage({ critical: true })], 'gold'],
    [
      'a critical hit’s damage not made at the table',
      [damage({ critical: true }), { status: 'refused', reason: 'busy' }],
      'warning',
    ],
    ['healing', [damage({ healing: true })], 'primary'],
    [
      'a critical hit’s healing',
      [damage({ critical: true, healing: true })],
      'primary',
    ],
    ['a hit die', [hitDie()], 'primary'],
    ['a plain check', [roll()], 'primary'],
    [
      'an area attack that hit some',
      [
        roll(),
        {
          ...shown,
          attack: {
            critical: false,
            fumble: false,
            outcome: null,
            targets: [
              { combatId: 'c1', combatantId: 'g1', outcome: 'hit' },
              { combatId: 'c1', combatantId: 'g2', outcome: 'miss' },
            ],
          },
        },
      ],
      'primary',
    ],
    [
      'a hit',
      [
        roll(),
        {
          ...shown,
          attack: { critical: false, fumble: false, outcome: 'hit' },
        },
      ],
      'primary',
    ],
    [
      'a save against a DC, saved at the table',
      [roll({ dc: 20 }), shown],
      'primary',
    ],
    [
      'a save against a DC, made blind',
      [roll({ dc: 25 }), { status: 'done', visible: false }],
      'primary',
    ],
    [
      'a check on its way',
      [roll({ dc: 25 }), { status: 'sending' }],
      'primary',
    ],
    [
      'a use made',
      [
        { kind: 'use', id: 'u1', label: 'Bless', spell: true, at: 0 },
        { status: 'done', visible: true },
      ],
      'primary',
    ],
    [
      'an ask posted',
      [
        { kind: 'ask', id: 'a1', label: 'DC 15 Dexterity saving throw', at: 0 },
        { status: 'done', visible: true },
      ],
      'primary',
    ],
  ])('B7 colours the toast of %s', (_, args, accent) => {
    expect(briefOf(...args).accent).toBe(accent)
  })

  it('B6 leaves the status unannounced where toasts say it, a status either way', () => {
    const { rerender } = render(<RollTray rolls={[roll()]} rolling={false} />)
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite')

    rerender(<RollTray rolls={[roll()]} rolling={false} announce={false} />)
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'off')
    expect(screen.getByRole('status')).toHaveTextContent('Perception check')
  })
})

/** Two Potions of Healing given to the party, as the sheet keeps the move. */
const moved = (
  move: Partial<NonNullable<LocalUse['move']>> = {},
): LocalUse => ({
  kind: 'use',
  id: 'u-move',
  label: '2 Potion of Healing',
  spell: false,
  move: {
    verb: 'give',
    things: '2 Potion of Healing',
    other: 'The Iron Company',
    ...move,
  },
  at: 0,
})

describe('items and coins moved, from module 0.31.0', () => {
  const trayOf = (
    roll: LocalUse,
    state: TableRollState,
    role: 'player' | 'gm' = 'player',
  ) => {
    const tray = (
      <RollTray
        rolls={[roll]}
        rolling={false}
        table={{
          states: new Map([[roll.id, state]]),
          available: true,
          sending: true,
        }}
      />
    )
    const { unmount } = render(
      role === 'gm' ? (
        <TableApiContext
          value={{
            role: 'gm',
            api: '/api/campaigns/c1/characters/thorin',
            key: 'gm',
          }}
        >
          {tray}
        </TableApiContext>
      ) : (
        tray
      ),
    )
    const text = screen.getByRole('status').textContent
    unmount()
    return text
  }
  const done: TableRollState = { status: 'done', visible: true, rolls: [] }

  it('reads what was given, and taken, once made, and as it goes', () => {
    expect(trayOf(moved(), done)).toBe(
      '2 Potion of HealingGave 2 Potion of Healing to The Iron Company',
    )
    expect(
      trayOf(moved({ verb: 'take', things: '50 gp' }), {
        status: 'rolling',
      }),
    ).toBe('2 Potion of HealingTaking it in your Gamemaster’s game…')
  })

  it("reads why it wasn't, in a move's own words", () => {
    expect(
      trayOf(moved({ verb: 'take' }), {
        status: 'refused',
        reason: 'not-owner',
      }),
    ).toBe(
      '2 Potion of HealingNot taken: you need Owner on the party in Foundry',
    )
    expect(trayOf(moved(), { status: 'failed', reason: 'short' })).toBe(
      '2 Potion of HealingNot given: you haven’t that many',
    )
  })

  it("reads the Gamemaster's as the character that moved it", () => {
    expect(
      trayOf(
        moved({ things: '5 gp', other: 'Vex', mover: 'Thorin' }),
        { ...done, move: { verb: 'give', things: '5 gp', other: 'Vex' } },
        'gm',
      ),
    ).toMatch(/Thorin gave 5 gp to Vex$/)
    expect(
      trayOf(
        moved({ mover: 'Thorin' }),
        { status: 'failed', reason: 'short' },
        'gm',
      ),
    ).toMatch(/Not given: they haven’t that many$/)
  })

  it('toasts it as a use, and lists it among the earlier rolls as given or taken', async () => {
    expect(briefOf(moved(), done)).toMatchObject({
      label: '2 Potion of Healing',
      badge: 'use',
      table: {
        tone: 'made',
        text: 'Gave 2 Potion of Healing to The Iron Company',
      },
    })
    const user = userEvent.setup()
    render(
      <RollTray
        rolls={[
          moved({ verb: 'take', things: '1 Rope' }),
          { ...moved(), id: 'u-2', label: '1 Rope' },
          { ...moved({ verb: 'take' }), id: 'u-3', label: '50 gp' },
        ]}
        rolling={false}
        table={{ states: new Map(), available: true, sending: true }}
      />,
    )
    await user.click(screen.getByText('Earlier rolls (2)'))
    expect(
      screen.getAllByRole('listitem').map(item => item.textContent),
    ).toEqual(['1 Ropegiven', '50 gptaken'])
  })

  it("reads the Gamemaster's move as the character, on its player's page, by its label", () => {
    const gm = {
      kind: 'gm' as const,
      id: 'gm:req-move',
      label: 'Give 5 gp to Vex',
      rolled: 'transfer' as const,
      at: 0,
    }
    expect(briefOf(gm, { status: 'rolling' }).table?.text).toBe(
      'Moving it in your Gamemaster’s game…',
    )
    expect(briefOf(gm, done)).toMatchObject({
      label: 'Give 5 gp to Vex',
      badge: 'use',
      table: { text: 'Moved at the table' },
    })
    expect(briefOf(gm, { status: 'failed', reason: 'gone' }).table?.text).toBe(
      'Not moved at the table: it can’t be found in the game any more',
    )
  })

  it('says nothing of rolls reaching the game, or not, beneath moves alone, which reach it whatever it takes of rolls', () => {
    const gm = {
      kind: 'gm' as const,
      id: 'gm:req-move',
      label: 'Give 5 gp to Vex',
      rolled: 'transfer' as const,
      at: 0,
    }
    const states = new Map([['u-move', done]])
    const { rerender } = render(
      <RollTray
        rolls={[moved(), gm]}
        rolling={false}
        table={{ states, available: false, sending: true }}
      />,
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      'Gave 2 Potion of Healing to The Iron Company',
    )
    expect(screen.queryByText(/Only you see these rolls/)).toBeNull()

    rerender(
      <RollTray
        rolls={[moved()]}
        rolling={false}
        table={{ states, available: true, sending: false }}
      />,
    )
    expect(screen.queryByText(/Only you see these rolls/)).toBeNull()

    // A roll among them still says where it went.
    rerender(
      <RollTray
        rolls={[moved(), roll()]}
        rolling={false}
        table={{ states, available: false, sending: true }}
      />,
    )
    expect(
      screen.getByText(
        "Only you see these rolls for now. They aren't sent to your Gamemaster's game.",
      ),
    ).toBeInTheDocument()
  })
})

const removed = (move: Partial<NonNullable<LocalUse['move']>> = {}) =>
  moved({
    verb: 'remove',
    things: '2 Potion of Healing',
    other: 'Thorin',
    item: 'potionThorin',
    ...move,
  })
describe('an item removed, from module 0.33.0', () => {
  const done: TableRollState = { status: 'done', visible: true, rolls: [] }
  /** The Gamemaster's removal as the character, on its player's page. */
  const gm = {
    kind: 'gm' as const,
    id: 'gm:req-remove',
    label: 'Remove 1 Rope',
    rolled: 'remove' as const,
    at: 0,
  }

  it('reads what was removed, and why not, in a removal’s own words', () => {
    render(
      <RollTray
        rolls={[removed()]}
        rolling={false}
        table={{
          states: new Map([['u-move', done]]),
          available: true,
          sending: true,
        }}
      />,
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      '2 Potion of HealingRemoved 2 Potion of Healing',
    )
    expect(
      briefOf(removed(), { status: 'refused', reason: 'changed' }).table?.text,
    ).toBe('Not removed: how many there are has changed. Try again')
    expect(
      briefOf(removed(), {
        status: 'failed',
        reason: 'error',
        removed: { item: 'potionThorin', quantity: 2 },
      }).table?.text,
    ).toBe('Partly removed: something went wrong')
  })

  it('toasts it as a use, and lists it among the earlier rolls as removed', async () => {
    expect(briefOf(removed(), done)).toMatchObject({
      label: '2 Potion of Healing',
      badge: 'use',
      table: { tone: 'made', text: 'Removed 2 Potion of Healing' },
    })
    const user = userEvent.setup()
    render(
      <RollTray
        rolls={[
          removed({ things: '1 Rope' }),
          { ...removed(), id: 'u-2', label: '1 Rope' },
        ]}
        rolling={false}
        table={{ states: new Map(), available: true, sending: true }}
      />,
    )
    await user.click(screen.getByText('Earlier rolls (1)'))
    expect(
      screen.getAllByRole('listitem').map(item => item.textContent),
    ).toEqual(['1 Roperemoved'])
  })

  it("reads the Gamemaster's removal as the character, on its player's page, by its label", () => {
    expect(briefOf(gm, { status: 'rolling' }).table?.text).toBe(
      'Removing it in your Gamemaster’s game…',
    )
    expect(briefOf(gm, done)).toMatchObject({
      label: 'Remove 1 Rope',
      badge: 'use',
      table: { text: 'Removed at the table' },
    })
  })

  it('says nothing of rolls reaching the game, or not, beneath removals alone', () => {
    render(
      <RollTray
        rolls={[removed(), gm]}
        rolling={false}
        table={{
          states: new Map([['u-move', done]]),
          available: false,
          sending: true,
        }}
      />,
    )
    expect(screen.queryByText(/Only you see these rolls/)).toBeNull()
  })
})

describe('coins added and taken away, from module 0.49.0', () => {
  /** 5 gp taken away from Thorin, as the dialog logs it. */
  const paid = moved({
    verb: 'pay',
    things: '5 gp',
    other: 'Thorin',
    abbreviations: { pp: 'pp', gp: 'gp', ep: 'ep', sp: 'sp', cp: 'cp' },
  })
  /** As the game answered it: a platinum of his broken for the rest. */
  const done: TableRollState = {
    status: 'done',
    visible: true,
    rolls: [],
    coins: { op: 'remove', currency: { gp: 5 }, used: { pp: 1 } },
  }
  /** The Gamemaster's change to the character's coins, on its player's page. */
  const gm = {
    kind: 'gm' as const,
    id: 'gm:req-coins',
    label: 'Remove 5 gp',
    rolled: 'coins' as const,
    at: 0,
  }

  it('reads what was paid, with the other coins the game says it used, and lists it as paid', async () => {
    const user = userEvent.setup()
    render(
      <RollTray
        rolls={[
          { ...paid, label: '5 gp' },
          { ...paid, id: 'u-2', label: '5 gp' },
        ]}
        rolling={false}
        table={{
          states: new Map([['u-move', done]]),
          available: true,
          sending: true,
        }}
      />,
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      '5 gpPaid 5 gp, using 1 pp',
    )
    await user.click(screen.getByText('Earlier rolls (1)'))
    expect(
      screen.getAllByRole('listitem').map(item => item.textContent),
    ).toEqual(['5 gppaid'])
  })

  it("reads the Gamemaster's change as the character, on its player's page, by its label, beneath which nothing is said of rolls", () => {
    expect(briefOf(gm, { status: 'rolling' }).table?.text).toBe(
      'Changing it in your Gamemaster’s game…',
    )
    expect(briefOf(gm, done)).toMatchObject({
      label: 'Remove 5 gp',
      badge: 'use',
      table: { text: 'Changed at the table' },
    })
    expect(
      briefOf(gm, { status: 'failed', reason: 'short' }).table?.text,
    ).toMatch(/^Not changed at the table: /)
    render(
      <RollTray
        rolls={[gm]}
        rolling={false}
        table={{ states: new Map(), available: false, sending: true }}
      />,
    )
    expect(screen.queryByText(/Only you see these rolls/)).toBeNull()
  })
})

/** A recharge's d6, Fire Breath's, which came up as given. */
const recharge = (
  value: number,
  fields: Partial<LocalFormula> = {},
): LocalFormula => ({
  kind: 'formula',
  id: 'f1',
  label: 'Fire Breath recharge',
  total: value,
  healing: false,
  terms: [{ text: '1d6', values: [value], value }],
  recharge: { name: 'Fire Breath' },
  at: 0,
  ...fields,
})

describe('components/character-sheet/roll-tray: damage on its own, recharges and companions, from module 0.36.0', () => {
  const table = (
    states: [string, TableRollState][] = [],
    fields: Partial<TableRolls> = {},
  ): TableRolls => ({
    states: new Map(states),
    available: true,
    sending: true,
    ...fields,
  })

  /** The game's answer to a recharge, as the page keeps it, marked as one. */
  const recharged = (
    total: number,
    outcome: 'success' | 'failure',
  ): TableRollState => ({
    status: 'done',
    visible: true,
    total,
    outcome,
    recharge: true,
  })

  /** Damage made on its own, as the page keeps the game's answer. */
  const ownWay: TableRollState = {
    status: 'done',
    visible: true,
    total: 9,
    alone: true,
  }

  /** The Bat, the second of two, a familiar Thorin summoned, at its own pane. */
  const bat = {
    name: 'Bat 2',
    relation: {
      kind: 'summoned' as const,
      of: 'Thorin',
      from: 'Find Familiar',
    },
    character: 'Thorin',
  }

  const GM = {
    role: 'gm' as const,
    api: '/api/campaigns/c1/characters/a1',
    key: 'gm:c1:a1',
  }

  it.each<[string, number, 'success' | 'failure', string, string]>([
    [
      'recharged',
      5,
      'success',
      'Fire Breath recharged',
      'At the table: 5 · recharged',
    ],
    [
      'didn’t recharge',
      3,
      'failure',
      'Fire Breath didn’t recharge',
      'At the table: 3 · didn’t recharge',
    ],
  ])(
    'says a recharge %s, titled so, and never as a save',
    (_, value, outcome, title, line) => {
      render(
        <RollTray
          rolls={[recharge(value)]}
          rolling={false}
          table={table([['f1', recharged(value, outcome)]])}
        />,
      )

      const status = screen.getByRole('status')
      expect(within(status).getByText(title)).toBeInTheDocument()
      expect(status).toHaveTextContent(line)
      expect(status).not.toHaveTextContent(/Saved|Failed/)
    },
  )

  it('titles a recharge as such until the game says, by its own name', () => {
    render(
      <RollTray
        rolls={[recharge(5)]}
        rolling={false}
        table={table([['f1', { status: 'sending' }]])}
      />,
    )

    expect(
      within(screen.getByRole('status')).getByText('Fire Breath recharge'),
    ).toBeInTheDocument()
  })

  it.each<[string, typeof GM | undefined, string]>([
    [
      "the player's",
      undefined,
      'At the table: 9 · on its own, for your Gamemaster to apply',
    ],
    ["the Gamemaster's", GM, 'At the table: 9 · on its own, for you to apply'],
  ])('says damage went on its own at %s seat', (_, seat, line) => {
    render(
      <TableApiContext value={seat}>
        <RollTray
          rolls={[damage({ total: 9 })]}
          rolling={false}
          table={table([['d1', ownWay]])}
        />
      </TableApiContext>,
    )

    expect(screen.getByRole('status')).toHaveTextContent(line)
  })

  it.each<[string, string]>([
    [
      'legendary',
      'Not made at the table: it has too few legendary actions left',
    ],
    ['charged', 'Not made at the table: it’s charged already'],
    [
      'critical',
      'Not made at the table: that damage can’t be a critical hit’s',
    ],
  ])('says why it was refused %s', (reason, line) => {
    render(
      <RollTray
        rolls={[damage()]}
        rolling={false}
        table={table([['d1', { status: 'refused', reason }]])}
      />,
    )

    expect(screen.getByRole('status')).toHaveTextContent(line)
  })

  it("names a companion and its character where it's no longer one, at its pane, and nowhere else", () => {
    const states = table([['d1', { status: 'refused', reason: 'unknown' }]])
    const { unmount } = render(
      <CreatureContext value={bat}>
        <RollTray rolls={[damage()]} rolling={false} table={states} />
      </CreatureContext>,
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      'Not made at the table: Bat 2 isn’t one of Thorin’s companions in your Gamemaster’s game now',
    )
    unmount()

    render(<RollTray rolls={[damage()]} rolling={false} table={states} />)
    expect(screen.getByRole('status')).toHaveTextContent(
      'Not made at the table: your character in the game can’t make it',
    )
  })

  it('says a companion acts right after its character, at its pane', () => {
    render(
      <CreatureContext value={bat}>
        <RollTray
          rolls={[roll({ label: 'Initiative' })]}
          rolling={false}
          table={table([['r1', { status: 'refused', reason: 'follows' }]])}
        />
      </CreatureContext>,
    )

    expect(screen.getByRole('status')).toHaveTextContent(
      'Not made at the table: it acts right after Thorin in your Gamemaster’s game',
    )
  })

  it("says it in the Gamemaster's words at their seat, at a companion's pane", () => {
    render(
      <TableApiContext value={GM}>
        <CreatureContext value={bat}>
          <RollTray
            rolls={[damage()]}
            rolling={false}
            table={table([['d1', { status: 'refused', reason: 'unknown' }]])}
          />
        </CreatureContext>
      </TableApiContext>,
    )

    expect(screen.getByRole('status')).toHaveTextContent(
      'Not made at the table: Bat 2 isn’t one of Thorin’s companions in your game now',
    )
  })

  it('marks an earlier recharge with what came of it, never a save’s word, and damage on its own as such', async () => {
    const user = userEvent.setup()
    render(
      <RollTray
        rolls={[
          roll({ id: 'latest', at: 3 }),
          recharge(5, { id: 'f1', at: 2 }),
          recharge(2, { id: 'f2', at: 1 }),
          damage({ id: 'd1', total: 9, at: 0 }),
        ]}
        rolling={false}
        table={table([
          ['f1', recharged(5, 'success')],
          ['f2', recharged(2, 'failure')],
          ['d1', ownWay],
        ])}
      />,
    )
    await user.click(screen.getByText(/Earlier rolls/))

    const [first, second, third] = within(
      screen.getByRole('list'),
    ).getAllByRole('listitem')
    expect(first).toHaveTextContent('Fire Breath recharged')
    expect(first).toHaveTextContent('· table 5, recharged')
    expect(second).toHaveTextContent('Fire Breath didn’t recharge')
    expect(second).toHaveTextContent('· table 2, didn’t recharge')
    expect(third).toHaveTextContent('· table 9, on its own')
    for (const item of [first, second]) {
      expect(item).not.toHaveTextContent(/saved|failed/)
    }
  })

  it("reads the Gamemaster's recharge and damage on its own as a companion's, by their kind", () => {
    const views: GmRollView[] = [
      {
        id: 'g1',
        kind: 'recharge',
        label: 'Fire Breath recharge',
        at: '2026-10-23T12:00:00.000Z',
        status: 'done',
        visible: true,
        total: 6,
        outcome: 'success',
      },
      {
        id: 'g2',
        kind: 'itemDamage',
        label: 'Bite damage',
        at: '2026-10-23T11:59:00.000Z',
        status: 'done',
        visible: true,
        total: 7,
      },
    ]
    const { rolls, states } = gmRollsOf(views)
    render(
      <CreatureContext value={bat}>
        <RollTray
          rolls={rolls}
          rolling={false}
          table={{ ...table(), states }}
        />
      </CreatureContext>,
    )

    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('At the table: 6 · recharged')
    expect(status).not.toHaveTextContent(/Saved/)
    const [toastOfRecharge, toastOfBite] = rolls.map(each =>
      briefOf(each, states.get(each.id), 'player', bat),
    )
    expect(toastOfRecharge.table?.text).toBe('At the table: 6 · recharged')
    expect(toastOfBite.table?.text).toBe(
      'At the table: 7 · on its own, for your Gamemaster to apply',
    )
    expect(toastOfBite.badge).toBe('damage')
  })

  it("titles a recharge's toast by what came of it, and says why a companion's wasn't made in its own words", () => {
    expect(briefOf(recharge(5), recharged(5, 'success')).label).toBe(
      'Fire Breath recharged',
    )
    expect(briefOf(recharge(2), recharged(2, 'failure')).label).toBe(
      'Fire Breath didn’t recharge',
    )
    expect(briefOf(recharge(5), { status: 'sending' }).label).toBe(
      'Fire Breath recharge',
    )

    render(
      <CreatureContext value={bat}>
        <RollToasts
          rolls={[damage()]}
          states={new Map([['d1', { status: 'refused', reason: 'unknown' }]])}
          on
        />
      </CreatureContext>,
    )
    expect(screen.getByRole('log', { name: 'Roll results' })).toHaveTextContent(
      'Not made at the table: Bat 2 isn’t one of Thorin’s companions in your Gamemaster’s game now',
    )
  })

  it("names the rolls a companion's at its pane, the player's own at the character's", async () => {
    const user = userEvent.setup()
    const brakka = {
      name: 'Brakka',
      relation: { kind: 'owned' as const, of: 'Thorin' },
      character: 'Thorin',
    }
    const { unmount } = render(
      <CreatureContext value={brakka}>
        <RollTray rolls={[]} rolling={false} />
        <RollsButton rolls={[]} rolling={false} table={table()} />
      </CreatureContext>,
    )
    expect(
      screen.getByRole('region', { name: 'Brakka’s rolls' }),
    ).toBeInTheDocument()
    const button = screen.getByRole('button', { name: 'Brakka’s rolls' })
    expect(button).toHaveAttribute('title', 'Brakka’s rolls')
    await user.click(button)
    expect(
      screen.getByRole('dialog', { name: 'Brakka’s rolls' }),
    ).toBeInTheDocument()
    unmount()

    render(
      <>
        <RollTray rolls={[]} rolling={false} />
        <RollsButton rolls={[]} rolling={false} table={table()} />
      </>,
    )
    expect(
      screen.getByRole('region', { name: 'Your rolls' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Your rolls' })).toHaveAttribute(
      'title',
      'Your rolls',
    )
  })

  it("disables the damage to roll while the pane's rolls are locked", () => {
    const attack = roll({ id: 'a1', label: 'Bite attack' })
    const due: TableRollState = {
      status: 'done',
      visible: true,
      total: 15,
      requestId: 'req-1',
      source: { item: 'bite', activity: 'biteAttack' },
      attack: { outcome: 'hit', critical: false, fumble: false },
      damage: {
        critical: false,
        plannable: true,
        rolls: [
          {
            formula: '1d8 + 3',
            type: 'Piercing',
            dice: [{ faces: 8, number: 1 }],
          },
        ],
      },
    }
    const rollDamage = jest.fn()
    render(
      <RollsLocked value>
        <RollTray
          rolls={[attack]}
          rolling={false}
          table={table([['a1', due]], { rollDamage, modifies: false })}
        />
      </RollsLocked>,
    )

    const button = screen.getByRole('button', { name: 'Roll damage' })
    expect(button).toBeDisabled()
    fireEvent.click(button)
    expect(rollDamage).not.toHaveBeenCalled()
  })
})

const favorited = (op: 'add' | 'remove', label = 'Rope'): LocalUse => ({
  kind: 'use',
  id: `u-${op}`,
  label,
  spell: false,
  favorite: op,
  at: 0,
})

describe('a favorite added or removed, from module 0.37.0', () => {
  const added = favorited('add')
  const removed = favorited('remove', 'Bless')

  it('reads it on its way, then done, as the game says', () => {
    expect(briefOf(added, { status: 'sending' }).table?.text).toBe(
      'Sending to your Gamemaster’s game…',
    )
    expect(briefOf(added, { status: 'rolling' }).table?.text).toBe(
      'Adding it to favorites in your Gamemaster’s game…',
    )
    expect(briefOf(removed, { status: 'rolling' }).table?.text).toBe(
      'Removing it from favorites in your Gamemaster’s game…',
    )
    expect(
      briefOf(added, { status: 'done', visible: true, favorited: true }),
    ).toMatchObject({
      label: 'Rope',
      badge: 'use',
      table: { tone: 'made', text: 'Added to favorites' },
    })
    expect(
      briefOf(removed, { status: 'done', visible: true, favorited: false })
        .table?.text,
    ).toBe('Removed from favorites')
  })

  it.each([
    ['refused', 'moving', 'it’s on its way already'],
    [
      'refused',
      'unavailable',
      'your Gamemaster’s game isn’t taking favorites now',
    ],
    ['failed', 'off', 'your Gamemaster’s game isn’t taking favorites now'],
    ['refused', 'gone', 'it can’t be found in the game any more'],
    ['failed', 'gone', 'it can’t be found in the game any more'],
    ['failed', 'unknown', 'your character in the game can’t make it'],
    ['refused', 'busy', 'too many rolls at once. Wait a moment'],
    ['failed', 'timeout', 'the game took too long'],
    ['failed', 'invalid', 'your Gamemaster’s game couldn’t make it'],
  ] as const)(
    'says why it was %s, %s, in its own words where they differ',
    (status, reason, words) => {
      // Its state keeps that it's a favorite's, as sendFavorite sends it.
      expect(
        briefOf(added, { status, reason, favorite: 'add' }).table?.text,
      ).toBe(`Not added to favorites: ${words}`)
      expect(
        briefOf(removed, { status, reason, favorite: 'remove' }).table?.text,
      ).toBe(`Not removed from favorites: ${words}`)
    },
  )

  it('reads it in the tray under its name, and lists it among the earlier rolls so', async () => {
    const user = userEvent.setup()
    render(
      <RollTray
        rolls={[added, { ...removed, id: 'u-2' }]}
        rolling={false}
        table={{
          states: new Map([
            ['u-add', { status: 'done', visible: true, favorited: true }],
          ]),
          available: true,
          sending: true,
        }}
      />,
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      'RopeAdded to favorites',
    )
    await user.click(screen.getByText('Earlier rolls (1)'))
    expect(
      screen.getAllByRole('listitem').map(item => item.textContent),
    ).toEqual(['Blessremoved from favorites'])
  })
})

const changedEffect = (op: EffectOp, label = 'Bless'): LocalUse => ({
  kind: 'use',
  id: `u-${op}`,
  label,
  spell: false,
  effect: op,
  at: 0,
})

describe('one of the character’s own effects turned off, on or deleted, from module 0.39.0', () => {
  const off = changedEffect('disable')
  const on = changedEffect('enable', 'Shield of Faith')
  const deleted = changedEffect('delete', 'Invisibility')

  it('reads it on its way, then done, by its name, as the game says', () => {
    expect(briefOf(off, { status: 'sending' }).table?.text).toBe(
      'Sending to your Gamemaster’s game…',
    )
    expect(
      [off, on, deleted].map(
        roll => briefOf(roll, { status: 'rolling' }).table?.text,
      ),
    ).toEqual([
      'Turning it off in your Gamemaster’s game…',
      'Turning it on in your Gamemaster’s game…',
      'Deleting it in your Gamemaster’s game…',
    ])
    expect(
      briefOf(off, {
        status: 'done',
        visible: true,
        changed: { id: 'blessed', disabled: true, deleted: false },
      }),
    ).toMatchObject({
      label: 'Bless',
      badge: 'use',
      table: { tone: 'made', text: 'Turned off' },
    })
    expect(
      [on, deleted].map(
        roll => briefOf(roll, { status: 'done', visible: true }).table?.text,
      ),
    ).toEqual(['Turned on', 'Deleted'])
  })

  it.each([
    ['refused', 'moving', 'it’s on its way already'],
    [
      'refused',
      'unavailable',
      'your Gamemaster’s game isn’t taking changes to effects now',
    ],
    [
      'failed',
      'off',
      'your Gamemaster’s game isn’t taking changes to effects now',
    ],
    ['refused', 'effect', 'that effect can’t be changed from here'],
    ['failed', 'effect', 'that effect can’t be changed from here'],
    ['refused', 'gone', 'it can’t be found in the game any more'],
    ['failed', 'gone', 'it can’t be found in the game any more'],
    ['failed', 'cancelled', 'it was called off in the game'],
    ['refused', 'unknown', 'your character in the game can’t make it'],
    ['refused', 'busy', 'too many rolls at once. Wait a moment'],
    ['failed', 'timeout', 'the game took too long'],
    ['failed', 'error', undefined],
    ['refused', 'network', 'Sending Stone couldn’t be reached'],
    ['expired', undefined, 'your Gamemaster’s game didn’t pick it up'],
    ['lost', undefined, 'no answer from your Gamemaster’s game'],
    ['failed', 'invalid', 'your Gamemaster’s game couldn’t make it'],
  ] as const)(
    'says why it was %s, %s, in its own words where they differ',
    (status, reason, words) => {
      const why = words ? `: ${words}` : ''
      // Its state keeps which change it was, as sendEffect sends it.
      expect(
        briefOf(off, { status, reason, effect: 'disable' }).table?.text,
      ).toBe(`Not turned off${why}`)
      expect(
        briefOf(on, { status, reason, effect: 'enable' }).table?.text,
      ).toBe(`Not turned on${why}`)
      expect(
        briefOf(deleted, { status, reason, effect: 'delete' }).table?.text,
      ).toBe(`Not deleted${why}`)
    },
  )

  it('says the game’s own name for it, as the seat reads it', () => {
    expect(
      briefOf(
        off,
        { status: 'refused', reason: 'off', effect: 'disable' },
        'gm',
      ).table?.text,
    ).toBe('Not turned off: your game isn’t taking changes to effects now')
  })

  it('reads it in the tray under its name, and lists it among the earlier rolls in short', async () => {
    const user = userEvent.setup()
    render(
      <RollTray
        rolls={[off, { ...on, id: 'u-2' }, { ...deleted, id: 'u-3' }]}
        rolling={false}
        table={{
          states: new Map([
            ['u-disable', { status: 'done', visible: true, effect: 'disable' }],
          ]),
          available: true,
          sending: true,
        }}
      />,
    )
    expect(screen.getByRole('status')).toHaveTextContent('BlessTurned off')
    await user.click(screen.getByText('Earlier rolls (2)'))
    expect(
      screen.getAllByRole('listitem').map(item => item.textContent),
    ).toEqual(['Shield of Faithturned on', 'Invisibilitydeleted'])
  })
})

const wildShaped = (
  wildShape: NonNullable<LocalUse['wildShape']>,
  id = 'u-ws',
): LocalUse => ({
  kind: 'use',
  id,
  label: 'Wild Shape',
  spell: false,
  wildShape,
  at: 0,
})

describe('Wild Shape from the app, from module 0.40.0', () => {
  const change = wildShaped({
    op: 'transform',
    form: 'Wolf',
    character: 'Elowen',
  })
  const back = wildShaped({
    op: 'revert',
    form: 'Ape',
    character: 'Elowen',
    temp: 5,
  })
  const learned = wildShaped({
    op: 'learn',
    form: 'Owl',
    old: 'Elk',
    character: 'Elowen',
  })
  const WOLF = { id: 'formWolf00000001', name: 'Wolf', uuid: 'Compendium.x' }

  it('reads each on its way, then done, by the form’s name with its article', () => {
    expect(briefOf(change, { status: 'sending' }).table?.text).toBe(
      'Sending to your Gamemaster’s game…',
    )
    expect(
      [change, back, learned].map(
        roll =>
          briefOf(roll, { status: 'rolling', wildShape: roll.wildShape?.op })
            .table?.text,
      ),
    ).toEqual([
      'Changing into a Wolf in your Gamemaster’s game…',
      'Returning to Elowen in your Gamemaster’s game…',
      'Learning an Owl in your Gamemaster’s game…',
    ])
  })

  it('says each as made in the tray, by the names the game gives, and in short among the earlier rolls', async () => {
    const user = userEvent.setup()
    render(
      <RollTray
        rolls={[change, { ...back, id: 'u-2' }, { ...learned, id: 'u-3' }]}
        rolling={false}
        table={{
          states: new Map([
            [
              'u-ws',
              {
                status: 'done',
                visible: true,
                wildShape: 'transform',
                wildShaped: { op: 'transform', form: WOLF, temp: 5, hours: 2 },
              },
            ],
          ]),
          available: true,
          sending: true,
        }}
      />,
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      'Wild ShapeBecame a Wolf',
    )
    await user.click(screen.getByText('Earlier rolls (2)'))
    expect(
      screen.getAllByRole('listitem').map(item => item.textContent),
    ).toEqual(['Wild Shapereturned', 'Wild Shapelearned'])
  })

  it.each([
    [
      'a change',
      change,
      {
        op: 'transform',
        form: WOLF,
        temp: 5,
        hours: 2,
      } as const,
      'Elowen is a Wolf',
      '5 temporary hit points · 2 hours',
    ],
    [
      'a return, with what stays',
      back,
      { op: 'revert', form: { name: 'Ape' } } as const,
      'Elowen is no longer an Ape',
      '5 temporary hit points stay',
    ],
    [
      'a return, with one that stays',
      wildShaped({ op: 'revert', form: 'Wolf', character: 'Elowen', temp: 1 }),
      { op: 'revert', form: { name: 'Wolf' } } as const,
      'Elowen is no longer a Wolf',
      '1 temporary hit point stays',
    ],
    [
      'a return, with none',
      wildShaped({ op: 'revert', form: 'Wolf', character: 'Elowen', temp: 0 }),
      { op: 'revert', form: null } as const,
      'Elowen is no longer a Wolf',
      undefined,
    ],
    [
      'a Beast learned in place of another',
      learned,
      {
        op: 'learn',
        form: { id: 'formOwl', name: 'Owl', uuid: 'Compendium.y' },
        replaced: { id: 'formElk', name: 'Elk' },
      } as const,
      'Elowen knows an Owl in place of an Elk',
      undefined,
    ],
  ])('toasts %s as what the character is now', (_, roll, made, title, line) => {
    const brief = briefOf(roll, {
      status: 'done',
      visible: true,
      wildShape: roll.wildShape?.op,
      wildShaped: made,
    })
    expect(brief).toMatchObject({ label: title, badge: 'use' })
    expect(brief.dice).toBe(line)
    expect(brief.table).toBeUndefined()
  })

  // v0.44 review: an answer naming no id says only that it went, as the tray does.
  it.each([
    ['a change', change],
    ['a return', back],
    ['a Beast learned', learned],
  ])(
    'toasts %s taken with nothing to follow it by as sent, naming no form',
    (_, roll) => {
      const brief = briefOf(roll, { status: 'done', unfollowed: true })

      expect(brief).toMatchObject({
        label: 'Wild Shape',
        badge: 'use',
        table: { tone: 'made', text: 'Sent to your Gamemaster’s game' },
      })
      expect(brief.dice).toBeUndefined()
    },
  )

  it.each([
    ['refused', 'off', 'your Gamemaster’s game isn’t taking Wild Shape now'],
    [
      'refused',
      'unavailable',
      'your Gamemaster’s game isn’t taking Wild Shape now',
    ],
    ['refused', 'form', 'that form can’t be taken now'],
    ['refused', 'full', 'every place for a known form is taken'],
    ['refused', 'swap', 'a known form is replaced only after a Long Rest'],
    ['refused', 'consume', 'no uses of Wild Shape are left'],
    [
      'refused',
      'incapacitated',
      'an Incapacitated character can’t use Wild Shape',
    ],
    ['failed', 'not-shaped', 'your character isn’t in Wild Shape any more'],
    // Midi-QOL's Enforce bonus actions, in a fight, from module 0.41.0 (round 0.41.0 §1.6).
    [
      'failed',
      'bonus-action',
      'your character has already used their Bonus Action',
    ],
    ['refused', 'transformed', 'that form ends in Foundry'],
    ['refused', 'moving', 'it’s on its way already'],
    ['refused', 'gone', 'it can’t be found in the game any more'],
    ['refused', 'busy', 'too many rolls at once. Wait a moment'],
    ['failed', 'timeout', 'the game took too long'],
    ['failed', 'cancelled', 'it was called off in the game'],
    ['refused', 'network', 'Sending Stone couldn’t be reached'],
    ['expired', undefined, 'your Gamemaster’s game didn’t pick it up'],
    ['lost', undefined, 'no answer from your Gamemaster’s game'],
    ['failed', 'invalid', 'your Gamemaster’s game couldn’t make it'],
  ] as const)(
    'says why a change was %s, %s, in its own words where they differ',
    (status, reason, words) => {
      expect(
        briefOf(change, { status, reason, wildShape: 'transform' }).table?.text,
      ).toBe(`Didn’t change: ${words}`)
      expect(
        briefOf(back, { status, reason, wildShape: 'revert' }).table?.text,
      ).toBe(`Didn’t return: ${words}`)
    },
  )

  it('says a Beast that can’t be learned in its own words, and a replace of the form she’s in', () => {
    expect(
      briefOf(learned, {
        status: 'refused',
        reason: 'form',
        wildShape: 'learn',
      }).table?.text,
    ).toBe('Not learned: that Beast can’t be learned now')
    expect(
      briefOf(learned, {
        status: 'refused',
        reason: 'shaped',
        wildShape: 'learn',
      }).table?.text,
    ).toBe('Not learned: the form your character is in now can’t be replaced')
  })

  it('says the game’s own name for it, as the seat reads it', () => {
    expect(
      briefOf(
        change,
        { status: 'refused', reason: 'off', wildShape: 'transform' },
        'gm',
      ).table?.text,
    ).toBe('Didn’t change: your game isn’t taking Wild Shape now')
  })
})

describe('a favorite, an effect, a removal and a move while transformed, from module 0.40.0', () => {
  it('says each waits until the character is back, in its own words', () => {
    const waits = 'that waits until your character is back in their own form'
    expect(
      briefOf(favorited('add'), {
        status: 'refused',
        reason: 'shaped',
        favorite: 'add',
      }).table?.text,
    ).toBe(`Not added to favorites: ${waits}`)
    expect(
      briefOf(changedEffect('disable'), {
        status: 'refused',
        reason: 'shaped',
        effect: 'disable',
      }).table?.text,
    ).toBe(`Not turned off: ${waits}`)
    expect(
      briefOf(removed(), {
        status: 'refused',
        reason: 'shaped',
        move: {
          verb: 'remove',
          things: '2 Potion of Healing',
          other: 'Thorin',
        },
      }).table?.text,
    ).toBe(`Not removed: ${waits}`)
  })

  it('says a move can’t be made by or for a transformed character, either end', () => {
    const words =
      'a transformed character can’t give or take until back in their own form'
    expect(
      briefOf(moved(), {
        status: 'refused',
        reason: 'shaped',
        move: {
          verb: 'give',
          things: '2 Potion of Healing',
          other: 'The Iron Company',
        },
      }).table?.text,
    ).toBe(`Not given: ${words}`)
    expect(
      briefOf(moved({ verb: 'take' }), {
        status: 'refused',
        reason: 'shaped',
        move: {
          verb: 'take',
          things: '2 Potion of Healing',
          other: 'The Iron Company',
        },
      }).table?.text,
    ).toBe(`Not taken: ${words}`)
  })
})

describe('components/character-sheet/roll-tray: what damage on its own spent, from module 0.41.0 (round 0.41.0 §2.4.4)', () => {
  const table = (states: [string, TableRollState][]): TableRolls => ({
    states: new Map(states),
    available: true,
    sending: true,
  })

  /** Damage on its own made, as the page keeps the game's answer: spending as asked, if at all. */
  const made = (fields: Partial<TableRollState> = {}): TableRollState => ({
    status: 'done',
    visible: true,
    total: 14,
    alone: true,
    ...fields,
  })

  const GM = {
    role: 'gm' as const,
    api: '/api/campaigns/c1/characters/a1',
    key: 'gm:c1:a1',
  }

  it.each<[string, Partial<TableRollState>, string]>([
    [
      'a spell slot',
      { consumes: true, aloneSpent: ['slot'] },
      'At the table: 14 · on its own, for your Gamemaster to apply; spell slot spent',
    ],
    [
      'a spell slot and a use',
      { consumes: true, aloneSpent: ['slot', 'uses'] },
      'At the table: 14 · on its own, for your Gamemaster to apply; spell slot and use spent',
    ],
    [
      'nothing, where nothing was left by then',
      { consumes: true, aloneSpent: [] },
      'At the table: 14 · on its own, for your Gamemaster to apply; nothing spent',
    ],
    [
      'a spell slot, concentration begun',
      { consumes: true, aloneSpent: ['slot'], concentrating: true },
      'At the table: 14 · on its own, for your Gamemaster to apply; spell slot spent; concentrating',
    ],
    [
      'an arrow fired',
      { consumes: true, aloneSpent: ['ammunition'] },
      'At the table: 14 · on its own, for your Gamemaster to apply; ammunition spent',
    ],
    [
      'returning ammunition, which comes back',
      { consumes: true, aloneSpent: [] },
      'At the table: 14 · on its own, for your Gamemaster to apply; nothing spent',
    ],
    [
      'a weapon thrown, and a use',
      { consumes: true, aloneSpent: ['uses', 'thrown'] },
      'At the table: 14 · on its own, for your Gamemaster to apply; use and thrown weapon spent',
    ],
    [
      'nothing, where it didn’t ask to spend',
      {},
      'At the table: 14 · on its own, for your Gamemaster to apply',
    ],
  ])('says what was spent: %s', (_, fields, line) => {
    render(
      <RollTray
        rolls={[damage({ total: 14 })]}
        rolling={false}
        table={table([['d1', made(fields)]])}
      />,
    )

    const status = screen.getByRole('status')
    expect(status).toHaveTextContent(line)
    // Said last, after the outcome, nothing following it.
    expect(status.textContent).toMatch(new RegExp(`${line.split('· ', 2)[1]}$`))
  })

  it('says nothing of spending until the game says what it spent', () => {
    render(
      <RollTray
        rolls={[damage({ total: 14 })]}
        rolling={false}
        table={table([['d1', made({ consumes: true })]])}
      />,
    )

    expect(screen.getByRole('status')).not.toHaveTextContent(/spent/)
  })

  it('says it in the Gamemaster’s words at their seat, and in the toast, the short line unchanged', async () => {
    const user = userEvent.setup()
    const states = table([
      [
        'd1',
        made({ consumes: true, aloneSpent: ['slot'], concentrating: true }),
      ],
    ])
    render(
      <TableApiContext value={GM}>
        <RollTray
          rolls={[
            roll({ id: 'latest', at: 1 }),
            damage({ id: 'd1', total: 14, at: 0 }),
          ]}
          rolling={false}
          table={states}
        />
      </TableApiContext>,
    )
    await user.click(screen.getByText(/Earlier rolls/))
    const [earlier] = within(screen.getByRole('list')).getAllByRole('listitem')
    // The short line, as ever.
    expect(earlier).toHaveTextContent('· table 14, on its own')
    expect(earlier).not.toHaveTextContent(/spent/)

    expect(
      briefOf(damage({ total: 14 }), states.states.get('d1'), 'gm').table?.text,
    ).toBe(
      'At the table: 14 · on its own, for you to apply; spell slot spent; concentrating',
    )
  })
})

/** The table's way with each roll, by its id. */
const followed = (states: [string, TableRollState][] = []): TableRolls => ({
  states: new Map(states),
  available: true,
  sending: true,
})
describe('components/character-sheet/roll-tray, the dice effects add, from module 0.42.0', () => {
  /** A Dexterity save typed in against DC 15, its own +1d4, then Bless's d4 and Bane's. */
  const blessed = roll({
    id: 's1',
    label: 'Dexterity saving throw',
    modifier: 1,
    d20s: [13],
    natural: 13,
    total: 18,
    dc: 15,
    described: true,
    typed: true,
    extras: [
      { text: '+1d4', values: [2], value: 2 },
      { text: 'Bless +1d4', values: [3], value: 3 },
      { text: 'Bane −1d4', values: [1], value: -1 },
    ],
    effectDice: [
      { faces: 4, sign: 1, results: [3] },
      { faces: 4, sign: -1, results: [1] },
    ],
  })
  /** The same, Bless's skipped for the game to roll, so short of its DC here. */
  const skipped = roll({
    ...blessed,
    total: 14,
    extras: [blessed.extras[0], blessed.extras[2]],
    effectDice: [{ faces: 4, sign: -1, results: [1] }],
    skipped: true,
  })

  it("shows a typed check's dice of effects after the player's own, by name, each with what it came to", async () => {
    const user = userEvent.setup()
    const { unmount } = render(
      <RollTray
        rolls={[blessed, roll({ id: 'r0' })]}
        rolling={false}
        table={followed([['s1', { status: 'done', visible: true, total: 18 }]])}
      />,
    )

    expect(screen.getByRole('status')).toHaveTextContent(
      'd20 13 +1 +1d4 (2) Bless +1d4 (3) Bane −1d4 (1) · DC 15',
    )
    expect(latestTotal()).toHaveTextContent('18')
    unmount()

    // Among the earlier rolls, each by its value, the effects' last.
    render(<RollTray rolls={[roll({ id: 'r9' }), blessed]} rolling={false} />)
    await user.click(screen.getByText('Earlier rolls (1)'))
    expect(screen.getByRole('listitem')).toHaveTextContent(
      /^Dexterity saving throw13 \+1 \+2 \+3 −1 = 18/,
    )
  })

  it('says neither saved nor failed by itself where a die was skipped, the game not making it', () => {
    const { rerender } = render(
      <RollTray
        rolls={[skipped]}
        rolling={false}
        table={followed([['s1', { status: 'refused', reason: 'gone' }]])}
      />,
    )

    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('d20 13 +1 +1d4 (2) Bane −1d4 (1) · DC 15')
    expect(status).not.toHaveTextContent(/Saved|Failed/)
    expect(status).toHaveTextContent(
      'Not made at the table: it can’t be found in the game any more',
    )

    // Nor where it wasn't sent at all; but as ever with none skipped.
    rerender(<RollTray rolls={[skipped]} rolling={false} />)
    expect(screen.getByRole('status')).not.toHaveTextContent(/Saved|Failed/)
    rerender(
      <RollTray rolls={[{ ...skipped, skipped: undefined }]} rolling={false} />,
    )
    expect(screen.getByRole('status')).toHaveTextContent('· DC 15 · Failed')
  })

  it("says the game's verdict where it made one with a die skipped", () => {
    render(
      <RollTray
        rolls={[skipped]}
        rolling={false}
        table={followed([['s1', { status: 'done', visible: true, total: 16 }]])}
      />,
    )

    expect(screen.getByRole('status')).toHaveTextContent(
      'At the table: 16 · Saved',
    )
  })

  it('colours a toast by no verdict of its own where a die was skipped', () => {
    expect(briefOf(skipped).accent).toBe('primary')
    expect(briefOf(skipped).dice).not.toMatch(/Saved|Failed/)
    expect(briefOf({ ...skipped, skipped: undefined }).accent).toBe('ruby')
    expect(briefOf({ ...skipped, skipped: undefined }).dice).toMatch(
      / · Failed$/,
    )
  })
})

describe('components/character-sheet/roll-tray, a die offered and spent, from module 0.42.1', () => {
  /** Thorin's Inspired, which Vex's Bardic Inspiration put on him. */
  const INSPIRED: SheetEffect = {
    id: 'inspired',
    name: 'Inspired',
    img: null,
    source: 'Vex',
    duration: '1 Hour',
    disabled: false,
    ops: ['disable', 'delete'],
    text: null,
  }
  /** A Strength save against DC 15, Bardic Inspiration's d6 added, as the roller keeps it. */
  const inspired = roll({
    id: 's1',
    label: 'Strength saving throw',
    modifier: 2,
    d20s: [9],
    natural: 9,
    total: 16,
    dc: 15,
    described: true,
    typed: true,
    extras: [{ text: 'Bardic Inspiration +1d6', values: [5], value: 5 }],
    spends: [
      { effect: 'inspired', name: 'Inspired', offer: 'Bardic Inspiration' },
    ],
  })

  /** The pane's effect controls, as they'd say Inspired is: gone, being removed, or neither. */
  const controls = (
    now: 'gone' | 'removing' | 'removable' | 'kept',
  ): Effects => ({
    ...NO_EFFECTS,
    effectOf: id =>
      now === 'gone' || id !== INSPIRED.id ? undefined : INSPIRED,
    choiceFor: () =>
      now === 'kept'
        ? undefined
        : {
            ops: ['disable', 'delete'],
            waiting: now === 'removing',
            choose: () => {},
          },
  })

  const tray = (
    now: Parameters<typeof controls>[0],
    state?: TableRollState,
  ) => (
    <Effecting value={controls(now)}>
      <RollTray
        rolls={[inspired]}
        rolling={false}
        table={followed(state ? [['s1', state]] : [])}
      />
    </Effecting>
  )

  it.each<[string, Parameters<typeof controls>[0], string]>([
    ['gone', 'gone', 'Bardic Inspiration spent: Inspired removed.'],
    [
      'being removed',
      'removing',
      'Bardic Inspiration spent: removing Inspired…',
    ],
    [
      'on the sheet, the player not to remove it',
      'kept',
      'Bardic Inspiration spent. Ask your Gamemaster to remove Inspired.',
    ],
  ])(
    'says, once the game has made the roll, what became of the effect it spent: %s',
    (_, now, words) => {
      const { rerender } = render(tray(now, { status: 'rolling' }))
      expect(screen.getByRole('status')).not.toHaveTextContent(/spent/)

      rerender(tray(now, { status: 'done', visible: true, total: 16 }))

      const line = within(screen.getByRole('status')).getByText(words)
      expect(line).toHaveClass('text-sm', 'text-text-secondary')
      // At the foot of the roll, after the way to the game.
      expect(screen.getByRole('status')).toHaveTextContent(
        new RegExp(`At the table: 16.*${words.replace('.', String.raw`\.`)}$`),
      )
    },
  )

  it.each<TableRollState>([
    { status: 'refused', reason: 'gone' },
    { status: 'failed', reason: 'gremlins' },
    { status: 'sending' },
  ])('says nothing spent of a roll not made: $status', state => {
    render(tray('removable', state))

    expect(screen.getByRole('status')).not.toHaveTextContent(/spent/)
  })

  // v0.44 review: one whose answer named no id may not be made, so its effect is left as it is.
  it('says nothing spent of a roll taken with nothing to follow it by', () => {
    render(tray('removable', { status: 'done', unfollowed: true }))

    expect(screen.getByRole('status')).toHaveTextContent(
      'Sent to your Gamemaster’s game',
    )
    expect(screen.getByRole('status')).not.toHaveTextContent(/spent/)
  })

  it('names the die by what offered it among the dice, and says its verdict, the offer skipping nothing', () => {
    render(
      <Effecting value={controls('removable')}>
        <RollTray rolls={[inspired]} rolling={false} />
      </Effecting>,
    )

    expect(screen.getByRole('status')).toHaveTextContent(
      'd20 9 +2 Bardic Inspiration +1d6 (5) · DC 15 · Saved',
    )
    expect(briefOf(inspired).dice).toMatch(
      /Bardic Inspiration \+1d6 \(5\) · DC 15 · Saved$/,
    )
  })
})

/** A spell slot spent or restored from the dots (module 0.42.1). */
const slotted = (
  slot: 'spend' | 'restore',
  label = '1st-level spell slot',
): LocalUse => ({
  kind: 'use',
  id: `u-${slot}`,
  label,
  spell: false,
  slot,
  at: 0,
})

/** A spell slot the Gamemaster's page spent or restored, as the player's view tells it. */
const slotView = (
  fields: Partial<GmRollView> = {},
  slotOp?: 'spend' | 'restore',
): GmRollView => ({
  id: `req-${slotOp}`,
  kind: 'spellSlot',
  status: 'done',
  visible: true,
  label: '2nd-level spell slot',
  at: '2026-10-29T03:00:00.000Z',
  ...(slotOp && { slotOp }),
  ...fields,
})
/** Each in brief, as its toast says it, each by an id of its own. */
const slotBriefs = (views: GmRollView[]) => {
  const { rolls, states } = gmRollsOf(
    views.map((each, index) => ({ ...each, id: `req-${index}` })),
  )
  return rolls.map(each => briefOf(each, states.get(each.id)))
}

describe('a spell slot spent or restored from the dots, from module 0.42.1 (round 0.42.1 §U.1.2)', () => {
  const spent = slotted('spend')
  const restored = slotted('restore', 'Pact slot (3rd level)')
  const done: TableRollState = { status: 'done', visible: true, rolls: [] }

  it('reads it on its way, then done, under the slot’s name', () => {
    expect(briefOf(spent, { status: 'sending' }).table?.text).toBe(
      'Sending to your Gamemaster’s game…',
    )
    expect(
      briefOf(spent, { status: 'rolling', spellSlot: 'spend' }).table?.text,
    ).toBe('Spending it in your Gamemaster’s game…')
    expect(
      briefOf(restored, { status: 'rolling', spellSlot: 'restore' }).table
        ?.text,
    ).toBe('Restoring it in your Gamemaster’s game…')
    expect(briefOf(spent, { ...done, spellSlot: 'spend' })).toMatchObject({
      label: '1st-level spell slot',
      badge: 'use',
      table: { tone: 'made', text: 'Spent at the table' },
    })
    expect(briefOf(restored, { ...done, spellSlot: 'restore' })).toMatchObject({
      label: 'Pact slot (3rd level)',
      table: { tone: 'made', text: 'Restored at the table' },
    })
  })

  it.each([
    ['refused', 'slots', 'none is left'],
    ['failed', 'slots', 'none is left'],
    ['refused', 'full', 'none is used'],
    ['failed', 'full', 'none is used'],
    ['refused', 'slot', 'there are no such spell slots'],
    ['failed', 'slot', 'there are no such spell slots'],
    ['refused', 'changed', 'the slots changed in Foundry; look again'],
    ['failed', 'changed', 'the slots changed in Foundry; look again'],
    [
      'failed',
      'shaped',
      'that waits until your character is back in their own form',
    ],
    ['refused', 'unavailable', 'your Gamemaster’s game isn’t taking rolls now'],
    ['refused', 'busy', 'too many rolls at once. Wait a moment'],
    ['failed', 'attacks-off', 'your Gamemaster’s game isn’t taking attacks'],
    ['failed', 'unknown', 'your character in the game can’t make it'],
  ] as const)(
    'says why it was %s, %s, in the slots’ own words where they differ',
    (status, reason, words) => {
      expect(
        briefOf(spent, { status, reason, spellSlot: 'spend' }).table?.text,
      ).toBe(`Not spent at the table: ${words}`)
      expect(
        briefOf(restored, { status, reason, spellSlot: 'restore' }).table?.text,
      ).toBe(`Not restored at the table: ${words}`)
    },
  )

  it('reads it in the tray, and lists it among the earlier rolls by what became of it', async () => {
    const user = userEvent.setup()
    render(
      <RollTray
        rolls={[spent, restored]}
        rolling={false}
        table={{
          states: new Map([['u-spend', { ...done, spellSlot: 'spend' }]]),
          available: true,
          sending: true,
        }}
      />,
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      '1st-level spell slotSpent at the table',
    )
    await user.click(screen.getByText('Earlier rolls (1)'))
    expect(
      screen.getAllByRole('listitem').map(item => item.textContent),
    ).toEqual(['Pact slot (3rd level)restored'])
  })

  it('reads the short word of each', () => {
    render(
      <RollTray
        rolls={[slotted('restore', 'Later'), spent]}
        rolling={false}
        table={{ states: new Map(), available: true, sending: true }}
      />,
    )
    act(() => screen.getByText('Earlier rolls (1)').click())
    expect(screen.getByRole('listitem')).toHaveTextContent(
      '1st-level spell slotspent',
    )
  })

  describe("the Gamemaster's on the player's page", () => {
    it('says Spending or Restoring, then Spent or Restored, by what their page asked', () => {
      expect(
        slotBriefs([
          slotView({ status: 'rolling' }, 'spend'),
          slotView({ status: 'rolling' }, 'restore'),
          slotView({}, 'spend'),
          slotView({}, 'restore'),
        ]).map(({ label, badge, table }) => [label, badge, table?.text]),
      ).toEqual([
        [
          '2nd-level spell slot',
          'use',
          'Spending it in your Gamemaster’s game…',
        ],
        [
          '2nd-level spell slot',
          'use',
          'Restoring it in your Gamemaster’s game…',
        ],
        ['2nd-level spell slot', 'use', 'Spent at the table'],
        ['2nd-level spell slot', 'use', 'Restored at the table'],
      ])
      // One whose page didn't say which, as none does, says only that it changed.
      expect(slotBriefs([slotView()])[0].table?.text).toBe(
        'Changed at the table',
      )
    })

    it('says why one was refused in the slots’ own words', () => {
      expect(
        slotBriefs([
          slotView({ status: 'failed', reason: 'full' }, 'restore'),
          slotView({ status: 'failed', reason: 'slots' }, 'spend'),
          slotView({ status: 'failed', reason: 'changed' }, 'spend'),
          slotView({ status: 'failed', reason: 'slot' }, 'spend'),
          slotView({ status: 'failed', reason: 'attacks-off' }, 'spend'),
        ]).map(({ table }) => table?.text),
      ).toEqual([
        'Not restored at the table: none is used',
        'Not spent at the table: none is left',
        'Not spent at the table: the slots changed in Foundry; look again',
        'Not spent at the table: there are no such spell slots',
        'Not spent at the table: your Gamemaster’s game isn’t taking attacks',
      ])
    })
  })
})

const prepared = (
  op: 'prepare' | 'unprepare',
  label = 'Witch Bolt',
): LocalUse => ({
  kind: 'use',
  id: `u-${op}`,
  label,
  spell: false,
  prepare: op,
  at: 0,
})

describe('a spell prepared or unprepared, from module 0.42.1 (round 0.42.1 §P.1.3)', () => {
  const preparing = prepared('prepare')
  const unpreparing = prepared('unprepare', 'Bless')

  it('reads it on its way, then made, as the game says', () => {
    expect(briefOf(preparing, { status: 'sending' }).table?.text).toBe(
      'Sending to your Gamemaster’s game…',
    )
    expect(briefOf(preparing, { status: 'rolling' }).table?.text).toBe(
      'Preparing it in your Gamemaster’s game…',
    )
    expect(briefOf(unpreparing, { status: 'rolling' }).table?.text).toBe(
      'Unpreparing it in your Gamemaster’s game…',
    )
    expect(
      briefOf(preparing, { status: 'done', visible: true, prepare: 'prepare' }),
    ).toMatchObject({
      label: 'Witch Bolt',
      badge: 'use',
      table: { tone: 'made', text: 'Prepared' },
    })
    expect(
      briefOf(unpreparing, { status: 'done', visible: true }).table?.text,
    ).toBe('Unprepared')
  })

  it.each([
    [
      'refused',
      'prepare',
      'that spell can’t be prepared or unprepared from here',
    ],
    [
      'refused',
      'unavailable',
      'your Gamemaster’s game isn’t taking changes to prepared spells now',
    ],
    [
      'failed',
      'off',
      'your Gamemaster’s game isn’t taking changes to prepared spells now',
    ],
    [
      'failed',
      'attacks-off',
      'your Gamemaster’s game isn’t taking changes to prepared spells now',
    ],
    ['refused', 'busy', 'too many rolls at once. Wait a moment'],
    ['refused', 'gone', 'it can’t be found in the game any more'],
    [
      'refused',
      'shaped',
      'that waits until your character is back in their own form',
    ],
    ['failed', 'cancelled', 'it was called off in the game'],
    ['failed', 'invalid', 'your Gamemaster’s game couldn’t make it'],
  ] as const)(
    'says why it was %s, %s, in its own words where they differ',
    (status, reason, words) => {
      // Its state keeps that it's a spell prepared, as sendPrepare sends it.
      expect(
        briefOf(preparing, { status, reason, prepare: 'prepare' }).table?.text,
      ).toBe(`Couldn’t prepare it: ${words}`)
      expect(
        briefOf(unpreparing, { status, reason, prepare: 'unprepare' }).table
          ?.text,
      ).toBe(`Couldn’t unprepare it: ${words}`)
    },
  )

  it('says the game’s own name for it at the Gamemaster’s view, as a seat reads it', () => {
    expect(
      briefOf(
        preparing,
        { status: 'refused', reason: 'unavailable', prepare: 'prepare' },
        'gm',
      ).table?.text,
    ).toBe(
      'Couldn’t prepare it: your game isn’t taking changes to prepared spells now',
    )
  })

  it('reads it in the tray under the spell’s name, and lists it among the earlier rolls so', async () => {
    const user = userEvent.setup()
    render(
      <RollTray
        rolls={[preparing, unpreparing]}
        rolling={false}
        table={{
          states: new Map([
            [
              'u-prepare',
              { status: 'done', visible: true, prepare: 'prepare' },
            ],
          ]),
          available: true,
          sending: true,
        }}
      />,
    )
    expect(screen.getByRole('status')).toHaveTextContent('Witch BoltPrepared')
    await user.click(screen.getByText('Earlier rolls (1)'))
    expect(
      screen.getAllByRole('listitem').map(item => item.textContent),
    ).toEqual(['Blessunprepared'])
  })
})

/**
 * A dice ask's answer, as the tray keeps it: typed, or left to the game. Wild Sparks' die more,
 * unless another ask is named.
 */
const answered = (values?: number[][], ask = sparksAgain()): LocalFormula => ({
  kind: 'formula',
  id: 'a1',
  at: 0,
  ...answeredRoll(ask, values),
})

describe('components/character-sheet/roll-tray, a die thrown again, answered, from module 0.44.0', () => {
  // The game's total of the roll its ask lists: the whole 1d6x, the typed 6 and this die.
  const made = tableOf([['a1', { status: 'done', visible: true, total: 9 }]])

  it('shows the die typed, added to its roll, never that roll’s total as its own', async () => {
    const user = userEvent.setup()
    const typed = answered([[3]])
    const { rerender } = render(
      <RollTray rolls={[typed]} rolling={false} table={made} />,
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      /^3Wild Sparks: Burst1d6 \(3\)Added to its roll at the table$/,
    )
    expect(briefOf(typed, made.states.get('a1'))).toMatchObject({
      total: 3,
      table: { tone: 'made', text: 'Added to its roll at the table' },
    })

    rerender(
      <RollTray
        rolls={[roll({ id: 'r2' }), typed]}
        rolling={false}
        table={made}
      />,
    )
    await user.click(screen.getByText('Earlier rolls (1)'))
    expect(screen.getByRole('listitem')).toHaveTextContent(
      /^Wild Sparks: Burst3 = 3· added to its roll$/,
    )
  })

  it('says a die rerolled takes the place of the die it rerolls, never that it was added to its roll', async () => {
    const user = userEvent.setup()
    const rerolled = answered(
      [[4]],
      sparksAgain({
        label: 'Greatsword',
        again: 'reroll',
        rolls: [{ formula: '2d6r<=2', terms: [{ faces: 6, number: 1 }] }],
      }),
    )
    const { rerender } = render(
      <RollTray rolls={[rerolled]} rolling={false} table={made} />,
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      /^4Greatsword1d6 \(4\)In place of the die rerolled at the table$/,
    )
    expect(briefOf(rerolled, made.states.get('a1'))).toMatchObject({
      total: 4,
      table: {
        tone: 'made',
        text: 'In place of the die rerolled at the table',
      },
    })

    rerender(
      <RollTray
        rolls={[roll({ id: 'r2' }), rerolled]}
        rolling={false}
        table={made}
      />,
    )
    await user.click(screen.getByText('Earlier rolls (1)'))
    expect(screen.getByRole('listitem')).toHaveTextContent(
      /^Greatsword4 = 4· in place of the die rerolled$/,
    )
  })

  it('shows no number for a die left to the game', async () => {
    const user = userEvent.setup()
    const left = answered()
    const { rerender } = render(
      <RollTray rolls={[left]} rolling={false} table={made} />,
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      /^\?Wild Sparks: Burst1d6, left to the gameAdded to its roll at the table$/,
    )

    rerender(
      <RollTray
        rolls={[roll({ id: 'r2' }), left]}
        rolling={false}
        table={made}
      />,
    )
    await user.click(screen.getByText('Earlier rolls (1)'))
    expect(screen.getByRole('listitem')).toHaveTextContent(
      /^Wild Sparks: Burstleft to the game· added to its roll$/,
    )
  })
})

describe('components/character-sheet/roll-tray, the dice the game asked for, left to it, from module 0.44.0', () => {
  // Ice Knife's 3d6 cold and 1d4 + 1d6 fire.
  const ask = twoRollsAsk()
  const rolling = tableOf([['a1', { status: 'rolling', visible: true }]])
  const made = tableOf([['a1', { status: 'done', visible: true, total: 17 }]])

  it.each([
    ['every die', undefined, 'left to the game'],
    ['the 1d4', [[1, 6, 3], [], [5]], '10 +5, the rest left to the game'],
  ])(
    'shows no number for %s left to the game, nor a total of its own until the game says',
    (_, values, dice) => {
      const left = answered(values, ask)
      const { rerender } = render(
        <RollTray rolls={[left]} rolling={false} table={rolling} />,
      )
      expect(latestTotal()).toHaveTextContent(/^…$/)
      expect(briefOf(left, rolling.states.get('a1'))).toMatchObject({
        total: '…',
        dice,
      })

      rerender(<RollTray rolls={[left]} rolling={false} table={made} />)
      expect(latestTotal()).toHaveTextContent(/^17$/)
    },
  )

  it.each([
    ['every die', undefined, 'left to the game'],
    ['the 1d4', [[1, 6, 3], [], [5]], '10 +5, the rest left to the game'],
  ])(
    'shows among the earlier rolls %s left to the game with no number, and the table’s total',
    async (_, values, dice) => {
      const user = userEvent.setup()
      render(
        <RollTray
          rolls={[roll({ id: 'r2' }), answered(values, ask)]}
          rolling={false}
          table={made}
        />,
      )
      await user.click(screen.getByText('Earlier rolls (1)'))
      expect(screen.getByRole('listitem')).toHaveTextContent(
        `Ice Knife: Shard Explosion${dice}· table 17`,
        { normalizeWhitespace: true },
      )
    },
  )
})
