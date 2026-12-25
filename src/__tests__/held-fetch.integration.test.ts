/**
 * @jest-environment node
 */
import { POST as fetchCommands } from '@/app/api/bridge/commands/route'
import { POST as takeEvent } from '@/app/api/events/route'
import { hashSecret, proveSecret } from '@/lib/campaign-secret'
import { prismaFake, prismaMock, resetPrisma } from '@/utils/test-utils-node'

// Which of Foundry's pages is handed what players roll, where one has closed, been loaded again,
// been opened twice or handed over to another while the app held its fetch open: the module's two
// routes over the real db modules, on a small stand-in database. The app marks a roll taken as it
// hands it over, so one handed to a fetch whose page has gone is lost, and none may go to two.

const APP = 'https://player.example'
const GAME = 'https://my-game.forge-vtt.com'
const SECRET = 'a-long-enough-secret'
const NOW = Date.parse('2026-12-10T20:00:00.000Z')
/** Thorin's player has their page open from the first to the last of each case. */
const OPEN_THROUGHOUT = new Date(NOW + 3_600_000)

let secretHash = ''
beforeAll(async () => {
  secretHash = await hashSecret(SECRET)
  // Proven here, as its slow check runs off the stand-in clock: each post then finds it known.
  await proveSecret(SECRET, secretHash)
})

/** Each case's campaign is one of its own, as what the server notes of one outlasts the case. */
let campaigns = 0
let campaign = { id: '', title: 'The Lonely Mountain' }
let db: ReturnType<typeof prismaFake>

beforeEach(() => {
  jest.useFakeTimers({ now: NOW })
  resetPrisma()
  campaigns += 1
  campaign = { ...campaign, id: `camp-${campaigns}` }
  db = prismaFake({
    campaign: [
      {
        id: campaign.id,
        origin: GAME,
        foundryId: campaign.id,
        title: campaign.title,
        secretHash,
        helloSession: null,
        version: 1,
        playersSeenAt: OPEN_THROUGHOUT,
      },
    ],
    character: [
      {
        id: 'char-1',
        campaignId: campaign.id,
        actorId: 'thorin',
        tableSeenAt: OPEN_THROUGHOUT,
        loan: null,
      },
    ],
    rollRequest: [],
    // What a hello of the module's reads, none held yet.
    actorSheet: [],
    companionSheet: [],
  })
  // The campaign's own relations, as a look asks of them, are those very rows.
  Object.assign(db.tables.campaign[0], {
    players: db.tables.character,
    rollRequests: db.tables.rollRequest,
  })
})

afterEach(() => {
  jest.useRealTimers()
  resetPrisma()
})

const pass = (ms: number) => jest.advanceTimersByTimeAsync(ms)

/** Thorin's player sends a roll, by this id. */
const roll = (id: string) => {
  db.tables.rollRequest.push({
    id,
    campaignId: campaign.id,
    actorId: 'thorin',
    ofActorId: null,
    role: 'player',
    kind: 'skill',
    payload: { kind: 'skill', key: 'prc', mode: 0, extras: [], dice: [] },
    status: 'pending',
    createdAt: new Date(),
  })
}

const statusOf = (id: string) =>
  db.tables.rollRequest.find(row => row.id === id)?.status

/** What one of the module's routes answers a post of its, which it must take. */
const post = async (
  route: (request: Request) => Promise<Response>,
  body: object,
  signal?: AbortSignal,
) => {
  const response = await route(
    new Request(`${APP}/api`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${SECRET}`,
        Origin: GAME,
      },
      body: JSON.stringify({ protocol: 2, campaign, ...body }),
      signal,
    }),
  )
  const answer = await response.text()
  if (!response.ok) throw new Error(`${response.status}: ${answer}`)
  return (answer ? JSON.parse(answer) : {}) as {
    commands?: { id: string }[]
    resend?: string
  }
}

/** How long after an answer the next fetch reaches the app, as over a network. */
const TO_ASK_AGAIN = 10

/**
 * A page of Foundry's, as the module runs in it: it says hello, and fetches, one fetch after
 * another, until it leaves. `made` are the rolls it was handed while it was there, and `lost` those
 * that came to a fetch it had left behind.
 */
const foundryPage = (session: string) => {
  const made: string[] = []
  const lost: string[] = []
  const event = (type: string, data: object) =>
    post(takeEvent, {
      id: `${session}-${type}`,
      type,
      world: { id: 'erebor', title: 'Erebor' },
      session,
      sequence: 1,
      time: new Date().toISOString(),
      data,
    })
  const hello = async () => {
    const features = { rolls: { enabled: true, kinds: ['skill'] } }
    await event('bridge.hello', { characters: [], combats: [], features })
  }
  let fetches = 0
  let fetching: AbortController | undefined
  const run = async (mine: AbortController) => {
    while (fetching === mine) {
      fetches += 1
      const answer = await post(fetchCommands, { session }, mine.signal)
      const commands = answer.commands ?? []
      const handed = fetching === mine ? made : lost
      handed.push(...commands.map(({ id }) => id))
      await new Promise(resolve => setTimeout(resolve, TO_ASK_AGAIN))
    }
  }
  return {
    made,
    lost,
    fetches: () => fetches,
    hello,
    /** A heartbeat, and its hello again where the app asks for it. */
    beat: async () => {
      const { resend } = await event('bridge.heartbeat', {})
      if (resend === 'hello') await hello()
    },
    fetch: () => {
      fetching = new AbortController()
      void run(fetching)
    },
    /** It closes, or stops fetching, its fetch left behind: the app knows it only where told. */
    leave: ({ told = false } = {}) => {
      if (told) fetching?.abort()
      fetching = undefined
    },
  }
}

describe('Foundry’s pages, and the fetch that the app holds for each', () => {
  it('hands a roll to Foundry’s new page once it has said hello, never to the fetch that its old one left behind', async () => {
    const old = foundryPage('s1')
    await old.hello()
    old.fetch()
    await pass(3000)
    old.leave()

    const back = foundryPage('s2')
    await back.hello()
    roll('r1')
    await pass(1000)
    expect(statusOf('r1')).toBe('pending')

    back.fetch()
    await pass(100)
    expect(back.made).toEqual(['r1'])
    expect(old.lost).toEqual([])
  })

  it('keeps a roll sent while Foundry loads for its new page, where the host says that the old one has gone', async () => {
    const old = foundryPage('s1')
    await old.hello()
    old.fetch()
    await pass(3000)
    old.leave({ told: true })

    roll('r1')
    await pass(20_000)
    expect(statusOf('r1')).toBe('pending')

    const back = foundryPage('s2')
    await back.hello()
    back.fetch()
    await pass(100)
    expect(back.made).toEqual(['r1'])
    expect(old.lost).toEqual([])
  })

  it('leaves a roll for the new page whose hello comes between the old one’s look and its claim', async () => {
    const old = foundryPage('s1')
    const back = foundryPage('s2')
    await old.hello()
    old.fetch()
    await pass(3000)

    const look = prismaMock.campaign.findFirst.getMockImplementation()
    prismaMock.campaign.findFirst.mockImplementationOnce((async (
      asked: never,
    ) => {
      const found = await look?.(asked)
      await back.hello()
      return found
    }) as never)
    old.leave()
    roll('r1')
    await pass(1000)
    expect(statusOf('r1')).toBe('pending')

    back.fetch()
    await pass(100)
    expect(back.made).toEqual(['r1'])
    expect(old.lost).toEqual([])
  })

  it('hands rolls to whichever Gamemaster’s page is the bridge, as it passes to another’s and back', async () => {
    const first = foundryPage('s1')
    const second = foundryPage('s2')
    await first.hello()
    first.fetch()
    await pass(3000)

    first.leave()
    await second.hello()
    roll('r1')
    await pass(1000)
    second.fetch()
    await pass(1000)
    expect(second.made).toEqual(['r1'])

    second.leave()
    await first.hello()
    roll('r2')
    await pass(1000)
    first.fetch()
    await pass(1000)
    expect(first.made).toEqual(['r2'])
    expect([...first.lost, ...second.lost]).toEqual([])
  })

  it.each([
    ['says hello again each time the app asks', true],
    ['is too old to say hello again', false],
  ])(
    'hands each roll to one alone of a Gamemaster’s two tabs, whose module %s',
    async (_, again) => {
      const [older, newer] = [foundryPage('s1'), foundryPage('s2')]
      await older.hello()
      older.fetch()
      // Between two of the older's looks, so that the first look after a roll is sent is now one
      // tab's, and now the other's.
      await pass(1250)
      await newer.hello()
      newer.fetch()
      await pass(1000)
      // The older's was answered as the newer said hello, asked again at once, and is held since.
      expect(older.fetches()).toBe(2)

      const sent: string[] = []
      for (let turn = 0; turn < 20; turn += 1) {
        // Each tab's heartbeat, every half a minute, says to say hello again after the other's.
        if (again && turn % 7 === 0) await older.beat()
        if (again && turn % 7 === 3) await newer.beat()
        sent.push(`r${turn}`)
        roll(`r${turn}`)
        await pass(4150)
      }
      expect([...older.made, ...newer.made].toSorted()).toEqual(sent.toSorted())
      expect(older.made.length).toBeGreaterThan(0)
      expect(newer.made.length).toBeGreaterThan(0)
      // Each fetch but the two still held was answered with a roll, or as the other tab said hello,
      // so the two never go on ending each other's.
      const hellos = again ? 7 : 1
      expect(older.fetches() + newer.fetches()).toBe(sent.length + hellos + 2)
    },
  )
})
