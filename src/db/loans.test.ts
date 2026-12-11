/**
 * @jest-environment node
 */
import { Prisma } from '@prisma/client'
import { mockDeep, mockReset } from 'jest-mock-extended'
import {
  giveBack,
  heldLoan,
  lendCharacter,
  loanEnd,
  markLoanChatRead,
  seatLoans,
  setLoanManualDice,
  takeBackAsGm,
  takeBackAsPlayer,
} from './loans'
import { prismaFake, prismaMock, resetPrisma } from '@/utils/test-utils-node'
import type { SheetSeat } from '@/types/character'

const NOW = new Date('2026-12-11T20:00:00.000Z')

const refused = (code: string, meta: Record<string, unknown>) =>
  new Prisma.PrismaClientKnownRequestError('Refused', {
    code,
    clientVersion: Prisma.prismaVersion.client,
    meta,
  })

/** A foreign key gone, as Postgres refused it with Prisma 6.19.3 (`taken.ts`). */
const keyGone = (constraint: string) =>
  refused('P2003', { modelName: 'CharacterLoan', constraint })

const ROSTER = [
  { id: 'actor-thorin', name: 'Thorin Oakenshield' },
  { id: 'actor-bilbo', name: 'Bilbo' },
  { id: 'actor-vex', name: 'Vex' },
  { id: 'actor-gm', name: 'Gandalf' },
]

const character = (
  id: string,
  userId: string,
  actorId: string | null,
  campaignId = 'c1',
) => ({ id, userId, actorId, campaignId })

/** A campaign of the Gamemaster's, its players' characters and one other campaign's. */
const world = () => ({
  campaign: [
    { id: 'c1', ownerId: 'gm-1', version: 3, characters: ROSTER },
    { id: 'c2', ownerId: 'gm-2', version: 1, characters: ROSTER },
  ],
  character: [
    character('char-thorin', 'user-thorin', 'actor-thorin'),
    character('char-bilbo', 'user-bilbo', 'actor-bilbo'),
    character('char-vex', 'user-vex', 'actor-vex'),
    // The Gamemaster's own, as a player of their campaign.
    character('char-gm', 'gm-1', 'actor-gm'),
    // Chosen, with no actor yet.
    character('char-new', 'user-new', null),
    // Its actor gone from the roster.
    character('char-gone', 'user-gone', 'actor-smaug'),
    // Another of Thorin's player's in the campaign.
    character('char-dwalin', 'user-thorin', 'actor-vex'),
    character('char-elsewhere', 'user-else', 'actor-thorin', 'c2'),
  ],
  characterLoan: [] as Record<string, unknown>[],
  characterLoanEnd: [
    // Thorin taken back from Bilbo once, and from Vex once.
    {
      id: 'end-1',
      characterId: 'char-thorin',
      guestCharacterId: 'char-bilbo',
    },
    { id: 'end-2', characterId: 'char-thorin', guestCharacterId: 'char-vex' },
  ],
})

/** Thorin, lent anew to Vex after the loan a stale page showed (`loan-0`) ended. */
const lentAnew = () => ({
  campaign: [{ id: 'c1', ownerId: 'gm-1', version: 5 }],
  characterLoan: [
    {
      id: 'loan-1',
      campaignId: 'c1',
      characterId: 'char-thorin',
      guestCharacterId: 'char-vex',
      campaign: { ownerId: 'gm-1' },
      character: { userId: 'user-thorin' },
      guestCharacter: { userId: 'user-vex' },
    },
  ],
  rollRequest: [
    { id: 'r1', loanId: 'loan-1', status: 'claimed' },
    { id: 'r2', loanId: 'loan-1', status: 'pending' },
  ],
  characterLoanEnd: [] as Record<string, unknown>[],
})

/** A loan as `seatLoans` reads it; only Vex's with its typed-dice switch on. */
const seatLoan = (
  id: string,
  characterId: string,
  name: string,
  guestCharacterId: string,
  guest: string,
) => ({
  id,
  characterId,
  guestCharacterId,
  actorId: `actor-${characterId.slice(5)}`,
  manualDice: id === 'loan-vex',
  character: { name },
  guestCharacter: { name: guest },
})

// The writes in the order they ran. A Prisma promise runs only once awaited, so each of these notes
// its write as `await` reads its `then`: a write made but never awaited, or awaited late, is seen,
// where a mock's calls count each from when it was made.
const ran: string[] = []
const lazy = (name: string, value: unknown) =>
  new Proxy(Promise.resolve(value), {
    get: (made, key) => {
      if (key === 'then') ran.push(name)
      const read: unknown = Reflect.get(made, key)
      return typeof read === 'function' ? read.bind(made) : read
    },
  }) as never

describe('db/loans', () => {
  beforeEach(() => {
    // Each case's fake or answers its own: none left by the case before.
    resetPrisma()
    ran.length = 0
    jest.useFakeTimers({ now: NOW })
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  describe('lendCharacter', () => {
    it("lends the Gamemaster's campaign's character to another player in one transaction: the pair's old end forgotten, the loan made with its actor, the version bumped", async () => {
      const fake = prismaFake(world())

      await expect(
        lendCharacter('gm-1', 'c1', 'char-thorin', 'char-bilbo'),
      ).resolves.toBe(true)

      expect(fake.tables.characterLoan).toStrictEqual([
        {
          id: 'characterLoan-1',
          campaignId: 'c1',
          characterId: 'char-thorin',
          actorId: 'actor-thorin',
          guestCharacterId: 'char-bilbo',
        },
      ])
      // Only the end of the same pair: Vex's taking back is another's.
      expect(fake.tables.characterLoanEnd.map(({ id }) => id)).toStrictEqual([
        'end-2',
      ])
      expect(fake.tables.campaign[0].version).toBe(4)
      expect(fake.tables.campaign[1].version).toBe(1)
      expect(
        fake.calls.map(({ model, method }) => `${model}.${method}`),
      ).toStrictEqual([
        '$transaction.',
        'campaign.findFirst',
        'character.findFirst',
        'character.findFirst',
        'characterLoanEnd.deleteMany',
        'characterLoan.create',
        'campaign.update',
      ])
      expect(prismaMock.campaign.findFirst).toHaveBeenCalledWith({
        where: { id: 'c1', ownerId: 'gm-1' },
        select: { characters: true },
      })
    })

    it("makes every read and write on its transaction's own client, each write run in turn: the pair's old end forgotten, the loan made, the version bumped", async () => {
      // A client of its own, apart from `prismaMock`, which `prismaFake`'s transaction runs its
      // callback over: so that a read or write made outside the transaction is seen.
      const tx = mockDeep<Prisma.TransactionClient>()
      prismaMock.$transaction.mockImplementation((run: any) => run(tx))
      tx.campaign.findFirst.mockResolvedValue({ characters: ROSTER } as any)
      tx.character.findFirst
        .mockResolvedValueOnce(
          character('char-thorin', 'user-thorin', 'actor-thorin') as any,
        )
        .mockResolvedValueOnce(
          character('char-bilbo', 'user-bilbo', 'actor-bilbo') as any,
        )
      tx.characterLoanEnd.deleteMany.mockImplementation(() =>
        lazy('forget', { count: 1 }),
      )
      tx.characterLoan.create.mockImplementation(() =>
        lazy('lend', { id: 'loan-1' }),
      )
      tx.campaign.update.mockImplementation(() => lazy('bump', {}))

      await expect(
        lendCharacter('gm-1', 'c1', 'char-thorin', 'char-bilbo'),
      ).resolves.toBe(true)
      // Each write awaited, so run, before the next: a loan committed with its version unbumped
      // is never seen by its campaign's pages, and an old end left would tell the guest's page of
      // a taking back after a later give back.
      expect(ran).toStrictEqual(['forget', 'lend', 'bump'])

      expect(tx.campaign.findFirst).toHaveBeenCalledWith({
        where: { id: 'c1', ownerId: 'gm-1' },
        select: { characters: true },
      })
      expect(tx.character.findFirst.mock.calls).toStrictEqual([
        [
          {
            where: { id: 'char-thorin', campaignId: 'c1' },
            select: { actorId: true, userId: true },
          },
        ],
        [
          {
            where: { id: 'char-bilbo', campaignId: 'c1' },
            select: { actorId: true, userId: true },
          },
        ],
      ])
      expect(tx.characterLoanEnd.deleteMany).toHaveBeenCalledWith({
        where: { characterId: 'char-thorin', guestCharacterId: 'char-bilbo' },
      })
      expect(tx.characterLoan.create).toHaveBeenCalledWith({
        data: {
          campaignId: 'c1',
          characterId: 'char-thorin',
          actorId: 'actor-thorin',
          guestCharacterId: 'char-bilbo',
        },
        select: { id: true },
      })
      expect(tx.campaign.update).toHaveBeenCalledWith({
        where: { id: 'c1' },
        data: { version: { increment: 1 } },
      })

      expect(prismaMock.campaign.findFirst).not.toHaveBeenCalled()
      expect(prismaMock.character.findFirst).not.toHaveBeenCalled()
      expect(prismaMock.characterLoanEnd.deleteMany).not.toHaveBeenCalled()
      expect(prismaMock.characterLoan.create).not.toHaveBeenCalled()
      expect(prismaMock.campaign.update).not.toHaveBeenCalled()
    })

    it('lends to a player whose own character is lent out (choice 17)', async () => {
      const fake = prismaFake({
        ...world(),
        characterLoan: [
          {
            id: 'loan-bilbo',
            campaignId: 'c1',
            characterId: 'char-bilbo',
            actorId: 'actor-bilbo',
            guestCharacterId: 'char-vex',
          },
        ],
      })

      await expect(
        lendCharacter('gm-1', 'c1', 'char-thorin', 'char-bilbo'),
      ).resolves.toBe(true)
      expect(fake.tables.characterLoan).toHaveLength(2)
    })

    it.each([
      [
        "a campaign not the owner's",
        'gm-2',
        'c1',
        'char-thorin',
        'char-bilbo',
        'gone',
      ],
      ['no such campaign', 'gm-1', 'c9', 'char-thorin', 'char-bilbo', 'gone'],
      ['no such character', 'gm-1', 'c1', 'char-x', 'char-bilbo', 'gone'],
      [
        'a character with no actor',
        'gm-1',
        'c1',
        'char-new',
        'char-bilbo',
        'gone',
      ],
      [
        'a character whose actor left the roster',
        'gm-1',
        'c1',
        'char-gone',
        'char-bilbo',
        'gone',
      ],
      [
        "the Gamemaster's own character",
        'gm-1',
        'c1',
        'char-gm',
        'char-bilbo',
        'gone',
      ],
      [
        "another campaign's character",
        'gm-1',
        'c1',
        'char-elsewhere',
        'char-bilbo',
        'gone',
      ],
      [
        "the guest the Gamemaster's",
        'gm-1',
        'c1',
        'char-thorin',
        'char-gm',
        'guest-gone',
      ],
      [
        "the guest another of the character's player's",
        'gm-1',
        'c1',
        'char-thorin',
        'char-dwalin',
        'guest-gone',
      ],
      [
        'the guest the character itself',
        'gm-1',
        'c1',
        'char-thorin',
        'char-thorin',
        'guest-gone',
      ],
      [
        'the guest with no actor',
        'gm-1',
        'c1',
        'char-thorin',
        'char-new',
        'guest-gone',
      ],
      [
        "the guest another campaign's",
        'gm-1',
        'c1',
        'char-thorin',
        'char-elsewhere',
        'guest-gone',
      ],
      ['no such guest', 'gm-1', 'c1', 'char-thorin', 'char-x', 'guest-gone'],
    ])(
      'refuses %s, changing nothing',
      async (
        _,
        ownerId,
        campaignId,
        characterId,
        guestCharacterId,
        refusal,
      ) => {
        const fake = prismaFake(world())

        await expect(
          lendCharacter(ownerId, campaignId, characterId, guestCharacterId),
        ).resolves.toBe(refusal)
        expect(fake.tables).toStrictEqual(world())
      },
    )

    it('refuses a character lent meanwhile, from another tab', async () => {
      prismaFake(world())
      prismaMock.characterLoan.create.mockRejectedValueOnce(
        refused('P2002', {
          modelName: 'CharacterLoan',
          target: ['characterId'],
        }),
      )

      await expect(
        lendCharacter('gm-1', 'c1', 'char-thorin', 'char-bilbo'),
      ).resolves.toBe('lent')
      expect(prismaMock.campaign.update).not.toHaveBeenCalled()
    })

    it.each([
      ['character_loan_guestCharacterId_fkey', 'guest-gone'],
      ['character_loan_characterId_fkey', 'gone'],
      ['character_loan_campaignId_fkey', 'gone'],
    ])(
      'refuses a loan whose %s went between its reads and its write, as %s',
      async (constraint, refusal) => {
        prismaFake(world())
        prismaMock.characterLoan.create.mockRejectedValueOnce(
          keyGone(constraint),
        )

        await expect(
          lendCharacter('gm-1', 'c1', 'char-thorin', 'char-bilbo'),
        ).resolves.toBe(refusal)
      },
    )

    it.each([
      ['another key gone', keyGone('roll_request_loanId_fkey')],
      ['any other failure', new Error('db down')],
    ])('passes on %s', async (_, error) => {
      prismaFake(world())
      prismaMock.characterLoan.create.mockRejectedValueOnce(error)

      await expect(
        lendCharacter('gm-1', 'c1', 'char-thorin', 'char-bilbo'),
      ).rejects.toBe(error)
    })
  })

  describe('the ends: taking back and giving back', () => {
    // The interactive transaction's own client, apart from `prismaMock`, so that a write made
    // outside it is seen.
    const tx = mockDeep<Prisma.TransactionClient>()
    const shown = {
      id: 'loan-1',
      characterId: 'char-thorin',
      guestCharacterId: 'char-bilbo',
    }
    const pair = { characterId: 'char-thorin', guestCharacterId: 'char-bilbo' }

    beforeEach(() => {
      mockReset(tx)
      prismaMock.$transaction.mockImplementation((run: any) => run(tx))
      tx.characterLoan.findFirst.mockResolvedValue(shown as any)
      tx.rollRequest.updateMany.mockImplementation(() =>
        lazy('detach', { count: 1 }),
      )
      tx.campaign.updateMany.mockImplementation(() =>
        lazy('bump', { count: 1 }),
      )
      tx.characterLoan.deleteMany.mockImplementation(() =>
        lazy('delete', { count: 1 }),
      )
      tx.characterLoanEnd.upsert.mockImplementation(() => lazy('keep', {}))
    })

    const ENDS = [
      [
        'takeBackAsPlayer',
        () => takeBackAsPlayer('user-thorin', 'char-thorin', 'loan-1'),
        { character: { is: { userId: 'user-thorin' } } },
        [
          [
            {
              where: { characterId_guestCharacterId: pair },
              create: { ...pair, byGm: false, endedAt: NOW },
              update: { byGm: false, endedAt: NOW },
            },
          ],
        ],
      ],
      [
        'takeBackAsGm',
        () => takeBackAsGm('gm-1', 'c1', 'char-thorin', 'loan-1'),
        { campaignId: 'c1', campaign: { is: { ownerId: 'gm-1' } } },
        [
          [
            {
              where: { characterId_guestCharacterId: pair },
              create: { ...pair, byGm: true, endedAt: NOW },
              update: { byGm: true, endedAt: NOW },
            },
          ],
        ],
      ],
      [
        'giveBack',
        () => giveBack('user-bilbo', 'char-thorin', 'loan-1'),
        { guestCharacter: { is: { userId: 'user-bilbo' } } },
        // The guest's page goes with the loan: nothing to tell it.
        [],
      ],
    ] as const

    it.each(ENDS)(
      "%s ends the loan its page showed, scoped by who ends it, on its transaction's own client: its rows detached and its campaign bumped before the delete",
      async (_, end, scope) => {
        await expect(end()).resolves.toBe(true)

        expect(prismaMock.$transaction).toHaveBeenCalledTimes(1)
        expect(tx.characterLoan.findFirst).toHaveBeenCalledWith({
          where: { id: 'loan-1', characterId: 'char-thorin', ...scope },
          select: { id: true, characterId: true, guestCharacterId: true },
        })
        // The rows Foundry has stay the character's history; those pending go with the loan.
        expect(tx.rollRequest.updateMany).toHaveBeenCalledWith({
          where: { loan: { is: { id: 'loan-1' } }, status: { not: 'pending' } },
          data: { loanId: null },
        })
        expect(tx.campaign.updateMany).toHaveBeenCalledWith({
          where: { loans: { some: { id: 'loan-1' } } },
          data: { version: { increment: 1 } },
        })
        expect(tx.characterLoan.deleteMany).toHaveBeenCalledWith({
          where: { id: 'loan-1' },
        })
        expect(ran.slice(0, 3)).toStrictEqual(['detach', 'bump', 'delete'])

        expect(prismaMock.characterLoan.findFirst).not.toHaveBeenCalled()
        expect(prismaMock.rollRequest.updateMany).not.toHaveBeenCalled()
        expect(prismaMock.campaign.updateMany).not.toHaveBeenCalled()
        expect(prismaMock.characterLoan.deleteMany).not.toHaveBeenCalled()
        expect(prismaMock.characterLoanEnd.upsert).not.toHaveBeenCalled()
      },
    )

    it.each(ENDS)(
      "%s keeps who took the loan back for the guest's page, after the delete, as each way writes it",
      async (_, end, _scope, written) => {
        await end()

        expect(tx.characterLoanEnd.upsert.mock.calls).toStrictEqual(written)
        expect(ran.slice(ran.indexOf('delete') + 1)).toStrictEqual(
          written.map(() => 'keep'),
        )
      },
    )

    it.each(ENDS)(
      '%s ends nothing where the loan went between its read and its delete',
      async (_, end) => {
        tx.characterLoan.deleteMany.mockResolvedValue({ count: 0 })

        await expect(end()).resolves.toBe(false)
        expect(tx.characterLoanEnd.upsert).not.toHaveBeenCalled()
      },
    )
  })

  describe('the ends, asked by anyone else or of a loan ended and lent anew', () => {
    it.each([
      [
        'another player taking back',
        () => takeBackAsPlayer('user-vex', 'char-thorin', 'loan-1'),
      ],
      [
        "the player taking back another's",
        () => takeBackAsPlayer('user-thorin', 'char-vex', 'loan-1'),
      ],
      [
        'a stale take back',
        () => takeBackAsPlayer('user-thorin', 'char-thorin', 'loan-0'),
      ],
      [
        'another Gamemaster',
        () => takeBackAsGm('gm-2', 'c1', 'char-thorin', 'loan-1'),
      ],
      [
        'the Gamemaster, through another campaign',
        () => takeBackAsGm('gm-1', 'c2', 'char-thorin', 'loan-1'),
      ],
      [
        "a Gamemaster's stale take back",
        () => takeBackAsGm('gm-1', 'c1', 'char-thorin', 'loan-0'),
      ],
      [
        'the player giving back',
        () => giveBack('user-thorin', 'char-thorin', 'loan-1'),
      ],
      [
        'a stale give back',
        () => giveBack('user-vex', 'char-thorin', 'loan-0'),
      ],
    ])(
      'ends nothing for %s: the newer loan, its rows and its campaign stay',
      async (_, end) => {
        const fake = prismaFake(lentAnew())

        await expect(end()).resolves.toBe(false)
        expect(fake.tables).toStrictEqual(lentAnew())
      },
    )
  })

  it("finds a character lent to the user through one of their own, the loan's place and switch with it", async () => {
    prismaMock.characterLoan.findFirst.mockResolvedValue({
      id: 'loan-1',
    } as any)
    await expect(heldLoan('user-bilbo', 'char-thorin')).resolves.toEqual({
      id: 'loan-1',
    })
    // The whole select: the seat is made only while both characters' campaigns and the lent one's
    // actor are the loan's (`loanSeat`), so a field left out would seat no guest.
    expect(prismaMock.characterLoan.findFirst.mock.calls).toStrictEqual([
      [
        {
          where: {
            characterId: 'char-thorin',
            guestCharacter: { is: { userId: 'user-bilbo' } },
          },
          select: {
            id: true,
            campaignId: true,
            actorId: true,
            chatReadAt: true,
            manualDice: true,
            character: {
              select: {
                id: true,
                name: true,
                gameUrl: true,
                campaignTitle: true,
                campaignId: true,
                actorId: true,
                campaign: { select: { title: true, origin: true } },
              },
            },
            guestCharacter: {
              select: {
                id: true,
                name: true,
                campaignId: true,
                actorId: true,
                manualDice: true,
              },
            },
          },
        },
      ],
    ])

    prismaMock.characterLoan.findFirst.mockResolvedValue(null)
    await expect(heldLoan('user-vex', 'char-thorin')).resolves.toBeUndefined()
  })

  it("says who last took a character back from the user's, newest first", async () => {
    prismaMock.characterLoanEnd.findFirst.mockResolvedValue({
      byGm: true,
      character: { name: 'Thorin Oakenshield' },
      guestCharacter: { id: 'char-bilbo', name: 'Bilbo' },
    } as any)

    await expect(loanEnd('user-bilbo', 'char-thorin')).resolves.toStrictEqual({
      name: 'Thorin Oakenshield',
      byGm: true,
      back: { id: 'char-bilbo', name: 'Bilbo' },
    })
    expect(prismaMock.characterLoanEnd.findFirst).toHaveBeenCalledWith({
      where: {
        characterId: 'char-thorin',
        guestCharacter: { is: { userId: 'user-bilbo' } },
      },
      orderBy: { endedAt: 'desc' },
      select: {
        byGm: true,
        character: { select: { name: true } },
        guestCharacter: { select: { id: true, name: true } },
      },
    })

    prismaMock.characterLoanEnd.findFirst.mockResolvedValue(null)
    await expect(loanEnd('user-vex', 'char-thorin')).resolves.toBeUndefined()
  })

  it("moves how far a guest has read a lent character's chat only forward, on their own loan", async () => {
    const readAt = new Date('2026-12-11T19:55:00.000Z')
    await markLoanChatRead('user-bilbo', 'char-thorin', readAt)

    expect(prismaMock.characterLoan.updateMany).toHaveBeenCalledWith({
      where: {
        characterId: 'char-thorin',
        guestCharacter: { is: { userId: 'user-bilbo' } },
        OR: [{ chatReadAt: null }, { chatReadAt: { lt: readAt } }],
      },
      data: { chatReadAt: readAt },
    })
  })

  it("remembers a guest's typed-dice switch on their own loan", async () => {
    await setLoanManualDice('user-bilbo', 'char-thorin', true)

    expect(prismaMock.characterLoan.updateMany).toHaveBeenCalledWith({
      where: {
        characterId: 'char-thorin',
        guestCharacter: { is: { userId: 'user-bilbo' } },
      },
      data: { manualDice: true },
    })
  })

  describe('seatLoans', () => {
    const seat: SheetSeat = {
      name: 'Bilbo',
      gameUrl: 'https://my-game.forge-vtt.com',
      campaignTitle: 'The Lonely Mountain',
      campaignId: 'c1',
      actorId: 'actor-bilbo',
      role: 'player',
      userId: 'user-bilbo',
      characterId: 'char-bilbo',
    }
    const via = {
      id: 'char-bilbo',
      name: 'Bilbo',
      actorId: 'actor-bilbo',
      manualDice: false,
    }
    const select = {
      id: true,
      characterId: true,
      guestCharacterId: true,
      actorId: true,
      manualDice: true,
      character: { select: { name: true } },
      guestCharacter: { select: { name: true } },
    }

    // The strip's order is `orderedLinks`' (its own cases): here the loans are read in it.
    it("reads, at the player's own page, in one query, the characters lent to them through it and its own loan", async () => {
      prismaMock.characterLoan.findMany.mockResolvedValue([
        seatLoan('loan-thorin', 'char-thorin', 'Thorin', 'char-bilbo', 'Bilbo'),
        seatLoan('loan-vex', 'char-vex', 'Vex', 'char-bilbo', 'Bilbo'),
        seatLoan('loan-bilbo', 'char-bilbo', 'Bilbo', 'char-dori', 'Dori'),
      ] as any)

      await expect(seatLoans(seat)).resolves.toStrictEqual({
        links: [
          {
            characterId: 'char-thorin',
            name: 'Thorin',
            actorId: 'actor-thorin',
            manualDice: false,
            status: 'lent',
          },
          {
            characterId: 'char-vex',
            name: 'Vex',
            actorId: 'actor-vex',
            manualDice: true,
            status: 'lent',
          },
        ],
        lentTo: { loanId: 'loan-bilbo', name: 'Dori' },
      })
      expect(prismaMock.characterLoan.findMany).toHaveBeenCalledWith({
        where: {
          OR: [
            { guestCharacterId: 'char-bilbo' },
            { characterId: 'char-bilbo' },
          ],
        },
        select,
      })
    })

    it("reads, at a lent character's page, through the guest's own character: it first, then the others lent through it", async () => {
      prismaMock.characterLoan.findMany.mockResolvedValue([
        seatLoan('loan-vex', 'char-vex', 'Vex', 'char-bilbo', 'Bilbo'),
        seatLoan('loan-thorin', 'char-thorin', 'Thorin', 'char-bilbo', 'Bilbo'),
      ] as any)

      const lent: SheetSeat = {
        ...seat,
        characterId: 'char-thorin',
        actorId: 'actor-thorin',
        guest: { loanId: 'loan-thorin', via },
      }
      await expect(seatLoans(lent)).resolves.toStrictEqual({
        links: [
          {
            characterId: 'char-bilbo',
            name: 'Bilbo',
            actorId: 'actor-bilbo',
            manualDice: false,
            status: 'own',
          },
          {
            characterId: 'char-vex',
            name: 'Vex',
            actorId: 'actor-vex',
            manualDice: true,
            status: 'lent',
          },
        ],
      })
      // The lent character's own loan is the guest's seat: never its `lentTo`.
      expect(prismaMock.characterLoan.findMany).toHaveBeenCalledWith({
        where: { guestCharacterId: 'char-bilbo' },
        select,
      })
    })

    const companion = {
      ...seat,
      actorId: 'pony',
      companion: { of: 'char-bilbo', entry: {} },
    } as unknown as SheetSeat
    it.each<[string, SheetSeat]>([
      ["the Gamemaster's seat", { ...seat, role: 'gm', characterId: null }],
      ["a companion's seat", companion],
    ])('reads nothing at %s', async (_, at) => {
      await expect(seatLoans(at)).resolves.toStrictEqual({ links: [] })
      expect(prismaMock.characterLoan.findMany).not.toHaveBeenCalled()
    })
  })
})
