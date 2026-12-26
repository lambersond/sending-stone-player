/**
 * @jest-environment node
 */
import { anythingWaits } from './bridge-look'
import {
  OPEN_WITHIN,
  ROLL_ANSWER_WITHIN,
  ROLL_PENDING_FOR,
} from '@/constants/sending-stone'
import { PRUNE_EVERY } from '@/db/constants'
import {
  prismaFake,
  prismaMock,
  queriesMade,
  resetPrisma,
} from '@/utils/test-utils-node'

const NOW = Date.parse('2026-12-10T20:00:00.000Z')

const ago = (ms: number) => new Date(NOW - ms)
/** When a page still open asked for its table, and when one closed since last did. */
const OPEN = ago(OPEN_WITHIN - 1)
const CLOSED = ago(OPEN_WITHIN)

/**
 * A character of the campaign's as its row is, `seen` when its own player's page last asked, and
 * `guest` when the page of the player it's lent to did, where it's lent.
 */
const player = (
  actorId: string | null,
  seen: Date | null,
  guest?: Date | null,
) => ({
  actorId,
  tableSeenAt: seen,
  loan: guest === undefined ? null : { guestCharacter: { tableSeenAt: guest } },
})

/** Each look is of a campaign of its own, as the first at a campaign is answered yes, unasked. */
let campaigns = 0

/**
 * What a held fetch's look answers of a campaign with nothing waiting, Thorin's page open and s1
 * the last session to say hello, but for what `fields` change, where `began` were open as the fetch
 * began; `session` is the fetch's own, where it was then the last to say hello.
 */
async function look(
  {
    cookbookDishes = [],
    ...fields
  }: { cookbookDishes?: object[] } & Record<string, unknown>,
  began: string[] = ['thorin'],
  session?: string,
): Promise<boolean> {
  campaigns += 1
  const id = `c-${campaigns}`
  prismaFake({
    campaign: [
      {
        id,
        rollRequests: [],
        notesEnabled: true,
        noteFeatures: ['orders'],
        journalBooks: [{ writes: [], orders: [] }],
        dishesEnabled: true,
        cookbookDishes: cookbookDishes.map(row => ({ campaignId: id, ...row })),
        players: [player('thorin', OPEN)],
        helloSession: 's1',
        ...fields,
      },
    ],
  })
  await anythingWaits(id, began, session)
  return anythingWaits(id, began, session)
}

const roll = (status: string, createdAt: Date) => ({
  rollRequests: [{ status, createdAt }],
})
const note = (
  kind: 'writes' | 'orders',
  status: string,
  claimedAt: Date | null = null,
) => ({
  journalBooks: [
    { writes: [], orders: [] },
    { writes: [], orders: [], [kind]: [{ status, claimedAt }] },
  ],
})
const dish = (status: string, claimedAt: Date | null = null) => ({
  cookbookDishes: [{ status, claimedAt }],
})

describe('db/bridge-look', () => {
  beforeEach(() => jest.useFakeTimers({ now: NOW }))
  afterEach(() => {
    jest.useRealTimers()
    resetPrisma()
  })

  it('has the claims run unasked at first and every ten minutes, and between looks in one statement', async () => {
    prismaMock.campaign.findFirst.mockResolvedValue(null)
    await expect(anythingWaits('c-look', ['thorin'])).resolves.toBe(true)
    // Another campaign's claims haven't run, though this one's just have.
    await expect(anythingWaits('c-other', ['thorin'])).resolves.toBe(true)
    expect(queriesMade()).toEqual([])

    await expect(anythingWaits('c-look', ['thorin'])).resolves.toBe(false)
    prismaMock.campaign.findFirst.mockResolvedValue({ id: 'c-look' } as any)
    await expect(anythingWaits('c-look', ['thorin'])).resolves.toBe(true)
    expect(queriesMade()).toEqual(['campaign.findFirst', 'campaign.findFirst'])

    jest.setSystemTime(NOW + PRUNE_EVERY)
    await expect(anythingWaits('c-look', ['thorin'])).resolves.toBe(true)
    expect(prismaMock.campaign.findFirst).toHaveBeenCalledTimes(2)
  })

  it('finds nothing where nothing waits, and who is open is as the fetch began', async () => {
    await expect(look({})).resolves.toBe(false)
  })

  const overdue = ago(ROLL_ANSWER_WITHIN + 1)
  const lately = ago(ROLL_ANSWER_WITHIN)

  it.each([
    ['a roll', roll('pending', ago(ROLL_PENDING_FOR - 1))],
    ['a note’s change', note('writes', 'pending')],
    ['a note’s change never answered', note('writes', 'claimed', overdue)],
    ['an order of notes', note('orders', 'pending')],
    ['an order never answered', note('orders', 'claimed', overdue)],
    ['a dish', dish('queued')],
    ['a dish never answered', dish('claimed', overdue)],
  ])('finds %s waiting', async (_, waiting) => {
    await expect(look(waiting)).resolves.toBe(true)
  })

  it.each([
    ['a roll that has run out', roll('pending', ago(ROLL_PENDING_FOR))],
    ['a roll handed over', roll('claimed', ago(1000))],
    ['a note’s change handed over', note('writes', 'claimed', lately)],
    [
      'a note’s change where the game takes none',
      { ...note('writes', 'pending'), notesEnabled: false },
    ],
    [
      'an order the module can’t read',
      { ...note('orders', 'pending'), noteFeatures: [] },
    ],
    [
      'an order where the game takes no notes',
      { ...note('orders', 'pending'), notesEnabled: false },
    ],
    ['a dish handed over', dish('claimed', lately)],
    [
      'a dish where the game takes none',
      { ...dish('queued'), dishesEnabled: false },
    ],
  ])('counts %s as nothing to hand over', async (_, waiting) => {
    await expect(look(waiting)).resolves.toBe(false)
  })

  it.each([
    ['another page opened', [player('thorin', OPEN), player('vex', OPEN)]],
    [
      'a character lent opened by its guest',
      [player('thorin', OPEN), player('vex', null, OPEN)],
    ],
    ['the page closed', [player('thorin', CLOSED)]],
    ['no page of it ever marked', [player('thorin', null)]],
    [
      'its player’s page closed and its guest’s',
      [player('thorin', CLOSED, CLOSED)],
    ],
    [
      'its guest’s page closed, its player’s never open',
      [player('thorin', null, CLOSED)],
    ],
    ['its player removed, or their character deleted', []],
    [
      'its player gone, others there with their pages closed',
      [player('vex', CLOSED)],
    ],
  ])('sees who is open change: %s', async (_, players) => {
    await expect(look({ players })).resolves.toBe(true)
  })

  it('sees one of several close, each asked by itself', async () => {
    const both = ['kessa', 'thorin']
    const kessa = player('kessa', OPEN)
    const stillOpen = { players: [kessa, player('thorin', OPEN)] }
    await expect(look(stillOpen, both)).resolves.toBe(false)

    const closed = { players: [kessa, player('thorin', CLOSED)] }
    await expect(look(closed, both)).resolves.toBe(true)
  })

  it.each([
    ['open by its guest’s page alone', [player('thorin', CLOSED, OPEN)]],
    ['open by its player’s page alone', [player('thorin', OPEN, CLOSED)]],
    [
      'and another’s page closed, as it was',
      [player('thorin', OPEN), player('vex', CLOSED)],
    ],
    [
      'and one open whose player has chosen nobody yet',
      [player('thorin', OPEN), player(null, OPEN)],
    ],
  ])('sees no change in who is open: Thorin %s', async (_, players) => {
    await expect(look({ players })).resolves.toBe(false)
  })

  it('sees another session say hello, for a fetch that began as the last to say it alone', async () => {
    const another = { helloSession: 's2' }
    await expect(look(another, ['thorin'], 's1')).resolves.toBe(true)
    await expect(look({}, ['thorin'], 's1')).resolves.toBe(false)
    // One that wasn't, as the older of a Gamemaster's two tabs, is held whoever says hello.
    await expect(look(another, ['thorin'])).resolves.toBe(false)
  })
})
