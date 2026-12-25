/** How often to ask for news, in milliseconds, while nothing has changed for a while. */
export const POLL_INTERVAL = 3000

/**
 * How often to ask while the table is busy, in milliseconds; and for how long it counts as busy
 * after anything on the page changed, or it was opened or come back to. A page left open asks no
 * more than every POLL_INTERVAL.
 */
export const POLL_BUSY_INTERVAL = 1000
export const POLL_BUSY_FOR = 300_000

/** The longest wait between attempts while the server cannot be reached. */
export const POLL_MOST_DELAY = 30_000

/**
 * How long a question may go unanswered, in milliseconds, before it's given up on and asked again:
 * longer after each in a row that failed, up to POLL_MOST_DELAY, so a slow line gets its answer.
 */
export const POLL_GIVE_UP = 10_000

/**
 * As a roll the game answered ends (ROADMAP item 39), how long a view's next read waits after the
 * one it then makes, in milliseconds: past the moment the game sends the sheet the roll changed,
 * which comes a moment after the roll's own answer, once its changes settle (the module waits
 * 250 ms for them), and short, so a Recharge chip goes soon after the tray's "recharged".
 */
export const READ_AGAIN_AFTER = 500
