'use server'

import { refresh } from 'next/cache'
import { redirect, RedirectType } from 'next/navigation'
import { JOIN_PATH } from '@/constants/campaign'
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
import { toInviteCode } from '@/schemas/campaign'
import { areIds } from '@/utils/loans'
import { characterPath } from '@/utils/seat-urls'
import type { ChoiceProblem } from '@/db/types'
import type {
  ChooseCharacterFormState,
  InviteFormState,
} from '@/types/campaign'
import type { CookbookCodeAnswer } from '@/types/cookbook'

const PROBLEMS: Record<ChoiceProblem, string> = {
  'invalid-invite':
    'This invite link no longer works. Ask your Gamemaster for a new one.',
  'unknown-character':
    'That character is no longer in the campaign. Choose another.',
  taken: 'Another player has just chosen that character. Choose another.',
}

/** Join the campaign an invite link is for, as the character chosen. */
export async function joinAsCharacter(
  inviteCode: string,
  _state: ChooseCharacterFormState,
  formData: FormData,
): Promise<ChooseCharacterFormState> {
  const user = await requireCheckedUser(`${JOIN_PATH}/${inviteCode}`)
  const actorId = String(formData.get('actorId') ?? '')
  if (!actorId) return { message: 'Choose a character.' }

  const joined = await joinCampaign(user.id, inviteCode, actorId)
  if (typeof joined === 'string') return { message: PROBLEMS[joined] }
  redirect(`/characters/${joined.id}`)
}

/** Choose which of its campaign's characters one of the player's characters is. */
export async function chooseActor(
  characterId: string,
  _state: ChooseCharacterFormState,
  formData: FormData,
): Promise<ChooseCharacterFormState> {
  const user = await requireCheckedUser(characterPath(characterId))
  const actorId = String(formData.get('actorId') ?? '')
  if (!actorId) return { message: 'Choose a character.' }

  const chosen = await chooseCharacter(user.id, characterId, actorId)
  if (chosen === 'missing') {
    return { message: 'This character is no longer in a campaign.' }
  }
  if (chosen !== true) return { message: PROBLEMS[chosen] }
  refresh()
  return {}
}

/** Follow an invite link the player pasted. */
export async function openInvite(
  _state: InviteFormState,
  formData: FormData,
): Promise<InviteFormState> {
  await requireCheckedUser()
  const value = String(formData.get('invite') ?? '')
  const inviteCode = toInviteCode(value)
  if (!inviteCode) {
    return { value, error: 'Paste the invite link your Gamemaster shared.' }
  }
  redirect(`${JOIN_PATH}/${inviteCode}`)
}

/** Delete one of the player's characters from its own page, and go back to their characters. */
export async function deleteCharacterAndLeave(
  characterId: string,
): Promise<void> {
  const user = await requireCheckedUser(characterPath(characterId))
  await deleteCharacter(user.id, characterId)
  redirect('/characters')
}

/**
 * Give back a character lent to the player (item 107), from its own page's cog, as Delete leaves
 * their own: the loan the page was drawn for; then to their own character's page, the one the loan
 * was held through, in the lent one's place, so that Back doesn't return to a page that's gone. It
 * goes whether or not it ended the loan, as a page drawn before the loan ended asked to leave it
 * all the same.
 * @param backId - The player's own character to go to.
 */
export async function giveBackAndLeave(
  characterId: string,
  loanId: string,
  backId: string,
): Promise<void> {
  const user = await requireCheckedUser(characterPath(characterId))
  if (!areIds(characterId, loanId, backId)) return
  await giveBack(user.id, characterId, loanId)
  redirect(characterPath(backId), RedirectType.replace)
}

/**
 * Give back a character lent to the player (item 107), from their characters list: the loan its
 * row was drawn for, then the list read again without it.
 */
export async function giveBackAction(
  characterId: string,
  loanId: string,
): Promise<void> {
  const user = await requireCheckedUser()
  if (!areIds(characterId, loanId)) return
  await giveBack(user.id, characterId, loanId)
  refresh()
}

/**
 * Take back one of the player's own characters from the player it's lent to (item 107), from its
 * page or their characters list: the loan the page or the row was drawn for, and no other, so that
 * one taken back and lent anew meanwhile is left be; then the page read again, showing what's so.
 * @returns Whether it ended that loan.
 */
export async function takeBackAction(
  characterId: string,
  loanId: string,
): Promise<boolean> {
  const user = await requireCheckedUser()
  if (!areIds(characterId, loanId)) return false
  const ended = await takeBackAsPlayer(user.id, characterId, loanId)
  refresh()
  return ended
}

export async function removeCharacter(characterId: string): Promise<void> {
  const user = await requireCheckedUser()
  await deleteCharacter(user.id, characterId)
  refresh()
}

/**
 * Note how far the player has read their character's chat: up to the message sent at `readAt`,
 * an ISO timestamp. A time to come is taken as now, so later messages still count as unread.
 */
export async function markChatReadUpTo(
  characterId: string,
  readAt: string,
): Promise<void> {
  const user = await requireCheckedUser(characterPath(characterId))
  const at = Date.parse(readAt)
  if (Number.isNaN(at)) return
  await markChatRead(user.id, characterId, new Date(Math.min(at, Date.now())))
}

/** Remember whether the player types in what their own dice show for this character, everywhere. */
export async function setManualDice(
  characterId: string,
  on: boolean,
): Promise<void> {
  const user = await requireCheckedUser(characterPath(characterId))
  if (typeof on !== 'boolean') return
  await setCharacterManualDice(user.id, characterId, on)
}

/**
 * Note how far a guest has read the chat of a character lent to them (item 107), as
 * `markChatReadUpTo` notes a player's own: their own place in it, apart from its player's.
 */
export async function markLentChatReadUpTo(
  characterId: string,
  readAt: string,
): Promise<void> {
  const user = await requireCheckedUser(characterPath(characterId))
  const at = Date.parse(readAt)
  if (!areIds(characterId) || Number.isNaN(at)) return
  await markLoanChatRead(
    user.id,
    characterId,
    new Date(Math.min(at, Date.now())),
  )
}

/**
 * Remember whether a guest types in what their own dice show for a character lent to them
 * (item 107), everywhere: their own switch for it, apart from its player's.
 */
export async function setLentManualDice(
  characterId: string,
  on: boolean,
): Promise<void> {
  const user = await requireCheckedUser(characterPath(characterId))
  if (!areIds(characterId) || typeof on !== 'boolean') return
  await setLoanManualDice(user.id, characterId, on)
}

/**
 * Make a link code for the Magical Recipe Book, from module 0.38.0: for the player's character,
 * while it plays one of its campaign's characters, replacing any code before it. It's shown once
 * and never kept, so the card that asked keeps it until its player is done.
 */
export async function makeCookbookCode(
  characterId: string,
): Promise<CookbookCodeAnswer> {
  const user = await requireCheckedUser(characterPath(characterId))
  const made = await makeCookbookLink(user.id, characterId)
  if (made === 'missing') {
    return { message: 'This character is no longer in a campaign.' }
  }
  if (made === 'not-playing') {
    return { message: 'Choose which character you play first.' }
  }
  return { code: made.code }
}

/** Revoke the player's link code for the Magical Recipe Book: its dishes stop reaching the game. */
export async function revokeCookbookCode(characterId: string): Promise<void> {
  const user = await requireCheckedUser(characterPath(characterId))
  await revokeCookbookLink(user.id, characterId)
}
