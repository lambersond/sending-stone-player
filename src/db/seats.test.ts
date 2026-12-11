/**
 * @jest-environment node
 */
import { characterOf, getGmSeat, getPlayerSeat, playerSeat } from './seats'
import { prismaFake, prismaMock, resetPrisma } from '@/utils/test-utils-node'
import type { SheetSeat } from '@/types/character'

/** Foundry's actor ids are letters and digits. */
const campaign = {
  id: 'c1',
  title: 'The Lonely Mountain',
  origin: 'https://my-game.forge-vtt.com',
  characters: [
    { id: 'thorin', name: 'Thorin Oakenshield' },
    { id: 'vex', name: 'Vex' },
  ],
}

describe('db/seats', () => {
  describe('playerSeat', () => {
    it("is the player at their own character's sheet", () => {
      expect(
        playerSeat(
          {
            id: 'char-1',
            name: 'Thorin',
            gameUrl: 'https://my-game.forge-vtt.com',
            campaignTitle: 'The Lonely Mountain',
            campaignId: 'c1',
            actorId: 'actor-thorin',
            chatReadAt: '2026-10-04T19:00:00.000Z',
          },
          'user-1',
        ),
      ).toEqual({
        name: 'Thorin',
        gameUrl: 'https://my-game.forge-vtt.com',
        campaignTitle: 'The Lonely Mountain',
        campaignId: 'c1',
        actorId: 'actor-thorin',
        chatReadAt: '2026-10-04T19:00:00.000Z',
        role: 'player',
        userId: 'user-1',
        characterId: 'char-1',
      })
    })
  })

  describe('getPlayerSeat, from item 107 a guest at a character lent to them too', () => {
    beforeEach(() => {
      // Each case's answers its own: none left by a fake before it.
      resetPrisma()
    })

    const thorin = {
      id: 'char-thorin',
      name: 'Thorin Oakenshield',
      gameUrl: 'https://old.forge-vtt.com',
      campaignTitle: 'Old title',
      campaignId: 'c1',
      actorId: 'actor-thorin',
      campaign: { title: 'The Lonely Mountain', origin: campaign.origin },
    }
    const bilbo = {
      id: 'char-bilbo',
      name: 'Bilbo',
      campaignId: 'c1',
      actorId: 'actor-bilbo',
      manualDice: false,
    }
    // Thorin, lent to Bilbo's player, as `heldLoan` reads it.
    const loan = {
      id: 'loan-1',
      campaignId: 'c1',
      actorId: 'actor-thorin',
      chatReadAt: new Date('2026-12-11T19:30:00.000Z'),
      manualDice: true,
      character: thorin,
      guestCharacter: bilbo,
    }
    const guestSeat: SheetSeat = {
      name: 'Thorin Oakenshield',
      gameUrl: 'https://my-game.forge-vtt.com',
      campaignTitle: 'The Lonely Mountain',
      campaignId: 'c1',
      actorId: 'actor-thorin',
      // The guest's own place in its chat and switch: the loan's, not its player's.
      chatReadAt: '2026-12-11T19:30:00.000Z',
      manualDice: true,
      role: 'player',
      userId: 'user-bilbo',
      characterId: 'char-thorin',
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

    it('seats a player at their own character first, never asking for a loan', async () => {
      prismaMock.character.findFirst.mockResolvedValue({
        ...thorin,
        chatReadAt: null,
        manualDice: false,
      } as any)

      await expect(
        getPlayerSeat('user-thorin', 'char-thorin'),
      ).resolves.toMatchObject({
        role: 'player',
        userId: 'user-thorin',
        characterId: 'char-thorin',
      })
      expect(prismaMock.characterLoan.findFirst).not.toHaveBeenCalled()
    })

    it("seats a guest at a character lent to them, as its player, with the loan's place and switch", async () => {
      prismaMock.character.findFirst.mockResolvedValue(null)
      prismaMock.characterLoan.findFirst.mockResolvedValue(loan as any)

      await expect(
        getPlayerSeat('user-bilbo', 'char-thorin'),
      ).resolves.toStrictEqual(guestSeat)
      expect(prismaMock.character.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'char-thorin', userId: 'user-bilbo' },
        }),
      )
      expect(prismaMock.characterLoan.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            characterId: 'char-thorin',
            guestCharacter: { is: { userId: 'user-bilbo' } },
          },
        }),
      )
    })

    it.each([
      ['the user is not its guest', null],
      [
        "the character has left the loan's campaign",
        { ...loan, character: { ...thorin, campaignId: 'c2' } },
      ],
      [
        "the guest's own character has left it",
        { ...loan, guestCharacter: { ...bilbo, campaignId: 'c2' } },
      ],
      [
        "the guest's own character has no campaign",
        { ...loan, guestCharacter: { ...bilbo, campaignId: null } },
      ],
      [
        'the character plays another actor than the one lent',
        { ...loan, character: { ...thorin, actorId: 'actor-vex' } },
      ],
      [
        "the guest's own character plays no actor",
        { ...loan, guestCharacter: { ...bilbo, actorId: null } },
      ],
    ])('seats no one where %s', async (_, held) => {
      prismaMock.character.findFirst.mockResolvedValue(null)
      prismaMock.characterLoan.findFirst.mockResolvedValue(held as any)

      await expect(
        getPlayerSeat('user-bilbo', 'char-thorin'),
      ).resolves.toBeUndefined()
    })

    it('seats a guest only through their own character: never through one lent to them', async () => {
      // Thorin lent to Bilbo's player, and Vex to Thorin's through Thorin: Bilbo's player reaches
      // Thorin, never Vex through him.
      prismaFake({
        character: [],
        characterLoan: [
          {
            ...loan,
            characterId: 'char-thorin',
            guestCharacterId: 'char-bilbo',
            guestCharacter: { ...bilbo, userId: 'user-bilbo' },
          },
          {
            ...loan,
            id: 'loan-2',
            characterId: 'char-vex',
            actorId: 'actor-vex',
            character: { ...thorin, id: 'char-vex', actorId: 'actor-vex' },
            guestCharacterId: 'char-thorin',
            guestCharacter: { ...thorin, userId: 'user-thorin' },
          },
        ],
      })

      await expect(
        getPlayerSeat('user-bilbo', 'char-vex'),
      ).resolves.toBeUndefined()
      await expect(
        getPlayerSeat('user-bilbo', 'char-thorin'),
      ).resolves.toMatchObject({ characterId: 'char-thorin' })
    })

    it("draws a lent page's character as its player's, with the guest's own place and switch", () => {
      expect(characterOf(guestSeat)).toStrictEqual({
        id: 'char-thorin',
        name: 'Thorin Oakenshield',
        gameUrl: 'https://my-game.forge-vtt.com',
        campaignTitle: 'The Lonely Mountain',
        campaignId: 'c1',
        actorId: 'actor-thorin',
        chatReadAt: '2026-12-11T19:30:00.000Z',
        manualDice: true,
      })
    })
  })

  describe('getGmSeat', () => {
    it("seats the campaign's owner at a character in its roster, claimed or not, with no character of their own", async () => {
      prismaMock.campaign.findFirst.mockResolvedValue(campaign as any)

      await expect(getGmSeat('gm-1', 'c1', 'vex')).resolves.toEqual({
        name: 'Vex',
        gameUrl: 'https://my-game.forge-vtt.com',
        campaignTitle: 'The Lonely Mountain',
        campaignId: 'c1',
        actorId: 'vex',
        role: 'gm',
        userId: 'gm-1',
        characterId: null,
      })
      // Only a campaign this user owns.
      expect(prismaMock.campaign.findFirst).toHaveBeenCalledWith({
        where: { id: 'c1', ownerId: 'gm-1' },
        select: { id: true, title: true, origin: true, characters: true },
      })
    })

    it("seats no one at another user's campaign, an ownerless one, nor at an actor not in the roster", async () => {
      // Another user's, or one no one owns: no campaign of theirs has the id.
      prismaMock.campaign.findFirst.mockResolvedValue(null)
      await expect(
        getGmSeat('someone-else', 'c1', 'thorin'),
      ).resolves.toBeUndefined()

      prismaMock.campaign.findFirst.mockResolvedValue(campaign as any)
      await expect(getGmSeat('gm-1', 'c1', 'nobody')).resolves.toBeUndefined()
      // A roster that isn't one, as an ownerless campaign's never set up.
      prismaMock.campaign.findFirst.mockResolvedValue({
        ...campaign,
        characters: {},
      } as any)
      await expect(getGmSeat('gm-1', 'c1', 'thorin')).resolves.toBeUndefined()
    })

    it('seats no one without a user, or for a junk actor id, without looking', async () => {
      await expect(getGmSeat('', 'c1', 'thorin')).resolves.toBeUndefined()
      for (const junk of ['', 'actor-thorin', 'a'.repeat(65), 'x/../y', '%']) {
        await expect(getGmSeat('gm-1', 'c1', junk)).resolves.toBeUndefined()
      }
      expect(prismaMock.campaign.findFirst).not.toHaveBeenCalled()
    })
  })
})

describe('db/seats, typing in their own dice, from module 0.32.0', () => {
  it("carries the player's choice, from their character", () => {
    const seat = playerSeat(
      {
        id: 'char-1',
        name: 'Thorin',
        gameUrl: 'https://my-game.forge-vtt.com',
        campaignTitle: 'The Lonely Mountain',
        campaignId: 'c1',
        actorId: 'actor-thorin',
        manualDice: true,
      },
      'user-1',
    )
    expect(seat.manualDice).toBe(true)
  })

  it("never carries one for the Gamemaster's seat, which has nowhere to keep it", async () => {
    prismaMock.campaign.findFirst.mockResolvedValue(campaign as any)

    const seat = await getGmSeat('gm-1', 'c1', 'vex')
    expect(seat).toBeDefined()
    expect(seat).not.toHaveProperty('manualDice')
  })
})
