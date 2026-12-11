import { byId, loanControlId, sheetLinkId } from '../../utils/campaign-ids'
import type { Find } from '@/features/campaigns/types'

/**
 * Has focus go to a character's sheet link once its row is drawn again without the control
 * pressed, gone with what it acted on.
 */
export const toSheetLink = (campaignId: string, actorId: string) => () =>
  byId(sheetLinkId(campaignId, actorId))

/**
 * Has focus go to what takes the place of a row's Lend or Take back once the page has it (item
 * 107): the control drawn anew under the id they share, a Take back for a Lend or a Lend for a
 * Take back, or the row's sheet link where it has neither now. Made as the control is pressed, it
 * passes over the control then under that id, still there as the action answers, before the
 * refreshed page is drawn.
 */
export const toLoanControl = (campaignId: string, actorId: string): Find => {
  const id = loanControlId(campaignId, actorId)
  const pressed = byId(id)
  return () => {
    const control = byId(id)
    if (!control) return byId(sheetLinkId(campaignId, actorId))
    return control === pressed ? undefined : control
  }
}
