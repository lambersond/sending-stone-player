import { applyCampaignEvent } from './campaign-events'
import { characterSheet, combat, roster } from '@/mocks/sending-stone'
import { parseGameEvent } from '@/schemas/sending-stone'
import { prismaFake, prismaMock, queriesMade } from '@/utils/test-utils-node'
import type { GameEvent } from '@/types/sending-stone'

// A character renamed in Foundry (ROADMAP item 206): its player's own holds the name it was chosen
// by, which their list, its page's header and a loan's words show, so what the campaign next says
// of the character brings it the new one.

const world = { id: 'erebor', title: 'Return to Erebor' }
const campaign = { id: 'camp-a', title: 'The Lonely Mountain' }
const THORIN = roster[0].name
const RENAMED = 'Thorin, King under the Mountain'

const apply = (type: string, data: unknown) =>
  applyCampaignEvent(
    'c1',
    world,
    campaign,
    parseGameEvent(type, data) as GameEvent,
    'session-1',
    '2026-12-26T19:00:00.000Z',
  )

/** The game's characters, by the names given: Thorin, and Vex. */
const listed = (thorin: string, vex = roster[1].name) => [
  { ...roster[0], name: thorin },
  { ...roster[1], name: vex },
]
/** Thirty-eight more of them, whom no one plays. */
const others = Array.from({ length: 38 }, (_, index) => ({
  id: `actor-${index}`,
  name: `Dwarf ${index}`,
}))

const change = (thorin: string) =>
  apply('character.updated', {
    character: { ...listed(thorin)[0], sheet: characterSheet() },
  })
const hello = (thorin: string, characters = listed(thorin)) =>
  apply('bridge.hello', { sheetsApart: true, characters, combats: [combat()] })
/** A hello from a module before 0.22.0, its characters' sheets in it. */
const olderHello = (thorin: string) =>
  apply('bridge.hello', {
    characters: listed(thorin).map(each => ({
      ...each,
      sheet: characterSheet(),
    })),
    combats: [],
  })

/**
 * A campaign that lists Thorin by the name given, and those who play: its Thorin and its Vex, one
 * of its characters whose player hasn't chosen who they are, and another campaign's Thorin.
 */
const database = (inRoster = THORIN) =>
  prismaFake({
    campaign: [{ id: 'c1', characters: listed(inRoster) }],
    character: [
      { id: 'thorin', campaignId: 'c1', actorId: 'actor-thorin', name: THORIN },
      { id: 'vex', campaignId: 'c1', actorId: 'actor-vex', name: 'Vex' },
      { id: 'unchosen', campaignId: 'c1', actorId: null, name: THORIN },
      { id: 'other', campaignId: 'c2', actorId: 'actor-thorin', name: THORIN },
    ],
    actorSheet: [],
    groupSheet: [],
    companionSheet: [],
  })

/** The names those who play have now, by whose they are. */
const names = ({ tables }: ReturnType<typeof database>) =>
  Object.fromEntries(tables.character.map(({ id, name }) => [id, name]))

const ONLY_THORIN = {
  thorin: RENAMED,
  vex: 'Vex',
  unchosen: THORIN,
  other: THORIN,
}

describe('db/campaign-events, a character renamed in Foundry (item 206)', () => {
  it.each([
    ['its own change', change],
    ['a hello', hello],
    ['a hello from a module before 0.22.0', olderHello],
  ])('has its new name at its player’s by %s', async (_, send) => {
    const db = database()

    await send(RENAMED)
    expect(names(db)).toEqual(ONLY_THORIN)
  })

  it('each has its own by one hello, whether the first it lists keeps its name or is renamed too', async () => {
    const db = database()

    await hello(THORIN, listed(THORIN, 'Vex the Bold'))
    expect(names(db)).toEqual({
      ...ONLY_THORIN,
      thorin: THORIN,
      vex: 'Vex the Bold',
    })
    await hello(RENAMED, listed(RENAMED, 'Vex of Mirkwood'))
    expect(names(db)).toEqual({ ...ONLY_THORIN, vex: 'Vex of Mirkwood' })
  })

  it.each([
    ['hello', hello],
    ['change', change],
  ])(
    'has it by the next %s where its campaign lists it so already, as one renamed before the app kept up',
    async (_, send) => {
      const db = database(RENAMED)

      await send(RENAMED)
      expect(names(db)).toEqual(ONLY_THORIN)
    },
  )

  it('has it by the event sent again where its write failed', async () => {
    const db = database()
    prismaMock.character.update.mockRejectedValueOnce(new Error('No answer'))

    await expect(change(RENAMED)).rejects.toThrow('No answer')
    expect(names(db)).toEqual({ ...ONLY_THORIN, thorin: THORIN })
    await change(RENAMED)
    expect(names(db)).toEqual(ONLY_THORIN)
  })

  it('is let be where it has gone meanwhile, and the next has its own', async () => {
    const db = database()
    prismaMock.character.findMany.mockResolvedValueOnce([
      { actorId: 'actor-0', name: 'Gone since' },
      { actorId: 'actor-vex', name: 'Vex' },
    ] as never)

    await hello(THORIN, [others[0], ...listed(THORIN, 'Vex the Bold')])
    expect(names(db)).toEqual({
      ...ONLY_THORIN,
      thorin: THORIN,
      vex: 'Vex the Bold',
    })
  })

  it.each([
    ['a change that brings no other name', () => change(THORIN), []],
    [
      'a change that brings another name',
      () => change(RENAMED),
      ['character.findMany', 'character.update'],
    ],
    [
      'a hello of forty that brings none',
      () => hello(THORIN, [...listed(THORIN), ...others]),
      ['character.findMany'],
    ],
    [
      'a hello of forty that brings one',
      () => hello(RENAMED, [...listed(RENAMED), ...others]),
      ['character.findMany', 'character.update'],
    ],
  ])(
    'asks for %s only what it must, once the event’s own transaction is over',
    async (_, send, asked) => {
      database()
      let inIt = 0
      prismaMock.$transaction.mockImplementation(async (run: any) => {
        const answer = await run(prismaMock)
        inIt = queriesMade().length
        return answer
      })

      await send()
      const made = queriesMade()
      expect(
        made
          .slice(0, inIt)
          .filter(query => /^(campaign|character)\./.test(query)),
      ).toEqual(['campaign.findUnique', 'campaign.update', 'campaign.update'])
      expect(made.slice(inIt)).toEqual(asked)
    },
  )
})
