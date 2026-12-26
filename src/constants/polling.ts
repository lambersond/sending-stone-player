/** How often to ask for news, in milliseconds, while nothing has changed for a while. */
export const POLL_INTERVAL = 3000

/**
 * How often to ask while the table is busy, in milliseconds; and for how long it counts as busy
 * after the page was last sent another version, or was opened or come back to. A page left open
 * asks no more than every POLL_INTERVAL.
 */
export const POLL_BUSY_INTERVAL = 1000
export const POLL_BUSY_FOR = 300_000

/**
 * The longest wait between attempts, in milliseconds, while the server cannot be reached; and the
 * wait before a party sheet that isn't the seat's to see is asked for again.
 */
export const POLL_MOST_DELAY = 30_000

/**
 * How long a question may go unanswered, in milliseconds, before it's given up on and asked again:
 * longer after each in a row that failed, up to POLL_MOST_DELAY, so a slow line gets its answers,
 * but for one that takes longer than that.
 * The first is short for Midi-QOL's sake. Each question a player's page asks marks their character
 * open, at most every TABLE_SEEN_EVERY, and the mark stands for OPEN_WITHIN; once it has run out,
 * Foundry takes back a save it held for that player. While the table is busy, the next question
 * after one that hangs must still come in time to renew it.
 */
export const POLL_GIVE_UP = 6000

/**
 * As a roll the game answered ends (ROADMAP item 39), how long a view's next read waits after the
 * one it then makes, in milliseconds: past the moment the game sends the sheet the roll changed,
 * which comes a moment after the roll's own answer, once its changes settle (the module waits
 * 250 ms for them), and short, so a Recharge chip goes soon after the tray's "recharged".
 */
export const READ_AGAIN_AFTER = 500
