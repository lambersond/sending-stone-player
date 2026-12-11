'use server'

import { refresh } from 'next/cache'
import { z } from 'zod'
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
import { campaignSetupSchema, secretSchema } from '@/schemas/campaign'
import { areIds } from '@/utils/loans'
import type { CampaignSetupFormState, SecretFormState } from '@/types/campaign'
import type { LendRefusal } from '@/types/loans'

const PAGE = '/campaigns'

export async function setUpCampaignAction(
  _state: CampaignSetupFormState,
  formData: FormData,
): Promise<CampaignSetupFormState> {
  const user = await requireCheckedUser(PAGE)
  const values = {
    title: String(formData.get('title') ?? ''),
    gameUrl: String(formData.get('gameUrl') ?? ''),
    secret: String(formData.get('secret') ?? ''),
  }

  const parsed = campaignSetupSchema.safeParse(values)
  if (!parsed.success) {
    return { values, errors: z.flattenError(parsed.error).fieldErrors }
  }

  let created
  try {
    created = await setUpCampaign(user.id, parsed.data)
  } catch (error) {
    console.error('Failed to set up a campaign', error)
    return { values, message: 'The campaign could not be saved. Try again.' }
  }
  if (created === 'duplicate') {
    return {
      values,
      errors: {
        title: [
          'You have already set up a campaign with this title for this game.',
        ],
      },
    }
  }

  refresh()
  // The secret is only kept as a hash, so this is the last chance to copy it. The new campaign's
  // id lets the page choose it once Done is pressed.
  return {
    saved: {
      id: created.id,
      title: parsed.data.title,
      secret: parsed.data.secret,
    },
  }
}

export async function changeSecretAction(
  campaignId: string,
  _state: SecretFormState,
  formData: FormData,
): Promise<SecretFormState> {
  const user = await requireCheckedUser(PAGE)
  const parsed = secretSchema.safeParse(formData.get('secret') ?? '')
  if (!parsed.success) return { error: parsed.error.issues[0].message }
  await changeCampaignSecret(user.id, campaignId, parsed.data)
  // A refusal the old secret drew is cleared with it, so the page drops its box at once; the
  // campaign shown stays shown.
  refresh()
  return { saved: true }
}

export async function resetInviteAction(campaignId: string): Promise<void> {
  const user = await requireCheckedUser(PAGE)
  await resetInviteCode(user.id, campaignId)
  refresh()
}

/** Remove a player's character from the campaign, so that another player can choose it. */
export async function removePlayerAction(
  campaignId: string,
  characterId: string,
): Promise<void> {
  const user = await requireCheckedUser(PAGE)
  await removePlayer(user.id, campaignId, characterId)
  refresh()
}

/**
 * Revoke a player's link from the Magical Recipe Book to one of the campaign's characters, from
 * module 0.38.0: its dishes stop reaching the game until its player makes a new code.
 */
export async function revokeCookbookLinkAction(
  campaignId: string,
  characterId: string,
): Promise<void> {
  const user = await requireCheckedUser(PAGE)
  await revokeCampaignCookbookLink(user.id, campaignId, characterId)
  refresh()
}

/**
 * Lend one of the campaign's characters to another of its players (item 107), who plays it through
 * their own character in the campaign, whose id is `guestCharacterId`. Each id is checked against
 * the Gamemaster's own campaign as it's lent, never trusted. The page is refreshed but where the
 * guest can't be one, which the form says, to choose someone else.
 * @returns True once lent; else why not.
 */
export async function lendCharacterAction(
  campaignId: string,
  characterId: string,
  guestCharacterId: string,
): Promise<true | LendRefusal> {
  const user = await requireCheckedUser(PAGE)
  if (!areIds(campaignId, characterId, guestCharacterId)) return 'gone'
  const lent = await lendCharacter(
    user.id,
    campaignId,
    characterId,
    guestCharacterId,
  )
  if (lent !== 'guest-gone') refresh()
  return lent
}

/**
 * Take one of the campaign's characters back from its guest (item 107): the loan with this id,
 * which the page showed, and no other, so that a row left as it was by a second tab ends nothing.
 * @returns Whether it ended that loan.
 */
export async function takeBackCharacterAction(
  campaignId: string,
  characterId: string,
  loanId: string,
): Promise<boolean> {
  const user = await requireCheckedUser(PAGE)
  if (!areIds(campaignId, characterId, loanId)) return false
  const ended = await takeBackAsGm(user.id, campaignId, characterId, loanId)
  refresh()
  return ended
}

/**
 * Clear the campaign's chat in the app, for every player (v0.44): Foundry's own chat log stays as
 * it is.
 */
export async function clearChatAction(campaignId: string): Promise<void> {
  const user = await requireCheckedUser(PAGE)
  await clearCampaignChat(user.id, campaignId)
  refresh()
}

export async function removeCampaignAction(campaignId: string): Promise<void> {
  const user = await requireCheckedUser(PAGE)
  await removeCampaign(user.id, campaignId)
  refresh()
}
