// The ids the campaigns page (round 0.39.0) moves focus to by, shared by the index, its head and
// a campaign's page, which the server draws.

/** The page's own heading, Your campaigns, which takes focus once a campaign is deleted. */
export const PAGE_HEADING_ID = 'your-campaigns'

/** A campaign's heading on its page, which names its `article` and takes focus as it opens. */
export const campaignHeadingId = (campaignId: string) =>
  `campaign-${campaignId}`

/**
 * A character's link to its sheet on its campaign's page, which takes focus once its player is
 * removed.
 */
export const sheetLinkId = (campaignId: string, characterId: string) =>
  `campaign-${campaignId}-sheet-${characterId}`

/**
 * A character's Lend on its campaign's page, or its Take back while it's lent (item 107): the one
 * id of either, so that focus goes to what takes the place of the one pressed.
 */
export const loanControlId = (campaignId: string, characterId: string) =>
  `campaign-${campaignId}-loan-${characterId}`

/** A campaign's Chat heading on its page, which takes focus once its chat is cleared (v0.44). */
export const chatHeadingId = (campaignId: string) =>
  `campaign-${campaignId}-chat`

/** The element with this id, if it's there: by the id itself, which a selector would escape. */
export const byId = (id: string) =>
  // eslint-disable-next-line unicorn/prefer-query-selector -- an id, not a selector
  document.getElementById(id) ?? undefined
