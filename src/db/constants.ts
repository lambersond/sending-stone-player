/** A Foundry document's id as the module sends it, such as an actor's or a group's. */
export const FOUNDRY_ID = /^[\dA-Za-z]{1,64}$/

/**
 * How often at most, in milliseconds, each of the app's servers lets old rows go: as the module's
 * fetch claims, a campaign's dishes past their keeping and its notes' made changes and orders past
 * their hour; as its game asks more of its players, what it asked them a day ago or more; and as a
 * seat sends a roll, that seat's older than a day.
 */
export const PRUNE_EVERY = 10 * 60 * 1000
