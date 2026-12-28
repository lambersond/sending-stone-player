import { applyCampaignEvent } from './campaign-events'
import { recordCommandResult } from './roll-requests'
import { noteHtml } from '@/lib/note-html'
import {
  characterSheet,
  chatMessage,
  combat,
  combatant,
  DISHES_OTHER_SYSTEM,
  DISHES_SWITCHED_OFF,
  EFFECTS_OTHER_SYSTEM,
  EFFECTS_SWITCHED_OFF,
  FAVORITING,
  fullerSheet,
  mockJournalTidy,
  mockJournalUpdated,
  NOT_FAVORITING,
  TAKING_DISHES,
  TAKING_EFFECTS,
  TAKING_WILD_SHAPE,
  WILD_SHAPE_OTHER_SYSTEM,
  WILD_SHAPE_SWITCHED_OFF,
  shapedSheet,
  wildShapeBlock,
  wolfForm,
  NOT_REMOVING,
  REMOVING,
  biteAction,
  blessedSheet,
  EFFECT_DICE_FEATURES,
  PARTY,
  mockCompanionEntry,
  mockCompanionSheet,
  mockSummonedEntry,
  roster,
  TEXTS,
} from '@/mocks/sending-stone'
import { parseGameEvent } from '@/schemas/sending-stone'
import { sheetTextRefs } from '@/utils/sheet-texts'
import { prismaMock } from '@/utils/test-utils-node'
import type { CommandResult, GameEvent } from '@/types/sending-stone'

// Drawn as ever, and watched for when: a journal's notes are drawn before its transaction.
jest.mock('@/lib/note-html', () => {
  const actual = jest.requireActual('@/lib/note-html')
  return { ...actual, noteHtml: jest.fn(actual.noteHtml) }
})

const world = { id: 'erebor', title: 'Return to Erebor' }
const campaign = { id: 'camp-a', title: 'The Lonely Mountain' }

/** The combat as last saved. */
const saved = () => prismaMock.combat.upsert.mock.calls[0][0].update.data as any

/** When the module sent an event, by the game's clock: as each prompt here opened, unless said. */
const SENT = '2026-10-08T12:00:00.000Z'

const apply = (event: GameEvent, sentAt = SENT) =>
  applyCampaignEvent('c1', world, campaign, event, 'session-1', sentAt)

/** A hello from module 0.22.0: the roster and state, each sheet to follow in a post of its own. */
const apartHello = (characters = roster) =>
  apply(
    parseGameEvent('bridge.hello', {
      sheetsApart: true,
      characters,
      combats: [combat()],
    }) as GameEvent,
  )

/** What a public message to the party is stored as. */
const chatFields = (message: ReturnType<typeof chatMessage>) => ({
  sentAt: new Date(message.timestamp),
  public: true,
  readers: ['actor-thorin', 'actor-vex'],
  data: message,
})

/** A message naming one of the Gamemaster's rolls (#156), as the character that speaks it. */
const said = (gmRoll: string, actorId: string | null = 'actor-balin') =>
  chatMessage({ gmRoll, speaker: { alias: 'Balin', actorId } })

/** What a message is stored as, from a created or updated event. */
const saving = async (
  type: 'chat.message.created' | 'chat.message.updated',
  message: ReturnType<typeof chatMessage>,
) => {
  prismaMock.chatMessage.upsert.mockClear()
  await apply({ type, data: { message } })
  return prismaMock.chatMessage.upsert.mock.calls.at(-1)?.[0]
}

/**
 * A message naming the Gamemaster's roll `req-gm` (#156), spoken by Balin: its own, or one a player
 * forged.
 */
const post = (id: string, session = 'session-1') =>
  applyCampaignEvent(
    'c1',
    world,
    campaign,
    {
      type: 'chat.message.created',
      data: {
        message: chatMessage({
          id,
          gmRoll: 'req-gm',
          speaker: { alias: 'Balin', actorId: 'actor-balin' },
        }),
      },
    },
    session,
    SENT,
  )

/** What a hello, read as the listener reads it, stores of the campaign. */
const stored = async (features: unknown) => {
  prismaMock.campaign.update.mockClear()
  await apply(
    parseGameEvent('bridge.hello', {
      characters: roster,
      combats: [],
      features,
    }) as GameEvent,
  )
  return prismaMock.campaign.update.mock.calls[0][0].data as any
}

// What the campaign held before an event is each test's own: a hello reads what the module did with
// notes before it, so one test's campaign never leaks into the next.
beforeEach(() => {
  prismaMock.campaign.findUnique.mockReset()
  // Changed on purpose (round 0.36.0 §7.12): a hello counts the descriptions of the companions'
  // sheets it keeps, of which there are none unless a test says.
  prismaMock.companionSheet.findMany.mockResolvedValue([])
  // Changed on purpose (item 206): and reads the names its players' characters have here, none.
  prismaMock.character.findMany.mockResolvedValue([])
})

describe('db/campaign-events', () => {
  beforeEach(() => {
    prismaMock.$transaction.mockImplementation((run: any) => run(prismaMock))
  })

  it('applies the event to its campaign, keeping its title current, and bumps its version', async () => {
    await apply({ type: 'chat.cleared', data: {} })

    expect(prismaMock.campaign.update).toHaveBeenLastCalledWith({
      where: { id: 'c1' },
      data: {
        title: 'The Lonely Mountain',
        worldId: 'erebor',
        worldTitle: 'Return to Erebor',
        version: { increment: 1 },
        lastEventAt: expect.any(Date),
        lastSeenAt: expect.any(Date),
      },
    })
  })

  it('bridge.hello replaces the roster and combats but keeps the chat', async () => {
    const snapshot = combat()
    await apply({
      type: 'bridge.hello',
      data: { characters: roster, combats: [snapshot] },
    })

    expect(prismaMock.campaign.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: {
        characters: roster,
        groups: [],
        rollsEnabled: false,
        rollKinds: [],
        rollFeatures: [],
        transfersEnabled: false,
        transferFeatures: [],
        removalsEnabled: false,
        // Changed on purpose (round 0.37.0 §7.15): favorites, from module 0.37.0.
        favoritesEnabled: false,
        favoriteFeatures: [],
        // Changed on purpose (round 0.38.0 §D9): dishes, from module 0.38.0.
        dishesEnabled: false,
        dishVersions: [],
        // Changed on purpose (round 0.39.0 §1.10): a player's own effects, from module 0.39.0.
        effectsEnabled: false,
        // Changed on purpose (round 0.40.0 §10.3): Wild Shape, from module 0.40.0.
        wildShapeEnabled: false,
        // Changed on purpose (v0.44): hit points set, from module 0.44.0.
        hitPointsEnabled: false,
        // Changed on purpose (item 67): coins added and taken away, from module 0.49.0.
        coinsEnabled: false,
        coinFeatures: [],
        // Changed on purpose (item 58): other creatures' health, from module 0.50.0.
        healthEnabled: false,
        healthFeatures: [],
        notesEnabled: false,
        noteFeatures: [],
        tidyActive: null,
        tidyVersion: null,
        // Changed on purpose (round 0.36.0 §7.12): none from a module before it.
        companions: [],
        companionKinds: [],
        companionInitiative: 'own',
        // Changed on purpose (item 18): whether companions are listed on every scene, from
        // module 0.51.0; none from a hello that says nothing of it.
        companionsAway: false,
        // Changed on purpose (item 98): whether its module lists the Gamemaster's constant
        // companions, from module 0.54.0.
        companionsConstant: false,
        // Changed on purpose (round 3, decision 3): whether its module asks for the dice an item
        // rolls later, by its versions; none from a hello that gives none.
        laterDice: false,
        // Changed on purpose (item 36): whether its module takes initiative into any begun
        // encounter, by its version; none from a hello that gives none.
        initiativeAnywhere: false,
        // Changed on purpose (item 128): whether its module restores a counter's uses spent
        // from here, by its version; none from a hello that gives none.
        restoresUses: false,
        foundry: { receivedAt: SENT },
      },
    })
    expect(prismaMock.combat.deleteMany).toHaveBeenCalledWith({
      where: { campaignId: 'c1' },
    })
    expect(prismaMock.combat.createMany).toHaveBeenCalledWith({
      data: [{ campaignId: 'c1', combatId: 'cmbt1', data: snapshot }],
    })
    expect(prismaMock.chatMessage.deleteMany).not.toHaveBeenCalled()
    expect(prismaMock.campaign.update).toHaveBeenLastCalledWith({
      where: { id: 'c1' },
      data: expect.objectContaining({ helloSession: 'session-1' }),
    })
  })

  it("bridge.hello keeps each character's sheet apart from the roster", async () => {
    const sheet = characterSheet()
    await apply({
      type: 'bridge.hello',
      data: {
        characters: [
          { ...roster[0], sheet },
          { ...roster[1], sheet: null },
        ],
        combats: [],
      },
    })

    expect(prismaMock.campaign.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: {
        characters: roster,
        groups: [],
        rollsEnabled: false,
        rollKinds: [],
        rollFeatures: [],
        transfersEnabled: false,
        transferFeatures: [],
        removalsEnabled: false,
        // Changed on purpose (round 0.37.0 §7.15): favorites, from module 0.37.0.
        favoritesEnabled: false,
        favoriteFeatures: [],
        // Changed on purpose (round 0.38.0 §D9): dishes, from module 0.38.0.
        dishesEnabled: false,
        dishVersions: [],
        // Changed on purpose (round 0.39.0 §1.10): a player's own effects, from module 0.39.0.
        effectsEnabled: false,
        // Changed on purpose (round 0.40.0 §10.3): Wild Shape, from module 0.40.0.
        wildShapeEnabled: false,
        // Changed on purpose (v0.44): hit points set, from module 0.44.0.
        hitPointsEnabled: false,
        // Changed on purpose (item 67): coins added and taken away, from module 0.49.0.
        coinsEnabled: false,
        coinFeatures: [],
        // Changed on purpose (item 58): other creatures' health, from module 0.50.0.
        healthEnabled: false,
        healthFeatures: [],
        notesEnabled: false,
        noteFeatures: [],
        tidyActive: null,
        tidyVersion: null,
        // Changed on purpose (round 0.36.0 §7.12): none from a module before it.
        companions: [],
        companionKinds: [],
        companionInitiative: 'own',
        // Changed on purpose (item 18): whether companions are listed on every scene, from
        // module 0.51.0; none from a hello that says nothing of it.
        companionsAway: false,
        // Changed on purpose (item 98): whether its module lists the Gamemaster's constant
        // companions, from module 0.54.0.
        companionsConstant: false,
        laterDice: false,
        initiativeAnywhere: false,
        // Changed on purpose (item 128): whether its module restores a counter's uses spent
        // from here, by its version; none from a hello that gives none.
        restoresUses: false,
        foundry: { receivedAt: SENT },
      },
    })
    expect(prismaMock.actorSheet.deleteMany).toHaveBeenCalledWith({
      where: { campaignId: 'c1' },
    })
    expect(prismaMock.actorSheet.createMany).toHaveBeenCalledWith({
      data: [{ campaignId: 'c1', actorId: 'actor-thorin', data: sheet }],
    })
  })

  it("bridge.hello keeps whether the game takes players' rolls, and which it knows", async () => {
    await apply({
      type: 'bridge.hello',
      data: {
        characters: roster,
        combats: [],
        features: {
          rolls: {
            enabled: true,
            kinds: ['skill', 'save', 'attack', 'heal', 'initiative'],
            reason: null,
            modifiers: true,
            prompts: true,
          },
        },
      },
    })
    expect(prismaMock.campaign.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: {
        characters: roster,
        groups: [],
        rollsEnabled: true,
        rollKinds: ['skill', 'save', 'attack', 'initiative'],
        // From module 0.13.0: it takes damage the player changed, and asks players for the saves
        // their game asks of them.
        rollFeatures: ['modifiers', 'prompts'],
        transfersEnabled: false,
        transferFeatures: [],
        removalsEnabled: false,
        // Changed on purpose (round 0.37.0 §7.15): favorites, from module 0.37.0.
        favoritesEnabled: false,
        favoriteFeatures: [],
        // Changed on purpose (round 0.38.0 §D9): dishes, from module 0.38.0.
        dishesEnabled: false,
        dishVersions: [],
        // Changed on purpose (round 0.39.0 §1.10): a player's own effects, from module 0.39.0.
        effectsEnabled: false,
        // Changed on purpose (round 0.40.0 §10.3): Wild Shape, from module 0.40.0.
        wildShapeEnabled: false,
        // Changed on purpose (v0.44): hit points set, from module 0.44.0.
        hitPointsEnabled: false,
        // Changed on purpose (item 67): coins added and taken away, from module 0.49.0.
        coinsEnabled: false,
        coinFeatures: [],
        // Changed on purpose (item 58): other creatures' health, from module 0.50.0.
        healthEnabled: false,
        healthFeatures: [],
        notesEnabled: false,
        noteFeatures: [],
        tidyActive: null,
        tidyVersion: null,
        // Changed on purpose (round 0.36.0 §7.12): none from a module before it.
        companions: [],
        companionKinds: [],
        companionInitiative: 'own',
        // Changed on purpose (item 18): whether companions are listed on every scene, from
        // module 0.51.0; none from a hello that says nothing of it.
        companionsAway: false,
        // Changed on purpose (item 98): whether its module lists the Gamemaster's constant
        // companions, from module 0.54.0.
        companionsConstant: false,
        laterDice: false,
        initiativeAnywhere: false,
        // Changed on purpose (item 128): whether its module restores a counter's uses spent
        // from here, by its version; none from a hello that gives none.
        restoresUses: false,
        foundry: { receivedAt: SENT },
      },
    })

    await apply({
      type: 'bridge.hello',
      data: {
        characters: roster,
        combats: [],
        features: {
          rolls: { enabled: false, kinds: [], reason: 'self-test' },
        },
      },
    })
    expect(prismaMock.campaign.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: {
        characters: roster,
        groups: [],
        rollsEnabled: false,
        rollKinds: [],
        rollFeatures: [],
        transfersEnabled: false,
        transferFeatures: [],
        removalsEnabled: false,
        // Changed on purpose (round 0.37.0 §7.15): favorites, from module 0.37.0.
        favoritesEnabled: false,
        favoriteFeatures: [],
        // Changed on purpose (round 0.38.0 §D9): dishes, from module 0.38.0.
        dishesEnabled: false,
        dishVersions: [],
        // Changed on purpose (round 0.39.0 §1.10): a player's own effects, from module 0.39.0.
        effectsEnabled: false,
        // Changed on purpose (round 0.40.0 §10.3): Wild Shape, from module 0.40.0.
        wildShapeEnabled: false,
        // Changed on purpose (v0.44): hit points set, from module 0.44.0.
        hitPointsEnabled: false,
        // Changed on purpose (item 67): coins added and taken away, from module 0.49.0.
        coinsEnabled: false,
        coinFeatures: [],
        // Changed on purpose (item 58): other creatures' health, from module 0.50.0.
        healthEnabled: false,
        healthFeatures: [],
        notesEnabled: false,
        noteFeatures: [],
        tidyActive: null,
        tidyVersion: null,
        // Changed on purpose (round 0.36.0 §7.12): none from a module before it.
        companions: [],
        companionKinds: [],
        companionInitiative: 'own',
        // Changed on purpose (item 18): whether companions are listed on every scene, from
        // module 0.51.0; none from a hello that says nothing of it.
        companionsAway: false,
        // Changed on purpose (item 98): whether its module lists the Gamemaster's constant
        // companions, from module 0.54.0.
        companionsConstant: false,
        laterDice: false,
        initiativeAnywhere: false,
        // Changed on purpose (item 128): whether its module restores a counter's uses spent
        // from here, by its version; none from a hello that gives none.
        restoresUses: false,
        foundry: { receivedAt: SENT },
      },
    })
  })

  describe('moves of items and coins, from module 0.31.0', () => {
    const rolls = { enabled: true, kinds: ['skill'], reason: null }
    const on = { enabled: true, kinds: ['transfer'], reason: null }

    it('keeps the switch from features.transfers, apart from the rolls', async () => {
      await expect(stored({ rolls, transfers: on })).resolves.toMatchObject({
        rollsEnabled: true,
        rollKinds: ['skill'],
        transfersEnabled: true,
      })
      // With rolls off, as the module sends them while the campaign's rolls are.
      await expect(
        stored({
          rolls: { enabled: false, kinds: [], reason: 'off' },
          transfers: on,
        }),
      ).resolves.toMatchObject({
        rollsEnabled: false,
        rollFeatures: [],
        transfersEnabled: true,
      })
    })

    it('is off when the module says so, or names no transfer among its kinds', async () => {
      await expect(
        stored({
          rolls,
          transfers: { enabled: false, kinds: [], reason: 'off' },
        }),
      ).resolves.toMatchObject({ transfersEnabled: false })
      await expect(
        stored({
          rolls,
          transfers: { enabled: false, kinds: [], reason: 'system' },
        }),
      ).resolves.toMatchObject({ transfersEnabled: false })
      await expect(
        stored({
          rolls,
          transfers: { enabled: true, kinds: [], reason: null },
        }),
      ).resolves.toMatchObject({ transfersEnabled: false })
      await expect(
        stored({ rolls, transfers: { ...on, enabled: 'yes' } }),
      ).resolves.toMatchObject({ transfersEnabled: false })
    })

    it('is cleared by a hello from a module before 0.31.0, which says nothing of them', async () => {
      await stored({ rolls, transfers: on })
      await expect(stored({ rolls })).resolves.toMatchObject({
        transfersEnabled: false,
      })
      await expect(stored(null)).resolves.toMatchObject({
        transfersEnabled: false,
      })
    })

    it("never takes a transfer as one of the rolls, even where the module's rolls name it", async () => {
      await expect(
        stored({
          rolls: { ...rolls, kinds: ['skill', 'transfer', 'spend'] },
          transfers: on,
        }),
      ).resolves.toMatchObject({
        rollKinds: ['skill', 'spend'],
        transfersEnabled: true,
      })
    })
  })

  it('bridge.hello keeps whether the game makes area attacks at the combatants players pick, and takes their hit dice and formulas, from module 0.16.0', async () => {
    const rolls = {
      enabled: true,
      kinds: ['attack', 'hitDie', 'formula', 'rest'],
      reason: null,
    }
    await apply({
      type: 'bridge.hello',
      data: {
        characters: roster,
        combats: [],
        features: { rolls: { ...rolls, prompts: true, areaAttacks: true } },
      },
    })
    expect(prismaMock.campaign.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: {
        characters: roster,
        groups: [],
        rollsEnabled: true,
        rollKinds: ['attack', 'hitDie', 'formula'],
        rollFeatures: ['prompts', 'areaAttacks'],
        transfersEnabled: false,
        transferFeatures: [],
        removalsEnabled: false,
        // Changed on purpose (round 0.37.0 §7.15): favorites, from module 0.37.0.
        favoritesEnabled: false,
        favoriteFeatures: [],
        // Changed on purpose (round 0.38.0 §D9): dishes, from module 0.38.0.
        dishesEnabled: false,
        dishVersions: [],
        // Changed on purpose (round 0.39.0 §1.10): a player's own effects, from module 0.39.0.
        effectsEnabled: false,
        // Changed on purpose (round 0.40.0 §10.3): Wild Shape, from module 0.40.0.
        wildShapeEnabled: false,
        // Changed on purpose (v0.44): hit points set, from module 0.44.0.
        hitPointsEnabled: false,
        // Changed on purpose (item 67): coins added and taken away, from module 0.49.0.
        coinsEnabled: false,
        coinFeatures: [],
        // Changed on purpose (item 58): other creatures' health, from module 0.50.0.
        healthEnabled: false,
        healthFeatures: [],
        notesEnabled: false,
        noteFeatures: [],
        tidyActive: null,
        tidyVersion: null,
        // Changed on purpose (round 0.36.0 §7.12): none from a module before it.
        companions: [],
        companionKinds: [],
        companionInitiative: 'own',
        // Changed on purpose (item 18): whether companions are listed on every scene, from
        // module 0.51.0; none from a hello that says nothing of it.
        companionsAway: false,
        // Changed on purpose (item 98): whether its module lists the Gamemaster's constant
        // companions, from module 0.54.0.
        companionsConstant: false,
        laterDice: false,
        initiativeAnywhere: false,
        // Changed on purpose (item 128): whether its module restores a counter's uses spent
        // from here, by its version; none from a hello that gives none.
        restoresUses: false,
        foundry: { receivedAt: SENT },
      },
    })

    prismaMock.campaign.update.mockClear()
    await apply({
      type: 'bridge.hello',
      data: {
        characters: roster,
        combats: [],
        features: { rolls: { ...rolls, modifiers: true, areaAttacks: false } },
      },
    })
    expect(prismaMock.campaign.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: {
        characters: roster,
        groups: [],
        rollsEnabled: true,
        rollKinds: ['attack', 'hitDie', 'formula'],
        rollFeatures: ['modifiers'],
        transfersEnabled: false,
        transferFeatures: [],
        removalsEnabled: false,
        // Changed on purpose (round 0.37.0 §7.15): favorites, from module 0.37.0.
        favoritesEnabled: false,
        favoriteFeatures: [],
        // Changed on purpose (round 0.38.0 §D9): dishes, from module 0.38.0.
        dishesEnabled: false,
        dishVersions: [],
        // Changed on purpose (round 0.39.0 §1.10): a player's own effects, from module 0.39.0.
        effectsEnabled: false,
        // Changed on purpose (round 0.40.0 §10.3): Wild Shape, from module 0.40.0.
        wildShapeEnabled: false,
        // Changed on purpose (v0.44): hit points set, from module 0.44.0.
        hitPointsEnabled: false,
        // Changed on purpose (item 67): coins added and taken away, from module 0.49.0.
        coinsEnabled: false,
        coinFeatures: [],
        // Changed on purpose (item 58): other creatures' health, from module 0.50.0.
        healthEnabled: false,
        healthFeatures: [],
        notesEnabled: false,
        noteFeatures: [],
        tidyActive: null,
        tidyVersion: null,
        // Changed on purpose (round 0.36.0 §7.12): none from a module before it.
        companions: [],
        companionKinds: [],
        companionInitiative: 'own',
        // Changed on purpose (item 18): whether companions are listed on every scene, from
        // module 0.51.0; none from a hello that says nothing of it.
        companionsAway: false,
        // Changed on purpose (item 98): whether its module lists the Gamemaster's constant
        // companions, from module 0.54.0.
        companionsConstant: false,
        laterDice: false,
        initiativeAnywhere: false,
        // Changed on purpose (item 128): whether its module restores a counter's uses spent
        // from here, by its version; none from a hello that gives none.
        restoresUses: false,
        foundry: { receivedAt: SENT },
      },
    })
  })

  it('bridge.hello keeps whether the game makes a check an activity asks for against it, from module 0.21.0', async () => {
    const rolls = {
      enabled: true,
      kinds: ['skill', 'tool', 'ability', 'use'],
      reason: null,
    }
    await apply({
      type: 'bridge.hello',
      data: {
        characters: roster,
        combats: [],
        features: {
          rolls: { ...rolls, modifiers: true, activityChecks: true },
        },
      },
    })
    expect(prismaMock.campaign.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: {
        characters: roster,
        groups: [],
        rollsEnabled: true,
        rollKinds: ['skill', 'tool', 'ability', 'use'],
        rollFeatures: ['modifiers', 'activityChecks'],
        transfersEnabled: false,
        transferFeatures: [],
        removalsEnabled: false,
        // Changed on purpose (round 0.37.0 §7.15): favorites, from module 0.37.0.
        favoritesEnabled: false,
        favoriteFeatures: [],
        // Changed on purpose (round 0.38.0 §D9): dishes, from module 0.38.0.
        dishesEnabled: false,
        dishVersions: [],
        // Changed on purpose (round 0.39.0 §1.10): a player's own effects, from module 0.39.0.
        effectsEnabled: false,
        // Changed on purpose (round 0.40.0 §10.3): Wild Shape, from module 0.40.0.
        wildShapeEnabled: false,
        // Changed on purpose (v0.44): hit points set, from module 0.44.0.
        hitPointsEnabled: false,
        // Changed on purpose (item 67): coins added and taken away, from module 0.49.0.
        coinsEnabled: false,
        coinFeatures: [],
        // Changed on purpose (item 58): other creatures' health, from module 0.50.0.
        healthEnabled: false,
        healthFeatures: [],
        notesEnabled: false,
        noteFeatures: [],
        tidyActive: null,
        tidyVersion: null,
        // Changed on purpose (round 0.36.0 §7.12): none from a module before it.
        companions: [],
        companionKinds: [],
        companionInitiative: 'own',
        // Changed on purpose (item 18): whether companions are listed on every scene, from
        // module 0.51.0; none from a hello that says nothing of it.
        companionsAway: false,
        // Changed on purpose (item 98): whether its module lists the Gamemaster's constant
        // companions, from module 0.54.0.
        companionsConstant: false,
        laterDice: false,
        initiativeAnywhere: false,
        // Changed on purpose (item 128): whether its module restores a counter's uses spent
        // from here, by its version; none from a hello that gives none.
        restoresUses: false,
        foundry: { receivedAt: SENT },
      },
    })

    prismaMock.campaign.update.mockClear()
    await apply({
      type: 'bridge.hello',
      data: {
        characters: roster,
        combats: [],
        features: { rolls: { ...rolls, activityChecks: false } },
      },
    })
    expect(prismaMock.campaign.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: {
        characters: roster,
        groups: [],
        rollsEnabled: true,
        rollKinds: ['skill', 'tool', 'ability', 'use'],
        rollFeatures: [],
        transfersEnabled: false,
        transferFeatures: [],
        removalsEnabled: false,
        // Changed on purpose (round 0.37.0 §7.15): favorites, from module 0.37.0.
        favoritesEnabled: false,
        favoriteFeatures: [],
        // Changed on purpose (round 0.38.0 §D9): dishes, from module 0.38.0.
        dishesEnabled: false,
        dishVersions: [],
        // Changed on purpose (round 0.39.0 §1.10): a player's own effects, from module 0.39.0.
        effectsEnabled: false,
        // Changed on purpose (round 0.40.0 §10.3): Wild Shape, from module 0.40.0.
        wildShapeEnabled: false,
        // Changed on purpose (v0.44): hit points set, from module 0.44.0.
        hitPointsEnabled: false,
        // Changed on purpose (item 67): coins added and taken away, from module 0.49.0.
        coinsEnabled: false,
        coinFeatures: [],
        // Changed on purpose (item 58): other creatures' health, from module 0.50.0.
        healthEnabled: false,
        healthFeatures: [],
        notesEnabled: false,
        noteFeatures: [],
        tidyActive: null,
        tidyVersion: null,
        // Changed on purpose (round 0.36.0 §7.12): none from a module before it.
        companions: [],
        companionKinds: [],
        companionInitiative: 'own',
        // Changed on purpose (item 18): whether companions are listed on every scene, from
        // module 0.51.0; none from a hello that says nothing of it.
        companionsAway: false,
        // Changed on purpose (item 98): whether its module lists the Gamemaster's constant
        // companions, from module 0.54.0.
        companionsConstant: false,
        laterDice: false,
        initiativeAnywhere: false,
        // Changed on purpose (item 128): whether its module restores a counter's uses spent
        // from here, by its version; none from a hello that gives none.
        restoresUses: false,
        foundry: { receivedAt: SENT },
      },
    })
  })

  it('bridge.hello keeps whether the game changes only a die damage adds, from module 0.21.0, last', async () => {
    const rolls = {
      enabled: true,
      kinds: ['damage', 'textDamage'],
      reason: null,
    }
    await apply({
      type: 'bridge.hello',
      data: {
        characters: roster,
        combats: [],
        features: {
          rolls: {
            ...rolls,
            signedDice: true,
            modifiers: true,
            activityChecks: true,
          },
        },
      },
    })
    expect(prismaMock.campaign.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: {
        characters: roster,
        groups: [],
        rollsEnabled: true,
        rollKinds: ['damage', 'textDamage'],
        rollFeatures: ['modifiers', 'activityChecks', 'signedDice'],
        transfersEnabled: false,
        transferFeatures: [],
        removalsEnabled: false,
        // Changed on purpose (round 0.37.0 §7.15): favorites, from module 0.37.0.
        favoritesEnabled: false,
        favoriteFeatures: [],
        // Changed on purpose (round 0.38.0 §D9): dishes, from module 0.38.0.
        dishesEnabled: false,
        dishVersions: [],
        // Changed on purpose (round 0.39.0 §1.10): a player's own effects, from module 0.39.0.
        effectsEnabled: false,
        // Changed on purpose (round 0.40.0 §10.3): Wild Shape, from module 0.40.0.
        wildShapeEnabled: false,
        // Changed on purpose (v0.44): hit points set, from module 0.44.0.
        hitPointsEnabled: false,
        // Changed on purpose (item 67): coins added and taken away, from module 0.49.0.
        coinsEnabled: false,
        coinFeatures: [],
        // Changed on purpose (item 58): other creatures' health, from module 0.50.0.
        healthEnabled: false,
        healthFeatures: [],
        notesEnabled: false,
        noteFeatures: [],
        tidyActive: null,
        tidyVersion: null,
        // Changed on purpose (round 0.36.0 §7.12): none from a module before it.
        companions: [],
        companionKinds: [],
        companionInitiative: 'own',
        // Changed on purpose (item 18): whether companions are listed on every scene, from
        // module 0.51.0; none from a hello that says nothing of it.
        companionsAway: false,
        // Changed on purpose (item 98): whether its module lists the Gamemaster's constant
        // companions, from module 0.54.0.
        companionsConstant: false,
        laterDice: false,
        initiativeAnywhere: false,
        // Changed on purpose (item 128): whether its module restores a counter's uses spent
        // from here, by its version; none from a hello that gives none.
        restoresUses: false,
        foundry: { receivedAt: SENT },
      },
    })

    // Not from a module before, which says nothing of it, nor where it says what it can't, read
    // as the hello is read.
    for (const signedDice of [undefined, 'yes']) {
      prismaMock.campaign.update.mockClear()
      await apply(
        parseGameEvent('bridge.hello', {
          characters: roster,
          combats: [],
          features: { rolls: { ...rolls, modifiers: true, signedDice } },
        }) as GameEvent,
      )
      expect(prismaMock.campaign.update).toHaveBeenCalledWith({
        where: { id: 'c1' },
        data: {
          characters: roster,
          groups: [],
          rollsEnabled: true,
          rollKinds: ['damage', 'textDamage'],
          rollFeatures: ['modifiers'],
          transfersEnabled: false,
          transferFeatures: [],
          removalsEnabled: false,
          // Changed on purpose (round 0.37.0 §7.15): favorites, from module 0.37.0.
          favoritesEnabled: false,
          favoriteFeatures: [],
          // Changed on purpose (round 0.38.0 §D9): dishes, from module 0.38.0.
          dishesEnabled: false,
          dishVersions: [],
          // Changed on purpose (round 0.39.0 §1.10): a player's own effects, from module 0.39.0.
          effectsEnabled: false,
          // Changed on purpose (round 0.40.0 §10.3): Wild Shape, from module 0.40.0.
          wildShapeEnabled: false,
          // Changed on purpose (v0.44): hit points set, from module 0.44.0.
          hitPointsEnabled: false,
          // Changed on purpose (item 67): coins added and taken away, from module 0.49.0.
          coinsEnabled: false,
          coinFeatures: [],
          // Changed on purpose (item 58): other creatures' health, from module 0.50.0.
          healthEnabled: false,
          healthFeatures: [],
          notesEnabled: false,
          noteFeatures: [],
          tidyActive: null,
          tidyVersion: null,
          // Changed on purpose (round 0.36.0 §7.12): none from a module before it.
          companions: [],
          companionKinds: [],
          companionInitiative: 'own',
          // Changed on purpose (item 18): whether companions are listed on every scene, from
          // module 0.51.0; none from a hello that says nothing of it.
          companionsAway: false,
          // Changed on purpose (item 98): whether its module lists the Gamemaster's constant
          // companions, from module 0.54.0.
          companionsConstant: false,
          laterDice: false,
          initiativeAnywhere: false,
          // Changed on purpose (item 128): whether its module restores a counter's uses spent
          // from here, by its version; none from a hello that gives none.
          restoresUses: false,
          foundry: { receivedAt: SENT },
        },
      })
    }
  })

  it('bridge.hello keeps whether the game makes a use at its user, from module 0.22.0, last', async () => {
    const rolls = { enabled: true, kinds: ['use'], reason: null }
    await apply({
      type: 'bridge.hello',
      data: {
        characters: roster,
        combats: [],
        features: {
          rolls: { ...rolls, selfTargets: true, signedDice: true },
        },
      },
    })
    expect(prismaMock.campaign.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: {
        characters: roster,
        groups: [],
        rollsEnabled: true,
        rollKinds: ['use'],
        rollFeatures: ['signedDice', 'selfTargets'],
        transfersEnabled: false,
        transferFeatures: [],
        removalsEnabled: false,
        // Changed on purpose (round 0.37.0 §7.15): favorites, from module 0.37.0.
        favoritesEnabled: false,
        favoriteFeatures: [],
        // Changed on purpose (round 0.38.0 §D9): dishes, from module 0.38.0.
        dishesEnabled: false,
        dishVersions: [],
        // Changed on purpose (round 0.39.0 §1.10): a player's own effects, from module 0.39.0.
        effectsEnabled: false,
        // Changed on purpose (round 0.40.0 §10.3): Wild Shape, from module 0.40.0.
        wildShapeEnabled: false,
        // Changed on purpose (v0.44): hit points set, from module 0.44.0.
        hitPointsEnabled: false,
        // Changed on purpose (item 67): coins added and taken away, from module 0.49.0.
        coinsEnabled: false,
        coinFeatures: [],
        // Changed on purpose (item 58): other creatures' health, from module 0.50.0.
        healthEnabled: false,
        healthFeatures: [],
        notesEnabled: false,
        noteFeatures: [],
        tidyActive: null,
        tidyVersion: null,
        // Changed on purpose (round 0.36.0 §7.12): none from a module before it.
        companions: [],
        companionKinds: [],
        companionInitiative: 'own',
        // Changed on purpose (item 18): whether companions are listed on every scene, from
        // module 0.51.0; none from a hello that says nothing of it.
        companionsAway: false,
        // Changed on purpose (item 98): whether its module lists the Gamemaster's constant
        // companions, from module 0.54.0.
        companionsConstant: false,
        laterDice: false,
        initiativeAnywhere: false,
        // Changed on purpose (item 128): whether its module restores a counter's uses spent
        // from here, by its version; none from a hello that gives none.
        restoresUses: false,
        foundry: { receivedAt: SENT },
      },
    })

    prismaMock.campaign.update.mockClear()
    await apply({
      type: 'bridge.hello',
      data: { characters: roster, combats: [], features: { rolls } },
    })
    expect(prismaMock.campaign.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ rollFeatures: [] }),
      }),
    )
  })

  it("bridge.hello keeps whether the game makes the Gamemaster's rolls as a character, from module 0.23.0, last; none where it says nothing or what it can't (#156)", async () => {
    const rolls = { enabled: true, kinds: ['skill'], reason: null }
    for (const [gmRolls, rollFeatures] of [
      [true, ['selfTargets', 'gmRolls']],
      ['yes', ['selfTargets']],
      [undefined, ['selfTargets']],
    ] as const) {
      prismaMock.campaign.update.mockClear()
      await apply({
        type: 'bridge.hello',
        data: {
          characters: roster,
          combats: [],
          features: {
            rolls: { ...rolls, selfTargets: true, gmRolls: gmRolls as any },
          },
        },
      })
      expect(prismaMock.campaign.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ rollFeatures }),
        }),
      )
    }
  })

  it("bridge.hello keeps whether the game lists the messages each of the Gamemaster's rolls made, from module 0.25.0, last", async () => {
    const rolls = { enabled: true, kinds: ['skill'], reason: null }
    for (const [gmRollMessages, rollFeatures] of [
      [true, ['gmRolls', 'gmRollMessages']],
      ['yes', ['gmRolls']],
      [undefined, ['gmRolls']],
    ] as const) {
      prismaMock.campaign.update.mockClear()
      await apply(
        parseGameEvent('bridge.hello', {
          characters: roster,
          combats: [],
          features: { rolls: { ...rolls, gmRolls: true, gmRollMessages } },
        }) as GameEvent,
      )
      expect(prismaMock.campaign.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ rollFeatures }),
        }),
      )
    }
  })

  it('bridge.hello keeps whether the game asks here what Midi-QOL asks, from module 0.27.0', async () => {
    const rolls = { enabled: true, kinds: ['save'], reason: null }
    for (const [midiPrompts, rollFeatures] of [
      [true, ['prompts', 'midiPrompts']],
      [1, ['prompts']],
      [undefined, ['prompts']],
    ] as const) {
      prismaMock.campaign.update.mockClear()
      await apply(
        parseGameEvent('bridge.hello', {
          characters: roster,
          combats: [],
          features: { rolls: { ...rolls, prompts: true, midiPrompts } },
        }) as GameEvent,
      )
      expect(prismaMock.campaign.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ rollFeatures }),
        }),
      )
    }
  })

  it("bridge.hello keeps whether damage on its own takes its choices, and whether companions are asked their saves, after Midi-QOL's, from module 0.41.0", async () => {
    const rolls = { enabled: true, kinds: ['save', 'itemDamage'], reason: null }
    for (const [aloneChoices, companionPrompts, rollFeatures] of [
      [
        true,
        true,
        ['prompts', 'midiPrompts', 'aloneChoices', 'companionPrompts'],
      ],
      [true, undefined, ['prompts', 'midiPrompts', 'aloneChoices']],
      [undefined, true, ['prompts', 'midiPrompts', 'companionPrompts']],
      [1, 'yes', ['prompts', 'midiPrompts']],
    ] as const) {
      prismaMock.campaign.update.mockClear()
      await apply(
        parseGameEvent('bridge.hello', {
          characters: roster,
          combats: [],
          features: {
            rolls: {
              ...rolls,
              prompts: true,
              midiPrompts: true,
              aloneChoices,
              companionPrompts,
            },
          },
        }) as GameEvent,
      )
      expect(prismaMock.campaign.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ rollFeatures }),
        }),
      )
    }
  })

  it("bridge.hello keeps whether a typed roll's effects' dice are its player's, and its rerolls kept, last, from module 0.42.0", async () => {
    const rolls = { enabled: true, kinds: ['save', 'damage'], reason: null }
    for (const [effectDice, keptRerolls, rollFeatures] of [
      [true, true, ['manualDice', 'effectDice', 'keptRerolls']],
      [true, undefined, ['manualDice', 'effectDice']],
      [false, true, ['manualDice', 'keptRerolls']],
      ['yes', 1, ['manualDice']],
      [undefined, undefined, ['manualDice']],
    ] as const) {
      prismaMock.campaign.update.mockClear()
      await apply(
        parseGameEvent('bridge.hello', {
          characters: roster,
          combats: [],
          features: {
            rolls: { ...rolls, manualDice: true, effectDice, keptRerolls },
          },
        }) as GameEvent,
      )
      expect(prismaMock.campaign.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ rollFeatures }),
        }),
      )
    }
  })

  it('bridge.hello keeps whether a typing player is asked for the dice the game rolls later, last, from module 0.44.0', async () => {
    const rolls = { enabled: true, kinds: ['damage', 'dice'], reason: null }
    for (const [diceAsks, rollFeatures] of [
      [true, ['manualDice', 'keptRerolls', 'diceAsks']],
      ['yes', ['manualDice', 'keptRerolls']],
    ] as const) {
      prismaMock.campaign.update.mockClear()
      await apply(
        parseGameEvent('bridge.hello', {
          characters: roster,
          combats: [],
          features: {
            rolls: { ...rolls, manualDice: true, keptRerolls: true, diceAsks },
          },
        }) as GameEvent,
      )
      expect(prismaMock.campaign.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ rollFeatures }),
        }),
      )
    }
  })

  it.each([
    ['0.51.0', true],
    ['0.50.0', false],
  ])(
    'bridge.hello keeps whether module %s takes initiative into any begun encounter, by its version (item 36): %s',
    async (version, anywhere) => {
      await apply(
        parseGameEvent('bridge.hello', {
          characters: roster,
          combats: [],
          module: { id: 'sending-stone', version },
        }) as GameEvent,
      )
      expect(prismaMock.campaign.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ initiativeAnywhere: anywhere }),
        }),
      )
    },
  )

  it.each([
    ['0.58.0', true],
    ['0.57.0', false],
  ])(
    'bridge.hello keeps whether module %s restores uses spent from the app, by its version (item 128): %s',
    async (version, restores) => {
      await apply(
        parseGameEvent('bridge.hello', {
          characters: roster,
          combats: [],
          module: { id: 'sending-stone', version },
        }) as GameEvent,
      )
      expect(prismaMock.campaign.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ restoresUses: restores }),
        }),
      )
    },
  )

  it('bridge.hello keeps, with what else it does with rolls, that its module makes a number alone on its own, by its version (item 202)', async () => {
    await apply(
      parseGameEvent('bridge.hello', {
        characters: roster,
        combats: [],
        module: { id: 'sending-stone', version: '0.63.0' },
      }) as GameEvent,
    )
    expect(prismaMock.campaign.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ rollFeatures: ['numbersAlone'] }),
      }),
    )
  })

  it("bridge.hello keeps a sheet's dice its effects add, from module 0.42.0", async () => {
    await apply(
      parseGameEvent('bridge.hello', {
        characters: [{ ...roster[0], sheet: blessedSheet() }],
        combats: [],
        features: { rolls: EFFECT_DICE_FEATURES },
      }) as GameEvent,
    )
    expect(prismaMock.actorSheet.createMany).toHaveBeenCalledWith({
      data: [
        expect.objectContaining({
          actorId: roster[0].id,
          data: expect.objectContaining({
            effectDice: blessedSheet().effectDice,
          }),
        }),
      ],
    })
    expect(prismaMock.campaign.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          rollFeatures: ['manualDice', 'effectDice', 'keptRerolls'],
        }),
      }),
    )
  })

  it('bridge.hello keeps whether players may enter their own dice results, from module 0.26.0, and whether each character does, in its roster', async () => {
    const rolls = { enabled: true, kinds: ['skill'], reason: null }
    for (const [manualDice, rollFeatures] of [
      [true, ['manualDice']],
      [false, []],
      ['yes', []],
      [undefined, []],
    ] as const) {
      prismaMock.campaign.update.mockClear()
      await apply(
        parseGameEvent('bridge.hello', {
          characters: [
            { ...roster[0], manualDice: false },
            { ...roster[1], manualDice: 'on' },
            { id: 'actor-balin', name: 'Balin' },
          ],
          combats: [],
          features: { rolls: { ...rolls, manualDice } },
        }) as GameEvent,
      )
      expect(prismaMock.campaign.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            rollFeatures,
            // As said; false where it can't be read; left out by an older module.
            characters: [
              { ...roster[0], manualDice: false },
              { ...roster[1], manualDice: false },
              { id: 'actor-balin', name: 'Balin' },
            ],
          }),
        }),
      )
    }
  })

  it("character.updated keeps what the hello said of whether the character enters its own dice results, where it doesn't say, from module 0.26.0", async () => {
    prismaMock.campaign.findUnique.mockResolvedValue({
      characters: [{ ...roster[0], manualDice: true }, roster[1]],
      _count: { players: 0 },
    } as any)

    await apply({
      type: 'character.updated',
      data: { character: { ...roster[0], sheet: null } },
    })
    expect(prismaMock.campaign.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: { characters: [{ ...roster[0], manualDice: true }, roster[1]] },
    })

    // One that says, says.
    prismaMock.campaign.update.mockClear()
    await apply({
      type: 'character.updated',
      data: { character: { ...roster[0], sheet: null, manualDice: false } },
    })
    expect(prismaMock.campaign.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: { characters: [{ ...roster[0], manualDice: false }, roster[1]] },
    })

    // Nothing said of a character the hello said nothing of.
    prismaMock.campaign.update.mockClear()
    await apply({
      type: 'character.updated',
      data: { character: { ...roster[1], sheet: null } },
    })
    expect(prismaMock.campaign.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: { characters: [{ ...roster[0], manualDice: true }, roster[1]] },
    })
  })

  it("bridge.hello keeps whether the game spends several hit dice at once, from module 0.20.0, in the module's order", async () => {
    await apply({
      type: 'bridge.hello',
      data: {
        characters: roster,
        combats: [],
        features: {
          rolls: {
            enabled: true,
            // The module's order.
            kinds: ['skill', 'initiative', 'hitDie', 'hitDice', 'formula'],
            reason: null,
          },
        },
      },
    })
    expect(prismaMock.campaign.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: {
        characters: roster,
        groups: [],
        rollsEnabled: true,
        rollKinds: ['skill', 'initiative', 'hitDie', 'hitDice', 'formula'],
        rollFeatures: [],
        transfersEnabled: false,
        transferFeatures: [],
        removalsEnabled: false,
        // Changed on purpose (round 0.37.0 §7.15): favorites, from module 0.37.0.
        favoritesEnabled: false,
        favoriteFeatures: [],
        // Changed on purpose (round 0.38.0 §D9): dishes, from module 0.38.0.
        dishesEnabled: false,
        dishVersions: [],
        // Changed on purpose (round 0.39.0 §1.10): a player's own effects, from module 0.39.0.
        effectsEnabled: false,
        // Changed on purpose (round 0.40.0 §10.3): Wild Shape, from module 0.40.0.
        wildShapeEnabled: false,
        // Changed on purpose (v0.44): hit points set, from module 0.44.0.
        hitPointsEnabled: false,
        // Changed on purpose (item 67): coins added and taken away, from module 0.49.0.
        coinsEnabled: false,
        coinFeatures: [],
        // Changed on purpose (item 58): other creatures' health, from module 0.50.0.
        healthEnabled: false,
        healthFeatures: [],
        notesEnabled: false,
        noteFeatures: [],
        tidyActive: null,
        tidyVersion: null,
        // Changed on purpose (round 0.36.0 §7.12): none from a module before it.
        companions: [],
        companionKinds: [],
        companionInitiative: 'own',
        // Changed on purpose (item 18): whether companions are listed on every scene, from
        // module 0.51.0; none from a hello that says nothing of it.
        companionsAway: false,
        // Changed on purpose (item 98): whether its module lists the Gamemaster's constant
        // companions, from module 0.54.0.
        companionsConstant: false,
        laterDice: false,
        initiativeAnywhere: false,
        // Changed on purpose (item 128): whether its module restores a counter's uses spent
        // from here, by its version; none from a hello that gives none.
        restoresUses: false,
        foundry: { receivedAt: SENT },
      },
    })
  })

  it('bridge.hello keeps whether the game ends enchantments, from module 0.21.0', async () => {
    await apply({
      type: 'bridge.hello',
      data: {
        characters: roster,
        combats: [],
        features: {
          rolls: {
            enabled: true,
            kinds: ['attack', 'use', 'damage', 'endEnchantment'],
            reason: null,
          },
        },
      },
    })
    expect(prismaMock.campaign.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: {
        characters: roster,
        groups: [],
        rollsEnabled: true,
        rollKinds: ['attack', 'use', 'damage', 'endEnchantment'],
        rollFeatures: [],
        transfersEnabled: false,
        transferFeatures: [],
        removalsEnabled: false,
        // Changed on purpose (round 0.37.0 §7.15): favorites, from module 0.37.0.
        favoritesEnabled: false,
        favoriteFeatures: [],
        // Changed on purpose (round 0.38.0 §D9): dishes, from module 0.38.0.
        dishesEnabled: false,
        dishVersions: [],
        // Changed on purpose (round 0.39.0 §1.10): a player's own effects, from module 0.39.0.
        effectsEnabled: false,
        // Changed on purpose (round 0.40.0 §10.3): Wild Shape, from module 0.40.0.
        wildShapeEnabled: false,
        // Changed on purpose (v0.44): hit points set, from module 0.44.0.
        hitPointsEnabled: false,
        // Changed on purpose (item 67): coins added and taken away, from module 0.49.0.
        coinsEnabled: false,
        coinFeatures: [],
        // Changed on purpose (item 58): other creatures' health, from module 0.50.0.
        healthEnabled: false,
        healthFeatures: [],
        notesEnabled: false,
        noteFeatures: [],
        tidyActive: null,
        tidyVersion: null,
        // Changed on purpose (round 0.36.0 §7.12): none from a module before it.
        companions: [],
        companionKinds: [],
        companionInitiative: 'own',
        // Changed on purpose (item 18): whether companions are listed on every scene, from
        // module 0.51.0; none from a hello that says nothing of it.
        companionsAway: false,
        // Changed on purpose (item 98): whether its module lists the Gamemaster's constant
        // companions, from module 0.54.0.
        companionsConstant: false,
        laterDice: false,
        initiativeAnywhere: false,
        // Changed on purpose (item 128): whether its module restores a counter's uses spent
        // from here, by its version; none from a hello that gives none.
        restoresUses: false,
        foundry: { receivedAt: SENT },
      },
    })
  })

  describe('sheets apart, from module 0.22.0', () => {
    beforeEach(() => {
      // It holds no group's sheet, unless a test says otherwise (module 0.30.0).
      prismaMock.groupSheet.findMany.mockResolvedValue([])
    })

    it("bridge.hello keeps the sheets held for its characters, and those sheets' descriptions, until theirs follow", async () => {
      prismaMock.actorSheet.findMany.mockResolvedValue([
        { data: fullerSheet() },
      ] as any)

      const result = await apartHello()

      expect(prismaMock.campaign.update).toHaveBeenCalledWith({
        where: { id: 'c1' },
        data: {
          characters: roster,
          groups: [],
          rollsEnabled: false,
          rollKinds: [],
          rollFeatures: [],
          transfersEnabled: false,
          transferFeatures: [],
          removalsEnabled: false,
          // Changed on purpose (round 0.37.0 §7.15): favorites, from module 0.37.0.
          favoritesEnabled: false,
          favoriteFeatures: [],
          // Changed on purpose (round 0.38.0 §D9): dishes, from module 0.38.0.
          dishesEnabled: false,
          dishVersions: [],
          // Changed on purpose (round 0.39.0 §1.10): a player's own effects, from module 0.39.0.
          effectsEnabled: false,
          // Changed on purpose (round 0.40.0 §10.3): Wild Shape, from module 0.40.0.
          wildShapeEnabled: false,
          // Changed on purpose (v0.44): hit points set, from module 0.44.0.
          hitPointsEnabled: false,
          // Changed on purpose (item 67): coins added and taken away, from module 0.49.0.
          coinsEnabled: false,
          coinFeatures: [],
          // Changed on purpose (item 58): other creatures' health, from module 0.50.0.
          healthEnabled: false,
          healthFeatures: [],
          notesEnabled: false,
          noteFeatures: [],
          tidyActive: null,
          tidyVersion: null,
          // Changed on purpose (round 0.36.0 §7.12): none from a module before it.
          companions: [],
          companionKinds: [],
          companionInitiative: 'own',
          // Changed on purpose (item 18): whether companions are listed on every scene, from
          // module 0.51.0; none from a hello that says nothing of it.
          companionsAway: false,
          // Changed on purpose (item 98): whether its module lists the Gamemaster's constant
          // companions, from module 0.54.0.
          companionsConstant: false,
          laterDice: false,
          initiativeAnywhere: false,
          // Changed on purpose (item 128): whether its module restores a counter's uses spent
          // from here, by its version; none from a hello that gives none.
          restoresUses: false,
          foundry: { receivedAt: SENT },
        },
      })
      expect(prismaMock.combat.createMany).toHaveBeenCalledWith({
        data: [{ campaignId: 'c1', combatId: 'cmbt1', data: combat() }],
      })
      // A character it no longer names has left, and its sheet goes.
      expect(prismaMock.actorSheet.deleteMany).toHaveBeenCalledTimes(1)
      expect(prismaMock.actorSheet.deleteMany).toHaveBeenCalledWith({
        where: {
          campaignId: 'c1',
          actorId: { notIn: ['actor-thorin', 'actor-vex'] },
        },
      })
      expect(prismaMock.actorSheet.createMany).not.toHaveBeenCalled()
      expect(prismaMock.actorSheet.findMany).toHaveBeenCalledWith({
        where: { campaignId: 'c1' },
        select: { data: true },
      })
      expect(prismaMock.sheetText.deleteMany).toHaveBeenCalledWith({
        where: {
          campaignId: 'c1',
          hash: { notIn: sheetTextRefs(fullerSheet()) },
        },
      })
      // Their descriptions follow it too: none is missing yet.
      expect(prismaMock.sheetText.count).not.toHaveBeenCalled()
      expect(result).toEqual({ lacksTexts: false })
      expect(prismaMock.campaign.update).toHaveBeenLastCalledWith({
        where: { id: 'c1' },
        data: expect.objectContaining({ helloSession: 'session-1' }),
      })
    })

    it('bridge.hello without its characters drops every sheet, keeping no description', async () => {
      prismaMock.actorSheet.findMany.mockResolvedValue([])

      await expect(apartHello([])).resolves.toEqual({ lacksTexts: false })

      expect(prismaMock.actorSheet.deleteMany).toHaveBeenCalledWith({
        where: { campaignId: 'c1', actorId: { notIn: [] } },
      })
      expect(prismaMock.sheetText.deleteMany).toHaveBeenCalledWith({
        where: { campaignId: 'c1', hash: { notIn: [] } },
      })
    })

    it('bridge.hello from an earlier module, its sheets in it, replaces them as before', async () => {
      const sheet = characterSheet()
      prismaMock.sheetText.count.mockResolvedValue(0)

      await apply(
        parseGameEvent('bridge.hello', {
          characters: [
            { ...roster[0], sheet },
            { ...roster[1], sheet: null },
          ],
          combats: [],
        }) as GameEvent,
      )

      expect(prismaMock.actorSheet.deleteMany).toHaveBeenCalledWith({
        where: { campaignId: 'c1' },
      })
      expect(prismaMock.actorSheet.createMany).toHaveBeenCalledWith({
        data: [{ campaignId: 'c1', actorId: 'actor-thorin', data: sheet }],
      })
      expect(prismaMock.actorSheet.findMany).not.toHaveBeenCalled()
    })

    it('character.updated keeps why a sheet was held back in the roster, until an update without it', async () => {
      const withheld = {
        ...roster[0],
        sheet: null,
        sheetWithheld: {
          reason: 'tooLarge',
          bytes: 5_200_000,
          limit: 4_000_000,
        },
      }
      prismaMock.campaign.findUnique.mockResolvedValue({
        characters: roster,
        _count: { players: 0 },
      } as any)

      await apply({ type: 'character.updated', data: { character: withheld } })

      expect(prismaMock.campaign.update).toHaveBeenCalledWith({
        where: { id: 'c1' },
        data: {
          characters: [
            { ...roster[0], sheetWithheld: withheld.sheetWithheld },
            roster[1],
          ],
        },
      })
      expect(prismaMock.actorSheet.deleteMany).toHaveBeenCalledWith({
        where: { campaignId: 'c1', actorId: 'actor-thorin' },
      })

      prismaMock.campaign.findUnique.mockResolvedValue({
        characters: [
          { ...roster[0], sheetWithheld: withheld.sheetWithheld },
          roster[1],
        ],
        _count: { players: 0 },
      } as any)
      prismaMock.campaign.update.mockClear()
      const sheet = characterSheet()

      await apply({
        type: 'character.updated',
        data: { character: { ...roster[0], sheet } },
      })

      expect(prismaMock.campaign.update).toHaveBeenCalledWith({
        where: { id: 'c1' },
        data: { characters: roster },
      })
      expect(prismaMock.actorSheet.upsert).toHaveBeenCalledWith(
        expect.objectContaining({ update: { data: sheet } }),
      )
    })
  })

  describe('saves the game asks for', () => {
    const prompt = {
      id: 'msg1-thorin',
      actorId: 'actor-thorin',
      messageId: 'msg1',
      type: 'save' as const,
      abilities: ['dex'],
      dc: 15,
      label: 'Burning Hands',
      openedAt: '2026-10-08T12:00:00.000Z',
      expiresAt: '2026-10-08T12:10:00.000Z',
    }
    /** What a prompt is kept as, created or updated. */
    const kept = {
      actorId: 'actor-thorin',
      data: {
        type: 'save',
        abilities: ['dex'],
        dc: 15,
        label: 'Burning Hands',
        messageId: 'msg1',
      },
      openedAt: new Date('2026-10-08T12:00:00.000Z'),
      expiresAt: new Date('2026-10-08T12:10:00.000Z'),
    }

    it('roll.prompt.opened keeps it, for its character’s player to answer', async () => {
      await apply({ type: 'roll.prompt.opened', data: { prompt } })

      expect(prismaMock.rollPrompt.upsert).toHaveBeenCalledWith({
        where: {
          campaignPrompt: { campaignId: 'c1', promptId: 'msg1-thorin' },
        },
        create: { campaignId: 'c1', promptId: 'msg1-thorin', ...kept },
        update: kept,
      })
      expect(prismaMock.campaign.update).toHaveBeenLastCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ version: { increment: 1 } }),
        }),
      )
    })

    it('roll.prompt.closed closes it, saying why, unless it closed already', async () => {
      prismaMock.rollPrompt.updateMany.mockResolvedValue({ count: 1 })
      await apply({
        type: 'roll.prompt.closed',
        data: { id: 'msg1-thorin', reason: 'rolled' },
      })

      expect(prismaMock.rollPrompt.updateMany).toHaveBeenCalledWith({
        where: { campaignId: 'c1', promptId: 'msg1-thorin', closedAt: null },
        data: { closedAt: expect.any(Date), closedReason: 'rolled' },
      })
    })

    describe('what Midi-QOL asks (module 0.27.0)', () => {
      const NOW = Date.parse('2026-10-08T15:00:00.000Z')
      /** Midi-QOL asks Thorin for Athletics or Acrobatics to escape a web, by the game's clock. */
      const web = {
        id: 'k3y-thorin',
        actorId: 'actor-thorin',
        messageId: 'k3y',
        type: 'skill' as const,
        abilities: [],
        skills: ['ath', 'acr'],
        dc: 12,
        label: 'Web',
        openedAt: '2026-10-08T12:00:00.000Z',
        expiresAt: '2026-10-08T12:00:42.000Z',
        source: 'overtime' as const,
        advantage: { ath: 'adv' as const },
        askedInFoundry: true,
      }
      const data = {
        type: 'skill',
        abilities: [],
        skills: ['ath', 'acr'],
        dc: 12,
        label: 'Web',
        messageId: 'k3y',
        source: 'overtime',
        advantage: { ath: 'adv' },
        askedInFoundry: true,
      }

      beforeEach(() => {
        jest.useFakeTimers({ now: NOW })
      })

      afterEach(() => {
        jest.useRealTimers()
      })

      it('keeps it waiting as long from when it came, by this clock, and never moves it after', async () => {
        await apply({ type: 'roll.prompt.opened', data: { prompt: web } })

        expect(prismaMock.rollPrompt.upsert).toHaveBeenCalledWith({
          where: {
            campaignPrompt: { campaignId: 'c1', promptId: 'k3y-thorin' },
          },
          create: {
            campaignId: 'c1',
            promptId: 'k3y-thorin',
            actorId: 'actor-thorin',
            data,
            openedAt: new Date('2026-10-08T12:00:00.000Z'),
            expiresAt: new Date(NOW + 42_000),
          },
          // A later copy, as a hello's, leaves when it runs out as it was.
          update: {
            actorId: 'actor-thorin',
            data,
            openedAt: new Date('2026-10-08T12:00:00.000Z'),
          },
        })
      })

      it.each([
        ['a minute at most', '2026-10-08T12:05:00.000Z', NOW + 60_000],
        ['none, said to have run out already', '2026-10-08T11:59:00.000Z', NOW],
      ])('waits %s', async (_, expiresAt, kept) => {
        await apply({
          type: 'roll.prompt.opened',
          data: { prompt: { ...web, expiresAt } },
        })

        expect(prismaMock.rollPrompt.upsert).toHaveBeenCalledWith(
          expect.objectContaining({
            create: expect.objectContaining({ expiresAt: new Date(kept) }),
          }),
        )
      })

      it("waits only what's left, where a hello is the first to carry it, its own post lost", async () => {
        const hold = {
          ...web,
          id: 'h0ld-thorin',
          type: 'save' as const,
          abilities: ['wis'],
          skills: undefined,
          source: 'midi' as const,
          expiresAt: '2026-10-08T12:01:00.000Z',
        }

        // Sent 40 seconds after it opened, of the minute it waits.
        await apply(
          {
            type: 'bridge.hello',
            data: { characters: roster, combats: [], prompts: [hold] },
          },
          '2026-10-08T12:00:40.000Z',
        )

        expect(prismaMock.rollPrompt.upsert).toHaveBeenCalledWith(
          expect.objectContaining({
            create: expect.objectContaining({
              expiresAt: new Date(NOW + 20_000),
            }),
          }),
        )
      })

      it.each([
        ['when it was sent is unreadable', 'soon'],
        ['it was sent before it opened', '2026-10-08T11:59:30.000Z'],
      ])(
        'waits as long as it was given, from when it came, where %s',
        async (_, sentAt) => {
          await apply(
            { type: 'roll.prompt.opened', data: { prompt: web } },
            sentAt,
          )

          expect(prismaMock.rollPrompt.upsert).toHaveBeenCalledWith(
            expect.objectContaining({
              create: expect.objectContaining({
                expiresAt: new Date(NOW + 42_000),
              }),
            }),
          )
        },
      )
    })

    describe('opened again, from module 0.41.0', () => {
      /** A save the game asks of Thorin's first Bat, filed under its key. */
      const bat = {
        ...prompt,
        id: 'msg1-bat1',
        actorId: 'arena-bat1',
      }

      it('opens again one closed as gone, as a hello that left it out closes it, when the module opens it again', async () => {
        await apply({ type: 'roll.prompt.opened', data: { prompt: bat } })

        expect(prismaMock.rollPrompt.updateMany).toHaveBeenCalledWith({
          where: {
            campaignId: 'c1',
            promptId: 'msg1-bat1',
            closedReason: 'gone',
          },
          data: { closedAt: null, closedReason: null },
        })
        // Before it's kept as described.
        const reopened =
          prismaMock.rollPrompt.updateMany.mock.invocationCallOrder[0]
        const kept = prismaMock.rollPrompt.upsert.mock.invocationCallOrder[0]
        expect(reopened).toBeLessThan(kept)
        expect(prismaMock.rollPrompt.upsert).toHaveBeenCalledWith(
          expect.objectContaining({
            where: {
              campaignPrompt: { campaignId: 'c1', promptId: 'msg1-bat1' },
            },
            update: expect.objectContaining({ actorId: 'arena-bat1' }),
          }),
        )
      })

      it('opens again one a hello lists after an earlier hello closed it as gone, never one it leaves out', async () => {
        await apply({
          type: 'bridge.hello',
          data: { characters: roster, combats: [], prompts: [bat] },
        })

        // Those it leaves out close as gone, first; then each listed, if gone, opens again.
        expect(prismaMock.rollPrompt.updateMany).toHaveBeenNthCalledWith(1, {
          where: {
            campaignId: 'c1',
            closedAt: null,
            promptId: { notIn: ['msg1-bat1'] },
          },
          data: { closedAt: expect.any(Date), closedReason: 'gone' },
        })
        expect(prismaMock.rollPrompt.updateMany).toHaveBeenNthCalledWith(2, {
          where: {
            campaignId: 'c1',
            promptId: 'msg1-bat1',
            closedReason: 'gone',
          },
          data: { closedAt: null, closedReason: null },
        })
        expect(prismaMock.rollPrompt.updateMany).toHaveBeenCalledTimes(2)
      })

      it('leaves closed one answered, rolled or expired: only a gone one opens again', async () => {
        await apply({ type: 'roll.prompt.opened', data: { prompt: bat } })

        const reopenings = prismaMock.rollPrompt.updateMany.mock.calls.map(
          ([query]) => query.where,
        )
        expect(reopenings).toEqual([
          { campaignId: 'c1', promptId: 'msg1-bat1', closedReason: 'gone' },
        ])
        // Its upsert never clears how it closed.
        const [[saved]] = prismaMock.rollPrompt.upsert.mock.calls as any
        expect(saved.update).not.toHaveProperty('closedAt')
        expect(saved.update).not.toHaveProperty('closedReason')
      })
    })

    it('bridge.hello keeps those it says are open, and closes any other', async () => {
      await apply({
        type: 'bridge.hello',
        data: { characters: roster, combats: [], prompts: [prompt] },
      })

      expect(prismaMock.rollPrompt.updateMany).toHaveBeenCalledWith({
        where: {
          campaignId: 'c1',
          closedAt: null,
          promptId: { notIn: ['msg1-thorin'] },
        },
        data: { closedAt: expect.any(Date), closedReason: 'gone' },
      })
      expect(prismaMock.rollPrompt.upsert).toHaveBeenCalledWith(
        expect.objectContaining({ update: kept }),
      )

      // A module before 0.13.0 asks none.
      jest.clearAllMocks()
      prismaMock.$transaction.mockImplementation((run: any) => run(prismaMock))
      await apply({
        type: 'bridge.hello',
        data: { characters: roster, combats: [] },
      })
      expect(prismaMock.rollPrompt.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { campaignId: 'c1', closedAt: null, promptId: { notIn: [] } },
        }),
      )
      expect(prismaMock.rollPrompt.upsert).not.toHaveBeenCalled()
    })
  })

  describe('descriptions', () => {
    const refs = sheetTextRefs(fullerSheet())

    it('character.texts keeps them sanitised, pointing at the game, without bumping the version', async () => {
      prismaMock.campaign.findUnique.mockResolvedValue({
        origin: 'https://my-game.forge-vtt.com',
      } as any)
      const html =
        '<p>Regain hit points.</p><img src="https://my-game.forge-vtt.com/worlds/erebor/wind.webp" />'

      const result = await apply({
        type: 'character.texts',
        data: {
          texts: {
            [TEXTS.secondWind]:
              '<p onclick="steal()">Regain hit points.</p><img src="worlds/erebor/wind.webp"><script>steal()</script>',
          },
        },
      })

      expect(prismaMock.sheetText.upsert).toHaveBeenCalledWith({
        where: { campaignHash: { campaignId: 'c1', hash: TEXTS.secondWind } },
        create: { campaignId: 'c1', hash: TEXTS.secondWind, html },
        update: { html },
      })
      expect(prismaMock.campaign.update).toHaveBeenLastCalledWith({
        where: { id: 'c1' },
        data: {
          title: 'The Lonely Mountain',
          worldId: 'erebor',
          worldTitle: 'Return to Erebor',
          lastEventAt: expect.any(Date),
          lastSeenAt: expect.any(Date),
        },
      })
      expect(result).toEqual({ lacksTexts: false })
    })

    it('character.texts for a campaign since deleted keeps nothing', async () => {
      prismaMock.campaign.findUnique.mockResolvedValue(null)

      await apply({
        type: 'character.texts',
        data: { texts: { [TEXTS.bless]: '<p>Bless</p>' } },
      })

      expect(prismaMock.sheetText.upsert).not.toHaveBeenCalled()
    })

    it.each([
      [11, false],
      [10, true],
    ])(
      'bridge.hello drops those no sheet refers to, and with %i of 11 held, lacks some: %s',
      async (held, lacksTexts) => {
        prismaMock.sheetText.count.mockResolvedValue(held)

        const result = await apply({
          type: 'bridge.hello',
          data: {
            characters: [{ ...roster[0], sheet: fullerSheet() }, roster[1]],
            combats: [],
          },
        })

        expect(prismaMock.sheetText.deleteMany).toHaveBeenCalledWith({
          where: { campaignId: 'c1', hash: { notIn: refs } },
        })
        expect(prismaMock.sheetText.count).toHaveBeenCalledWith({
          where: { campaignId: 'c1', hash: { in: refs } },
        })
        expect(result).toEqual({ lacksTexts })
      },
    )

    it('character.updated says whether its sheet refers to one not held', async () => {
      prismaMock.campaign.findUnique.mockResolvedValue({
        characters: roster,
        _count: { players: 0 },
      } as any)
      prismaMock.sheetText.count.mockResolvedValue(4)

      const result = await apply({
        type: 'character.updated',
        data: { character: { ...roster[0], sheet: fullerSheet() } },
      })

      expect(result).toEqual({ lacksTexts: true })
    })

    it('a sheet that refers to none, or no sheet, lacks none', async () => {
      prismaMock.campaign.findUnique.mockResolvedValue({
        characters: roster,
        _count: { players: 0 },
      } as any)

      const plain = await apply({
        type: 'character.updated',
        data: { character: { ...roster[0], sheet: characterSheet() } },
      })
      const none = await apply({
        type: 'character.updated',
        data: { character: { ...roster[0], sheet: null } },
      })

      expect([plain, none]).toEqual([
        { lacksTexts: false },
        { lacksTexts: false },
      ])
      expect(prismaMock.sheetText.count).not.toHaveBeenCalled()
    })
  })

  it('character.updated replaces the character in the roster and saves its sheet', async () => {
    prismaMock.campaign.findUnique.mockResolvedValue({
      characters: roster,
      _count: { players: 0 },
    } as any)
    const sheet = characterSheet()
    await apply({
      type: 'character.updated',
      data: { character: { id: 'actor-thorin', name: 'Thorin II', sheet } },
    })

    expect(prismaMock.campaign.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: {
        characters: [{ id: 'actor-thorin', name: 'Thorin II' }, roster[1]],
      },
    })
    const where = {
      campaignActor: { campaignId: 'c1', actorId: 'actor-thorin' },
    }
    expect(prismaMock.actorSheet.upsert).toHaveBeenCalledWith({
      where,
      create: { campaignId: 'c1', actorId: 'actor-thorin', data: sheet },
      update: { data: sheet },
    })
  })

  it('character.updated adds a character the roster lacks, and without a sheet drops any held', async () => {
    prismaMock.campaign.findUnique.mockResolvedValue({
      characters: [roster[0]],
      _count: { players: 0 },
    } as any)
    await apply({
      type: 'character.updated',
      data: { character: { ...roster[1], sheet: null } },
    })

    expect(prismaMock.campaign.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: { characters: roster },
    })
    expect(prismaMock.actorSheet.deleteMany).toHaveBeenCalledWith({
      where: { campaignId: 'c1', actorId: 'actor-vex' },
    })
    expect(prismaMock.actorSheet.upsert).not.toHaveBeenCalled()
  })

  it('character.updated starts a roster for a campaign holding none', async () => {
    prismaMock.campaign.findUnique.mockResolvedValue(undefined as any)
    await apply({ type: 'character.updated', data: { character: roster[1] } })

    expect(prismaMock.campaign.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: { characters: [roster[1]] },
    })
  })

  it.each(['chat.message.created', 'chat.message.updated'] as const)(
    '%s upserts the message with who may read it',
    async type => {
      const message = chatMessage({
        audience: { public: false, characters: ['actor-thorin'] },
      })
      await apply({ type, data: { message } })

      const fields = {
        sentAt: new Date(message.timestamp),
        public: false,
        readers: ['actor-thorin'],
        data: message,
      }
      expect(prismaMock.chatMessage.upsert).toHaveBeenCalledWith({
        where: { campaignMessage: { campaignId: 'c1', messageId: 'm1' } },
        create: { campaignId: 'c1', messageId: 'm1', ...fields, byGm: false },
        update: fields,
      })
    },
  )

  it.each([
    // As the database gives it back: its keys in another order, and none that was left undefined.
    [
      'says what is held',
      {
        data: Object.fromEntries(Object.entries(chatMessage()).toReversed()),
      },
      false,
    ],
    ['says something else', { data: chatMessage({ text: 'Other' }) }, true],
    ['is of another time', { sentAt: new Date(0) }, true],
    ['is for everyone to read now', { public: false }, true],
    ['is for others to read', { readers: ['actor-thorin'] }, true],
  ])(
    'chat.message.updated that %s moves the version only where there is something new to show',
    async (_, held, moved) => {
      prismaMock.chatMessage.findUnique.mockResolvedValueOnce({
        ...chatFields(chatMessage()),
        byGm: false,
        ...held,
      } as any)
      const message = chatMessage({ gmRoll: undefined })
      await apply({ type: 'chat.message.updated', data: { message } })

      expect(prismaMock.chatMessage.upsert).toHaveBeenCalledTimes(moved ? 1 : 0)
      const { data } = prismaMock.campaign.update.mock.calls[0][0]
      expect('version' in data).toBe(moved)
      expect(data).toHaveProperty('lastSeenAt')
    },
  )

  describe("a message made for the Gamemaster's roll as a character (#156)", () => {
    type Roll = {
      id: string
      campaignId: string
      role: 'player' | 'gm'
      actorId: string
      status: 'claimed' | 'done' | 'failed'
      completedAt?: Date
      result?: { reason: string }
    }
    const ago = (seconds: number) => new Date(Date.now() - seconds * 1000)
    /** One of this campaign's Gamemaster's rolls as Balin. */
    const gm = (
      id: string,
      status: Roll['status'],
      completedAt?: Date,
      reason?: string,
    ): Roll => ({
      id,
      campaignId: 'c1',
      role: 'gm',
      actorId: 'actor-balin',
      status,
      completedAt,
      ...(reason && { result: { reason } }),
    })
    /** The rolls handed over, as the database holds them. */
    const rolls: Roll[] = [
      gm('req-gm', 'claimed'),
      gm('req-gm-done', 'done', ago(10)),
      // The module said it took too long, and it may yet be made.
      gm('req-gm-late', 'failed', ago(300), 'timeout'),
      gm('req-gm-old', 'done', ago(20 * 3600)),
      gm('req-gm-failed', 'failed', ago(300), 'error'),
      { ...gm('req-player', 'claimed'), role: 'player' },
      { ...gm('req-other', 'claimed'), campaignId: 'c2' },
    ]
    /** Whether a count's filter, as the listener writes it, finds a roll. */
    const finds = (roll: Roll, where: Record<string, any>): boolean =>
      Object.entries(where).every(([field, test]) => {
        if (field === 'OR') return test.some((one: any) => finds(roll, one))
        if (field === 'completedAt') {
          return !!roll.completedAt && roll.completedAt > test.gt
        }
        if (field === 'result') {
          return (roll.result as any)?.[test.path[0]] === test.equals
        }
        return (roll as Record<string, unknown>)[field] === test
      })

    beforeEach(() => {
      prismaMock.rollRequest.count.mockImplementation(
        (async ({ where }: any) =>
          rolls.filter(roll => finds(roll, where)).length) as any,
      )
    })

    afterEach(() => {
      prismaMock.rollRequest.count.mockReset()
    })

    it.each(['chat.message.created', 'chat.message.updated'] as const)(
      "%s marks it the Gamemaster's where it names one of this campaign's Gamemaster's rolls as its character, being made or just made",
      async type => {
        for (const id of ['req-gm', 'req-gm-done', 'req-gm-late']) {
          const message = said(id)
          await expect(saving(type, message)).resolves.toEqual({
            where: { campaignMessage: { campaignId: 'c1', messageId: 'm1' } },
            create: {
              campaignId: 'c1',
              messageId: 'm1',
              ...chatFields(message),
              byGm: true,
            },
            update: { ...chatFields(message), byGm: true },
          })
        }

        // Checked against the rolls handed over, never taken from the message.
        expect(prismaMock.rollRequest.count).toHaveBeenCalledWith({
          where: {
            id: 'req-gm',
            campaignId: 'c1',
            role: 'gm',
            actorId: 'actor-balin',
            OR: [
              { status: 'claimed' },
              { completedAt: { gt: expect.any(Date) } },
              {
                status: 'failed',
                result: { path: ['reason'], equals: 'timeout' },
              },
            ],
          },
        })
      },
    )

    it.each([
      ["a player's roll", said('req-player')],
      ["another campaign's Gamemaster's", said('req-other')],
      ['one never handed over', said('req-unknown')],
      // Its id copied from the Gamemaster's card, of which the player is the author.
      ['one made long ago', said('req-gm-old')],
      ['one that failed', said('req-gm-failed')],
      ["another character's", said('req-gm', 'actor-thorin')],
      ['one no character speaks', said('req-gm', null)],
    ])(
      'leaves it unmarked where the roll it names is %s, and never unmarks it',
      async (_, message) => {
        for (const type of [
          'chat.message.created',
          'chat.message.updated',
        ] as const) {
          await expect(saving(type, message)).resolves.toEqual({
            where: { campaignMessage: { campaignId: 'c1', messageId: 'm1' } },
            create: {
              campaignId: 'c1',
              messageId: 'm1',
              ...chatFields(message),
              byGm: false,
            },
            // An edit that drops or changes the claim leaves the mark as it was.
            update: chatFields(message),
          })
        }
      },
    )

    it('marks one held unmarked by an update that says what is held, and leaves one marked already as it is, without a look at its roll', async () => {
      const message = said('req-gm')
      const holding = (byGm: boolean) =>
        prismaMock.chatMessage.findUnique.mockResolvedValueOnce({
          ...chatFields(message),
          byGm,
        } as any)

      holding(false)
      const marked = await saving('chat.message.updated', message)
      expect(marked?.update).toEqual({ ...chatFields(message), byGm: true })

      prismaMock.rollRequest.count.mockClear()
      holding(true)
      const left = await saving('chat.message.updated', message)
      expect(left).toBeUndefined()
      expect(prismaMock.rollRequest.count).not.toHaveBeenCalled()
      // The first moved the campaign's version, as it marks the message; the second moved none.
      expect(
        prismaMock.campaign.update.mock.calls.map(
          ([{ data }]) => 'version' in data,
        ),
      ).toEqual([true, false])
    })

    it("doesn't look up a message that claims nothing, nor unmark it", async () => {
      const stored = await saving('chat.message.updated', chatMessage())

      expect(prismaMock.rollRequest.count).not.toHaveBeenCalled()
      expect(stored?.update).not.toHaveProperty('byGm')
    })
  })

  describe("from module 0.25.0, only the messages the Gamemaster's roll lists as its own", () => {
    /** One of the Gamemaster's rolls as Balin, being made: fetched a moment ago. */
    let roll: {
      id: string
      role: 'gm' | 'player'
      status: string
      completedAt: Date | null
      result: CommandResult | null
    }
    /** The campaign's latest hello: its session, and what it said. */
    let hello: { helloSession: string; rollFeatures: string[] }
    /** The campaign's chat, by message id: whether each is marked as the Gamemaster's. */
    let chat: Map<string, boolean>
    /** What the roll made: its card, and dnd5e 5.3's death save outcome, apart. */
    const made = ['m-roll', 'm-outcome']
    const result: CommandResult = {
      id: 'req-gm',
      status: 'done',
      reason: null,
      error: null,
      messageId: 'm-roll',
      visible: true,
      rolls: [],
      messages: made,
    }

    /** The roll's result, as the listener records it. */
    const answer = (sent: object = result) =>
      recordCommandResult(
        'c1',
        parseGameEvent('command.result', sent)?.data as CommandResult,
      )
    const pills = () => [...chat].filter(([, byGm]) => byGm).map(([id]) => id)

    beforeEach(() => {
      roll = {
        id: 'req-gm',
        role: 'gm',
        status: 'claimed',
        completedAt: null,
        result: null,
      }
      hello = {
        helloSession: 'session-1',
        rollFeatures: ['gmRolls', 'gmRollMessages'],
      }
      chat = new Map()
      prismaMock.campaign.findUnique.mockImplementation(
        (async () => hello) as any,
      )
      prismaMock.rollRequest.findFirst.mockImplementation((async ({
        where,
      }: any) =>
        where.id === roll.id &&
        where.campaignId === 'c1' &&
        (where.role === undefined || where.role === roll.role)
          ? { result: roll.result, role: roll.role, payload: { kind: 'skill' } }
          : null) as any)
      // Today's rule, from an older module: Balin's, while it's being made or just after.
      prismaMock.rollRequest.count.mockImplementation((async ({
        where,
      }: any) =>
        where.id === roll.id &&
        where.role === roll.role &&
        where.actorId === 'actor-balin' &&
        (roll.status === 'claimed' ||
          (!!roll.completedAt && roll.completedAt > where.OR[1].completedAt.gt))
          ? 1
          : 0) as any)
      prismaMock.rollRequest.updateMany.mockImplementation((async ({
        where,
        data,
      }: any) => {
        if (where.id !== roll.id || roll.status !== 'claimed')
          return { count: 0 }
        roll.status = data.status
        roll.completedAt = data.completedAt
        roll.result = data.result
        return { count: 1 }
      }) as any)
      prismaMock.chatMessage.upsert.mockImplementation((async ({
        where,
        create,
        update,
      }: any) => {
        const id = where.campaignMessage.messageId
        chat.set(
          id,
          chat.has(id) ? chat.get(id) || update.byGm === true : create.byGm,
        )
      }) as any)
      prismaMock.chatMessage.updateMany.mockImplementation((async ({
        where,
      }: any) => {
        let count = 0
        for (const id of where.messageId.in) {
          if (chat.get(id) === false) {
            chat.set(id, true)
            count += 1
          }
        }
        return { count }
      }) as any)
    })

    afterEach(() => {
      for (const mock of [
        prismaMock.campaign.findUnique,
        prismaMock.rollRequest.findFirst,
        prismaMock.rollRequest.count,
        prismaMock.rollRequest.updateMany,
        prismaMock.chatMessage.upsert,
        prismaMock.chatMessage.updateMany,
      ]) {
        mock.mockReset()
      }
    })

    it("gives a forged message carrying a real roll's id, within 75 seconds, no pill", async () => {
      // A player's own message, its claim copied from the Gamemaster's card, as the roll is made.
      await post('m-forged')
      await post('m-roll')
      await answer()
      // And again just after, when an older module's rule would have taken it.
      await post('m-forged-after')

      expect(pills()).toEqual(['m-roll'])
      expect(prismaMock.rollRequest.count).not.toHaveBeenCalled()
    })

    it('marks the messages it lists whichever comes first, the message or the result', async () => {
      // dnd5e posts the card before the result; the outcome comes after, as a retried post would.
      await post('m-roll')
      expect(pills()).toEqual([])

      await answer()
      expect(pills()).toEqual(['m-roll'])
      expect(prismaMock.campaign.update).toHaveBeenCalledWith({
        where: { id: 'c1' },
        data: { version: { increment: 1 } },
      })

      await post('m-outcome')
      expect(pills()).toEqual(['m-roll', 'm-outcome'])
    })

    it("marks none of a player's roll's, whatever its result lists", async () => {
      roll.role = 'player'

      await post('m-roll')
      await answer()
      await post('m-outcome')

      expect(pills()).toEqual([])
    })

    it('keeps the rule before it for an older module, whose hello says nothing of it', async () => {
      hello.rollFeatures = ['gmRolls']
      const older = { ...result }
      delete older.messages

      // Balin's, while it's made and just after: the forged one too, as before.
      await post('m-forged')
      await post('m-roll')
      await answer(older)
      await post('m-outcome')

      expect(pills()).toEqual(['m-forged', 'm-roll', 'm-outcome'])
      expect(prismaMock.rollRequest.count).toHaveBeenCalledTimes(3)
    })

    it("keeps the rule before it for a session whose hello hasn't come, until the result lists them", async () => {
      await post('m-roll', 'session-2')

      expect(pills()).toEqual(['m-roll'])
      expect(prismaMock.rollRequest.count).toHaveBeenCalledTimes(1)
    })
  })

  it('chat.message.deleted removes the message', async () => {
    await apply({ type: 'chat.message.deleted', data: { id: 'm1' } })

    expect(prismaMock.chatMessage.deleteMany).toHaveBeenCalledWith({
      where: { campaignId: 'c1', messageId: 'm1' },
    })
  })

  // Changed on purpose (v0.44 item 8): Foundry's Clear Chat Log clears what's held as of now, and
  // marks when, as the Gamemaster's clear on the campaign's card does.
  it('chat.cleared removes every message held, and marks when', async () => {
    await apply({ type: 'chat.cleared', data: {} })

    const [[{ where }]] = prismaMock.chatMessage.deleteMany.mock.calls as any
    const at = where.createdAt.lte
    expect(where).toEqual({
      campaignId: 'c1',
      createdAt: { lte: expect.any(Date) },
    })
    expect(prismaMock.campaign.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: { chatClearedAt: at },
    })
  })

  describe('after the chat was cleared (v0.44 item 8)', () => {
    const message = chatMessage()
    const clearedAt = (offset: number) =>
      prismaMock.campaign.findUnique.mockResolvedValue({
        chatClearedAt: new Date(message.timestamp + offset),
      } as any)

    it('chat.message.updated changes a message posted before it only where still held, never bringing back a dish card served after it', async () => {
      clearedAt(1000)
      await apply({ type: 'chat.message.updated', data: { message } })

      expect(prismaMock.campaign.findUnique).toHaveBeenCalledWith({
        where: { id: 'c1' },
        select: { chatClearedAt: true },
      })
      expect(prismaMock.chatMessage.updateMany).toHaveBeenCalledWith({
        where: { campaignId: 'c1', messageId: 'm1' },
        data: chatFields(message),
      })
      expect(prismaMock.chatMessage.upsert).not.toHaveBeenCalled()
    })

    it.each([
      ['chat.message.updated', 'posted after it', -1000],
      // A new message, whose time is its posting browser's, never set against the server's.
      ['chat.message.created', 'posted before it', 1000],
    ] as const)('%s keeps a message %s as ever', async (type, _, offset) => {
      clearedAt(offset)

      await expect(saving(type, message)).resolves.toMatchObject({
        create: { campaignId: 'c1', messageId: 'm1', ...chatFields(message) },
      })
      expect(prismaMock.chatMessage.updateMany).not.toHaveBeenCalled()
    })
  })

  it.each([
    'combat.created',
    'combat.started',
    'combat.turn',
    'combat.updated',
  ] as const)('%s saves the combat snapshot', async type => {
    const snapshot = combat()
    await apply({ type, data: { combat: snapshot } })

    expect(prismaMock.combat.upsert).toHaveBeenCalledWith({
      where: { campaignCombat: { campaignId: 'c1', combatId: 'cmbt1' } },
      create: { campaignId: 'c1', combatId: 'cmbt1', data: snapshot },
      update: { data: snapshot },
    })
  })

  it('combat.ended removes the combat', async () => {
    await apply({ type: 'combat.ended', data: { combat: combat() } })

    expect(prismaMock.combat.deleteMany).toHaveBeenCalledWith({
      where: { campaignId: 'c1', combatId: 'cmbt1' },
    })
  })

  describe('combatant events', () => {
    const held = combat()

    beforeEach(() => {
      prismaMock.combat.findUnique.mockResolvedValue({ data: held } as any)
    })

    it('combat.combatant.added puts the newcomer in turn order', async () => {
      const newcomer = combatant({ id: 'c-vex', name: 'Vex', initiative: 18 })
      await apply({
        type: 'combat.combatant.added',
        data: { combatId: 'cmbt1', combatant: newcomer },
      })

      expect(saved().combatants.map(({ id }: any) => id)).toEqual([
        'c-boss',
        'c-vex',
        'c-thorin',
      ])
      expect(saved().round).toBe(held.round)
    })

    it('combat.combatant.updated replaces the combatant and re-sorts', async () => {
      const thorin = { ...held.combatants[1], initiative: 20, defeated: true }
      await apply({
        type: 'combat.combatant.updated',
        data: { combatId: 'cmbt1', combatant: thorin },
      })

      expect(saved().combatants).toEqual([thorin, held.combatants[0]])
    })

    it('combat.combatant.removed takes the combatant out', async () => {
      await apply({
        type: 'combat.combatant.removed',
        data: { combatId: 'cmbt1', combatantId: 'c-boss' },
      })

      expect(saved().combatants.map(({ id }: any) => id)).toEqual(['c-thorin'])
    })

    it('leaves a combat it does not hold for the next snapshot to bring', async () => {
      prismaMock.combat.findUnique.mockResolvedValue(null)

      await apply({
        type: 'combat.combatant.removed',
        data: { combatId: 'unknown', combatantId: 'c-boss' },
      })

      expect(prismaMock.combat.upsert).not.toHaveBeenCalled()
    })
  })
})

describe('db/campaign-events, what else the module does with moves, from module 0.32.0', () => {
  const rolls = { enabled: true, kinds: ['skill'], reason: null }
  const on = { enabled: true, kinds: ['transfer'], reason: null }

  beforeEach(() => {
    prismaMock.$transaction.mockImplementation((run: any) => run(prismaMock))
  })

  it('keeps a party’s sends and distributions from the hello, in their order', async () => {
    await expect(
      stored({
        rolls,
        transfers: { ...on, partySends: true, distribute: true },
      }),
    ).resolves.toMatchObject({
      transfersEnabled: true,
      transferFeatures: ['partySends', 'distribute'],
    })
  })

  it.each([
    ['sends alone', { partySends: true }, ['partySends']],
    ['distributions alone', { distribute: true }, ['distribute']],
    ['neither', { partySends: false, distribute: false }, []],
  ])('keeps %s', async (_name, features, kept) => {
    await expect(
      stored({ rolls, transfers: { ...on, ...features } }),
    ).resolves.toMatchObject({ transferFeatures: kept })
  })

  it('keeps none while moves are off, whatever the hello says of them', async () => {
    await expect(
      stored({
        rolls,
        transfers: {
          enabled: false,
          kinds: [],
          reason: 'off',
          partySends: true,
          distribute: true,
        },
      }),
    ).resolves.toMatchObject({ transfersEnabled: false, transferFeatures: [] })
  })

  it('is cleared by a hello from module 0.31.0, which says nothing of them', async () => {
    await stored({
      rolls,
      transfers: { ...on, partySends: true, distribute: true },
    })
    await expect(stored({ rolls, transfers: on })).resolves.toMatchObject({
      transfersEnabled: true,
      transferFeatures: [],
    })
    await expect(stored(null)).resolves.toMatchObject({ transferFeatures: [] })
  })

  it('reads anything but true as false', async () => {
    await expect(
      stored({
        rolls,
        transfers: { ...on, partySends: 'yes', distribute: 1 },
      }),
    ).resolves.toMatchObject({ transfersEnabled: true, transferFeatures: [] })
  })
})

describe('db/campaign-events, removals of characters’ items, from module 0.33.0', () => {
  const rolls = { enabled: false, kinds: [], reason: 'off' }
  const transfers = { enabled: false, kinds: [], reason: 'off' }

  beforeEach(() => {
    prismaMock.$transaction.mockImplementation((run: any) => run(prismaMock))
  })

  it('keeps that the game removes items, with no switch: rolls and moves off', async () => {
    await expect(
      stored({ rolls, transfers, removals: REMOVING }),
    ).resolves.toMatchObject({
      rollsEnabled: false,
      transfersEnabled: false,
      removalsEnabled: true,
    })
  })

  it.each([
    ['says it doesn’t', { ...REMOVING, enabled: false }],
    ['is under another system', NOT_REMOVING],
    ['names no remove among its kinds', { ...REMOVING, kinds: ['transfer'] }],
    ['says so in junk', { ...REMOVING, enabled: 'yes' }],
    ['says nothing readable', 'on'],
  ])('is off where the module %s', async (_name, removals) => {
    await expect(stored({ rolls, transfers, removals })).resolves.toMatchObject(
      { removalsEnabled: false },
    )
  })

  it('is cleared by a hello from module 0.32.0, which says nothing of them', async () => {
    await stored({ rolls, transfers, removals: REMOVING })
    await expect(stored({ rolls, transfers })).resolves.toMatchObject({
      removalsEnabled: false,
    })
    await expect(stored(null)).resolves.toMatchObject({
      removalsEnabled: false,
    })
  })

  it("never takes a removal as one of the rolls, even where the module's rolls name it", async () => {
    await expect(
      stored({
        rolls: { enabled: true, kinds: ['skill', 'remove'], reason: null },
        transfers,
        removals: REMOVING,
      }),
    ).resolves.toMatchObject({ rollKinds: ['skill'], removalsEnabled: true })
  })
})

describe('db/campaign-events, favorites added and removed, from module 0.37.0', () => {
  const rolls = { enabled: false, kinds: [], reason: 'off' }

  beforeEach(() => {
    prismaMock.$transaction.mockImplementation((run: any) => run(prismaMock))
  })

  it('keeps that the game takes favorites, with no switch: rolls, moves and removals off', async () => {
    await expect(
      stored({ rolls, favorites: FAVORITING }),
    ).resolves.toMatchObject({
      rollsEnabled: false,
      transfersEnabled: false,
      removalsEnabled: false,
      favoritesEnabled: true,
      favoriteFeatures: [],
    })
  })

  it.each([
    ['says it doesn’t', { ...FAVORITING, enabled: false }],
    ['is under another system', NOT_FAVORITING],
    ['names no favorite among its kinds', { ...FAVORITING, kinds: ['remove'] }],
    ['says so in junk', { ...FAVORITING, enabled: 'yes' }],
    ['says nothing readable', 'on'],
  ])('is off where the module %s', async (_name, favorites) => {
    await expect(stored({ rolls, favorites })).resolves.toMatchObject({
      favoritesEnabled: false,
      favoriteFeatures: [],
    })
  })

  it('is cleared by a hello from module 0.36.0, which says nothing of them', async () => {
    await stored({ rolls, favorites: FAVORITING })
    await expect(stored({ rolls, removals: REMOVING })).resolves.toMatchObject({
      favoritesEnabled: false,
      favoriteFeatures: [],
      removalsEnabled: true,
    })
    await expect(stored(null)).resolves.toMatchObject({
      favoritesEnabled: false,
      favoriteFeatures: [],
    })
  })

  it("never takes a favorite as one of the rolls, nor a companion's, even where the module's rolls name it", async () => {
    await expect(
      stored({
        rolls: { enabled: true, kinds: ['skill', 'favorite'], reason: null },
        companions: { kinds: ['skill', 'favorite'], initiative: 'own' },
        favorites: FAVORITING,
      }),
    ).resolves.toMatchObject({
      rollKinds: ['skill'],
      companionKinds: ['skill'],
      favoritesEnabled: true,
      favoriteFeatures: [],
    })
  })
})

describe('db/campaign-events, dishes from the Magical Recipe Book, from module 0.38.0', () => {
  const rolls = { enabled: false, kinds: [], reason: 'off' }

  beforeEach(() => {
    prismaMock.$transaction.mockImplementation((run: any) => run(prismaMock))
  })

  it('keeps that the campaign takes dishes, and which versions, by its own switch: everything else off', async () => {
    await expect(
      stored({ rolls, dishes: TAKING_DISHES }),
    ).resolves.toMatchObject({
      rollsEnabled: false,
      transfersEnabled: false,
      removalsEnabled: false,
      favoritesEnabled: false,
      favoriteFeatures: [],
      notesEnabled: false,
      dishesEnabled: true,
      dishVersions: [1],
    })
  })

  it.each([
    ['has its switch off', DISHES_SWITCHED_OFF],
    ['is under another system', DISHES_OTHER_SYSTEM],
    ['names no dish among its kinds', { ...TAKING_DISHES, kinds: ['note'] }],
    ['says so in junk', { ...TAKING_DISHES, enabled: 'yes' }],
    ['says nothing readable', 'on'],
  ])('is off, with no versions, where the module %s', async (_name, dishes) => {
    await expect(stored({ rolls, dishes })).resolves.toMatchObject({
      dishesEnabled: false,
      dishVersions: [],
    })
  })

  it('keeps only the body versions this app reads', async () => {
    await expect(
      stored({ rolls, dishes: { ...TAKING_DISHES, versions: [1, 2, 7] } }),
    ).resolves.toMatchObject({ dishesEnabled: true, dishVersions: [1] })
    await expect(
      stored({ rolls, dishes: { ...TAKING_DISHES, versions: [2] } }),
    ).resolves.toMatchObject({ dishesEnabled: true, dishVersions: [] })
  })

  it('is cleared by a hello from module 0.37.0, which says nothing of them', async () => {
    await stored({ rolls, dishes: TAKING_DISHES })
    await expect(
      stored({ rolls, favorites: FAVORITING }),
    ).resolves.toMatchObject({
      dishesEnabled: false,
      dishVersions: [],
      favoritesEnabled: true,
      favoriteFeatures: [],
    })
    await expect(stored(null)).resolves.toMatchObject({
      dishesEnabled: false,
      dishVersions: [],
    })
  })

  it("never takes a dish as one of the rolls, nor a companion's, even where the module's rolls name it", async () => {
    await expect(
      stored({
        rolls: { enabled: true, kinds: ['skill', 'dish'], reason: null },
        companions: { kinds: ['skill', 'dish'], initiative: 'own' },
        dishes: TAKING_DISHES,
      }),
    ).resolves.toMatchObject({
      rollKinds: ['skill'],
      companionKinds: ['skill'],
      dishesEnabled: true,
    })
  })
})

describe("db/campaign-events, a player's own effects, from module 0.39.0", () => {
  const rolls = { enabled: false, kinds: [], reason: 'off' }

  beforeEach(() => {
    prismaMock.$transaction.mockImplementation((run: any) => run(prismaMock))
  })

  it('keeps that the campaign lets its players change their own effects, by its own switch: everything else off', async () => {
    await expect(
      stored({ rolls, effects: TAKING_EFFECTS }),
    ).resolves.toMatchObject({
      rollsEnabled: false,
      transfersEnabled: false,
      removalsEnabled: false,
      favoritesEnabled: false,
      favoriteFeatures: [],
      notesEnabled: false,
      dishesEnabled: false,
      effectsEnabled: true,
    })
  })

  it.each([
    ['has its switch off', EFFECTS_SWITCHED_OFF],
    ['is under another system', EFFECTS_OTHER_SYSTEM],
    ['names no effect among its kinds', { ...TAKING_EFFECTS, kinds: ['dish'] }],
    ['says so in junk', { ...TAKING_EFFECTS, enabled: 'yes' }],
    ['says nothing readable', 'on'],
  ])('is off where the module %s', async (_name, effects) => {
    await expect(stored({ rolls, effects })).resolves.toMatchObject({
      effectsEnabled: false,
    })
  })

  it('is cleared by a hello from module 0.38.1, which says nothing of them', async () => {
    await stored({ rolls, effects: TAKING_EFFECTS })
    await expect(
      stored({ rolls, dishes: TAKING_DISHES }),
    ).resolves.toMatchObject({ effectsEnabled: false, dishesEnabled: true })
    await expect(stored(null)).resolves.toMatchObject({
      effectsEnabled: false,
    })
  })

  it("never takes an effect changed as one of the rolls, nor a companion's, even where the module's rolls name it", async () => {
    await expect(
      stored({
        rolls: { enabled: true, kinds: ['skill', 'effect'], reason: null },
        companions: { kinds: ['skill', 'effect'], initiative: 'own' },
        effects: TAKING_EFFECTS,
      }),
    ).resolves.toMatchObject({
      rollKinds: ['skill'],
      companionKinds: ['skill'],
      effectsEnabled: true,
    })
  })
})

describe('db/campaign-events, Wild Shape, from module 0.40.0', () => {
  const rolls = { enabled: false, kinds: [], reason: 'off' }

  beforeEach(() => {
    prismaMock.$transaction.mockImplementation((run: any) => run(prismaMock))
  })

  it('keeps that the campaign lets its players use Wild Shape, by its own switch: everything else off', async () => {
    await expect(
      stored({ rolls, wildShape: TAKING_WILD_SHAPE }),
    ).resolves.toMatchObject({
      rollsEnabled: false,
      transfersEnabled: false,
      removalsEnabled: false,
      favoritesEnabled: false,
      favoriteFeatures: [],
      notesEnabled: false,
      dishesEnabled: false,
      effectsEnabled: false,
      wildShapeEnabled: true,
    })
  })

  it.each([
    ['has its switch off', WILD_SHAPE_SWITCHED_OFF],
    ['is under another system', WILD_SHAPE_OTHER_SYSTEM],
    [
      'names no Wild Shape among its kinds',
      { ...TAKING_WILD_SHAPE, kinds: ['effect'] },
    ],
    ['says so in junk', { ...TAKING_WILD_SHAPE, enabled: 'yes' }],
    ['says nothing readable', 'on'],
  ])('is off where the module %s', async (_name, wildShape) => {
    await expect(stored({ rolls, wildShape })).resolves.toMatchObject({
      wildShapeEnabled: false,
      // Changed on purpose (v0.44): hit points set, from module 0.44.0.
      hitPointsEnabled: false,
      // Changed on purpose (item 67): coins added and taken away, from module 0.49.0.
      coinsEnabled: false,
      coinFeatures: [],
      // Changed on purpose (item 58): other creatures' health, from module 0.50.0.
      healthEnabled: false,
      healthFeatures: [],
    })
  })

  it('is cleared by a hello from module 0.39.0, which says nothing of it', async () => {
    await stored({ rolls, wildShape: TAKING_WILD_SHAPE })
    await expect(
      stored({ rolls, effects: TAKING_EFFECTS }),
    ).resolves.toMatchObject({ wildShapeEnabled: false, effectsEnabled: true })
    await expect(stored(null)).resolves.toMatchObject({
      wildShapeEnabled: false,
      // Changed on purpose (v0.44): hit points set, from module 0.44.0.
      hitPointsEnabled: false,
      // Changed on purpose (item 67): coins added and taken away, from module 0.49.0.
      coinsEnabled: false,
      coinFeatures: [],
      // Changed on purpose (item 58): other creatures' health, from module 0.50.0.
      healthEnabled: false,
      healthFeatures: [],
    })
  })

  it("never takes Wild Shape as one of the rolls, nor a companion's, even where the module's rolls name it", async () => {
    await expect(
      stored({
        rolls: { enabled: true, kinds: ['skill', 'wildShape'], reason: null },
        companions: { kinds: ['skill', 'wildShape'], initiative: 'own' },
        wildShape: TAKING_WILD_SHAPE,
      }),
    ).resolves.toMatchObject({
      rollKinds: ['skill'],
      companionKinds: ['skill'],
      wildShapeEnabled: true,
    })
  })

  it("keeps a form's sheet, sent under the character's own id, as that character's: its roster entry replaced, never one added", async () => {
    prismaMock.campaign.findUnique.mockResolvedValue({
      characters: roster,
      _count: { players: 0 },
    } as any)
    const event = parseGameEvent('character.updated', {
      character: { ...roster[0], sheet: shapedSheet() },
    }) as GameEvent

    await apply(event)

    // The seat never moves: the roster is the same two characters, Thorin's entry his.
    expect(prismaMock.campaign.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: { characters: roster },
    })
    expect(prismaMock.actorSheet.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          campaignActor: { campaignId: 'c1', actorId: 'actor-thorin' },
        },
        update: {
          data: expect.objectContaining({
            ac: 12,
            form: wolfForm(),
            wildShape: wildShapeBlock({ uses: { value: 1, max: 2 } }),
          }),
        },
      }),
    )
  })
})

describe('db/campaign-events, coins added, taken away and handed out, from module 0.49.0', () => {
  const off = { enabled: false, kinds: [], reason: 'off' }

  beforeEach(() => {
    prismaMock.$transaction.mockImplementation((run: any) => run(prismaMock))
  })

  it('keeps the coins switch and whether other coins pay, as the hello is read, with rolls and moves off', async () => {
    await expect(
      stored({
        rolls: off,
        transfers: { ...off, handOut: false, change: false },
        coins: { enabled: true, kinds: ['coins'], reason: null, change: true },
      }),
    ).resolves.toMatchObject({
      rollsEnabled: false,
      transfersEnabled: false,
      transferFeatures: [],
      coinsEnabled: true,
      coinFeatures: ['change'],
      // Changed on purpose (item 58): other creatures' health, from module 0.50.0.
      healthEnabled: false,
      healthFeatures: [],
    })
  })

  it('reads anything but true as unsaid, of coins and of a hand-out alike', async () => {
    await expect(
      stored({
        transfers: {
          enabled: true,
          kinds: ['transfer'],
          reason: null,
          handOut: 'yes',
          change: 1,
        },
        coins: { enabled: true, kinds: ['coins'], reason: null, change: 'on' },
      }),
    ).resolves.toMatchObject({
      transferFeatures: [],
      coinsEnabled: true,
      coinFeatures: [],
      // Changed on purpose (item 58): other creatures' health, from module 0.50.0.
      healthEnabled: false,
      healthFeatures: [],
    })
  })
})

describe('db/campaign-events, journal notes, from module 0.34.0', () => {
  const rolls = { enabled: false, kinds: [], reason: 'off' }
  const KEEPING = {
    enabled: true,
    kinds: ['personal', 'party'],
    reason: null,
    journals: [{ kind: 'personal', actorId: 'actor-thorin' }],
  }

  beforeEach(() => {
    prismaMock.$transaction.mockImplementation((run: any) => run(prismaMock))
    prismaMock.journalBook.findMany.mockResolvedValue([])
  })

  it('keeps that the game keeps journal notes, under any system, with no switch', async () => {
    await expect(stored({ rolls, notes: KEEPING })).resolves.toMatchObject({
      rollsEnabled: false,
      notesEnabled: true,
    })
  })

  it.each([
    ['says it doesn’t', { ...KEEPING, enabled: false }],
    ['names no personal books', { ...KEEPING, kinds: ['party'] }],
    ['says so in junk', { ...KEEPING, enabled: 'yes' }],
    ['says nothing readable', 'on'],
  ])('is off where the module %s', async (_name, notes) => {
    await expect(stored({ rolls, notes })).resolves.toMatchObject({
      notesEnabled: false,
    })
  })

  it('is cleared by a hello from module 0.33.0, which says nothing of them, and reconciles nothing', async () => {
    await stored({ rolls, notes: KEEPING })
    expect(prismaMock.journalBook.findMany).toHaveBeenCalledTimes(1)
    prismaMock.journalBook.findMany.mockClear()

    await expect(stored({ rolls, removals: REMOVING })).resolves.toMatchObject({
      notesEnabled: false,
    })
    expect(prismaMock.journalBook.findMany).not.toHaveBeenCalled()
  })

  describe('orders of a group’s notes, from module 0.35.0', () => {
    const ORDERING = { ...KEEPING, orders: true, changes: true }

    it('keeps that the module takes orders, from its hello, and clears it for one that doesn’t say so', async () => {
      await expect(stored({ rolls, notes: ORDERING })).resolves.toMatchObject({
        notesEnabled: true,
        noteFeatures: ['orders'],
      })
      for (const notes of [
        KEEPING,
        { ...ORDERING, orders: false },
        { ...ORDERING, orders: 'yes' },
        { ...ORDERING, enabled: false },
      ]) {
        await expect(stored({ rolls, notes })).resolves.toMatchObject({
          noteFeatures: [],
        })
      }
      await expect(
        stored({ rolls, removals: REMOVING }),
      ).resolves.toMatchObject({ noteFeatures: [] })
    })

    it('makes every book of the campaign new where what the module does with notes changed, and only then', async () => {
      const held = (noteFeatures: string[]) =>
        prismaMock.campaign.findUnique.mockResolvedValue({
          noteFeatures,
        } as any)

      // Every book's, as Tidy's reconciling bumps only the books it empties.
      const everyBook = {
        where: { campaignId: 'c1' },
        data: { version: { increment: 1 } },
      }
      const bumps = () =>
        prismaMock.journalBook.updateMany.mock.calls.filter(
          ([args]) => JSON.stringify(args) === JSON.stringify(everyBook),
        ).length
      held([])
      await stored({ rolls, notes: ORDERING })
      expect(prismaMock.campaign.findUnique).toHaveBeenCalledWith({
        where: { id: 'c1' },
        select: { noteFeatures: true, tidyActive: true, tidyVersion: true },
      })
      expect(bumps()).toBe(1)

      // Module 0.34.0 again, as when it's rolled back: the orders kept here wait again.
      prismaMock.journalBook.updateMany.mockClear()
      held(['orders'])
      await stored({ rolls, notes: KEEPING })
      expect(bumps()).toBe(1)

      prismaMock.journalBook.updateMany.mockClear()
      held(['orders'])
      await stored({ rolls, notes: ORDERING })
      held([])
      await stored({ rolls, notes: KEEPING })
      expect(bumps()).toBe(0)
    })
  })

  it('reconciles the hello’s books in its transaction: a journal it doesn’t list is gone', async () => {
    prismaMock.journalBook.findMany.mockResolvedValue([
      { id: 'b-thorin', kind: 'personal', actorId: 'thorin' },
      { id: 'b-vex', kind: 'personal', actorId: 'vex' },
    ] as any)

    await apply(
      parseGameEvent('bridge.hello', {
        characters: [
          { id: 'thorin', name: 'Thorin' },
          { id: 'vex', name: 'Vex' },
        ],
        combats: [],
        features: {
          rolls,
          notes: {
            ...KEEPING,
            journals: [{ kind: 'personal', actorId: 'thorin' }],
          },
        },
      }) as GameEvent,
    )

    expect(prismaMock.journalNote.deleteMany.mock.calls).toEqual([
      [{ where: { bookId: 'b-vex' } }],
    ])
  })

  // Module 0.44.0: the Tidy 5e Sheets journals of characters the hello doesn't list as holding
  // one go, and theirs are known, empty, so a first entry is dated; where it says nothing of Tidy,
  // as an older module, every one goes and none is known. And every book is new where Tidy was
  // turned off, for the line its entries then say.
  it.each([
    [
      'those it doesn’t list',
      { active: true, version: '14.4.1', actors: [PARTY.thorin] },
      [PARTY.thorin],
      [PARTY.vex],
    ],
    ['every one where it says nothing of Tidy', undefined, [], []],
  ])(
    'drops the hello’s characters’ Tidy entries: %s',
    async (_name, tidy, kept, known) => {
      await apply(
        parseGameEvent('bridge.hello', {
          characters: [
            { id: PARTY.thorin, name: 'Thorin' },
            { id: PARTY.vex, name: 'Vex' },
          ],
          combats: [],
          features: { rolls, notes: { ...KEEPING, tidy } },
        }) as GameEvent,
      )

      expect(prismaMock.journalTidyEntry.deleteMany).toHaveBeenCalledWith({
        where: {
          book: {
            campaignId: 'c1',
            kind: 'personal',
            actorId: { notIn: kept },
          },
        },
      })
      const made = prismaMock.journalBook.createMany.mock.calls.flatMap(
        ([args]) => (args?.data as { actorId: string }[]).map(b => b.actorId),
      )
      expect(made).toEqual(known)
    },
  )

  it('keeps whether Tidy is active and its version, and makes every book new where they change', async () => {
    const everyBook = {
      where: { campaignId: 'c1' },
      data: { version: { increment: 1 } },
    }
    prismaMock.campaign.findUnique.mockResolvedValue({
      noteFeatures: [],
      tidyActive: true,
      tidyVersion: '13.10.5',
    } as any)

    await expect(
      stored({
        rolls,
        notes: {
          ...KEEPING,
          tidy: { active: false, version: '13.10.5', actors: [] },
        },
      }),
    ).resolves.toMatchObject({ tidyActive: false, tidyVersion: '13.10.5' })
    expect(prismaMock.journalBook.updateMany).toHaveBeenCalledWith(everyBook)

    prismaMock.journalBook.updateMany.mockClear()
    await stored({
      rolls,
      notes: {
        ...KEEPING,
        tidy: { active: true, version: '13.10.5', actors: [] },
      },
    })
    expect(prismaMock.journalBook.updateMany).not.toHaveBeenCalledWith(
      everyBook,
    )
  })

  it('draws a Tidy journal’s entries before its transaction, leaving the campaign’s version alone', async () => {
    prismaMock.campaign.findUnique.mockResolvedValue({
      origin: 'https://my-game.forge-vtt.com',
      characters: [{ id: 'thorin' }],
      groups: [],
    } as any)
    prismaMock.journalBook.upsert.mockResolvedValue({
      id: 'book-1',
      tidySyncedAt: null,
      tidyWithheld: null,
      tidy: [],
    } as any)

    await apply(parseGameEvent('journal.tidy', mockJournalTidy()) as GameEvent)

    const draws = jest.mocked(noteHtml).mock.invocationCallOrder
    expect(draws).toHaveLength(5)
    const began = prismaMock.$transaction.mock.invocationCallOrder[0]
    expect(Math.max(...draws)).toBeLessThan(began)
    expect(prismaMock.journalTidyEntry.createMany).toHaveBeenCalledTimes(1)
    expect(prismaMock.campaign.update).toHaveBeenLastCalledWith({
      where: { id: 'c1' },
      data: expect.not.objectContaining({ version: expect.anything() }),
    })
  })

  it('applies a book as Foundry holds it, leaving the campaign’s version alone', async () => {
    prismaMock.campaign.findUnique.mockResolvedValue({
      origin: 'https://my-game.forge-vtt.com',
      characters: [{ id: 'thorin' }],
      groups: [],
    } as any)
    prismaMock.journalBook.upsert.mockResolvedValue({
      id: 'book-1',
      journalId: null,
      journalName: null,
      withheld: null,
      notes: [],
    } as any)

    await apply(
      parseGameEvent('journal.updated', mockJournalUpdated()) as GameEvent,
    )

    expect(
      prismaMock.journalNote.createMany.mock.calls[0][0]?.data,
    ).toHaveLength(5)
    expect(prismaMock.journalBook.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ version: { increment: 1 } }),
      }),
    )
    expect(prismaMock.campaign.update).toHaveBeenLastCalledWith({
      where: { id: 'c1' },
      data: expect.not.objectContaining({ version: expect.anything() }),
    })
    // It still says the game is connected.
    expect(prismaMock.campaign.update).toHaveBeenLastCalledWith({
      where: { id: 'c1' },
      data: expect.objectContaining({ lastSeenAt: expect.any(Date) }),
    })
  })

  it('draws a book’s notes before its transaction, which a large book’s drawing would outlast', async () => {
    prismaMock.campaign.findUnique.mockResolvedValue({
      origin: 'https://my-game.forge-vtt.com',
      characters: [{ id: 'thorin' }],
      groups: [],
    } as any)
    prismaMock.journalBook.upsert.mockResolvedValue({
      id: 'book-1',
      journalId: null,
      journalName: null,
      withheld: null,
      notes: [],
    } as any)

    await apply(
      parseGameEvent('journal.updated', mockJournalUpdated()) as GameEvent,
    )

    const draws = jest.mocked(noteHtml).mock.invocationCallOrder
    expect(draws).toHaveLength(5)
    // Every note drawn before the transaction began, and none in it.
    const began = prismaMock.$transaction.mock.invocationCallOrder[0]
    expect(Math.max(...draws)).toBeLessThan(began)
    expect(
      (prismaMock.journalNote.createMany.mock.calls[0][0]?.data as any[]).map(
        ({ html }) => html,
      ),
    ).toEqual(jest.mocked(noteHtml).mock.results.map(({ value }) => value))
  })
})

const event = (type: string, data: unknown) =>
  applyCampaignEvent(
    'c1',
    world,
    campaign,
    parseGameEvent(type, data) as GameEvent,
    'session-1',
    SENT,
  )

/** What the hello stored of the campaign. */
const storedHello = () =>
  prismaMock.campaign.update.mock.calls[0][0].data as any

describe('db/campaign-events, companions, from module 0.36.0', () => {
  /** The party, by Foundry ids, as a companion's characters are named. */
  const party = [
    { id: PARTY.thorin, name: 'Thorin' },
    { id: PARTY.vex, name: 'Vex' },
  ]
  const wolf = mockCompanionEntry()
  const imp = mockSummonedEntry()
  /** The campaign, listing the wolf and the imp. */
  const listed = () =>
    prismaMock.campaign.findUnique.mockResolvedValue({
      companions: [wolf, imp],
    } as any)
  /** The wolf's sheet, its Bite described. */
  const wolfSheet = mockCompanionSheet({
    actions: [
      {
        id: 'action',
        label: 'Actions',
        actions: [biteAction({ text: 'b17e0000000001' })],
      },
    ],
  })
  /** The imp's, its biography described. */
  const impSheet = mockCompanionSheet({
    details: {
      about: [],
      personality: [],
      appearance: null,
      xp: null,
      biography: '1a90000000000f',
    },
  })

  /** What a hello from module 0.36.0 says of companions, by default. */
  const companionFeatures = {
    rolls: {
      enabled: true,
      kinds: ['attack', 'damage', 'spend', 'inspiration', 'itemDamage'],
      reason: null,
    },
    companions: {
      kinds: ['attack', 'damage', 'spend', 'inspiration', 'itemDamage', 'fly'],
      initiative: 'after',
    },
  }
  /** A hello whose sheets follow it. */
  const apart = { sheetsApart: true }

  /** A hello from module 0.36.0 with these companions and what it says of them. */
  const hello = (
    companions: unknown[] | undefined,
    features: unknown = companionFeatures,
    fields: object = apart,
  ) =>
    applyCampaignEvent(
      'c1',
      world,
      campaign,
      parseGameEvent('bridge.hello', {
        characters: party,
        combats: [],
        ...(companions && { companions }),
        features,
        ...fields,
      }) as GameEvent,
      'session-1',
      SENT,
    )

  beforeEach(() => {
    prismaMock.$transaction.mockImplementation((run: any) => run(prismaMock))
    prismaMock.actorSheet.findMany.mockResolvedValue([])
    prismaMock.groupSheet.findMany.mockResolvedValue([])
  })

  it('keeps the hello’s companions as listed, the kinds a companion’s rolls may be, and how they enter initiative', async () => {
    await hello([wolf, imp])

    const data = storedHello()
    expect(data.companions).toEqual([wolf, imp])
    // Never a kind a companion's roll never is, nor one this app doesn't know.
    expect(data.companionKinds).toEqual(['attack', 'damage', 'itemDamage'])
    expect(data.companionInitiative).toBe('after')
    // Never a character.
    expect(data.characters).toEqual(party)
  })

  it('keeps its own roll where the hello says so, or says anything else', async () => {
    for (const initiative of ['own', 'later']) {
      prismaMock.campaign.update.mockClear()
      await hello([wolf], {
        rolls: { enabled: true, kinds: ['attack'], reason: null },
        companions: { kinds: ['attack'], initiative },
      })
      expect(storedHello().companionInitiative).toBe('own')
    }
  })

  it('keeps End Turn among the rolls the game takes, and never among a companion’s, whatever the module lists', async () => {
    await hello([wolf], {
      rolls: {
        enabled: true,
        kinds: ['attack', 'endConcentration', 'endTurn'],
        reason: null,
      },
      companions: {
        kinds: ['attack', 'endConcentration', 'endTurn'],
        initiative: 'own',
      },
    })

    const data = storedHello()
    expect(data.rollKinds).toEqual(['attack', 'endConcentration', 'endTurn'])
    // A companion's turn is ended from its character's page, by the character's.
    expect(data.companionKinds).toEqual(['attack', 'endConcentration'])
  })

  it('keeps Undo of an End Turn among the rolls the game takes, after End Turn, and never among a companion’s', async () => {
    await hello([wolf], {
      rolls: {
        enabled: true,
        kinds: ['attack', 'endConcentration', 'endTurn', 'undoEndTurn'],
        reason: null,
      },
      companions: {
        kinds: ['attack', 'endTurn', 'undoEndTurn'],
        initiative: 'own',
      },
    })

    const data = storedHello()
    expect(data.rollKinds).toEqual([
      'attack',
      'endConcentration',
      'endTurn',
      'undoEndTurn',
    ])
    // A companion's turn is taken back from its character's page, by the character's.
    expect(data.companionKinds).toEqual(['attack'])
  })

  it('keeps a spell slot spent or restored among the rolls the game takes, from module 0.42.1, right after Heroic Inspiration, and never among a companion’s', async () => {
    await hello([wolf], {
      rolls: {
        enabled: true,
        kinds: ['attack', 'spend', 'inspiration', 'spellSlot', 'textRoll'],
        reason: null,
      },
      companions: {
        kinds: ['attack', 'spend', 'spellSlot'],
        initiative: 'own',
      },
    })

    const data = storedHello()
    expect(data.rollKinds).toEqual([
      'attack',
      'spend',
      'inspiration',
      'spellSlot',
      'textRoll',
    ])
    // An NPC's slots are changed in Foundry, whatever the module lists.
    expect(data.companionKinds).toEqual(['attack'])
  })

  it('keeps a spell prepared or unprepared among the rolls the game takes, from module 0.42.1, right after the charge kinds, and never among a companion’s', async () => {
    // No spell slots among them: preparing holds with the spell slots taken out.
    await hello([wolf], {
      rolls: {
        enabled: true,
        kinds: ['attack', 'spend', 'inspiration', 'prepare', 'textRoll'],
        reason: null,
      },
      companions: {
        kinds: ['attack', 'prepare'],
        initiative: 'own',
      },
    })

    const data = storedHello()
    expect(data.rollKinds).toEqual([
      'attack',
      'spend',
      'inspiration',
      'prepare',
      'textRoll',
    ])
    // An NPC's spells are prepared already, whatever the module lists.
    expect(data.companionKinds).toEqual(['attack'])
  })

  it('never takes a companion as a character, even one listed under a character’s id', async () => {
    const thorin = { ...wolf, key: PARTY.thorin, actorId: PARTY.thorin }
    await hello([thorin])

    expect(storedHello().characters).toEqual(party)
    expect(storedHello().companions).toEqual([thorin])
    expect(prismaMock.actorSheet.upsert).not.toHaveBeenCalled()
  })

  it.each([
    ['whose sheets follow it', { sheetsApart: true }],
    ['from a module before 0.22.0, its sheets in it', {}],
  ])(
    'drops the sheets of companions a hello %s no longer lists',
    async (_, fields) => {
      prismaMock.sheetText.count.mockResolvedValue(0)
      await hello([wolf], undefined, fields)

      expect(prismaMock.companionSheet.deleteMany).toHaveBeenCalledWith({
        where: { campaignId: 'c1', key: { notIn: ['wolfBrakka'] } },
      })
    },
  )

  // Module 0.51.0 (item 18, the critic's C1): the hello is built before the module knows this
  // app, so beside `companions`, the active scene's, it lists those on every scene; this app keeps
  // that list, and those companions' sheets, at every Gamemaster's page load. A hello without it
  // keeps `companions`, as the tests above have it.
  it('keeps the companions on every scene a hello from module 0.51.0 lists, with their sheets, and says so for Help', async () => {
    const everywhere = [
      { ...wolf, away: false },
      { ...imp, away: true },
    ]
    await hello(
      [wolf],
      {
        ...companionFeatures,
        companions: { ...companionFeatures.companions, away: true },
      },
      { ...apart, companionsEverywhere: everywhere },
    )

    expect(storedHello().companions).toEqual(everywhere)
    expect(storedHello().companionsAway).toBe(true)
    expect(prismaMock.companionSheet.deleteMany).toHaveBeenCalledWith({
      where: { campaignId: 'c1', key: { notIn: [wolf.key, imp.key] } },
    })
  })

  // Module 0.54.0 (item 98): beside them it lists the companions as an app that says
  // `companions: 4` is listed them, the Gamemaster's constant ones among them; this app keeps that
  // list over the other two, and says so for Help. A hello without it keeps `companionsEverywhere`.
  it('keeps the companions a hello from module 0.54.0 lists with the constant ones, over those on every scene, and says so for Help', async () => {
    const steel = {
      ...mockCompanionEntry(),
      key: 'steelDef',
      kind: 'constant' as const,
      name: 'Steel Defender',
      away: false,
      placed: false,
    }
    const constant = [{ ...wolf, away: false }, steel]
    await hello(
      [wolf],
      {
        ...companionFeatures,
        companions: {
          ...companionFeatures.companions,
          away: true,
          constant: true,
        },
      },
      {
        ...apart,
        companionsEverywhere: [{ ...wolf, away: false }],
        companionsConstant: constant,
      },
    )

    expect(storedHello().companions).toEqual(constant)
    expect(storedHello().companionsConstant).toBe(true)
  })

  // Under another system than D&D Fifth Edition the module draws no Companions tab, so Help says
  // nothing of constant companions, as the hello's own system says.
  it('says none for Help from a hello under another system, though its module lists constant companions', async () => {
    await hello(
      [wolf],
      {
        ...companionFeatures,
        companions: {
          ...companionFeatures.companions,
          away: true,
          constant: true,
        },
      },
      {
        ...apart,
        companionsConstant: [{ ...wolf, away: false }],
        system: {
          id: 'pf2e',
          title: 'Pathfinder Second Edition',
          version: '7.0.0',
        },
      },
    )

    expect(storedHello().companionsConstant).toBe(false)
  })

  it('keeps the companions on every scene from a hello that lists no constant ones, and says none for Help', async () => {
    const everywhere = [{ ...wolf, away: false }]
    await hello(
      [wolf],
      {
        ...companionFeatures,
        companions: { ...companionFeatures.companions, away: true },
      },
      { ...apart, companionsEverywhere: everywhere },
    )

    expect(storedHello().companions).toEqual(everywhere)
    expect(storedHello().companionsConstant).toBe(false)
  })

  it.each([
    ['whose sheets follow it', { sheetsApart: true }],
    ['from a module before 0.22.0, its sheets in it', {}],
  ])(
    'keeps the descriptions of the companions’ sheets it keeps, and only theirs, by a hello %s',
    async (_, fields) => {
      // As the database holds them: the imp's sheet goes once the hello drops it.
      let held = [{ data: wolfSheet }, { data: impSheet }]
      prismaMock.companionSheet.deleteMany.mockImplementation((async () => {
        held = held.filter(({ data }) => data === wolfSheet)
        return { count: 1 }
      }) as any)
      prismaMock.companionSheet.findMany.mockImplementation(
        (async () => held) as any,
      )
      prismaMock.sheetText.count.mockResolvedValue(1)

      await hello([wolf], undefined, fields)

      const { hash } = prismaMock.sheetText.deleteMany.mock.calls[0][0]!
        .where as { hash: { notIn: string[] } }
      expect(hash.notIn).toContain('b17e0000000001')
      expect(hash.notIn).not.toContain('1a90000000000f')
    },
  )

  it('clears companions, their kinds and their sheets by a hello from module 0.35.0, and their initiative back to their own roll', async () => {
    await hello(undefined, {
      rolls: { enabled: true, kinds: ['attack'], reason: null },
    })

    const data = storedHello()
    expect(data.companions).toEqual([])
    expect(data.companionKinds).toEqual([])
    expect(data.companionInitiative).toBe('own')
    expect(prismaMock.companionSheet.deleteMany).toHaveBeenCalledWith({
      where: { campaignId: 'c1', key: { notIn: [] } },
    })
  })

  it('replaces the companions by companions.listed, dropping the sheets of those it no longer lists, and moves the version', async () => {
    await expect(
      event('companions.listed', { companions: [imp] }),
    ).resolves.toEqual({ lacksTexts: false })

    expect(prismaMock.campaign.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: { companions: [imp] },
    })
    expect(prismaMock.companionSheet.deleteMany).toHaveBeenCalledWith({
      where: { campaignId: 'c1', key: { notIn: [imp.key] } },
    })
    expect(prismaMock.campaign.update).toHaveBeenLastCalledWith({
      where: { id: 'c1' },
      data: expect.objectContaining({ version: { increment: 1 } }),
    })
  })

  describe('companion.updated', () => {
    it('leaves a companion not listed alone', async () => {
      prismaMock.campaign.findUnique.mockResolvedValue({
        companions: [imp],
      } as any)

      await expect(
        event('companion.updated', { companion: wolf, sheet: wolfSheet }),
      ).resolves.toEqual({ lacksTexts: false })

      expect(prismaMock.companionSheet.upsert).not.toHaveBeenCalled()
      expect(prismaMock.companionSheet.deleteMany).not.toHaveBeenCalled()
      expect(prismaMock.campaign.update).toHaveBeenCalledTimes(1)
      expect(
        prismaMock.campaign.update.mock.calls[0][0].data,
      ).not.toHaveProperty('companions')
    })

    it('keeps a listed companion’s sheet apart, replacing its entry, and moves the version', async () => {
      listed()
      prismaMock.sheetText.count.mockResolvedValue(1)
      const renamed = { ...wolf, name: 'Brakka', img: null }

      await expect(
        event('companion.updated', { companion: renamed, sheet: wolfSheet }),
      ).resolves.toEqual({ lacksTexts: false })

      expect(prismaMock.campaign.update).toHaveBeenCalledWith({
        where: { id: 'c1' },
        data: { companions: [renamed, imp] },
      })
      expect(prismaMock.companionSheet.upsert).toHaveBeenCalledWith({
        where: { campaignCompanion: { campaignId: 'c1', key: 'wolfBrakka' } },
        create: { campaignId: 'c1', key: 'wolfBrakka', data: wolfSheet },
        update: { data: wolfSheet },
      })
      expect(prismaMock.actorSheet.upsert).not.toHaveBeenCalled()
      expect(prismaMock.campaign.update).toHaveBeenLastCalledWith({
        where: { id: 'c1' },
        data: expect.objectContaining({ version: { increment: 1 } }),
      })
    })

    it('drops a listed companion’s sheet sent as none, keeping why it was withheld', async () => {
      listed()
      const withheld = {
        ...wolf,
        sheetWithheld: {
          reason: 'tooLarge',
          bytes: 5_000_000,
          limit: 4_000_000,
        },
      }

      await event('companion.updated', { companion: withheld, sheet: null })

      expect(prismaMock.campaign.update).toHaveBeenCalledWith({
        where: { id: 'c1' },
        data: { companions: [withheld, imp] },
      })
      expect(prismaMock.companionSheet.deleteMany).toHaveBeenCalledWith({
        where: { campaignId: 'c1', key: 'wolfBrakka' },
      })
      expect(prismaMock.companionSheet.upsert).not.toHaveBeenCalled()
    })

    it('asks for the hello again where a description its sheet refers to is missing', async () => {
      listed()
      prismaMock.sheetText.count.mockResolvedValue(0)

      await expect(
        event('companion.updated', { companion: wolf, sheet: wolfSheet }),
      ).resolves.toEqual({ lacksTexts: true })
      expect(prismaMock.sheetText.count).toHaveBeenCalledWith({
        where: { campaignId: 'c1', hash: { in: ['b17e0000000001'] } },
      })
    })
  })
})
