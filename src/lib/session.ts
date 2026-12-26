import { cache } from 'react'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import type { SessionUser } from './types'

// Who is signed in, each place by its own reader (ROADMAP item 88). Better Auth pushes a session's
// end back once a day, in the database and in the browser's cookie, on whichever read finds it due.
// Next lets a Route Handler hand the browser a cookie, but never a page, nor a component a page
// draws: pushed back there, the end would move in the database alone, and the browser, its cookie
// left as it was, would be signed out 30 days after that cookie was last set, however often its
// pages are opened. So:
// - a page and its components read by getPageUser or requireUser, which leave the end where it is;
// - a Route Handler by getCurrentUser, which pushes it back, the cookie's with it;
// - a Server Action by requireCheckedUser, which leaves it, and always asks the database.
// eslint.config.mjs refuses each of them the others'.

/** A page's read, which writes no cookie and leaves the session's end where it is (no refresh). */
const PAGE = { disableRefresh: true } as const

/** Asks the database whatever the session's cookie holds, and writes no cookie (no refresh). */
const CHECKED = { disableCookieCache: true, disableRefresh: true } as const

/**
 * The signed-in user, read once per request for each way of reading it.
 * @param query - PAGE, CHECKED, or for a Route Handler nothing.
 * @returns The user, or undefined when nobody is signed in.
 */
const readUser = cache(
  async (
    query?: typeof PAGE | typeof CHECKED,
  ): Promise<SessionUser | undefined> => {
    const session = await auth.api.getSession({
      headers: await headers(),
      query,
    })
    return session?.user
  },
)

/**
 * The signed-in user, once per request, for a page and the components it draws. It may be taken
 * from the session's sealed cookie, for as long as that cookie lasts (AUTH_CACHE_MAX_AGE), rather
 * than from the database: a session ended from outside the app is still read until then.
 * @returns The user, or undefined when nobody is signed in.
 */
export const getPageUser = () => readUser(PAGE)

/**
 * The signed-in user, for a Route Handler: read as getPageUser reads it, perhaps from the
 * session's cookie. Where the session's end is due to be pushed back, it is, and the answer hands
 * the browser its cookie with the new one.
 * @returns The user, or undefined when nobody is signed in.
 */
export const getCurrentUser = () => readUser()

/**
 * The signed-in user, for a page: read as getPageUser reads it, perhaps from the session's cookie.
 * Sends anyone not signed in to the login page.
 * @param returnTo - The page to come back to once signed in, such as an invite link.
 * @returns The user.
 */
export async function requireUser(returnTo?: string): Promise<SessionUser> {
  return signedIn(await readUser(PAGE), returnTo)
}

/**
 * The signed-in user, asked of the database whatever the session's cookie holds, for every Server
 * Action: a session that has ended is refused at once. It writes no cookie, so the action's page is
 * not read again for it. Sends anyone not signed in to the login page.
 * @param returnTo - The page to come back to once signed in, such as an invite link.
 * @returns The user.
 */
export async function requireCheckedUser(
  returnTo?: string,
): Promise<SessionUser> {
  return signedIn(await readUser(CHECKED), returnTo)
}

/** The user, or a redirect to the login page (with `next` when there is a page to come back to). */
function signedIn(
  user: SessionUser | undefined,
  returnTo?: string,
): SessionUser {
  if (!user) {
    redirect(
      returnTo ? `/login?next=${encodeURIComponent(returnTo)}` : '/login',
    )
  }
  return user
}
