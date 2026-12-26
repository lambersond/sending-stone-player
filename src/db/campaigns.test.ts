import {
  changeCampaignSecret,
  checkGameSecret,
  findEventCampaign,
  findInvite,
  getCampaignChoice,
  listOwnedCampaigns,
  markSeen,
  recordRefusal,
  removeCampaign,
  removePlayer,
  resetInviteCode,
  setUpCampaign,
} from './campaigns'
import { WAITING_SECRET_CHECKS } from '@/constants/sending-stone'
import { verifySecret } from '@/lib/campaign-secret'
import {
  groupEntry,
  mockCompanionEntry,
  mockSummonedEntry,
  roster,
} from '@/mocks/sending-stone'
import { prismaMock, queriesMade } from '@/utils/test-utils-node'

jest.mock('@/lib/campaign-secret', () => ({
  generateInviteCode: () => 'fresh-invite-code',
  hashSecret: async (secret: string) => `hash:${secret}`,
  proveSecret: async (secret: string, hash: string) =>
    hash === `hash:${secret}`,
  verifySecret: jest.fn(
    async (secret: string, hash: string) => hash === `hash:${secret}`,
  ),
}))

const ORIGIN = 'https://my-game.forge-vtt.com'

/** The dish count's mock: Prisma's groupBy is typed past what the deep mock's types can follow. */
const groupBy = () => prismaMock.cookbookDish.groupBy as unknown as jest.Mock
/** The chat's count's mock, likewise (v0.44 item 8). */
const messageCount = () =>
  prismaMock.chatMessage.groupBy as unknown as jest.Mock
const ref = { id: 'camp-a', title: 'The Lonely Mountain' }

/** What clears a campaign's recorded refusal. */
const NO_REFUSAL = {
  refusedAt: null,
  refusalReason: null,
  refusalStatus: null,
  refusalDetail: null,
}

/** Written once a minute, at most, unless the reason changes. */
const recently = (reason: string) => ({
  OR: [
    { refusedAt: null },
    { refusedAt: { lt: expect.any(Date) } },
    { refusalReason: { not: reason } },
  ],
})

/** A Gamemaster's one campaign, as listed, stored with these fields. */
const listed = async (fields: object) => {
  prismaMock.campaign.findMany.mockResolvedValue([
    {
      id: 'c1',
      title: 'Mirkwood Forest',
      origin: ORIGIN,
      worldTitle: null,
      inviteCode: 'code-1',
      foundryId: null,
      lastSeenAt: null,
      helloSession: null,
      characters: [],
      rollsEnabled: false,
      rollKinds: [],
      rollFeatures: [],
      bridgePolledAt: null,
      refusedAt: null,
      refusalReason: null,
      refusalStatus: null,
      refusalDetail: null,
      dishesEnabled: false,
      // Changed on purpose (round 0.39.0 §1.10): from module 0.39.0.
      effectsEnabled: false,
      // Changed on purpose (round 0.40.0 §10.3): from module 0.40.0.
      wildShapeEnabled: false,
      // Changed on purpose (items 67 and 68): from module 0.49.0.
      transferFeatures: [],
      coinsEnabled: false,
      coinFeatures: [],
      // Changed on purpose (item 58): from module 0.50.0.
      healthEnabled: false,
      healthFeatures: [],
      players: [],
      ...fields,
    },
  ] as any)
  const [campaign] = await listOwnedCampaigns('gm-1')
  return campaign
}

/**
 * A game with seven campaigns waiting for Foundry, w1 set up first and w7 last, each with its own
 * secret but those given ours, and none with the title posted; found as Prisma finds them, ordered
 * and limited as asked.
 */
const game = (ours: string[] = []) => {
  const waiting = Array.from({ length: 7 }, (_, index) => {
    const id = `w${index + 1}`
    return {
      id,
      secretHash: ours.includes(id) ? 'hash:ours' : `hash:${id}`,
      createdAt: new Date(Date.UTC(2026, 9, 1 + index)),
    }
  })
  prismaMock.campaign.findUnique.mockResolvedValue(null)
  prismaMock.campaign.findMany
    .mockResolvedValueOnce([])
    .mockImplementationOnce((async ({ orderBy, take }: any) => {
      const sign = orderBy?.createdAt === 'desc' ? -1 : 1
      const sorted = orderBy?.createdAt
        ? waiting.toSorted(
            (a, b) => sign * (a.createdAt.getTime() - b.createdAt.getTime()),
          )
        : waiting
      return sorted
        .slice(0, take ?? sorted.length)
        .map(({ id, secretHash }) => ({ id, secretHash }))
    }) as any)
}

// Changed on purpose (round 0.38.0 §D9): the Gamemaster's list counts their campaigns' dishes from
// the Magical Recipe Book, none unless a test says; the deep mock answers nothing otherwise.
beforeEach(() => {
  groupBy().mockResolvedValue([] as any)
  // Changed on purpose (v0.44 item 8): and their chat's messages, none unless a test says.
  messageCount().mockResolvedValue([] as any)
})

/** A removal's writes as its array transaction is given them, by name (item 107). */
const namedRemoveWrites = () => {
  prismaMock.rollRequest.updateMany.mockReturnValue('detach' as any)
  prismaMock.campaign.updateMany.mockReturnValue('bump' as any)
  prismaMock.character.deleteMany.mockReturnValue('remove' as any)
}

/** A player's character in a listed campaign, as selected: whose, as which actor (item 107). */
const player = (
  id: string,
  actorId: string,
  name: string,
  [userId, user]: [string, string],
  fields: object = {},
) => ({
  id,
  name,
  actorId,
  userId,
  user: { name: user },
  cookbookLink: null,
  loan: null,
  loansHeld: [],
  ...fields,
})

describe('db/campaigns', () => {
  describe('for Gamemasters', () => {
    it('lists their campaigns, with who plays each character', async () => {
      const seen = new Date()
      // Changed on purpose (v0.44 item 8): their chat's messages, counted at once for every one.
      messageCount().mockResolvedValue([{ campaignId: 'c1', _count: 42 }])
      prismaMock.campaign.findMany.mockResolvedValue([
        {
          id: 'c1',
          title: 'The Lonely Mountain',
          origin: ORIGIN,
          worldTitle: 'Return to Erebor',
          inviteCode: 'code-1',
          foundryId: 'camp-a',
          lastSeenAt: seen,
          helloSession: 'session-1',
          characters: roster,
          rollsEnabled: true,
          rollKinds: ['skill', 'save', 'attack', 'damage'],
          rollFeatures: ['modifiers', 'prompts'],
          bridgePolledAt: seen,
          transfersEnabled: true,
          // Changed on purpose (round 0.38.0 §D9): from module 0.38.0.
          dishesEnabled: false,
          // Changed on purpose (round 0.39.0 §1.10): from module 0.39.0.
          effectsEnabled: true,
          // Changed on purpose (round 0.40.0 §10.3): from module 0.40.0.
          wildShapeEnabled: true,
          // Changed on purpose (v0.44): from module 0.44.0.
          hitPointsEnabled: true,
          // Changed on purpose (items 67 and 68): from module 0.49.0.
          transferFeatures: ['partySends', 'distribute', 'handOut', 'change'],
          coinsEnabled: true,
          coinFeatures: ['change'],
          // Changed on purpose (item 58): from module 0.50.0.
          healthEnabled: true,
          healthFeatures: ['hitPoints'],
          players: [
            { id: 'char-1', actorId: 'actor-thorin', user: { name: 'Alice' } },
            { id: 'char-2', actorId: null, user: { name: 'Bob' } },
          ],
        },
        {
          id: 'c2',
          title: 'Shadows of Mirkwood',
          origin: ORIGIN,
          worldTitle: null,
          inviteCode: null,
          foundryId: null,
          lastSeenAt: null,
          helloSession: null,
          characters: [],
          rollsEnabled: false,
          rollKinds: [],
          rollFeatures: [],
          bridgePolledAt: null,
          transfersEnabled: true,
          dishesEnabled: false,
          effectsEnabled: false,
          wildShapeEnabled: false,
          hitPointsEnabled: false,
          transferFeatures: [],
          coinsEnabled: false,
          coinFeatures: [],
          healthEnabled: false,
          healthFeatures: [],
          players: [],
        },
      ] as any)

      await expect(listOwnedCampaigns('gm-1')).resolves.toEqual([
        {
          id: 'c1',
          title: 'The Lonely Mountain',
          gameUrl: ORIGIN,
          worldTitle: 'Return to Erebor',
          inviteCode: 'code-1',
          connected: true,
          rosterReceived: true,
          live: true,
          lastSeenAt: seen.toISOString(),
          rolls: {
            enabled: true,
            reaching: true,
            attacks: true,
            spells: false,
            prompts: true,
          },
          // From module 0.31.0: turned on, and the game fetching moves; changed on purpose (item
          // 68): and a character's coins handed out, from module 0.49.0.
          transfers: { enabled: true, reaching: true, handOut: true },
          // Changed on purpose (round 0.38.0 §D9): dishes from the Magical Recipe Book, none.
          dishes: { enabled: false, waiting: 0, inFoundry: 0 },
          // Changed on purpose (round 0.39.0 §1.10): its players may change their own effects.
          effects: { enabled: true },
          // Changed on purpose (round 0.40.0 §10.3): its players may use Wild Shape.
          wildShape: { enabled: true },
          // Changed on purpose (v0.44): its players may set their hit points.
          hitPoints: { enabled: true },
          // Changed on purpose (item 67): its players may add and take away coins, another coin
          // paying where a character is short of one.
          coins: { enabled: true, change: true },
          // Changed on purpose (item 58): its players see how hurt other creatures are, and their
          // hit points.
          health: { enabled: true, hitPoints: true },
          // Changed on purpose (v0.44 item 8): its players' chat, never cleared.
          chat: { messages: 42 },
          characters: [
            {
              id: 'actor-thorin',
              name: 'Thorin Oakenshield',
              player: 'Alice',
              characterId: 'char-1',
              // Changed on purpose (round 0.38.0 §D9): no Magical Recipe Book linked.
              cookbookLinked: false,
              // Changed on purpose (round 0.36.0 §7.12): none listed.
              companions: [],
            },
            {
              id: 'actor-vex',
              name: 'Vex',
              player: undefined,
              characterId: undefined,
              cookbookLinked: false,
              companions: [],
            },
          ],
          groups: [],
        },
        {
          id: 'c2',
          title: 'Shadows of Mirkwood',
          gameUrl: ORIGIN,
          worldTitle: undefined,
          inviteCode: '',
          connected: false,
          rosterReceived: false,
          live: false,
          lastSeenAt: undefined,
          rolls: {
            enabled: false,
            reaching: false,
            attacks: false,
            spells: false,
            prompts: false,
          },
          // Turned on, but the game isn't fetching moves.
          transfers: { enabled: true, reaching: false, handOut: false },
          dishes: { enabled: false, waiting: 0, inFoundry: 0 },
          effects: { enabled: false },
          wildShape: { enabled: false },
          hitPoints: { enabled: false },
          coins: { enabled: false, change: false },
          health: { enabled: false, hitPoints: false },
          chat: { messages: 0 },
          characters: [],
          groups: [],
        },
      ])
      expect(prismaMock.campaign.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { ownerId: 'gm-1' } }),
      )
      expect(messageCount()).toHaveBeenCalledTimes(1)
      expect(messageCount()).toHaveBeenCalledWith({
        by: ['campaignId'],
        where: { campaignId: { in: ['c1', 'c2'] } },
        _count: true,
      })
    })

    it('lists their party sheets, each saying whether any player may see it, never who (module 0.30.0)', async () => {
      const campaign = await listed({
        groups: [
          groupEntry(),
          groupEntry({
            id: 'hidden',
            name: 'The Hidden Hand',
            primary: false,
            access: {},
          }),
        ],
      })

      expect(campaign.groups).toEqual([
        { id: 'company', name: 'The Company', primary: true, shared: true },
        {
          id: 'hidden',
          name: 'The Hidden Hand',
          primary: false,
          shared: false,
        },
      ])
      expect(prismaMock.campaign.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          select: expect.objectContaining({ groups: true }),
        }),
      )
      // None from a campaign the module has said none of.
      await expect(listed({ groups: undefined })).resolves.toHaveProperty(
        'groups',
        [],
      )
    })

    it("lists each character's companions under it, in the module's order, with what summoned one, from module 0.36.0", async () => {
      const campaign = await listed({
        characters: [
          { id: 'thorin', name: 'Thorin' },
          { id: 'vex', name: 'Vex' },
          { id: 'balin', name: 'Balin' },
        ],
        companions: [
          mockCompanionEntry(),
          mockSummonedEntry(),
          // Shared: Thorin's and Vex's both.
          mockCompanionEntry({
            key: 'muleBessie',
            of: ['thorin', 'vex'],
            name: 'Bessie',
          }),
          // Summoned, with what summoned it unknown.
          mockSummonedEntry({
            key: 'sceneFrost-tokenSpirit',
            of: ['vex'],
            name: 'Spirit',
            summon: null,
          }),
          { key: 'broken' },
        ],
      })

      // Changed on purpose (item 98): each with its key, which tells one listed for two characters
      // once, from module 0.54.0's constant companions.
      expect(
        campaign.characters.map(({ id, companions }) => ({ id, companions })),
      ).toEqual([
        {
          id: 'thorin',
          companions: [
            { key: 'wolfBrakka', name: 'Wolf', kind: 'owned' },
            {
              key: 'sceneFrost-tokenImp',
              name: 'Imp',
              kind: 'summoned',
              from: 'Find Familiar',
            },
            { key: 'muleBessie', name: 'Bessie', kind: 'owned' },
          ],
        },
        {
          id: 'vex',
          companions: [
            { key: 'muleBessie', name: 'Bessie', kind: 'owned' },
            { key: 'sceneFrost-tokenSpirit', name: 'Spirit', kind: 'summoned' },
          ],
        },
        { id: 'balin', companions: [] },
      ])
      expect(prismaMock.campaign.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          select: expect.objectContaining({ companions: true }),
        }),
      )
    })

    it('marks a companion on another scene, from module 0.51.0, only where its entry says it’s away', async () => {
      const campaign = await listed({
        characters: [{ id: 'thorin', name: 'Thorin' }],
        companions: [
          mockCompanionEntry({ away: true }),
          mockSummonedEntry({ away: true }),
          mockCompanionEntry({
            key: 'muleBessie',
            name: 'Bessie',
            away: false,
          }),
        ],
      })

      // Changed on purpose (item 98): each with its key, from module 0.54.0.
      expect(campaign.characters[0]?.companions).toEqual([
        { key: 'wolfBrakka', name: 'Wolf', kind: 'owned', away: true },
        {
          key: 'sceneFrost-tokenImp',
          name: 'Imp',
          kind: 'summoned',
          from: 'Find Familiar',
          away: true,
        },
        { key: 'muleBessie', name: 'Bessie', kind: 'owned' },
      ])
    })

    it('gives each companion on the card its key, and marks a constant one with no token, from module 0.54.0, only where its entry says so', async () => {
      const campaign = await listed({
        characters: [{ id: 'thorin', name: 'Thorin' }],
        companions: [
          mockCompanionEntry({
            key: 'steelDef',
            name: 'Steel Defender',
            kind: 'constant',
            placed: false,
          }),
          mockCompanionEntry({
            key: 'owl',
            name: 'Owl',
            kind: 'constant',
            placed: true,
          }),
          // Its `placed` unread, left out: not said to be on no scene.
          mockCompanionEntry({ key: 'hawk', name: 'Hawk', kind: 'constant' }),
          mockCompanionEntry({
            key: 'muleBessie',
            name: 'Bessie',
            placed: false,
          }),
        ],
      })

      expect(campaign.characters[0]?.companions).toEqual([
        {
          key: 'steelDef',
          name: 'Steel Defender',
          kind: 'constant',
          unplaced: true,
        },
        { key: 'owl', name: 'Owl', kind: 'constant' },
        { key: 'hawk', name: 'Hawk', kind: 'constant' },
        { key: 'muleBessie', name: 'Bessie', kind: 'owned' },
      ])
    })

    it('says whether the campaign lets its players use Wild Shape, from module 0.40.0, as its hello said', async () => {
      await expect(listed({ wildShapeEnabled: true })).resolves.toMatchObject({
        wildShape: { enabled: true },
      })
      await expect(listed({})).resolves.toMatchObject({
        wildShape: { enabled: false },
      })
      const { select } = prismaMock.campaign.findMany.mock.calls[0][0] as any
      expect(select).toMatchObject({ wildShapeEnabled: true })
    })

    it('says whether the campaign lets its players set hit points, from module 0.44.0, as its hello said', async () => {
      await expect(listed({ hitPointsEnabled: true })).resolves.toMatchObject({
        hitPoints: { enabled: true },
      })
      const { select } = prismaMock.campaign.findMany.mock.calls[0][0] as any
      expect(select).toMatchObject({ hitPointsEnabled: true })
    })

    it('says whether the campaign lets its players change coins, from module 0.49.0, with whether other coins pay, and whether coins are handed out, as its hello said', async () => {
      await expect(
        listed({ coinsEnabled: true, transferFeatures: ['handOut'] }),
      ).resolves.toMatchObject({
        coins: { enabled: true, change: false },
        transfers: { handOut: true },
      })
      const { select } = prismaMock.campaign.findMany.mock.calls[0][0] as any
      expect(select).toMatchObject({
        coinsEnabled: true,
        coinFeatures: true,
        transferFeatures: true,
      })
    })

    it('says whether the campaign lets its players see how hurt other creatures are, from module 0.50.0, with whether their hit points too, as its hello said', async () => {
      await expect(listed({ healthEnabled: true })).resolves.toMatchObject({
        health: { enabled: true, hitPoints: false },
      })
      const { select } = prismaMock.campaign.findMany.mock.calls[0][0] as any
      expect(select).toMatchObject({
        healthEnabled: true,
        healthFeatures: true,
      })
    })

    it("says whether the campaign lets its players change their own effects, from module 0.39.0, as its hello said, and draws no player's picture", async () => {
      await expect(listed({ effectsEnabled: true })).resolves.toMatchObject({
        effects: { enabled: true },
      })
      await expect(listed({})).resolves.toMatchObject({
        effects: { enabled: false },
      })
      const { select } = prismaMock.campaign.findMany.mock.calls[0][0] as any
      expect(select).toMatchObject({ effectsEnabled: true })
      // The seats draw two letters of a player's name, never their sign-in picture.
      expect(select.players.select.user).toEqual({ select: { name: true } })
      // The page sorts; the list keeps the database's order.
      expect(prismaMock.campaign.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: [{ title: 'asc' }, { createdAt: 'asc' }],
        }),
      )
    })

    describe('dishes from the Magical Recipe Book, from module 0.38.0', () => {
      const characters = [
        { id: 'actor-thorin', name: 'Thorin Oakenshield' },
        { id: 'actor-vex', name: 'Vex' },
        { id: 'actor-balin', name: 'Balin' },
      ]

      it('counts what waits for Foundry, queued or handed over, and what waits in it', async () => {
        groupBy().mockResolvedValue([
          { campaignId: 'c1', status: 'queued', _count: 2 },
          { campaignId: 'c1', status: 'claimed', _count: 1 },
          { campaignId: 'c1', status: 'delivered', _count: 4 },
          { campaignId: 'c1', status: 'applied', _count: 9 },
          { campaignId: 'c2', status: 'queued', _count: 5 },
        ] as any)

        await expect(listed({ dishesEnabled: true })).resolves.toMatchObject({
          dishes: { enabled: true, waiting: 3, inFoundry: 4 },
        })
        expect(groupBy()).toHaveBeenCalledWith({
          by: ['campaignId', 'status'],
          where: { campaignId: { in: ['c1'] } },
          _count: true,
        })
        expect(prismaMock.campaign.findMany).toHaveBeenCalledWith(
          expect.objectContaining({
            select: expect.objectContaining({ dishesEnabled: true }),
          }),
        )
      })

      it('marks a character linked only where its player’s link names it, in this campaign', async () => {
        const campaign = await listed({
          characters,
          players: [
            {
              id: 'char-1',
              actorId: 'actor-thorin',
              user: { name: 'Alice' },
              cookbookLink: { actorId: 'actor-thorin', campaignId: 'c1' },
            },
            // A link made for the seat's earlier actor.
            {
              id: 'char-2',
              actorId: 'actor-vex',
              user: { name: 'Bob' },
              cookbookLink: { actorId: 'actor-thorin', campaignId: 'c1' },
            },
            {
              id: 'char-3',
              actorId: 'actor-balin',
              user: { name: 'Cara' },
              cookbookLink: null,
            },
          ],
        })

        expect(
          campaign.characters.map(({ id, cookbookLinked }) => ({
            id,
            cookbookLinked,
          })),
        ).toEqual([
          { id: 'actor-thorin', cookbookLinked: true },
          { id: 'actor-vex', cookbookLinked: false },
          { id: 'actor-balin', cookbookLinked: false },
        ])
        expect(prismaMock.campaign.findMany).toHaveBeenCalledWith(
          expect.objectContaining({
            select: expect.objectContaining({
              players: {
                select: expect.objectContaining({
                  cookbookLink: { select: { actorId: true, campaignId: true } },
                }),
              },
            }),
          }),
        )
      })

      it('marks no link made in another campaign', async () => {
        const campaign = await listed({
          characters,
          players: [
            {
              id: 'char-1',
              actorId: 'actor-thorin',
              user: { name: 'Alice' },
              cookbookLink: { actorId: 'actor-thorin', campaignId: 'c9' },
            },
          ],
        })

        expect(campaign.characters[0].cookbookLinked).toBe(false)
      })

      it('counts nothing where the Gamemaster has no campaigns', async () => {
        prismaMock.campaign.findMany.mockResolvedValue([])

        await expect(listOwnedCampaigns('gm-1')).resolves.toEqual([])
        expect(groupBy()).not.toHaveBeenCalled()
        // Changed on purpose (v0.44 item 8): nor their chat.
        expect(messageCount()).not.toHaveBeenCalled()
      })
    })

    it('says when its chat was last cleared (v0.44 item 8)', async () => {
      const at = new Date('2026-11-04T20:00:00.000Z')

      await expect(listed({ chatClearedAt: at })).resolves.toMatchObject({
        chat: { messages: 0, clearedAt: at.toISOString() },
      })
      expect(prismaMock.campaign.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          select: expect.objectContaining({ chatClearedAt: true }),
        }),
      )
    })

    describe('its loans (item 107)', () => {
      const ALICE: [string, string] = ['u-alice', 'Alice']
      const BOB: [string, string] = ['u-bob', 'Bob']
      const CAROL: [string, string] = ['u-carol', 'Carol']
      // The Gamemaster, gm-1, playing a character of their own.
      const GAIL: [string, string] = ['gm-1', 'Gail']

      /** Alice's Thorin lent to Bob, as his Vex; Carol's Bram; Gail's Gimli, its Gamemaster's. */
      const lending = () =>
        listed({
          characters: [
            { id: 'actor-thorin', name: 'Thorin' },
            { id: 'actor-vex', name: 'Vex' },
            { id: 'actor-bram', name: 'Bram' },
            { id: 'actor-gimli', name: 'Gimli' },
          ],
          players: [
            player('char-1', 'actor-thorin', 'Thorin', ALICE, {
              loan: {
                id: 'loan-1',
                guestCharacter: { user: { name: 'Bob' } },
              },
            }),
            player('char-2', 'actor-vex', 'Vex', BOB, {
              loansHeld: [
                { character: { name: 'Thorin', user: { name: 'Alice' } } },
              ],
            }),
            player('char-3', 'actor-bram', 'Bram', CAROL),
            player('char-4', 'actor-gimli', 'Gimli', GAIL),
          ],
        })

      it('selects each player’s character’s name and account, its loan and the loans it holds, in the campaigns’ one query', async () => {
        await lending()

        // Read with the campaigns, never one query a campaign or a row: every call made is their
        // one read and the two counts beside it.
        expect(queriesMade().toSorted()).toEqual([
          'campaign.findMany',
          'chatMessage.groupBy',
          'cookbookDish.groupBy',
        ])
        expect(prismaMock.campaign.findMany).toHaveBeenCalledWith(
          expect.objectContaining({
            select: expect.objectContaining({
              players: {
                select: expect.objectContaining({
                  name: true,
                  userId: true,
                  loan: {
                    select: {
                      id: true,
                      guestCharacter: {
                        select: { user: { select: { name: true } } },
                      },
                    },
                  },
                  loansHeld: {
                    select: {
                      character: {
                        select: {
                          name: true,
                          user: { select: { name: true } },
                        },
                      },
                    },
                  },
                }),
              },
            }),
          }),
        )
      })

      it('says who plays a lent row, what its player holds and whom it offers, the Gamemaster neither offering nor offered', async () => {
        const { characters } = await lending()
        const [thorin, vex, , gimli] = characters

        // Lent to Bob, named by his account alone, as the Gamemaster sees players.
        expect(thorin.lentTo).toEqual({ loanId: 'loan-1', player: 'Bob' })
        expect(thorin).not.toHaveProperty('holds')
        // Bob plays Thorin for Alice through it: Remove's words end that too.
        expect(vex.holds).toEqual([{ name: 'Thorin', player: 'Alice' }])
        expect(vex).not.toHaveProperty('lentTo')
        // Whom a row offers is lendOffers' (src/utils/loans.test.ts): here, that a row is given
        // its offers, from the campaign's players.
        expect(thorin.offers?.map(({ characterId }) => characterId)).toEqual([
          'char-2',
          'char-3',
        ])
        // Choice 17, "17. yes.": a player whose own character is lent out is still offered, so
        // Vex's Lend offers Alice, as Thorin, though Thorin is lent to Bob.
        expect(vex.offers?.map(({ characterId }) => characterId)).toEqual([
          'char-1',
          'char-3',
        ])
        // The Gamemaster's own row lends to no one, and the Gamemaster is offered on no row.
        expect(gimli).not.toHaveProperty('offers')
        expect(
          characters.flatMap(({ offers = [] }) =>
            offers.map(({ player }) => player),
          ),
        ).not.toContain('Gail')
      })
    })

    it('sets up a campaign, keeping only a hash of its secret', async () => {
      prismaMock.campaign.findFirst.mockResolvedValue(null)
      prismaMock.campaign.create.mockResolvedValue({ id: 'c1' } as any)

      await expect(
        setUpCampaign('gm-1', {
          title: '100% Mountain',
          gameUrl: ORIGIN,
          secret: 'hunter2-hunter2',
        }),
      ).resolves.toEqual({ id: 'c1' })
      expect(prismaMock.campaign.findFirst).toHaveBeenCalledWith({
        where: {
          ownerId: 'gm-1',
          origin: ORIGIN,
          title: { equals: String.raw`100\% Mountain`, mode: 'insensitive' },
        },
        select: { id: true },
      })
      expect(prismaMock.campaign.create).toHaveBeenCalledWith({
        data: {
          origin: ORIGIN,
          title: '100% Mountain',
          ownerId: 'gm-1',
          secretHash: 'hash:hunter2-hunter2',
          inviteCode: 'fresh-invite-code',
        },
        select: { id: true },
      })
    })

    it('refuses a second campaign with the same title in the same game', async () => {
      prismaMock.campaign.findFirst.mockResolvedValue({ id: 'c1' } as any)

      await expect(
        setUpCampaign('gm-1', { title: 'x', gameUrl: ORIGIN, secret: 'y' }),
      ).resolves.toBe('duplicate')
      expect(prismaMock.campaign.create).not.toHaveBeenCalled()
    })

    it.each([
      [
        'changes a secret, clearing what was refused for the old one',
        () => changeCampaignSecret('gm-1', 'c1', 'new-secret-123'),
        'updateMany',
        { secretHash: 'hash:new-secret-123', ...NO_REFUSAL },
      ],
      [
        'resets an invite link',
        () => resetInviteCode('gm-1', 'c1'),
        'updateMany',
        { inviteCode: 'fresh-invite-code' },
      ],
      [
        'removes a campaign',
        () => removeCampaign('gm-1', 'c1'),
        'deleteMany',
        null,
      ],
    ] as const)(
      '%s only for its owner',
      async (_, act, method, data: object | null) => {
        prismaMock.campaign[method].mockResolvedValue({ count: 1 })
        await expect(act()).resolves.toBe(true)
        expect(prismaMock.campaign[method]).toHaveBeenCalledWith({
          where: { id: 'c1', ownerId: 'gm-1' },
          ...(data && { data }),
        })

        prismaMock.campaign[method].mockResolvedValue({ count: 0 })
        await expect(act()).resolves.toBe(false)
      },
    )
  })

  describe("a campaign's latest refusal", () => {
    const now = Date.parse('2026-10-13T12:00:00Z')

    beforeEach(() => {
      jest.useFakeTimers({ now })
    })

    afterEach(() => {
      jest.useRealTimers()
    })

    it('is selected with the campaign', async () => {
      await listed({})

      expect(prismaMock.campaign.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          select: expect.objectContaining({
            refusedAt: true,
            refusalReason: true,
            refusalStatus: true,
            refusalDetail: true,
          }),
        }),
      )
    })

    it("is current while Foundry hasn't reached the app since", async () => {
      const refusedAt = new Date(now - 60_000)

      await expect(
        listed({
          refusedAt,
          refusalReason: 'notSetUp',
          refusalStatus: 404,
          refusalDetail: 'Mirkwood',
        }),
      ).resolves.toMatchObject({
        refusal: {
          reason: 'notSetUp',
          status: 404,
          detail: 'Mirkwood',
          at: refusedAt.toISOString(),
          current: true,
        },
      })
      const refusal = await listed({
        refusedAt,
        refusalReason: 'wrongSecret',
        refusalStatus: 401,
        lastSeenAt: new Date(now - 120_000),
        foundryId: 'camp-a',
      })
      expect(refusal.refusal).toEqual({
        reason: 'wrongSecret',
        status: 401,
        at: refusedAt.toISOString(),
        current: true,
      })
    })

    it('is past once Foundry has reached the app since', async () => {
      const campaign = await listed({
        refusedAt: new Date(now - 120_000),
        refusalReason: 'wrongSecret',
        refusalStatus: 401,
        lastSeenAt: new Date(now - 60_000),
        foundryId: 'camp-a',
      })

      expect(campaign.refusal?.current).toBe(false)
    })

    it.each([
      ['after a day', { refusedAt: new Date(now - 86_400_001) }],
      ['for a reason the card cannot explain', { refusalReason: 'notForge' }],
      ['when none was recorded', { refusedAt: null, refusalReason: null }],
    ])('is left out %s', async (_, fields) => {
      const campaign = await listed({
        refusedAt: new Date(now - 60_000),
        refusalReason: 'malformed',
        refusalStatus: 400,
        refusalDetail: 'chat.cleared: ✖ no',
        ...fields,
      })

      expect(campaign).not.toHaveProperty('refusal')
    })

    it('is shown for the whole day', async () => {
      const campaign = await listed({
        refusedAt: new Date(now - 86_400_000),
        refusalReason: 'malformed',
        refusalStatus: 400,
        refusalDetail: 'chat.cleared: ✖ no',
      })

      expect(campaign.refusal?.detail).toBe('chat.cleared: ✖ no')
    })
  })

  describe('removePlayer', () => {
    const owned = { campaignId: 'c1', campaign: { is: { ownerId: 'gm-1' } } }
    // The loans the character is in either way round, in the campaign the Gamemaster owns.
    const loans = {
      OR: [
        { characterId: 'char-1', ...owned },
        { guestCharacterId: 'char-1', ...owned },
      ],
    }

    it("removes a player's character only from the Gamemaster's own campaign", async () => {
      namedRemoveWrites()
      prismaMock.$transaction.mockResolvedValue([
        { count: 0 },
        { count: 0 },
        { count: 1 },
      ] as any)
      await expect(removePlayer('gm-1', 'c1', 'char-1')).resolves.toBe(true)
      expect(prismaMock.character.deleteMany).toHaveBeenCalledWith({
        where: { id: 'char-1', ...owned },
      })

      prismaMock.$transaction.mockResolvedValue([
        { count: 0 },
        { count: 0 },
        { count: 0 },
      ] as any)
      await expect(removePlayer('gm-2', 'c1', 'char-1')).resolves.toBe(false)
    })

    it('ends the loans the character is in, lent or held through it, in the same transaction before it goes (item 107)', async () => {
      namedRemoveWrites()
      prismaMock.$transaction.mockResolvedValue([
        { count: 2 },
        { count: 1 },
        { count: 1 },
      ] as any)

      await expect(removePlayer('gm-1', 'c1', 'char-1')).resolves.toBe(true)

      // The rows Foundry has stay the character's history; the campaign's pages see the end.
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

  describe('for the module', () => {
    it('finds a bound campaign by its id, if the secret is its', async () => {
      prismaMock.campaign.findUnique.mockResolvedValue({
        id: 'c1',
        secretHash: 'hash:right',
        helloSession: 'session-1',
      } as any)

      await expect(findEventCampaign(ORIGIN, ref, 'right')).resolves.toEqual({
        id: 'c1',
        helloSession: 'session-1',
      })
      expect(prismaMock.campaign.updateMany).not.toHaveBeenCalled()
      await expect(findEventCampaign(ORIGIN, ref, 'wrong')).resolves.toBe(
        'refused',
      )
      expect(prismaMock.campaign.findUnique).toHaveBeenCalledWith({
        where: { originCampaign: { origin: ORIGIN, foundryId: 'camp-a' } },
        select: { id: true, secretHash: true, helloSession: true },
      })
      expect(prismaMock.campaign.findMany).not.toHaveBeenCalled()
      // The secret goes with every post, so it's worked out in full only once (`proveSecret`).
      expect(verifySecret).not.toHaveBeenCalled()
    })

    it('binds the campaign set up with its title on its first event', async () => {
      prismaMock.campaign.findUnique.mockResolvedValue(null)
      prismaMock.campaign.findMany.mockResolvedValue([
        { id: 'someone-elses', secretHash: 'hash:theirs' },
        { id: 'c1', secretHash: 'hash:right' },
      ] as any)

      await expect(findEventCampaign(ORIGIN, ref, 'right')).resolves.toEqual({
        id: 'c1',
      })
      expect(prismaMock.campaign.findMany).toHaveBeenCalledWith({
        where: {
          origin: ORIGIN,
          foundryId: null,
          secretHash: { not: null },
          title: { equals: 'The Lonely Mountain', mode: 'insensitive' },
        },
        orderBy: { createdAt: 'asc' },
        select: { id: true, secretHash: true },
      })
      expect(prismaMock.campaign.update).toHaveBeenCalledWith({
        where: { id: 'c1' },
        data: { foundryId: 'camp-a', ...NO_REFUSAL },
      })
      expect(prismaMock.campaign.updateMany).not.toHaveBeenCalled()
    })

    it('moves the set-up onto a campaign followed before Gamemasters set them up', async () => {
      prismaMock.$transaction.mockImplementation((run: any) => run(prismaMock))
      prismaMock.campaign.findUnique.mockResolvedValue({
        id: 'earlier',
        secretHash: null,
      } as any)
      prismaMock.campaign.findMany.mockResolvedValue([
        { id: 'c1', secretHash: 'hash:right' },
      ] as any)
      const setUp = {
        title: 'The Lonely Mountain',
        ownerId: 'gm-1',
        secretHash: 'hash:right',
        inviteCode: 'code-1',
      }
      prismaMock.campaign.delete.mockResolvedValue(setUp as any)

      await expect(findEventCampaign(ORIGIN, ref, 'right')).resolves.toEqual({
        id: 'earlier',
      })
      expect(prismaMock.campaign.delete).toHaveBeenCalledWith({
        where: { id: 'c1' },
        select: {
          title: true,
          ownerId: true,
          secretHash: true,
          inviteCode: true,
        },
      })
      expect(prismaMock.campaign.update).toHaveBeenCalledWith({
        where: { id: 'earlier' },
        data: { ...setUp, ...NO_REFUSAL },
      })
    })

    it.each([
      ['waiting for Foundry', null, 'c1'],
      ['followed before Gamemasters set them up', 'earlier', 'earlier'],
    ])(
      'binds nothing on a connection test of a campaign %s; its first event binds it',
      async (_, earlierId, boundId) => {
        prismaMock.$transaction.mockImplementation((run: any) =>
          run(prismaMock),
        )
        prismaMock.campaign.findUnique.mockResolvedValue(
          earlierId && ({ id: earlierId, secretHash: null } as any),
        )
        prismaMock.campaign.findMany.mockResolvedValue([
          { id: 'c1', secretHash: 'hash:right' },
        ] as any)
        prismaMock.campaign.delete.mockResolvedValue({} as any)

        await expect(
          findEventCampaign(ORIGIN, ref, 'right', { record: false }),
        ).resolves.toEqual({ id: boundId })
        expect(prismaMock.$transaction).not.toHaveBeenCalled()
        expect(prismaMock.campaign.update).not.toHaveBeenCalled()
        expect(prismaMock.campaign.updateMany).not.toHaveBeenCalled()
        expect(prismaMock.campaign.delete).not.toHaveBeenCalled()

        await expect(findEventCampaign(ORIGIN, ref, 'right')).resolves.toEqual({
          id: boundId,
        })
        expect(prismaMock.campaign.update).toHaveBeenCalledWith(
          expect.objectContaining({ where: { id: boundId } }),
        )
      },
    )

    it('knows no campaign that was never set up, and refuses the wrong secret', async () => {
      prismaMock.campaign.findUnique.mockResolvedValue(null)
      prismaMock.campaign.findMany.mockResolvedValue([])
      await expect(findEventCampaign(ORIGIN, ref, 'right')).resolves.toBe(
        'unknown',
      )

      prismaMock.campaign.findMany.mockResolvedValue([
        { id: 'c1', secretHash: 'hash:right' },
      ] as any)
      await expect(findEventCampaign(ORIGIN, ref, 'wrong')).resolves.toBe(
        'refused',
      )
      expect(prismaMock.campaign.update).not.toHaveBeenCalled()
    })

    describe('recording what was refused, for the campaign card', () => {
      it('records the wrong secret on the campaign bound', async () => {
        prismaMock.campaign.findUnique.mockResolvedValue({
          id: 'c1',
          secretHash: 'hash:right',
          helloSession: null,
        } as any)

        await expect(findEventCampaign(ORIGIN, ref, 'wrong')).resolves.toBe(
          'refused',
        )

        expect(prismaMock.campaign.updateMany).toHaveBeenCalledTimes(1)
        expect(prismaMock.campaign.updateMany).toHaveBeenCalledWith({
          where: { AND: [{ id: { in: ['c1'] } }, recently('wrongSecret')] },
          data: {
            refusedAt: expect.any(Date),
            refusalReason: 'wrongSecret',
            refusalStatus: 401,
            refusalDetail: null,
          },
        })
      })

      it('records the wrong secret on every campaign with the title, when none was bound', async () => {
        prismaMock.campaign.findUnique.mockResolvedValue(null)
        prismaMock.campaign.findMany.mockResolvedValue([
          { id: 'c1', secretHash: 'hash:one' },
          { id: 'c2', secretHash: 'hash:two' },
        ] as any)

        await expect(findEventCampaign(ORIGIN, ref, 'three')).resolves.toBe(
          'refused',
        )

        expect(prismaMock.campaign.updateMany).toHaveBeenCalledWith(
          expect.objectContaining({
            where: {
              AND: [{ id: { in: ['c1', 'c2'] } }, recently('wrongSecret')],
            },
          }),
        )
      })

      it("records a title not set up, as Foundry sent it, on each of the game's campaigns waiting for Foundry whose secret it came with", async () => {
        prismaMock.campaign.findUnique.mockResolvedValue(null)
        const waiting = [
          { id: 'w1', secretHash: 'hash:ours' },
          { id: 'someone-elses', secretHash: 'hash:theirs' },
          { id: 'w2', secretHash: 'hash:ours' },
        ]
        // No campaign with the title, then the game's waiting for Foundry, for each post.
        prismaMock.campaign.findMany
          .mockResolvedValueOnce([])
          .mockResolvedValueOnce(waiting as any)
          .mockResolvedValueOnce([])
          .mockResolvedValueOnce(waiting as any)
        const long = { id: 'camp-b', title: 'M'.repeat(300) }

        await expect(findEventCampaign(ORIGIN, ref, 'ours')).resolves.toBe(
          'unknown',
        )
        await expect(findEventCampaign(ORIGIN, long, 'ours')).resolves.toBe(
          'unknown',
        )

        expect(prismaMock.campaign.findMany).toHaveBeenNthCalledWith(2, {
          where: { origin: ORIGIN, foundryId: null, secretHash: { not: null } },
          orderBy: { createdAt: 'desc' },
          take: WAITING_SECRET_CHECKS,
          select: { id: true, secretHash: true },
        })
        expect(prismaMock.campaign.updateMany).toHaveBeenNthCalledWith(1, {
          where: { AND: [{ id: { in: ['w1', 'w2'] } }, recently('notSetUp')] },
          data: {
            refusedAt: expect.any(Date),
            refusalReason: 'notSetUp',
            refusalStatus: 404,
            refusalDetail: 'The Lonely Mountain',
          },
        })
        const { data } = prismaMock.campaign.updateMany.mock.calls[1][0]
        expect(data.refusalDetail).toBe('M'.repeat(200))
      })

      it("records nothing for a title not set up without the secret of one of the game's campaigns waiting for Foundry", async () => {
        // A post forged from the game's address, or another Gamemaster's, choosing the title.
        prismaMock.campaign.findUnique.mockResolvedValue(null)
        prismaMock.campaign.findMany
          .mockResolvedValueOnce([])
          .mockResolvedValueOnce([{ id: 'w1', secretHash: 'hash:ours' }] as any)
          .mockResolvedValueOnce([])
          .mockResolvedValueOnce([])
        const forged = { id: 'x', title: 'Your secret was revoked: email it' }

        await expect(findEventCampaign(ORIGIN, forged, 'guess')).resolves.toBe(
          'unknown',
        )
        await expect(findEventCampaign(ORIGIN, forged, 'ours')).resolves.toBe(
          'unknown',
        )

        expect(prismaMock.campaign.findMany).toHaveBeenCalledTimes(4)
        expect(prismaMock.campaign.updateMany).not.toHaveBeenCalled()
      })

      describe("checks only the newest few of the game's campaigns waiting for Foundry", () => {
        afterEach(() => {
          prismaMock.campaign.findMany.mockReset()
        })

        it('checks a post whose title matches none against at most five, the newest first', async () => {
          game()

          await expect(findEventCampaign(ORIGIN, ref, 'ours')).resolves.toBe(
            'unknown',
          )

          expect(WAITING_SECRET_CHECKS).toBe(5)
          expect(jest.mocked(verifySecret).mock.calls).toEqual(
            ['w7', 'w6', 'w5', 'w4', 'w3'].map(id => ['ours', `hash:${id}`]),
          )
        })

        it('notes the title on the newest whose secret it came with, never on an older one', async () => {
          game(['w7', 'w1'])

          await findEventCampaign(ORIGIN, ref, 'ours')

          expect(prismaMock.campaign.updateMany).toHaveBeenCalledTimes(1)
          expect(prismaMock.campaign.updateMany).toHaveBeenCalledWith(
            expect.objectContaining({
              where: { AND: [{ id: { in: ['w7'] } }, recently('notSetUp')] },
            }),
          )
        })

        it("doesn't look for them at all for a post with no secret", async () => {
          game()

          await expect(findEventCampaign(ORIGIN, ref, '')).resolves.toBe(
            'unknown',
          )

          expect(prismaMock.campaign.findMany).toHaveBeenCalledTimes(1)
          expect(verifySecret).not.toHaveBeenCalled()
          expect(prismaMock.campaign.updateMany).not.toHaveBeenCalled()
        })
      })

      it('records nothing for a connection test', async () => {
        prismaMock.campaign.findUnique.mockResolvedValue({
          id: 'c1',
          secretHash: 'hash:right',
          helloSession: null,
        } as any)
        await expect(
          findEventCampaign(ORIGIN, ref, 'wrong', { record: false }),
        ).resolves.toBe('refused')

        prismaMock.campaign.findUnique.mockResolvedValue(null)
        prismaMock.campaign.findMany.mockResolvedValue([])
        await expect(
          findEventCampaign(ORIGIN, ref, 'any', { record: false }),
        ).resolves.toBe('unknown')

        prismaMock.campaign.findMany.mockResolvedValue([
          { id: 'c1', secretHash: 'hash:right' },
        ] as any)
        await expect(
          findEventCampaign(ORIGIN, ref, 'wrong', { record: false }),
        ).resolves.toBe('refused')

        expect(prismaMock.campaign.updateMany).not.toHaveBeenCalled()
      })

      it('answers as ever when the refusal cannot be recorded', async () => {
        const logged = jest.spyOn(console, 'error').mockImplementation(() => {})
        prismaMock.campaign.updateMany.mockRejectedValue(new Error('db down'))
        prismaMock.campaign.findUnique.mockResolvedValue({
          id: 'c1',
          secretHash: 'hash:right',
          helloSession: null,
        } as any)
        await expect(findEventCampaign(ORIGIN, ref, 'wrong')).resolves.toBe(
          'refused',
        )

        prismaMock.campaign.findUnique.mockResolvedValue(null)
        prismaMock.campaign.findMany
          .mockResolvedValueOnce([])
          .mockResolvedValueOnce([{ id: 'w1', secretHash: 'hash:ours' }] as any)
        await expect(findEventCampaign(ORIGIN, ref, 'ours')).resolves.toBe(
          'unknown',
        )

        expect(logged).toHaveBeenCalledTimes(2)
        expect(logged).toHaveBeenCalledWith(
          'Failed to record a refused post',
          expect.any(Error),
        )
        logged.mockRestore()
        prismaMock.campaign.updateMany.mockReset()
      })

      it('writes a refusal at most once a minute, unless its reason changes', async () => {
        const now = Date.parse('2026-10-13T12:00:00Z')
        jest.useFakeTimers({ now })

        await recordRefusal(
          { ids: ['c1'] },
          { reason: 'malformed', status: 400, detail: 'chat.cleared: ✖ no' },
        )

        expect(prismaMock.campaign.updateMany).toHaveBeenCalledWith({
          where: {
            AND: [
              { id: { in: ['c1'] } },
              {
                OR: [
                  { refusedAt: null },
                  { refusedAt: { lt: new Date(now - 60_000) } },
                  { refusalReason: { not: 'malformed' } },
                ],
              },
            ],
          },
          data: {
            refusedAt: new Date(now),
            refusalReason: 'malformed',
            refusalStatus: 400,
            refusalDetail: 'chat.cleared: ✖ no',
          },
        })
        jest.useRealTimers()
      })
    })

    it("tests a connection against any of the game's campaigns", async () => {
      prismaMock.campaign.findMany.mockResolvedValue([
        { secretHash: 'hash:one' },
        { secretHash: 'hash:two' },
      ] as any)
      await expect(checkGameSecret(ORIGIN, 'two')).resolves.toBe('ok')
      await expect(checkGameSecret(ORIGIN, 'three')).resolves.toBe('refused')

      prismaMock.campaign.findMany.mockResolvedValue([])
      await expect(checkGameSecret(ORIGIN, 'two')).resolves.toBe('unknown')
    })

    it('notes when the game was last heard from', async () => {
      await markSeen('c1')

      expect(prismaMock.campaign.update).toHaveBeenCalledWith({
        where: { id: 'c1' },
        data: { lastSeenAt: expect.any(Date) },
      })
    })
  })

  describe('for players', () => {
    const campaign = {
      id: 'c1',
      title: 'The Lonely Mountain',
      worldTitle: null,
      origin: ORIGIN,
      characters: [...roster, { id: 'actor-bard', name: 'Bard' }],
      owner: { name: 'Gandalf' },
      players: [
        { id: 'char-1', actorId: 'actor-thorin', userId: 'user-1' },
        { id: 'char-2', actorId: 'actor-vex', userId: 'user-2' },
        { id: 'char-3', actorId: null, userId: 'user-1' },
      ],
    }

    it("offers an invite's characters, showing which are taken", async () => {
      prismaMock.campaign.findUnique.mockResolvedValue(campaign as any)

      await expect(findInvite('code-1', 'user-1')).resolves.toEqual({
        id: 'c1',
        title: 'The Lonely Mountain',
        worldTitle: undefined,
        gameUrl: ORIGIN,
        gamemaster: 'Gandalf',
        characters: [
          {
            id: 'actor-thorin',
            name: 'Thorin Oakenshield',
            claimedBy: 'you',
            characterId: 'char-1',
          },
          { id: 'actor-vex', name: 'Vex', claimedBy: 'someone' },
          { id: 'actor-bard', name: 'Bard' },
        ],
      })
      expect(prismaMock.campaign.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({ where: { inviteCode: 'code-1' } }),
      )
    })

    it('knows no invite that was reset', async () => {
      prismaMock.campaign.findUnique.mockResolvedValue(null)
      await expect(findInvite('old-code', 'user-1')).resolves.toBeUndefined()
      await expect(findInvite('', 'user-1')).resolves.toBeUndefined()
    })

    it("doesn't count a character's own choice against it when it chooses again", async () => {
      prismaMock.campaign.findUnique.mockResolvedValue({
        ...campaign,
        owner: null,
      } as any)

      const choice = await getCampaignChoice('c1', 'user-1', 'char-1')

      expect(choice?.gamemaster).toBeUndefined()
      expect(choice?.characters[0]).toEqual({
        id: 'actor-thorin',
        name: 'Thorin Oakenshield',
      })
      expect(prismaMock.campaign.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 'c1' } }),
      )

      prismaMock.campaign.findUnique.mockResolvedValue(null)
      await expect(
        getCampaignChoice('gone', 'user-1', 'char-1'),
      ).resolves.toBeUndefined()
    })
  })
})
