import { gmRollParts, gmRollsKey } from './gm-rolls'
import { PARTY } from '@/mocks/sending-stone'
import type { HeldRollRequest } from '@/utils/requests/types'

const NOW = Date.parse('2026-11-09T12:00:00Z')
const ago = (ms: number) => new Date(NOW - ms)

/** One of the Gamemaster's rolls as Thorin, as kept: made a moment ago, its damage healing none. */
const made = (
  fields: Partial<HeldRollRequest> & {
    useId?: string | null
    completedAt?: Date | null
  } = {},
) => ({
  id: 'gm-roll-1',
  actorId: PARTY.thorin,
  role: 'gm' as const,
  kind: 'damage',
  payload: {
    kind: 'damage',
    mode: 0,
    explicit: false,
    extras: [],
    dice: [{ faces: 8, results: [5] }],
  },
  status: 'done' as const,
  result: null,
  createdAt: ago(10_000),
  claimedAt: ago(9000),
  completedAt: ago(8000),
  label: null,
  useId: null,
  ...fields,
})

describe('utils/gm-rolls', () => {
  describe('gmRollsKey', () => {
    // Changed on purpose (item 106): none once each has ended, not only for no rolls.
    it('has none for no rolls, nor once each has ended: made, not made, or not fetched in time', () => {
      const unfetched = made({
        status: 'pending',
        createdAt: ago(30_000),
        claimedAt: null,
        completedAt: null,
      })

      expect(gmRollsKey([], NOW)).toBeUndefined()
      expect(
        gmRollsKey([made(), made({ status: 'failed' }), unfetched], NOW),
      ).toBeUndefined()
    })

    it('is the same while nothing changes, and changes whenever a status or an answer does', () => {
      const ended = made({ id: 'gm-roll-0' })
      const waiting = made({
        status: 'pending',
        claimedAt: null,
        completedAt: null,
      })
      const fetched = {
        ...waiting,
        status: 'claimed' as const,
        claimedAt: ago(0),
      }
      const key = gmRollsKey([waiting, ended], NOW)
      expect(key).toMatch(/^[\w-]{16}$/)
      expect(gmRollsKey([waiting, ended], NOW)).toBe(key)

      const keys = [
        key,
        // Its status, as time moves it too: fetched, then lost, whose answer may still come.
        gmRollsKey([fetched, ended], NOW),
        gmRollsKey([fetched, ended], NOW + 75_000),
        // One beside it answered at another time.
        gmRollsKey([waiting, { ...ended, completedAt: ago(1000) }], NOW),
        // Another roll.
        gmRollsKey([{ ...waiting, id: 'gm-roll-2' }, ended], NOW),
      ]
      expect(keys).not.toContain(undefined)
      expect(new Set(keys).size).toBe(keys.length)
    })
  })

  describe('gmRollParts', () => {
    it('adds nothing to a view where the Gamemaster made none', () => {
      expect(gmRollParts([], new Set(), NOW)).toEqual({})
    })

    it('tells each, newest first, damage that follows a healing use as healing, with what tells them apart while one may still change', () => {
      const rolls = [
        made({ id: 'gm-roll-2', useId: 'use-cure', status: 'claimed' }),
        made({ id: 'gm-roll-1', useId: 'use-axe' }),
      ]
      const parts = gmRollParts(rolls, new Set(['use-cure']), NOW)
      expect(parts.gmRolls?.map(({ id }) => id)).toEqual([
        'gm-roll-2',
        'gm-roll-1',
      ])
      expect(parts.gmRolls?.[0]).toHaveProperty('healing', true)
      expect(parts.gmRolls?.[1]).not.toHaveProperty('healing')
      expect(parts.gmRollsKey).toEqual(expect.any(String))
      expect(parts.gmRollsKey).toBe(gmRollsKey(rolls, NOW))

      // Damage that follows nothing heals nothing; and once it has ended, nothing tells it apart.
      const ended = gmRollParts([made()], new Set(['use-cure']), NOW)
      expect(ended.gmRolls?.[0]).not.toHaveProperty('healing')
      expect(ended).not.toHaveProperty('gmRollsKey')
    })
  })
})
