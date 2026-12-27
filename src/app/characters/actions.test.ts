import { refresh } from 'next/cache'
import { redirect, RedirectType } from 'next/navigation'
import {
  chooseActor,
  deleteCharacterAndLeave,
  giveBackAction,
  giveBackAndLeave,
  joinAsCharacter,
  makeCookbookCode,
  markChatReadUpTo,
  markLentChatReadUpTo,
  openInvite,
  removeCharacter,
  revokeCookbookCode,
  setLentManualDice,
  setManualDice,
  takeBackAction,
} from './actions'
import {
  chooseCharacter,
  deleteCharacter,
  joinCampaign,
  markChatRead,
  setCharacterManualDice,
} from '@/db/characters'
import { makeCookbookLink, revokeCookbookLink } from '@/db/cookbook'
import {
  giveBack,
  markLoanChatRead,
  setLoanManualDice,
  takeBackAsPlayer,
} from '@/db/loans'
import { requireCheckedUser } from '@/lib/session'

jest.mock('next/cache', () => ({ refresh: jest.fn() }))
jest.mock('next/navigation', () => ({
  redirect: jest.fn(() => {
    throw new Error('NEXT_REDIRECT')
  }),
  RedirectType: jest.requireActual('next/navigation').RedirectType,
}))
jest.mock('@/db/characters', () => ({
  chooseCharacter: jest.fn(),
  deleteCharacter: jest.fn(),
  joinCampaign: jest.fn(),
  markChatRead: jest.fn(),
  setCharacterManualDice: jest.fn(),
}))
jest.mock('@/db/cookbook', () => ({
  makeCookbookLink: jest.fn(),
  revokeCookbookLink: jest.fn(),
}))
jest.mock('@/db/loans', () => ({
  giveBack: jest.fn(),
  markLoanChatRead: jest.fn(),
  setLoanManualDice: jest.fn(),
  takeBackAsPlayer: jest.fn(),
}))
jest.mock('@/lib/session', () => ({ requireCheckedUser: jest.fn() }))

const formData = (values: Record<string, string>) => {
  const data = new FormData()
  for (const [key, value] of Object.entries(values)) data.set(key, value)
  return data
}

describe('app/characters/actions', () => {
  beforeEach(() => {
    jest.mocked(requireCheckedUser).mockResolvedValue({ id: 'user-1' } as any)
  })

  describe('joinAsCharacter', () => {
    it('makes the chosen character and opens its table', async () => {
      jest.mocked(joinCampaign).mockResolvedValue({ id: 'char-9' })

      await expect(
        joinAsCharacter('code-1', {}, formData({ actorId: 'actor-vex' })),
      ).rejects.toThrow('NEXT_REDIRECT')
      expect(requireCheckedUser).toHaveBeenCalledWith('/join/code-1')
      expect(joinCampaign).toHaveBeenCalledWith('user-1', 'code-1', 'actor-vex')
      expect(redirect).toHaveBeenCalledWith('/characters/char-9')
    })

    it.each([
      [
        'invalid-invite',
        'This invite link no longer works. Ask your Gamemaster for a new one.',
      ],
      [
        'unknown-character',
        'That character is no longer in the campaign. Choose another.',
      ],
      [
        'taken',
        'Another player has just chosen that character. Choose another.',
      ],
    ] as const)('explains a %s choice', async (problem, message) => {
      jest.mocked(joinCampaign).mockResolvedValue(problem)

      await expect(
        joinAsCharacter('code-1', {}, formData({ actorId: 'actor-vex' })),
      ).resolves.toEqual({ message })
      expect(redirect).not.toHaveBeenCalled()
    })

    it('asks for a choice', async () => {
      await expect(
        joinAsCharacter('code-1', {}, new FormData()),
      ).resolves.toEqual({ message: 'Choose a character.' })
      expect(joinCampaign).not.toHaveBeenCalled()
    })
  })

  describe('chooseActor', () => {
    it("saves which of its campaign's characters it is", async () => {
      jest.mocked(chooseCharacter).mockResolvedValue(true)

      await expect(
        chooseActor('char-1', {}, formData({ actorId: 'actor-vex' })),
      ).resolves.toEqual({})
      expect(chooseCharacter).toHaveBeenCalledWith(
        'user-1',
        'char-1',
        'actor-vex',
      )
      expect(refresh).toHaveBeenCalled()
    })

    it('says why it could not', async () => {
      jest.mocked(chooseCharacter).mockResolvedValueOnce('missing')
      await expect(
        chooseActor('char-1', {}, formData({ actorId: 'actor-vex' })),
      ).resolves.toEqual({
        message: 'This character is no longer in a campaign.',
      })

      jest.mocked(chooseCharacter).mockResolvedValueOnce('taken')
      await expect(
        chooseActor('char-1', {}, formData({ actorId: 'actor-vex' })),
      ).resolves.toEqual({
        message:
          'Another player has just chosen that character. Choose another.',
      })

      await expect(chooseActor('char-1', {}, new FormData())).resolves.toEqual({
        message: 'Choose a character.',
      })
      expect(refresh).not.toHaveBeenCalled()
    })
  })

  describe('openInvite', () => {
    it('follows a pasted invite link', async () => {
      await expect(
        openInvite(
          {},
          formData({ invite: 'https://stone.example/join/AbCdEfGh_-123456' }),
        ),
      ).rejects.toThrow('NEXT_REDIRECT')
      expect(redirect).toHaveBeenCalledWith('/join/AbCdEfGh_-123456')
    })

    it('asks again for something that is not an invite link', async () => {
      await expect(
        openInvite({}, formData({ invite: 'https://example.com' })),
      ).resolves.toEqual({
        value: 'https://example.com',
        error: 'Paste the invite link your Gamemaster shared.',
      })
      await expect(openInvite({}, new FormData())).resolves.toMatchObject({
        value: '',
      })
    })
  })

  describe('deleteCharacterAndLeave', () => {
    it('deletes the character and goes back to the list', async () => {
      await expect(deleteCharacterAndLeave('char-1')).rejects.toThrow(
        'NEXT_REDIRECT',
      )
      expect(deleteCharacter).toHaveBeenCalledWith('user-1', 'char-1')
      expect(redirect).toHaveBeenCalledWith('/characters')
    })
  })

  describe('removeCharacter', () => {
    it("deletes the character from the signed-in user's list", async () => {
      await removeCharacter('char-1')

      expect(deleteCharacter).toHaveBeenCalledWith('user-1', 'char-1')
      expect(refresh).toHaveBeenCalled()
    })

    it('does nothing for someone not signed in', async () => {
      jest
        .mocked(requireCheckedUser)
        .mockRejectedValue(new Error('NEXT_REDIRECT'))

      await expect(removeCharacter('char-1')).rejects.toThrow('NEXT_REDIRECT')
      expect(deleteCharacter).not.toHaveBeenCalled()
    })
  })

  describe('markChatReadUpTo', () => {
    it("notes how far the player has read the character's chat", async () => {
      await markChatReadUpTo('char-1', '2026-10-04T19:02:00.000Z')

      expect(markChatRead).toHaveBeenCalledWith(
        'user-1',
        'char-1',
        new Date('2026-10-04T19:02:00.000Z'),
      )
    })

    it('takes a time to come as now, and ignores one it cannot read', async () => {
      const before = Date.now()
      await markChatReadUpTo('char-1', '2999-01-01T00:00:00.000Z')
      const at = jest.mocked(markChatRead).mock.calls[0][2]
      expect(at.getTime()).toBeGreaterThanOrEqual(before)
      expect(at.getTime()).toBeLessThanOrEqual(Date.now())

      await markChatReadUpTo('char-1', 'soon')
      expect(markChatRead).toHaveBeenCalledTimes(1)
    })
  })
})

describe('app/characters/actions, asked from a character’s own page by someone signed out', () => {
  beforeEach(() => {
    jest.mocked(requireCheckedUser).mockReset()
    jest
      .mocked(requireCheckedUser)
      .mockRejectedValue(new Error('NEXT_REDIRECT'))
  })

  it.each([
    [
      'choosing who they are',
      () => chooseActor('char-1', {}, formData({ actorId: 'actor-vex' })),
    ],
    ['Delete', () => deleteCharacterAndLeave('char-1')],
    ['Give back', () => giveBackAndLeave('char-1', 'loan-1', 'char-vex')],
    [
      'how far its chat is read',
      () => markChatReadUpTo('char-1', '2026-10-04T19:02:00.000Z'),
    ],
    ['their typed dice', () => setManualDice('char-1', true)],
    [
      'how far a lent one’s chat is read',
      () => markLentChatReadUpTo('char-1', '2026-10-04T19:02:00.000Z'),
    ],
    ['their typed dice at a lent one', () => setLentManualDice('char-1', true)],
    ['making a link code', () => makeCookbookCode('char-1')],
    ['revoking it', () => revokeCookbookCode('char-1')],
  ])('%s sends them to sign in, and back there', async (_, act) => {
    await expect(act()).rejects.toThrow('NEXT_REDIRECT')
    expect(requireCheckedUser).toHaveBeenCalledWith('/characters/char-1')
  })
})

describe('app/characters/actions, typing in their own dice, from module 0.32.0', () => {
  beforeEach(() => {
    jest.mocked(requireCheckedUser).mockReset()
    jest.mocked(setCharacterManualDice).mockReset()
  })

  it("remembers the signed-in player's choice for their character", async () => {
    jest.mocked(requireCheckedUser).mockResolvedValue({ id: 'user-1' } as any)

    await setManualDice('char-1', true)
    await setManualDice('char-1', false)

    expect(setCharacterManualDice).toHaveBeenNthCalledWith(
      1,
      'user-1',
      'char-1',
      true,
    )
    expect(setCharacterManualDice).toHaveBeenNthCalledWith(
      2,
      'user-1',
      'char-1',
      false,
    )
  })

  it('needs someone signed in', async () => {
    jest
      .mocked(requireCheckedUser)
      .mockRejectedValue(new Error('NEXT_REDIRECT'))

    await expect(setManualDice('char-1', true)).rejects.toThrow('NEXT_REDIRECT')
    expect(setCharacterManualDice).not.toHaveBeenCalled()
  })

  it.each(['true', 1, undefined, {}])(
    'ignores %p, which is no choice',
    async on => {
      jest.mocked(requireCheckedUser).mockResolvedValue({ id: 'user-1' } as any)

      await setManualDice('char-1', on as any)

      expect(setCharacterManualDice).not.toHaveBeenCalled()
    },
  )
})

describe('app/characters/actions, the Magical Recipe Book, from module 0.38.0', () => {
  beforeEach(() => {
    jest.mocked(requireCheckedUser).mockReset()
    jest.mocked(requireCheckedUser).mockResolvedValue({ id: 'user-1' } as any)
  })

  it("makes a link code for the signed-in player's character, shown once", async () => {
    jest.mocked(makeCookbookLink).mockResolvedValue({
      code: 'sscb_1gT6dhjwOQSMNgkDXiyDOPt2ltW_RKU4XDAdTsRU2d4',
    })

    await expect(makeCookbookCode('char-1')).resolves.toEqual({
      code: 'sscb_1gT6dhjwOQSMNgkDXiyDOPt2ltW_RKU4XDAdTsRU2d4',
    })
    expect(makeCookbookLink).toHaveBeenCalledWith('user-1', 'char-1')
    // The card reloads its own view.
    expect(refresh).not.toHaveBeenCalled()
  })

  it.each([
    ['missing', 'This character is no longer in a campaign.'],
    ['not-playing', 'Choose which character you play first.'],
  ] as const)('says why it made none, %s', async (problem, message) => {
    jest.mocked(makeCookbookLink).mockResolvedValue(problem)

    await expect(makeCookbookCode('char-1')).resolves.toEqual({ message })
  })

  it("revokes the signed-in player's link code", async () => {
    await revokeCookbookCode('char-1')

    expect(revokeCookbookLink).toHaveBeenCalledWith('user-1', 'char-1')
    expect(refresh).not.toHaveBeenCalled()
  })

  it('needs someone signed in', async () => {
    jest
      .mocked(requireCheckedUser)
      .mockRejectedValue(new Error('NEXT_REDIRECT'))

    await expect(makeCookbookCode('char-1')).rejects.toThrow('NEXT_REDIRECT')
    await expect(revokeCookbookCode('char-1')).rejects.toThrow('NEXT_REDIRECT')
    expect(makeCookbookLink).not.toHaveBeenCalled()
    expect(revokeCookbookLink).not.toHaveBeenCalled()
  })
})

describe("app/characters/actions, a guest's own place and switch at a character lent to them, from item 107", () => {
  beforeEach(() => {
    jest.mocked(requireCheckedUser).mockReset()
    jest.mocked(requireCheckedUser).mockResolvedValue({ id: 'user-1' } as any)
  })

  it("notes how far the guest has read the lent character's chat, a time to come as now", async () => {
    await markLentChatReadUpTo('char-1', '2026-10-04T19:02:00.000Z')
    expect(markLoanChatRead).toHaveBeenCalledWith(
      'user-1',
      'char-1',
      new Date('2026-10-04T19:02:00.000Z'),
    )

    const before = Date.now()
    await markLentChatReadUpTo('char-1', '2999-01-01T00:00:00.000Z')
    const at = jest.mocked(markLoanChatRead).mock.calls[1][2]
    expect(at.getTime()).toBeGreaterThanOrEqual(before)
    expect(at.getTime()).toBeLessThanOrEqual(Date.now())
  })

  it("remembers the guest's typed-dice switch for the lent character", async () => {
    await setLentManualDice('char-1', true)
    await setLentManualDice('char-1', false)

    expect(jest.mocked(setLoanManualDice).mock.calls).toStrictEqual([
      ['user-1', 'char-1', true],
      ['user-1', 'char-1', false],
    ])
  })

  it('needs someone signed in', async () => {
    jest
      .mocked(requireCheckedUser)
      .mockRejectedValue(new Error('NEXT_REDIRECT'))

    await expect(
      markLentChatReadUpTo('char-1', '2026-10-04T19:02:00.000Z'),
    ).rejects.toThrow('NEXT_REDIRECT')
    await expect(setLentManualDice('char-1', true)).rejects.toThrow(
      'NEXT_REDIRECT',
    )
    expect(markLoanChatRead).not.toHaveBeenCalled()
    expect(setLoanManualDice).not.toHaveBeenCalled()
  })

  const READ_AT = '2026-10-04T19:02:00.000Z'

  it.each([
    ['an id that is no string', { not: '' }, READ_AT],
    ['an empty id', '', READ_AT],
    ['a time it cannot read', 'char-1', 'soon'],
  ])('notes nothing for %s', async (_, characterId, readAt) => {
    await markLentChatReadUpTo(characterId as any, readAt)

    expect(requireCheckedUser).toHaveBeenCalled()
    expect(markLoanChatRead).not.toHaveBeenCalled()
  })

  it.each([
    ['an id that is no string', { not: '' }, true],
    ['an empty id', '', true],
    ['a choice that is no boolean', 'char-1', 'true'],
    ['no choice', 'char-1', undefined],
  ])('remembers nothing for %s', async (_, characterId, on) => {
    await setLentManualDice(characterId as any, on as any)

    expect(requireCheckedUser).toHaveBeenCalled()
    expect(setLoanManualDice).not.toHaveBeenCalled()
  })
})

describe('app/characters/actions, giving back a character lent to the player from its page, from item 107', () => {
  beforeEach(() => {
    jest.mocked(requireCheckedUser).mockReset()
    jest.mocked(requireCheckedUser).mockResolvedValue({ id: 'user-1' } as any)
  })

  it.each([
    ['ended', true],
    ['already gone', false],
  ])(
    'gives back the loan the page was drawn for and goes to the player’s own character in its place, the loan %s',
    async (_, ended) => {
      jest.mocked(giveBack).mockResolvedValue(ended)

      await expect(
        giveBackAndLeave('char-thorin', 'loan-1', 'char-vex'),
      ).rejects.toThrow('NEXT_REDIRECT')
      expect(giveBack).toHaveBeenCalledWith('user-1', 'char-thorin', 'loan-1')
      expect(redirect).toHaveBeenCalledWith(
        '/characters/char-vex',
        RedirectType.replace,
      )
    },
  )

  it('needs someone signed in', async () => {
    jest
      .mocked(requireCheckedUser)
      .mockRejectedValue(new Error('NEXT_REDIRECT'))

    await expect(
      giveBackAndLeave('char-thorin', 'loan-1', 'char-vex'),
    ).rejects.toThrow('NEXT_REDIRECT')
    expect(giveBack).not.toHaveBeenCalled()
    expect(redirect).not.toHaveBeenCalled()
  })

  it.each([
    ['a character id that is no string', { not: '' }, 'loan-1', 'char-vex'],
    ['an empty character id', '', 'loan-1', 'char-vex'],
    ['a loan id that is no string', 'char-thorin', 7, 'char-vex'],
    ['an empty loan id', 'char-thorin', '', 'char-vex'],
    ['an own character id that is no string', 'char-thorin', 'loan-1', null],
    ['an empty own character id', 'char-thorin', 'loan-1', ''],
  ])(
    'gives back nothing and stays for %s',
    async (_, characterId, loanId, backId) => {
      await giveBackAndLeave(characterId as any, loanId as any, backId as any)

      expect(requireCheckedUser).toHaveBeenCalled()
      expect(giveBack).not.toHaveBeenCalled()
      expect(redirect).not.toHaveBeenCalled()
    },
  )
})

describe('app/characters/actions, giving back a character lent to the player from their characters list, from item 107', () => {
  beforeEach(() => {
    jest.mocked(requireCheckedUser).mockReset()
    jest.mocked(requireCheckedUser).mockResolvedValue({ id: 'user-1' } as any)
  })

  it('gives back the loan the row was drawn for, then reads the list again', async () => {
    jest.mocked(giveBack).mockResolvedValue(true)

    await giveBackAction('char-thorin', 'loan-1')

    expect(giveBack).toHaveBeenCalledWith('user-1', 'char-thorin', 'loan-1')
    expect(refresh).toHaveBeenCalledTimes(1)
    expect(jest.mocked(giveBack).mock.invocationCallOrder[0]).toBeLessThan(
      jest.mocked(refresh).mock.invocationCallOrder[0],
    )
  })

  it('needs someone signed in', async () => {
    jest
      .mocked(requireCheckedUser)
      .mockRejectedValue(new Error('NEXT_REDIRECT'))

    await expect(giveBackAction('char-thorin', 'loan-1')).rejects.toThrow(
      'NEXT_REDIRECT',
    )
    expect(giveBack).not.toHaveBeenCalled()
    expect(refresh).not.toHaveBeenCalled()
  })

  it.each([
    ['a character id that is no string', { not: '' }, 'loan-1'],
    ['an empty character id', '', 'loan-1'],
    ['a loan id that is no string', 'char-thorin', 7],
    ['an empty loan id', 'char-thorin', ''],
  ])('gives back nothing for %s', async (_, characterId, loanId) => {
    await giveBackAction(characterId as any, loanId as any)

    expect(requireCheckedUser).toHaveBeenCalled()
    expect(giveBack).not.toHaveBeenCalled()
    expect(refresh).not.toHaveBeenCalled()
  })
})

describe('app/characters/actions, taking back a character of the player’s lent out, from its page or their characters list, from item 107', () => {
  beforeEach(() => {
    jest.mocked(requireCheckedUser).mockReset()
    jest.mocked(requireCheckedUser).mockResolvedValue({ id: 'user-1' } as any)
  })

  it.each([
    ['ended', true],
    ['already gone, or another lent meanwhile', false],
  ])(
    'takes back the loan the page or row was drawn for, scoped by the player, then reads the page again, the loan %s',
    async (_, ended) => {
      jest.mocked(takeBackAsPlayer).mockResolvedValue(ended)

      await expect(takeBackAction('char-thorin', 'loan-1')).resolves.toBe(ended)
      expect(takeBackAsPlayer).toHaveBeenCalledWith(
        'user-1',
        'char-thorin',
        'loan-1',
      )
      expect(refresh).toHaveBeenCalledTimes(1)
      expect(
        jest.mocked(takeBackAsPlayer).mock.invocationCallOrder[0],
      ).toBeLessThan(jest.mocked(refresh).mock.invocationCallOrder[0])
    },
  )

  it('needs someone signed in', async () => {
    jest
      .mocked(requireCheckedUser)
      .mockRejectedValue(new Error('NEXT_REDIRECT'))

    await expect(takeBackAction('char-thorin', 'loan-1')).rejects.toThrow(
      'NEXT_REDIRECT',
    )
    expect(takeBackAsPlayer).not.toHaveBeenCalled()
    expect(refresh).not.toHaveBeenCalled()
  })

  it.each([
    ['a character id that is no string', { not: '' }, 'loan-1'],
    ['an empty character id', '', 'loan-1'],
    ['a loan id that is no string', 'char-thorin', 7],
    ['an empty loan id', 'char-thorin', ''],
  ])(
    'takes back nothing, and says so, for %s',
    async (_, characterId, loanId) => {
      await expect(
        takeBackAction(characterId as any, loanId as any),
      ).resolves.toBe(false)

      expect(requireCheckedUser).toHaveBeenCalled()
      expect(takeBackAsPlayer).not.toHaveBeenCalled()
      expect(refresh).not.toHaveBeenCalled()
    },
  )
})
