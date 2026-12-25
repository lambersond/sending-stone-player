/**
 * @jest-environment node
 */
import { Prisma } from '@prisma/client'
import { due, holdCommand, madeBy } from './commands'
import { ROLLS_KEPT_FOR } from '@/constants/sending-stone'
import { PRUNE_EVERY } from '@/db/constants'
import { prismaMock, runTransactions } from '@/utils/test-utils-node'
import type { SheetSeat } from '@/types/character'

describe('db/commands', () => {
  it('notes a key at most once every so often, forgetting each whose time has passed', () => {
    const noted = new Map<string, number>()

    const decisions = [
      due(noted, 'a', 1000, 10_000),
      due(noted, 'b', 1000, 10_500),
      due(noted, 'a', 1000, 10_999),
      due(noted, 'a', 1000, 11_000),
      due(noted, 'c', 1000, 11_600),
    ]

    expect(decisions).toEqual([true, true, false, true, true])
    expect([...noted]).toEqual([
      ['a', 11_000],
      ['c', 11_600],
    ])
    expect(due(noted, 'b', 1000, 11_601)).toBe(true)
    expect(due(noted, 'a', 1000, 11_999)).toBe(false)
  })
})

describe("db/commands, holdCommand, from item 107 at a guest's seat too", () => {
  const NOW = Date.parse('2026-12-11T20:00:00.000Z')
  const row = {
    campaignId: 'c1',
    actorId: 'actor-thorin',
    kind: 'roll',
    payload: { kind: 'ability', ability: 'str' },
  }
  const player: SheetSeat = {
    name: 'Thorin Oakenshield',
    gameUrl: 'https://my-game.forge-vtt.com',
    campaignTitle: 'The Lonely Mountain',
    campaignId: 'c1',
    actorId: 'actor-thorin',
    role: 'player',
    userId: 'user-thorin',
    characterId: 'char-thorin',
  }
  const guest: SheetSeat = {
    ...player,
    userId: 'user-bilbo',
    guest: {
      loanId: 'loan-1',
      via: {
        id: 'char-bilbo',
        name: 'Bilbo',
        actorId: 'actor-bilbo',
        manualDice: false,
      },
    },
  }
  const gm: SheetSeat = {
    ...player,
    role: 'gm',
    userId: 'gm-1',
    characterId: null,
  }
  const held = (seat: SheetSeat, more: Record<string, unknown> = {}) => [
    [
      {
        data: {
          campaignId: 'c1',
          characterId: seat.characterId,
          role: seat.role,
          requestedById: seat.userId,
          ...more,
          actorId: 'actor-thorin',
          kind: 'roll',
          payload: row.payload,
          createdAt: new Date(NOW),
        },
        select: { id: true },
      },
    ],
  ]

  beforeEach(() => {
    prismaMock.rollRequest.create.mockResolvedValue({ id: 'r1' } as any)
    runTransactions()
  })

  it.each([
    ["a player's", player, {}],
    ["the Gamemaster's", gm, {}],
    // The loan's end drops it while it waits; the character's limits and clashes are its player's.
    ["a guest's, naming its loan", guest, { loanId: 'loan-1' }],
  ])("holds %s row as the character's", async (_, seat, more) => {
    await expect(holdCommand(seat, row, NOW)).resolves.toStrictEqual({
      id: 'r1',
    })
    expect(prismaMock.rollRequest.create.mock.calls).toStrictEqual(
      held(seat, more),
    )
  })

  it("lets each seat's older rows go at most once every ten minutes", async () => {
    const at = { campaignId: 'c1', actorId: 'actor-1' }
    const seats = [
      { ...player, ...at, characterId: 'char-1' },
      { ...gm, ...at },
      { ...gm, ...at, actorId: 'actor-2' },
      { ...gm, ...at, campaignId: 'c2' },
    ]
    const sendAll = async (now: number) => {
      for (const seat of seats) {
        const { campaignId, actorId } = seat
        await holdCommand(seat, { ...row, campaignId, actorId }, now)
      }
    }
    await sendAll(NOW)
    await sendAll(NOW + PRUNE_EVERY - 1)

    const createdAt = { lt: new Date(NOW - ROLLS_KEPT_FOR) }
    expect(prismaMock.rollRequest.deleteMany.mock.calls).toEqual(
      seats.map(seat => [{ where: { ...madeBy(seat), createdAt } }]),
    )

    await sendAll(NOW + PRUNE_EVERY)
    expect(prismaMock.rollRequest.deleteMany).toHaveBeenCalledTimes(8)
  })

  it("clears a seat's older rows after what it sent is held, whose id it answers even where that fails", async () => {
    const down = new Error('db down')
    prismaMock.rollRequest.deleteMany.mockRejectedValueOnce(down)
    const logged = jest.spyOn(console, 'error').mockImplementation(() => {})

    await expect(
      holdCommand({ ...player, characterId: 'char-unpruned' }, row, NOW),
    ).resolves.toEqual({ id: 'r1' })

    expect(logged).toHaveBeenCalledWith(expect.any(String), down)
    logged.mockRestore()
    expect(
      prismaMock.rollRequest.create.mock.invocationCallOrder[0],
    ).toBeLessThan(
      prismaMock.rollRequest.deleteMany.mock.invocationCallOrder[0],
    )
  })

  it("holds the Gamemaster's with its campaign's version moved, both or neither, so that the character's player's page asks for it", async () => {
    prismaMock.rollRequest.create.mockReturnValue('its row' as any)
    prismaMock.campaign.update.mockReturnValue('its version' as any)
    prismaMock.$transaction.mockResolvedValueOnce([{ id: 'r1' }, { id: 'c1' }])

    await expect(holdCommand(gm, row, NOW)).resolves.toEqual({ id: 'r1' })

    expect(prismaMock.$transaction.mock.calls).toEqual([
      [['its row', 'its version']],
    ])
    expect(prismaMock.campaign.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: { version: { increment: 1 } },
      select: { id: true },
    })

    const down = new Error('db down')
    prismaMock.$transaction.mockRejectedValueOnce(down)
    await expect(holdCommand(gm, row, NOW)).rejects.toBe(down)
  })

  it.each([
    ["a player's", player],
    ["a guest's", guest],
  ])(
    'moves no version for %s, whose own page has it already',
    async (_, seat) => {
      await holdCommand(seat, row, NOW)

      expect(prismaMock.$transaction).not.toHaveBeenCalled()
      expect(prismaMock.campaign.update).not.toHaveBeenCalled()
    },
  )

  it("refuses a guest's row whose loan ended after the seat was read, as a campaign gone is", async () => {
    prismaMock.rollRequest.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Refused', {
        code: 'P2003',
        clientVersion: Prisma.prismaVersion.client,
        meta: {
          modelName: 'RollRequest',
          constraint: 'roll_request_loanId_fkey',
        },
      }),
    )

    await expect(holdCommand(guest, row, NOW)).resolves.toStrictEqual({
      status: 409,
      reason: 'unavailable',
    })
    expect(prismaMock.rollRequest.deleteMany).not.toHaveBeenCalled()

    const down = new Error('db down')
    prismaMock.rollRequest.create.mockRejectedValue(down)
    await expect(holdCommand(guest, row, NOW)).rejects.toBe(down)
  })
})
