import { playerSeat } from './seats'
import { getCampaignStatus, getTableView, MESSAGE_LIMIT } from './table'
import { MIDI_PROMPT_GRACE } from '@/constants/sending-stone'
import { heldIceKnife, tableIceKnife } from '@/mocks/dice-asks'
import {
  characterSheet,
  chatMessage,
  combat,
  combatant,
  groupEntry,
  mockCompanionEntry,
  mockSummonedEntry,
  PARTY,
  roster,
  shapedSheet,
  wildShapeBlock,
  wolfForm,
} from '@/mocks/sending-stone'
import { prismaMock, queriesMade } from '@/utils/test-utils-node'
import type { SheetSeat } from '@/types/character'

/** Thorin's player at his sheet. */
const character = playerSeat(
  {
    id: 'char-1',
    name: 'Thorin Oakenshield',
    gameUrl: 'https://my-game.forge-vtt.com',
    campaignTitle: 'The Lonely Mountain',
    campaignId: 'c1',
    actorId: 'actor-thorin',
  },
  'user-1',
)
const recently = () => new Date(Date.now() - 30_000)
const campaign = {
  // Something of each kind that's there only now and then, so that each is read.
  _count: {
    combats: 1,
    rollPrompts: 1,
    rollRequests: 1,
    diceAsks: 1,
    loans: 1,
  },
  id: 'c1',
  origin: 'https://my-game.forge-vtt.com',
  title: 'The Lonely Mountain',
  version: 7,
  worldTitle: 'Return to Erebor',
  lastSeenAt: recently(),
  characters: roster,
  // What else its game does with rolls, as its last hello said: nothing, as a row always has.
  rollFeatures: [],
}

beforeEach(() => {
  // The Gamemaster has rolled as no one, unless a test says otherwise (#156).
  prismaMock.rollRequest.findMany.mockResolvedValue([])
  // No character is lent to or by the seat's player, unless a test says otherwise (item 107).
  prismaMock.characterLoan.findMany.mockResolvedValue([])
})

describe('db/table', () => {
  describe('getCampaignStatus', () => {
    it("reads the version of the character's campaign and whether it is live", async () => {
      prismaMock.campaign.findUnique.mockResolvedValue({
        version: 7,
        lastSeenAt: recently(),
      } as any)

      await expect(getCampaignStatus(character)).resolves.toEqual({
        version: 7,
        live: true,
        rollsToTable: [],
        rollFeatures: [],
        moves: false,
        typed: false,
        removes: false,
        // Changed on purpose (round 0.37.0 §7.15): whether the player may change its favorites.
        favorites: false,
        // Changed on purpose (round 0.39.0 §1.10): whether the player may change its effects.
        effects: false,
        // Changed on purpose (round 0.40.0 §10.3): whether the player may use Wild Shape.
        wildShape: false,
        hitPoints: false,
        // Changed on purpose (item 67): whether the seat may add and take away coins.
        coins: false,
      })
      expect(prismaMock.campaign.findUnique).toHaveBeenCalledWith({
        where: { id: 'c1' },
        select: {
          version: true,
          lastSeenAt: true,
          rollsEnabled: true,
          rollKinds: true,
          rollFeatures: true,
          bridgePolledAt: true,
          transfersEnabled: true,
          removalsEnabled: true,
          // Changed on purpose (round 0.37.0 §7.15): whether its game takes favorites.
          favoritesEnabled: true,
          // Changed on purpose (round 0.39.0 §1.10): whether the campaign lets its players change
          // their effects.
          effectsEnabled: true,
          // Changed on purpose (round 0.40.0 §10.3): whether the campaign lets its players use Wild
          // Shape.
          wildShapeEnabled: true,
          // Changed on purpose (v0.44): whether the campaign lets its players set hit points.
          hitPointsEnabled: true,
          // Changed on purpose (item 67): whether it lets coins be added and taken away.
          coinsEnabled: true,
        },
      })
    })

    it('is offline once the game has been quiet for two minutes', async () => {
      prismaMock.campaign.findUnique.mockResolvedValue({
        version: 7,
        lastSeenAt: new Date(Date.now() - 121_000),
      } as any)

      await expect(getCampaignStatus(character)).resolves.toEqual({
        version: 7,
        live: false,
        rollsToTable: [],
        rollFeatures: [],
        moves: false,
        typed: false,
        removes: false,
        // Changed on purpose (round 0.37.0 §7.15): whether the player may change its favorites.
        favorites: false,
        // Changed on purpose (round 0.39.0 §1.10): whether the player may change its effects.
        effects: false,
        // Changed on purpose (round 0.40.0 §10.3): whether the player may use Wild Shape.
        wildShape: false,
        hitPoints: false,
        // Changed on purpose (item 67): whether the seat may add and take away coins.
        coins: false,
      })
    })

    it('is version 0, without looking, for a character in no campaign', async () => {
      await expect(
        getCampaignStatus({ ...character, campaignId: null }),
      ).resolves.toEqual({
        version: 0,
        live: false,
        rollsToTable: [],
        rollFeatures: [],
        moves: false,
        typed: false,
        removes: false,
        // Changed on purpose (round 0.37.0 §7.15): whether the player may change its favorites.
        favorites: false,
        // Changed on purpose (round 0.39.0 §1.10): whether the player may change its effects.
        effects: false,
        // Changed on purpose (round 0.40.0 §10.3): whether the player may use Wild Shape.
        wildShape: false,
        hitPoints: false,
        // Changed on purpose (item 67): whether the seat may add and take away coins.
        coins: false,
      })
      expect(prismaMock.campaign.findUnique).not.toHaveBeenCalled()

      prismaMock.campaign.findUnique.mockResolvedValue(null)
      await expect(getCampaignStatus(character)).resolves.toEqual({
        version: 0,
        live: false,
        rollsToTable: [],
        rollFeatures: [],
        moves: false,
        typed: false,
        removes: false,
        // Changed on purpose (round 0.37.0 §7.15): whether the player may change its favorites.
        favorites: false,
        // Changed on purpose (round 0.39.0 §1.10): whether the player may change its effects.
        effects: false,
        // Changed on purpose (round 0.40.0 §10.3): whether the player may use Wild Shape.
        wildShape: false,
        hitPoints: false,
        // Changed on purpose (item 67): whether the seat may add and take away coins.
        coins: false,
      })
    })

    it('tells which rolls the game takes from the player, while its module fetches them', async () => {
      const takingRolls = {
        version: 7,
        lastSeenAt: recently(),
        rollsEnabled: true,
        rollKinds: ['save', 'skill', 'damage'],
        rollFeatures: ['modifiers', 'later'],
        bridgePolledAt: new Date(Date.now() - 5000),
      }
      prismaMock.campaign.findUnique.mockResolvedValue(takingRolls as any)
      await expect(getCampaignStatus(character)).resolves.toMatchObject({
        rollsToTable: ['skill', 'save', 'damage'],
        // What else it does with them, that this app knows.
        rollFeatures: ['modifiers'],
      })

      // None for a character without an actor to make them.
      await expect(
        getCampaignStatus({ ...character, actorId: null }),
      ).resolves.toMatchObject({ rollsToTable: [], rollFeatures: [] })

      prismaMock.campaign.findUnique.mockResolvedValue({
        ...takingRolls,
        bridgePolledAt: new Date(Date.now() - 60_000),
      } as any)
      await expect(getCampaignStatus(character)).resolves.toMatchObject({
        rollsToTable: [],
        rollFeatures: [],
      })
    })
  })

  describe('getTableView', () => {
    it('is empty for a character in no campaign', async () => {
      const empty = { version: 0, live: false, connected: false, messages: [] }
      await expect(
        getTableView({ ...character, campaignId: null }),
      ).resolves.toEqual(empty)

      prismaMock.campaign.findUnique.mockResolvedValue(null)
      await expect(getTableView(character)).resolves.toEqual(empty)
    })

    it('shows the chat the player may read, oldest first, and the encounter', async () => {
      // Changed on purpose (v0.44 item 8): its chat cleared once, and later messages since.
      const cleared = new Date('2026-10-04T19:00:00.000Z')
      prismaMock.campaign.findUnique.mockResolvedValue({
        ...campaign,
        chatClearedAt: cleared,
      } as any)
      prismaMock.chatMessage.findMany.mockResolvedValue([
        { data: chatMessage({ id: 'm2', text: 'second' }) },
        { data: chatMessage({ id: 'm1', text: 'first' }) },
      ] as any)
      prismaMock.combat.findMany.mockResolvedValue([
        { data: combat({ id: 'old', active: false }) },
        { data: combat() },
      ] as any)

      const view = await getTableView(character)

      expect(prismaMock.campaign.findUnique).toHaveBeenCalledWith({
        where: { id: 'c1' },
        select: {
          id: true,
          origin: true,
          title: true,
          version: true,
          worldTitle: true,
          lastSeenAt: true,
          characters: true,
          groups: true,
          // Changed on purpose (round 0.36.0 §7.12): the character's companions.
          companions: true,
          rollsEnabled: true,
          rollKinds: true,
          rollFeatures: true,
          bridgePolledAt: true,
          transfersEnabled: true,
          removalsEnabled: true,
          // Changed on purpose (round 0.37.0 §7.15): whether its game takes favorites.
          favoritesEnabled: true,
          // Changed on purpose (module 0.47.0): and whether it puts them in order.
          favoriteFeatures: true,
          // Changed on purpose (round 0.39.0 §1.10): whether the campaign lets its players change
          // their effects.
          effectsEnabled: true,
          // Changed on purpose (round 0.40.0 §10.3): whether the campaign lets its players use Wild
          // Shape.
          wildShapeEnabled: true,
          // Changed on purpose (v0.44): whether the campaign lets its players set hit points.
          hitPointsEnabled: true,
          // Changed on purpose (item 67): whether it lets coins be added and taken away, and
          // whether its module pays with other coins.
          coinsEnabled: true,
          coinFeatures: true,
          // Changed on purpose (item 68): whether its module hands a character's coins out.
          transferFeatures: true,
          // Changed on purpose (v0.44 item 8): when its chat was last cleared.
          chatClearedAt: true,
          // Changed on purpose (round 3, decision 3): whether its module is one that asks for the
          // dice an item rolls later, by its versions, for Help; never what Foundry says of itself.
          laterDice: true,
          // Changed on purpose (item 58): what its seats are shown of other creatures, from
          // module 0.50.0.
          healthEnabled: true,
          healthFeatures: true,
          // Changed on purpose (item 36): whether its module takes initiative from the app into
          // any begun encounter, by its version.
          initiativeAnywhere: true,
          // Changed on purpose (item 18): whether its module lists companions on every scene,
          // from module 0.51.0, for Help.
          companionsAway: true,
          // Changed on purpose (item 98): whether its module lists the Gamemaster's constant
          // companions, from module 0.54.0.
          companionsConstant: true,
          // Changed on purpose (item 128): whether its module restores uses spent from here, for
          // Help.
          restoresUses: true,
          // How much there is of what's there only now and then.
          _count: { select: expect.objectContaining({ combats: true }) },
        },
      })
      expect(prismaMock.chatMessage.findMany).toHaveBeenCalledWith({
        where: {
          campaignId: 'c1',
          OR: [{ public: true }, { readers: { has: 'actor-thorin' } }],
        },
        orderBy: { sentAt: 'desc' },
        take: MESSAGE_LIMIT,
        select: { messageId: true, data: true, byGm: true },
      })
      expect(prismaMock.combat.findMany).toHaveBeenCalledWith({
        where: { campaignId: 'c1' },
        orderBy: { updatedAt: 'desc' },
        select: { data: true },
      })
      expect(view).toMatchObject({
        version: 7,
        live: true,
        campaign: {
          title: 'The Lonely Mountain',
          worldTitle: 'Return to Erebor',
          lastSeenAt: campaign.lastSeenAt.toISOString(),
        },
        connected: true,
        messages: [{ id: 'm1' }, { id: 'm2' }],
        chatClearedAt: cleared.toISOString(),
        combat: { id: 'cmbt1', currentId: 'c-boss' },
      })
    })

    it("reads only the chat and the sheet where the campaign's own read counts nothing else", async () => {
      prismaMock.campaign.findUnique.mockResolvedValue({
        ...campaign,
        _count: {
          combats: 0,
          rollPrompts: 0,
          rollRequests: 0,
          diceAsks: 0,
          loans: 0,
        },
        companions: [mockCompanionEntry({ of: ['actor-thorin'] })],
        rollsEnabled: true,
        rollKinds: ['save', 'dice'],
        rollFeatures: ['prompts', 'companionPrompts', 'manualDice', 'diceAsks'],
        bridgePolledAt: recently(),
      } as any)
      prismaMock.chatMessage.findMany.mockResolvedValue([])

      await getTableView({ ...character, manualDice: true })

      expect(queriesMade()).toEqual([
        'campaign.findUnique',
        'chatMessage.findMany',
        'actorSheet.findUnique',
      ])
    })

    it("lists the encounters under way, and reads the character's own though another changed since (item 36)", async () => {
      prismaMock.campaign.findUnique.mockResolvedValue(campaign as any)
      prismaMock.chatMessage.findMany.mockResolvedValue([])
      prismaMock.combat.findMany.mockResolvedValue([
        {
          data: combat({
            id: 'theirs',
            combatants: [combatant({ id: 'c-boss' })],
          }),
        },
        { data: combat({ id: 'own', combatantId: null }) },
      ] as any)

      const view = await getTableView(character)

      // Its module older than 0.51.0 (no `initiativeAnywhere`): its own isn't the campaign's
      // encounter, as pickCombat ranks them all, so the game takes no initiative into it.
      expect(view.combat).toMatchObject({
        id: 'own',
        underWay: true,
        takesInitiative: false,
      })
      expect(view.combats).toEqual([
        expect.objectContaining({ id: 'own', underWay: true }),
      ])
    })

    it("shows a campaign character's portrait beside what they say", async () => {
      prismaMock.campaign.findUnique.mockResolvedValue({
        ...campaign,
        characters: [
          { ...roster[0], img: 'worlds/erebor/thorin.webp' },
          { ...roster[1], img: 'icons/svg/mystery-man.svg' },
        ],
      } as any)
      prismaMock.chatMessage.findMany.mockResolvedValue([
        { data: chatMessage({ id: 'm2', character: 'actor-vex' }) },
        { data: chatMessage({ id: 'm1', character: 'actor-thorin' }) },
      ] as any)
      prismaMock.combat.findMany.mockResolvedValue([])

      const view = await getTableView(character)

      expect(view.messages.map(({ avatar }) => avatar)).toEqual([
        'https://my-game.forge-vtt.com/worlds/erebor/thorin.webp',
        undefined,
      ])
    })

    it("shows the player their own character's sheet", async () => {
      prismaMock.campaign.findUnique.mockResolvedValue(campaign as any)
      prismaMock.chatMessage.findMany.mockResolvedValue([])
      prismaMock.combat.findMany.mockResolvedValue([])
      prismaMock.actorSheet.findUnique.mockResolvedValue({
        data: characterSheet(),
        updatedAt: new Date('2026-10-05T12:00:00Z'),
      } as any)

      const view = await getTableView(character)

      expect(prismaMock.actorSheet.findUnique).toHaveBeenCalledWith({
        where: { campaignActor: { campaignId: 'c1', actorId: 'actor-thorin' } },
        select: { data: true, updatedAt: true },
      })
      expect(view.sheet).toMatchObject({
        portrait: 'https://my-game.forge-vtt.com/worlds/erebor/thorin.webp',
        ac: 18,
        abilities: expect.arrayContaining([
          expect.objectContaining({ id: 'str', save: 7 }),
        ]),
      })
      expect(view.sheet).not.toHaveProperty('img')
      expect(view.sheetVersion).toBe('2026-10-05T12:00:00.000Z')
    })

    it('leaves out a sheet the viewer already has, saving sending it again', async () => {
      prismaMock.campaign.findUnique.mockResolvedValue(campaign as any)
      prismaMock.chatMessage.findMany.mockResolvedValue([])
      prismaMock.combat.findMany.mockResolvedValue([])
      prismaMock.actorSheet.findUnique.mockResolvedValue({
        data: characterSheet(),
        updatedAt: new Date('2026-10-05T12:00:00Z'),
      } as any)

      const same = await getTableView(character, {
        sheetVersion: '2026-10-05T12:00:00.000Z',
      })
      const older = await getTableView(character, {
        sheetVersion: '2026-10-05T11:00:00.000Z',
      })

      expect(same.sheet).toBeUndefined()
      expect(same.sheetVersion).toBe('2026-10-05T12:00:00.000Z')
      expect(older.sheet).toMatchObject({ ac: 18 })
    })

    it("tells the player why the module held their character's sheet back, from module 0.22.0, and only theirs", async () => {
      const tooLarge = {
        reason: 'tooLarge',
        bytes: 5_200_000,
        limit: 4_000_000,
      }
      prismaMock.campaign.findUnique.mockResolvedValue({
        ...campaign,
        characters: [
          { ...roster[0], sheetWithheld: { ...tooLarge, later: true } },
          { ...roster[1], sheetWithheld: { ...tooLarge, bytes: 9_000_000 } },
        ],
      } as any)
      prismaMock.chatMessage.findMany.mockResolvedValue([])
      prismaMock.combat.findMany.mockResolvedValue([])
      prismaMock.actorSheet.findUnique.mockResolvedValue(null)

      const view = await getTableView(character)

      expect(view.sheet).toBeUndefined()
      expect(view.sheetWithheld).toEqual(tooLarge)

      prismaMock.campaign.findUnique.mockResolvedValue(campaign as any)
      const sent = await getTableView(character)
      expect(sent.sheetWithheld).toBeUndefined()
    })

    it('shows damage against the targets of the attack it was rolled from', async () => {
      prismaMock.campaign.findUnique.mockResolvedValue(campaign as any)
      const dnd5e = {
        messageType: 'roll',
        item: { name: 'Orcrist', type: 'weapon' },
        activity: null,
        originatingMessage: null,
      }
      prismaMock.chatMessage.findMany.mockResolvedValue([
        {
          data: chatMessage({
            id: 'damage',
            dnd5e: {
              ...dnd5e,
              roll: { type: 'damage' },
              targets: [],
              originatingMessage: 'attack',
            },
          }),
        },
        {
          data: chatMessage({
            id: 'attack',
            dnd5e: {
              ...dnd5e,
              roll: { type: 'attack' },
              targets: [{ name: 'Goblin Boss' }],
            },
          }),
        },
      ] as any)
      prismaMock.combat.findMany.mockResolvedValue([])

      const view = await getTableView(character)

      expect(view.messages.map(({ targets }) => targets)).toEqual([
        [{ name: 'Goblin Boss' }],
        [{ name: 'Goblin Boss' }],
      ])
    })

    it('shows the saves the game asks of the character, oldest first, while the game takes them', async () => {
      jest.useFakeTimers({ now: Date.parse('2026-10-08T12:05:00Z') })
      const asking = {
        ...campaign,
        rollsEnabled: true,
        rollKinds: ['save'],
        rollFeatures: ['prompts'],
        bridgePolledAt: new Date(Date.now() - 5000),
      }
      prismaMock.campaign.findUnique.mockResolvedValue(asking as any)
      prismaMock.chatMessage.findMany.mockResolvedValue([])
      prismaMock.combat.findMany.mockResolvedValue([])
      prismaMock.rollPrompt.findMany.mockResolvedValue([
        {
          promptId: 'msg1-thorin',
          data: {
            type: 'concentration',
            abilities: ['con'],
            dc: null,
            label: 'Bless',
            messageId: 'msg1',
          },
          expiresAt: new Date('2026-10-08T12:10:00Z'),
        },
        {
          promptId: 'msg2-thorin',
          data: {
            type: 'save',
            abilities: ['dex'],
            dc: 15,
            label: null,
            messageId: 'msg2',
          },
          expiresAt: new Date('2026-10-08T12:11:00Z'),
        },
      ] as any)

      const view = await getTableView(character)

      // With those Midi-QOL asks whose time ran out in the last fifteen seconds, and those that
      // closed in the last six, as rolled in Foundry or by Midi-QOL (module 0.27.0).
      expect(prismaMock.rollPrompt.findMany).toHaveBeenCalledWith({
        where: {
          campaignId: 'c1',
          actorId: 'actor-thorin',
          OR: [
            {
              closedAt: null,
              expiresAt: { gt: new Date('2026-10-08T12:04:45Z') },
            },
            {
              closedAt: { gt: new Date('2026-10-08T12:04:54Z') },
              closedReason: { in: ['rolled', 'expired'] },
            },
          ],
        },
        orderBy: { openedAt: 'asc' },
        select: {
          promptId: true,
          data: true,
          expiresAt: true,
          closedAt: true,
          closedReason: true,
        },
      })
      expect(view.prompts).toEqual([
        {
          id: 'msg1-thorin',
          type: 'concentration',
          abilities: ['con'],
          label: 'Bless',
          expiresAt: '2026-10-08T12:10:00.000Z',
        },
        {
          id: 'msg2-thorin',
          type: 'save',
          abilities: ['dex'],
          dc: 15,
          expiresAt: '2026-10-08T12:11:00.000Z',
        },
      ])

      // Once the game stops taking them, there's none to answer.
      prismaMock.rollPrompt.findMany.mockClear()
      prismaMock.campaign.findUnique.mockResolvedValue({
        ...asking,
        bridgePolledAt: new Date(Date.now() - 600_000),
      } as any)
      await expect(getTableView(character)).resolves.toMatchObject({
        prompts: [],
      })
      expect(prismaMock.rollPrompt.findMany).not.toHaveBeenCalled()
      jest.useRealTimers()
    })

    it('shows what Midi-QOL asks a while after its time runs out, and says a moment how it closed, but only of its own', async () => {
      jest.useFakeTimers({ now: Date.parse('2026-10-08T12:05:00Z') })
      prismaMock.campaign.findUnique.mockResolvedValue({
        ...campaign,
        rollsEnabled: true,
        rollKinds: ['save', 'skill'],
        rollFeatures: ['prompts'],
        bridgePolledAt: new Date(Date.now() - 5000),
      } as any)
      prismaMock.chatMessage.findMany.mockResolvedValue([])
      prismaMock.combat.findMany.mockResolvedValue([])
      const midi = {
        type: 'skill',
        abilities: [],
        skills: ['ath', 'acr'],
        dc: 12,
        label: 'Web',
        messageId: 'k1',
        source: 'overtime',
        advantage: { ath: 'adv' },
        askedInFoundry: true,
      }
      const card = {
        type: 'save',
        abilities: ['dex'],
        dc: 15,
        label: null,
        messageId: 'msg2',
      }
      const at = (iso: string) => new Date(`2026-10-08T${iso}Z`)
      prismaMock.rollPrompt.findMany.mockResolvedValue([
        // Midi-QOL's, its time up ten seconds ago, which the game hasn't closed yet.
        {
          promptId: 'k1-thorin',
          data: midi,
          expiresAt: at('12:04:50'),
          closedAt: null,
          closedReason: null,
        },
        // A card's, its time up as long ago: the game no longer waits for it.
        {
          promptId: 'msg2-thorin',
          data: card,
          expiresAt: at('12:04:50'),
          closedAt: null,
          closedReason: null,
        },
        // Midi-QOL's, rolled in Foundry three seconds ago, and left to it five seconds ago.
        {
          promptId: 'k2-thorin',
          data: { ...midi, askedInFoundry: false },
          expiresAt: at('12:05:30'),
          closedAt: at('12:04:57'),
          closedReason: 'rolled',
        },
        {
          promptId: 'k3-thorin',
          data: {
            ...midi,
            type: 'save',
            abilities: ['wis'],
            skills: undefined,
          },
          expiresAt: at('12:04:55'),
          closedAt: at('12:04:55'),
          closedReason: 'expired',
        },
        // Closed too long ago, or a card's, which closes quietly.
        {
          promptId: 'k4-thorin',
          data: midi,
          expiresAt: at('12:04:53'),
          closedAt: at('12:04:53'),
          closedReason: 'rolled',
        },
        {
          promptId: 'msg5-thorin',
          data: card,
          expiresAt: at('12:15:00'),
          closedAt: at('12:04:59'),
          closedReason: 'rolled',
        },
      ] as any)

      const view = await getTableView(character)

      expect(view.prompts).toEqual([
        {
          id: 'k1-thorin',
          type: 'skill',
          abilities: [],
          skills: ['ath', 'acr'],
          dc: 12,
          label: 'Web',
          expiresAt: '2026-10-08T12:04:50.000Z',
          source: 'overtime',
          advantage: { ath: 'adv' },
          askedInFoundry: true,
        },
        expect.objectContaining({ id: 'k2-thorin', closed: 'rolled' }),
        expect.objectContaining({
          id: 'k3-thorin',
          type: 'save',
          abilities: ['wis'],
          closed: 'expired',
        }),
      ])
      expect(view.prompts?.[1]).not.toHaveProperty('askedInFoundry')
      jest.useRealTimers()
    })

    it("shows only public chat to a character no longer one of the campaign's", async () => {
      prismaMock.campaign.findUnique.mockResolvedValue({
        ...campaign,
        worldTitle: null,
        lastSeenAt: null,
      } as any)
      prismaMock.chatMessage.findMany.mockResolvedValue([])
      prismaMock.combat.findMany.mockResolvedValue([])

      const view = await getTableView({ ...character, actorId: null })

      expect(prismaMock.chatMessage.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { campaignId: 'c1', OR: [{ public: true }] },
        }),
      )
      expect(view).toEqual({
        version: 7,
        live: false,
        campaign: {
          title: 'The Lonely Mountain',
          worldTitle: undefined,
          lastSeenAt: undefined,
        },
        connected: false,
        messages: [],
        combat: undefined,
        sheet: undefined,
        rollsToTable: [],
        rollFeatures: [],
        prompts: [],
        // The player's own choice of typing in their dice, from module 0.32.0: offered nowhere.
        manualDice: { offered: false, on: false },
      })
      expect(prismaMock.actorSheet.findUnique).not.toHaveBeenCalled()
      expect(prismaMock.rollPrompt.findMany).not.toHaveBeenCalled()

      const removed = await getTableView({
        ...character,
        actorId: 'actor-gone',
      })
      expect(removed.connected).toBe(false)
    })

    // Item 58, module 0.50.0: the contract that a page gets only what its seat may see. With
    // Gamemaster-only information on, the module sends every combatant's hit points, a Secret
    // creature's among them, which has no `health`: its numbers never reach the page.
    it('shows another creature’s hit points only beside its health, and only where its Gamemaster shows them', async () => {
      const hp = { value: 4, max: 10, temp: 0 }
      givenCampaign({
        ...campaign,
        healthEnabled: true,
        healthFeatures: ['hitPoints'],
      })
      prismaMock.combat.findMany.mockResolvedValue([
        {
          data: combat({
            combatants: [
              combatant({ id: 'c-goblin', hp, health: 'bloodied' }),
              combatant({ id: 'c-bandit', hp }),
            ],
          }),
        },
      ] as any)

      for (const seat of [character, { ...character, role: 'gm' as const }]) {
        const view = await getTableView(seat)
        const [goblin, bandit] = view.combat!.combatants
        expect(goblin).toMatchObject({ id: 'c-goblin', side: 'other', hp })
        expect(bandit.id).toBe('c-bandit')
        expect(bandit).not.toHaveProperty('hp')
        expect(bandit).not.toHaveProperty('health')
        expect(view.health).toBe('hitPoints')
        expect(JSON.stringify(view)).not.toMatch(/"c-bandit"[^}]*"hp"/)
      }
    })
  })
})

/** A campaign whose game takes these rolls, and does what else is given with them. */
const taking = (
  features: string[],
  kinds = ['skill', 'save', 'use', 'endEnchantment'],
) => ({
  ...campaign,
  rollsEnabled: true,
  rollKinds: kinds,
  rollFeatures: features,
  bridgePolledAt: new Date(Date.now() - 5000),
})
/** That campaign, with nothing in its chat, combats or prompts unless given after. */
const givenCampaign = (found: object) => {
  prismaMock.campaign.findUnique.mockResolvedValue(found as any)
  prismaMock.chatMessage.findMany.mockResolvedValue([])
  prismaMock.combat.findMany.mockResolvedValue([])
  prismaMock.rollPrompt.findMany.mockResolvedValue([])
}

describe("db/table, the Gamemaster at a character's sheet (#156)", () => {
  /** The campaign's Gamemaster at Thorin's sheet, with no character of their own. */
  const gm = {
    name: 'Thorin Oakenshield',
    gameUrl: 'https://my-game.forge-vtt.com',
    campaignTitle: 'The Lonely Mountain',
    campaignId: 'c1',
    actorId: 'actor-thorin',
    role: 'gm' as const,
    userId: 'gm-1',
    characterId: null,
  }

  it("never tells a player of the Gamemaster's rolls, in their view or what tells it apart", async () => {
    givenCampaign(taking(['prompts', 'gmRolls']))
    await expect(getTableView(character)).resolves.toMatchObject({
      rollsToTable: ['skill', 'save', 'use', 'endEnchantment'],
      rollFeatures: ['prompts'],
    })
    const status = await getCampaignStatus(character)
    expect(status.rollFeatures).toEqual(['prompts'])
    expect(status).not.toHaveProperty('gm')
    expect(await getTableView(character)).not.toHaveProperty('gm')
  })

  it("rolls what the player may, but ending an enchantment, while the game makes the Gamemaster's rolls", async () => {
    givenCampaign(taking(['prompts', 'gmRolls']))
    await expect(getTableView(gm)).resolves.toMatchObject({
      rollsToTable: ['skill', 'save', 'use'],
      rollFeatures: ['prompts'],
      gm: { rolls: 'made' },
    })
    await expect(getCampaignStatus(gm)).resolves.toEqual({
      version: 7,
      live: true,
      rollsToTable: ['skill', 'save', 'use'],
      rollFeatures: ['prompts'],
      gm: { rolls: 'made' },
      moves: false,
      typed: false,
      removes: false,
      // Changed on purpose (round 0.37.0 §7.15): never the Gamemaster's.
      favorites: false,
      // Changed on purpose (round 0.39.0 §1.10): never the Gamemaster's either.
      effects: false,
      // Changed on purpose (round 0.40.0 §10.3): nor Wild Shape.
      wildShape: false,
      hitPoints: false,
      // Changed on purpose (item 67): whether the seat may add and take away coins.
      coins: false,
    })
  })

  it('offers the Gamemaster charges spent and Heroic Inspiration, from module 0.29.0, but never a concentration ended', async () => {
    const kinds = ['skill', 'endConcentration', 'spend', 'inspiration']
    givenCampaign(taking(['gmRolls'], kinds))
    await expect(getTableView(character)).resolves.toMatchObject({
      rollsToTable: kinds,
    })
    await expect(getTableView(gm)).resolves.toMatchObject({
      rollsToTable: ['skill', 'spend', 'inspiration'],
    })
    await expect(getCampaignStatus(gm)).resolves.toMatchObject({
      rollsToTable: ['skill', 'spend', 'inspiration'],
    })
  })

  it('offers the player End Turn, from module 0.36.0, but never the Gamemaster, who ends turns in Foundry', async () => {
    const kinds = ['skill', 'endConcentration', 'endTurn', 'spend']
    givenCampaign(taking(['gmRolls'], kinds))
    await expect(getTableView(character)).resolves.toMatchObject({
      rollsToTable: kinds,
    })
    await expect(getCampaignStatus(character)).resolves.toMatchObject({
      rollsToTable: kinds,
    })
    await expect(getTableView(gm)).resolves.toMatchObject({
      rollsToTable: ['skill', 'spend'],
    })
    await expect(getCampaignStatus(gm)).resolves.toMatchObject({
      rollsToTable: ['skill', 'spend'],
    })
  })

  it('offers the player Undo of an End Turn, from module 0.36.0, but never the Gamemaster', async () => {
    const kinds = ['skill', 'endTurn', 'undoEndTurn', 'spend']
    givenCampaign(taking(['gmRolls'], kinds))
    await expect(getTableView(character)).resolves.toMatchObject({
      rollsToTable: kinds,
    })
    await expect(getCampaignStatus(character)).resolves.toMatchObject({
      rollsToTable: kinds,
    })
    await expect(getTableView(gm)).resolves.toMatchObject({
      rollsToTable: ['skill', 'spend'],
    })
    await expect(getCampaignStatus(gm)).resolves.toMatchObject({
      rollsToTable: ['skill', 'spend'],
    })
  })

  it('offers the player a spell prepared or unprepared, from module 0.42.1, but never the Gamemaster, as it posts nothing', async () => {
    // No spell slots among them: preparing holds with the spell slots taken out.
    const kinds = ['skill', 'spend', 'inspiration', 'prepare']
    givenCampaign(taking(['gmRolls'], kinds))
    await expect(getTableView(character)).resolves.toMatchObject({
      rollsToTable: kinds,
    })
    await expect(getCampaignStatus(character)).resolves.toMatchObject({
      rollsToTable: kinds,
    })
    await expect(getTableView(gm)).resolves.toMatchObject({
      rollsToTable: ['skill', 'spend', 'inspiration'],
    })
    await expect(getCampaignStatus(gm)).resolves.toMatchObject({
      rollsToTable: ['skill', 'spend', 'inspiration'],
    })
  })

  it('tells the player and the Gamemaster at the sheet that players may enter their dice results, from module 0.26.0, while the game takes rolls', async () => {
    givenCampaign(taking(['gmRolls', 'manualDice']))
    await expect(getTableView(character)).resolves.toMatchObject({
      rollFeatures: ['manualDice'],
    })
    await expect(getCampaignStatus(character)).resolves.toMatchObject({
      rollFeatures: ['manualDice'],
    })
    await expect(getTableView(gm)).resolves.toMatchObject({
      rollFeatures: ['manualDice'],
      gm: { rolls: 'made' },
    })

    // Not while the game takes no rolls from here, nor from an older module.
    givenCampaign({ ...taking(['gmRolls', 'manualDice']), rollsEnabled: false })
    await expect(getTableView(character)).resolves.toMatchObject({
      rollFeatures: [],
    })
    givenCampaign(taking(['gmRolls']))
    await expect(getTableView(character)).resolves.toMatchObject({
      rollFeatures: [],
    })
  })

  it("rolls nothing to the table while the game doesn't make the Gamemaster's, saying whether to update it", async () => {
    // A module before 0.23.0: it takes the player's rolls, not the Gamemaster's.
    givenCampaign(taking(['prompts']))
    await expect(getTableView(gm)).resolves.toMatchObject({
      rollsToTable: [],
      rollFeatures: [],
      prompts: [],
      gm: { rolls: 'update' },
    })
    expect(prismaMock.rollPrompt.findMany).not.toHaveBeenCalled()

    // A game taking no rolls.
    givenCampaign({ ...taking(['gmRolls']), rollsEnabled: false })
    await expect(getTableView(gm)).resolves.toMatchObject({
      rollsToTable: [],
      gm: { rolls: 'off' },
    })
    await expect(getCampaignStatus(gm)).resolves.toMatchObject({
      gm: { rolls: 'off' },
    })
  })

  it("shows the Gamemaster the character's prompts and chat as its player reads them, but never the player's place in it", async () => {
    givenCampaign(taking(['prompts', 'gmRolls']))
    prismaMock.chatMessage.findMany.mockResolvedValue([
      {
        messageId: 'm2',
        data: chatMessage({ id: 'm2', gmRoll: 'req-forged' }),
        byGm: false,
      },
      { messageId: 'm1', data: chatMessage({ id: 'm1' }), byGm: true },
    ] as any)
    prismaMock.rollPrompt.findMany.mockResolvedValue([
      {
        promptId: 'msg1-thorin',
        data: { type: 'save', abilities: ['dex'], dc: 15, messageId: 'msg1' },
        expiresAt: new Date(Date.now() + 60_000),
      },
    ] as any)

    const view = await getTableView({
      ...gm,
      chatReadAt: '2026-10-04T19:00:00.000Z',
    })

    // As the player's: a whisper to another character is left out.
    expect(prismaMock.chatMessage.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          campaignId: 'c1',
          OR: [{ public: true }, { readers: { has: 'actor-thorin' } }],
        },
      }),
    )
    expect(prismaMock.rollPrompt.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ actorId: 'actor-thorin' }),
      }),
    )
    expect(view.prompts).toEqual([
      expect.objectContaining({ id: 'msg1-thorin', abilities: ['dex'] }),
    ])
    expect(view.chatReadAt).toBeUndefined()
    // Marked as the Gamemaster's from the app's own record, never the message's claim.
    expect(view.messages.map(({ id, byGm }) => [id, byGm])).toEqual([
      ['m1', true],
      ['m2', undefined],
    ])
  })
})

/** Whether a roll held is one Prisma finds by this filter. */
const finds = (row: Record<string, any>, where: Record<string, any>) =>
  Object.entries(where).every(([field, test]) => {
    if (field === 'createdAt') return row.createdAt > test.gt
    if (Array.isArray(test?.in)) return test.in.includes(row[field])
    if (test?.not !== undefined) return row[field] !== test.not
    return row[field] === test
  })

describe("db/table, the Gamemaster's rolls as the player's character (#156)", () => {
  const now = Date.now()
  const ago = (ms: number) => new Date(now - ms)
  /** A roll held: Thorin's, of this campaign, by its Gamemaster, made a minute ago. */
  const held = (fields: Record<string, unknown>) => ({
    id: 'req-gm',
    campaignId: 'c1',
    actorId: 'actor-thorin',
    role: 'gm',
    kind: 'skill',
    label: 'Perception check',
    payload: { kind: 'skill', key: 'prc' },
    status: 'done',
    createdAt: ago(60_000),
    claimedAt: ago(58_000),
    completedAt: ago(55_000),
    result: {
      id: 'req-gm',
      status: 'done',
      reason: null,
      error: null,
      messageId: 'm-roll',
      visible: true,
      rolls: [
        {
          formula: '1d20 + 3',
          total: 23,
          dice: [{ faces: 20, results: [{ result: 20, active: true }] }],
          critical: true,
        },
      ],
    },
    ...fields,
  })
  /** Every roll the database holds, which a query finds by its filter, as Prisma would. */
  const rolls = [
    held({ id: 'req-gm' }),
    held({ id: 'req-gm-older', createdAt: ago(3_600_000), label: null }),
    held({ id: 'req-player', role: 'player' }),
    held({ id: 'req-vex', actorId: 'actor-vex' }),
    held({ id: 'req-other-campaign', campaignId: 'c2' }),
    held({ id: 'req-gone', createdAt: ago(86_400_000 + 60_000) }),
  ]

  beforeEach(() => {
    givenCampaign(taking(['gmRolls']))
    prismaMock.rollRequest.findMany.mockImplementation((async ({
      where,
      orderBy,
      take,
    }: any) => {
      // Those shown, newest first; else those looked up by their ids.
      if (!where.id) expect(orderBy).toEqual({ createdAt: 'desc' })
      return rolls
        .filter(row => finds(row, where))
        .toSorted((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, take)
    }) as any)
  })

  it("shows the player only their character's, of their campaign, newest first, of those kept", async () => {
    const view = await getTableView(character)

    expect(prismaMock.rollRequest.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          campaignId: 'c1',
          actorId: 'actor-thorin',
          role: 'gm',
          // Changed on purpose (item 135): no listing of a summoning's creatures, from 0.61.0.
          kind: { not: 'summonCreatures' },
          createdAt: { gt: expect.any(Date) },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    )
    expect(view.gmRolls).toEqual([
      {
        id: 'req-gm',
        kind: 'skill',
        label: 'Perception check',
        at: ago(60_000).toISOString(),
        status: 'done',
        visible: true,
        total: 23,
        d20: 'critical',
      },
      // Sent before the Gamemaster's page said what it's called: called by its kind.
      expect.objectContaining({ id: 'req-gm-older', label: 'A check' }),
    ])
    expect(view.gmRollsKey).toEqual(expect.any(String))
  })

  // Item 135: from module 0.61.0 the Gamemaster lists a summoning's creatures at their seat, which
  // is no roll, and theirs to choose from.
  it('shows the player none of the Gamemaster’s listings of a summoning’s creatures', async () => {
    rolls.push(
      held({
        id: 'req-gm-listing',
        kind: 'summonCreatures',
        label: null,
        payload: {
          kind: 'summonCreatures',
          summonCreatures: {
            item: 'conjureAnimals',
            activity: 'caSummon',
            profile: 'caCr1',
            level: 3,
          },
        },
        createdAt: ago(1000),
        result: { id: 'req-gm-listing', status: 'done', messages: [] },
      }),
    )
    const view = await getTableView(character)
    rolls.pop()

    expect(view.gmRolls?.map(({ id }) => id)).toEqual([
      'req-gm',
      'req-gm-older',
    ])
  })

  it('shows at most ten', async () => {
    rolls.push(
      ...Array.from({ length: 12 }, (_, index) =>
        held({ id: `req-many-${index}`, createdAt: ago(1000 * (index + 1)) }),
      ),
    )
    const view = await getTableView(character)
    rolls.splice(-12)

    expect(view.gmRolls).toHaveLength(10)
    expect(view.gmRolls?.map(({ id }) => id)).toEqual(
      Array.from({ length: 10 }, (_, index) => `req-many-${index}`),
    )
  })

  it('shows one the game hid as hidden, as the player’s own, with nothing of what it came to', async () => {
    // Even where what it came to was sent along with it.
    rolls[0] = held({
      result: {
        ...held({}).result,
        visible: false,
        attack: { critical: true, fumble: false, outcome: 'hit' },
        outcome: 'success',
        healed: 4,
      },
      kind: 'attack',
      label: 'Longsword attack',
    })
    const { gmRolls: [hidden] = [] } = await getTableView(character)
    rolls[0] = held({})

    expect(hidden).toEqual({
      id: 'req-gm',
      kind: 'attack',
      label: 'Longsword attack',
      at: ago(60_000).toISOString(),
      status: 'done',
      visible: false,
    })
  })

  it("tells damage, a description's too, the game called a critical hit's as such, where the player may see it; never a d20 roll's, nor hidden damage's", async () => {
    const result = held({}).result
    const damage = (critical: boolean, visible = true) => ({
      ...result,
      visible,
      rolls: [
        {
          formula: '2d8 + 4',
          total: 13,
          dice: [{ faces: 8, results: [{ result: 4, active: true }] }],
          damageType: 'slashing',
          critical,
        },
      ],
    })
    rolls.splice(
      0,
      1,
      held({
        id: 'crit',
        kind: 'damage',
        label: 'Longsword damage',
        result: damage(true),
      }),
      held({
        id: 'plain',
        kind: 'damage',
        createdAt: ago(61_000),
        result: damage(false),
      }),
      held({
        id: 'blind',
        kind: 'damage',
        createdAt: ago(62_000),
        result: damage(true, false),
      }),
      // A description's damage, rolled as a critical hit's (module 0.19.0).
      held({
        id: 'link',
        kind: 'textDamage',
        label: 'Divine Smite damage',
        createdAt: ago(63_000),
        result: damage(true),
      }),
    )
    const { gmRolls = [] } = await getTableView(character)
    rolls.splice(0, 4, held({}))

    const byId = new Map(gmRolls.map(roll => [roll.id, roll]))
    expect(byId.get('crit')).toMatchObject({ total: 13, critical: true })
    expect(byId.get('crit')).not.toHaveProperty('d20')
    expect(byId.get('link')).toMatchObject({
      kind: 'textDamage',
      total: 13,
      critical: true,
    })
    expect(byId.get('plain')).not.toHaveProperty('critical')
    expect(byId.get('blind')).not.toHaveProperty('critical')
    // A d20 roll's says so as a d20's, as before.
    expect(byId.get('req-gm-older')).toMatchObject({ d20: 'critical' })
    expect(byId.get('req-gm-older')).not.toHaveProperty('critical')
  })

  it("never names an area attack's targets: the player's page names them from its own view of the combat, which leaves out one hidden from players", async () => {
    rolls[0] = held({
      kind: 'attack',
      label: 'Breath Weapon attack',
      result: {
        ...held({}).result,
        attack: {
          critical: false,
          fumble: false,
          outcome: null,
          targets: [
            { combatId: 'cmbt1', combatantId: 'c-boss', outcome: 'hit' },
            { combatId: 'cmbt1', combatantId: 'c-hidden', outcome: 'hit' },
          ],
        },
      },
    })
    prismaMock.combat.findMany.mockResolvedValue([
      {
        data: combat({
          combatants: [
            combatant({ id: 'c-boss', name: 'Goblin Boss', initiative: 19 }),
            combatant({
              id: 'c-hidden',
              name: 'Hidden Assassin',
              initiative: 18,
              hidden: true,
            }),
          ],
        }),
      },
    ] as any)
    const view = await getTableView(character)
    rolls[0] = held({})

    expect(view.gmRolls?.[0].attack?.targets).toEqual([
      { combatId: 'cmbt1', combatantId: 'c-boss', outcome: 'hit' },
      { combatId: 'cmbt1', combatantId: 'c-hidden', outcome: 'hit' },
    ])
    expect(view.combat?.combatants.map(({ name }) => name)).toEqual([
      'Goblin Boss',
    ])
    expect(JSON.stringify(view)).not.toContain('Hidden Assassin')
  })

  it('tells what the game made of an attack, but never the damage that follows it', async () => {
    rolls[0] = held({
      kind: 'attack',
      label: 'Longsword attack',
      result: {
        ...held({}).result,
        attack: { critical: false, fumble: false, outcome: 'hit' },
        damage: { critical: false, plannable: true, rolls: [] },
      },
    })
    const { gmRolls: [attack] = [] } = await getTableView(character)
    rolls[0] = held({})

    expect(attack).toMatchObject({
      status: 'done',
      total: 23,
      attack: { outcome: 'hit' },
    })
    expect(attack).not.toHaveProperty('damage')
    expect(attack).not.toHaveProperty('rolls')
  })

  it("tells healing as healing, as the game said of the attack or use it follows, or else of every roll it made of it, as the player's own", async () => {
    const result = held({}).result
    /** Damage the game rolled, of this kind. */
    const rolled = (damageType?: string) => ({
      ...result,
      rolls: [
        {
          formula: '2d8 + 3',
          total: 9,
          dice: [{ faces: 8, results: [{ result: 4, active: true }] }],
          ...(damageType && { damageType }),
        },
      ],
    })
    const preview = (healing?: boolean) => ({
      ...result,
      rolls: [],
      damage: { critical: false, plannable: true, rolls: [], healing },
    })
    const KEPT = 86_400_000
    const added = [
      held({
        id: 'cure',
        kind: 'use',
        createdAt: ago(9000),
        result: preview(true),
      }),
      // Of no kind of damage the game named: healing as the use said.
      held({
        id: 'heal',
        kind: 'damage',
        useId: 'cure',
        createdAt: ago(8000),
        result: rolled(),
      }),
      held({
        id: 'hit',
        kind: 'attack',
        createdAt: ago(7000),
        result: preview(),
      }),
      held({
        id: 'cut',
        kind: 'damage',
        useId: 'hit',
        createdAt: ago(6000),
        result: rolled('slashing'),
      }),
      held({
        id: 'link',
        kind: 'textDamage',
        createdAt: ago(5000),
        result: rolled('healing'),
      }),
      held({
        id: 'burn',
        kind: 'textDamage',
        createdAt: ago(4000),
        result: rolled('fire'),
      }),
      // Damage whose use is no longer among those kept: looked up.
      held({
        id: 'old-cure',
        kind: 'use',
        createdAt: ago(KEPT + 5000),
        result: preview(true),
      }),
      held({
        id: 'late',
        kind: 'damage',
        useId: 'old-cure',
        createdAt: ago(KEPT - 5000),
        result: rolled(),
      }),
      // Damage naming another character's use, which the app never takes, isn't healing by it.
      held({
        id: 'vex-cure',
        actorId: 'actor-vex',
        kind: 'use',
        result: preview(true),
      }),
      held({
        id: 'stray',
        kind: 'damage',
        useId: 'vex-cure',
        createdAt: ago(3000),
        result: rolled(),
      }),
    ]
    rolls.push(...added)
    const view = await getTableView(character)
    rolls.splice(-added.length)

    const healing = Object.fromEntries(
      (view.gmRolls ?? []).map(({ id, healing }) => [id, healing ?? false]),
    )
    expect(healing).toMatchObject({
      cure: false,
      heal: true,
      hit: false,
      cut: false,
      link: true,
      burn: false,
      late: true,
      stray: false,
    })
    // Looked up once, only those not shown, of this character's, by the Gamemaster.
    expect(prismaMock.rollRequest.findMany).toHaveBeenCalledTimes(2)
    expect(prismaMock.rollRequest.findMany).toHaveBeenCalledWith({
      where: {
        id: { in: ['vex-cure', 'old-cure'] },
        campaignId: 'c1',
        actorId: 'actor-thorin',
        role: 'gm',
      },
      select: { id: true, result: true },
    })
  })

  it('never shows them to the Gamemaster, whose page has them, nor looks', async () => {
    const gm = {
      ...character,
      role: 'gm' as const,
      userId: 'gm-1',
      characterId: null,
      chatReadAt: undefined,
    }

    expect(await getTableView(gm)).not.toHaveProperty('gmRolls')
    expect(await getCampaignStatus(gm)).not.toHaveProperty('gmRollsKey')
    expect(prismaMock.rollRequest.findMany).not.toHaveBeenCalled()
  })

  it('says what tells them apart as the view does, changing as one moves on, by time too', async () => {
    rolls[0] = held({
      status: 'pending',
      claimedAt: null,
      completedAt: null,
      createdAt: ago(5000),
    })
    const view = await getTableView(character)
    const status = await getCampaignStatus(character)

    expect(status.gmRollsKey).toBe(view.gmRollsKey)
    expect(prismaMock.rollRequest.findMany).toHaveBeenLastCalledWith(
      expect.objectContaining({
        select: {
          id: true,
          status: true,
          createdAt: true,
          claimedAt: true,
          completedAt: true,
        },
      }),
    )

    // Not fetched in time: it no longer goes to the game, though nothing was written.
    rolls[0] = held({
      status: 'pending',
      claimedAt: null,
      completedAt: null,
      createdAt: ago(31_000),
    })
    const expired = await getCampaignStatus(character)
    expect(expired.gmRollsKey).not.toBe(view.gmRollsKey)

    // Made after all, late: what the game said changed.
    rolls[0] = held({})
    const made = await getCampaignStatus(character)
    rolls[0] = held({ completedAt: ago(1000) })
    const late = await getCampaignStatus(character)
    expect(late.gmRollsKey).not.toBe(made.gmRollsKey)
  })

  it('says nothing of them where there are none', async () => {
    prismaMock.rollRequest.findMany.mockResolvedValue([])

    expect(await getTableView(character)).not.toHaveProperty('gmRolls')
    expect(await getCampaignStatus(character)).not.toHaveProperty('gmRollsKey')
  })
})

describe('db/table, moving items and coins, from module 0.31.0', () => {
  /** The Gamemaster at Thorin's sheet. */
  const gm = {
    ...character,
    role: 'gm' as const,
    userId: 'gm-1',
    characterId: null,
  }
  /**
   * The Company, which Thorin's player owns and Vex's observes; a second, which Vex's owns; and a
   * third, which Thorin's observes. The primary is listed last, so only the view puts it first.
   */
  const groups = [
    groupEntry({
      id: 'order',
      name: 'The Silent Order',
      img: null,
      primary: false,
      access: { 'actor-vex': 'owner' },
    }),
    groupEntry({
      id: 'watch',
      name: 'The Night Watch',
      img: null,
      primary: false,
      access: { 'actor-thorin': 'observer' },
    }),
    groupEntry({
      id: 'company',
      access: { 'actor-thorin': 'owner', 'actor-vex': 'observer' },
    }),
  ]
  /** The campaign, its game taking moves as given, and fetching them as lately as given. */
  const moving = (
    transfersEnabled = true,
    bridgePolledAt: Date | null = new Date(Date.now() - 5000),
  ) =>
    givenCampaign({
      ...campaign,
      characters: [
        { id: 'actor-thorin', name: 'Thorin', img: 'thorin.webp' },
        { id: 'actor-vex', name: 'Vex', img: null },
        { id: 'actor-balin', name: 'Balin', img: 'https://cdn.example/b.png' },
      ],
      groups,
      rollsEnabled: false,
      rollKinds: [],
      rollFeatures: [],
      transfersEnabled,
      bridgePolledAt,
    })

  it("lists where a player may give: the parties they own, and the campaign's other characters, naming no one's access", async () => {
    moving()
    const view = await getTableView(character)

    expect(view.moves).toEqual({
      parties: [
        {
          id: 'company',
          name: 'The Company',
          primary: true,
          portrait: expect.any(String),
        },
      ],
      characters: [
        { id: 'actor-vex', name: 'Vex' },
        {
          id: 'actor-balin',
          name: 'Balin',
          portrait: 'https://cdn.example/b.png',
        },
      ],
    })
    expect(JSON.stringify(view.moves)).not.toContain('owner')
    expect(JSON.stringify(view.moves)).not.toContain('access')
    await expect(getCampaignStatus(character)).resolves.toMatchObject({
      moves: true,
    })
  })

  it('lists every listed party for the Gamemaster, the primary first', async () => {
    moving()
    const view = await getTableView(gm)

    expect(view.moves?.parties.map(({ id }) => id)).toEqual([
      'company',
      'order',
      'watch',
    ])
    expect(view.moves?.characters.map(({ id }) => id)).toEqual([
      'actor-vex',
      'actor-balin',
    ])
    await expect(getCampaignStatus(gm)).resolves.toMatchObject({
      moves: true,
    })
  })

  it.each([
    ['the campaign lets none be moved', () => moving(false)],
    [
      'its module has fetched none lately',
      () => moving(true, new Date(Date.now() - 46_000)),
    ],
    ['its module never fetched', () => moving(true, null)],
  ])('lists nowhere to move to while %s', async (_name, arrange) => {
    arrange()

    expect(await getTableView(character)).not.toHaveProperty('moves')
    await expect(getCampaignStatus(character)).resolves.toMatchObject({
      moves: false,
    })
  })

  it('lists nowhere for a character no longer in the roster, nor a seat without one', async () => {
    moving()

    const removed = await getTableView({ ...character, actorId: 'actor-gone' })
    expect(removed).not.toHaveProperty('moves')
    const none = await getTableView({ ...character, actorId: null })
    expect(none).not.toHaveProperty('moves')
    await expect(
      getCampaignStatus({ ...character, actorId: null }),
    ).resolves.toMatchObject({ moves: false })
  })
})

describe('db/table, typing in their own dice, from module 0.32.0', () => {
  /** Thorin, as the game said last of whether his player may type in his dice. */
  const listed = (manualDice?: boolean) => [
    { ...roster[0], ...(manualDice !== undefined && { manualDice }) },
    roster[1],
  ]
  /** A game that let players type in theirs, as stored, though its module last polled long ago. */
  const stored = (features: string[], manualDice?: boolean) => ({
    ...taking(features),
    characters: listed(manualDice),
    bridgePolledAt: new Date(Date.now() - 3_600_000),
  })
  const thorin = { ...character, actorId: roster[0].id }

  it('offers it to the player where the game lets players and says theirs may, as it said last, however long ago it polled', async () => {
    givenCampaign(stored(['manualDice'], true))
    const view = await getTableView(thorin)
    expect(view.manualDice).toEqual({ offered: true, on: false })
    // Its rolls, though, wait for its module.
    expect(view.rollFeatures).toEqual([])
  })

  it.each([
    ["the game doesn't let players", stored([], true)],
    ['the game says this player may not', stored(['manualDice'], false)],
    ['the game says nothing of this player', stored(['manualDice'])],
  ])('offers it nowhere where %s', async (_name, found) => {
    givenCampaign(found)
    await expect(getTableView(thorin)).resolves.toMatchObject({
      manualDice: { offered: false, on: false },
    })
  })

  it("says whether the player chose to, from their character's row, offered or not", async () => {
    givenCampaign(stored([], true))
    await expect(
      getTableView({ ...thorin, manualDice: true }),
    ).resolves.toMatchObject({ manualDice: { offered: false, on: true } })
    givenCampaign(stored(['manualDice'], true))
    await expect(
      getTableView({ ...thorin, manualDice: true }),
    ).resolves.toMatchObject({ manualDice: { offered: true, on: true } })
  })

  it("never offers it at the Gamemaster's seat, which has nowhere to keep it", async () => {
    givenCampaign(stored(['manualDice', 'gmRolls'], true))
    const view = await getTableView({
      ...thorin,
      role: 'gm',
      userId: 'gm-1',
      characterId: null,
    })
    expect(view).not.toHaveProperty('manualDice')
  })

  it("tells, cheaply, whether the player's choice is on, for another of their devices to see it change", async () => {
    prismaMock.campaign.findUnique.mockResolvedValue({
      version: 7,
      lastSeenAt: recently(),
    } as any)
    await expect(getCampaignStatus(thorin)).resolves.toMatchObject({
      typed: false,
    })
    await expect(
      getCampaignStatus({ ...thorin, manualDice: true }),
    ).resolves.toMatchObject({ typed: true })
    await expect(
      getCampaignStatus({
        ...thorin,
        manualDice: true,
        role: 'gm',
        characterId: null,
      }),
    ).resolves.toMatchObject({ typed: false })
  })

  // A campaign removed leaves its characters, and their players' choices, stored. Each row as long
  // as the rest: jest takes a last parameter a row lacks for `done`.
  it.each<[string, { campaignId?: null }, object | null | undefined]>([
    [
      'in no campaign, as once its campaign is removed',
      { campaignId: null },
      undefined,
    ],
    ['whose campaign is gone', {}, null],
    ['in its campaign', {}, stored(['manualDice'], true)],
  ])(
    'tells the poll that nothing changed as the view it had says, for a character %s',
    async (_name, fields, found) => {
      givenCampaign(found as object)
      const seat = { ...thorin, manualDice: true, ...fields }
      const view = await getTableView(seat)

      // What the page sends back of the view it has, as `typed=1`.
      const seen = view.manualDice?.on === true
      await expect(getCampaignStatus(seat)).resolves.toMatchObject({
        typed: seen,
      })
    },
  )
})

/** Ice Knife's ask, open 40 s more. */
const openAsk = () => heldIceKnife({ expiresAt: new Date(Date.now() + 40_000) })

describe('db/table, the dice the game asks for, from module 0.44.0', () => {
  const thorin = { ...character, actorId: roster[0].id, manualDice: true }
  /** A game asking typing players for the dice it rolls later, as it takes their answers. */
  const asking = taking(['manualDice', 'diceAsks'], ['damage', 'dice'])

  it('lists those still open of a player typing in their dice, as their page reads them', async () => {
    givenCampaign(asking)
    const ask = openAsk()
    prismaMock.diceAsk.findMany.mockResolvedValue([ask] as any)

    const view = await getTableView(thorin)
    expect(view.diceAsks).toEqual([
      tableIceKnife({ expiresAt: ask.expiresAt.toISOString() }),
    ])
    expect(prismaMock.diceAsk.findMany).toHaveBeenCalledWith({
      where: {
        campaignId: 'c1',
        actorId: roster[0].id,
        // The character's own, never a companion's of its runs.
        ofActorId: null,
        closedAt: null,
        expiresAt: { gt: expect.any(Date) },
      },
      orderBy: { askedAt: 'asc' },
      select: {
        askId: true,
        commandId: true,
        data: true,
        expiresAt: true,
        closedAt: true,
      },
    })
  })

  it.each([
    [
      'a player not typing in their dice',
      { ...thorin, manualDice: false },
      asking,
    ],
    [
      "the Gamemaster's seat, whose rolls open no run",
      { ...thorin, role: 'gm' as const, userId: 'gm-1', characterId: null },
      taking(['manualDice', 'diceAsks', 'gmRolls'], ['damage', 'dice']),
    ],
    [
      'a game not taking the answer now',
      thorin,
      taking(['manualDice'], ['damage']),
    ],
  ])('lists none, and reads none, for %s', async (_, seat, found) => {
    givenCampaign(found)
    prismaMock.diceAsk.findMany.mockResolvedValue([openAsk()] as any)

    expect(await getTableView(seat)).not.toHaveProperty('diceAsks')
    expect(prismaMock.diceAsk.findMany).not.toHaveBeenCalled()
  })

  it.each([
    ['the player', thorin],
    [
      'the Gamemaster',
      { ...thorin, role: 'gm' as const, userId: 'gm-1', characterId: null },
    ],
  ])(
    'tells %s, for Help, whether its module is one that asks for them, by its version as it said last, whatever its switches and however long ago it polled',
    async (_, seat) => {
      // Module 0.44.0 under dnd5e 5, its players not let to type in their dice, polled an hour ago.
      givenCampaign({
        ...taking([], ['damage']),
        laterDice: true,
        bridgePolledAt: new Date(Date.now() - 3_600_000),
      })
      prismaMock.diceAsk.findMany.mockResolvedValue([])
      const view = await getTableView(seat)
      expect(view.laterDice).toBe(true)
      expect(view.rollsToTable).toEqual([])

      // Not one that does, whatever its flags say.
      givenCampaign({ ...asking, laterDice: false })
      expect(await getTableView(seat)).not.toHaveProperty('laterDice')
    },
  )
})

describe('db/table, companions on every scene, from module 0.51.0', () => {
  const thorin = { ...character, actorId: roster[0].id }
  const asking = taking(['manualDice', 'diceAsks'], ['damage', 'dice'])

  // Item 18: for Help's "Companions elsewhere.", at either seat, as its hello said last.
  it.each([
    ['the player', thorin],
    [
      'the Gamemaster',
      { ...thorin, role: 'gm' as const, userId: 'gm-1', characterId: null },
    ],
  ])(
    'tells %s, for Help, whether its module lists companions on every scene, as it said last',
    async (_, seat) => {
      givenCampaign({ ...asking, companionsAway: true })
      prismaMock.diceAsk.findMany.mockResolvedValue([])
      const view = await getTableView(seat)
      expect(view.companionsAway).toBe(true)
      givenCampaign({ ...asking, companionsAway: false })
      expect(await getTableView(seat)).not.toHaveProperty('companionsAway')
    },
  )

  // Item 98: for Help's "Constant companions.", at either seat, as its hello said last.
  it.each([
    ['the player', thorin],
    [
      'the Gamemaster',
      { ...thorin, role: 'gm' as const, userId: 'gm-1', characterId: null },
    ],
  ])(
    'tells %s, for Help, whether its module lists constant companions, as it said last',
    async (_, seat) => {
      givenCampaign({ ...asking, companionsConstant: true })
      prismaMock.diceAsk.findMany.mockResolvedValue([])
      const view = await getTableView(seat)
      expect(view.companionsConstant).toBe(true)
      givenCampaign({ ...asking, companionsConstant: false })
      expect(await getTableView(seat)).not.toHaveProperty('companionsConstant')
    },
  )
})

describe('db/table, Help’s areas, from module 0.61.0', () => {
  const thorin = { ...character, actorId: roster[0].id }

  // Item 175: for Help's "Areas.", at either seat, from the hello it stored, whatever its switches.
  it.each([
    ['the player', thorin],
    [
      'the Gamemaster',
      { ...thorin, role: 'gm' as const, userId: 'gm-1', characterId: null },
    ],
  ])(
    'tells %s, for Help, whether its module checks an area, from its stored roll features, whatever its switches',
    async (_, seat) => {
      // Its rolls off and polled an hour ago, so that none of its features is offered now.
      givenCampaign({
        ...taking(['prompts', 'areaCheck']),
        rollsEnabled: false,
        bridgePolledAt: new Date(Date.now() - 3_600_000),
      })
      const view = await getTableView(seat)
      expect(view.areaCheck).toBe(true)
      expect(view.rollFeatures).toEqual([])

      // A module that doesn't, its rolls on.
      givenCampaign(taking(['prompts']))
      expect(await getTableView(seat)).not.toHaveProperty('areaCheck')
    },
  )
})

/** The campaign, its game removing items as given, and fetching as lately as given. */
const removing = (
  removalsEnabled = true,
  bridgePolledAt: Date | null = new Date(Date.now() - 5000),
) =>
  givenCampaign({
    ...campaign,
    groups: [],
    rollsEnabled: false,
    rollKinds: [],
    rollFeatures: [],
    transfersEnabled: false,
    removalsEnabled,
    bridgePolledAt,
  })

describe('db/table, removing items, from module 0.33.0', () => {
  /** The Gamemaster at Thorin's sheet. */
  const gm = {
    ...character,
    role: 'gm' as const,
    userId: 'gm-1',
    characterId: null,
  }
  it('lets the seat remove the character’s items while its game removes them, rolls and moves off, the Gamemaster’s seat too', async () => {
    removing()

    const view = await getTableView(character)
    expect(view.removes).toBe(true)
    expect(view).not.toHaveProperty('moves')
    await expect(getCampaignStatus(character)).resolves.toMatchObject({
      moves: false,
      removes: true,
    })
    await expect(getTableView(gm)).resolves.toMatchObject({ removes: true })
    await expect(getCampaignStatus(gm)).resolves.toMatchObject({
      removes: true,
    })
  })

  it.each([
    ['its game removes none, as before module 0.33.0', () => removing(false)],
    [
      'its module stopped fetching',
      () => removing(true, new Date(Date.now() - 46_000)),
    ],
    ['its module never fetched', () => removing(true, null)],
  ])('lets no one remove while %s', async (_name, arrange) => {
    arrange()

    expect(await getTableView(character)).not.toHaveProperty('removes')
    await expect(getCampaignStatus(character)).resolves.toMatchObject({
      removes: false,
    })
  })

  it('lets no one remove from a character no longer in the roster, nor from a seat without one', async () => {
    removing()

    const gone = await getTableView({ ...character, actorId: 'actor-gone' })
    expect(gone).not.toHaveProperty('removes')
    const none = await getTableView({ ...character, actorId: null })
    expect(none).not.toHaveProperty('removes')
    await expect(
      getCampaignStatus({ ...character, actorId: null }),
    ).resolves.toMatchObject({ removes: false })
    await expect(
      getCampaignStatus({ ...character, campaignId: null }),
    ).resolves.toMatchObject({ removes: false })
  })
})

/** The campaign, its game taking favorites as given, and fetching as lately as given. */
const favoriting = (
  favoritesEnabled = true,
  bridgePolledAt: Date | null = new Date(Date.now() - 5000),
) =>
  givenCampaign({
    ...campaign,
    groups: [],
    rollsEnabled: false,
    rollKinds: [],
    rollFeatures: [],
    transfersEnabled: false,
    removalsEnabled: false,
    favoritesEnabled,
    favoriteFeatures: [],
    bridgePolledAt,
  })

describe('db/table, favorites, from module 0.37.0', () => {
  /** The Gamemaster at Thorin's sheet. */
  const gm = {
    ...character,
    role: 'gm' as const,
    userId: 'gm-1',
    characterId: null,
  }

  it('lets the player change the character’s favorites while its game takes them, everything else off', async () => {
    favoriting()

    const view = await getTableView(character)
    expect(view.favorites).toBe(true)
    expect(view).not.toHaveProperty('removes')
    expect(view).not.toHaveProperty('moves')
    await expect(getCampaignStatus(character)).resolves.toMatchObject({
      removes: false,
      favorites: true,
    })
  })

  it('never lets the Gamemaster’s seat, which would leave no mark of theirs', async () => {
    favoriting()

    expect(await getTableView(gm)).not.toHaveProperty('favorites')
    await expect(getCampaignStatus(gm)).resolves.toMatchObject({
      favorites: false,
    })
  })

  it.each([
    ['its game takes none, as before module 0.37.0', () => favoriting(false)],
    [
      'its module stopped fetching',
      () => favoriting(true, new Date(Date.now() - 46_000)),
    ],
    ['its module never fetched', () => favoriting(true, null)],
  ])('lets no one change them while %s', async (_name, arrange) => {
    arrange()

    expect(await getTableView(character)).not.toHaveProperty('favorites')
    await expect(getCampaignStatus(character)).resolves.toMatchObject({
      favorites: false,
    })
  })

  it('lets no one change those of a character no longer in the roster, nor at a seat without one', async () => {
    favoriting()

    const gone = await getTableView({ ...character, actorId: 'actor-gone' })
    expect(gone).not.toHaveProperty('favorites')
    const none = await getTableView({ ...character, actorId: null })
    expect(none).not.toHaveProperty('favorites')
    await expect(
      getCampaignStatus({ ...character, actorId: null }),
    ).resolves.toMatchObject({ favorites: false })
    await expect(
      getCampaignStatus({ ...character, campaignId: null }),
    ).resolves.toMatchObject({ favorites: false })
  })
})

/** The campaign, letting its players change their effects as given, and fetching as lately. */
const changingEffects = (
  effectsEnabled = true,
  bridgePolledAt: Date | null = new Date(Date.now() - 5000),
) =>
  givenCampaign({
    ...campaign,
    groups: [],
    rollsEnabled: false,
    rollKinds: [],
    rollFeatures: [],
    transfersEnabled: false,
    removalsEnabled: false,
    favoritesEnabled: false,
    effectsEnabled,
    bridgePolledAt,
  })

describe("db/table, a player's own effects, from module 0.39.0", () => {
  /** The Gamemaster at Thorin's sheet. */
  const gm = {
    ...character,
    role: 'gm' as const,
    userId: 'gm-1',
    characterId: null,
  }

  it('lets the player change the character’s own effects while the campaign lets them, everything else off', async () => {
    changingEffects()

    const view = await getTableView(character)
    expect(view.effects).toBe(true)
    expect(view).not.toHaveProperty('favorites')
    expect(view).not.toHaveProperty('removes')
    await expect(getCampaignStatus(character)).resolves.toMatchObject({
      favorites: false,
      effects: true,
    })
  })

  it('never lets the Gamemaster’s seat, which would leave no mark of theirs', async () => {
    changingEffects()

    expect(await getTableView(gm)).not.toHaveProperty('effects')
    await expect(getCampaignStatus(gm)).resolves.toMatchObject({
      effects: false,
    })
  })

  it.each([
    [
      'the campaign lets none, as before module 0.39.0',
      () => changingEffects(false),
    ],
    [
      'its module stopped fetching',
      () => changingEffects(true, new Date(Date.now() - 46_000)),
    ],
    ['its module never fetched', () => changingEffects(true, null)],
  ])('lets no one change them while %s', async (_name, arrange) => {
    arrange()

    expect(await getTableView(character)).not.toHaveProperty('effects')
    await expect(getCampaignStatus(character)).resolves.toMatchObject({
      effects: false,
    })
  })

  it('lets no one change those of a character no longer in the roster, nor at a seat without one', async () => {
    changingEffects()

    const gone = await getTableView({ ...character, actorId: 'actor-gone' })
    expect(gone).not.toHaveProperty('effects')
    const none = await getTableView({ ...character, actorId: null })
    expect(none).not.toHaveProperty('effects')
    await expect(
      getCampaignStatus({ ...character, actorId: null }),
    ).resolves.toMatchObject({ effects: false })
    await expect(
      getCampaignStatus({ ...character, campaignId: null }),
    ).resolves.toMatchObject({ effects: false })
  })
})

/** The campaign, letting its players use Wild Shape as given, and fetching as lately. */
const shapingWild = (
  wildShapeEnabled = true,
  bridgePolledAt: Date | null = new Date(Date.now() - 5000),
) =>
  givenCampaign({
    ...campaign,
    groups: [],
    rollsEnabled: false,
    rollKinds: [],
    rollFeatures: [],
    transfersEnabled: false,
    removalsEnabled: false,
    favoritesEnabled: false,
    effectsEnabled: false,
    wildShapeEnabled,
    bridgePolledAt,
  })

describe('db/table, Wild Shape, from module 0.40.0', () => {
  /** The Gamemaster at Thorin's sheet. */
  const gm = {
    ...character,
    role: 'gm' as const,
    userId: 'gm-1',
    characterId: null,
  }

  it('lets the player use Wild Shape while the campaign lets them, everything else off', async () => {
    shapingWild()

    const view = await getTableView(character)
    expect(view.wildShape).toBe(true)
    expect(view).not.toHaveProperty('effects')
    expect(view).not.toHaveProperty('favorites')
    await expect(getCampaignStatus(character)).resolves.toMatchObject({
      effects: false,
      wildShape: true,
    })
  })

  it('never lets the Gamemaster’s seat, whose change would be the player’s in the game', async () => {
    shapingWild()

    expect(await getTableView(gm)).not.toHaveProperty('wildShape')
    await expect(getCampaignStatus(gm)).resolves.toMatchObject({
      wildShape: false,
      hitPoints: false,
    })
  })

  it.each([
    [
      'the campaign lets none, as before module 0.40.0',
      () => shapingWild(false),
    ],
    [
      'its module stopped fetching',
      () => shapingWild(true, new Date(Date.now() - 46_000)),
    ],
    ['its module never fetched', () => shapingWild(true, null)],
  ])('lets no one use it while %s', async (_name, arrange) => {
    arrange()

    expect(await getTableView(character)).not.toHaveProperty('wildShape')
    await expect(getCampaignStatus(character)).resolves.toMatchObject({
      wildShape: false,
      hitPoints: false,
    })
  })

  it('lets no one use it for a character no longer in the roster, nor at a seat without one', async () => {
    shapingWild()

    const gone = await getTableView({ ...character, actorId: 'actor-gone' })
    expect(gone).not.toHaveProperty('wildShape')
    const none = await getTableView({ ...character, actorId: null })
    expect(none).not.toHaveProperty('wildShape')
    await expect(
      getCampaignStatus({ ...character, actorId: null }),
    ).resolves.toMatchObject({ wildShape: false })
    await expect(
      getCampaignStatus({ ...character, campaignId: null }),
    ).resolves.toMatchObject({ wildShape: false })
  })

  it('serves a shaped sheet’s form and Wild Shape as the module sent them, under the character’s id', async () => {
    shapingWild()
    prismaMock.actorSheet.findUnique.mockResolvedValue({
      data: shapedSheet(),
      updatedAt: new Date('2026-10-29T12:00:00Z'),
    } as any)

    const view = await getTableView(character)
    expect(view.sheet?.form).toEqual(wolfForm())
    expect(view.sheet?.wildShape).toEqual(
      wildShapeBlock({ uses: { value: 1, max: 2 } }),
    )
    expect(prismaMock.actorSheet.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          campaignActor: { campaignId: 'c1', actorId: 'actor-thorin' },
        },
      }),
    )
  })
})

/** The campaign, letting its players set hit points as given, and fetching as lately. */
const settingHitPoints = (
  hitPointsEnabled = true,
  bridgePolledAt: Date | null = new Date(Date.now() - 5000),
) =>
  givenCampaign({
    ...campaign,
    groups: [],
    rollsEnabled: false,
    rollKinds: [],
    rollFeatures: [],
    transfersEnabled: false,
    removalsEnabled: false,
    favoritesEnabled: false,
    effectsEnabled: false,
    wildShapeEnabled: false,
    hitPointsEnabled,
    bridgePolledAt,
  })

describe('db/table, hit points, from module 0.44.0', () => {
  it('lets the player set them while the campaign lets them, the rolls and everything else off', async () => {
    settingHitPoints()

    const view = await getTableView(character)
    expect(view.hitPoints).toBe(true)
    expect(view.rollsToTable).toEqual([])
    expect(view).not.toHaveProperty('wildShape')
    await expect(getCampaignStatus(character)).resolves.toMatchObject({
      wildShape: false,
      hitPoints: true,
    })
  })

  it.each([
    [
      'at the Gamemaster’s seat, which would leave no mark of theirs',
      () => settingHitPoints(),
      { ...character, role: 'gm' as const, userId: 'gm-1', characterId: null },
    ],
    [
      'while the campaign lets none, as before module 0.44.0',
      () => settingHitPoints(false),
      character,
    ],
    [
      'while its module isn’t fetching',
      () => settingHitPoints(true, new Date(Date.now() - 46_000)),
      character,
    ],
  ])('lets no one set them %s', async (_name, arrange, seat) => {
    arrange()

    expect(await getTableView(seat)).not.toHaveProperty('hitPoints')
    await expect(getCampaignStatus(seat)).resolves.toMatchObject({
      hitPoints: false,
    })
  })

  // The status reads the switch alone, as for Wild Shape: a character gone from the roster moves
  // the version.
  it('lets no one set those of a character no longer in the roster', async () => {
    settingHitPoints()

    const gone = await getTableView({ ...character, actorId: 'actor-gone' })
    expect(gone).not.toHaveProperty('hitPoints')
  })
})

/** The campaign, letting coins be added and taken away as given, and fetching as lately. */
const changingCoins = (
  coinsEnabled = true,
  coinFeatures: string[] = ['change'],
  bridgePolledAt: Date | null = new Date(Date.now() - 5000),
) =>
  givenCampaign({
    ...campaign,
    groups: [],
    rollsEnabled: false,
    rollKinds: [],
    rollFeatures: [],
    transfersEnabled: false,
    removalsEnabled: false,
    favoritesEnabled: false,
    effectsEnabled: false,
    wildShapeEnabled: false,
    hitPointsEnabled: false,
    coinsEnabled,
    coinFeatures,
    bridgePolledAt,
  })

describe('db/table, coins added and taken away, from module 0.49.0', () => {
  /** The campaign's Gamemaster at the character's page. */
  const gm = {
    ...character,
    role: 'gm' as const,
    userId: 'gm-1',
    characterId: null,
  }

  it('lets either seat change them while the campaign lets them, the rolls, moves and everything else off', async () => {
    changingCoins()

    for (const seat of [character, gm]) {
      const view = await getTableView(seat)
      expect(view.coins).toEqual({ change: true })
      expect(view).not.toHaveProperty('moves')
      await expect(getCampaignStatus(seat)).resolves.toMatchObject({
        moves: false,
        coins: true,
      })
    }
  })

  it('says whether another coin pays as the module said last', async () => {
    changingCoins(true, [])

    const view = await getTableView(character)
    expect(view.coins).toEqual({ change: false })
  })

  it.each([
    [
      'the campaign lets none, as before module 0.49.0',
      () => changingCoins(false),
    ],
    [
      'its module isn’t fetching',
      () => changingCoins(true, ['change'], new Date(Date.now() - 46_000)),
    ],
  ])('lets no one change them while %s', async (_name, arrange) => {
    arrange()

    expect(await getTableView(character)).not.toHaveProperty('coins')
    await expect(getCampaignStatus(character)).resolves.toMatchObject({
      coins: false,
    })
  })

  it('lets no one change those of a character no longer in the roster, nor at a seat with no character', async () => {
    changingCoins()

    const gone = await getTableView({ ...character, actorId: 'actor-gone' })
    expect(gone).not.toHaveProperty('coins')
    // The poll's key too, which the page reads as its view: there are no coins to change.
    await expect(
      getCampaignStatus({ ...character, actorId: null }),
    ).resolves.toMatchObject({ coins: false })
  })
})

describe('db/table, companions, from module 0.36.0', () => {
  const ORIGIN = 'https://my-game.forge-vtt.com'
  /** Thorin's player at his sheet, by his Foundry id, as a companion's characters name him. */
  const thorin = playerSeat(
    {
      id: 'char-1',
      name: 'Thorin',
      gameUrl: ORIGIN,
      campaignTitle: 'The Frost Road',
      campaignId: 'c1',
      actorId: PARTY.thorin,
    },
    'user-1',
  )
  const vex = { ...thorin, actorId: PARTY.vex, characterId: 'char-2' }
  const wolf = mockCompanionEntry()
  const imp = mockSummonedEntry()
  /** Vex's own hound. */
  const hound = mockCompanionEntry({
    key: 'houndVex',
    actorId: 'houndVex',
    name: 'Hound',
    img: null,
    of: [PARTY.vex],
  })

  const held = (fields: object = {}) =>
    prismaMock.campaign.findUnique.mockResolvedValue({
      ...campaign,
      origin: ORIGIN,
      characters: [
        { id: PARTY.thorin, name: 'Thorin' },
        { id: PARTY.vex, name: 'Vex' },
      ],
      companions: [wolf, imp, hound],
      ...fields,
    } as any)

  beforeEach(() => {
    prismaMock.chatMessage.findMany.mockResolvedValue([])
    prismaMock.combat.findMany.mockResolvedValue([])
    prismaMock.actorSheet.findUnique.mockResolvedValue(null)
  })

  it("lists the character's own companions, in the module's order, for their tabs, with or without a sheet", async () => {
    held()

    const view = await getTableView(thorin)
    expect(view.companions).toEqual([
      {
        key: 'wolfBrakka',
        name: 'Wolf',
        portrait: `${ORIGIN}/worlds/frost-road/wolf.webp`,
        kind: 'owned',
      },
      {
        key: 'sceneFrost-tokenImp',
        name: 'Imp',
        portrait: `${ORIGIN}/worlds/frost-road/imp.webp`,
        kind: 'summoned',
        from: 'Find Familiar',
      },
    ])
    expect(view.sheet).toBeUndefined()

    held()
    await expect(getTableView(vex)).resolves.toMatchObject({
      companions: [{ key: 'houndVex', name: 'Hound', kind: 'owned' }],
    })
  })

  it('lists none for a character with none, and none from a module before 0.36.0', async () => {
    held({ companions: [wolf, imp] })
    expect(await getTableView(vex)).not.toHaveProperty('companions')

    held({ companions: [] })
    expect(await getTableView(thorin)).not.toHaveProperty('companions')
  })

  it("never lists companions at a companion's own seat", async () => {
    held()
    const atWolf = {
      ...thorin,
      actorId: 'wolfBrakka',
      companion: { of: PARTY.thorin, entry: wolf },
    }

    expect(await getTableView(atWolf)).not.toHaveProperty('companions')
  })

  it("marks the character's companions in the fight as the player's, with their hit points; another's as the party's", async () => {
    held()
    prismaMock.combat.findMany.mockResolvedValue([
      {
        data: combat({
          combatants: [
            combatant({ id: 'c-thorin', character: PARTY.thorin }),
            combatant({
              id: 'c-wolf',
              companion: 'wolfBrakka',
              hp: { value: 11, max: 11, temp: 0 },
            }),
            combatant({
              id: 'c-hound',
              companion: 'houndVex',
              hp: { value: 9, max: 9, temp: 0 },
            }),
            combatant({
              id: 'c-stray',
              companion: 'strayGone',
              hp: { value: 4, max: 4, temp: 0 },
            }),
          ],
        }),
      },
    ] as any)

    const { combat: shown } = await getTableView(thorin)
    const [me, wolfRow, houndRow, stray] = shown!.combatants
    expect(me).toMatchObject({ side: 'me' })
    expect(me).not.toHaveProperty('yours')
    expect(wolfRow).toMatchObject({
      side: 'party',
      yours: true,
      companion: 'wolfBrakka',
      hp: { value: 11, max: 11, temp: 0 },
    })
    expect(houndRow).toMatchObject({
      side: 'party',
      hp: { value: 9, max: 9, temp: 0 },
    })
    expect(houndRow).not.toHaveProperty('yours')
    expect(houndRow).not.toHaveProperty('companion')
    // One no longer listed is no one's.
    expect(stray).toMatchObject({ side: 'other' })
    expect(stray.hp).toBeUndefined()
  })

  it("shows the character's companion's messages as the player's own, with its portrait; another's as the party's", async () => {
    held()
    prismaMock.chatMessage.findMany.mockResolvedValue([
      {
        data: chatMessage({
          id: 'm2',
          companion: 'houndVex',
          speaker: { alias: 'Hound', actorId: 'houndVex' },
        }),
      },
      {
        data: chatMessage({
          id: 'm1',
          companion: 'sceneFrost-tokenImp',
          speaker: { alias: 'Imp', actorId: 'impTemplate' },
        }),
      },
    ] as any)

    const { messages } = await getTableView(thorin)
    expect(messages[0]).toMatchObject({
      id: 'm1',
      side: 'me',
      speaker: 'Imp',
      avatar: `${ORIGIN}/worlds/frost-road/imp.webp`,
    })
    expect(messages[1]).toMatchObject({ id: 'm2', side: 'party' })
    expect(messages[1].avatar).toBeUndefined()
  })
})

/** The companions' prompts held, oldest first; the character's own, none. */
/** A dice ask of one of Thorin's companions, in his own run (module 0.44.0). */
const diceAsked = (actorId: string, label: string, expiresAt: Date) =>
  heldIceKnife({
    actorId,
    ofActorId: PARTY.thorin,
    expiresAt,
    data: { label },
  })

const askingCompanions = (companions: object[]) =>
  prismaMock.rollPrompt.findMany.mockImplementation(((query: any) =>
    Promise.resolve(
      typeof query.where.actorId === 'object' ? companions : [],
    )) as any)

describe("db/table, the saves the game asks of the character's companions, from module 0.41.0", () => {
  const ORIGIN = 'https://my-game.forge-vtt.com'
  const thorin = playerSeat(
    {
      id: 'char-1',
      name: 'Thorin',
      gameUrl: ORIGIN,
      campaignTitle: 'The Frost Road',
      campaignId: 'c1',
      actorId: PARTY.thorin,
    },
    'user-1',
  )
  const wolf = mockCompanionEntry()
  const imp = mockSummonedEntry()
  /** Vex's own hound, never Thorin's to be marked. */
  const hound = mockCompanionEntry({
    key: 'houndVex',
    actorId: 'houndVex',
    name: 'Hound',
    of: [PARTY.vex],
  })
  const NOW = Date.parse('2026-10-08T12:05:00Z')
  const at = (time: string) => new Date(`2026-10-08T${time}Z`)
  /** A save, check or concentration check held as asked of a companion, as open. */
  const asked = (actorId: string, data: object, expiresAt: Date) => ({
    actorId,
    data: { dc: 13, label: 'Burning Hands', messageId: 'msg1', ...data },
    expiresAt,
  })
  const held = (features = ['prompts', 'companionPrompts'], kinds = ['save']) =>
    prismaMock.campaign.findUnique.mockResolvedValue({
      ...campaign,
      origin: ORIGIN,
      characters: [
        { id: PARTY.thorin, name: 'Thorin' },
        { id: PARTY.vex, name: 'Vex' },
      ],
      companions: [wolf, imp, hound],
      rollsEnabled: true,
      rollKinds: kinds,
      rollFeatures: features,
      bridgePolledAt: new Date(NOW - 5000),
    } as any)

  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
    prismaMock.chatMessage.findMany.mockResolvedValue([])
    prismaMock.combat.findMany.mockResolvedValue([])
    prismaMock.actorSheet.findUnique.mockResolvedValue(null)
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('marks each companion asked now, once, in the order first asked: what its first prompt still waiting asks for, and the soonest time one stops', async () => {
    held()
    askingCompanions([
      // Midi-QOL's, its time run out a moment ago: it waits no more.
      asked(
        'sceneFrost-tokenImp',
        { type: 'save', abilities: ['dex'], source: 'midi' },
        at('12:04:55'),
      ),
      asked(
        'wolfBrakka',
        { type: 'save', abilities: ['dex', 'str'] },
        at('12:10:00'),
      ),
      asked(
        'sceneFrost-tokenImp',
        {
          type: 'skill',
          abilities: [],
          skills: ['ath', 'acr'],
          source: 'overtime',
        },
        at('12:05:30'),
      ),
      asked(
        'wolfBrakka',
        { type: 'concentration', abilities: ['wis'] },
        at('12:08:00'),
      ),
    ])

    const view = await getTableView(thorin)
    expect(view.companionPrompts).toEqual([
      {
        key: 'wolfBrakka',
        label: 'Dexterity or Strength saving throw',
        expiresAt: '2026-10-08T12:08:00.000Z',
      },
      {
        key: 'sceneFrost-tokenImp',
        label: 'Athletics or Acrobatics check',
        expiresAt: '2026-10-08T12:05:30.000Z',
      },
    ])
    // Only the character's own companions', still open, with Midi-QOL's a while after their time.
    expect(prismaMock.rollPrompt.findMany).toHaveBeenCalledWith({
      where: {
        campaignId: 'c1',
        actorId: { in: ['wolfBrakka', 'sceneFrost-tokenImp'] },
        closedAt: null,
        expiresAt: { gt: new Date(NOW - 15_000) },
      },
      orderBy: { openedAt: 'asc' },
      select: { actorId: true, data: true, expiresAt: true },
    })
    // The character's own still read by its own actor, as ever.
    expect(prismaMock.rollPrompt.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ actorId: PARTY.thorin }),
      }),
    )
  })

  it("words the chat's cards and its companions' prompts as the character's sheet names them, Honor and Sanity too (item 64)", async () => {
    held()
    const sheet = characterSheet()
    const wisdom = sheet.abilities.find(({ id }) => id === 'wis')!
    sheet.abilities = [
      ...sheet.abilities,
      { ...wisdom, id: 'hon', label: 'Honor', abbreviation: 'hon' },
      { ...wisdom, id: 'san', label: 'Sanity', abbreviation: 'san' },
    ]
    sheet.skills = [
      ...sheet.skills,
      {
        id: 'eti',
        label: 'Etiquette',
        ability: 'hon',
        total: 5,
        passive: 15,
        proficiency: 1,
        mode: 0,
      },
    ]
    prismaMock.actorSheet.findUnique.mockResolvedValue({
      data: sheet,
      updatedAt: new Date(NOW),
    } as any)
    prismaMock.chatMessage.findMany.mockResolvedValue([
      {
        messageId: 'm1',
        byGm: false,
        data: chatMessage({
          text: 'DC 12 Honor (Etiquette) check',
          ask: {
            type: 'check',
            checks: [{ type: 'skill', ability: 'hon', skill: 'eti' }],
            dc: 12,
          },
        }),
      },
    ] as any)
    askingCompanions([
      asked('wolfBrakka', { type: 'save', abilities: ['san'] }, at('12:10:00')),
    ])

    const view = await getTableView(thorin)
    expect(view.messages[0].ask?.title).toBe('DC 12 Honor (Etiquette) check')
    expect(view.messages[0].text).toBe('Honor (Etiquette) check')
    expect(view.companionPrompts?.[0].label).toBe('Sanity saving throw')
  })

  it('marks none where none of its companions is asked, or every prompt of theirs has run out', async () => {
    held()
    askingCompanions([])
    expect(await getTableView(thorin)).not.toHaveProperty('companionPrompts')

    held()
    askingCompanions([
      asked('wolfBrakka', { type: 'save', abilities: ['dex'] }, at('12:04:59')),
    ])
    expect(await getTableView(thorin)).not.toHaveProperty('companionPrompts')
  })

  it("asks after none where the game asks companions nothing, or players nothing, nor at a companion's seat", async () => {
    for (const features of [['prompts'], ['companionPrompts']]) {
      prismaMock.rollPrompt.findMany.mockReset()
      held(features)
      askingCompanions([
        asked(
          'wolfBrakka',
          { type: 'save', abilities: ['dex'] },
          at('12:10:00'),
        ),
      ])
      expect(await getTableView(thorin)).not.toHaveProperty('companionPrompts')
      const queries = prismaMock.rollPrompt.findMany.mock.calls as any[]
      expect(
        queries.some(([query]) => typeof query.where.actorId === 'object'),
      ).toBe(false)
    }

    prismaMock.rollPrompt.findMany.mockReset()
    held()
    askingCompanions([
      asked('wolfBrakka', { type: 'save', abilities: ['dex'] }, at('12:10:00')),
    ])
    const atWolf = {
      ...thorin,
      actorId: 'wolfBrakka',
      companion: { of: PARTY.thorin, entry: wolf },
    }
    expect(await getTableView(atWolf)).not.toHaveProperty('companionPrompts')
    const queries = prismaMock.rollPrompt.findMany.mock.calls as any[]
    expect(
      queries.some(([query]) => typeof query.where.actorId === 'object'),
    ).toBe(false)
  })

  describe('and from module 0.44.0, the dice the game asks of its player in their runs', () => {
    /** Thorin's player, typing in their dice. */
    const typing = { ...thorin, manualDice: true }
    beforeEach(() => {
      held(
        ['prompts', 'companionPrompts', 'manualDice', 'diceAsks'],
        ['save', 'dice'],
      )
    })

    it('marks each companion its dice are asked of after those asked a save, its first ask named, the soonest time one stops', async () => {
      askingCompanions([
        asked(
          'wolfBrakka',
          { type: 'save', abilities: ['dex'] },
          at('12:10:00'),
        ),
      ])
      prismaMock.diceAsk.findMany.mockImplementation(((query: any) =>
        Promise.resolve(
          typeof query.where.actorId === 'object'
            ? [
                diceAsked('sceneFrost-tokenImp', 'Bite', at('12:06:00')),
                diceAsked('wolfBrakka', 'Bite: Rend', at('12:05:30')),
              ]
            : [],
        )) as any)

      const view = await getTableView(typing)
      expect(view.companionPrompts).toEqual([
        {
          key: 'wolfBrakka',
          label: 'Dexterity saving throw',
          expiresAt: '2026-10-08T12:05:30.000Z',
        },
        {
          key: 'sceneFrost-tokenImp',
          label: 'Bite',
          expiresAt: '2026-10-08T12:06:00.000Z',
          dice: true,
        },
      ])
      // Only the character's own companions', in its own runs, still open.
      expect(prismaMock.diceAsk.findMany).toHaveBeenCalledWith({
        where: {
          campaignId: 'c1',
          actorId: { in: ['wolfBrakka', 'sceneFrost-tokenImp'] },
          ofActorId: PARTY.thorin,
          closedAt: null,
          expiresAt: { gt: new Date(NOW) },
        },
        orderBy: { askedAt: 'asc' },
        select: { actorId: true, data: true, expiresAt: true },
      })
    })

    it('reads none for a player not typing in their dice', async () => {
      askingCompanions([])
      prismaMock.diceAsk.findMany.mockResolvedValue([
        diceAsked('wolfBrakka', 'Bite: Rend', at('12:05:30')),
      ] as any)

      expect(await getTableView(thorin)).not.toHaveProperty('companionPrompts')
      expect(prismaMock.diceAsk.findMany).not.toHaveBeenCalled()
    })
  })
})

/** A loan as `seatLoans` reads it (item 107). */
const seatLoan = (
  id: string,
  [characterId, name, actorId]: [string, string, string],
  [guestCharacterId, guest]: [string, string],
  manualDice = false,
) => ({
  id,
  characterId,
  guestCharacterId,
  actorId,
  manualDice,
  character: { name },
  guestCharacter: { name: guest },
})

/** What the game asks a seat's links' characters, as asked of them all at once (item 107). */
const askingLinks = (prompts: object[], diceAsks: object[]) => {
  prismaMock.rollPrompt.findMany.mockImplementation(((query: any) =>
    Promise.resolve(
      typeof query.where.actorId === 'object' ? prompts : [],
    )) as any)
  prismaMock.diceAsk.findMany.mockImplementation(((query: any) =>
    Promise.resolve(
      typeof query.where.actorId === 'object' ? diceAsks : [],
    )) as any)
}

describe('db/table, the characters a seat also plays, from item 107', () => {
  const ORIGIN = 'https://my-game.forge-vtt.com'
  const NOW = Date.parse('2026-12-11T20:00:00Z')
  const at = (time: string) => new Date(`2026-12-11T${time}Z`)
  /** Bilbo's player at Bilbo's own page, typing nothing in there. */
  const bilbo = playerSeat(
    {
      id: 'char-bilbo',
      name: 'Bilbo',
      gameUrl: ORIGIN,
      campaignTitle: 'The Lonely Mountain',
      campaignId: 'c1',
      actorId: 'actor-bilbo',
    },
    'user-bilbo',
  )
  // Thorin, whose switch types his dice in, and Vex lent to Bilbo's player; Bilbo lent to Dori's.
  const thorinLent = seatLoan(
    'loan-thorin',
    ['char-thorin', 'Thorin', PARTY.thorin],
    ['char-bilbo', 'Bilbo'],
    true,
  )
  const vexLent = seatLoan(
    'loan-vex',
    ['char-vex', 'Vex', PARTY.vex],
    ['char-bilbo', 'Bilbo'],
  )
  const bilboLent = seatLoan(
    'loan-bilbo',
    ['char-bilbo', 'Bilbo', 'actor-bilbo'],
    ['char-dori', 'Dori'],
  )
  const held = (
    features: string[] = ['prompts', 'manualDice', 'diceAsks'],
    rollKinds = ['save', 'dice'],
    counts: object = {},
  ) =>
    prismaMock.campaign.findUnique.mockResolvedValue({
      ...campaign,
      _count: { ...campaign._count, ...counts },
      origin: ORIGIN,
      characters: [
        { id: PARTY.thorin, name: 'Thorin' },
        { id: PARTY.vex, name: 'Vex' },
        { id: 'actor-bilbo', name: 'Bilbo' },
      ],
      rollsEnabled: true,
      rollKinds,
      rollFeatures: features,
      bridgePolledAt: new Date(NOW - 5000),
    } as any)

  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
    prismaMock.chatMessage.findMany.mockResolvedValue([])
    prismaMock.actorSheet.findUnique.mockResolvedValue(null)
    // Vex's turn, in the encounter under way.
    prismaMock.combat.findMany.mockResolvedValue([
      {
        data: combat({
          combatantId: 'c-vex',
          combatants: [
            combatant({ id: 'c-thorin', character: PARTY.thorin }),
            combatant({ id: 'c-vex', character: PARTY.vex }),
          ],
        }),
      },
    ] as any)
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  // The strip's order and which loans are links are `seatLoans`' and `orderedLinks`' (their own
  // cases): here the loans are read in the strip's order, and the view gives what it answers.
  it("gives, at a player's seat, the links and the loan seatLoans reads, each link with its news: the saves of every link read at once, the dice of those whose switch types them", async () => {
    held()
    prismaMock.characterLoan.findMany.mockResolvedValue([
      thorinLent,
      vexLent,
      bilboLent,
    ] as any)
    askingLinks(
      [
        {
          actorId: PARTY.vex,
          data: { type: 'save', abilities: ['dex'], dc: 13, label: 'Fireball' },
          expiresAt: at('20:01:00'),
        },
      ],
      [diceAsked(PARTY.thorin, 'Ice Knife', at('20:02:00'))],
    )

    const view = await getTableView(bilbo)

    expect(view.alsoPlaying).toEqual([
      {
        characterId: 'char-thorin',
        name: 'Thorin',
        status: 'lent',
        news: [{ kind: 'ask', label: 'Ice Knife', dice: true }],
      },
      {
        characterId: 'char-vex',
        name: 'Vex',
        status: 'lent',
        news: [
          { kind: 'ask', label: 'Dexterity saving throw' },
          { kind: 'turn' },
        ],
      },
    ])
    expect(view.lentTo).toEqual({ loanId: 'loan-bilbo', name: 'Dori' })
    // The saves of every link at once; the dice of only those whose switch types them.
    expect(prismaMock.rollPrompt.findMany).toHaveBeenCalledWith({
      where: {
        campaignId: 'c1',
        actorId: { in: [PARTY.thorin, PARTY.vex] },
        closedAt: null,
        expiresAt: { gt: new Date(NOW - MIDI_PROMPT_GRACE) },
      },
      orderBy: { openedAt: 'asc' },
      select: { actorId: true, data: true, expiresAt: true },
    })
    expect(prismaMock.diceAsk.findMany).toHaveBeenCalledWith({
      where: {
        campaignId: 'c1',
        actorId: { in: [PARTY.thorin] },
        ofActorId: null,
        closedAt: null,
        expiresAt: { gt: new Date(NOW) },
      },
      orderBy: { askedAt: 'asc' },
      select: { actorId: true, data: true, expiresAt: true },
    })
  })

  it.each([
    [
      'takes neither the saves the game asks nor typed dice',
      () => held([], ['save']),
    ],
    [
      'has neither, as its own read counts them',
      () => held(undefined, undefined, { rollPrompts: 0, diceAsks: 0 }),
    ],
  ])(
    "reads no link's saves or dice where the campaign %s, though a link's switch types them: their turns alone",
    async (_, hold) => {
      hold()
      prismaMock.characterLoan.findMany.mockResolvedValue([
        thorinLent,
        vexLent,
      ] as any)

      const view = await getTableView(bilbo)

      expect(view.alsoPlaying).toEqual([
        {
          characterId: 'char-thorin',
          name: 'Thorin',
          status: 'lent',
          news: [],
        },
        {
          characterId: 'char-vex',
          name: 'Vex',
          status: 'lent',
          news: [{ kind: 'turn' }],
        },
      ])
      expect(prismaMock.rollPrompt.findMany).not.toHaveBeenCalled()
      expect(prismaMock.diceAsk.findMany).not.toHaveBeenCalled()
    },
  )

  it('reads no news where the seat has no loans either way', async () => {
    held()
    askingLinks([], [])

    const view = await getTableView(bilbo)

    expect(view).not.toHaveProperty('alsoPlaying')
    expect(view).not.toHaveProperty('lentTo')
    // The seat's own saves alone, by its actor.
    expect(prismaMock.rollPrompt.findMany).toHaveBeenCalledTimes(1)
    expect(prismaMock.rollPrompt.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ actorId: 'actor-bilbo' }),
      }),
    )
    expect(prismaMock.diceAsk.findMany).not.toHaveBeenCalled()
  })

  it.each<[string, SheetSeat]>([
    [
      "the Gamemaster's seat",
      { ...bilbo, role: 'gm', userId: 'gm-1', characterId: null },
    ],
    [
      "a companion's seat",
      {
        ...bilbo,
        actorId: 'wolfBrakka',
        companion: { of: 'actor-bilbo', entry: mockCompanionEntry() },
      },
    ],
  ])('says nothing of loans at %s', async (_, seat) => {
    held()
    prismaMock.characterLoan.findMany.mockResolvedValue([thorinLent] as any)

    const view = await getTableView(seat)

    expect(view).not.toHaveProperty('alsoPlaying')
    expect(view).not.toHaveProperty('lentTo')
  })
})
