import { Prisma } from '@prisma/client'
import {
  chooseCharacter,
  deleteCharacter,
  getCharacter,
  joinCampaign,
  listCharacters,
  markChatRead,
  setCharacterManualDice,
} from './characters'
import { roster } from '@/mocks/sending-stone'
import { prismaMock } from '@/utils/test-utils-node'

const select = {
  id: true,
  name: true,
  gameUrl: true,
  campaignTitle: true,
  campaignId: true,
  actorId: true,
  chatReadAt: true,
  manualDice: true,
  campaign: { select: { title: true, origin: true } },
}
const row = {
  id: 'char-1',
  name: 'Thorin Oakenshield',
  gameUrl: 'https://old.forge-vtt.com',
  campaignTitle: 'Old title',
  campaignId: 'c1',
  actorId: 'actor-thorin',
  chatReadAt: new Date('2026-10-04T19:02:00.000Z'),
  campaign: {
    title: 'The Lonely Mountain',
    origin: 'https://my-game.forge-vtt.com',
  },
}
// The campaign's current title and game, over what was saved when the character was chosen.
const thorin = {
  id: 'char-1',
  name: 'Thorin Oakenshield',
  gameUrl: 'https://my-game.forge-vtt.com',
  campaignTitle: 'The Lonely Mountain',
  campaignId: 'c1',
  actorId: 'actor-thorin',
  chatReadAt: '2026-10-04T19:02:00.000Z',
}

const taken = () =>
  new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
    code: 'P2002',
    clientVersion: '6',
  })

/** A delete's writes as its array transaction is given them, by name (item 107). */
const namedDeleteWrites = () => {
  prismaMock.rollRequest.updateMany.mockReturnValue('detach' as any)
  prismaMock.campaign.updateMany.mockReturnValue('bump' as any)
  prismaMock.character.deleteMany.mockReturnValue('remove' as any)
}

/** A delete's transaction's answer: the loans' two steps', then the delete's count. */
const deleteCounted = (count: number) =>
  prismaMock.$transaction.mockResolvedValue([
    { count: 0 },
    { count: 0 },
    { count },
  ] as any)

describe('db/characters', () => {
  // From item 107, the list's select also reads each character's loan and the loans it holds.
  const listSelect = {
    ...select,
    loan: { select: { id: true, guestCharacter: { select: { name: true } } } },
    loansHeld: { select: { id: true, character: { select } } },
  }

  it("lists only the user's characters, by name, with their campaign's title", async () => {
    prismaMock.character.findMany.mockResolvedValue([
      { ...row, loan: null, loansHeld: [] },
      {
        ...row,
        id: 'char-2',
        campaignId: null,
        actorId: null,
        chatReadAt: null,
        campaign: null,
        loan: null,
        loansHeld: [],
      },
    ] as any)

    await expect(listCharacters('user-1')).resolves.toStrictEqual([
      { ...thorin, held: [] },
      {
        ...thorin,
        id: 'char-2',
        gameUrl: 'https://old.forge-vtt.com',
        campaignTitle: 'Old title',
        campaignId: null,
        actorId: null,
        chatReadAt: undefined,
        held: [],
      },
    ])
    expect(prismaMock.character.findMany).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
      select: listSelect,
      orderBy: [{ name: 'asc' }, { createdAt: 'asc' }],
    })
  })

  it('lists, in the same query, whom a character is lent to and the characters lent through it (item 107)', async () => {
    const vex = {
      ...row,
      id: 'char-vex',
      name: 'Vex',
      actorId: 'actor-vex',
      chatReadAt: null,
    }
    prismaMock.character.findMany.mockResolvedValue([
      {
        ...row,
        loan: { id: 'loan-1', guestCharacter: { name: 'Bilbo' } },
        loansHeld: [{ id: 'loan-2', character: vex }],
      },
    ] as any)

    await expect(listCharacters('user-1')).resolves.toStrictEqual([
      {
        ...thorin,
        lentTo: { loanId: 'loan-1', name: 'Bilbo' },
        // A character lent reads as its own player's does: its campaign's title and game.
        held: [
          {
            ...thorin,
            id: 'char-vex',
            name: 'Vex',
            actorId: 'actor-vex',
            chatReadAt: undefined,
            loanId: 'loan-2',
          },
        ],
      },
    ])
    expect(prismaMock.character.findMany).toHaveBeenCalledTimes(1)
  })

  it('gets a character only when the user owns it', async () => {
    prismaMock.character.findFirst.mockResolvedValue(row as any)
    await expect(getCharacter('user-1', 'char-1')).resolves.toEqual(thorin)
    expect(prismaMock.character.findFirst).toHaveBeenCalledWith({
      where: { id: 'char-1', userId: 'user-1' },
      select,
    })

    prismaMock.character.findFirst.mockResolvedValue(null)
    await expect(getCharacter('user-1', 'other')).resolves.toBeUndefined()
  })

  describe('joinCampaign', () => {
    const campaign = {
      id: 'c1',
      title: 'The Lonely Mountain',
      origin: 'https://my-game.forge-vtt.com',
      characters: roster,
    }

    it('makes the chosen character for the player', async () => {
      prismaMock.campaign.findUnique.mockResolvedValue(campaign as any)
      prismaMock.character.create.mockResolvedValue({ id: 'char-9' } as any)

      await expect(
        joinCampaign('user-1', 'code-1', 'actor-vex'),
      ).resolves.toEqual({ id: 'char-9' })
      expect(prismaMock.campaign.findUnique).toHaveBeenCalledWith({
        where: { inviteCode: 'code-1' },
        select: { id: true, title: true, origin: true, characters: true },
      })
      expect(prismaMock.character.create).toHaveBeenCalledWith({
        data: {
          name: 'Vex',
          gameUrl: 'https://my-game.forge-vtt.com',
          campaignTitle: 'The Lonely Mountain',
          campaignId: 'c1',
          actorId: 'actor-vex',
          userId: 'user-1',
        },
        select: { id: true },
      })
    })

    it('refuses a link that no longer works', async () => {
      prismaMock.campaign.findUnique.mockResolvedValue(null)
      await expect(joinCampaign('user-1', 'old', 'actor-vex')).resolves.toBe(
        'invalid-invite',
      )
      await expect(joinCampaign('user-1', '', 'actor-vex')).resolves.toBe(
        'invalid-invite',
      )
    })

    it("refuses a character that isn't the campaign's", async () => {
      prismaMock.campaign.findUnique.mockResolvedValue(campaign as any)
      await expect(
        joinCampaign('user-1', 'code-1', 'actor-smaug'),
      ).resolves.toBe('unknown-character')
      expect(prismaMock.character.create).not.toHaveBeenCalled()
    })

    it('refuses a character another player chose first', async () => {
      prismaMock.campaign.findUnique.mockResolvedValue(campaign as any)
      prismaMock.character.create.mockRejectedValue(taken())
      await expect(joinCampaign('user-1', 'code-1', 'actor-vex')).resolves.toBe(
        'taken',
      )

      prismaMock.character.create.mockRejectedValue(new Error('db down'))
      await expect(
        joinCampaign('user-1', 'code-1', 'actor-vex'),
      ).rejects.toThrow('db down')
    })
  })

  describe('chooseCharacter', () => {
    const inCampaign = { campaign: { id: 'c1', characters: roster } }

    it("sets which of its campaign's characters it is", async () => {
      prismaMock.character.findFirst.mockResolvedValue(inCampaign as any)

      await expect(
        chooseCharacter('user-1', 'char-1', 'actor-vex'),
      ).resolves.toBe(true)
      expect(prismaMock.character.findFirst).toHaveBeenCalledWith({
        where: { id: 'char-1', userId: 'user-1' },
        select: { campaign: { select: { id: true, characters: true } } },
      })
      expect(prismaMock.character.update).toHaveBeenCalledWith({
        where: { id: 'char-1' },
        data: { actorId: 'actor-vex', name: 'Vex' },
      })
    })

    it("ends the Magical Recipe Book's link and a loan to another actor, and moves its campaign's version for its open pages, in the same step (module 0.38.0, items 107 and 106)", async () => {
      prismaMock.character.findFirst.mockResolvedValue(inCampaign as any)
      prismaMock.character.update.mockReturnValue('update' as any)
      prismaMock.cookbookLink.deleteMany.mockReturnValue('unlink' as any)
      prismaMock.rollRequest.updateMany.mockReturnValue('detach' as any)
      prismaMock.campaign.updateMany
        .mockReturnValueOnce('bump' as any)
        .mockReturnValueOnce('version' as any)
      prismaMock.characterLoan.deleteMany.mockReturnValue('end' as any)
      prismaMock.$transaction.mockResolvedValue([] as any)

      await expect(
        chooseCharacter('user-1', 'char-1', 'actor-vex'),
      ).resolves.toBe(true)

      // A link or a loan made for this same actor stays: choosing it again keeps them.
      const otherActor = {
        characterId: 'char-1',
        actorId: { not: 'actor-vex' },
      }
      expect(prismaMock.cookbookLink.deleteMany).toHaveBeenCalledWith({
        where: otherActor,
      })
      expect(prismaMock.rollRequest.updateMany).toHaveBeenCalledWith({
        where: { loan: { is: otherActor }, status: { not: 'pending' } },
        data: { loanId: null },
      })
      expect(prismaMock.campaign.updateMany).toHaveBeenCalledWith({
        where: { loans: { some: otherActor } },
        data: { version: { increment: 1 } },
      })
      expect(prismaMock.characterLoan.deleteMany).toHaveBeenCalledWith({
        where: otherActor,
      })
      // With no loan too.
      expect(prismaMock.campaign.updateMany).toHaveBeenLastCalledWith({
        where: { id: 'c1' },
        data: { version: { increment: 1 } },
      })
      expect(prismaMock.$transaction.mock.calls[0][0]).toStrictEqual([
        'update',
        'unlink',
        'detach',
        'bump',
        'end',
        'version',
      ])
    })

    it('says why it could not', async () => {
      prismaMock.character.findFirst.mockResolvedValueOnce(null)
      await expect(chooseCharacter('user-1', 'x', 'actor-vex')).resolves.toBe(
        'missing',
      )
      prismaMock.character.findFirst.mockResolvedValueOnce({
        campaign: null,
      } as any)
      await expect(
        chooseCharacter('user-1', 'char-1', 'actor-vex'),
      ).resolves.toBe('missing')

      prismaMock.character.findFirst.mockResolvedValue(inCampaign as any)
      await expect(
        chooseCharacter('user-1', 'char-1', 'actor-smaug'),
      ).resolves.toBe('unknown-character')

      // Changed on purpose (round 0.38.0 §D9): the update runs in a transaction with the link's
      // delete, which is what fails.
      prismaMock.$transaction.mockRejectedValue(taken())
      await expect(
        chooseCharacter('user-1', 'char-1', 'actor-vex'),
      ).resolves.toBe('taken')

      prismaMock.$transaction.mockRejectedValue(new Error('db down'))
      await expect(
        chooseCharacter('user-1', 'char-1', 'actor-vex'),
      ).rejects.toThrow('db down')
    })
  })

  describe('deleteCharacter', () => {
    it('deletes a character only when the user owns it', async () => {
      namedDeleteWrites()
      deleteCounted(1)
      await expect(deleteCharacter('user-1', 'char-1')).resolves.toBe(true)
      expect(prismaMock.character.deleteMany).toHaveBeenCalledWith({
        where: { id: 'char-1', userId: 'user-1' },
      })

      deleteCounted(0)
      await expect(deleteCharacter('user-1', 'someone-elses')).resolves.toBe(
        false,
      )
    })

    it('ends the loans it is in, lent or held through it, in the same transaction before it goes (item 107)', async () => {
      namedDeleteWrites()
      deleteCounted(1)
      await deleteCharacter('user-1', 'char-1')

      // Only the user's own: their character lent, or their character a loan is held through.
      const loans = {
        OR: [
          { characterId: 'char-1', character: { is: { userId: 'user-1' } } },
          {
            guestCharacterId: 'char-1',
            guestCharacter: { is: { userId: 'user-1' } },
          },
        ],
      }
      expect(prismaMock.rollRequest.updateMany).toHaveBeenCalledWith({
        where: { loan: { is: loans }, status: { not: 'pending' } },
        data: { loanId: null },
      })
      expect(prismaMock.campaign.updateMany).toHaveBeenCalledWith({
        where: { loans: { some: loans } },
        data: { version: { increment: 1 } },
      })
      expect(prismaMock.$transaction.mock.calls[0][0]).toStrictEqual([
        'detach',
        'bump',
        'remove',
      ])
    })
  })

  it('moves how far a character has read its chat only forward', async () => {
    const readAt = new Date('2026-10-04T19:05:00.000Z')
    await markChatRead('user-1', 'char-1', readAt)

    expect(prismaMock.character.updateMany).toHaveBeenCalledWith({
      where: {
        id: 'char-1',
        userId: 'user-1',
        OR: [{ chatReadAt: null }, { chatReadAt: { lt: readAt } }],
      },
      data: { chatReadAt: readAt },
    })
  })
})

describe('db/characters, typing in their own dice, from module 0.32.0', () => {
  it("remembers the player's choice on their own character only", async () => {
    await setCharacterManualDice('user-1', 'char-1', true)

    expect(prismaMock.character.updateMany).toHaveBeenCalledWith({
      where: { id: 'char-1', userId: 'user-1' },
      data: { manualDice: true },
    })
  })

  it('reads the choice back with the character', async () => {
    prismaMock.character.findFirst.mockResolvedValue({
      ...row,
      manualDice: true,
    } as any)

    await expect(getCharacter('user-1', 'char-1')).resolves.toMatchObject({
      manualDice: true,
    })
  })
})
