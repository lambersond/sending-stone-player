import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CharacterPane } from '../components/character-pane/character-pane'
import { CAST_OFF_KEY, NO_SLOTS_LEFT } from '../constants'
import { TOASTS_KEY } from '@/features/rolling/utils/roll-toasts'
import { chromaticOrb } from '@/mocks/alone'
import { activityOf, dealing, spellOf } from '@/mocks/later-rolls'
import {
  burningHandsAction,
  characterSheet,
  chargingSheet,
  counted,
  sheetAction,
  sheetSpell,
  utilityUse,
} from '@/mocks/sending-stone'
import { spellAction } from '@/utils/sheet-actions'
import { toTableSheet } from '@/utils/table-view'
import type { RollFeature } from '@/types/roll'
import type { CharacterSheet } from '@/types/sending-stone'

/*
 * A slot given back, from module 0.61.0 (item 144): Ember's Font of Magic, from its row to the use
 * sent with the slot chosen, each of her levels named with what it costs in Sorcery Points. And
 * "Turn off Cast with no slots left" (item 139): a spell with none left greyed, its damage sent on
 * its own with nothing spent; and one cast higher, its own level spent, asked first.
 */

// Without WebGL the renderer is never ready, so rolls resolve at once, without dice.
jest.mock(
  '@lambersond/3d-dice-react',
  () => jest.requireActual('@/mocks/dice-renderer').NO_DICE_RENDERER,
)

const GAME = 'https://my-game.forge-vtt.com'

/** The game, which takes each request and never answers it: everything posted, in order. */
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
      json: async () => ({ id, status: 'pending' }),
    } as Response
  }) as typeof fetch
  return posted
}

/** Ember's sheet, sending uses to the table. */
const renderEmber = (sheet: CharacterSheet = chargingSheet()) =>
  render(
    <CharacterPane
      characterId='char-ember'
      name='Ember'
      sheet={toTableSheet(sheet, GAME)}
      rollsToTable={['use']}
    />,
  )

/** Ember's sheet with only so many Sorcery Points left, her feature's count and her action's. */
const withPoints = (left: number) => {
  const sheet = chargingSheet()
  const sorcery = counted(left, 20, { item: 'sorcery' })
  sheet.features[0].features[0].uses = sorcery
  sheet.actions[0].actions[0].uses = sorcery
  return sheet
}

/** Font of Magic's picker, opened from its row's Use. */
const openFont = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole('tab', { name: /^Actions/ }))
  const row = screen
    .getByRole('button', { name: 'Use Font of Magic' })
    .closest('li')!
  expect(row).toHaveTextContent('Regains a spell slot')
  await user.click(
    within(row).getByRole('button', { name: 'Use Font of Magic' }),
  )
  const picker = screen.getByRole('dialog', { name: 'Font of Magic' })
  return {
    picker,
    slots: within(picker).getByRole('radiogroup', { name: 'Slot to regain' }),
  }
}

/** Her chips' names that are greyed, and that are chosen. */
const greyedAndChosen = (slots: HTMLElement) => {
  const chips = within(slots).getAllByRole('radio')
  const named = (of: HTMLElement[]) =>
    of.map(chip => chip.getAttribute('aria-label'))
  return {
    greyed: named(chips.filter(chip => chip.matches(':disabled'))),
    chosen: named(
      chips.filter(chip => chip.getAttribute('aria-checked') === 'true'),
    ),
  }
}

beforeEach(() => {
  globalThis.localStorage.clear()
  globalThis.localStorage.setItem(TOASTS_KEY, 'off')
})

describe('a slot given back, from module 0.61.0', () => {
  it('gives back the slot chosen for Font of Magic, each level with its cost', async () => {
    const user = userEvent.setup()
    const posted = answering()
    renderEmber()

    const { picker, slots } = await openFont(user)
    const chips = within(slots).getAllByRole('radio')
    expect(chips.map(chip => chip.getAttribute('aria-label'))).toEqual([
      '1st Level, full, costs 2',
      '2nd Level, costs 3',
      '3rd Level, costs 5',
    ])
    expect(chips.map(chip => chip.textContent)).toEqual([
      '1st · full · costs 2',
      '2nd · costs 3',
      '3rd · costs 5',
    ])
    // Her lowest with a slot used that her 8 points pay for; a full one may still be chosen.
    expect(chips[1]).toBeChecked()
    for (const chip of chips) expect(chip).toBeEnabled()

    await user.click(chips[2])
    await user.click(within(picker).getByRole('button', { name: 'Use' }))
    expect(posted).toHaveLength(1)
    expect(posted[0]).toMatchObject({
      kind: 'use',
      item: 'fontOfMagic',
      activity: 'fmRegain',
      targets: [],
      slot: 'spell3',
    })
  })

  it.each([
    {
      left: 4,
      greyed: ['3rd Level, costs 5'],
      chosen: '2nd Level, costs 3',
      slot: 'spell2',
    },
    // Her only level she can pay for is full, and is chosen all the same.
    {
      left: 2,
      greyed: ['2nd Level, costs 3', '3rd Level, costs 5'],
      chosen: '1st Level, full, costs 2',
      slot: 'spell1',
    },
  ])(
    'with $left Sorcery Points left, greys $greyed and gives back $slot',
    async ({ left, greyed, chosen, slot }) => {
      const user = userEvent.setup()
      const posted = answering()
      renderEmber(withPoints(left))

      const { picker, slots } = await openFont(user)
      expect(greyedAndChosen(slots)).toEqual({ greyed, chosen: [chosen] })

      await user.click(within(picker).getByRole('button', { name: 'Use' }))
      expect(posted[0]).toMatchObject({ kind: 'use', slot })
    },
  )

  it('chooses none and holds Use where her points pay for no level', async () => {
    const user = userEvent.setup()
    const posted = answering()
    renderEmber(withPoints(1))

    const { picker, slots } = await openFont(user)
    expect(greyedAndChosen(slots)).toEqual({
      greyed: [
        '1st Level, full, costs 2',
        '2nd Level, costs 3',
        '3rd Level, costs 5',
      ],
      chosen: [],
    })
    const use = within(picker).getByRole('button', { name: 'Use' })
    expect(use).toBeDisabled()
    await user.click(use)
    expect(posted).toHaveLength(0)
  })

  // As a sorcerer of the 2nd level, her slots all of the 1st, one used: her one level is offered
  // all the same, with what it costs, and greyed where her points don't pay for it.
  it.each([
    {
      left: 8,
      greyed: [],
      chosen: ['1st Level, costs 2'],
      held: false,
      sent: [{ kind: 'use', item: 'fontOfMagic', slot: 'spell1' }],
    },
    {
      left: 1,
      greyed: ['1st Level, costs 2'],
      chosen: [],
      held: true,
      sent: [],
    },
  ])(
    'with 1st-level slots alone and $left Sorcery Points left, offers the 1st, greyed $greyed',
    async ({ left, greyed, chosen, held, sent }) => {
      const user = userEvent.setup()
      const posted = answering()
      const sheet = withPoints(left)
      sheet.spells = [
        {
          id: 'spell1',
          label: '1st Level',
          slots: { value: 2, max: 3 },
          spells: [],
        },
      ]
      renderEmber(sheet)

      const { picker, slots } = await openFont(user)
      expect(greyedAndChosen(slots)).toEqual({ greyed, chosen })

      const use = within(picker).getByRole('button', { name: 'Use' })
      expect(use.matches(':disabled')).toBe(held)
      await user.click(use)
      expect(posted).toMatchObject(sent)
    },
  )
})

/** Mirror Image, a 2nd-level spell that rolls nothing, its Cast a chip of its own. */
const mirrorImage = () =>
  sheetAction({
    id: 'mirror',
    name: 'Mirror Image',
    type: 'spell',
    level: 2,
    activity: utilityUse('mirrorCast'),
  })

/**
 * Thorin, every slot of his 1st and 2nd levels spent, Burning Hands and Chromatic Orb among his
 * 1st-level spells, Mirror Image his 2nd.
 */
const spentThorin = () =>
  characterSheet({
    actions: [
      {
        id: 'action',
        label: 'Actions',
        actions: [burningHandsAction(), chromaticOrb(), mirrorImage()],
      },
    ],
    spells: [
      {
        id: 'spell1',
        label: '1st Level',
        slots: { value: 0, max: 2, level: 1 },
        spells: [
          sheetSpell({ id: 'hands', name: 'Burning Hands' }),
          sheetSpell({ id: 'orb', name: 'Chromatic Orb' }),
        ],
      },
      {
        id: 'spell2',
        label: '2nd Level',
        slots: { value: 0, max: 1, level: 2 },
        spells: [sheetSpell({ id: 'mirror', name: 'Mirror Image', level: 2 })],
      },
    ],
  })

/** Thorin as spent, but for one 3rd-level slot of two. */
const thirdLeft = () => {
  const sheet = spentThorin()
  sheet.spells.push({
    id: 'spell3',
    label: '3rd Level',
    slots: { value: 1, max: 2, level: 3 },
    spells: [],
  })
  return sheet
}

/** Aid, a 2nd-level spell that heals 5, a number alone, or 10 at the 3rd. */
const aid = spellOf(
  'aid',
  'Aid',
  [
    activityOf(
      'aidHeal',
      'Cast',
      'heal',
      dealing('5', 'Healing', { 3: '10' }, true),
    ),
  ],
  { level: 2 },
)

/** Thorin as spent, Aid among his 2nd-level spells. */
const spentWithAid = () => {
  const sheet = spentThorin()
  sheet.actions[0].actions.push(spellAction(aid)!)
  sheet.spells[1].spells.push(aid)
  return sheet
}

/** Thorin's pane, the game taking attacks, uses and damage on its own with its choices. */
const renderSpent = (
  sheet: CharacterSheet = spentThorin(),
  rollFeatures: RollFeature[] = ['aloneChoices'],
) =>
  render(
    <CharacterPane
      characterId='char-1'
      name='Thorin Oakenshield'
      sheet={toTableSheet(sheet, GAME)}
      rollsToTable={['attack', 'use', 'itemDamage']}
      rollFeatures={rollFeatures}
    />,
  )

/**
 * Thorin with no slot left and the switch on, Burning Hands made a
 * concentration spell and `held`'s concentration his, or his sheet saying
 * nothing of it: its damage chip.
 */
const concentrating = async (
  user: ReturnType<typeof userEvent.setup>,
  held?: string,
) => {
  globalThis.localStorage.setItem(CAST_OFF_KEY, 'on')
  const sheet = spentThorin()
  sheet.actions[0].actions[0] = burningHandsAction({ concentration: true })
  if (held) {
    sheet.concentration = {
      effects: [{ id: 'held', name: 'A spell', item: held }],
    }
  }
  renderSpent(sheet)
  await user.click(screen.getByRole('tab', { name: /^Actions/ }))
  return screen.getByRole('button', {
    name: 'Burning Hands damage, 3d6, goes to the table on its own',
  })
}

describe('Turn off Cast with no slots left (item 139)', () => {
  it.each([
    ['rolls it here, sending nothing', 'on', false],
    ['asks the slot for the table, as before', 'off', true],
  ])(
    'with the switch %s, the attack of a spell with no slot left',
    async (_name, choice, asked) => {
      const user = userEvent.setup()
      globalThis.localStorage.setItem(CAST_OFF_KEY, choice)
      const posted = answering()
      renderSpent()
      await user.click(screen.getByRole('tab', { name: /^Actions/ }))

      await user.click(
        screen.getByRole('button', { name: 'Chromatic Orb attack, +5' }),
      )
      const picker = screen.queryByRole('dialog', {
        name: 'Chromatic Orb attack',
      })
      expect(!!picker).toBe(asked)
      if (!asked) {
        const rolls = screen.getByRole('region', { name: 'Your rolls' })
        await waitFor(() =>
          expect(rolls).toHaveTextContent('Chromatic Orb attack'),
        )
      }
      expect(posted).toHaveLength(0)
    },
  )

  it('greys the Save and Cast of spells with no slot left, and sends a spell’s damage on its own with nothing spent', async () => {
    const user = userEvent.setup()
    globalThis.localStorage.setItem(CAST_OFF_KEY, 'on')
    const posted = answering()
    renderSpent()
    await user.click(screen.getByRole('tab', { name: /^Actions/ }))

    const save = screen.getByRole('button', {
      name: 'Burning Hands, DEX saving throw DC 13',
    })
    expect(save).toHaveAttribute('aria-disabled', 'true')
    expect(save).toHaveAttribute('title', NO_SLOTS_LEFT)
    await user.click(save)
    const cast = screen.getByRole('button', { name: 'Cast Mirror Image' })
    expect(cast).toHaveAttribute('aria-disabled', 'true')
    expect(cast).toHaveAttribute('title', NO_SLOTS_LEFT)
    await user.click(cast)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(posted).toHaveLength(0)

    // Damage on its own's switch is off, and its damage goes so all the same.
    await user.click(
      screen.getByRole('button', {
        name: 'Burning Hands damage, 3d6, goes to the table on its own',
      }),
    )
    const picker = screen.getByRole('dialog', { name: 'Burning Hands' })
    expect(within(picker).queryByRole('switch')).toBeNull()
    for (const level of within(picker).getAllByRole('radio')) {
      expect(level).toBeEnabled()
    }
    await user.click(
      within(picker).getByRole('button', { name: 'Roll damage' }),
    )

    await waitFor(() => expect(posted).toHaveLength(1))
    expect(posted[0]).toMatchObject({
      kind: 'itemDamage',
      item: 'hands',
      activity: 'handsSave',
      slot: 'spell1',
    })
    expect(posted[0]).not.toHaveProperty('consume')
  })

  // Item 202: Damage on its own's switch off here too.
  it.each<[string, RollFeature[], string, object[]]>([
    [
      'goes so too where the game makes one',
      ['aloneChoices', 'numbersAlone'],
      'Aid healing, 5, goes to the table on its own',
      [
        {
          kind: 'itemDamage',
          item: 'aid',
          activity: 'aidHeal',
          slot: 'spell2',
          mode: 0,
          explicit: false,
          extras: [],
          dice: [],
        },
      ],
    ],
    [
      'stays here where the game would refuse one',
      ['aloneChoices'],
      'Aid healing, 5',
      [],
    ],
  ])(
    'a number alone of a spell with no slot left, the switch on, %s',
    async (_name, features, name, sent) => {
      const user = userEvent.setup()
      globalThis.localStorage.setItem(CAST_OFF_KEY, 'on')
      const posted = answering()
      renderSpent(spentWithAid(), features)
      await user.click(screen.getByRole('tab', { name: /^Actions/ }))

      await user.click(screen.getByRole('button', { name }))
      const rolls = screen.getByRole('region', { name: 'Your rolls' })
      await waitFor(() => expect(rolls).toHaveTextContent('5 Healing'))
      expect(posted).toEqual(sent)
    },
  )

  it('a concentration spell with no slot left, the switch on, Thorin holding it: its damage is bright and goes on its own, free', async () => {
    const user = userEvent.setup()
    const posted = answering()
    const damage = await concentrating(user, 'hands')

    expect(damage).not.toHaveAttribute('aria-disabled')
    await user.click(damage)
    const picker = screen.getByRole('dialog', { name: 'Burning Hands' })
    expect(within(picker).queryByRole('switch')).toBeNull()
    await user.click(
      within(picker).getByRole('button', { name: 'Roll damage' }),
    )
    await waitFor(() => expect(posted).toHaveLength(1))
    expect(posted[0]).toMatchObject({
      kind: 'itemDamage',
      item: 'hands',
      activity: 'handsSave',
    })
    expect(posted[0]).not.toHaveProperty('consume')
  })

  it('a concentration spell with no slot left, the switch on, Thorin holding another: its damage is greyed, sending nothing', async () => {
    const user = userEvent.setup()
    const posted = answering()
    const damage = await concentrating(user, 'bless')

    expect(damage).toHaveAttribute('aria-disabled', 'true')
    expect(damage).toHaveAttribute('title', NO_SLOTS_LEFT)
    await user.click(damage)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(posted).toHaveLength(0)
  })

  it('a concentration spell with no slot left, the switch on, the sheet saying nothing of concentration: its damage is bright', async () => {
    const damage = await concentrating(userEvent.setup())
    expect(damage).not.toHaveAttribute('aria-disabled')
  })

  it('asks before casting Mirror Image with his 3rd, his 2nd spent: Back keeps the picker, Cast sends it', async () => {
    const user = userEvent.setup()
    globalThis.localStorage.setItem(CAST_OFF_KEY, 'on')
    const posted = answering()
    renderSpent(thirdLeft())
    await user.click(screen.getByRole('tab', { name: /^Actions/ }))

    await user.click(screen.getByRole('button', { name: 'Cast Mirror Image' }))
    const picker = screen.getByRole('dialog', { name: 'Mirror Image' })
    const third = within(picker).getByRole('radio', {
      name: '3rd Level, 1 slot left',
    })
    expect(third).toBeChecked()
    const title = 'Cast with a 3rd-level spell slot?'
    const cast = () =>
      user.click(within(picker).getByRole('button', { name: 'Cast' }))

    await cast()
    const prompt = screen.getByRole('dialog', { name: title })
    expect(prompt).toHaveTextContent(
      'No 2nd-level spell slots are left for Mirror Image. 1 of 2 left, 0 once it’s spent.',
    )
    await user.click(within(prompt).getByRole('button', { name: 'Back' }))
    expect(screen.queryByRole('dialog', { name: title })).toBeNull()
    expect(third).toBeChecked()
    expect(posted).toHaveLength(0)

    await cast()
    await user.click(
      within(screen.getByRole('dialog', { name: title })).getByRole('button', {
        name: 'Cast',
      }),
    )
    await waitFor(() => expect(posted).toHaveLength(1))
    expect(posted[0]).toMatchObject({
      kind: 'use',
      item: 'mirror',
      activity: 'mirrorCast',
      slot: 'spell3',
    })
  })
})
