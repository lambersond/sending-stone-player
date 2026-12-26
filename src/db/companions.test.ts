import {
  companionRollSeat,
  companionSeat,
  getCompanionStatus,
  getCompanionText,
  getCompanionView,
} from './companions'
import { playerSeat } from './seats'
import { heldIceKnife, tableIceKnife } from '@/mocks/dice-asks'
import {
  combat,
  combatant,
  mockCompanionEntry,
  mockCompanionSheet,
  mockSummonedEntry,
  PARTY,
} from '@/mocks/sending-stone'
import { companionRoster } from '@/utils/companions'
import { toTableSheet } from '@/utils/table-view'
import { prismaMock } from '@/utils/test-utils-node'
import type { SheetSeat } from '@/types/character'
import type { CompanionEntry } from '@/types/sending-stone'

// A character's companions, from module 0.36.0: the seat at one, its view, its status and its
// descriptions.

const ORIGIN = 'https://my-game.forge-vtt.com'

/** Thorin's player at his sheet. */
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
/** Vex's player at hers. */
const vex = playerSeat(
  {
    id: 'char-2',
    name: 'Vex',
    gameUrl: ORIGIN,
    campaignTitle: 'The Frost Road',
    campaignId: 'c1',
    actorId: PARTY.vex,
  },
  'user-2',
)
/** The campaign's Gamemaster at Thorin's sheet. */
const gm: SheetSeat = {
  name: 'Thorin',
  gameUrl: ORIGIN,
  campaignTitle: 'The Frost Road',
  campaignId: 'c1',
  actorId: PARTY.thorin,
  role: 'gm',
  userId: 'gm-1',
  characterId: null,
}

const wolf = mockCompanionEntry()
const imp = mockSummonedEntry()
/** A wolf Thorin's and Vex's players both own, Vex's listed first. */
const shared = mockCompanionEntry({
  key: 'wolfShared',
  actorId: 'wolfShared',
  name: 'Grey',
  of: [PARTY.vex, PARTY.thorin],
})

/** The campaign as held, its companions listed. */
const listing = (companions: unknown[] = [wolf, imp]) =>
  prismaMock.campaign.findUnique.mockResolvedValue({ companions } as any)

/** The seat at a companion, as its route resolves it. */
const seatAt = async (seat: SheetSeat, key: string) => {
  listing([wolf, imp, shared])
  const at = await companionSeat(seat, key)
  prismaMock.campaign.findUnique.mockReset()
  return at!
}

const UPDATED = new Date('2026-10-23T12:00:00.000Z')
const recently = () => new Date(Date.now() - 5000)

/** The campaign as a companion's view reads it. */
const held = (fields: object = {}) =>
  prismaMock.campaign.findUnique.mockResolvedValue({
    version: 7,
    lastSeenAt: recently(),
    origin: ORIGIN,
    characters: [
      { id: PARTY.thorin, name: 'Thorin', manualDice: true },
      { id: PARTY.vex, name: 'Vex' },
    ],
    companions: [wolf, imp, shared],
    companionKinds: ['attack', 'damage', 'use', 'initiative', 'itemDamage'],
    companionInitiative: 'own',
    rollsEnabled: true,
    rollKinds: [
      'skill',
      'attack',
      'damage',
      'use',
      'initiative',
      'inspiration',
    ],
    rollFeatures: ['modifiers', 'prompts', 'manualDice'],
    bridgePolledAt: recently(),
    transfersEnabled: false,
    removalsEnabled: false,
    ...fields,
  } as any)

/** A fight with Thorin, the wolf, the imp and a goblin. */
const fight = (fields: object = {}) =>
  combat({
    combatants: [
      combatant({
        id: 'c-thorin',
        name: 'Thorin',
        character: PARTY.thorin,
        initiative: 18,
        hp: { value: 30, max: 44, temp: 0 },
      }),
      combatant({
        id: 'c-wolf',
        name: 'Wolf',
        companion: 'wolfBrakka',
        playerOwned: true,
        initiative: null,
        hp: { value: 11, max: 11, temp: 0 },
      }),
      combatant({
        id: 'c-imp',
        name: 'Imp',
        companion: 'sceneFrost-tokenImp',
        initiative: 12,
        hp: { value: 10, max: 10, temp: 0 },
      }),
      combatant({
        id: 'c-goblin',
        name: 'Goblin',
        initiative: 9,
        hp: { value: 7, max: 7, temp: 0 },
      }),
    ],
    ...fields,
  })

beforeEach(() => {
  prismaMock.campaign.findUnique.mockReset()
  prismaMock.combat.findMany.mockResolvedValue([])
  prismaMock.companionSheet.findUnique.mockResolvedValue(null)
  prismaMock.rollRequest.findMany.mockResolvedValue([])
})

const described = (entry: CompanionEntry = wolf) =>
  mockCompanionSheet({
    details: {
      about: [],
      personality: [],
      appearance: null,
      xp: null,
      biography: entry === wolf ? 'b17e0000000001' : '1a90000000000f',
    },
  })

/** A save the game asks of the wolf, filed under its key, as held. */
const wolfPrompt = (fields: object = {}) => ({
  promptId: 'msg1-wolfBrakka',
  data: {
    type: 'save',
    abilities: ['dex'],
    dc: 13,
    label: 'Burning Hands',
    messageId: 'msg1',
  },
  expiresAt: new Date(Date.now() + 60_000),
  closedAt: null,
  closedReason: null,
  ...fields,
})

describe('db/companions', () => {
  describe('companionRoster', () => {
    it('reads the companions held, dropping what it can’t', () => {
      expect(
        companionRoster([
          wolf,
          { ...wolf, key: 'a.b' },
          { ...wolf, of: [] },
          { ...wolf, of: [7] },
          { ...wolf, kind: 'pet' },
          { ...wolf, name: null },
          null,
          'wolf',
          imp,
        ]),
      ).toEqual([wolf, imp])
      expect(companionRoster(undefined)).toEqual([])
      expect(companionRoster({ wolf })).toEqual([])
    })
  })

  describe('companionSeat', () => {
    it("seats the player at their character's companion, as the companion, their character's player", async () => {
      listing()

      await expect(companionSeat(thorin, 'wolfBrakka')).resolves.toEqual({
        ...thorin,
        actorId: 'wolfBrakka',
        name: 'Wolf',
        companion: { of: PARTY.thorin, entry: wolf },
      })
      expect(prismaMock.campaign.findUnique).toHaveBeenCalledWith({
        where: { id: 'c1' },
        select: { companions: true },
      })
      // A token's creature, by its key.
      await expect(
        companionSeat(thorin, 'sceneFrost-tokenImp'),
      ).resolves.toMatchObject({
        actorId: 'sceneFrost-tokenImp',
        characterId: 'char-1',
        companion: { of: PARTY.thorin, entry: imp },
      })
    })

    it("seats no one at another player's character's companion", async () => {
      listing()

      await expect(companionSeat(vex, 'wolfBrakka')).resolves.toBeUndefined()
    })

    it('seats no one at a companion not listed, or by a key that can’t be one, without looking', async () => {
      listing([imp])
      await expect(companionSeat(thorin, 'wolfBrakka')).resolves.toBeUndefined()

      prismaMock.campaign.findUnique.mockClear()
      for (const key of ['wolf.brakka', 'a-b-c', '', 'w'.repeat(65)]) {
        await expect(companionSeat(thorin, key)).resolves.toBeUndefined()
      }
      expect(prismaMock.campaign.findUnique).not.toHaveBeenCalled()
    })

    it("seats the Gamemaster at a character's companion, as theirs, with no character of their own", async () => {
      listing()

      await expect(companionSeat(gm, 'wolfBrakka')).resolves.toEqual({
        ...gm,
        actorId: 'wolfBrakka',
        name: 'Wolf',
        companion: { of: PARTY.thorin, entry: wolf },
      })
    })

    it('never nests a seat at a companion', async () => {
      listing()
      const at = await companionSeat(thorin, 'wolfBrakka')
      prismaMock.campaign.findUnique.mockClear()

      await expect(companionSeat(at!, 'wolfBrakka')).resolves.toBeUndefined()
      expect(prismaMock.campaign.findUnique).not.toHaveBeenCalled()
    })

    it('seats each player owning a shared one at it, as their own character’s', async () => {
      listing([shared])

      await expect(companionSeat(vex, 'wolfShared')).resolves.toMatchObject({
        companion: { of: PARTY.vex },
      })
      await expect(companionSeat(thorin, 'wolfShared')).resolves.toMatchObject({
        companion: { of: PARTY.thorin },
      })
    })
  })

  describe('companionRollSeat', () => {
    it('follows the rolls sent for a companion from the character’s seat, listed now or not', () => {
      expect(companionRollSeat(thorin, 'wolfBrakka')).toEqual({
        role: 'player',
        userId: 'user-1',
        campaignId: 'c1',
        actorId: 'wolfBrakka',
        characterId: 'char-1',
        companion: { of: PARTY.thorin },
      })
      expect(companionRollSeat(gm, 'sceneFrost-tokenImp')).toEqual({
        role: 'gm',
        userId: 'gm-1',
        campaignId: 'c1',
        actorId: 'sceneFrost-tokenImp',
        characterId: null,
        companion: { of: PARTY.thorin },
      })
      // The stored list isn't read: what's served at it is the seat's own rolls for that key.
      expect(prismaMock.campaign.findUnique).not.toHaveBeenCalled()
    })

    it('is nothing for a key that can’t be a companion’s, or a seat at a companion already', async () => {
      expect(companionRollSeat(thorin, 'wolf.brakka')).toBeUndefined()
      expect(companionRollSeat(thorin, '')).toBeUndefined()
      expect(
        companionRollSeat({ ...thorin, actorId: null }, 'wolfBrakka'),
      ).toBeUndefined()
      const at = await seatAt(thorin, 'wolfBrakka')
      expect(companionRollSeat(at, 'wolfBrakka')).toBeUndefined()
    })
  })

  describe('getCompanionView', () => {
    it('gives the companion’s sheet, its kinds of roll as its campaign takes them, and no asks', async () => {
      const seat = await seatAt(thorin, 'wolfBrakka')
      held()
      prismaMock.companionSheet.findUnique.mockResolvedValue({
        data: mockCompanionSheet(),
        updatedAt: UPDATED,
      } as any)

      const view = await getCompanionView(seat)

      expect(view).toMatchObject({
        version: 7,
        live: true,
        connected: true,
        companion: {
          key: 'wolfBrakka',
          name: 'Wolf',
          kind: 'owned',
          portrait: `${ORIGIN}/worlds/frost-road/wolf.webp`,
        },
        sheet: toTableSheet(mockCompanionSheet(), ORIGIN),
        sheetVersion: UPDATED.toISOString(),
        // Of those the game takes from the character's player, only a companion's.
        rollsToTable: ['initiative', 'attack', 'use', 'damage'],
        // Changed on purpose (round 0.41.0 §8.3): what the game asks is asked of no companion
        // before module 0.41.0, which says `companionPrompts`.
        rollFeatures: ['modifiers', 'manualDice'],
        initiative: { mode: 'own' },
      })
      expect(view).not.toHaveProperty('prompts')
      expect(prismaMock.rollPrompt.findMany).not.toHaveBeenCalled()
      expect(prismaMock.companionSheet.findUnique).toHaveBeenCalledWith({
        where: { campaignCompanion: { campaignId: 'c1', key: 'wolfBrakka' } },
        select: { data: true, updatedAt: true },
      })
      expect(prismaMock.actorSheet.findUnique).not.toHaveBeenCalled()
      expect(prismaMock.campaign.findUnique).toHaveBeenCalledWith({
        where: { id: 'c1' },
        select: {
          version: true,
          lastSeenAt: true,
          origin: true,
          characters: true,
          companions: true,
          companionKinds: true,
          companionInitiative: true,
          // Changed on purpose (v0.44): whether its player may set its hit points.
          hitPointsEnabled: true,
          rollsEnabled: true,
          rollKinds: true,
          rollFeatures: true,
          bridgePolledAt: true,
          transfersEnabled: true,
          removalsEnabled: true,
          // Changed on purpose (item 36): whether its module takes initiative from the app into
          // any begun encounter, by its version.
          initiativeAnywhere: true,
        },
      })
    })

    describe('the saves the game asks of it, from module 0.41.0', () => {
      const asking = {
        rollFeatures: [
          'modifiers',
          'prompts',
          'manualDice',
          'companionPrompts',
        ],
      }

      it('gives them by its key, as a character’s view has its own, never its character’s', async () => {
        const seat = await seatAt(thorin, 'wolfBrakka')
        held(asking)
        const waiting = wolfPrompt()
        prismaMock.rollPrompt.findMany.mockResolvedValue([waiting] as any)

        const view = await getCompanionView(seat)
        // Changed on purpose (round 0.41.0 §8.3): 'prompts' kept where the game asks companions.
        expect(view.rollFeatures).toEqual([
          'modifiers',
          'prompts',
          'manualDice',
          'companionPrompts',
        ])
        expect(view.prompts).toEqual([
          {
            id: 'msg1-wolfBrakka',
            type: 'save',
            abilities: ['dex'],
            dc: 13,
            label: 'Burning Hands',
            expiresAt: waiting.expiresAt.toISOString(),
          },
        ])
        const [[query]] = prismaMock.rollPrompt.findMany.mock.calls as any
        expect(query.where).toMatchObject({
          campaignId: 'c1',
          actorId: 'wolfBrakka',
        })
        expect(query.where.actorId).not.toBe(PARTY.thorin)
      })

      it("gives them at the Gamemaster's seat of the character too, where their rolls are made", async () => {
        const gmAt = await seatAt(gm, 'wolfBrakka')
        held({ rollFeatures: [...asking.rollFeatures, 'gmRolls'] })
        prismaMock.rollPrompt.findMany.mockResolvedValue([wolfPrompt()] as any)

        const view = await getCompanionView(gmAt)
        expect(view.prompts).toHaveLength(1)
        expect(view.rollFeatures).toContain('prompts')
      })

      it('gives none where the game asks players for nothing, nor once it’s no longer listed', async () => {
        const seat = await seatAt(thorin, 'wolfBrakka')
        held({ rollFeatures: ['modifiers', 'companionPrompts'] })
        expect(await getCompanionView(seat)).not.toHaveProperty('prompts')

        held({ ...asking, companions: [imp] })
        expect(await getCompanionView(seat)).not.toHaveProperty('prompts')
        expect(prismaMock.rollPrompt.findMany).not.toHaveBeenCalled()
      })

      it('says so in what tells its pane whether anything changed', async () => {
        const seat = await seatAt(thorin, 'wolfBrakka')
        held(asking)
        await expect(getCompanionStatus(seat)).resolves.toMatchObject({
          rollFeatures: [
            'modifiers',
            'prompts',
            'manualDice',
            'companionPrompts',
          ],
        })
      })
    })

    it('gives the dice the game asks of its character’s player for its own typed rolls’ runs, from module 0.44.0, never its character’s', async () => {
      const seat = await seatAt({ ...thorin, manualDice: true }, 'wolfBrakka')
      held({
        rollKinds: ['attack', 'damage', 'dice'],
        companionKinds: ['attack', 'damage', 'dice'],
      })
      const ask = heldIceKnife({
        actorId: 'wolfBrakka',
        ofActorId: PARTY.thorin,
        expiresAt: new Date(Date.now() + 40_000),
      })
      prismaMock.diceAsk.findMany.mockResolvedValue([ask] as any)

      const view = await getCompanionView(seat)
      expect(view.diceAsks).toEqual([
        tableIceKnife({ expiresAt: ask.expiresAt.toISOString() }),
      ])
      const [[query]] = prismaMock.diceAsk.findMany.mock.calls as any
      expect(query.where).toMatchObject({
        campaignId: 'c1',
        actorId: 'wolfBrakka',
        ofActorId: PARTY.thorin,
      })
    })

    it('leaves out a sheet the pane has', async () => {
      const seat = await seatAt(thorin, 'wolfBrakka')
      held()
      prismaMock.companionSheet.findUnique.mockResolvedValue({
        data: mockCompanionSheet(),
        updatedAt: UPDATED,
      } as any)

      const view = await getCompanionView(seat, {
        sheetVersion: UPDATED.toISOString(),
      })
      expect(view).not.toHaveProperty('sheet')
      expect(view.sheetVersion).toBe(UPDATED.toISOString())
    })

    it('says why its sheet was held back', async () => {
      const big = {
        ...wolf,
        sheetWithheld: {
          reason: 'tooLarge',
          bytes: 5_000_000,
          limit: 4_000_000,
        },
      }
      const seat = await seatAt(thorin, 'wolfBrakka')
      held({ companions: [big] })

      await expect(getCompanionView(seat)).resolves.toMatchObject({
        sheetWithheld: {
          reason: 'tooLarge',
          bytes: 5_000_000,
          limit: 4_000_000,
        },
      })
    })

    // Module 0.51.0 (item 18): whether it's on another scene, as the module lists it now, never as
    // the seat found it; said only where true.
    it.each([
      [true, true],
      [false, undefined],
      [undefined, undefined],
    ])(
      'says it is away, listed now with away %p, as %p',
      async (away, shown) => {
        const seat = await seatAt(thorin, 'wolfBrakka')
        held({
          companions: [{ ...wolf, ...(away !== undefined && { away }) }, imp],
        })

        const view = await getCompanionView(seat)
        expect(view.connected).toBe(true)
        expect(view.companion?.away).toBe(shown)
        expect(Object.hasOwn(view.companion ?? {}, 'away')).toBe(shown === true)
      },
    )

    // Module 0.54.0 (item 98): a constant companion with no token on any scene, as the module lists
    // it now; said only where it's constant and unplaced.
    it.each([
      ['constant', false, true],
      ['constant', true, undefined],
      ['constant', undefined, undefined],
      ['owned', false, undefined],
    ] as const)(
      'says a %p companion listed with placed %p is unplaced: %p',
      async (kind, placed, shown) => {
        const seat = await seatAt(thorin, 'wolfBrakka')
        held({
          companions: [
            { ...wolf, kind, ...(placed !== undefined && { placed }) },
            imp,
          ],
        })

        const view = await getCompanionView(seat)
        expect(view.companion?.unplaced).toBe(shown)
        expect(Object.hasOwn(view.companion ?? {}, 'unplaced')).toBe(
          shown === true,
        )
      },
    )

    it('offers nothing to roll once the module no longer lists it as the character’s', async () => {
      const seat = await seatAt(thorin, 'wolfBrakka')
      held({ companions: [imp] })

      const view = await getCompanionView(seat)
      expect(view.connected).toBe(false)
      expect(view.rollsToTable).toEqual([])
      expect(view.rollFeatures).toEqual([])
      // Its last entry still names it.
      expect(view.companion?.name).toBe('Wolf')
    })

    it('shows the fight from the companion: its own combatant the seat’s, its character the party’s and the player’s', async () => {
      const seat = await seatAt(thorin, 'wolfBrakka')
      held()
      prismaMock.combat.findMany.mockResolvedValue([{ data: fight() }] as any)

      const { combat: shown } = await getCompanionView(seat)
      const byId = new Map(shown?.combatants.map(each => [each.id, each]))
      expect(byId.get('c-wolf')).toMatchObject({
        side: 'me',
        companion: 'wolfBrakka',
        hp: { value: 11, max: 11, temp: 0 },
      })
      expect(byId.get('c-wolf')).not.toHaveProperty('yours')
      expect(byId.get('c-thorin')).toMatchObject({
        side: 'party',
        yours: true,
        hp: { value: 30, max: 44, temp: 0 },
      })
      expect(byId.get('c-imp')).toMatchObject({
        side: 'party',
        yours: true,
        companion: 'sceneFrost-tokenImp',
      })
      expect(byId.get('c-goblin')).toMatchObject({ side: 'other' })
      expect(byId.get('c-goblin')?.hp).toBeUndefined()
    })

    it('shows the player the Gamemaster’s rolls as the companion, never as the character', async () => {
      const seat = await seatAt(thorin, 'wolfBrakka')
      held()

      await getCompanionView(seat)

      expect(prismaMock.rollRequest.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            campaignId: 'c1',
            actorId: 'wolfBrakka',
            role: 'gm',
          }),
        }),
      )
    })

    it("types in the companion's dice as its character's are, for its player only", async () => {
      const seat = await seatAt({ ...thorin, manualDice: true }, 'wolfBrakka')
      held()
      await expect(getCompanionView(seat)).resolves.toMatchObject({
        manualDice: { offered: true, on: true },
      })

      // Vex's character may not type hers.
      const hers = await seatAt(vex, 'wolfShared')
      held()
      await expect(getCompanionView(hers)).resolves.toMatchObject({
        manualDice: { offered: false, on: false },
      })

      const gmAt = await seatAt(gm, 'wolfBrakka')
      held()
      const view = await getCompanionView(gmAt)
      expect(view).not.toHaveProperty('manualDice')
      // The game makes no Gamemaster's rolls as a character: theirs stay here until it's updated.
      expect(view.gm).toEqual({ rolls: 'update' })
    })

    it.each([
      ['isn’t', false, { mode: 'after' }],
      ['is', true, { mode: 'after', after: 'Thorin' }],
    ])(
      'reads its own encounter under way, not the one ranked first; its character %s in it (item 36)',
      async (_, joined, initiative) => {
        const seat = await seatAt(thorin, 'wolfBrakka')
        held({ companionInitiative: 'after' })
        const arena = fight()
        arena.combatants = arena.combatants.filter(({ id }) => id !== 'c-wolf')
        const den = fight({
          id: 'den',
          combatants: fight().combatants.filter(
            ({ id }) => id === 'c-wolf' || (joined && id === 'c-thorin'),
          ),
        })
        prismaMock.combat.findMany.mockResolvedValue([
          { data: arena },
          { data: den },
        ] as any)

        const view = await getCompanionView(seat)
        expect(view.combat?.id).toBe('den')
        // Its module older than 0.51.0 (no `initiativeAnywhere`): the arena is the campaign's.
        expect(view.combat?.takesInitiative).toBe(false)
        expect(view.initiative).toEqual(initiative)
      },
    )

    describe('how it enters initiative', () => {
      it('rolls its own, as its campaign has it by default', async () => {
        const seat = await seatAt(thorin, 'wolfBrakka')
        held()
        prismaMock.combat.findMany.mockResolvedValue([{ data: fight() }] as any)

        await expect(getCompanionView(seat)).resolves.toMatchObject({
          initiative: { mode: 'own' },
        })
      })

      it('acts right after its character, named, while the character is in the fight', async () => {
        const seat = await seatAt(thorin, 'wolfBrakka')
        held({ companionInitiative: 'after' })
        prismaMock.combat.findMany.mockResolvedValue([{ data: fight() }] as any)

        await expect(getCompanionView(seat)).resolves.toMatchObject({
          initiative: { mode: 'after', after: 'Thorin' },
        })
      })

      it('names no one while its character isn’t in the fight', async () => {
        const seat = await seatAt(thorin, 'wolfBrakka')
        held({ companionInitiative: 'after' })
        const without = fight()
        without.combatants = without.combatants.filter(
          ({ character }) => character !== PARTY.thorin,
        )
        prismaMock.combat.findMany.mockResolvedValue([{ data: without }] as any)

        const { initiative } = await getCompanionView(seat)
        expect(initiative).toEqual({ mode: 'after' })
      })

      it('follows the first of a shared one’s characters that has an initiative, else the first in the fight', async () => {
        const both = combat({
          combatants: [
            combatant({ id: 'c-vex', character: PARTY.vex, initiative: null }),
            combatant({
              id: 'c-thorin',
              character: PARTY.thorin,
              initiative: 15,
            }),
            combatant({ id: 'c-grey', companion: 'wolfShared' }),
          ],
        })
        const seat = await seatAt(vex, 'wolfShared')
        held({ companionInitiative: 'after' })
        prismaMock.combat.findMany.mockResolvedValue([{ data: both }] as any)
        await expect(getCompanionView(seat)).resolves.toMatchObject({
          initiative: { mode: 'after', after: 'Thorin' },
        })

        // Neither has rolled: the first of them in the fight.
        both.combatants[1].initiative = null
        held({ companionInitiative: 'after' })
        await expect(getCompanionView(seat)).resolves.toMatchObject({
          initiative: { mode: 'after', after: 'Vex' },
        })
      })
    })
  })

  describe('getCompanionStatus', () => {
    it('gives what tells its pane nothing changed: the version, liveness, its rolls, and typed dice', async () => {
      const seat = await seatAt({ ...thorin, manualDice: true }, 'wolfBrakka')
      held()

      await expect(getCompanionStatus(seat)).resolves.toEqual({
        version: 7,
        live: true,
        rollsToTable: ['initiative', 'attack', 'use', 'damage'],
        rollFeatures: ['modifiers', 'manualDice'],
        typed: true,
        // Changed on purpose (v0.44): whether its player may set its hit points.
        hitPoints: false,
      })
    })

    it('never offers its favorites, from module 0.37.0, as an NPC has none, while its character’s are', async () => {
      const seat = await seatAt(thorin, 'wolfBrakka')
      held({ favoritesEnabled: true, bridgePolledAt: recently() })

      expect(await getCompanionStatus(seat)).not.toHaveProperty('favorites')
      expect(await getCompanionView(seat)).not.toHaveProperty('favorites')
    })

    it('says where the Gamemaster’s rolls go at their seat, and nothing to roll once it’s no longer listed', async () => {
      const gmAt = await seatAt(gm, 'wolfBrakka')
      held({ rollFeatures: ['gmRolls'] })
      await expect(getCompanionStatus(gmAt)).resolves.toMatchObject({
        gm: { rolls: 'made' },
        rollsToTable: ['initiative', 'attack', 'use', 'damage'],
        typed: false,
      })

      const seat = await seatAt(thorin, 'wolfBrakka')
      held({ companions: [imp] })
      await expect(getCompanionStatus(seat)).resolves.toMatchObject({
        rollsToTable: [],
        rollFeatures: [],
      })
    })

    // Changed on purpose (item 106): only while one of them may still change.
    it('changes with the Gamemaster’s rolls as it, until each has ended', async () => {
      const seat = await seatAt(thorin, 'wolfBrakka')
      held()
      const roll = { id: 'gm-1', createdAt: new Date(), claimedAt: new Date() }
      prismaMock.rollRequest.findMany
        .mockResolvedValueOnce([
          { ...roll, status: 'claimed', completedAt: null },
        ] as any)
        .mockResolvedValueOnce([
          { ...roll, status: 'done', completedAt: new Date() },
        ] as any)

      const status = await getCompanionStatus(seat)
      expect(status.gmRollsKey).toEqual(expect.any(String))
      expect(await getCompanionStatus(seat)).not.toHaveProperty('gmRollsKey')
    })

    it('is version 0 for a campaign gone', async () => {
      const seat = await seatAt(thorin, 'wolfBrakka')
      prismaMock.campaign.findUnique.mockResolvedValue(null)

      await expect(getCompanionStatus(seat)).resolves.toEqual({
        version: 0,
        live: false,
        rollsToTable: [],
        rollFeatures: [],
        typed: false,
        hitPoints: false,
      })
    })

    // Module 0.44.0: its character's player sets its hit points from its pane, with the rolls off
    // too, while it's still listed as the character's; the Gamemaster's seat never does.
    it('lets its character’s player set its hit points while the campaign lets them, the rolls off', async () => {
      const seat = await seatAt(thorin, 'wolfBrakka')
      held({ rollsEnabled: false, hitPointsEnabled: true })

      expect(await getCompanionView(seat)).toMatchObject({
        rollsToTable: [],
        hitPoints: true,
      })
      await expect(getCompanionStatus(seat)).resolves.toMatchObject({
        hitPoints: true,
      })
    })

    it.each([
      ['the Gamemaster’s seat', gm, {}],
      ['a companion no longer listed', thorin, { companions: [imp] }],
      ['a campaign that lets none', thorin, { hitPointsEnabled: false }],
      [
        'a module not fetching',
        thorin,
        { bridgePolledAt: new Date(Date.now() - 46_000) },
      ],
    ])('lets no one set them at %s', async (_name, from, fields) => {
      const seat = await seatAt(from, 'wolfBrakka')
      held({ hitPointsEnabled: true, ...fields })

      expect(await getCompanionView(seat)).not.toHaveProperty('hitPoints')
      await expect(getCompanionStatus(seat)).resolves.toMatchObject({
        hitPoints: false,
      })
    })
  })

  describe('getCompanionText', () => {
    it('serves a description its own sheet refers to, and nothing else', async () => {
      const seat = await seatAt(thorin, 'wolfBrakka')
      prismaMock.companionSheet.findUnique.mockResolvedValue({
        data: described(),
      } as any)
      prismaMock.sheetText.findUnique.mockResolvedValue({
        html: '<p>A grey wolf.</p>',
      } as any)

      await expect(getCompanionText(seat, 'b17e0000000001')).resolves.toBe(
        '<p>A grey wolf.</p>',
      )
      expect(prismaMock.companionSheet.findUnique).toHaveBeenCalledWith({
        where: { campaignCompanion: { campaignId: 'c1', key: 'wolfBrakka' } },
        select: { data: true },
      })
      prismaMock.sheetText.findUnique.mockClear()
      await expect(
        getCompanionText(seat, '1a90000000000f'),
      ).resolves.toBeUndefined()
      expect(prismaMock.sheetText.findUnique).not.toHaveBeenCalled()
    })

    it('serves nothing at a character’s own seat', async () => {
      await expect(
        getCompanionText(thorin, 'b17e0000000001'),
      ).resolves.toBeUndefined()
      expect(prismaMock.companionSheet.findUnique).not.toHaveBeenCalled()
    })
  })
})
