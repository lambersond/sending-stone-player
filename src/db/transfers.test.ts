/**
 * @jest-environment node
 */
import { createRollRequest } from './roll-requests'
import { playerSeat } from './seats'
import { createTransferRequest } from './transfers'
import {
  characterSheet,
  ironCompany,
  partyStash,
  sheetItem,
} from '@/mocks/sending-stone'
import { prismaMock, runTransactions } from '@/utils/test-utils-node'
import type { SheetSeat } from '@/types/character'
import type { RollRequestInput, TransferInput } from '@/types/roll'

const NOW = Date.parse('2026-10-20T12:00:00Z')
const ago = (ms: number) => new Date(NOW - ms)

const THORIN = 'actorThorin1'
const VEX = 'actorVex0001'
const COMPANY = 'groupIronCo01'

/** Thorin's player at his sheet. */
const thorin = playerSeat(
  {
    id: 'char-1',
    name: 'Thorin',
    gameUrl: 'https://my-game.forge-vtt.com',
    campaignTitle: 'The Lonely Mountain',
    campaignId: 'c1',
    actorId: THORIN,
  },
  'user-1',
)
/** The campaign's Gamemaster at a character's sheet. */
const gm = (actorId = THORIN): SheetSeat => ({
  ...thorin,
  actorId,
  role: 'gm',
  userId: 'gm-1',
  characterId: null,
})

/** A move of these, as its page sends it. */
const move = (transfer: TransferInput, label?: string): RollRequestInput => ({
  kind: 'transfer',
  mode: 0,
  explicit: false,
  extras: [],
  dice: [],
  transfer,
  ...(label && { label }),
})
const take = (quantity = 2, id = 'potionHeal01') =>
  move({ from: COMPANY, to: THORIN, items: [{ id, quantity }] })
const takeCoins = (gp = 50) =>
  move({ from: COMPANY, to: THORIN, currency: { gp } })

/** A move already held: one of the seat's, as it stands. */
type Held = {
  status: 'pending' | 'claimed' | 'done' | 'failed'
  createdAt: Date
  claimedAt?: Date | null
  transfer: TransferInput
}

/**
 * The campaign, taking moves unless said, with Thorin, Vex and The Iron Company; the party's
 * stash and Thorin's sheet as held; and the seat's moves on their way, as `held` has them, found
 * by the query's own where.
 */
const given = ({
  transfersEnabled = true,
  transferFeatures = [] as string[],
  bridgePolledAt = ago(5000) as Date | null,
  rollFeatures = [] as string[],
  inFlight = 0,
  lastMinute = 0,
  held = [] as Held[],
  groups = [ironCompany()],
} = {}) => {
  prismaMock.campaign.findUnique.mockResolvedValue({
    transfersEnabled,
    transferFeatures,
    bridgePolledAt,
    rollsEnabled: false,
    rollKinds: [],
    rollFeatures,
    characters: [
      { id: THORIN, name: 'Thorin' },
      { id: VEX, name: 'Vex' },
    ],
    groups,
  } as any)
  prismaMock.groupSheet.findUnique.mockResolvedValue({
    data: { members: [], inventory: partyStash() },
  } as any)
  prismaMock.actorSheet.findUnique.mockResolvedValue({
    data: characterSheet({
      inventory: {
        ...partyStash(),
        sections: [
          {
            id: 'consumable',
            label: 'Consumables',
            items: [
              sheetItem({
                id: 'potionThorin',
                name: 'Potion of Healing',
                quantity: 1,
              }),
            ],
          },
        ],
        containers: [],
        currency: [{ id: 'gp', label: 'Gold', abbreviation: 'gp', value: 15 }],
      },
    }),
  } as any)
  // Changed on purpose (round 0.40.0 §10.3): createRollRequest asks first whether the character,
  // or a move's other end, is transformed; none is.
  prismaMock.actorSheet.findMany.mockResolvedValue([])
  prismaMock.rollRequest.count.mockImplementation((({ where }: any) =>
    Promise.resolve(where.OR ? inFlight : lastMinute)) as any)
  prismaMock.rollRequest.findMany.mockImplementation((({ where }: any) =>
    Promise.resolve(
      held
        .filter(row =>
          where.OR.some(
            (on: any) =>
              row.status === on.status &&
              (on.createdAt
                ? row.createdAt > on.createdAt.gt
                : (row.claimedAt ?? row.createdAt) > on.claimedAt.gt),
          ),
        )
        .map(row => ({ payload: move(row.transfer) })),
    )) as any)
  prismaMock.rollRequest.create.mockResolvedValue({ id: 'req-move' } as any)
}

/** The same end, but a party never listed for one the player can't see. */
const madeUp = (id: string) => (id === 'groupHidden1' ? 'groupNone' : id)

/** A move of the seat's waiting to be fetched, sent this long ago. */
const pending = (transfer: TransferInput, ms = 1000): Held => ({
  status: 'pending',
  createdAt: ago(ms),
  transfer,
})

// A roll of the Gamemaster's is held in one step with its campaign's version (`holdCommand`).
beforeEach(runTransactions)

describe('db/transfers, createTransferRequest', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
    for (const mock of [
      prismaMock.campaign.findUnique,
      prismaMock.groupSheet.findUnique,
      prismaMock.actorSheet.findUnique,
      prismaMock.rollRequest.count,
      prismaMock.rollRequest.findMany,
      prismaMock.rollRequest.create,
      prismaMock.rollRequest.deleteMany,
    ]) {
      mock.mockReset()
    }
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('takes a move for the seat’s character, keeping no label of a player’s', async () => {
    given()

    await expect(
      createTransferRequest(thorin, { ...take(), label: 'Take 2' }),
    ).resolves.toEqual({ id: 'req-move' })
    expect(prismaMock.rollRequest.create).toHaveBeenCalledWith({
      data: {
        campaignId: 'c1',
        characterId: 'char-1',
        role: 'player',
        requestedById: 'user-1',
        actorId: THORIN,
        kind: 'transfer',
        payload: take(),
        createdAt: new Date(NOW),
      },
      select: { id: true },
    })
    expect(prismaMock.campaign.findUnique).toHaveBeenCalledWith({
      where: { id: 'c1' },
      select: {
        transfersEnabled: true,
        transferFeatures: true,
        bridgePolledAt: true,
        characters: true,
        groups: true,
      },
    })
    // Moved from the party, as its sheet is held.
    expect(prismaMock.groupSheet.findUnique).toHaveBeenCalledWith({
      where: { campaignGroup: { campaignId: 'c1', actorId: COMPANY } },
      select: { data: true },
    })
    // The seat's older ones go, as for rolls.
    expect(prismaMock.rollRequest.deleteMany).toHaveBeenCalledWith({
      where: { characterId: 'char-1', createdAt: { lt: ago(86_400_000) } },
    })
  })

  it("keeps the Gamemaster's label, and needs no gmRolls of theirs, which the module sends only with rolls on", async () => {
    given({ rollFeatures: [] })
    const label = 'Give 5 gp to Vex'

    await expect(
      createTransferRequest(gm(), {
        ...move({ from: THORIN, to: VEX, currency: { gp: 5 } }),
        label,
      }),
    ).resolves.toEqual({ id: 'req-move' })
    expect(prismaMock.rollRequest.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          role: 'gm',
          characterId: null,
          requestedById: 'gm-1',
          actorId: THORIN,
          label,
          payload: move({ from: THORIN, to: VEX, currency: { gp: 5 } }),
        }),
      }),
    )
    // Moved from Thorin, as his sheet is held.
    expect(prismaMock.actorSheet.findUnique).toHaveBeenCalledWith({
      where: { campaignActor: { campaignId: 'c1', actorId: THORIN } },
      select: { data: true },
    })
  })

  it('goes there through createRollRequest, apart from the rolls and their switch', async () => {
    given({ rollFeatures: [] })

    await expect(createRollRequest(gm(), take())).resolves.toEqual({
      id: 'req-move',
    })
    await expect(createRollRequest(thorin, take())).resolves.toEqual({
      id: 'req-move',
    })
  })

  it.each([
    ['the campaign lets none be moved', { transfersEnabled: false }],
    ['its module never fetched', { bridgePolledAt: null }],
    ['its module has fetched none lately', { bridgePolledAt: ago(45_000) }],
  ])('refuses a move while %s, for either seat', async (_name, campaign) => {
    for (const seat of [thorin, gm()]) {
      given(campaign)
      await expect(createTransferRequest(seat, take())).resolves.toEqual({
        status: 409,
        reason: 'unavailable',
      })
    }
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it('refuses a seat with no campaign or character', async () => {
    given()
    await expect(
      createTransferRequest({ ...thorin, campaignId: null }, take()),
    ).resolves.toEqual({ status: 409, reason: 'unavailable' })
    await expect(
      createTransferRequest({ ...thorin, actorId: null }, take()),
    ).resolves.toEqual({ status: 409, reason: 'unavailable' })
    expect(prismaMock.campaign.findUnique).not.toHaveBeenCalled()
  })

  it('counts moves with rolls, against the same limits', async () => {
    given({ inFlight: 3 })
    await expect(createTransferRequest(thorin, take())).resolves.toEqual({
      status: 429,
      reason: 'busy',
    })
    given({ lastMinute: 20 })
    await expect(createTransferRequest(thorin, take())).resolves.toEqual({
      status: 429,
      reason: 'busy',
    })
    // Counted by the seat, as its rolls are: any kind, on its way or of the last minute; changed
    // on purpose (item 11), but its answers to the dice the game asks for.
    expect(prismaMock.rollRequest.count).toHaveBeenCalledWith({
      where: {
        characterId: 'char-1',
        OR: [
          { status: 'pending', createdAt: { gt: ago(30_000) } },
          { status: 'claimed', claimedAt: { gt: ago(75_000) } },
        ],
        kind: { not: 'dice' },
      },
    })
    expect(prismaMock.rollRequest.count).toHaveBeenCalledWith({
      where: {
        characterId: 'char-1',
        createdAt: { gt: ago(60_000) },
        kind: { not: 'dice' },
      },
    })
  })

  it.each([
    [
      'an end not in the campaign',
      move({ from: 'groupNone', to: THORIN, currency: { gp: 1 } }),
      'unknown',
    ],
    [
      'a take into another character',
      move({ from: COMPANY, to: VEX, currency: { gp: 1 } }),
      'not-yours',
    ],
    ['an item not on the party', take(1, 'wand'), 'gone'],
    ['more than the party holds', take(4), 'short'],
    ['more coins than the party holds', takeCoins(121), 'short'],
  ])('refuses %s, as its checks say', async (_name, input, reason) => {
    given()
    await expect(createTransferRequest(thorin, input)).resolves.toEqual({
      status: 422,
      reason,
    })
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it("answers a party the player can't see as one that isn't there, whatever the other end", async () => {
    // Listed in the campaign, and none of Thorin's player's to see.
    const hidden = ironCompany({
      id: 'groupHidden1',
      name: 'Hidden',
      access: {},
    })
    given({ groups: [ironCompany(), hidden] })
    for (const [from, to] of [
      ['groupHidden1', VEX],
      [VEX, 'groupHidden1'],
      [COMPANY, 'groupHidden1'],
      ['groupHidden1', THORIN],
    ]) {
      for (const ends of [
        { from, to },
        { from: madeUp(from), to: madeUp(to) },
      ]) {
        await expect(
          createTransferRequest(thorin, move({ ...ends, currency: { gp: 1 } })),
        ).resolves.toEqual({ status: 422, reason: 'unknown' })
      }
    }
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it('refuses a player who only observes the party', async () => {
    given()
    const vex = { ...thorin, actorId: VEX, characterId: 'char-2' }
    await expect(
      createTransferRequest(
        vex,
        move({ from: COMPANY, to: VEX, currency: { gp: 1 } }),
      ),
    ).resolves.toEqual({ status: 422, reason: 'not-owner' })
  })

  describe('a move already on its way, from a retry or a second tap', () => {
    const potions = {
      from: COMPANY,
      to: THORIN,
      items: [{ id: 'potionHeal01', quantity: 1 }],
    }
    const coins = { from: COMPANY, to: THORIN, currency: { sp: 2 } }

    it('refuses a second move of the same item from the same end', async () => {
      given({ held: [pending(potions)] })
      await expect(createTransferRequest(thorin, take(2))).resolves.toEqual({
        status: 409,
        reason: 'moving',
      })
      // Fetched, and not answered yet.
      given({
        held: [
          {
            ...pending(potions, 40_000),
            status: 'claimed',
            claimedAt: ago(10_000),
          },
        ],
      })
      await expect(createTransferRequest(thorin, take(2))).resolves.toEqual({
        status: 409,
        reason: 'moving',
      })
      // Its removals too, from module 0.33.0; and, changed on purpose (item 67), its changes to
      // coins, from module 0.49.0.
      expect(prismaMock.rollRequest.findMany).toHaveBeenCalledWith({
        where: {
          characterId: 'char-1',
          kind: { in: ['transfer', 'remove', 'coins'] },
          OR: [
            { status: 'pending', createdAt: { gt: ago(30_000) } },
            { status: 'claimed', claimedAt: { gt: ago(75_000) } },
          ],
        },
        select: { kind: true, payload: true },
        take: 3,
      })
      expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
    })

    it('refuses a second move of coins from the same end, of any coin', async () => {
      given({ held: [pending(coins)] })
      await expect(createTransferRequest(thorin, takeCoins())).resolves.toEqual(
        {
          status: 409,
          reason: 'moving',
        },
      )
    })

    it('takes a move of another item, of coins after items, from another end, or after the first is made or gone', async () => {
      given({ held: [pending(potions)] })
      await expect(
        createTransferRequest(thorin, take(1, 'rope00000001')),
      ).resolves.toEqual({ id: 'req-move' })
      await expect(createTransferRequest(thorin, takeCoins())).resolves.toEqual(
        {
          id: 'req-move',
        },
      )
      given({ held: [pending({ ...potions, from: THORIN, to: COMPANY })] })
      await expect(createTransferRequest(thorin, take(2))).resolves.toEqual({
        id: 'req-move',
      })
      for (const status of ['done', 'failed'] as const) {
        given({ held: [{ ...pending(potions), status }] })
        await expect(createTransferRequest(thorin, take(2))).resolves.toEqual({
          id: 'req-move',
        })
      }
      // Never fetched in time, so never made.
      given({ held: [pending(potions, 31_000)] })
      await expect(createTransferRequest(thorin, take(2))).resolves.toEqual({
        id: 'req-move',
      })
    })
  })
})

/** The Iron Company's 103 gp, all of its gold. */
const ALL_GOLD = { gp: 103 }
/** The Iron Company's members, Thorin and Vex its characters, and its 103 gp and 1 cp. */
const company = () =>
  prismaMock.groupSheet.findUnique.mockResolvedValue({
    data: {
      members: [
        { id: THORIN, name: 'Thorin', character: true },
        { id: VEX, name: 'Vex', character: true },
        { id: 'grumble', name: 'Grumble', character: false },
      ],
      inventory: {
        ...partyStash(),
        currency: [
          { id: 'gp', label: 'Gold', abbreviation: 'gp', value: 103 },
          { id: 'cp', label: 'Copper', abbreviation: 'cp', value: 1 },
        ],
      },
    },
  } as any)
const distribute = (
  among = [THORIN, VEX],
  currency: Record<string, number> = ALL_GOLD,
) => move({ from: COMPANY, among, currency })
const send = (to = VEX) => move({ from: COMPANY, to, currency: { gp: 2 } })

describe('db/transfers, a party’s things sent and distributed, from module 0.32.0', () => {
  const ON = ['partySends', 'distribute']
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
    for (const mock of [
      prismaMock.campaign.findUnique,
      prismaMock.groupSheet.findUnique,
      prismaMock.actorSheet.findUnique,
      prismaMock.rollRequest.count,
      prismaMock.rollRequest.findMany,
      prismaMock.rollRequest.create,
      prismaMock.rollRequest.deleteMany,
    ]) {
      mock.mockReset()
    }
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('refuses a distribution while the module shares no party’s coin, for either seat', async () => {
    for (const transferFeatures of [[], ['partySends']]) {
      for (const seat of [thorin, gm(VEX)]) {
        given({ transferFeatures })
        company()
        await expect(
          createTransferRequest(seat, distribute()),
        ).resolves.toEqual({ status: 409, reason: 'unavailable' })
      }
    }
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it('takes a distribution as it’s sent, made as the seat’s character', async () => {
    given({ transferFeatures: ON })
    company()

    await expect(createTransferRequest(thorin, distribute())).resolves.toEqual({
      id: 'req-move',
    })
    expect(prismaMock.rollRequest.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          actorId: THORIN,
          kind: 'transfer',
          payload: distribute(),
        }),
      }),
    )
  })

  it('takes a party’s send to another character only with partySends, made as the seat’s, which is no end of it', async () => {
    given({ transferFeatures: [] })
    await expect(createTransferRequest(thorin, send())).resolves.toEqual({
      status: 422,
      reason: 'not-yours',
    })
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()

    given({ transferFeatures: ON })
    await expect(createTransferRequest(thorin, send())).resolves.toEqual({
      id: 'req-move',
    })
    expect(prismaMock.rollRequest.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ actorId: THORIN, payload: send() }),
      }),
    )
  })

  it('refuses a distribution among others than the party’s characters as its sheet has them, before what it holds', async () => {
    given({ transferFeatures: ON })
    company()
    for (const input of [
      distribute([THORIN]),
      // Short too: who it's shared among is checked first.
      distribute([THORIN], { gp: 104 }),
    ]) {
      await expect(createTransferRequest(thorin, input)).resolves.toEqual({
        status: 422,
        reason: 'members',
      })
    }
    // A sheet with none: the module's not sent one yet.
    prismaMock.groupSheet.findUnique.mockResolvedValue(null)
    await expect(createTransferRequest(thorin, distribute())).resolves.toEqual({
      status: 422,
      reason: 'members',
    })
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it('refuses a distribution of more than the party holds as short, then too few for each as split', async () => {
    given({ transferFeatures: ON })
    company()
    await expect(
      createTransferRequest(thorin, distribute(undefined, { gp: 104 })),
    ).resolves.toEqual({ status: 422, reason: 'short' })
    await expect(
      createTransferRequest(thorin, distribute(undefined, { cp: 1 })),
    ).resolves.toEqual({ status: 422, reason: 'split' })
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it('refuses a distribution while another move of the party’s coins is on its way, and a coins move while one is', async () => {
    given({
      transferFeatures: ON,
      held: [pending({ from: COMPANY, to: VEX, currency: { gp: 2 } })],
    })
    company()
    await expect(createTransferRequest(thorin, distribute())).resolves.toEqual({
      status: 409,
      reason: 'moving',
    })

    given({
      transferFeatures: ON,
      held: [
        pending({ from: COMPANY, among: [THORIN, VEX], currency: { gp: 103 } }),
      ],
    })
    await expect(createTransferRequest(thorin, send())).resolves.toEqual({
      status: 409,
      reason: 'moving',
    })
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })
})

/** So many gp to Vex, of Thorin's 15. */
const handOut = (gp = 2, from = THORIN) =>
  move({ from, each: [VEX], currency: { gp } })

describe('db/transfers, a character’s coins handed out, from module 0.49.0', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
    for (const mock of [
      prismaMock.campaign.findUnique,
      prismaMock.groupSheet.findUnique,
      prismaMock.actorSheet.findUnique,
      prismaMock.rollRequest.count,
      prismaMock.rollRequest.findMany,
      prismaMock.rollRequest.create,
      prismaMock.rollRequest.deleteMany,
    ]) {
      mock.mockReset()
    }
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('takes a hand-out as it’s sent, from its player and from the Gamemaster as the giver, where the module hands coins out', async () => {
    for (const seat of [thorin, gm()]) {
      given({ transferFeatures: ['partySends', 'distribute', 'handOut'] })
      await expect(createTransferRequest(seat, handOut())).resolves.toEqual({
        id: 'req-move',
      })
    }
    const { kind, actorId, payload } =
      prismaMock.rollRequest.create.mock.calls[0][0].data
    expect({ kind, actorId, payload }).toEqual({
      kind: 'transfer',
      actorId: THORIN,
      payload: handOut(),
    })
    // The giver's own sheet is what it's checked against.
    expect(prismaMock.actorSheet.findUnique).toHaveBeenCalledWith({
      where: { campaignActor: { campaignId: 'c1', actorId: THORIN } },
      select: { data: true },
    })
  })

  it('refuses one while the module hands none out, as before 0.49.0, for either seat', async () => {
    for (const transferFeatures of [
      [],
      ['partySends', 'distribute', 'change'],
    ]) {
      for (const seat of [thorin, gm()]) {
        given({ transferFeatures })
        await expect(createTransferRequest(seat, handOut())).resolves.toEqual({
          status: 409,
          reason: 'unavailable',
        })
      }
    }
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it('pays more of a coin than the giver holds with other coins only where the module says it does', async () => {
    // 16 gp of 15: the game is left to decide where it pays with other coins.
    given({ transferFeatures: ['handOut', 'change'] })
    await expect(createTransferRequest(thorin, handOut(16))).resolves.toEqual({
      id: 'req-move',
    })
    given({ transferFeatures: ['handOut'] })
    await expect(createTransferRequest(thorin, handOut(16))).resolves.toEqual({
      status: 422,
      reason: 'short',
    })
  })

  it('refuses one of another’s coins, or a party’s, as not the seat’s, and one while a move of the giver’s coins is on its way', async () => {
    given({ transferFeatures: ['handOut'] })
    await expect(
      createTransferRequest(gm(), handOut(2, COMPANY)),
    ).resolves.toEqual({ status: 422, reason: 'not-yours' })
    given({
      transferFeatures: ['handOut'],
      held: [pending({ from: THORIN, to: VEX, currency: { gp: 1 } })],
    })
    await expect(createTransferRequest(thorin, handOut())).resolves.toEqual({
      status: 409,
      reason: 'moving',
    })
  })
})

const give = (id: string) =>
  move({ from: THORIN, to: VEX, items: [{ id, quantity: 1 }] })

describe('db/transfers, a move beside a removal on its way, from module 0.33.0', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
    for (const mock of [
      prismaMock.campaign.findUnique,
      prismaMock.actorSheet.findUnique,
      prismaMock.rollRequest.count,
      prismaMock.rollRequest.findMany,
      prismaMock.rollRequest.create,
      prismaMock.rollRequest.deleteMany,
    ]) {
      mock.mockReset()
    }
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  /** Thorin's things: a Potion of Healing, and a Backpack holding a Rope. */
  const inventory = {
    ...partyStash(),
    sections: [
      {
        id: 'consumable',
        label: 'Consumables',
        items: [
          sheetItem({
            id: 'potionThorin',
            name: 'Potion of Healing',
            quantity: 1,
          }),
        ],
      },
    ],
    containers: [
      {
        ...sheetItem({ id: 'backpack0001', name: 'Backpack', quantity: 1 }),
        type: 'container',
        capacity: null,
        contents: [
          sheetItem({ id: 'rope00000001', name: 'Rope', quantity: 1 }),
        ],
      },
    ],
  }
  /** Thorin's removals on their way, of these items, as found by the query. */
  const removing = (...items: string[]) => {
    prismaMock.campaign.findUnique.mockResolvedValue({
      transfersEnabled: true,
      transferFeatures: [],
      bridgePolledAt: ago(5000),
      characters: [
        { id: THORIN, name: 'Thorin' },
        { id: VEX, name: 'Vex' },
      ],
      groups: [ironCompany()],
    } as any)
    prismaMock.actorSheet.findUnique.mockResolvedValue({
      data: characterSheet({ inventory }),
    } as any)
    prismaMock.rollRequest.count.mockResolvedValue(0)
    prismaMock.rollRequest.findMany.mockResolvedValue(
      items.map(item => ({
        kind: 'remove',
        payload: {
          kind: 'remove',
          mode: 0,
          explicit: false,
          extras: [],
          dice: [],
          remove: { item, quantity: 1, held: 1 },
        },
      })) as any,
    )
    prismaMock.rollRequest.create.mockResolvedValue({ id: 'req-move' } as any)
  }
  it('refuses a give of the item being removed, from the same seat', async () => {
    removing('potionThorin')
    await expect(
      createTransferRequest(thorin, give('potionThorin')),
    ).resolves.toEqual({ status: 409, reason: 'moving' })
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it('refuses a give of what a container being removed holds, and of the container something in it is being removed from', async () => {
    removing('backpack0001')
    await expect(
      createTransferRequest(thorin, give('rope00000001')),
    ).resolves.toEqual({ status: 409, reason: 'moving' })
    removing('rope00000001')
    await expect(
      createTransferRequest(thorin, give('backpack0001')),
    ).resolves.toEqual({ status: 409, reason: 'moving' })
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it('takes a give of another item', async () => {
    removing('backpack0001')
    await expect(
      createTransferRequest(thorin, give('potionThorin')),
    ).resolves.toEqual({ id: 'req-move' })
  })

  it('refuses a move of its coins while a change to them is on its way, from module 0.49.0, and takes one of an item, or of a party’s coins', async () => {
    /** Thorin's coins being taken away, on their way from the seat. */
    const paying = () => {
      removing()
      prismaMock.groupSheet.findUnique.mockResolvedValue({
        data: { members: [], inventory: partyStash() },
      } as any)
      prismaMock.rollRequest.findMany.mockResolvedValue([
        {
          kind: 'coins',
          payload: {
            kind: 'coins',
            mode: 0,
            explicit: false,
            extras: [],
            dice: [],
            coins: { op: 'remove', currency: { gp: 5 } },
          },
        },
      ] as any)
    }
    paying()
    await expect(
      createTransferRequest(
        thorin,
        move({ from: THORIN, to: VEX, currency: { gp: 1 } }),
      ),
    ).resolves.toEqual({ status: 409, reason: 'moving' })
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
    // Its items aren't its coins, nor are a party's coins the character's.
    for (const other of [give('potionThorin'), takeCoins(1)]) {
      paying()
      await expect(createTransferRequest(thorin, other)).resolves.toEqual({
        id: 'req-move',
      })
    }
  })

  it('stores a move sent as typed in without it: nothing is typed in for a move', async () => {
    removing()
    await expect(
      createTransferRequest(thorin, { ...give('potionThorin'), typed: true }),
    ).resolves.toEqual({ id: 'req-move' })
    const { payload } = prismaMock.rollRequest.create.mock.calls[0][0].data
    expect(payload).toEqual(give('potionThorin'))
    expect(payload).not.toHaveProperty('typed')
  })

  it('stores no rerolls kept with it either, from module 0.42.0: nothing is rolled for a move', async () => {
    removing()
    await createTransferRequest(thorin, {
      ...give('potionThorin'),
      typed: true,
      rerolls: 'kept',
    })
    const { payload } = prismaMock.rollRequest.create.mock.calls[0][0].data
    expect(payload).toEqual(give('potionThorin'))
  })
})
