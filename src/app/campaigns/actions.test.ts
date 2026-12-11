import { refresh } from 'next/cache'
import {
  changeSecretAction,
  clearChatAction,
  lendCharacterAction,
  removeCampaignAction,
  removePlayerAction,
  resetInviteAction,
  revokeCookbookLinkAction,
  setUpCampaignAction,
  takeBackCharacterAction,
} from './actions'
import {
  changeCampaignSecret,
  removeCampaign,
  removePlayer,
  resetInviteCode,
  setUpCampaign,
} from '@/db/campaigns'
import { clearCampaignChat } from '@/db/chat'
import { revokeCampaignCookbookLink } from '@/db/cookbook'
import { lendCharacter, takeBackAsGm } from '@/db/loans'
import { requireCheckedUser } from '@/lib/session'

jest.mock('next/cache', () => ({ refresh: jest.fn() }))
jest.mock('@/db/campaigns', () => ({
  changeCampaignSecret: jest.fn(),
  removeCampaign: jest.fn(),
  removePlayer: jest.fn(),
  resetInviteCode: jest.fn(),
  setUpCampaign: jest.fn(),
}))
jest.mock('@/db/chat', () => ({ clearCampaignChat: jest.fn() }))
jest.mock('@/db/cookbook', () => ({ revokeCampaignCookbookLink: jest.fn() }))
jest.mock('@/db/loans', () => ({
  lendCharacter: jest.fn(),
  takeBackAsGm: jest.fn(),
}))
jest.mock('@/lib/session', () => ({ requireCheckedUser: jest.fn() }))

const formData = (values: Record<string, string>) => {
  const data = new FormData()
  for (const [key, value] of Object.entries(values)) data.set(key, value)
  return data
}

const values = {
  title: ' The Lonely Mountain ',
  gameUrl: 'my-game.forge-vtt.com',
  secret: 'hunter2-hunter2',
}

describe('app/campaigns/actions', () => {
  beforeEach(() => {
    jest.mocked(requireCheckedUser).mockResolvedValue({ id: 'gm-1' } as any)
  })

  describe('setUpCampaignAction', () => {
    it('sets up the campaign and hands back its secret to copy, and its id for the page to choose', async () => {
      jest.mocked(setUpCampaign).mockResolvedValue({ id: 'c1' })

      // Changed on purpose (round 0.39.0 §4.7): the new campaign's id, which Done chooses.
      await expect(setUpCampaignAction({}, formData(values))).resolves.toEqual({
        saved: {
          id: 'c1',
          title: 'The Lonely Mountain',
          secret: 'hunter2-hunter2',
        },
      })
      expect(requireCheckedUser).toHaveBeenCalledWith('/campaigns')
      expect(setUpCampaign).toHaveBeenCalledWith('gm-1', {
        title: 'The Lonely Mountain',
        gameUrl: 'https://my-game.forge-vtt.com',
        secret: 'hunter2-hunter2',
      })
      expect(refresh).toHaveBeenCalled()
    })

    it('returns field errors and what was entered when invalid', async () => {
      const state = await setUpCampaignAction({}, new FormData())

      expect(state.values).toEqual({ title: '', gameUrl: '', secret: '' })
      expect(Object.keys(state.errors ?? {})).toEqual([
        'title',
        'gameUrl',
        'secret',
      ])
      expect(setUpCampaign).not.toHaveBeenCalled()
    })

    it('refuses a campaign the Gamemaster already set up', async () => {
      jest.mocked(setUpCampaign).mockResolvedValue('duplicate')

      await expect(setUpCampaignAction({}, formData(values))).resolves.toEqual({
        values,
        errors: {
          title: [
            'You have already set up a campaign with this title for this game.',
          ],
        },
      })
      expect(refresh).not.toHaveBeenCalled()
    })

    it('reports a failure to save', async () => {
      const consoleError = jest
        .spyOn(console, 'error')
        .mockImplementation(() => {})
      jest.mocked(setUpCampaign).mockRejectedValue(new Error('db down'))

      await expect(setUpCampaignAction({}, formData(values))).resolves.toEqual({
        values,
        message: 'The campaign could not be saved. Try again.',
      })
      consoleError.mockRestore()
    })
  })

  describe('changeSecretAction', () => {
    it('saves a new secret, and refreshes the page so that a refusal it cleared goes at once', async () => {
      await expect(
        changeSecretAction('c1', {}, formData({ secret: ' new-secret-123 ' })),
      ).resolves.toEqual({ saved: true })
      expect(changeCampaignSecret).toHaveBeenCalledWith(
        'gm-1',
        'c1',
        'new-secret-123',
      )
      // Changed on purpose (round 0.39.0 §4.7): refreshed, after the secret is saved.
      expect(refresh).toHaveBeenCalledTimes(1)
      expect(
        jest.mocked(changeCampaignSecret).mock.invocationCallOrder[0],
      ).toBeLessThan(jest.mocked(refresh).mock.invocationCallOrder[0])
    })

    it('refuses a short one', async () => {
      await expect(
        changeSecretAction('c1', {}, formData({ secret: 'short' })),
      ).resolves.toEqual({ error: 'Use a secret of at least 12 characters.' })
      await expect(
        changeSecretAction('c1', {}, new FormData()),
      ).resolves.toMatchObject({ error: expect.any(String) })
      expect(changeCampaignSecret).not.toHaveBeenCalled()
      expect(refresh).not.toHaveBeenCalled()
    })
  })

  it.each([
    ['resets an invite link', resetInviteAction, resetInviteCode],
    ['removes a campaign', removeCampaignAction, removeCampaign],
    // New (v0.44 item 8).
    ["clears a campaign's chat", clearChatAction, clearCampaignChat],
  ])('%s for the Gamemaster', async (_, action, change) => {
    await action('c1')

    expect(requireCheckedUser).toHaveBeenCalledWith('/campaigns')
    expect(change).toHaveBeenCalledWith('gm-1', 'c1')
    expect(refresh).toHaveBeenCalled()
  })

  it("removes a player's character from the Gamemaster's campaign", async () => {
    await removePlayerAction('c1', 'char-1')

    expect(removePlayer).toHaveBeenCalledWith('gm-1', 'c1', 'char-1')
    expect(refresh).toHaveBeenCalled()
  })

  it("revokes a player's Magical Recipe Book link to the Gamemaster's campaign, from module 0.38.0", async () => {
    await revokeCookbookLinkAction('c1', 'char-1')

    expect(requireCheckedUser).toHaveBeenCalledWith('/campaigns')
    expect(revokeCampaignCookbookLink).toHaveBeenCalledWith(
      'gm-1',
      'c1',
      'char-1',
    )
    expect(refresh).toHaveBeenCalled()
  })

  // A client may send anything as an id: only a string, not empty, reaches a Prisma where.
  const NOT_IDS: [string, unknown][] = [
    ['an empty string', ''],
    ['a filter', { not: '' }],
    ['a number', 1],
    ['nothing', undefined],
  ]

  describe('lendCharacterAction (item 107)', () => {
    it.each([true, 'lent', 'gone'] as const)(
      'lends the Gamemaster’s character to the guest chosen, answering %s, and refreshes the page',
      async answer => {
        jest.mocked(lendCharacter).mockResolvedValue(answer)

        await expect(
          lendCharacterAction('c1', 'char-1', 'char-vex'),
        ).resolves.toBe(answer)
        expect(requireCheckedUser).toHaveBeenCalledWith('/campaigns')
        expect(lendCharacter).toHaveBeenCalledWith(
          'gm-1',
          'c1',
          'char-1',
          'char-vex',
        )
        expect(refresh).toHaveBeenCalledTimes(1)
      },
    )

    it('leaves the page as it is where the guest can no longer be one, for the form to say so', async () => {
      jest.mocked(lendCharacter).mockResolvedValue('guest-gone')

      await expect(
        lendCharacterAction('c1', 'char-1', 'char-vex'),
      ).resolves.toBe('guest-gone')
      expect(refresh).not.toHaveBeenCalled()
    })

    it.each(NOT_IDS)(
      'refuses %s as an id before anything is read',
      async (_, notId) => {
        for (const ids of [
          [notId, 'char-1', 'char-vex'],
          ['c1', notId, 'char-vex'],
          ['c1', 'char-1', notId],
        ] as [string, string, string][]) {
          await expect(lendCharacterAction(...ids)).resolves.toBe('gone')
        }
        expect(requireCheckedUser).toHaveBeenCalledWith('/campaigns')
        expect(lendCharacter).not.toHaveBeenCalled()
        expect(refresh).not.toHaveBeenCalled()
      },
    )
  })

  describe('takeBackCharacterAction (item 107)', () => {
    it.each([true, false])(
      'takes back the loan the page showed, answering %s, and refreshes the page either way',
      async ended => {
        jest.mocked(takeBackAsGm).mockResolvedValue(ended)

        await expect(
          takeBackCharacterAction('c1', 'char-1', 'loan-1'),
        ).resolves.toBe(ended)
        expect(requireCheckedUser).toHaveBeenCalledWith('/campaigns')
        expect(takeBackAsGm).toHaveBeenCalledWith(
          'gm-1',
          'c1',
          'char-1',
          'loan-1',
        )
        expect(refresh).toHaveBeenCalledTimes(1)
      },
    )

    it.each(NOT_IDS)(
      'refuses %s as an id before anything is read',
      async (_, notId) => {
        for (const ids of [
          [notId, 'char-1', 'loan-1'],
          ['c1', notId, 'loan-1'],
          ['c1', 'char-1', notId],
        ] as [string, string, string][]) {
          await expect(takeBackCharacterAction(...ids)).resolves.toBe(false)
        }
        expect(requireCheckedUser).toHaveBeenCalledWith('/campaigns')
        expect(takeBackAsGm).not.toHaveBeenCalled()
        expect(refresh).not.toHaveBeenCalled()
      },
    )
  })
})
