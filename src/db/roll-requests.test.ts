/**
 * @jest-environment node
 */
import { Prisma } from '@prisma/client'
import {
  claimRollRequests,
  createRollRequest,
  findClaimCampaign,
  getRollRequestView,
  markBridgePolled,
  notePlayersSeen,
  noteTableOpen,
  openActorIds,
  recordCommandResult,
} from './roll-requests'
import { playerSeat } from './seats'
import {
  kindsWhere,
  NO_DICE,
  OWN_KINDS,
  ROLL_KIND_INFO,
} from '@/constants/roll-kinds'
import { ROLL_KINDS } from '@/constants/sending-stone'
import { sanitizeSheetHtml } from '@/lib/sheet-html'
import { heldIceKnife } from '@/mocks/dice-asks'
import {
  characterSheet,
  chargingSheet,
  checkingSheet,
  combat,
  combatant,
  biteAction,
  dishResult,
  frostBreathAction,
  fullerSheet,
  mockCompanionEntry,
  mockCompanionSheet,
  mockCreature,
  sheetAction,
  TEXTS,
  typingRosterEntry,
  aloneSheet,
  blessedSheet,
  sheetSpell,
  shapedSheet,
} from '@/mocks/sending-stone'
import { toCommand } from '@/utils/requests/commands'
import {
  prismaMock,
  queriesMade,
  runTransactions,
} from '@/utils/test-utils-node'
import type { SheetSeat } from '@/types/character'
import type { RollRequestInput } from '@/types/roll'
import type { CommandResult } from '@/types/sending-stone'

const NOW = Date.parse('2026-10-09T20:00:00Z')

/** A death save held, the Gamemaster's as the character (#156) or its player's. */
const heldAs = (role: 'gm' | 'player') =>
  prismaMock.rollRequest.findFirst.mockResolvedValue({
    payload: { kind: 'death' },
    role,
  } as any)
const ago = (ms: number) => new Date(NOW - ms)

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

const perception: RollRequestInput = {
  kind: 'skill',
  key: 'prc',
  mode: 0,
  explicit: false,
  extras: [],
  dice: [{ faces: 20, results: [14] }],
}

const initiative: RollRequestInput = {
  kind: 'initiative',
  mode: 0,
  explicit: false,
  extras: [],
  dice: [{ faces: 20, results: [9] }],
  combatId: 'cmbt1',
}

/** A warhammer attack at the goblin. */
const swing: RollRequestInput = {
  kind: 'attack',
  item: 'warhammer',
  activity: 'warhammerAttack',
  target: { combatId: 'cmbt1', combatantId: 'c-goblin' },
  mode: 0,
  explicit: false,
  extras: [],
  dice: [{ faces: 20, results: [15] }],
}

/** Its damage: 1d8 + 4. */
const smash: RollRequestInput = {
  kind: 'damage',
  use: 'req-0',
  mode: 0,
  explicit: false,
  extras: [],
  dice: [{ faces: 8, results: [6] }],
}

/** A campaign whose game takes skill checks, initiative and attacks, its module fetching them. */
const takingRolls = {
  rollsEnabled: true,
  rollKinds: ['skill', 'initiative', 'attack', 'damage'],
  rollFeatures: [] as string[],
  bridgePolledAt: ago(5000),
}

/**
 * A campaign whose game takes Rook's checks and uses, doing what else is given with them, and
 * holds his sheet, from module 0.21.0.
 */
const givenRook = (features: string[]) => {
  prismaMock.campaign.findUnique.mockResolvedValue({
    ...takingRolls,
    rollKinds: ['skill', 'tool', 'ability', 'use'],
    rollFeatures: features,
  } as any)
  prismaMock.actorSheet.findUnique.mockResolvedValue({
    data: checkingSheet(),
  } as any)
  prismaMock.rollRequest.count.mockResolvedValue(0)
  prismaMock.rollRequest.create.mockResolvedValue({ id: 'req-1' } as any)
}

/** A held roll, as read back. */
const held = (id: string, fields: object = {}) => ({
  id,
  actorId: 'actor-thorin',
  kind: 'skill',
  payload: perception,
  status: 'claimed',
  result: null,
  createdAt: ago(3000),
  claimedAt: new Date(NOW),
  ...fields,
})

/** The warhammer attack, req-0, made in the game: a hit, its damage to roll. */
const madeSwing = (fields: object = {}) =>
  held('req-0', {
    kind: 'attack',
    payload: swing,
    status: 'done',
    createdAt: ago(20_000),
    result: {
      id: 'req-0',
      status: 'done',
      visible: true,
      rolls: [],
      attack: { critical: false, fumble: false, outcome: 'hit' },
      damage: {
        critical: false,
        plannable: true,
        rolls: [
          {
            formula: '1d8 + 4',
            type: 'bludgeoning',
            dice: [{ faces: 8, number: 1 }],
          },
        ],
      },
    },
    ...fields,
  })

/** The save the game asks of Thorin, as held: Dexterity or Strength, for another minute. */
const asked = (fields: object = {}) => ({
  actorId: 'actor-thorin',
  data: {
    type: 'save',
    abilities: ['dex', 'str'],
    dc: 15,
    label: 'Burning Hands',
    messageId: 'msg1',
  },
  expiresAt: new Date(NOW + 60_000),
  closedAt: null,
  ...fields,
})

// A roll of the Gamemaster's is held in one step with its campaign's version (`holdCommand`).
beforeEach(runTransactions)

describe('db/roll-requests', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  describe('createRollRequest', () => {
    /** The sheet, combats and roll counts the request is checked against. */
    const given = ({
      sheet = fullerSheet() as object | null,
      combats = [] as object[],
      inFlight = 0,
      lastMinute = 0,
    } = {}) => {
      prismaMock.campaign.findUnique.mockResolvedValue(takingRolls as any)
      prismaMock.actorSheet.findUnique.mockResolvedValue(
        sheet ? ({ data: sheet } as any) : null,
      )
      prismaMock.combat.findMany.mockResolvedValue(
        combats.map(data => ({ data })) as any,
      )
      prismaMock.rollRequest.count
        .mockResolvedValueOnce(inFlight)
        .mockResolvedValueOnce(lastMinute)
      prismaMock.rollRequest.create.mockResolvedValue({ id: 'req-1' } as any)
    }

    it("takes a roll the game takes and the character's sheet allows", async () => {
      given()

      await expect(createRollRequest(character, perception)).resolves.toEqual({
        id: 'req-1',
      })
      expect(prismaMock.campaign.findUnique).toHaveBeenCalledWith({
        where: { id: 'c1' },
        select: {
          rollsEnabled: true,
          rollKinds: true,
          rollFeatures: true,
          bridgePolledAt: true,
          characters: true,
          // Changed on purpose (round 0.36.0 §7.12): what a companion's roll is checked by, and
          // (v4) whose companions' turns the character's player may end.
          companions: true,
          companionKinds: true,
          companionInitiative: true,
        },
      })
      expect(prismaMock.actorSheet.findUnique).toHaveBeenCalledWith({
        where: { campaignActor: { campaignId: 'c1', actorId: 'actor-thorin' } },
        select: { data: true },
      })
      expect(prismaMock.combat.findMany).not.toHaveBeenCalled()
      expect(prismaMock.rollRequest.create).toHaveBeenCalledWith({
        data: {
          campaignId: 'c1',
          characterId: 'char-1',
          role: 'player',
          requestedById: 'user-1',
          actorId: 'actor-thorin',
          kind: 'skill',
          payload: perception,
          createdAt: new Date(NOW),
        },
        select: { id: true },
      })
      // Only the latest rolls are kept.
      expect(prismaMock.rollRequest.deleteMany).toHaveBeenCalledWith({
        where: { characterId: 'char-1', createdAt: { lt: ago(86_400_000) } },
      })
    })

    it('counts the rolls the character has on their way, and made in the last minute', async () => {
      given()
      await createRollRequest(character, perception)

      // Changed on purpose (item 11): never its answers to the dice the game asks for.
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
      ['in no campaign', { campaignId: null }],
      ['without an actor', { actorId: null }],
    ])('refuses, without looking, a character %s', async (_name, fields) => {
      await expect(
        createRollRequest({ ...character, ...fields }, perception),
      ).resolves.toEqual({ status: 409, reason: 'unavailable' })
      expect(prismaMock.campaign.findUnique).not.toHaveBeenCalled()
    })

    it.each([
      ['its campaign is gone', null],
      ['the Gamemaster has rolls off', { ...takingRolls, rollsEnabled: false }],
      [
        'the module has stopped fetching',
        { ...takingRolls, bridgePolledAt: ago(60_000) },
      ],
      [
        'the game does not take the kind',
        { ...takingRolls, rollKinds: ['save'] },
      ],
    ])('refuses a roll when %s', async (_name, campaign) => {
      prismaMock.campaign.findUnique.mockResolvedValue(campaign as any)

      await expect(createRollRequest(character, perception)).resolves.toEqual({
        status: 409,
        reason: 'unavailable',
      })
      expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
    })

    it.each([
      ['three rolls on their way', { inFlight: 3 }],
      ['twenty rolls in the last minute', { lastMinute: 20 }],
    ])('refuses a character with %s', async (_name, counts) => {
      given(counts)

      await expect(createRollRequest(character, perception)).resolves.toEqual({
        status: 429,
        reason: 'busy',
      })
      expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
    })

    it('refuses what the sheet lacks, or a roll for a character without one', async () => {
      given()
      await expect(
        createRollRequest(character, { ...perception, key: 'xyz' }),
      ).resolves.toEqual({ status: 422, reason: 'unknown' })

      given({ sheet: null })
      await expect(createRollRequest(character, perception)).resolves.toEqual({
        status: 422,
        reason: 'unknown',
      })
      expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
    })

    it('takes initiative in the combat the character waits in, and only there', async () => {
      const waiting = combat({
        combatants: [
          combatant({
            id: 'c-thorin',
            character: 'actor-thorin',
            initiative: null,
          }),
        ],
      })
      given({ sheet: characterSheet(), combats: [waiting] })

      await expect(createRollRequest(character, initiative)).resolves.toEqual({
        id: 'req-1',
      })
      expect(prismaMock.combat.findMany).toHaveBeenCalledWith({
        where: { campaignId: 'c1', combatId: 'cmbt1' },
        select: { data: true },
      })

      given({ sheet: characterSheet(), combats: [] })
      await expect(createRollRequest(character, initiative)).resolves.toEqual({
        status: 422,
        reason: 'not-in-combat',
      })
    })

    it('takes an attack at a combatant of the combat it is in, as the player sees it', async () => {
      const fight = combat({
        combatants: [
          combatant({ id: 'c-goblin', name: 'Goblin' }),
          combatant({ id: 'c-lurker', name: 'Lurker', hidden: true }),
        ],
      })
      given({ combats: [fight] })

      await expect(createRollRequest(character, swing)).resolves.toEqual({
        id: 'req-1',
      })
      expect(prismaMock.combat.findMany).toHaveBeenCalledWith({
        where: { campaignId: 'c1', combatId: 'cmbt1' },
        select: { data: true },
      })
      expect(prismaMock.rollRequest.findFirst).not.toHaveBeenCalled()
      expect(prismaMock.rollRequest.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          kind: 'attack',
          payload: swing,
          useId: undefined,
        }),
        select: { id: true },
      })

      given({ combats: [fight] })
      await expect(
        createRollRequest(character, {
          ...swing,
          target: { combatId: 'cmbt1', combatantId: 'c-lurker' },
        }),
      ).resolves.toEqual({ status: 422, reason: 'target' })
    })

    it('takes an attack at no one, looking up no combat', async () => {
      given()

      await expect(
        createRollRequest(character, { ...swing, target: null }),
      ).resolves.toEqual({ id: 'req-1' })
      expect(prismaMock.combat.findMany).not.toHaveBeenCalled()
    })

    describe('damage', () => {
      it("takes an attack's damage, noting the attack it follows", async () => {
        given()
        prismaMock.rollRequest.findFirst.mockResolvedValue(madeSwing() as any)
        prismaMock.rollRequest.findMany.mockResolvedValue([])

        await expect(createRollRequest(character, smash)).resolves.toEqual({
          id: 'req-1',
        })
        // Only the character's own attack, and the damage asked for it.
        expect(prismaMock.rollRequest.findFirst).toHaveBeenCalledWith({
          where: { id: 'req-0', characterId: 'char-1' },
          select: expect.objectContaining({ status: true, result: true }),
        })
        expect(prismaMock.rollRequest.findMany).toHaveBeenCalledWith({
          where: { useId: 'req-0', characterId: 'char-1' },
          select: { id: true, status: true, createdAt: true, claimedAt: true },
        })
        expect(prismaMock.rollRequest.create).toHaveBeenCalledWith({
          data: expect.objectContaining({
            kind: 'damage',
            payload: smash,
            useId: 'req-0',
          }),
          select: { id: true },
        })
      })

      it('refuses damage while another for its use, typed, is held past its own time by the dice the game asks for (module 0.44.0)', async () => {
        given()
        prismaMock.rollRequest.findFirst.mockResolvedValue(madeSwing() as any)
        // Fetched 90 s ago: lost by its own time, but for the 60 s its ask held it.
        prismaMock.rollRequest.findMany.mockResolvedValue([
          {
            id: 'req-d',
            status: 'claimed',
            createdAt: ago(91_000),
            claimedAt: ago(90_000),
          },
        ] as any)
        prismaMock.diceAsk.findMany.mockResolvedValue([
          heldIceKnife({
            commandId: 'req-d',
            askedAt: ago(70_000),
            closedAt: ago(10_000),
          }),
        ] as any)

        await expect(createRollRequest(character, smash)).resolves.toEqual({
          status: 422,
          reason: 'damaged',
        })
        expect(prismaMock.diceAsk.findMany).toHaveBeenCalledWith({
          where: { campaignId: 'c1', commandId: { in: ['req-d'] } },
          select: {
            commandId: true,
            askedAt: true,
            expiresAt: true,
            closedAt: true,
          },
        })
      })

      it('takes damage where another for its use is lost though the dice asks of a third held it, each held only by its own (module 0.44.0)', async () => {
        given()
        prismaMock.rollRequest.findMany.mockResolvedValue([
          // Fetched 200 s ago, held 60 s by its ask: lost still.
          {
            id: 'req-a',
            status: 'claimed',
            createdAt: ago(201_000),
            claimedAt: ago(200_000),
          },
          // Fetched 90 s ago, asked nothing: lost.
          {
            id: 'req-b',
            status: 'claimed',
            createdAt: ago(91_000),
            claimedAt: ago(90_000),
          },
        ] as any)
        prismaMock.rollRequest.findFirst.mockResolvedValue(madeSwing() as any)
        prismaMock.diceAsk.findMany.mockResolvedValue([
          heldIceKnife({
            commandId: 'req-a',
            askedAt: ago(190_000),
            closedAt: ago(130_000),
          }),
        ] as any)

        await expect(createRollRequest(character, smash)).resolves.toEqual({
          id: 'req-1',
        })
      })

      it.each([
        ['of an attack that is not the character’s', null, [], 'gone'],
        ['rolled already', madeSwing(), [{ status: 'done' }], 'damaged'],
        ['with dice its attack did not say', madeSwing({}), [], 'dice'],
      ])('refuses damage %s', async (_name, use, others, reason) => {
        given()
        prismaMock.rollRequest.findFirst.mockResolvedValue(use as any)
        prismaMock.rollRequest.findMany.mockResolvedValue(
          others.map(other => ({
            createdAt: ago(1000),
            claimedAt: null,
            ...other,
          })) as any,
        )
        const input =
          reason === 'dice'
            ? { ...smash, dice: [{ faces: 6, results: [6] }] }
            : smash

        await expect(createRollRequest(character, input)).resolves.toEqual({
          status: 422,
          reason,
        })
        expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
        // No other damage lost by its own time, so no dice asks are read for one (module 0.44.0).
        expect(prismaMock.diceAsk.findMany).not.toHaveBeenCalled()
      })

      it('takes damage the player changed, with the changed dice, only where the game takes it so', async () => {
        const changed = {
          ...smash,
          modifiers: { extra: 1, faces: 10 as const },
          dice: [{ faces: 10, results: [6, 7] }],
        }
        given()
        prismaMock.rollRequest.findFirst.mockResolvedValue(madeSwing() as any)
        prismaMock.rollRequest.findMany.mockResolvedValue([])
        await expect(createRollRequest(character, changed)).resolves.toEqual({
          status: 409,
          reason: 'unavailable',
        })

        prismaMock.campaign.findUnique.mockResolvedValue({
          ...takingRolls,
          rollFeatures: ['modifiers'],
        } as any)
        // The dice its attack said, unchanged, aren't those of the damage changed.
        await expect(
          createRollRequest(character, {
            ...smash,
            modifiers: changed.modifiers,
          }),
        ).resolves.toEqual({ status: 422, reason: 'dice' })
        await expect(createRollRequest(character, changed)).resolves.toEqual({
          id: 'req-1',
        })
        expect(prismaMock.rollRequest.create).toHaveBeenCalledTimes(1)
      })
    })
  })

  describe('getRollRequestView', () => {
    it("reads a roll of the character's, and where it stands", async () => {
      prismaMock.rollRequest.findFirst.mockResolvedValue(
        held('req-1', { status: 'pending', claimedAt: null }) as any,
      )

      await expect(getRollRequestView(character, 'req-1')).resolves.toEqual({
        id: 'req-1',
        status: 'sending',
      })
      expect(prismaMock.rollRequest.findFirst).toHaveBeenCalledWith({
        where: { id: 'req-1', characterId: 'char-1' },
        select: expect.objectContaining({ status: true, result: true }),
      })
    })

    it("is nothing for a roll that isn't the character's", async () => {
      prismaMock.rollRequest.findFirst.mockResolvedValue(null)

      await expect(
        getRollRequestView(character, 'req-9'),
      ).resolves.toBeUndefined()
    })

    it("reads at a companion's seat only a roll sent for it from that character's", async () => {
      prismaMock.rollRequest.findFirst.mockResolvedValue(null)
      const atWolf = {
        ...character,
        actorId: 'wolfBrakka',
        companion: { of: 'actor-thorin' },
      }

      await expect(
        getRollRequestView(atWolf, 'req-thorin'),
      ).resolves.toBeUndefined()
      // Never the character's own, nor another companion's, which share his player's Character.
      expect(prismaMock.rollRequest.findFirst).toHaveBeenCalledWith({
        where: {
          id: 'req-thorin',
          characterId: 'char-1',
          actorId: 'wolfBrakka',
          ofActorId: 'actor-thorin',
        },
        select: expect.objectContaining({ ofActorId: true }),
      })

      await getRollRequestView(
        { ...atWolf, role: 'gm', userId: 'gm-1', characterId: null },
        'req-gm',
      )
      expect(prismaMock.rollRequest.findFirst).toHaveBeenLastCalledWith({
        where: {
          id: 'req-gm',
          campaignId: 'c1',
          actorId: 'wolfBrakka',
          role: 'gm',
          requestedById: 'gm-1',
          ofActorId: 'actor-thorin',
        },
        select: expect.objectContaining({ ofActorId: true }),
      })
    })
  })

  describe('claimRollRequests', () => {
    it('hands over nothing, and marks nothing, when no roll waits', async () => {
      prismaMock.rollRequest.findMany.mockResolvedValue([])

      await expect(claimRollRequests('c1', 'session-1', null)).resolves.toEqual(
        [],
      )
      expect(prismaMock.rollRequest.findMany).toHaveBeenCalledWith({
        where: {
          campaignId: 'c1',
          status: 'pending',
          createdAt: { gt: ago(30_000) },
          // No move of items and coins, from module 0.31.0, nor removal, from module 0.33.0, to a
          // session not known to take them; changed on purpose (round 0.37.0 §7.15): nor a
          // favorite, from module 0.37.0; changed on purpose (round 0.39.0 §1.10): nor an effect
          // changed, from module 0.39.0; changed on purpose (round 0.40.0 §10.3): nor Wild Shape,
          // from module 0.40.0; changed on purpose (v0.44): nor hit points set, from module 0.44.0;
          // changed on purpose (item 67): nor coins added or taken away, from module 0.49.0.
          OR: [
            {
              role: 'player',
              kind: {
                notIn: [
                  'transfer',
                  'remove',
                  'favorite',
                  'effect',
                  'wildShape',
                  'hitPoints',
                  'coins',
                ],
              },
            },
          ],
        },
        orderBy: { createdAt: 'asc' },
        take: 10,
        select: { id: true },
      })
      expect(prismaMock.rollRequest.updateMany).not.toHaveBeenCalled()
    })

    it('marks the waiting rolls fetched, and hands over only those it marked', async () => {
      prismaMock.rollRequest.findMany
        .mockResolvedValueOnce([{ id: 'req-1' }, { id: 'req-2' }] as any)
        // Another fetch marked req-2 first.
        .mockResolvedValueOnce([held('req-1')] as any)

      await expect(claimRollRequests('c1', 'session-1', null)).resolves.toEqual(
        [{ ...perception, id: 'req-1', actorId: 'actor-thorin' }],
      )
      expect(prismaMock.rollRequest.updateMany).toHaveBeenCalledWith({
        where: { id: { in: ['req-1', 'req-2'] }, status: 'pending' },
        data: {
          status: 'claimed',
          claimToken: expect.any(String),
          claimSession: 'session-1',
          claimedAt: new Date(NOW),
        },
      })
      const { claimToken } =
        prismaMock.rollRequest.updateMany.mock.calls[0][0].data
      expect(prismaMock.rollRequest.findMany).toHaveBeenLastCalledWith({
        where: { id: { in: ['req-1', 'req-2'] }, claimToken },
        orderBy: { createdAt: 'asc' },
        select: expect.objectContaining({ payload: true, actorId: true }),
      })
    })

    it('marks each fetch apart', async () => {
      prismaMock.rollRequest.findMany.mockResolvedValue([
        { id: 'req-1' },
      ] as any)
      await claimRollRequests('c1', 'session-1', null)
      await claimRollRequests('c1', 'session-1', null)

      const [first, second] = prismaMock.rollRequest.updateMany.mock.calls.map(
        ([update]) => update.data.claimToken,
      )
      expect(first).not.toEqual(second)
    })
  })

  describe('createRollRequest, answering what the game asked', () => {
    /** A Dexterity saving throw answering the game's prompt. */
    const answer: RollRequestInput = {
      kind: 'save',
      key: 'dex',
      mode: 0,
      explicit: false,
      extras: [],
      dice: [{ faces: 20, results: [12] }],
      prompt: 'msg1-thorin',
    }
    const given = ({
      prompt = asked() as object | null,
      answers = [] as object[],
      features = ['prompts'],
      held = [] as object[],
    } = {}) => {
      // The dice asks of answers the game holds for their runs' later dice (module 0.44.0).
      prismaMock.diceAsk.findMany.mockResolvedValue(held as any)
      prismaMock.campaign.findUnique.mockResolvedValue({
        ...takingRolls,
        rollKinds: ['save', 'ability', 'skill'],
        rollFeatures: features,
      } as any)
      prismaMock.actorSheet.findUnique.mockResolvedValue({
        data: fullerSheet(),
      } as any)
      prismaMock.rollRequest.count.mockResolvedValue(0)
      prismaMock.rollPrompt.findUnique.mockResolvedValue(prompt as any)
      prismaMock.rollRequest.findMany.mockResolvedValue(answers as any)
      prismaMock.rollRequest.create.mockResolvedValue({ id: 'req-1' } as any)
    }

    it('takes a save answering an open prompt of its character, with an ability it offers', async () => {
      given()

      await expect(createRollRequest(character, answer)).resolves.toEqual({
        id: 'req-1',
      })
      expect(prismaMock.rollPrompt.findUnique).toHaveBeenCalledWith({
        where: {
          campaignPrompt: { campaignId: 'c1', promptId: 'msg1-thorin' },
        },
        select: { actorId: true, data: true, expiresAt: true, closedAt: true },
      })
      // Either seat's answers: its player's or the Gamemaster's (#156).
      expect(prismaMock.rollRequest.findMany).toHaveBeenCalledWith({
        where: {
          campaignId: 'c1',
          actorId: 'actor-thorin',
          kind: { in: ['save', 'ability', 'skill'] },
          payload: { path: ['prompt'], equals: 'msg1-thorin' },
        },
        select: { id: true, status: true, createdAt: true, claimedAt: true },
      })
      expect(prismaMock.rollRequest.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ kind: 'save', payload: answer }),
        }),
      )
    })

    it("refuses an answer where the game doesn't ask its players", async () => {
      given({ features: [] })

      await expect(createRollRequest(character, answer)).resolves.toEqual({
        status: 409,
        reason: 'unavailable',
      })
    })

    it.each([
      ['no such prompt', { prompt: null }],
      ['a closed one', { prompt: asked({ closedAt: ago(1000) }) }],
      ['one run out', { prompt: asked({ expiresAt: ago(1) }) }],
      ['another character’s', { prompt: asked({ actorId: 'actor-vex' }) }],
      [
        'one answered already',
        {
          answers: [
            { status: 'claimed', createdAt: ago(2000), claimedAt: ago(1000) },
          ],
        },
      ],
      [
        'one answered already, typed, the game holding it past its own time for its run’s later dice (module 0.44.0)',
        {
          answers: [
            {
              id: 'req-s',
              status: 'claimed',
              createdAt: ago(91_000),
              claimedAt: ago(90_000),
            },
          ],
          held: [
            heldIceKnife({
              commandId: 'req-s',
              askedAt: ago(70_000),
              closedAt: ago(10_000),
            }),
          ],
        },
      ],
    ])('refuses an answer to %s', async (_name, fields) => {
      given(fields)

      await expect(createRollRequest(character, answer)).resolves.toEqual({
        status: 422,
        reason: 'prompt',
      })
      expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
    })

    describe('of what Midi-QOL asks (module 0.27.0)', () => {
      /** Midi-QOL asks Thorin for Athletics or Stealth to escape a web, with advantage on his. */
      const web = asked({
        data: {
          type: 'skill',
          abilities: [],
          skills: ['ath', 'ste'],
          dc: 12,
          label: 'Web',
          messageId: 'k3y',
          source: 'overtime',
          advantage: { ath: 'adv' },
          askedInFoundry: false,
        },
      })
      const athletics: RollRequestInput = {
        kind: 'skill',
        key: 'ath',
        mode: 1,
        explicit: false,
        extras: [],
        dice: [{ faces: 20, results: [3, 17] }],
        prompt: 'k3y-thorin',
      }
      /** And a Strength check, as a turn's effect may ask for. */
      const strength = asked({
        data: {
          type: 'check',
          abilities: ['str'],
          dc: null,
          label: 'Grappled',
          messageId: 'k4y',
          source: 'overtime',
        },
      })

      it('takes a skill or ability check of the kind it asks for, with a choice it offers', async () => {
        given({ prompt: web })
        await expect(createRollRequest(character, athletics)).resolves.toEqual({
          id: 'req-1',
        })

        given({ prompt: strength })
        await expect(
          createRollRequest(character, {
            ...athletics,
            kind: 'ability',
            key: 'str',
            mode: 0,
            dice: [{ faces: 20, results: [9] }],
            prompt: 'k4y-thorin',
          }),
        ).resolves.toEqual({ id: 'req-1' })
      })

      it.each<[string, Partial<RollRequestInput>]>([
        ['a skill it does not offer', { key: 'prc' }],
        ['another kind of roll', { kind: 'ability', key: 'str' }],
        ['a saving throw', { kind: 'save', key: 'str' }],
        [
          'one rolled as the player chose',
          { explicit: true, mode: -1, dice: [{ faces: 20, results: [3, 17] }] },
        ],
        [
          'one with something added',
          {
            extras: [{ sign: 1, count: 1, sides: 4 }],
            dice: [
              { faces: 20, results: [3, 17] },
              { faces: 4, results: [2] },
            ],
          },
        ],
      ])(
        'refuses %s, as Midi-QOL decides how it is rolled',
        async (_, fields) => {
          given({ prompt: web })

          await expect(
            createRollRequest(character, { ...athletics, ...fields }),
          ).resolves.toEqual({ status: 422, reason: 'prompt' })
          expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
        },
      )

      it('refuses a saving throw answering an ability check Midi-QOL asked for, of the ability it offers', async () => {
        given({ prompt: strength })

        await expect(
          createRollRequest(character, {
            ...athletics,
            kind: 'save',
            key: 'str',
            mode: 0,
            dice: [{ faces: 20, results: [9] }],
            prompt: 'k4y-thorin',
          }),
        ).resolves.toEqual({ status: 422, reason: 'prompt' })
      })

      it('refuses an ability check answering a save the game asked for, as before', async () => {
        given()

        await expect(
          createRollRequest(character, { ...answer, kind: 'ability' }),
        ).resolves.toEqual({ status: 422, reason: 'prompt' })
      })
    })

    it("refuses an ability the prompt doesn't offer, and takes another answer once one failed", async () => {
      given()
      await expect(
        createRollRequest(character, { ...answer, key: 'con' }),
      ).resolves.toEqual({ status: 422, reason: 'prompt' })

      given({
        answers: [{ status: 'failed', createdAt: ago(5000), claimedAt: null }],
      })
      await expect(createRollRequest(character, answer)).resolves.toEqual({
        id: 'req-1',
      })
    })
  })

  describe('createRollRequest, for area attacks, hit dice and formulas', () => {
    /**
     * Thorin with Dragon Breath, made at two in its cone, and a lantern whose light's radius is
     * 1d4 + 3; and his Fighter levels' d10 hit dice, 3 of 5 left.
     */
    const sheet = fullerSheet({
      actions: [
        {
          id: 'action',
          label: 'Actions',
          actions: [
            sheetAction({
              id: 'breath',
              name: 'Dragon Breath',
              toHit: 5,
              attackId: 'exhale',
              attackArea: { count: 2, perLevel: null, affects: 'creature' },
            }),
            sheetAction({
              id: 'lantern',
              name: 'Lantern',
              activity: {
                id: 'shine',
                type: 'utility',
                targets: {
                  self: true,
                  area: false,
                  count: null,
                  perLevel: null,
                  affects: 'self',
                },
              },
              rollFormula: { formula: '1d4 + 3', name: 'Light radius' },
            }),
          ],
        },
      ],
    })
    const fight = combat({
      combatants: [
        combatant({ id: 'c-goblin', name: 'Goblin' }),
        combatant({ id: 'c-hob', name: 'Hobgoblin' }),
        combatant({ id: 'c-ogre', name: 'Ogre' }),
      ],
    })
    const given = ({
      kinds = ['attack', 'hitDie', 'formula'],
      features = ['areaAttacks'],
      data = sheet as object,
    } = {}) => {
      prismaMock.campaign.findUnique.mockResolvedValue({
        ...takingRolls,
        rollKinds: kinds,
        rollFeatures: features,
      } as any)
      prismaMock.actorSheet.findUnique.mockResolvedValue({ data } as any)
      prismaMock.combat.findMany.mockResolvedValue([{ data: fight }] as any)
      prismaMock.rollRequest.count.mockResolvedValue(0)
      prismaMock.rollRequest.create.mockResolvedValue({ id: 'req-1' } as any)
    }

    /** Dragon Breath at the goblin and the hobgoblin. */
    const breath: RollRequestInput = {
      kind: 'attack',
      item: 'breath',
      activity: 'exhale',
      targets: [
        { combatId: 'cmbt1', combatantId: 'c-goblin' },
        { combatId: 'cmbt1', combatantId: 'c-hob' },
      ],
      mode: 0,
      explicit: false,
      extras: [],
      dice: [{ faces: 20, results: [15] }],
    }

    /** A d10 hit die spent. */
    const hitDie: RollRequestInput = {
      kind: 'hitDie',
      denomination: 'd10',
      mode: 0,
      explicit: false,
      extras: [],
      dice: [{ faces: 10, results: [6] }],
    }

    /** The lantern's light. */
    const light: RollRequestInput = {
      kind: 'formula',
      item: 'lantern',
      activity: 'shine',
      mode: 0,
      explicit: false,
      extras: [],
      dice: [{ faces: 4, results: [2] }],
    }

    it('takes an area attack at the combatants picked, from the combat they are in, where the game makes it so', async () => {
      given()

      await expect(createRollRequest(character, breath)).resolves.toEqual({
        id: 'req-1',
      })
      expect(prismaMock.combat.findMany).toHaveBeenCalledWith({
        where: { campaignId: 'c1', combatId: 'cmbt1' },
        select: { data: true },
      })
      expect(prismaMock.rollRequest.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ kind: 'attack', payload: breath }),
        select: { id: true },
      })
    })

    it("refuses, without looking further, an area attack where the game doesn't make it at those picked, but not an attack at one", async () => {
      given({ features: ['modifiers', 'prompts'] })

      await expect(createRollRequest(character, breath)).resolves.toEqual({
        status: 409,
        reason: 'unavailable',
      })
      expect(prismaMock.actorSheet.findUnique).not.toHaveBeenCalled()
      expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()

      await expect(
        createRollRequest(character, {
          ...breath,
          targets: undefined,
          target: { combatId: 'cmbt1', combatantId: 'c-goblin' },
        }),
      ).resolves.toEqual({ id: 'req-1' })
    })

    it('refuses an area attack at more combatants than its area takes', async () => {
      given()

      await expect(
        createRollRequest(character, {
          ...breath,
          targets: [
            ...(breath.targets ?? []),
            { combatId: 'cmbt1', combatantId: 'c-ogre' },
          ],
        }),
      ).resolves.toEqual({ status: 422, reason: 'target' })
      expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
    })

    it('takes a hit die of a size the character has one of left, looking up no combat', async () => {
      given()

      await expect(createRollRequest(character, hitDie)).resolves.toEqual({
        id: 'req-1',
      })
      expect(prismaMock.combat.findMany).not.toHaveBeenCalled()
      expect(prismaMock.rollRequest.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ kind: 'hitDie', payload: hitDie }),
        select: { id: true },
      })
    })

    it('refuses a hit die with none of its size left, or where the game takes none', async () => {
      const [fighter] = sheet.classes
      given({
        data: {
          ...sheet,
          classes: [{ ...fighter, hitDice: { die: 'd10', value: 0, max: 5 } }],
        },
      })
      await expect(createRollRequest(character, hitDie)).resolves.toEqual({
        status: 422,
        reason: 'no-hit-dice',
      })

      given({ kinds: ['attack', 'formula'] })
      await expect(createRollRequest(character, hitDie)).resolves.toEqual({
        status: 409,
        reason: 'unavailable',
      })
      expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
    })

    /** Two d10 hit dice spent at once, from module 0.20.0. */
    const hitDice: RollRequestInput = {
      kind: 'hitDice',
      hitDice: [{ denomination: 'd10', count: 2 }],
      mode: 0,
      explicit: false,
      extras: [],
      dice: [{ faces: 10, results: [6, 2] }],
    }

    it('takes hit dice spent at once, as many of a size as are left, where the game takes them so', async () => {
      given({ kinds: ['hitDie', 'hitDice'] })

      await expect(createRollRequest(character, hitDice)).resolves.toEqual({
        id: 'req-1',
      })
      expect(prismaMock.combat.findMany).not.toHaveBeenCalled()
      expect(prismaMock.rollRequest.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ kind: 'hitDice', payload: hitDice }),
        select: { id: true },
      })
    })

    it('refuses hit dice spent at once where the game takes only a hit die a request, or more of a size than are left', async () => {
      given({ kinds: ['attack', 'hitDie', 'formula'] })
      await expect(createRollRequest(character, hitDice)).resolves.toEqual({
        status: 409,
        reason: 'unavailable',
      })

      // Thorin's Fighter levels have 3 of their 5 d10s left.
      given({ kinds: ['hitDie', 'hitDice'] })
      await expect(
        createRollRequest(character, {
          ...hitDice,
          hitDice: [{ denomination: 'd10', count: 4 }],
          dice: [{ faces: 10, results: [6, 2, 1, 1] }],
        }),
      ).resolves.toEqual({ status: 422, reason: 'no-hit-dice' })
      expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
    })

    it.each([
      ['nineteen', 19, { id: 'req-1' }],
      ['twenty', 20, { status: 429, reason: 'busy' }],
    ])(
      'counts hit dice spent at once one roll toward the minute, with %s made in it before',
      async (_name, lastMinute, taken) => {
        given({ kinds: ['hitDie', 'hitDice'] })
        prismaMock.rollRequest.count.mockReset()
        prismaMock.rollRequest.count
          .mockResolvedValueOnce(0)
          .mockResolvedValueOnce(lastMinute)

        await expect(
          createRollRequest(character, {
            ...hitDice,
            hitDice: [{ denomination: 'd10', count: 3 }],
            dice: [{ faces: 10, results: [6, 2, 1] }],
          }),
        ).resolves.toEqual(taken)
      },
    )

    it("takes an activity's own formula with the dice it throws, where the game takes it", async () => {
      given()
      await expect(createRollRequest(character, light)).resolves.toEqual({
        id: 'req-1',
      })
      expect(prismaMock.rollRequest.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ kind: 'formula', payload: light }),
        select: { id: true },
      })

      await expect(
        createRollRequest(character, {
          ...light,
          dice: [{ faces: 6, results: [2] }],
        }),
      ).resolves.toEqual({ status: 422, reason: 'dice' })

      given({ kinds: ['attack', 'hitDie'] })
      await expect(createRollRequest(character, light)).resolves.toEqual({
        status: 409,
        reason: 'unavailable',
      })
      expect(prismaMock.rollRequest.create).toHaveBeenCalledTimes(1)
    })
  })

  describe('createRollRequest, from a link in a description', () => {
    /**
     * Second Wind's description, as held: a save the table may be asked for, one in a secret,
     * damage, a roll of its own, and a check.
     */
    const described = sanitizeSheetHtml(
      '<p>Each creature makes a <span class="ss-save roll" data-n="0" data-ability="dex" data-dc="15">DC 15 Dexterity</span> saving throw, taking ' +
        '<span class="ss-damage roll" data-n="1" data-formulas="2d6&amp;1d4" data-types="fire|cold&amp;">2d6 fire or cold and 1d4</span> damage, ' +
        'and <span class="ss-roll roll" data-n="2" data-formula="1d6 + 2">1d6 + 2</span> more.</p>' +
        '<section class="secret"><p>Or a <span class="ss-save roll" data-n="3" data-ability="wis">Wisdom</span> saving throw.</p></section>' +
        '<p>Climbing out takes a <span class="ss-check roll" data-n="4" data-checks="skill:str:ath|tool:dex:thief" data-dc="15">DC 15 Strength (Athletics) or Dexterity (Thieves’ Tools)</span> check.</p>',
      'https://my-game.forge-vtt.com',
    )
    const linked: RollRequestInput = {
      kind: 'ask',
      text: TEXTS.secondWind,
      link: 0,
      mode: 0,
      explicit: false,
      extras: [],
      dice: [],
    }
    const given = ({
      html = described as string | null,
      asks = 0,
      features = [] as string[],
      sheet = fullerSheet() as object,
    } = {}) => {
      prismaMock.campaign.findUnique.mockResolvedValue({
        ...takingRolls,
        rollFeatures: features,
        rollKinds: [
          'save',
          'skill',
          'tool',
          'ability',
          'ask',
          'textDamage',
          'textRoll',
        ],
      } as any)
      prismaMock.actorSheet.findUnique.mockResolvedValue({
        data: sheet,
      } as any)
      prismaMock.sheetText.findUnique.mockResolvedValue(
        html === null ? null : ({ html } as any),
      )
      prismaMock.rollRequest.count
        .mockResolvedValueOnce(0)
        .mockResolvedValueOnce(0)
        .mockResolvedValueOnce(asks)
      prismaMock.rollRequest.create.mockResolvedValue({ id: 'req-1' } as any)
    }

    it('asks the table for a save a description on the sheet calls for, as held', async () => {
      given()

      await expect(createRollRequest(character, linked)).resolves.toEqual({
        id: 'req-1',
      })
      expect(prismaMock.sheetText.findUnique).toHaveBeenCalledWith({
        where: { campaignHash: { campaignId: 'c1', hash: TEXTS.secondWind } },
        select: { html: true },
      })
      expect(prismaMock.rollRequest.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ kind: 'ask', payload: linked }),
        select: { id: true },
      })
    })

    it('counts the asks the game made or may yet make in the last minute, at most three', async () => {
      given()
      await createRollRequest(character, linked)

      expect(prismaMock.rollRequest.count).toHaveBeenCalledTimes(3)
      expect(prismaMock.rollRequest.count).toHaveBeenLastCalledWith({
        where: {
          characterId: 'char-1',
          kind: 'ask',
          status: { in: ['pending', 'claimed', 'done'] },
          createdAt: { gt: ago(60_000) },
        },
      })

      given({ asks: 3 })
      await expect(createRollRequest(character, linked)).resolves.toEqual({
        status: 429,
        reason: 'busy',
      })
      expect(prismaMock.rollRequest.create).toHaveBeenCalledTimes(1)
    })

    it('counts no asks for any other roll, and looks up no description for one without a link', async () => {
      given()
      await createRollRequest(character, {
        kind: 'save',
        key: 'dex',
        mode: 0,
        explicit: false,
        extras: [],
        dice: [{ faces: 20, results: [11] }],
      })

      expect(prismaMock.rollRequest.count).toHaveBeenCalledTimes(2)
      expect(prismaMock.sheetText.findUnique).not.toHaveBeenCalled()
      expect(prismaMock.rollRequest.create).toHaveBeenCalled()
    })

    it.each([
      ['a link in a secret', { link: 3 }, 'secret'],
      ['damage', { link: 1 }, 'link'],
      ['a link the description has not', { link: 9 }, 'link'],
      ['a description not on the sheet', { text: 'ffffffffffffff' }, 'gone'],
    ])('refuses to ask the table for %s', async (_name, fields, reason) => {
      given()

      await expect(
        createRollRequest(character, { ...linked, ...fields }),
      ).resolves.toEqual({ status: 422, reason })
      expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
    })

    it('refuses a link in a description not held here', async () => {
      given({ html: null })

      await expect(createRollRequest(character, linked)).resolves.toEqual({
        status: 422,
        reason: 'gone',
      })
    })

    it("rolls a player's own save a description calls for with an ability it names", async () => {
      const save: RollRequestInput = {
        ...linked,
        kind: 'save',
        key: 'dex',
        dice: [{ faces: 20, results: [11] }],
      }
      given()
      await expect(createRollRequest(character, save)).resolves.toEqual({
        id: 'req-1',
      })

      given()
      await expect(
        createRollRequest(character, { ...save, key: 'str' }),
      ).resolves.toEqual({ status: 422, reason: 'link' })
    })

    it('asks the table for a check a description calls for', async () => {
      given()

      await expect(
        createRollRequest(character, { ...linked, link: 4 }),
      ).resolves.toEqual({ id: 'req-1' })
    })

    it("rolls a player's own check a description calls for, one of its ways, a tool the character hasn't too", async () => {
      const check: RollRequestInput = {
        ...linked,
        kind: 'skill',
        key: 'ath',
        link: 4,
        dice: [{ faces: 20, results: [11] }],
      }
      given()
      await expect(createRollRequest(character, check)).resolves.toEqual({
        id: 'req-1',
      })
      expect(prismaMock.rollRequest.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ kind: 'skill', payload: check }),
        select: { id: true },
      })

      given()
      await expect(
        createRollRequest(character, { ...check, kind: 'tool', key: 'thief' }),
      ).resolves.toEqual({ id: 'req-1' })

      given()
      await expect(
        createRollRequest(character, { ...check, key: 'prc' }),
      ).resolves.toEqual({ status: 422, reason: 'link' })

      given()
      await expect(
        createRollRequest(character, { ...check, kind: 'ability', key: 'str' }),
      ).resolves.toEqual({ status: 422, reason: 'link' })
    })

    it("rolls a description's damage and roll with the dice their formulas throw", async () => {
      const textDamage: RollRequestInput = {
        ...linked,
        kind: 'textDamage',
        link: 1,
        dice: [
          { faces: 6, results: [2, 5] },
          { faces: 4, results: [3] },
        ],
        types: ['cold'],
      }
      given()
      await expect(createRollRequest(character, textDamage)).resolves.toEqual({
        id: 'req-1',
      })

      given()
      await expect(
        createRollRequest(character, { ...textDamage, types: ['acid'] }),
      ).resolves.toEqual({ status: 422, reason: 'type' })

      const textRoll: RollRequestInput = {
        ...linked,
        kind: 'textRoll',
        link: 2,
        dice: [{ faces: 6, results: [4] }],
      }
      given()
      await expect(createRollRequest(character, textRoll)).resolves.toEqual({
        id: 'req-1',
      })

      given()
      await expect(
        createRollRequest(character, { ...textRoll, dice: [] }),
      ).resolves.toEqual({ status: 422, reason: 'dice' })
    })

    it("rolls a description's damage changed, where the game takes it so, and as a critical hit's, as the sheet says the world makes one", async () => {
      /** A sheet from module 0.19.0, whose world doubles a critical hit's dice. */
      const sheet = {
        ...fullerSheet(),
        critical: {
          perDie: 2,
          multiplyNumeric: false,
          powerfulCritical: false,
          altered: false,
        },
      }
      const critical: RollRequestInput = {
        ...linked,
        kind: 'textDamage',
        link: 1,
        critical: true,
        modifiers: { extra: 1, maximize: true },
        dice: [
          { faces: 6, results: [6, 6, 6, 6, 6, 6] },
          { faces: 4, results: [4, 4] },
        ],
      }
      given({ features: ['modifiers'], sheet })
      await expect(createRollRequest(character, critical)).resolves.toEqual({
        id: 'req-1',
      })
      expect(prismaMock.rollRequest.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          kind: 'textDamage',
          payload: critical,
        }),
        select: { id: true },
      })

      // Changed, only where the game takes damage changed.
      given({ sheet })
      await expect(createRollRequest(character, critical)).resolves.toEqual({
        status: 409,
        reason: 'unavailable',
      })

      // A critical hit's alone, where it doesn't.
      const plain = {
        ...critical,
        modifiers: undefined,
        dice: [
          { faces: 6, results: [1, 2, 3, 4] },
          { faces: 4, results: [1, 2] },
        ],
      }
      given({ sheet })
      await expect(createRollRequest(character, plain)).resolves.toEqual({
        id: 'req-1',
      })

      // Not with the dice its world doesn't throw.
      given({ sheet })
      await expect(
        createRollRequest(character, {
          ...plain,
          dice: [
            { faces: 6, results: [1, 2] },
            { faces: 4, results: [1] },
          ],
        }),
      ).resolves.toEqual({ status: 422, reason: 'dice' })

      // Nor where the sheet, from before module 0.19.0, doesn't say how it makes one, nor
      // takes it changed.
      given({ features: ['modifiers'] })
      await expect(createRollRequest(character, plain)).resolves.toEqual({
        status: 422,
        reason: 'dice',
      })
      given({ features: ['modifiers'] })
      await expect(
        createRollRequest(character, {
          ...linked,
          kind: 'textDamage',
          link: 1,
          modifiers: { maximize: true },
          dice: [
            { faces: 6, results: [6, 6] },
            { faces: 4, results: [4] },
          ],
        }),
      ).resolves.toEqual({ status: 422, reason: 'unavailable' })
    })

    it("changes a description's damage that takes a die away only where the game changes the die it adds, from module 0.21.0", async () => {
      /** Withering Touch's 3 - 1d4 + 2d6, as held. */
      const withering = sanitizeSheetHtml(
        '<p>It deals <span class="ss-damage roll" data-n="0" data-formulas="3 - 1d4 + 2d6" data-types="necrotic">3 - 1d4 + 2d6</span> damage.</p>',
        'https://my-game.forge-vtt.com',
      )
      const sheet = {
        ...fullerSheet(),
        critical: {
          perDie: 2,
          multiplyNumeric: false,
          powerfulCritical: false,
          altered: false,
        },
      }
      const more: RollRequestInput = {
        ...linked,
        kind: 'textDamage',
        link: 0,
        modifiers: { extra: 1 },
        dice: [
          { faces: 4, results: [2] },
          { faces: 6, results: [3, 4, 5] },
        ],
      }
      // A module before 0.21.0 would throw a d4 more, and less damage.
      given({ html: withering, features: ['modifiers'], sheet })
      await expect(createRollRequest(character, more)).resolves.toEqual({
        status: 422,
        reason: 'dice',
      })
      expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()

      given({ html: withering, features: ['modifiers', 'signedDice'], sheet })
      await expect(createRollRequest(character, more)).resolves.toEqual({
        id: 'req-1',
      })
      expect(prismaMock.rollRequest.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ kind: 'textDamage', payload: more }),
        select: { id: true },
      })
    })

    it('refuses a link the game does not take', async () => {
      given()
      prismaMock.campaign.findUnique.mockResolvedValue(takingRolls as any)

      await expect(createRollRequest(character, linked)).resolves.toEqual({
        status: 409,
        reason: 'unavailable',
      })
    })
  })

  describe('createRollRequest, for a check an activity asks for, from module 0.21.0', () => {
    /** Thieves' Tools' Pick a Lock, Rook's own to make. */
    const lock: RollRequestInput = {
      kind: 'tool',
      key: 'thief',
      item: 'tools',
      activity: 'pick',
      mode: 0,
      explicit: false,
      extras: [],
      dice: [{ faces: 20, results: [9] }],
    }

    it('takes it where the game makes it against the activity', async () => {
      givenRook(['activityChecks'])

      await expect(createRollRequest(character, lock)).resolves.toEqual({
        id: 'req-1',
      })
      expect(prismaMock.rollRequest.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ kind: 'tool', payload: lock }),
        select: { id: true },
      })
    })

    it("refuses it, without looking further, where the game doesn't make it so, but not a plain check", async () => {
      givenRook(['modifiers', 'prompts', 'areaAttacks'])

      for (const input of [
        lock,
        { ...lock, kind: 'skill' as const, key: 'slt', activity: 'fh-slt' },
        { ...lock, kind: 'ability' as const, key: 'dex' },
      ]) {
        await expect(createRollRequest(character, input)).resolves.toEqual({
          status: 409,
          reason: 'unavailable',
        })
      }
      expect(prismaMock.actorSheet.findUnique).not.toHaveBeenCalled()
      expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()

      await expect(
        createRollRequest(character, {
          ...lock,
          item: undefined,
          activity: undefined,
        }),
      ).resolves.toEqual({ id: 'req-1' })
    })

    it('refuses one the activity has no such way to make, as the sheet says', async () => {
      givenRook(['activityChecks'])

      await expect(
        createRollRequest(character, { ...lock, kind: 'skill', key: 'slt' }),
      ).resolves.toEqual({ status: 422, reason: 'unknown' })
      expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
    })
  })

  describe('recordCommandResult', () => {
    beforeEach(() => {
      prismaMock.rollRequest.updateMany.mockResolvedValue({ count: 1 })
    })

    it('routes a dish’s result, from module 0.38.0, by its prefix alone, never to a roll', async () => {
      prismaMock.cookbookDish.updateMany.mockResolvedValue({ count: 1 })

      await recordCommandResult('c1', dishResult({ id: 'dish-row-1' }))

      expect(prismaMock.rollRequest.updateMany).not.toHaveBeenCalled()
      expect(prismaMock.rollRequest.findFirst).not.toHaveBeenCalled()
      expect(prismaMock.cookbookDish.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ id: 'row-1', campaignId: 'c1' }),
          data: expect.objectContaining({ status: 'delivered' }),
        }),
      )
    })

    describe('a note command’s, from module 0.34.0', () => {
      const WRITE = '7d2c3f5e-1b0a-4c8e-9f6d-2a1b3c4d5e6f'
      const noteResult = {
        id: `${WRITE}.2`,
        status: 'done' as const,
        reason: null,
        error: null,
        messageId: null,
        visible: false,
        rolls: [],
        note: { id: 'goblinCaveNote01', rev: null },
      }

      beforeEach(() => {
        prismaMock.rollRequest.updateMany.mockResolvedValue({ count: 0 })
        prismaMock.$transaction.mockImplementation((run: any) =>
          run(prismaMock),
        )
        prismaMock.journalWrite.updateMany.mockResolvedValue({ count: 1 })
        prismaMock.journalWrite.findUnique.mockResolvedValue({
          id: WRITE,
          bookId: 'book-1',
          noteId: 'goblinCaveNote01',
          op: 'update',
        } as any)
      })

      it('is no roll: it reaches the change handed over under its id and number', async () => {
        await recordCommandResult('c1', noteResult)

        expect(prismaMock.journalWrite.updateMany).toHaveBeenCalledWith({
          where: { id: WRITE, seq: 2, campaignId: 'c1', status: 'claimed' },
          data: { status: 'made', reason: null },
        })
        expect(prismaMock.rollRequest.findFirst).not.toHaveBeenCalled()
      })

      it('leaves notes alone for a roll answered already, whose id names no change', async () => {
        await recordCommandResult('c1', { ...noteResult, id: 'req-1' })

        expect(prismaMock.journalWrite.updateMany).not.toHaveBeenCalled()
      })

      it('is no roll for an order of a group’s notes either, from module 0.35.0: it reaches the order under its id and number', async () => {
        const ORDER = '99999999-9999-4999-8999-999999999999'
        prismaMock.journalWrite.updateMany.mockResolvedValue({ count: 0 })
        prismaMock.journalOrder.findUnique.mockResolvedValue({
          bookId: 'book-1',
          chapterId: '',
        } as any)
        prismaMock.journalOrder.updateMany.mockResolvedValue({ count: 1 })
        prismaMock.journalNote.findMany.mockResolvedValue([])

        await recordCommandResult('c1', {
          id: `${ORDER}.3`,
          status: 'done',
          reason: null,
          error: null,
          messageId: null,
          visible: false,
          rolls: [],
          order: { chapter: null, ids: ['looseNote0000001'] },
        })

        expect(prismaMock.journalOrder.updateMany).toHaveBeenCalledWith({
          where: { id: ORDER, seq: 3, campaignId: 'c1', status: 'claimed' },
          data: { status: 'made', reason: null },
        })
        expect(prismaMock.rollRequest.findFirst).not.toHaveBeenCalled()
      })
    })

    it("records what became of a fetched roll of the campaign's", async () => {
      const result = {
        id: 'req-1',
        status: 'done' as const,
        reason: null,
        error: null,
        messageId: 'msg-1',
        visible: true,
        rolls: [],
      }
      await recordCommandResult('c1', result)

      // Made after all, once the module said it took too long, it counts too.
      expect(prismaMock.rollRequest.updateMany).toHaveBeenCalledWith({
        where: {
          id: 'req-1',
          campaignId: 'c1',
          OR: [
            { status: 'claimed' },
            {
              status: 'failed',
              result: { path: ['reason'], equals: 'timeout' },
            },
          ],
        },
        data: { status: 'done', result, completedAt: new Date(NOW) },
      })
    })

    it('records a roll that failed only while it was still to be answered', async () => {
      const result = {
        id: 'req-1',
        status: 'failed' as const,
        reason: 'timeout',
        error: null,
        messageId: null,
        visible: false,
        rolls: [],
      }
      await recordCommandResult('c1', result)

      expect(prismaMock.rollRequest.updateMany).toHaveBeenCalledWith({
        where: { id: 'req-1', campaignId: 'c1', OR: [{ status: 'claimed' }] },
        data: { status: 'failed', result, completedAt: new Date(NOW) },
      })
      // Nothing it answered is closed: it may be answered again.
      expect(prismaMock.rollPrompt.updateMany).not.toHaveBeenCalled()
    })

    it('records hit dice the game spent some of before it stopped, once the module had said they took too long, as made after all', async () => {
      const result = {
        id: 'req-1',
        status: 'failed' as const,
        reason: 'timeout',
        error: null,
        messageId: 'msg-1',
        visible: true,
        rolls: [],
        healed: 9,
        spent: { count: 3, made: 1 },
      }
      await recordCommandResult('c1', result)

      expect(prismaMock.rollRequest.updateMany).toHaveBeenCalledWith({
        where: {
          id: 'req-1',
          campaignId: 'c1',
          OR: [
            { status: 'claimed' },
            {
              status: 'failed',
              result: { path: ['reason'], equals: 'timeout' },
            },
          ],
        },
        data: { status: 'failed', result, completedAt: new Date(NOW) },
      })
      // Changed on purpose (item 106): whose it was is read first, as only a player's answer that
      // closed nothing the game asked tells the campaign's pages nothing.
      expect(prismaMock.rollPrompt.updateMany).not.toHaveBeenCalled()
      expect(prismaMock.campaign.update).not.toHaveBeenCalled()
    })

    it('records hit dice the game spent none of only while they were still to be answered', async () => {
      const result = {
        id: 'req-1',
        status: 'failed' as const,
        reason: 'full-hp',
        error: null,
        messageId: null,
        visible: false,
        rolls: [],
        spent: { count: 3, made: 0 },
      }
      await recordCommandResult('c1', result)

      expect(prismaMock.rollRequest.updateMany).toHaveBeenCalledWith({
        where: { id: 'req-1', campaignId: 'c1', OR: [{ status: 'claimed' }] },
        data: { status: 'failed', result, completedAt: new Date(NOW) },
      })
    })

    describe('of a save answering what the game asked', () => {
      const result = {
        id: 'req-1',
        status: 'done' as const,
        reason: null,
        error: null,
        messageId: 'msg-2',
        visible: true,
        rolls: [],
        outcome: 'failure' as const,
      }
      beforeEach(() => {
        prismaMock.rollRequest.findFirst.mockResolvedValue({
          payload: { kind: 'save', key: 'dex', prompt: 'msg1-thorin' },
        } as any)
      })

      it("closes the prompt it answered, telling its player's page", async () => {
        prismaMock.rollPrompt.updateMany.mockResolvedValue({ count: 1 })

        await recordCommandResult('c1', result)

        expect(prismaMock.rollRequest.findFirst).toHaveBeenCalledWith({
          where: { id: 'req-1', campaignId: 'c1' },
          select: { payload: true, role: true },
        })
        expect(prismaMock.rollPrompt.updateMany).toHaveBeenCalledWith({
          where: { campaignId: 'c1', promptId: 'msg1-thorin', closedAt: null },
          data: { closedAt: new Date(NOW), closedReason: 'answered' },
        })
        expect(prismaMock.campaign.update).toHaveBeenCalledWith({
          where: { id: 'c1' },
          data: { version: { increment: 1 } },
        })
      })

      it('closes a prompt the game said no longer waits, as it said, and only once', async () => {
        prismaMock.rollPrompt.updateMany.mockResolvedValue({ count: 0 })

        await recordCommandResult('c1', {
          ...result,
          status: 'failed',
          reason: 'prompt',
          error: 'expired',
          outcome: null,
        })

        expect(prismaMock.rollPrompt.updateMany).toHaveBeenCalledWith(
          expect.objectContaining({
            data: { closedAt: new Date(NOW), closedReason: 'expired' },
          }),
        )
        // The module said so already: its page has been told.
        expect(prismaMock.campaign.update).not.toHaveBeenCalled()
      })

      it("changes nothing for a result it didn't record", async () => {
        prismaMock.rollRequest.updateMany.mockResolvedValue({ count: 0 })

        await recordCommandResult('c1', result)

        expect(prismaMock.rollRequest.findFirst).not.toHaveBeenCalled()
        expect(prismaMock.rollPrompt.updateMany).not.toHaveBeenCalled()
      })
    })

    describe("of the Gamemaster's roll as a character, listing the messages it made (module 0.25.0)", () => {
      const result = {
        id: 'req-gm',
        status: 'done' as const,
        reason: null,
        error: null,
        messageId: 'm-roll',
        visible: true,
        rolls: [],
        messages: ['m-roll', 'm-outcome'],
      }

      it("marks those of the campaign's messages held already as the Gamemaster's, telling its pages", async () => {
        heldAs('gm')
        prismaMock.chatMessage.updateMany.mockResolvedValue({ count: 2 })

        await recordCommandResult('c1', result)

        expect(prismaMock.chatMessage.updateMany).toHaveBeenCalledWith({
          where: {
            campaignId: 'c1',
            messageId: { in: ['m-roll', 'm-outcome'] },
            byGm: false,
          },
          data: { byGm: true },
        })
        expect(prismaMock.campaign.update).toHaveBeenCalledWith({
          where: { id: 'c1' },
          data: { version: { increment: 1 } },
        })
        // Told last, or a page that asks in between would show them unmarked.
        expect(queriesMade()).toEqual([
          'rollRequest.updateMany',
          'rollRequest.findFirst',
          'chatMessage.updateMany',
          'campaign.update',
        ])
      })

      // Changed on purpose (item 106): once a roll has ended, only the version tells its player's
      // page of an answer that comes after all, so every answer moves it, whatever it marked.
      it.each<[string, Partial<CommandResult>]>([
        ['made, none of its messages held yet', {}],
        ['not made', { status: 'failed', reason: 'error', messages: [] }],
        [
          'of hit dice, late, some of them made before it stopped',
          {
            status: 'failed',
            reason: 'timeout',
            messages: [],
            spent: { count: 3, made: 1 },
          },
        ],
      ])("tells its campaign's pages of an answer %s", async (_, fields) => {
        heldAs('gm')
        prismaMock.chatMessage.updateMany.mockResolvedValue({ count: 0 })

        await recordCommandResult('c1', { ...result, ...fields })

        expect(prismaMock.campaign.update).toHaveBeenCalledTimes(1)
        expect(prismaMock.campaign.update).toHaveBeenCalledWith({
          where: { id: 'c1' },
          data: { version: { increment: 1 } },
        })
      })

      it("never marks a player's roll's, whatever its result lists", async () => {
        heldAs('player')

        await recordCommandResult('c1', result)

        expect(prismaMock.chatMessage.updateMany).not.toHaveBeenCalled()
        expect(prismaMock.campaign.update).not.toHaveBeenCalled()
      })

      it("marks nothing for a result it didn't record, as a second answer", async () => {
        heldAs('gm')
        prismaMock.rollRequest.updateMany.mockResolvedValue({ count: 0 })

        await recordCommandResult('c1', result)

        expect(prismaMock.chatMessage.updateMany).not.toHaveBeenCalled()
        expect(prismaMock.campaign.update).not.toHaveBeenCalled()
      })

      it('marks nothing for a roll that made none', async () => {
        heldAs('gm')

        await recordCommandResult('c1', {
          ...result,
          status: 'failed',
          messages: [],
        })

        expect(prismaMock.chatMessage.updateMany).not.toHaveBeenCalled()
      })
    })
  })

  describe('findClaimCampaign', () => {
    it('reads what each claim of a check reads of the campaign, once for them all: its switches and features by name', async () => {
      prismaMock.campaign.findUnique.mockResolvedValue(null)

      await expect(findClaimCampaign('c1')).resolves.toBeNull()
      expect(prismaMock.campaign.findUnique).toHaveBeenCalledTimes(1)
      expect(prismaMock.campaign.findUnique).toHaveBeenCalledWith({
        where: { id: 'c1' },
        select: {
          helloSession: true,
          ownerId: true,
          dishesEnabled: true,
          dishVersions: true,
          notesEnabled: true,
          noteFeatures: true,
          rollFeatures: true,
          transfersEnabled: true,
          removalsEnabled: true,
          favoritesEnabled: true,
          effectsEnabled: true,
          wildShapeEnabled: true,
          hitPointsEnabled: true,
          // Changed on purpose (item 67): coins added and taken away, from module 0.49.0.
          coinsEnabled: true,
        },
      })
    })
  })

  describe('markBridgePolled', () => {
    // Changed on purpose (round 0.37.0 §7.15): each says whether the game takes favorites too.
    // Changed on purpose (round 0.38.0 §D9): and dishes from the Magical Recipe Book.
    // Changed on purpose (round 0.39.0 §1.10): and a player's own effects.
    // Changed on purpose (round 0.40.0 §10.3): and Wild Shape.
    it('tells whether the campaign lets its players use Wild Shape, from module 0.40.0, with everything else off', async () => {
      prismaMock.campaign.update.mockResolvedValue({
        rollsEnabled: false,
        transfersEnabled: false,
        removalsEnabled: false,
        notesEnabled: false,
        favoritesEnabled: false,
        dishesEnabled: false,
        effectsEnabled: false,
        wildShapeEnabled: true,
        playersSeenAt: null,
      } as any)

      await expect(markBridgePolled('c1')).resolves.toEqual({
        rollsEnabled: false,
        transfersEnabled: false,
        removalsEnabled: false,
        notesEnabled: false,
        favoritesEnabled: false,
        dishesEnabled: false,
        effectsEnabled: false,
        wildShapeEnabled: true,
        playersPresent: false,
      })
    })

    it('tells whether the campaign lets its players change their own effects, from module 0.39.0, with everything else off', async () => {
      prismaMock.campaign.update.mockResolvedValue({
        rollsEnabled: false,
        transfersEnabled: false,
        removalsEnabled: false,
        notesEnabled: false,
        favoritesEnabled: false,
        dishesEnabled: false,
        effectsEnabled: true,
        wildShapeEnabled: false,
        playersSeenAt: null,
      } as any)

      await expect(markBridgePolled('c1')).resolves.toEqual({
        rollsEnabled: false,
        transfersEnabled: false,
        removalsEnabled: false,
        notesEnabled: false,
        favoritesEnabled: false,
        dishesEnabled: false,
        effectsEnabled: true,
        wildShapeEnabled: false,
        playersPresent: false,
      })
    })

    it('tells whether the game takes dishes from the Magical Recipe Book, from module 0.38.0, with everything else off', async () => {
      prismaMock.campaign.update.mockResolvedValue({
        rollsEnabled: false,
        transfersEnabled: false,
        removalsEnabled: false,
        notesEnabled: false,
        favoritesEnabled: false,
        dishesEnabled: true,
        effectsEnabled: false,
        wildShapeEnabled: false,
        playersSeenAt: null,
      } as any)

      await expect(markBridgePolled('c1')).resolves.toEqual({
        rollsEnabled: false,
        transfersEnabled: false,
        removalsEnabled: false,
        notesEnabled: false,
        favoritesEnabled: false,
        dishesEnabled: true,
        effectsEnabled: false,
        wildShapeEnabled: false,
        playersPresent: false,
      })
    })

    it('tells whether the game takes favorites, from module 0.37.0, with everything else off', async () => {
      prismaMock.campaign.update.mockResolvedValue({
        rollsEnabled: false,
        transfersEnabled: false,
        removalsEnabled: false,
        notesEnabled: false,
        favoritesEnabled: true,
        dishesEnabled: false,
        effectsEnabled: false,
        wildShapeEnabled: false,
        playersSeenAt: null,
      } as any)

      await expect(markBridgePolled('c1')).resolves.toEqual({
        rollsEnabled: false,
        transfersEnabled: false,
        removalsEnabled: false,
        notesEnabled: false,
        favoritesEnabled: true,
        dishesEnabled: false,
        effectsEnabled: false,
        wildShapeEnabled: false,
        playersPresent: false,
      })
    })

    it('tells whether the game keeps journal notes, from module 0.34.0, with rolls, moves and removals off', async () => {
      prismaMock.campaign.update.mockResolvedValue({
        rollsEnabled: false,
        transfersEnabled: false,
        removalsEnabled: false,
        notesEnabled: true,
        favoritesEnabled: false,
        dishesEnabled: false,
        effectsEnabled: false,
        wildShapeEnabled: false,
        playersSeenAt: null,
      } as any)

      await expect(markBridgePolled('c1')).resolves.toEqual({
        rollsEnabled: false,
        transfersEnabled: false,
        removalsEnabled: false,
        notesEnabled: true,
        favoritesEnabled: false,
        dishesEnabled: false,
        effectsEnabled: false,
        wildShapeEnabled: false,
        playersPresent: false,
      })
    })

    it('notes the fetch, and tells whether players are about', async () => {
      prismaMock.campaign.update.mockResolvedValue({
        rollsEnabled: true,
        transfersEnabled: false,
        removalsEnabled: false,
        notesEnabled: false,
        favoritesEnabled: false,
        dishesEnabled: false,
        effectsEnabled: false,
        wildShapeEnabled: false,
        playersSeenAt: ago(60_000),
      } as any)

      await expect(markBridgePolled('c1')).resolves.toEqual({
        rollsEnabled: true,
        transfersEnabled: false,
        removalsEnabled: false,
        notesEnabled: false,
        favoritesEnabled: false,
        dishesEnabled: false,
        effectsEnabled: false,
        wildShapeEnabled: false,
        playersPresent: true,
      })
      expect(prismaMock.campaign.update).toHaveBeenCalledWith({
        where: { id: 'c1' },
        data: { bridgePolledAt: new Date(NOW), lastSeenAt: new Date(NOW) },
        select: {
          rollsEnabled: true,
          transfersEnabled: true,
          removalsEnabled: true,
          notesEnabled: true,
          // Changed on purpose (round 0.37.0 §7.15): favorites, from module 0.37.0.
          favoritesEnabled: true,
          // Changed on purpose (round 0.38.0 §D9): dishes, from module 0.38.0.
          dishesEnabled: true,
          // Changed on purpose (round 0.39.0 §1.10): a player's own effects, from module 0.39.0.
          effectsEnabled: true,
          // Changed on purpose (round 0.40.0 §10.3): Wild Shape, from module 0.40.0.
          wildShapeEnabled: true,
          // Changed on purpose (v0.44): hit points set, from module 0.44.0.
          hitPointsEnabled: true,
          // Changed on purpose (item 67): coins added and taken away, from module 0.49.0.
          coinsEnabled: true,
          playersSeenAt: true,
        },
      })
    })

    it('tells whether the game removes characters’ items, from module 0.33.0, with rolls and moves off', async () => {
      prismaMock.campaign.update.mockResolvedValue({
        rollsEnabled: false,
        transfersEnabled: false,
        removalsEnabled: true,
        notesEnabled: false,
        favoritesEnabled: false,
        dishesEnabled: false,
        effectsEnabled: false,
        wildShapeEnabled: false,
        playersSeenAt: null,
      } as any)

      await expect(markBridgePolled('c1')).resolves.toEqual({
        rollsEnabled: false,
        transfersEnabled: false,
        removalsEnabled: true,
        notesEnabled: false,
        favoritesEnabled: false,
        dishesEnabled: false,
        effectsEnabled: false,
        wildShapeEnabled: false,
        playersPresent: false,
      })
    })

    it('tells whether the campaign takes moves of items and coins, from module 0.31.0, with rolls off', async () => {
      prismaMock.campaign.update.mockResolvedValue({
        rollsEnabled: false,
        transfersEnabled: true,
        removalsEnabled: false,
        notesEnabled: false,
        favoritesEnabled: false,
        dishesEnabled: false,
        effectsEnabled: false,
        wildShapeEnabled: false,
        playersSeenAt: null,
      } as any)

      await expect(markBridgePolled('c1')).resolves.toEqual({
        rollsEnabled: false,
        transfersEnabled: true,
        removalsEnabled: false,
        notesEnabled: false,
        favoritesEnabled: false,
        dishesEnabled: false,
        effectsEnabled: false,
        wildShapeEnabled: false,
        playersPresent: false,
      })
    })

    it.each([
      ['away where none has been', null, false],
      // Changed on purpose (item 106): for a quarter of an hour, no longer for two minutes.
      ['away once none has been for fifteen minutes', ago(900_000), false],
      ['here for fourteen minutes after the last', ago(840_000), true],
    ])('tells players are %s', async (_name, playersSeenAt, playersPresent) => {
      prismaMock.campaign.update.mockResolvedValue({
        rollsEnabled: false,
        transfersEnabled: false,
        removalsEnabled: false,
        notesEnabled: false,
        favoritesEnabled: false,
        dishesEnabled: false,
        effectsEnabled: false,
        wildShapeEnabled: false,
        playersSeenAt,
      } as any)

      await expect(markBridgePolled('c1')).resolves.toEqual({
        rollsEnabled: false,
        transfersEnabled: false,
        removalsEnabled: false,
        notesEnabled: false,
        favoritesEnabled: false,
        dishesEnabled: false,
        effectsEnabled: false,
        wildShapeEnabled: false,
        playersPresent,
      })
    })
  })

  describe('noteTableOpen', () => {
    it("notes a character's table open at most once every five seconds, in the database", async () => {
      await noteTableOpen('char-seen')
      // By its id, one statement: one lent to its player counts by this row too (`tableOpen`).
      expect(prismaMock.character.update).toHaveBeenCalledWith({
        where: { id: 'char-seen' },
        data: { tableSeenAt: new Date(NOW) },
        select: { id: true },
      })

      jest.setSystemTime(NOW + 4900)
      await noteTableOpen('char-seen')
      expect(prismaMock.character.update).toHaveBeenCalledTimes(1)

      await noteTableOpen('char-other')
      expect(prismaMock.character.update).toHaveBeenCalledTimes(2)

      jest.setSystemTime(NOW + 5000)
      await noteTableOpen('char-seen')
      expect(prismaMock.character.update).toHaveBeenCalledTimes(3)
      expect(prismaMock.character.update).toHaveBeenLastCalledWith(
        expect.objectContaining({
          data: { tableSeenAt: new Date(NOW + 5000) },
        }),
      )
    })
  })

  describe('openActorIds', () => {
    it('lists the actors of the characters whose tables were open in the last fifteen seconds, once each', async () => {
      // Each as the module names actors, which it reads back; none it would drop.
      prismaMock.character.findMany.mockResolvedValue([
        { actorId: 'balin' },
        { actorId: 'thorin' },
        { actorId: 'thorin' },
        { actorId: 'actor-dwalin' },
        { actorId: null },
      ] as any)

      await expect(openActorIds('c1')).resolves.toEqual(['balin', 'thorin'])
      expect(prismaMock.character.findMany).toHaveBeenCalledWith({
        where: {
          campaignId: 'c1',
          actorId: { not: null },
          OR: [
            { tableSeenAt: { gt: ago(15_000) } },
            // One lent to another player, by that player's own character's page (item 107).
            {
              loan: {
                is: {
                  guestCharacter: { is: { tableSeenAt: { gt: ago(15_000) } } },
                },
              },
            },
          ],
        },
        orderBy: { actorId: 'asc' },
        take: 200,
        select: { actorId: true },
      })
    })
  })

  describe('notePlayersSeen', () => {
    it('notes players present at most once every half minute', async () => {
      await notePlayersSeen('c-seen')
      expect(prismaMock.campaign.update).toHaveBeenCalledWith({
        where: { id: 'c-seen' },
        data: { playersSeenAt: new Date(NOW) },
        select: { id: true },
      })

      jest.setSystemTime(NOW + 29_000)
      await notePlayersSeen('c-seen')
      expect(prismaMock.campaign.update).toHaveBeenCalledTimes(1)

      await notePlayersSeen('c-other')
      expect(prismaMock.campaign.update).toHaveBeenCalledTimes(2)

      jest.setSystemTime(NOW + 30_000)
      await notePlayersSeen('c-seen')
      expect(prismaMock.campaign.update).toHaveBeenCalledTimes(3)
    })
  })

  it('notes neither a character nor a campaign deleted meanwhile, which is no failure', async () => {
    const gone = new Prisma.PrismaClientKnownRequestError('Not found', {
      code: 'P2025',
      clientVersion: '6',
    })
    prismaMock.character.update.mockRejectedValueOnce(gone)
    prismaMock.campaign.update.mockRejectedValueOnce(gone)

    await expect(noteTableOpen('char-gone')).resolves.toBeUndefined()
    await expect(notePlayersSeen('c-gone')).resolves.toBeUndefined()
  })
})

/** The campaign's Gamemaster at Thorin's sheet, rolling as him (#156). */
const gm = (fields: Partial<SheetSeat> = {}): SheetSeat => ({
  name: 'Thorin Oakenshield',
  gameUrl: 'https://my-game.forge-vtt.com',
  campaignTitle: 'The Lonely Mountain',
  campaignId: 'c1',
  actorId: 'actor-thorin',
  role: 'gm',
  userId: 'gm-1',
  characterId: null,
  ...fields,
})
/** What the Gamemaster's rolls as Thorin are found by, here. */
const gmMade = {
  campaignId: 'c1',
  actorId: 'actor-thorin',
  role: 'gm',
  requestedById: 'gm-1',
}

/**
 * A campaign whose game takes skill checks, attacks and saves, and the Gamemaster's, or not; with
 * the rolls counted for a seat as `counts` has them.
 */
const givenGm = ({
  features = ['gmRolls'] as string[],
  counts = (): number => 0,
}: { features?: string[]; counts?: (where: any) => number } = {}) => {
  prismaMock.campaign.findUnique.mockResolvedValue({
    ...takingRolls,
    rollKinds: [...takingRolls.rollKinds, 'save', 'endEnchantment'],
    rollFeatures: features,
  } as any)
  prismaMock.actorSheet.findUnique.mockResolvedValue({
    data: fullerSheet(),
  } as any)
  prismaMock.rollRequest.count.mockImplementation(((args: any) =>
    Promise.resolve(counts(args.where))) as any)
  prismaMock.rollRequest.create.mockResolvedValue({ id: 'req-gm' } as any)
}
/** The rolls on their way, as counted for whichever seat a count names. */
const inFlight = (where: any) => (where.OR ? 3 : 0)

/** Mocks with nothing queued from earlier tests, which only clear what they were called with. */
const fresh = () => {
  for (const mock of [
    prismaMock.campaign.findUnique,
    prismaMock.actorSheet.findUnique,
    prismaMock.rollPrompt.findUnique,
    prismaMock.rollRequest.count,
    prismaMock.rollRequest.findFirst,
    prismaMock.rollRequest.findMany,
    prismaMock.rollRequest.create,
    prismaMock.rollRequest.deleteMany,
  ]) {
    mock.mockReset()
  }
}

describe("db/roll-requests, the Gamemaster's rolls as a character (#156)", () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
    fresh()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("takes the Gamemaster's roll as the character, by them, with no character of their own, counting and pruning only theirs", async () => {
    givenGm()

    await expect(createRollRequest(gm(), perception)).resolves.toEqual({
      id: 'req-gm',
    })
    expect(prismaMock.rollRequest.create).toHaveBeenCalledWith({
      data: {
        campaignId: 'c1',
        characterId: null,
        role: 'gm',
        requestedById: 'gm-1',
        actorId: 'actor-thorin',
        kind: 'skill',
        payload: perception,
        createdAt: new Date(NOW),
      },
      select: { id: true },
    })
    for (const [args] of prismaMock.rollRequest.count.mock.calls) {
      expect(args?.where).toMatchObject(gmMade)
      expect(args?.where).not.toHaveProperty('characterId')
    }
    expect(prismaMock.rollRequest.deleteMany).toHaveBeenCalledWith({
      where: { ...gmMade, createdAt: { lt: ago(86_400_000) } },
    })
  })

  it("keeps what the Gamemaster's page calls a roll, for its player to be shown it by, and never sends it to the game", async () => {
    givenGm()

    await createRollRequest(gm(), { ...perception, label: 'Perception check' })

    expect(prismaMock.rollRequest.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        role: 'gm',
        label: 'Perception check',
        payload: perception,
      }),
      select: { id: true },
    })
    const { data } = prismaMock.rollRequest.create.mock.calls[0][0]
    expect(data.payload).not.toHaveProperty('label')
  })

  it("keeps no name a player's page sends for a roll, which nothing shows", async () => {
    givenGm()

    await createRollRequest(character, { ...perception, label: 'Mine' })

    const { data } = prismaMock.rollRequest.create.mock.calls[0][0]
    expect(data).not.toHaveProperty('label')
    expect(data.payload).toEqual(perception)
  })

  it("is refused while the game doesn't make the Gamemaster's rolls, and for ending an enchantment, before anything else", async () => {
    givenGm({ features: ['prompts', 'modifiers'] })
    await expect(createRollRequest(gm(), perception)).resolves.toEqual({
      status: 409,
      reason: 'unavailable',
    })

    givenGm()
    await expect(
      createRollRequest(gm(), {
        kind: 'endEnchantment',
        mode: 0,
        explicit: false,
        extras: [],
        dice: [],
        enchantment: { item: 'club', effect: 'magicWeapon00001' },
      } as RollRequestInput),
    ).resolves.toEqual({ status: 409, reason: 'unavailable' })
    expect(prismaMock.rollRequest.count).not.toHaveBeenCalled()
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it("keeps each seat's limits apart, both ways", async () => {
    // The player has three rolls on their way: the Gamemaster still rolls.
    givenGm({
      counts: where => (where.characterId === 'char-1' ? inFlight(where) : 0),
    })
    await expect(createRollRequest(character, perception)).resolves.toEqual({
      status: 429,
      reason: 'busy',
    })
    await expect(createRollRequest(gm(), perception)).resolves.toEqual({
      id: 'req-gm',
    })

    // The Gamemaster has three: the player still rolls.
    givenGm({
      counts: where => (where.role === 'gm' ? inFlight(where) : 0),
    })
    await expect(createRollRequest(gm(), perception)).resolves.toEqual({
      status: 429,
      reason: 'busy',
    })
    await expect(createRollRequest(character, perception)).resolves.toEqual({
      id: 'req-gm',
    })
  })

  it('keeps two Gamemasters of two campaigns with the same actor apart, in counts, views and prunes', async () => {
    const other = gm({ campaignId: 'c2', userId: 'gm-2' })
    // The first has three on their way.
    givenGm({
      counts: where =>
        where.campaignId === 'c1' && where.requestedById === 'gm-1'
          ? inFlight(where)
          : 0,
    })
    await expect(createRollRequest(gm(), perception)).resolves.toEqual({
      status: 429,
      reason: 'busy',
    })
    await expect(createRollRequest(other, perception)).resolves.toEqual({
      id: 'req-gm',
    })
    expect(prismaMock.rollRequest.deleteMany).toHaveBeenCalledWith({
      where: {
        campaignId: 'c2',
        actorId: 'actor-thorin',
        role: 'gm',
        requestedById: 'gm-2',
        createdAt: { lt: ago(86_400_000) },
      },
    })

    prismaMock.rollRequest.findFirst.mockResolvedValue(null)
    await expect(getRollRequestView(other, 'req-gm')).resolves.toBeUndefined()
    expect(prismaMock.rollRequest.findFirst).toHaveBeenLastCalledWith({
      where: {
        id: 'req-gm',
        campaignId: 'c2',
        actorId: 'actor-thorin',
        role: 'gm',
        requestedById: 'gm-2',
      },
      select: expect.objectContaining({ role: true, status: true }),
    })
  })

  it("rolls damage only after the seat's own attack: never the player's", async () => {
    givenGm()
    // An attack is found only where the seat's own rolls are looked for.
    const attacks = (owner: object) =>
      prismaMock.rollRequest.findFirst.mockImplementation((({ where }: any) =>
        Promise.resolve(
          Object.entries(owner).every(([key, value]) => where[key] === value)
            ? madeSwing()
            : null,
        )) as any)
    prismaMock.rollRequest.findMany.mockResolvedValue([])

    attacks({ characterId: 'char-1' })
    await expect(createRollRequest(gm(), smash)).resolves.toEqual({
      status: 422,
      reason: 'gone',
    })

    attacks(gmMade)
    await expect(createRollRequest(gm(), smash)).resolves.toEqual({
      id: 'req-gm',
    })
    expect(prismaMock.rollRequest.findMany).toHaveBeenCalledWith({
      where: { useId: 'req-0', ...gmMade },
      select: { id: true, status: true, createdAt: true, claimedAt: true },
    })
    // And the player's damage never follows the Gamemaster's attack.
    await expect(createRollRequest(character, smash)).resolves.toEqual({
      status: 422,
      reason: 'gone',
    })
  })

  it('answers a prompt once, from either seat: the second answer is refused', async () => {
    const answer: RollRequestInput = {
      kind: 'save',
      key: 'dex',
      mode: 0,
      explicit: false,
      extras: [],
      dice: [{ faces: 20, results: [12] }],
      prompt: 'msg1-thorin',
    }
    const answered = [
      { status: 'done', createdAt: ago(5000), claimedAt: ago(4000) },
    ]
    for (const [first, second] of [
      [gm(), character],
      [character, gm()],
    ] as const) {
      givenGm({ features: ['gmRolls', 'prompts'] })
      prismaMock.rollPrompt.findUnique.mockResolvedValue(asked() as any)
      // The first seat's answer, made: found for the second, whichever it is.
      prismaMock.rollRequest.findMany.mockResolvedValue([])
      await expect(createRollRequest(first, answer)).resolves.toEqual({
        id: 'req-gm',
      })
      prismaMock.rollRequest.findMany.mockResolvedValue(answered as any)
      await expect(createRollRequest(second, answer)).resolves.toEqual({
        status: 422,
        reason: 'prompt',
      })
      for (const [args] of prismaMock.rollRequest.findMany.mock.calls) {
        expect(args?.where).toEqual({
          campaignId: 'c1',
          actorId: 'actor-thorin',
          kind: { in: ['save', 'ability', 'skill'] },
          payload: { path: ['prompt'], equals: 'msg1-thorin' },
        })
      }
      prismaMock.rollRequest.findMany.mockClear()
    }
  })

  it("hands the module the Gamemaster's roll saying it's theirs, and a player's exactly as before", async () => {
    const read = {
      helloSession: 'session-1',
      rollFeatures: ['gmRolls'],
      ownerId: 'gm-1',
    } as never
    prismaMock.rollRequest.findMany
      .mockResolvedValueOnce([{ id: 'req-1' }, { id: 'req-2' }] as any)
      .mockResolvedValueOnce([
        held('req-1', { role: 'player' }),
        held('req-2', { role: 'gm' }),
      ] as any)

    const commands = await claimRollRequests('c1', 'session-1', read)
    expect(commands).toEqual([
      { ...perception, id: 'req-1', actorId: 'actor-thorin' },
      { ...perception, id: 'req-2', actorId: 'actor-thorin', by: 'gm' },
    ])
    expect(commands[0]).not.toHaveProperty('by')
  })
})

describe("db/roll-requests, handing over the Gamemaster's rolls (#156)", () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
    fresh()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  /** Waiting rolls, as held: ten older ones of the Gamemaster's, then a player's. */
  const waiting: {
    id: string
    campaignId: string
    status: string
    role: string
    requestedById: string
    createdAt: Date
    kind?: string
  }[] = [
    ...Array.from({ length: 10 }, (_, index) => ({
      id: `gm-${index}`,
      campaignId: 'c1',
      status: 'pending',
      role: 'gm',
      requestedById: 'gm-1',
      createdAt: ago(20_000 - index),
    })),
    {
      id: 'player-1',
      campaignId: 'c1',
      status: 'pending',
      role: 'player',
      requestedById: 'user-1',
      createdAt: ago(1000),
    },
  ]
  /** Whether a row is one a `where` asks for, as far as a fetch's asks. */
  const matches = (row: (typeof waiting)[number], where: any): boolean =>
    Object.entries(where).every(([key, value]: [string, any]) => {
      if (key === 'OR') return value.some((each: any) => matches(row, each))
      if (key === 'createdAt') return row.createdAt > value.gt
      if (key === 'id') return value.in.includes(row.id)
      if (key === 'claimToken') return true
      if (key === 'kind' && typeof value === 'object') {
        return !value.notIn.includes(row.kind ?? 'skill')
      }
      if (key === 'kind') return (row.kind ?? 'skill') === value
      return (row as any)[key] === value
    })
  /** A fetch for this session, from a campaign as given, and what it took, in order. */
  const fetched = async (
    campaign: object,
    session = 'session-1',
    rows: ((typeof waiting)[number] & { kind?: string })[] = waiting,
  ): Promise<string[]> => {
    prismaMock.rollRequest.findMany.mockImplementation((({
      where,
      take,
    }: any) =>
      Promise.resolve(
        rows
          .filter(row => matches(row, where))
          .slice(0, take)
          .map(row => held(row.id, { role: row.role })),
      )) as any)
    const commands = await claimRollRequests('c1', session, campaign as never)
    return commands.map(({ id }) => id)
  }
  const ready = {
    helloSession: 'session-1',
    rollFeatures: ['gmRolls'],
    ownerId: 'gm-1',
  }

  it("takes only players' rolls while the game doesn't make the Gamemaster's, leaving theirs waiting", async () => {
    await expect(
      fetched({ ...ready, rollFeatures: ['prompts'] }),
    ).resolves.toEqual(['player-1'])
  })

  it("takes the Gamemaster's only for the session whose hello said it makes them", async () => {
    await expect(fetched(ready, 'session-old')).resolves.toEqual(['player-1'])
    await expect(fetched(ready)).resolves.toEqual(
      waiting.slice(0, 10).map(({ id }) => id),
    )
  })

  it("takes the Gamemaster's only when its owner sent them, and none of an ownerless campaign", async () => {
    await expect(fetched({ ...ready, ownerId: 'gm-2' })).resolves.toEqual([
      'player-1',
    ])
    await expect(fetched({ ...ready, ownerId: null })).resolves.toEqual([
      'player-1',
    ])
    await expect(fetched(null as unknown as object)).resolves.toEqual([
      'player-1',
    ])
  })
})

describe('db/roll-requests, handing over moves of items and coins, from module 0.31.0', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
    fresh()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  /** Waiting, as held: a player's roll and move, and the Gamemaster's roll and moves. */
  const waiting = [
    {
      id: 'roll-player',
      role: 'player',
      requestedById: 'user-1',
      kind: 'skill',
    },
    {
      id: 'move-player',
      role: 'player',
      requestedById: 'user-1',
      kind: 'transfer',
    },
    { id: 'roll-gm', role: 'gm', requestedById: 'gm-1', kind: 'skill' },
    { id: 'move-gm', role: 'gm', requestedById: 'gm-1', kind: 'transfer' },
    {
      id: 'move-other-gm',
      role: 'gm',
      requestedById: 'gm-2',
      kind: 'transfer',
    },
  ].map((row, index) => ({
    ...row,
    campaignId: 'c1',
    status: 'pending',
    createdAt: ago(5000 - index),
  }))
  /** Whether a row is one a `where` asks for, as far as a fetch's asks. */
  const matches = (row: (typeof waiting)[number], where: any): boolean =>
    Object.entries(where).every(([key, value]: [string, any]) => {
      if (key === 'OR') return value.some((each: any) => matches(row, each))
      if (key === 'createdAt') return row.createdAt > value.gt
      if (key === 'kind' && typeof value === 'object')
        return !value.notIn.includes(row.kind)
      return (row as any)[key] === value
    })
  /** What a fetch for this session takes, from a campaign as given. */
  const fetched = async (campaign: object | null, session = 'session-1') => {
    prismaMock.rollRequest.findMany.mockImplementation((({ where }: any) =>
      Promise.resolve(
        where.claimToken
          ? waiting
              .filter(row => where.id.in.includes(row.id))
              .map(row => held(row.id, { role: row.role }))
          : waiting
              .filter(row => matches(row, where))
              .map(({ id }) => ({ id })),
      )) as any)
    const commands = await claimRollRequests('c1', session, campaign as never)
    return commands.map(({ id }) => id)
  }
  /** Moves on, rolls off: the module sends gmRolls only while rolls are on. */
  const moving = {
    helloSession: 'session-1',
    rollFeatures: [],
    ownerId: 'gm-1',
    transfersEnabled: true,
  }

  it("hands the Gamemaster's move over with rolls off, needing no gmRolls, and only its owner's", async () => {
    await expect(fetched(moving)).resolves.toEqual([
      'roll-player',
      'move-player',
      'move-gm',
    ])
  })

  it("still withholds the Gamemaster's rolls without gmRolls, and hands them over with it as before", async () => {
    await expect(
      fetched({ ...moving, rollFeatures: ['gmRolls'] }),
    ).resolves.toEqual(['roll-player', 'move-player', 'roll-gm', 'move-gm'])
    await expect(
      fetched({
        ...moving,
        rollFeatures: ['gmRolls'],
        transfersEnabled: false,
      }),
    ).resolves.toEqual(['roll-player', 'roll-gm'])
  })

  it('hands no move to a session whose hello said nothing of them, nor while the campaign takes none', async () => {
    await expect(fetched(moving, 'session-old')).resolves.toEqual([
      'roll-player',
    ])
    await expect(
      fetched({ ...moving, transfersEnabled: false }),
    ).resolves.toEqual(['roll-player'])
    await expect(fetched({ ...moving, ownerId: null })).resolves.toEqual([
      'roll-player',
      'move-player',
    ])
    await expect(fetched(null)).resolves.toEqual(['roll-player'])
  })

  it('hands every move over as the module is sent it, the Gamemaster’s saying so', async () => {
    const move = {
      kind: 'transfer',
      mode: 0,
      explicit: false,
      extras: [],
      dice: [],
      transfer: {
        from: 'company',
        to: 'actor-thorin',
        items: [{ id: 'rope', quantity: 1 }],
      },
    }
    prismaMock.rollRequest.findMany
      .mockResolvedValueOnce([{ id: 'move-gm' }] as any)
      .mockResolvedValueOnce([
        held('move-gm', { role: 'gm', kind: 'transfer', payload: move }),
      ] as any)

    await expect(
      claimRollRequests('c1', 'session-1', moving as never),
    ).resolves.toEqual([
      { ...move, id: 'move-gm', actorId: 'actor-thorin', by: 'gm' },
    ])
  })
})

/** A game that takes each, holding Ember's sheet, whose Gamemaster's rolls it makes. */
const givenEmber = () => {
  prismaMock.campaign.findUnique.mockResolvedValue({
    ...takingRolls,
    rollKinds: ['skill', 'endConcentration', 'spend', 'inspiration'],
    rollFeatures: ['gmRolls'],
  } as any)
  prismaMock.actorSheet.findUnique.mockResolvedValue({
    data: chargingSheet({ inspiration: true }),
  } as any)
  prismaMock.rollRequest.count.mockResolvedValue(0)
  prismaMock.rollRequest.create.mockResolvedValue({ id: 'req-1' } as any)
}

describe('db/roll-requests, concentration, charges and Heroic Inspiration, from module 0.29.0', () => {
  const plain = { mode: 0 as const, explicit: false, extras: [], dice: [] }
  const ending = {
    kind: 'endConcentration',
    ...plain,
    concentration: { effect: 'concBless0001' },
  } as RollRequestInput
  const spending = {
    kind: 'spend',
    ...plain,
    counter: { item: 'sorcery' },
    count: 2,
  } as RollRequestInput
  const inspiring = {
    kind: 'inspiration',
    ...plain,
    inspiration: 'use',
  } as RollRequestInput

  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
    fresh()
    givenEmber()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it.each([
    ['a concentration ended', ending],
    ['charges spent', spending],
    ['Heroic Inspiration used', inspiring],
  ])("takes the player's %s, as the sheet allows it", async (_name, input) => {
    await expect(createRollRequest(character, input)).resolves.toEqual({
      id: 'req-1',
    })
  })

  it("refuses the player's, where the sheet doesn't allow it, saying why", async () => {
    await expect(
      createRollRequest(character, { ...spending, count: 9 }),
    ).resolves.toEqual({ status: 422, reason: 'short' })
    await expect(
      createRollRequest(character, {
        ...ending,
        concentration: { effect: 'concHex000001' },
      }),
    ).resolves.toEqual({ status: 422, reason: 'concentration' })
    await expect(
      createRollRequest(character, { ...inspiring, inspiration: 'gain' }),
    ).resolves.toEqual({ status: 422, reason: 'inspired' })
  })

  it("takes the Gamemaster's charges spent and Heroic Inspiration, which post a line marked theirs, but never a concentration ended, which posts none", async () => {
    await expect(createRollRequest(gm(), spending)).resolves.toEqual({
      id: 'req-1',
    })
    await expect(createRollRequest(gm(), inspiring)).resolves.toEqual({
      id: 'req-1',
    })
    prismaMock.rollRequest.count.mockClear()
    prismaMock.rollRequest.create.mockClear()

    await expect(createRollRequest(gm(), ending)).resolves.toEqual({
      status: 409,
      reason: 'unavailable',
    })
    expect(prismaMock.rollRequest.count).not.toHaveBeenCalled()
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })
})

/** What was stored to send the game, as the module is sent it. */
const stored = () => {
  const [[{ data }]] = prismaMock.rollRequest.create.mock.calls as any
  return data.payload
}

describe('db/roll-requests, dice typed in, from module 0.32.0', () => {
  const typed = { ...perception, typed: true as const }
  const inspiring = {
    kind: 'inspiration',
    mode: 0,
    explicit: false,
    extras: [],
    dice: [],
    inspiration: 'use',
    typed: true,
  } as RollRequestInput

  /** A game that lets players type in their dice, and Thorin's player, as it said last. */
  const givenTyping = ({
    features = ['manualDice', 'gmRolls'] as string[],
    characters = [typingRosterEntry({ id: 'actor-thorin' })] as object[],
    polled = 5000,
  } = {}) => {
    prismaMock.campaign.findUnique.mockResolvedValue({
      ...takingRolls,
      rollKinds: [...takingRolls.rollKinds, 'inspiration'],
      rollFeatures: features,
      bridgePolledAt: ago(polled),
      characters,
    } as any)
    prismaMock.actorSheet.findUnique.mockResolvedValue({
      data: chargingSheet({ inspiration: true }),
    } as any)
    prismaMock.rollRequest.count.mockResolvedValue(0)
    prismaMock.rollRequest.create.mockResolvedValue({ id: 'req-1' } as any)
  }

  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
    fresh()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('marks the dice typed in where the player may type theirs, as the game said last', async () => {
    givenTyping()

    await expect(createRollRequest(character, typed)).resolves.toEqual({
      id: 'req-1',
    })
    expect(stored()).toEqual(typed)
    expect(
      toCommand({
        id: 'req-1',
        actorId: 'actor-thorin',
        role: 'player',
        kind: 'skill',
        payload: stored(),
        status: 'pending',
        result: null,
        createdAt: ago(0),
        claimedAt: null,
      }),
    ).toEqual({ ...typed, id: 'req-1', actorId: 'actor-thorin' })
  })

  it.each<[string, Parameters<typeof givenTyping>[0], SheetSeat?]>([
    ['the Gamemaster', {}, gm()],
    ["a game that doesn't let players", { features: ['gmRolls'] }],
    [
      'a character whose player may not',
      {
        characters: [
          typingRosterEntry({ id: 'actor-thorin', manualDice: false }),
        ],
      },
    ],
    [
      'a character the game no longer lists',
      { characters: [typingRosterEntry({ id: 'actor-vex' })] },
    ],
  ])(
    'takes the same dice unmarked from %s, refusing nothing',
    async (_name, given, seat = character) => {
      givenTyping(given)

      await expect(createRollRequest(seat, typed)).resolves.toEqual({
        id: 'req-1',
      })
      expect(stored()).toEqual(perception)
      expect(stored()).not.toHaveProperty('typed')
    },
  )

  it('never marks what throws no dice', async () => {
    givenTyping()

    await expect(createRollRequest(character, inspiring)).resolves.toEqual({
      id: 'req-1',
    })
    expect(stored()).not.toHaveProperty('typed')
  })

  it('reads whether the player may from what the game said last, not when its module last polled; the roll itself still needs it', async () => {
    givenTyping({ polled: 40_000 })
    await expect(createRollRequest(character, typed)).resolves.toEqual({
      id: 'req-1',
    })
    expect(stored()).toEqual(typed)

    fresh()
    givenTyping({ polled: 120_000 })
    await expect(createRollRequest(character, typed)).resolves.toEqual({
      status: 409,
      reason: 'unavailable',
    })
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })
})

describe("db/roll-requests, effects' dice and rerolls kept, from module 0.42.0", () => {
  const bless = { faces: 4 as const, sign: 1 as const, results: [3] }
  const bane = { faces: 4 as const, sign: -1 as const, results: [1] }
  /** Perception typed in, with Bless's and Bane's dice and its rerolls kept. */
  const full: RollRequestInput = {
    ...perception,
    typed: true,
    effectDice: [bless, bane],
    rerolls: 'kept',
  }

  /** A game that lets players type in their dice, and Thorin's player, taking these too. */
  const givenTaking = ({
    features = ['manualDice', 'gmRolls', 'effectDice', 'keptRerolls'],
    characters = [typingRosterEntry({ id: 'actor-thorin' })] as object[],
  } = {}) => {
    prismaMock.campaign.findUnique.mockResolvedValue({
      ...takingRolls,
      rollFeatures: features,
      bridgePolledAt: ago(5000),
      characters,
    } as any)
    prismaMock.actorSheet.findUnique.mockResolvedValue({
      data: blessedSheet(),
    } as any)
    prismaMock.rollRequest.count.mockResolvedValue(0)
    prismaMock.rollRequest.create.mockResolvedValue({ id: 'req-1' } as any)
  }

  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
    fresh()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('keeps the dice effects add and the rerolls kept beside the dice typed in, where the game takes each', async () => {
    givenTaking()

    await expect(createRollRequest(character, full)).resolves.toEqual({
      id: 'req-1',
    })
    expect(stored()).toEqual(full)
    expect(
      toCommand({
        id: 'req-1',
        actorId: 'actor-thorin',
        role: 'player',
        kind: 'skill',
        payload: stored(),
        status: 'pending',
        result: null,
        createdAt: ago(0),
        claimedAt: null,
      }),
    ).toEqual({ ...full, id: 'req-1', actorId: 'actor-thorin' })
  })

  it.each([
    [
      'the dice effects add, where the game takes only rerolls kept',
      ['manualDice', 'keptRerolls'],
      { ...perception, typed: true, rerolls: 'kept' },
    ],
    [
      'the rerolls kept, where the game takes only the dice effects add',
      ['manualDice', 'effectDice'],
      { ...perception, typed: true, effectDice: [bless, bane] },
    ],
    [
      'both, from a game before module 0.42.0',
      ['manualDice'],
      { ...perception, typed: true },
    ],
  ])('strips %s, refusing nothing', async (_name, features, kept) => {
    givenTaking({ features })

    await expect(createRollRequest(character, full)).resolves.toEqual({
      id: 'req-1',
    })
    expect(stored()).toEqual(kept)
  })

  it.each<[string, Parameters<typeof givenTaking>[0], SheetSeat?]>([
    ['the Gamemaster', {}, gm()],
    [
      "a game that doesn't let players type",
      { features: ['gmRolls', 'effectDice', 'keptRerolls'] },
    ],
    [
      'a character whose player may not',
      {
        characters: [
          typingRosterEntry({ id: 'actor-thorin', manualDice: false }),
        ],
      },
    ],
  ])(
    'strips both with the dice typed in from %s, refusing nothing',
    async (_name, given, seat = character) => {
      givenTaking(given)

      await expect(createRollRequest(seat, full)).resolves.toEqual({
        id: 'req-1',
      })
      expect(stored()).toEqual(perception)
      expect(stored()).not.toHaveProperty('effectDice')
      expect(stored()).not.toHaveProperty('rerolls')
    },
  )

  it('sends no empty list of the dice effects add', async () => {
    givenTaking()

    await createRollRequest(character, { ...full, effectDice: [] })
    expect(stored()).toEqual({ ...perception, typed: true, rerolls: 'kept' })
  })
})

describe('db/roll-requests, handing over removals of items, from module 0.33.0', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
    fresh()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  /** Waiting, as held: a player's roll, move and removal, and the Gamemaster's roll and removal. */
  const waiting = [
    {
      id: 'roll-player',
      role: 'player',
      requestedById: 'user-1',
      kind: 'skill',
    },
    {
      id: 'move-player',
      role: 'player',
      requestedById: 'user-1',
      kind: 'transfer',
    },
    {
      id: 'remove-player',
      role: 'player',
      requestedById: 'user-1',
      kind: 'remove',
    },
    { id: 'roll-gm', role: 'gm', requestedById: 'gm-1', kind: 'skill' },
    { id: 'remove-gm', role: 'gm', requestedById: 'gm-1', kind: 'remove' },
    {
      id: 'remove-other-gm',
      role: 'gm',
      requestedById: 'gm-2',
      kind: 'remove',
    },
    // From module 0.37.0: a player's favorite, and one the Gamemaster's seat should never have
    // sent.
    {
      id: 'favorite-player',
      role: 'player',
      requestedById: 'user-1',
      kind: 'favorite',
    },
    { id: 'favorite-gm', role: 'gm', requestedById: 'gm-1', kind: 'favorite' },
    // From module 0.39.0: a player's change to an effect, and one the Gamemaster's seat should
    // never have sent.
    {
      id: 'effect-player',
      role: 'player',
      requestedById: 'user-1',
      kind: 'effect',
    },
    { id: 'effect-gm', role: 'gm', requestedById: 'gm-1', kind: 'effect' },
    // From module 0.40.0: a player's Wild Shape, and one the Gamemaster's seat should never have
    // sent.
    {
      id: 'wildshape-player',
      role: 'player',
      requestedById: 'user-1',
      kind: 'wildShape',
    },
    {
      id: 'wildshape-gm',
      role: 'gm',
      requestedById: 'gm-1',
      kind: 'wildShape',
    },
    // From module 0.44.0: a player's hit points set, and one the Gamemaster's seat should never
    // have sent.
    {
      id: 'hitpoints-player',
      role: 'player',
      requestedById: 'user-1',
      kind: 'hitPoints',
    },
    {
      id: 'hitpoints-gm',
      role: 'gm',
      requestedById: 'gm-1',
      kind: 'hitPoints',
    },
    // From module 0.49.0: a player's coins added or taken away, the Gamemaster's at their page,
    // and another Gamemaster's.
    {
      id: 'coins-player',
      role: 'player',
      requestedById: 'user-1',
      kind: 'coins',
    },
    { id: 'coins-gm', role: 'gm', requestedById: 'gm-1', kind: 'coins' },
    { id: 'coins-other-gm', role: 'gm', requestedById: 'gm-2', kind: 'coins' },
  ].map((row, index) => ({
    ...row,
    campaignId: 'c1',
    status: 'pending',
    createdAt: ago(5000 - index),
  }))
  /** Whether a row is one a `where` asks for, as far as a fetch's asks. */
  const matches = (row: (typeof waiting)[number], where: any): boolean =>
    Object.entries(where).every(([key, value]: [string, any]) => {
      if (key === 'OR') return value.some((each: any) => matches(row, each))
      if (key === 'createdAt') return row.createdAt > value.gt
      if (key === 'kind' && typeof value === 'object')
        return !value.notIn.includes(row.kind)
      return (row as any)[key] === value
    })
  /** What a fetch for this session takes, from a campaign as given. */
  const fetched = async (campaign: object | null, session = 'session-1') => {
    prismaMock.rollRequest.findMany.mockImplementation((({ where }: any) =>
      Promise.resolve(
        where.claimToken
          ? waiting
              .filter(row => where.id.in.includes(row.id))
              .map(row => held(row.id, { role: row.role }))
          : waiting
              .filter(row => matches(row, where))
              .map(({ id }) => ({ id })),
      )) as any)
    const commands = await claimRollRequests('c1', session, campaign as never)
    return commands.map(({ id }) => id)
  }
  /** Removals taken, rolls and moves off: the module sends gmRolls only while rolls are on. */
  const removing = {
    helloSession: 'session-1',
    rollFeatures: [],
    ownerId: 'gm-1',
    transfersEnabled: false,
    removalsEnabled: true,
  }

  it("hands a removal over only to the hello's session, the Gamemaster's needing no gmRolls, and only its owner's", async () => {
    await expect(fetched(removing)).resolves.toEqual([
      'roll-player',
      'remove-player',
      'remove-gm',
    ])
    await expect(fetched(removing, 'session-old')).resolves.toEqual([
      'roll-player',
    ])
  })

  it('withholds every removal while the game takes none, with moves on or off', async () => {
    await expect(
      fetched({ ...removing, removalsEnabled: false }),
    ).resolves.toEqual(['roll-player'])
    await expect(
      fetched({ ...removing, removalsEnabled: false, transfersEnabled: true }),
    ).resolves.toEqual(['roll-player', 'move-player'])
    await expect(fetched(null)).resolves.toEqual(['roll-player'])
  })

  it("still hands moves over as before, and never a removal as one of the Gamemaster's rolls", async () => {
    await expect(
      fetched({ ...removing, transfersEnabled: true }),
    ).resolves.toEqual([
      'roll-player',
      'move-player',
      'remove-player',
      'remove-gm',
    ])
    await expect(
      fetched({
        ...removing,
        rollFeatures: ['gmRolls'],
        removalsEnabled: false,
      }),
    ).resolves.toEqual(['roll-player', 'roll-gm'])
    await expect(
      fetched({ ...removing, rollFeatures: ['gmRolls'] }),
    ).resolves.toEqual(['roll-player', 'remove-player', 'roll-gm', 'remove-gm'])
  })

  it("hands a favorite over only to the hello's session, and only a player's, from module 0.37.0", async () => {
    const favoriting = { ...removing, favoritesEnabled: true }
    await expect(fetched(favoriting)).resolves.toEqual([
      'roll-player',
      'remove-player',
      'remove-gm',
      'favorite-player',
    ])
    await expect(fetched(favoriting, 'session-old')).resolves.toEqual([
      'roll-player',
    ])
    // Never the Gamemaster's, whose rolls go to the game, with moves and removals on too.
    await expect(
      fetched({
        ...favoriting,
        rollFeatures: ['gmRolls'],
        transfersEnabled: true,
      }),
    ).resolves.toEqual([
      'roll-player',
      'move-player',
      'remove-player',
      'roll-gm',
      'remove-gm',
      'favorite-player',
    ])
  })

  it('withholds every favorite while the game takes none', async () => {
    await expect(
      fetched({ ...removing, removalsEnabled: false, favoritesEnabled: false }),
    ).resolves.toEqual(['roll-player'])
    await expect(
      fetched({ ...removing, rollFeatures: ['gmRolls'] }),
    ).resolves.toEqual(['roll-player', 'remove-player', 'roll-gm', 'remove-gm'])
  })

  it("hands a change to an effect over only to the hello's session, and only a player's, from module 0.39.0", async () => {
    const changing = { ...removing, effectsEnabled: true }
    await expect(fetched(changing)).resolves.toEqual([
      'roll-player',
      'remove-player',
      'remove-gm',
      'effect-player',
    ])
    await expect(fetched(changing, 'session-old')).resolves.toEqual([
      'roll-player',
    ])
    // Never the Gamemaster's, whose rolls go to the game, with everything else on too.
    await expect(
      fetched({
        ...changing,
        rollFeatures: ['gmRolls'],
        transfersEnabled: true,
        favoritesEnabled: true,
      }),
    ).resolves.toEqual([
      'roll-player',
      'move-player',
      'remove-player',
      'roll-gm',
      'remove-gm',
      'favorite-player',
      'effect-player',
    ])
  })

  it('withholds every change to an effect while the campaign lets none', async () => {
    await expect(
      fetched({ ...removing, removalsEnabled: false, effectsEnabled: false }),
    ).resolves.toEqual(['roll-player'])
    await expect(
      fetched({
        ...removing,
        rollFeatures: ['gmRolls'],
        favoritesEnabled: true,
      }),
    ).resolves.toEqual([
      'roll-player',
      'remove-player',
      'roll-gm',
      'remove-gm',
      'favorite-player',
    ])
  })

  it('hands a change to an effect over as the module is sent it: the effect and the op, no dice', async () => {
    const change = {
      kind: 'effect',
      mode: 0,
      explicit: false,
      extras: [],
      dice: [],
      effect: { op: 'disable', id: 'blessed' },
    }
    const read = {
      ...removing,
      effectsEnabled: true,
    } as never
    prismaMock.rollRequest.findMany
      .mockResolvedValueOnce([{ id: 'effect-player' }] as any)
      .mockResolvedValueOnce([
        held('effect-player', { kind: 'effect', payload: change }),
      ] as any)

    await expect(claimRollRequests('c1', 'session-1', read)).resolves.toEqual([
      { ...change, id: 'effect-player', actorId: 'actor-thorin' },
    ])
  })

  it("hands Wild Shape over only to the hello's session, and only a player's, from module 0.40.0", async () => {
    const shaping = { ...removing, wildShapeEnabled: true }
    await expect(fetched(shaping)).resolves.toEqual([
      'roll-player',
      'remove-player',
      'remove-gm',
      'wildshape-player',
    ])
    // A session the hello didn't come from is handed none: a module before 0.40.0 never is.
    await expect(fetched(shaping, 'session-old')).resolves.toEqual([
      'roll-player',
    ])
    // Never the Gamemaster's, whose rolls go to the game, with everything else on too.
    await expect(
      fetched({
        ...shaping,
        rollFeatures: ['gmRolls'],
        transfersEnabled: true,
        favoritesEnabled: true,
        effectsEnabled: true,
      }),
    ).resolves.toEqual([
      'roll-player',
      'move-player',
      'remove-player',
      'roll-gm',
      'remove-gm',
      'favorite-player',
      'effect-player',
      'wildshape-player',
    ])
  })

  it("hands hit points set over only to the hello's session, and only a player's, from module 0.44.0", async () => {
    const setting = { ...removing, hitPointsEnabled: true }
    await expect(fetched(setting)).resolves.toEqual([
      'roll-player',
      'remove-player',
      'remove-gm',
      'hitpoints-player',
    ])
    // A session the hello didn't come from is handed none: a module before 0.44.0 never is.
    await expect(fetched(setting, 'session-old')).resolves.toEqual([
      'roll-player',
    ])
    // Never the Gamemaster's, whose rolls go to the game.
    await expect(
      fetched({ ...setting, rollFeatures: ['gmRolls'] }),
    ).resolves.toEqual([
      'roll-player',
      'remove-player',
      'roll-gm',
      'remove-gm',
      'hitpoints-player',
    ])
  })

  it("hands coins added or taken away over only to the hello's session, the Gamemaster's too, needing no gmRolls, and only its owner's, from module 0.49.0", async () => {
    const changing = { ...removing, removalsEnabled: false, coinsEnabled: true }
    await expect(fetched(changing)).resolves.toEqual([
      'roll-player',
      'coins-player',
      'coins-gm',
    ])
    // A session the hello didn't come from is handed none: a module before 0.49.0 never is.
    await expect(fetched(changing, 'session-old')).resolves.toEqual([
      'roll-player',
    ])
    // Never as one of the Gamemaster's rolls, with coins off.
    await expect(
      fetched({ ...changing, coinsEnabled: false, rollFeatures: ['gmRolls'] }),
    ).resolves.toEqual(['roll-player', 'roll-gm'])
  })

  it('withholds every Wild Shape while the campaign lets none, as a module before 0.40.0 says', async () => {
    await expect(
      fetched({ ...removing, removalsEnabled: false, wildShapeEnabled: false }),
    ).resolves.toEqual(['roll-player'])
    // With the rest on, as a module 0.39.0 hello leaves it.
    await expect(
      fetched({
        ...removing,
        rollFeatures: ['gmRolls'],
        favoritesEnabled: true,
        effectsEnabled: true,
      }),
    ).resolves.toEqual([
      'roll-player',
      'remove-player',
      'roll-gm',
      'remove-gm',
      'favorite-player',
      'effect-player',
    ])
  })

  it('hands Wild Shape over as the module is sent it: its op and form, no dice', async () => {
    const change = {
      kind: 'wildShape',
      mode: 0,
      explicit: false,
      extras: [],
      dice: [],
      wildShape: { op: 'transform', form: 'Kp3vQ8mZr2LdW0aB' },
    }
    const read = {
      ...removing,
      wildShapeEnabled: true,
    } as never
    prismaMock.rollRequest.findMany
      .mockResolvedValueOnce([{ id: 'wildshape-player' }] as any)
      .mockResolvedValueOnce([
        held('wildshape-player', { kind: 'wildShape', payload: change }),
      ] as any)

    await expect(claimRollRequests('c1', 'session-1', read)).resolves.toEqual([
      { ...change, id: 'wildshape-player', actorId: 'actor-thorin' },
    ])
  })

  it('hands a removal over as the module is sent it, the Gamemaster’s saying so', async () => {
    const removal = {
      kind: 'remove',
      mode: 0,
      explicit: false,
      extras: [],
      dice: [],
      remove: { item: 'rope', quantity: 1, held: 1 },
    }
    const read = removing as never
    prismaMock.rollRequest.findMany
      .mockResolvedValueOnce([{ id: 'remove-gm' }] as any)
      .mockResolvedValueOnce([
        held('remove-gm', { role: 'gm', kind: 'remove', payload: removal }),
      ] as any)

    await expect(claimRollRequests('c1', 'session-1', read)).resolves.toEqual([
      { ...removal, id: 'remove-gm', actorId: 'actor-thorin', by: 'gm' },
    ])
  })
})

/**
 * The campaign, taking a companion's attacks, damage, initiative and the rest, and Thorin's
 * skills.
 */
const companionCampaign = (fields: object = {}) => ({
  ...takingRolls,
  rollKinds: [
    'skill',
    'death',
    'initiative',
    'attack',
    'damage',
    'inspiration',
    'itemDamage',
    'recharge',
  ],
  rollFeatures: ['manualDice'],
  characters: [{ id: 'actor-thorin', name: 'Thorin', manualDice: true }],
  companionKinds: [
    'death',
    'initiative',
    'attack',
    'damage',
    'itemDamage',
    'recharge',
  ],
  companionInitiative: 'own',
  ...fields,
})

/** The wolf's campaign and sheet, the fights it's in, and its rolls on their way. */
const given = ({
  campaign = companionCampaign() as object,
  sheet = mockCompanionSheet() as object | null,
  combats = [] as object[],
  inFlight = 0,
} = {}) => {
  prismaMock.campaign.findUnique.mockResolvedValue(campaign as any)
  prismaMock.companionSheet.findUnique.mockResolvedValue(
    sheet ? ({ data: sheet } as any) : null,
  )
  prismaMock.combat.findMany.mockResolvedValue(
    combats.map(data => ({ data })) as any,
  )
  // None left over from a test refused before its rolls were counted.
  prismaMock.rollRequest.count.mockReset()
  prismaMock.rollRequest.count
    .mockResolvedValueOnce(inFlight)
    .mockResolvedValueOnce(0)
  prismaMock.rollRequest.create.mockResolvedValue({ id: 'req-1' } as any)
}

const refusal = (status: number, reason: string) => ({ status, reason })

const down = (important: boolean) =>
  mockCompanionSheet({
    hp: { value: 0, max: 11, temp: 0 },
    deathSaves: { success: 0, failure: 0 },
    creature: mockCreature({ important }),
  })

const breathing = (uses: object) =>
  mockCompanionSheet({
    actions: [
      {
        id: 'action',
        label: 'Actions',
        actions: [
          frostBreathAction({
            uses: {
              value: 0,
              max: 1,
              recovery: 'Recharge [5+]',
              recharge: 5,
              counter: { item: 'frostBreath' },
              ...uses,
            },
          }),
        ],
      },
    ],
  })

/** A fight with Thorin and his wolf, neither rolled yet; or with the wolf alone. */
const fight = (withThorin = true) =>
  combat({
    combatants: [
      ...(withThorin
        ? [
            combatant({
              id: 'c-thorin',
              character: 'actor-thorin',
              initiative: null,
            }),
          ]
        : []),
      combatant({
        id: 'c-wolf',
        companion: 'wolfBrakka',
        initiative: null,
      }),
    ],
  })

/** The wolf's campaign asking companions their saves, as given, its prompt the wolf's. */
const askingWolf = (features = ['prompts', 'companionPrompts']) => {
  given({
    campaign: companionCampaign({
      rollKinds: ['save', 'initiative', 'attack', 'damage'],
      rollFeatures: features,
      companionKinds: ['save', 'initiative', 'attack', 'damage'],
    }),
  })
  prismaMock.rollPrompt.findUnique.mockResolvedValue(
    asked({ actorId: 'wolfBrakka' }) as any,
  )
  prismaMock.rollRequest.findMany.mockResolvedValue([])
}

describe('db/roll-requests, a companion’s rolls, from module 0.36.0', () => {
  const wolf = mockCompanionEntry({ of: ['actor-thorin'] })
  /** Thorin's player at his wolf's sheet: his own seat, the wolf in place of his actor. */
  const atWolf: SheetSeat = {
    ...character,
    actorId: 'wolfBrakka',
    name: 'Wolf',
    companion: { of: 'actor-thorin', entry: wolf },
  }
  /** The campaign's Gamemaster at the wolf's sheet, at Thorin's page. */
  const gmAtWolf: SheetSeat = {
    ...atWolf,
    role: 'gm',
    userId: 'gm-1',
    characterId: null,
  }

  /** The wolf's Bite on its own: 1d8 + 3. */
  const alone: RollRequestInput = {
    kind: 'itemDamage',
    item: 'wolfBite',
    activity: 'biteAttack',
    mode: 0,
    explicit: false,
    extras: [],
    dice: [{ faces: 8, results: [5] }],
  }
  /** Its Frost Breath's recharge, a 5. */
  const recharge: RollRequestInput = {
    kind: 'recharge',
    item: 'frostBreath',
    mode: 0,
    explicit: false,
    extras: [],
    dice: [{ faces: 6, results: [5] }],
  }
  const bite: RollRequestInput = {
    ...swing,
    item: 'wolfBite',
    activity: 'biteAttack',
    target: null,
  }

  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('keeps a companion’s roll as its key, naming its character, checked against its own sheet', async () => {
    given()

    await expect(createRollRequest(atWolf, bite)).resolves.toEqual({
      id: 'req-1',
    })
    expect(prismaMock.companionSheet.findUnique).toHaveBeenCalledWith({
      where: { campaignCompanion: { campaignId: 'c1', key: 'wolfBrakka' } },
      select: { data: true },
    })
    expect(prismaMock.actorSheet.findUnique).not.toHaveBeenCalled()
    const { data } = prismaMock.rollRequest.create.mock.calls[0][0]
    expect(data).toMatchObject({
      characterId: 'char-1',
      role: 'player',
      actorId: 'wolfBrakka',
      ofActorId: 'actor-thorin',
      kind: 'attack',
    })
    // The module is sent it as the companion's, naming its character.
    expect(
      toCommand({
        ...held('req-1', { kind: 'attack', payload: bite }),
        actorId: 'wolfBrakka',
        ofActorId: 'actor-thorin',
        role: 'player',
      } as any),
    ).toEqual({
      ...bite,
      id: 'req-1',
      actorId: 'wolfBrakka',
      of: 'actor-thorin',
    })
    // A character's own names none.
    expect(
      toCommand({ ...held('req-2'), role: 'player', ofActorId: null } as any),
    ).not.toHaveProperty('of')
  })

  it('takes none of the rolls the game takes for the character but not for companions', async () => {
    for (const roll of [
      perception,
      {
        ...perception,
        kind: 'inspiration',
        key: undefined,
        dice: [],
        inspiration: 'use',
      },
    ] as RollRequestInput[]) {
      given()
      await expect(createRollRequest(atWolf, roll)).resolves.toEqual(
        refusal(409, 'unavailable'),
      )
    }
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  /** Each kind no companion takes, as the character's page sends it. */
  const characterOnly: Record<string, RollRequestInput> = {
    hitDie: {
      kind: 'hitDie',
      denomination: 'd8',
      mode: 0,
      explicit: false,
      extras: [],
      dice: [{ faces: 8, results: [5] }],
    },
    hitDice: {
      kind: 'hitDice',
      hitDice: [{ denomination: 'd8', count: 1 }],
      mode: 0,
      explicit: false,
      extras: [],
      dice: [{ faces: 8, results: [4] }],
    },
    plainRoll: {
      kind: 'plainRoll',
      plainRoll: { terms: [{ faces: 6, count: 2 }] },
      mode: 0,
      explicit: false,
      extras: [],
      dice: [{ faces: 6, results: [3, 5] }],
    },
    endTurn: {
      ...NO_DICE,
      kind: 'endTurn',
      turn: { combatId: 'cmbt1', round: 1, combatantId: 'cWolf' },
    },
    undoEndTurn: {
      ...NO_DICE,
      kind: 'undoEndTurn',
      undo: 'req-0',
      turn: { combatId: 'cmbt1', round: 1, combatantId: 'cWolf' },
    },
    spend: { ...NO_DICE, kind: 'spend', counter: { item: 'bone' }, count: 1 },
    // Changed on purpose (item 128): charges restored, from module 0.58.0, a character's alone.
    restore: {
      ...NO_DICE,
      kind: 'restore',
      counter: { item: 'bone' },
      count: 1,
      from: 0,
    },
    inspiration: { ...NO_DICE, kind: 'inspiration', inspiration: 'use' },
    spellSlot: {
      ...NO_DICE,
      kind: 'spellSlot',
      spellSlot: { op: 'spend', id: 'spell1', from: 1 },
    },
    transfer: {
      ...NO_DICE,
      kind: 'transfer',
      transfer: {
        from: 'wolfBrakka',
        to: 'actorVex',
        items: [{ id: 'bone', quantity: 1 }],
      },
    },
    remove: {
      ...NO_DICE,
      kind: 'remove',
      remove: { item: 'bone', quantity: 1, held: 1 },
    },
    favorite: {
      ...NO_DICE,
      kind: 'favorite',
      favorite: { op: 'add', type: 'item', id: 'bone' },
    },
    effect: {
      ...NO_DICE,
      kind: 'effect',
      effect: { op: 'disable', id: 'a8LkT3wPz0QcN5vB' },
    },
    wildShape: {
      ...NO_DICE,
      kind: 'wildShape',
      wildShape: { op: 'transform', form: 'Kp3vQ8mZr2LdW0aB' },
    },
    prepare: {
      ...NO_DICE,
      kind: 'prepare',
      prepare: { op: 'prepare', id: 'witch' },
    },
    // Changed on purpose (item 67): coins, from module 0.49.0, which no companion's are.
    coins: {
      ...NO_DICE,
      kind: 'coins',
      coins: { op: 'add', currency: { gp: 5 } },
    },
    // Changed on purpose (item 130): a summoning's creatures listed, from module 0.58.0, a
    // character's alone.
    summonCreatures: {
      ...NO_DICE,
      kind: 'summonCreatures',
      summonCreatures: {
        item: 'conjure',
        activity: 'summon',
        profile: 'cr1',
        level: 3,
      },
    },
  }

  // Changed on purpose (v0.44, decision Q1): every kind no companion takes is refused as the
  // game not taking it, 409 unavailable, at its player's seat and the Gamemaster's alike, though
  // the game takes it of the character; those with a switch of their own before anything is read.
  // Hit points set, an own kind a companion takes, go on to their own creator, below.
  it.each(kindsWhere(kind => 'companion' in ROLL_KIND_INFO[kind]))(
    'refuses %s at a companion’s seat as unavailable',
    async kind => {
      given({
        campaign: companionCampaign({
          rollKinds: [...ROLL_KINDS],
          rollFeatures: ['gmRolls'],
          companionKinds: kindsWhere(
            each => !('companion' in ROLL_KIND_INFO[each]),
          ),
          companions: [wolf],
          transfersEnabled: true,
          removalsEnabled: true,
          favoritesEnabled: true,
          effectsEnabled: true,
          wildShapeEnabled: true,
          coinsEnabled: true,
        }),
      })
      for (const seat of [atWolf, gmAtWolf]) {
        await expect(
          createRollRequest(seat, characterOnly[kind]),
        ).resolves.toEqual(refusal(409, 'unavailable'))
      }
      expect(prismaMock.campaign.findUnique).toHaveBeenCalledTimes(
        OWN_KINDS.includes(kind) ? 0 : 2,
      )
      expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
    },
  )

  it('lets a companion’s hit points through to their own creator, its switch read, never the rolls’', async () => {
    given({
      campaign: companionCampaign({
        rollsEnabled: false,
        hitPointsEnabled: true,
        companions: [wolf],
      }),
    })
    prismaMock.rollRequest.findMany.mockResolvedValue([])
    await expect(
      createRollRequest(atWolf, {
        kind: 'hitPoints',
        hitPoints: { op: 'set', value: 7, from: { value: 11 } },
        mode: 0,
        explicit: false,
        extras: [],
        dice: [],
      }),
    ).resolves.toEqual({ id: 'req-1' })
    expect(prismaMock.campaign.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        select: expect.objectContaining({
          hitPointsEnabled: true,
          companions: true,
        }),
      }),
    )
  })

  // Changed on purpose (round 0.41.0 §8.3): refused only where the game doesn't ask companions.
  it('refuses an answer to what the game asks of a companion before module 0.41.0, which asks it of none', async () => {
    given({ campaign: companionCampaign({ rollFeatures: ['prompts'] }) })

    await expect(
      createRollRequest(atWolf, { ...initiative, prompt: 'msg1-wolfBrakka' }),
    ).resolves.toEqual(refusal(422, 'prompt'))
  })

  describe('answering what the game asks of it, from module 0.41.0', () => {
    /** A Dexterity saving throw answering the game's prompt of the wolf. */
    const save: RollRequestInput = {
      kind: 'save',
      key: 'dex',
      mode: 0,
      explicit: false,
      extras: [],
      dice: [{ faces: 20, results: [12] }],
      prompt: 'msg1-wolfBrakka',
    }

    it('takes its answer, by its key, where the game asks companions', async () => {
      askingWolf()

      await expect(createRollRequest(atWolf, save)).resolves.toEqual({
        id: 'req-1',
      })
      expect(prismaMock.rollPrompt.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            campaignPrompt: { campaignId: 'c1', promptId: 'msg1-wolfBrakka' },
          },
        }),
      )
      // Either seat's answers for the companion, by its key.
      expect(prismaMock.rollRequest.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ actorId: 'wolfBrakka' }),
        }),
      )
      expect(prismaMock.rollRequest.create.mock.calls[0][0].data).toMatchObject(
        {
          actorId: 'wolfBrakka',
          ofActorId: 'actor-thorin',
          kind: 'save',
          payload: save,
        },
      )
    })

    it('refuses one where the game asks companions nothing, or asks for saves not at all', async () => {
      askingWolf(['prompts'])
      await expect(createRollRequest(atWolf, save)).resolves.toEqual(
        refusal(422, 'prompt'),
      )
      askingWolf(['companionPrompts'])
      await expect(createRollRequest(atWolf, save)).resolves.toEqual(
        refusal(409, 'unavailable'),
      )
      expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
    })

    it("refuses an answer to its character's prompt, or another companion's", async () => {
      askingWolf()
      prismaMock.rollPrompt.findUnique.mockResolvedValue(asked() as any)
      await expect(createRollRequest(atWolf, save)).resolves.toEqual(
        refusal(422, 'prompt'),
      )
      prismaMock.rollPrompt.findUnique.mockResolvedValue(
        asked({ actorId: 'sceneFrost-tokenImp' }) as any,
      )
      await expect(createRollRequest(atWolf, save)).resolves.toEqual(
        refusal(422, 'prompt'),
      )
      expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
    })
  })

  it('takes a death saving throw only of an important NPC', async () => {
    const death: RollRequestInput = {
      kind: 'death',
      mode: 0,
      explicit: false,
      extras: [],
      dice: [{ faces: 20, results: [12] }],
    }

    given({ sheet: down(false) })
    await expect(createRollRequest(atWolf, death)).resolves.toEqual(
      refusal(422, 'not-dying'),
    )
    given({ sheet: down(true) })
    await expect(createRollRequest(atWolf, death)).resolves.toEqual({
      id: 'req-1',
    })
  })

  it('keeps the dice effects add to a companion’s typed roll, and its rerolls kept, as its character’s', async () => {
    const typedBite = {
      ...bite,
      typed: true as const,
      effectDice: [{ faces: 4 as const, sign: 1 as const, results: [2] }],
      rerolls: 'kept' as const,
    }
    given({
      campaign: companionCampaign({
        rollFeatures: ['manualDice', 'effectDice', 'keptRerolls'],
      }),
    })
    await createRollRequest(atWolf, typedBite)
    expect(
      prismaMock.rollRequest.create.mock.calls[0][0].data.payload,
    ).toMatchObject({
      typed: true,
      effectDice: typedBite.effectDice,
      rerolls: 'kept',
    })

    // Stripped with the mark, where its character's player may not type.
    given({
      campaign: companionCampaign({
        rollFeatures: ['manualDice', 'effectDice', 'keptRerolls'],
        characters: [{ id: 'actor-thorin', name: 'Thorin' }],
      }),
    })
    prismaMock.rollRequest.create.mockClear()
    await createRollRequest(atWolf, typedBite)
    const payload = prismaMock.rollRequest.create.mock.calls[0][0].data.payload
    expect(payload).not.toHaveProperty('effectDice')
    expect(payload).not.toHaveProperty('rerolls')
  })

  it('marks a companion’s dice typed in as its character’s player types theirs', async () => {
    given()
    await createRollRequest(atWolf, { ...bite, typed: true })
    expect(
      prismaMock.rollRequest.create.mock.calls[0][0].data.payload,
    ).toMatchObject({ typed: true })

    given({
      campaign: companionCampaign({
        characters: [{ id: 'actor-thorin', name: 'Thorin' }],
      }),
    })
    prismaMock.rollRequest.create.mockClear()
    await createRollRequest(atWolf, { ...bite, typed: true })
    expect(
      prismaMock.rollRequest.create.mock.calls[0][0].data.payload,
    ).not.toHaveProperty('typed')
  })

  it("counts a companion's rolls with its character's, three on their way at once", async () => {
    given({ inFlight: 3 })

    await expect(createRollRequest(atWolf, bite)).resolves.toEqual(
      refusal(429, 'busy'),
    )
    expect(prismaMock.rollRequest.count.mock.calls[0][0]?.where).toMatchObject({
      characterId: 'char-1',
    })
  })

  it("refuses a wolf's damage following its character's attack, or another wolf's", async () => {
    given()
    // Thorin's warhammer, made in the game: his player's, but not the wolf's.
    prismaMock.rollRequest.findFirst.mockResolvedValue(madeSwing() as any)
    prismaMock.rollRequest.findMany.mockResolvedValue([])

    await expect(createRollRequest(atWolf, smash)).resolves.toEqual(
      refusal(422, 'gone'),
    )

    given()
    prismaMock.rollRequest.findFirst.mockResolvedValue(
      madeSwing({ actorId: 'wolfOther' }) as any,
    )
    await expect(createRollRequest(atWolf, smash)).resolves.toEqual(
      refusal(422, 'gone'),
    )

    // Its own attack's damage follows it.
    given()
    prismaMock.rollRequest.findFirst.mockResolvedValue(
      madeSwing({ actorId: 'wolfBrakka' }) as any,
    )
    await expect(createRollRequest(atWolf, smash)).resolves.toEqual({
      id: 'req-1',
    })
  })

  it("refuses the character's damage following a companion's attack", async () => {
    given({ campaign: companionCampaign() })
    prismaMock.actorSheet.findUnique.mockResolvedValue({
      data: fullerSheet(),
    } as any)
    prismaMock.rollRequest.findFirst.mockResolvedValue(
      madeSwing({ actorId: 'wolfBrakka' }) as any,
    )
    prismaMock.rollRequest.findMany.mockResolvedValue([])

    await expect(createRollRequest(character, smash)).resolves.toEqual(
      refusal(422, 'gone'),
    )
  })

  describe('damage on its own', () => {
    it('takes an action’s damage on its own, as a critical hit’s where the game makes one', async () => {
      given()
      await expect(createRollRequest(atWolf, alone)).resolves.toEqual({
        id: 'req-1',
      })
      expect(prismaMock.rollRequest.create.mock.calls[0][0].data).toMatchObject(
        { kind: 'itemDamage', useId: undefined, payload: alone },
      )

      given()
      await expect(
        createRollRequest(atWolf, {
          ...alone,
          critical: true,
          dice: [{ faces: 8, results: [5, 2] }],
        }),
      ).resolves.toEqual({ id: 'req-1' })
    })

    it.each([
      ['an action the sheet has none of', { item: 'claw' }, 'gone'],
      ['an activity it isn’t', { activity: 'pounce' }, 'gone'],
      [
        'a critical hit where the game makes none',
        {
          item: 'frostBreath',
          activity: 'frostSave',
          critical: true,
          dice: [{ faces: 6, results: [2, 3] }],
        },
        'critical',
      ],
      ['dice it doesn’t throw', { dice: [{ faces: 6, results: [5] }] }, 'dice'],
      [
        'a critical hit’s dice where it’s not',
        { dice: [{ faces: 8, results: [5, 2] }] },
        'dice',
      ],
      ['a kind of damage it doesn’t offer', { types: ['fire'] }, 'type'],
    ])('refuses %s', async (_, fields, reason) => {
      given()
      await expect(
        createRollRequest(atWolf, { ...alone, ...fields } as RollRequestInput),
      ).resolves.toEqual(refusal(422, reason))
    })

    it('refuses one whose damage can’t go on its own', async () => {
      given({
        sheet: mockCompanionSheet({
          actions: [
            {
              id: 'action',
              label: 'Actions',
              actions: [biteAction({ tableDamage: null })],
            },
          ],
        }),
      })
      await expect(createRollRequest(atWolf, alone)).resolves.toEqual(
        refusal(422, 'no-damage'),
      )
    })

    it('takes it from the character too, of the kinds the game takes', async () => {
      prismaMock.campaign.findUnique.mockResolvedValue(
        companionCampaign() as any,
      )
      prismaMock.actorSheet.findUnique.mockResolvedValue({
        data: mockCompanionSheet(),
      } as any)
      prismaMock.rollRequest.count.mockResolvedValue(0)
      prismaMock.rollRequest.create.mockResolvedValue({ id: 'req-1' } as any)

      await expect(createRollRequest(character, alone)).resolves.toEqual({
        id: 'req-1',
      })
      expect(
        prismaMock.rollRequest.create.mock.calls[0][0].data,
      ).not.toHaveProperty('ofActorId')
    })
  })

  describe('recharges', () => {
    it('takes a recharge of spent uses, whether some or all are spent', async () => {
      given()
      await expect(createRollRequest(atWolf, recharge)).resolves.toEqual({
        id: 'req-1',
      })
      given({ sheet: breathing({ value: 1, max: 2 }) })
      await expect(createRollRequest(atWolf, recharge)).resolves.toEqual({
        id: 'req-1',
      })
    })

    it('refuses one of uses that aren’t spent, as dnd5e rolls none', async () => {
      given({ sheet: breathing({ value: 1, max: 1 }) })
      await expect(createRollRequest(atWolf, recharge)).resolves.toEqual(
        refusal(422, 'charged'),
      )
    })

    it('refuses one of uses that don’t recharge, or aren’t there', async () => {
      given()
      await expect(
        createRollRequest(atWolf, { ...recharge, item: 'wolfBite' }),
      ).resolves.toEqual(refusal(422, 'gone'))
      given()
      await expect(
        createRollRequest(atWolf, { ...recharge, activity: 'frostSave' }),
      ).resolves.toEqual(refusal(422, 'gone'))
      given({ sheet: breathing({ recharge: undefined }) })
      await expect(createRollRequest(atWolf, recharge)).resolves.toEqual(
        refusal(422, 'gone'),
      )
    })
  })

  describe('right after its character, in initiative', () => {
    const after = companionCampaign({ companionInitiative: 'after' })

    it('refuses the companion’s own roll while its character is in the fight', async () => {
      given({ campaign: after, combats: [fight()] })

      await expect(createRollRequest(atWolf, initiative)).resolves.toEqual(
        refusal(422, 'follows'),
      )
      expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()

      // Said before it's checked as any roll is: not that it has rolled, once the game set its
      // initiative right after its character's.
      const set = fight()
      set.combatants[0].initiative = 15
      set.combatants[1].initiative = 15
      given({ campaign: after, combats: [set] })
      await expect(createRollRequest(atWolf, initiative)).resolves.toEqual(
        refusal(422, 'follows'),
      )
    })

    it('refuses a shared companion’s own roll while any of its characters is in the fight, not only the seat’s', async () => {
      // A wolf of Thorin's and of Vex's, at Thorin's seat, in a fight Vex is in and Thorin isn't:
      // the game sets its initiative right after Vex's, so the app takes none for it.
      const shared: SheetSeat = {
        ...atWolf,
        companion: {
          of: 'actor-thorin',
          entry: mockCompanionEntry({ of: ['actor-thorin', 'actor-vex'] }),
        },
      }
      const withVex = combat({
        combatants: [
          combatant({ id: 'c-vex', character: 'actor-vex', initiative: null }),
          combatant({
            id: 'c-wolf',
            companion: 'wolfBrakka',
            initiative: null,
          }),
        ],
      })
      given({ campaign: after, combats: [withVex] })

      await expect(createRollRequest(shared, initiative)).resolves.toEqual(
        refusal(422, 'follows'),
      )
      expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()

      // Under its own roll, the same fight takes it.
      given({ combats: [withVex] })
      await expect(createRollRequest(shared, initiative)).resolves.toEqual({
        id: 'req-1',
      })
    })

    it('takes it where its character isn’t in the fight, as its own combatant', async () => {
      given({ campaign: after, combats: [fight(false)] })
      await expect(createRollRequest(atWolf, initiative)).resolves.toEqual({
        id: 'req-1',
      })

      // Its own combatant, by its key, has rolled already.
      const rolled = fight(false)
      rolled.combatants[0].initiative = 12
      given({ campaign: after, combats: [rolled] })
      await expect(createRollRequest(atWolf, initiative)).resolves.toEqual(
        refusal(422, 'already-rolled'),
      )
    })

    it('takes it under its own roll, its character in the fight or not', async () => {
      given({ combats: [fight()] })
      await expect(createRollRequest(atWolf, initiative)).resolves.toEqual({
        id: 'req-1',
      })
    })

    it("never refuses the character's own", async () => {
      prismaMock.campaign.findUnique.mockResolvedValue(after as any)
      prismaMock.actorSheet.findUnique.mockResolvedValue({
        data: fullerSheet(),
      } as any)
      prismaMock.combat.findMany.mockResolvedValue([{ data: fight() }] as any)
      prismaMock.rollRequest.count.mockResolvedValue(0)
      prismaMock.rollRequest.create.mockResolvedValue({ id: 'req-1' } as any)

      await expect(createRollRequest(character, initiative)).resolves.toEqual({
        id: 'req-1',
      })
    })
  })
})

/**
 * A fight as last heard of, from module 0.36.0, on whose turn it is, in round 2; the Bat after
 * the goblin, a companion the campaign doesn't list.
 */
const turnFight = (combatantId: string) =>
  combat({
    round: 2,
    combatantId,
    combatants: [
      combatant({ id: 'c-thorin', character: 'actor-thorin' }),
      combatant({ id: 'c-brakka', companion: 'wolfBrakka' }),
      combatant({ id: 'c-vex', character: 'actor-vex' }),
      combatant({ id: 'c-vex-wolf', companion: 'wolfVex' }),
      combatant({ id: 'c-shared', companion: 'wolfShared' }),
      combatant({ id: 'c-goblin', name: 'Goblin' }),
      combatant({ id: 'c-bat', companion: 'scene1-batToken' }),
    ],
  })

describe('db/roll-requests, a turn ended, from module 0.36.0', () => {
  const plain = { mode: 0 as const, explicit: false, extras: [], dice: [] }
  /** The turn the page was shown, ended. */
  const ending = (combatantId: string, round = 2): RollRequestInput => ({
    kind: 'endTurn',
    turn: { combatId: 'cmbt1', round, combatantId },
    ...plain,
  })
  const brakka = mockCompanionEntry({ of: ['actor-thorin'] })
  const vexWolf = mockCompanionEntry({ key: 'wolfVex', of: ['actor-vex'] })
  /** A wolf of both, listed as Vex's first, so that Thorin is the second of its characters. */
  const sharedWolf = mockCompanionEntry({
    key: 'wolfShared',
    of: ['actor-vex', 'actor-thorin'],
  })
  /** The campaign, its game taking End Turn, the fight on that turn, the rolls on their way. */
  const givenTurn = ({
    on = 'c-thorin',
    inFlight = 0,
    sheet = fullerSheet() as object | null,
    features = ['gmRolls'] as string[],
  } = {}) => {
    prismaMock.campaign.findUnique.mockResolvedValue({
      ...takingRolls,
      rollKinds: ['skill', 'attack', 'endConcentration', 'endTurn'],
      rollFeatures: features,
      characters: [{ id: 'actor-thorin', name: 'Thorin' }],
      companions: [brakka, vexWolf, sharedWolf],
      companionKinds: ['attack'],
      companionInitiative: 'own',
    } as any)
    prismaMock.actorSheet.findUnique.mockResolvedValue(
      sheet ? ({ data: sheet } as any) : null,
    )
    prismaMock.companionSheet.findUnique.mockResolvedValue({
      data: mockCompanionSheet(),
    } as any)
    prismaMock.combat.findMany.mockResolvedValue([
      { data: turnFight(on) },
    ] as any)
    prismaMock.rollRequest.count
      .mockResolvedValueOnce(inFlight)
      .mockResolvedValueOnce(0)
    prismaMock.rollRequest.create.mockResolvedValue({ id: 'req-1' } as any)
  }

  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
    fresh()
    prismaMock.combat.findMany.mockReset()
    prismaMock.companionSheet.findUnique.mockReset()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("takes the player's End Turn on their character's turn, kept as the character's, and reads the combat it names", async () => {
    givenTurn()

    await expect(
      createRollRequest(character, ending('c-thorin')),
    ).resolves.toEqual({ id: 'req-1' })
    expect(prismaMock.combat.findMany).toHaveBeenCalledWith({
      where: { campaignId: 'c1', combatId: 'cmbt1' },
      select: { data: true },
    })
    expect(prismaMock.rollRequest.create).toHaveBeenCalledWith({
      data: {
        campaignId: 'c1',
        characterId: 'char-1',
        role: 'player',
        requestedById: 'user-1',
        actorId: 'actor-thorin',
        kind: 'endTurn',
        payload: ending('c-thorin'),
        createdAt: new Date(NOW),
      },
      select: { id: true },
    })
    const { data } = prismaMock.rollRequest.create.mock.calls[0][0]
    expect(data).not.toHaveProperty('ofActorId')
    expect((data.payload as RollRequestInput).turn).toEqual({
      combatId: 'cmbt1',
      round: 2,
      combatantId: 'c-thorin',
    })
  })

  it("takes it on one of the character's companions' turns, from the character's own seat", async () => {
    givenTurn({ on: 'c-brakka' })

    await expect(
      createRollRequest(character, ending('c-brakka')),
    ).resolves.toEqual({ id: 'req-1' })
    expect(prismaMock.rollRequest.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        actorId: 'actor-thorin',
        kind: 'endTurn',
      }),
      select: { id: true },
    })
  })

  it("takes it on the turn of a companion of two characters, from the second's seat", async () => {
    givenTurn({ on: 'c-shared' })

    await expect(
      createRollRequest(character, ending('c-shared')),
    ).resolves.toEqual({ id: 'req-1' })
    expect(prismaMock.rollRequest.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        actorId: 'actor-thorin',
        kind: 'endTurn',
        payload: ending('c-shared'),
      }),
      select: { id: true },
    })
  })

  it('takes it for a character with no sheet held, as nothing of the sheet is checked', async () => {
    givenTurn({ sheet: null })

    await expect(
      createRollRequest(character, ending('c-thorin')),
    ).resolves.toEqual({ id: 'req-1' })
  })

  it("refuses it on another player's companion's turn, or anyone else's", async () => {
    for (const on of ['c-vex-wolf', 'c-vex', 'c-goblin']) {
      givenTurn({ on })
      await expect(createRollRequest(character, ending(on))).resolves.toEqual(
        refusal(422, 'not-turn'),
      )
    }
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it('refuses a stale one: its round, or its turn, moved on', async () => {
    givenTurn()
    await expect(
      createRollRequest(character, ending('c-thorin', 1)),
    ).resolves.toEqual(refusal(422, 'moved'))
    givenTurn({ on: 'c-brakka' })
    await expect(
      createRollRequest(character, ending('c-thorin')),
    ).resolves.toEqual(refusal(422, 'moved'))
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it('refuses it in a combat not held', async () => {
    givenTurn()
    prismaMock.combat.findMany.mockReset()
    prismaMock.combat.findMany.mockResolvedValue([])
    await expect(
      createRollRequest(character, ending('c-thorin')),
    ).resolves.toEqual(refusal(422, 'not-in-combat'))
  })

  it("never takes the Gamemaster's, who ends turns in Foundry, nor counts it", async () => {
    givenTurn()

    await expect(createRollRequest(gm(), ending('c-thorin'))).resolves.toEqual(
      refusal(409, 'unavailable'),
    )
    expect(prismaMock.rollRequest.count).not.toHaveBeenCalled()
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it("never takes one at a companion's seat, whose kinds never have it", async () => {
    givenTurn({ on: 'c-brakka' })
    const atBrakka: SheetSeat = {
      ...character,
      actorId: 'wolfBrakka',
      name: 'Wolf',
      companion: { of: 'actor-thorin', entry: brakka },
    }

    await expect(
      createRollRequest(atBrakka, ending('c-brakka')),
    ).resolves.toEqual(refusal(409, 'unavailable'))
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it('counts it with the seat’s rolls: refused while three are on their way', async () => {
    givenTurn({ inFlight: 3 })

    await expect(
      createRollRequest(character, ending('c-thorin')),
    ).resolves.toEqual(refusal(429, 'busy'))
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it('sends the module the character’s End Turn as it is, naming no companion', async () => {
    expect(
      toCommand({
        ...held('req-1', { kind: 'endTurn', payload: ending('c-brakka') }),
        role: 'player',
        ofActorId: null,
      } as any),
    ).toEqual({ ...ending('c-brakka'), id: 'req-1', actorId: 'actor-thorin' })
  })
})

/** A turn as the page shows it, from module 0.36.0, in round 2. */
const turnAt = (combatantId: string) => ({
  combatId: 'cmbt1',
  round: 2,
  combatantId,
})

describe('db/roll-requests, a turn taken back, from module 0.36.0', () => {
  const plain = { mode: 0 as const, explicit: false, extras: [], dice: [] }
  /** Thorin's End Turn, req-0, taken back from the turn it left, Brakka's unless said. */
  const undoing = (
    combatantId = 'c-brakka',
    undo = 'req-0',
  ): RollRequestInput => ({
    kind: 'undoEndTurn',
    undo,
    turn: turnAt(combatantId),
    ...plain,
  })
  const brakka = mockCompanionEntry({ of: ['actor-thorin'] })
  /** Thorin's player's End Turn of his own turn, as held: made in the game 5 s ago unless said. */
  const thorinsEnd = (fields: object = {}) => ({
    id: 'req-0',
    kind: 'endTurn',
    actorId: 'actor-thorin',
    characterId: 'char-1',
    status: 'done',
    completedAt: ago(5000),
    payload: { kind: 'endTurn', turn: turnAt('c-thorin'), ...plain },
    ...fields,
  })
  /** Vex's player, at hers. */
  const vex = playerSeat(
    {
      id: 'char-vex',
      name: 'Vex',
      gameUrl: 'https://my-game.forge-vtt.com',
      campaignTitle: 'The Lonely Mountain',
      campaignId: 'c1',
      actorId: 'actor-vex',
    },
    'user-2',
  )
  /** Another player, at Thorin once his first player gave him up, as a Character of their own. */
  const nextThorin = playerSeat(
    {
      id: 'char-2',
      name: 'Thorin Oakenshield',
      gameUrl: 'https://my-game.forge-vtt.com',
      campaignTitle: 'The Lonely Mountain',
      campaignId: 'c1',
      actorId: 'actor-thorin',
    },
    'user-3',
  )
  /**
   * The campaign, its game taking End Turn and Undo, the fight on that turn, the End Turns held,
   * each read only where every field asked for matches, and the rolls on their way.
   */
  const givenUndo = ({
    on = 'c-brakka',
    rows = [thorinsEnd()] as object[],
    inFlight = 0,
  } = {}) => {
    prismaMock.campaign.findUnique.mockResolvedValue({
      ...takingRolls,
      rollKinds: ['skill', 'attack', 'endTurn', 'undoEndTurn'],
      rollFeatures: ['gmRolls'],
      characters: [{ id: 'actor-thorin', name: 'Thorin' }],
      companions: [brakka],
      companionKinds: ['attack'],
      companionInitiative: 'own',
    } as any)
    prismaMock.actorSheet.findUnique.mockResolvedValue({
      data: fullerSheet(),
    } as any)
    prismaMock.combat.findMany.mockResolvedValue([
      { data: turnFight(on) },
    ] as any)
    prismaMock.rollRequest.findFirst.mockImplementation((({ where }: any) =>
      Promise.resolve(
        rows.find(row =>
          Object.entries(where).every(
            ([key, value]) => (row as Record<string, unknown>)[key] === value,
          ),
        ) ?? null,
      )) as any)
    prismaMock.rollRequest.count
      .mockResolvedValueOnce(inFlight)
      .mockResolvedValueOnce(0)
    prismaMock.rollRequest.create.mockResolvedValue({ id: 'req-1' } as any)
  }

  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
    fresh()
    prismaMock.combat.findMany.mockReset()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("takes back the player's own End Turn from the turn it left, kept as the character's, reading the End Turn it names as the seat's", async () => {
    givenUndo()

    await expect(createRollRequest(character, undoing())).resolves.toEqual({
      id: 'req-1',
    })
    expect(prismaMock.rollRequest.findFirst).toHaveBeenCalledWith({
      where: {
        id: 'req-0',
        kind: 'endTurn',
        actorId: 'actor-thorin',
        characterId: 'char-1',
      },
      select: { status: true, completedAt: true, payload: true },
    })
    expect(prismaMock.combat.findMany).toHaveBeenCalledWith({
      where: { campaignId: 'c1', combatId: 'cmbt1' },
      select: { data: true },
    })
    expect(prismaMock.rollRequest.create).toHaveBeenCalledWith({
      data: {
        campaignId: 'c1',
        characterId: 'char-1',
        role: 'player',
        requestedById: 'user-1',
        actorId: 'actor-thorin',
        kind: 'undoEndTurn',
        payload: undoing(),
        createdAt: new Date(NOW),
      },
      select: { id: true },
    })
    const { data } = prismaMock.rollRequest.create.mock.calls[0][0]
    expect(data).not.toHaveProperty('ofActorId')
  })

  it("takes back a companion's turn, ended from the character's seat", async () => {
    givenUndo({
      on: 'c-goblin',
      rows: [
        thorinsEnd({
          payload: { kind: 'endTurn', turn: turnAt('c-brakka'), ...plain },
        }),
      ],
    })

    await expect(
      createRollRequest(character, undoing('c-goblin')),
    ).resolves.toEqual({ id: 'req-1' })
  })

  it("refuses another player's seat naming Thorin's End Turn", async () => {
    givenUndo()

    await expect(createRollRequest(vex, undoing())).resolves.toEqual(
      refusal(422, 'not-undoable'),
    )
    // Nor the player at Thorin now, whose End Turn it wasn't.
    givenUndo()
    await expect(createRollRequest(nextThorin, undoing())).resolves.toEqual(
      refusal(422, 'not-undoable'),
    )
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it('refuses an End Turn not made yet, or not one at all', async () => {
    givenUndo({ rows: [thorinsEnd({ status: 'claimed', completedAt: null })] })
    await expect(createRollRequest(character, undoing())).resolves.toEqual(
      refusal(422, 'not-undoable'),
    )
    givenUndo({ rows: [thorinsEnd({ kind: 'skill' })] })
    await expect(createRollRequest(character, undoing())).resolves.toEqual(
      refusal(422, 'not-undoable'),
    )
    givenUndo()
    await expect(
      createRollRequest(character, undoing('c-brakka', 'req-9')),
    ).resolves.toEqual(refusal(422, 'not-undoable'))
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it('refuses one made 31 s ago', async () => {
    givenUndo({ rows: [thorinsEnd({ completedAt: ago(31_000) })] })

    await expect(createRollRequest(character, undoing())).resolves.toEqual(
      refusal(422, 'not-undoable'),
    )
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it('refuses it once the stored combat has moved on, to the Bat’s turn', async () => {
    givenUndo({ on: 'c-bat' })

    await expect(createRollRequest(character, undoing())).resolves.toEqual(
      refusal(422, 'moved'),
    )
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it("never takes the Gamemaster's, who goes back a turn in Foundry, nor reads anything", async () => {
    givenUndo()

    await expect(createRollRequest(gm(), undoing())).resolves.toEqual(
      refusal(409, 'unavailable'),
    )
    expect(prismaMock.rollRequest.findFirst).not.toHaveBeenCalled()
    expect(prismaMock.rollRequest.count).not.toHaveBeenCalled()
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it("never takes one at a companion's seat, whose kinds never have it", async () => {
    givenUndo()
    const atBrakka: SheetSeat = {
      ...character,
      actorId: 'wolfBrakka',
      name: 'Wolf',
      companion: { of: 'actor-thorin', entry: brakka },
    }

    await expect(createRollRequest(atBrakka, undoing())).resolves.toEqual(
      refusal(409, 'unavailable'),
    )
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it('counts it with the seat’s rolls: refused while three are on their way', async () => {
    givenUndo({ inFlight: 3 })

    await expect(createRollRequest(character, undoing())).resolves.toEqual(
      refusal(429, 'busy'),
    )
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })
})

/**
 * A game taking Thorin's damage on its own, or the rolls given, with these features, and his sheet
 * of choices.
 */
const givenAlone = (features: string[], kinds = ['itemDamage']) => {
  prismaMock.campaign.findUnique.mockResolvedValue({
    ...takingRolls,
    rollKinds: kinds,
    rollFeatures: features,
  } as any)
  prismaMock.actorSheet.findUnique.mockResolvedValue({
    data: aloneSheet(),
  } as any)
  prismaMock.rollRequest.count.mockResolvedValue(0)
  prismaMock.rollRequest.create.mockResolvedValue({ id: 'req-1' } as any)
}

describe("db/roll-requests, damage on its own's choices, from module 0.41.0", () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  /** Thorin's Burning Hands on its own at 2nd level, spending the slot: 4d6. */
  const hands: RollRequestInput = {
    kind: 'itemDamage',
    item: 'hands',
    activity: 'handsSave',
    slot: 'spell2',
    consume: true,
    mode: 0,
    explicit: false,
    extras: [],
    dice: [{ faces: 6, results: [3, 5, 2, 6] }],
  }

  it('takes its slot, attack mode, ammunition and spend where the game takes them, as asked', async () => {
    givenAlone(['aloneChoices'])

    await expect(createRollRequest(character, hands)).resolves.toEqual({
      id: 'req-1',
    })
    expect(prismaMock.rollRequest.create.mock.calls[0][0].data).toMatchObject({
      kind: 'itemDamage',
      payload: hands,
    })
  })

  it.each([
    ['a slot', { consume: undefined }],
    ['a spend', { slot: undefined, dice: [{ faces: 6, results: [3, 5, 2] }] }],
    [
      'an attack mode',
      {
        item: 'battleaxe',
        activity: 'axeAttack',
        slot: undefined,
        consume: undefined,
        attackMode: 'twoHanded',
        dice: [{ faces: 10, results: [7] }],
      },
    ],
    [
      'ammunition',
      {
        item: 'longbow',
        activity: 'bowAttack',
        slot: undefined,
        consume: undefined,
        ammunition: 'arrowsFire',
        dice: [
          { faces: 8, results: [6] },
          { faces: 4, results: [3] },
        ],
      },
    ],
  ])(
    'refuses %s to a game that takes no choices, as before module 0.41.0, before any check',
    async (_, fields) => {
      givenAlone([])

      await expect(
        createRollRequest(character, {
          ...hands,
          ...fields,
        } as RollRequestInput),
      ).resolves.toEqual(refusal(409, 'unavailable'))
      expect(prismaMock.actorSheet.findUnique).not.toHaveBeenCalled()
      expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
    },
  )

  it('takes damage on its own naming no choice from a game that takes none, as before', async () => {
    givenAlone([])
    const bare = { ...hands, slot: undefined, consume: undefined }
    delete bare.slot
    delete bare.consume
    prismaMock.actorSheet.findUnique.mockResolvedValue({
      data: aloneSheet({
        actions: [
          {
            id: 'action',
            label: 'Actions',
            actions: aloneSheet().actions[0].actions.map(action => ({
              ...action,
              tableDamage: action.tableDamage && {
                normal: action.tableDamage.normal,
                critical: action.tableDamage.critical,
              },
            })),
          },
        ],
      }),
    } as any)

    await expect(
      createRollRequest(character, {
        ...bare,
        dice: [{ faces: 6, results: [3, 5, 2] }],
      }),
    ).resolves.toEqual({ id: 'req-1' })
  })

  it('takes damage on its own naming no choice from a game that takes none, its sheet still holding them', async () => {
    // Module 0.41.0 rolled back to an earlier one, whose hello is in, and the sheet kept as 0.41.0
    // sent it until the earlier one sends it again: rolled at the base, as that game rolls it.
    givenAlone(['modifiers'])
    const bare = { ...hands, slot: undefined, consume: undefined }
    delete bare.slot
    delete bare.consume

    await expect(
      createRollRequest(character, {
        ...bare,
        dice: [{ faces: 6, results: [3, 5, 2] }],
      }),
    ).resolves.toEqual({ id: 'req-1' })
    expect(
      prismaMock.rollRequest.create.mock.calls[0][0].data.payload,
    ).not.toHaveProperty('slot')
  })

  it.each([
    [
      'a use naming its slot',
      { kind: 'use', item: 'hands', activity: 'handsSave', slot: 'spell1' },
    ],
    [
      'a use naming none, as the page sends it',
      { kind: 'use', item: 'hands', activity: 'handsSave', slot: null },
    ],
    [
      'an attack with its ammunition',
      {
        kind: 'attack',
        item: 'longbow',
        activity: 'bowAttack',
        ammunition: 'arrowsFire',
        dice: [{ faces: 20, results: [15] }],
      },
    ],
    [
      'an attack in an attack mode',
      {
        kind: 'attack',
        item: 'battleaxe',
        activity: 'axeAttack',
        attackMode: 'twoHanded',
        dice: [{ faces: 20, results: [15] }],
      },
    ],
  ])(
    'takes %s from a game that takes no choices of damage on its own, which are its alone',
    async (_, fields) => {
      givenAlone([], ['attack', 'use', 'itemDamage'])

      await expect(
        createRollRequest(character, {
          mode: 0,
          explicit: false,
          extras: [],
          dice: [],
          ...fields,
        } as RollRequestInput),
      ).resolves.toEqual({ id: 'req-1' })
    },
  )

  it("refuses a game's choice the sheet doesn't offer, as the check says", async () => {
    givenAlone(['aloneChoices'])
    await expect(
      createRollRequest(character, { ...hands, slot: 'spell3' }),
    ).resolves.toEqual(refusal(422, 'slot'))
    givenAlone(['aloneChoices'])
    await expect(
      createRollRequest(character, {
        ...hands,
        dice: [{ faces: 6, results: [3, 5, 2] }],
      }),
    ).resolves.toEqual(refusal(422, 'dice'))
  })
})

/** Thorin's spellbook: 3 of 4 1st-level slots, and Pact Magic's 1 of 2 at 3rd level. */
const slottedThorin = () =>
  characterSheet({
    spells: [
      {
        id: 'spell1',
        label: '1st Level',
        slots: { value: 3, max: 4, level: 1 },
        spells: [],
      },
      {
        id: 'pact',
        label: 'Pact Magic',
        slots: { value: 1, max: 2, level: 3 },
        spells: [],
      },
    ],
  })

/**
 * A game that takes these kinds, by default as module 0.42.1 lists them where players may attack
 * and cast, the Gamemaster's too, holding Thorin's sheet.
 */
const givenSlots = (
  kinds = ['skill', 'spend', 'inspiration', 'spellSlot'],
  features = ['gmRolls'],
) => {
  prismaMock.campaign.findUnique.mockResolvedValue({
    ...takingRolls,
    rollKinds: kinds,
    rollFeatures: features,
  } as any)
  prismaMock.actorSheet.findUnique.mockResolvedValue({
    data: slottedThorin(),
  } as any)
  prismaMock.rollRequest.count.mockResolvedValue(0)
  prismaMock.rollRequest.create.mockResolvedValue({ id: 'req-1' } as any)
}

describe('db/roll-requests, a spell slot spent or restored, from module 0.42.1', () => {
  /** One of Thorin's 1st-level slots spent, at 3 of 4, as a filled dot's confirm sends it. */
  const spendOne: RollRequestInput = {
    kind: 'spellSlot',
    mode: 0,
    explicit: false,
    extras: [],
    dice: [],
    spellSlot: { op: 'spend', id: 'spell1', from: 3 },
  }
  /** One of his pact slots restored, at 1 of 2. */
  const restorePact: RollRequestInput = {
    ...spendOne,
    spellSlot: { op: 'restore', id: 'pact', from: 1 },
  }

  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
    fresh()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("takes the player's, as the sheet allows it, stored for the game as it came", async () => {
    givenSlots()

    await expect(createRollRequest(character, spendOne)).resolves.toEqual({
      id: 'req-1',
    })
    expect(prismaMock.rollRequest.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        role: 'player',
        actorId: 'actor-thorin',
        kind: 'spellSlot',
        payload: spendOne,
      }),
      select: { id: true },
    })
    await expect(createRollRequest(character, restorePact)).resolves.toEqual({
      id: 'req-1',
    })
  })

  it("takes the Gamemaster's, marked theirs, keeping what their page calls it apart from the game's", async () => {
    givenSlots()

    await expect(
      createRollRequest(gm(), { ...spendOne, label: '1st-level spell slot' }),
    ).resolves.toEqual({ id: 'req-1' })
    expect(prismaMock.rollRequest.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        role: 'gm',
        label: '1st-level spell slot',
        kind: 'spellSlot',
        payload: spendOne,
      }),
      select: { id: true },
    })
  })

  it.each([
    ['a count that changed', { op: 'spend', id: 'spell1', from: 4 }, 'changed'],
    ['no such pool', { op: 'spend', id: 'spell9', from: 0 }, 'slot'],
    [
      'a restore from a count that changed',
      { op: 'restore', id: 'pact', from: 2 },
      'changed',
    ],
  ] as const)(
    'refuses %s, as the held sheet says',
    async (_name, spellSlot, reason) => {
      givenSlots()

      await expect(
        createRollRequest(character, {
          ...spendOne,
          spellSlot: { ...spellSlot },
        }),
      ).resolves.toEqual(refusal(422, reason))
      expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
    },
  )

  it('refuses a restore of a pool that’s full, and a spend of one that’s empty', async () => {
    givenSlots()
    prismaMock.actorSheet.findUnique.mockResolvedValue({
      data: characterSheet({
        spells: [
          {
            id: 'spell1',
            label: '1st Level',
            slots: { value: 4, max: 4, level: 1 },
            spells: [],
          },
          {
            id: 'pact',
            label: 'Pact Magic',
            slots: { value: 0, max: 2, level: 3 },
            spells: [],
          },
        ],
      }),
    } as any)

    await expect(
      createRollRequest(character, {
        ...spendOne,
        spellSlot: { op: 'restore', id: 'spell1', from: 4 },
      }),
    ).resolves.toEqual(refusal(422, 'full'))
    await expect(
      createRollRequest(character, {
        ...spendOne,
        spellSlot: { op: 'spend', id: 'pact', from: 0 },
      }),
    ).resolves.toEqual(refusal(422, 'slots'))
  })

  it("refuses one to a game whose kinds lack it, as module 0.42.0's, though they list charges and Heroic Inspiration", async () => {
    givenSlots(['skill', 'spend', 'inspiration'])

    await expect(createRollRequest(character, spendOne)).resolves.toEqual(
      refusal(409, 'unavailable'),
    )
    await expect(createRollRequest(gm(), spendOne)).resolves.toEqual(
      refusal(409, 'unavailable'),
    )
    expect(prismaMock.actorSheet.findUnique).not.toHaveBeenCalled()
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it("refuses the Gamemaster's to a game that doesn't make theirs", async () => {
    givenSlots(undefined, [])

    await expect(createRollRequest(gm(), spendOne)).resolves.toEqual(
      refusal(409, 'unavailable'),
    )
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it("refuses one at a companion's seat: a companion's kinds never have it", async () => {
    const wolf = mockCompanionEntry({ of: ['actor-thorin'] })
    const atWolf: SheetSeat = {
      ...character,
      actorId: 'wolfBrakka',
      name: 'Wolf',
      companion: { of: 'actor-thorin', entry: wolf },
    }
    given({
      campaign: companionCampaign({
        rollKinds: ['skill', 'attack', 'spend', 'inspiration', 'spellSlot'],
      }),
    })

    await expect(createRollRequest(atWolf, spendOne)).resolves.toEqual(
      refusal(409, 'unavailable'),
    )
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it("hands the module the player's and the Gamemaster's, withholding neither, as they came", async () => {
    const read = {
      helloSession: 'session-1',
      rollFeatures: ['gmRolls'],
      ownerId: 'gm-1',
      transfersEnabled: false,
      removalsEnabled: false,
      favoritesEnabled: false,
      effectsEnabled: false,
      wildShapeEnabled: false,
    } as never
    prismaMock.rollRequest.findMany
      .mockResolvedValueOnce([{ id: 'slot-1' }, { id: 'slot-gm' }] as any)
      .mockResolvedValueOnce([
        held('slot-1', {
          kind: 'spellSlot',
          role: 'player',
          payload: spendOne,
        }),
        held('slot-gm', {
          kind: 'spellSlot',
          role: 'gm',
          payload: restorePact,
        }),
      ] as any)

    await expect(claimRollRequests('c1', 'session-1', read)).resolves.toEqual([
      { ...spendOne, id: 'slot-1', actorId: 'actor-thorin' },
      { ...restorePact, id: 'slot-gm', actorId: 'actor-thorin', by: 'gm' },
    ])
    const [[{ where }]] = prismaMock.rollRequest.findMany.mock.calls as any
    expect(JSON.stringify(where)).not.toContain('spellSlot')
  })
})

/** Thorin's spells: Witch Bolt not prepared, Bless prepared and Sanctuary always prepared. */
const preparingThorin = () =>
  characterSheet({
    spells: [
      {
        id: 'spell1',
        label: '1st Level',
        slots: { value: 3, max: 4, level: 1 },
        spells: [
          sheetSpell({ id: 'witch', name: 'Witch Bolt', prepared: 0 }),
          sheetSpell({ id: 'bless', name: 'Bless', prepared: 1 }),
          sheetSpell({ id: 'sanctuary', name: 'Sanctuary', prepared: 2 }),
        ],
      },
    ],
  })

/**
 * A game that takes these kinds, by default as module 0.42.1 lists them where players may attack
 * and cast, the Gamemaster's rolls too, holding this sheet of Thorin's, with these on their way.
 */
const givenPreparing = ({
  kinds = ['skill', 'spend', 'inspiration', 'spellSlot', 'prepare'],
  sheet = preparingThorin() as object,
  inFlight = 0,
} = {}) => {
  prismaMock.campaign.findUnique.mockResolvedValue({
    ...takingRolls,
    rollKinds: kinds,
    rollFeatures: ['gmRolls'],
  } as any)
  prismaMock.actorSheet.findUnique.mockResolvedValue({ data: sheet } as any)
  prismaMock.rollRequest.count.mockImplementation(((args: any) =>
    Promise.resolve(args.where.OR ? inFlight : 0)) as any)
  prismaMock.rollRequest.create.mockResolvedValue({ id: 'req-1' } as any)
}

describe('db/roll-requests, a spell prepared or unprepared, from module 0.42.1', () => {
  /** Witch Bolt prepared, as its row's menu sends it. */
  const prepareWitch: RollRequestInput = {
    kind: 'prepare',
    mode: 0,
    explicit: false,
    extras: [],
    dice: [],
    prepare: { op: 'prepare', id: 'witch' },
  }
  /** Bless unprepared. */
  const unprepareBless: RollRequestInput = {
    ...prepareWitch,
    prepare: { op: 'unprepare', id: 'bless' },
  }

  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
    fresh()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it("takes the player's, either way, stored for the game as it came", async () => {
    givenPreparing()

    await expect(createRollRequest(character, prepareWitch)).resolves.toEqual({
      id: 'req-1',
    })
    expect(prismaMock.rollRequest.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        role: 'player',
        actorId: 'actor-thorin',
        kind: 'prepare',
        payload: prepareWitch,
      }),
      select: { id: true },
    })
    await expect(createRollRequest(character, unprepareBless)).resolves.toEqual(
      { id: 'req-1' },
    )
  })

  it('takes one already so: the game says so, and writes nothing', async () => {
    givenPreparing()

    await expect(
      createRollRequest(character, {
        ...prepareWitch,
        prepare: { op: 'prepare', id: 'bless' },
      }),
    ).resolves.toEqual({ id: 'req-1' })
  })

  it.each([
    ['one always prepared', 'sanctuary', 'prepare'],
    ['one the sheet doesn’t list', 'nope', 'gone'],
  ] as const)(
    'refuses %s, as the held sheet says',
    async (_name, id, reason) => {
      givenPreparing()

      await expect(
        createRollRequest(character, {
          ...prepareWitch,
          prepare: { op: 'prepare', id },
        }),
      ).resolves.toEqual(refusal(422, reason))
      expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
    },
  )

  it('refuses any while the character is transformed, as the held sheet says', async () => {
    givenPreparing({ sheet: shapedSheet() })

    await expect(
      createRollRequest(character, {
        ...prepareWitch,
        prepare: { op: 'prepare', id: 'goodberry' },
      }),
    ).resolves.toEqual(refusal(422, 'shaped'))
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it("never takes the Gamemaster's, though their rolls are made, as it posts nothing", async () => {
    givenPreparing()

    await expect(createRollRequest(gm(), prepareWitch)).resolves.toEqual(
      refusal(409, 'unavailable'),
    )
    expect(prismaMock.actorSheet.findUnique).not.toHaveBeenCalled()
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it('refuses one to a game whose kinds lack it, as module 0.42.0’s, though they list charges, Heroic Inspiration and spell slots', async () => {
    givenPreparing({ kinds: ['skill', 'spend', 'inspiration', 'spellSlot'] })

    await expect(createRollRequest(character, prepareWitch)).resolves.toEqual(
      refusal(409, 'unavailable'),
    )
    expect(prismaMock.actorSheet.findUnique).not.toHaveBeenCalled()
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it("refuses one at a companion's seat: a companion's kinds never have it", async () => {
    const wolf = mockCompanionEntry({ of: ['actor-thorin'] })
    const atWolf: SheetSeat = {
      ...character,
      actorId: 'wolfBrakka',
      name: 'Wolf',
      companion: { of: 'actor-thorin', entry: wolf },
    }
    given({
      campaign: companionCampaign({
        rollKinds: ['skill', 'attack', 'spend', 'inspiration', 'prepare'],
      }),
    })

    await expect(createRollRequest(atWolf, prepareWitch)).resolves.toEqual(
      refusal(409, 'unavailable'),
    )
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it('counts it with the seat’s rolls: refused while three are on their way', async () => {
    givenPreparing({ inFlight: 3 })

    await expect(createRollRequest(character, prepareWitch)).resolves.toEqual(
      refusal(429, 'busy'),
    )
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it("hands the module the player's, withheld by no switch, as it came", async () => {
    const read = {
      helloSession: 'session-1',
      rollFeatures: [],
      ownerId: 'gm-1',
      transfersEnabled: false,
      removalsEnabled: false,
      favoritesEnabled: false,
      effectsEnabled: false,
      wildShapeEnabled: false,
    } as never
    prismaMock.rollRequest.findMany
      .mockResolvedValueOnce([{ id: 'prep-1' }] as any)
      .mockResolvedValueOnce([
        held('prep-1', {
          kind: 'prepare',
          role: 'player',
          payload: prepareWitch,
        }),
      ] as any)

    await expect(claimRollRequests('c1', 'session-1', read)).resolves.toEqual([
      { ...prepareWitch, id: 'prep-1', actorId: 'actor-thorin' },
    ])
    const [[{ where }]] = prismaMock.rollRequest.findMany.mock.calls as any
    expect(JSON.stringify(where)).not.toContain('prepare')
  })
})

/**
 * A game that takes these kinds, by default as module 0.44.0 lists them where players roll, the
 * Gamemaster's rolls and typed dice too, holding Thorin's sheet.
 */
const givenPlain = ({
  kinds = ['skill', 'formula', 'plainRoll'],
  features = ['gmRolls', 'manualDice'],
  rollsEnabled = true,
} = {}) => {
  prismaMock.campaign.findUnique.mockResolvedValue({
    ...takingRolls,
    rollsEnabled,
    rollKinds: kinds,
    rollFeatures: features,
    characters: [{ id: 'actor-thorin', name: 'Thorin', manualDice: true }],
  } as any)
  prismaMock.actorSheet.findUnique.mockResolvedValue({
    data: fullerSheet(),
  } as any)
  prismaMock.rollRequest.count.mockResolvedValue(0)
  prismaMock.rollRequest.create.mockResolvedValue({ id: 'req-plain' } as any)
}

/** What the latest roll stored for the module to fetch was. */
const heldPlain = () => prismaMock.rollRequest.create.mock.calls[0][0].data

describe('db/roll-requests, a plain roll, from module 0.44.0', () => {
  /** 2d6 + 1d8 + 2, as the dice tray sends it, with the dice it threw. */
  const dice: RollRequestInput = {
    kind: 'plainRoll',
    plainRoll: {
      terms: [
        { faces: 6, count: 2 },
        { faces: 8, count: 1 },
      ],
      bonus: 2,
    },
    mode: 0,
    explicit: false,
    extras: [],
    dice: [
      { faces: 6, results: [3, 5] },
      { faces: 8, results: [7] },
    ],
  }
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW })
    fresh()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('takes one the game lists, through the rolls’ gate, as the module is sent it', async () => {
    givenPlain()

    await expect(createRollRequest(character, dice)).resolves.toEqual({
      id: 'req-plain',
    })
    expect(heldPlain()).toMatchObject({
      actorId: 'actor-thorin',
      role: 'player',
      kind: 'plainRoll',
      payload: dice,
    })
  })

  it('keeps one typed where its player types their dice, as any roll', async () => {
    givenPlain()

    await createRollRequest(
      { ...character, manualDice: true },
      { ...dice, typed: true, label: 'Dice (2d6 + 1d8 + 2)' },
    )
    expect(heldPlain().payload).toEqual({ ...dice, typed: true })
  })

  it.each([
    [
      'a module before 0.44.0, which lists none',
      { kinds: ['skill', 'formula'] },
    ],
    ['rolls off', { rollsEnabled: false }],
  ])('refuses one with %s', async (_name, campaign) => {
    givenPlain(campaign)

    await expect(createRollRequest(character, dice)).resolves.toEqual(
      refusal(409, 'unavailable'),
    )
    expect(prismaMock.rollRequest.create).not.toHaveBeenCalled()
  })

  it('takes the Gamemaster’s as the character, marked as theirs, where the game makes their rolls', async () => {
    givenPlain()
    await expect(createRollRequest(gm(), dice)).resolves.toEqual({
      id: 'req-plain',
    })
    expect(heldPlain()).toMatchObject({ role: 'gm', kind: 'plainRoll' })

    fresh()
    givenPlain({ features: ['manualDice'] })
    await expect(createRollRequest(gm(), dice)).resolves.toEqual(
      refusal(409, 'unavailable'),
    )
  })
})
