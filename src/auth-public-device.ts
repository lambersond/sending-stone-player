// A public device's sign-in (ROADMAP item 140): the rules, and the body of Better Auth's before
// hook that applies them, kept apart from auth.ts so that they can be tested without Better Auth or
// the database, as auth-session.ts is.
import type {
  PublicDeviceCookie,
  PublicSignInContext,
  PublicSignInPrompt,
  SocialProviderId,
} from '@/types/auth'

/**
 * The app's own cookie that marks this browser a public device: Better Auth's sign-out expires only
 * its own cookies, so the switch stays on for the next player. A dot, as a cookie's name can't hold
 * the colon of the app's storage keys.
 */
export const PUBLIC_DEVICE_COOKIE = 'sending-stone.public-device'

/** 400 days, in seconds: the longest a browser keeps a cookie. */
const PUBLIC_DEVICE_MAX_AGE = 400 * 86_400

/** Better Auth's path for a sign-in with Discord or Google. */
const SOCIAL_SIGN_IN = '/sign-in/social'

/**
 * What each provider is asked for on a public device: Discord's authorize screen again, its one
 * documented prompt but `none`, which skips it; Google's account chooser. Neither can be made to
 * ask for a password.
 */
const PROMPTS: Record<SocialProviderId, string> = {
  discord: 'consent',
  google: 'select_account',
}

/**
 * The public device's cookie, as the switch sets it: HttpOnly, SameSite Lax, Path / and 400 days.
 * @param secure - Whether Better Auth's own session cookie is Secure, which this one follows.
 */
export const publicDeviceCookie = (secure: boolean): PublicDeviceCookie => ({
  name: PUBLIC_DEVICE_COOKIE,
  value: '1',
  attributes: {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: PUBLIC_DEVICE_MAX_AGE,
    secure,
  },
})

/** Whether the cookie's value marks a public device: `'1'`, as the switch sets it, nothing else. */
export const isPublicDeviceCookie = (value?: string | null): boolean =>
  value === '1'

/**
 * The prompt a provider is asked for on a public device.
 * @param provider - The provider a sign-in names, unchecked.
 * @returns `consent` for Discord, `select_account` for Google, else nothing.
 */
export function promptFor(provider: unknown): string | undefined {
  return typeof provider === 'string' && Object.hasOwn(PROMPTS, provider)
    ? PROMPTS[provider as SocialProviderId]
    : undefined
}

/**
 * Better Auth's before hook: a sign-in with Discord or Google from a browser marked a public device
 * asks the provider for its prompt, whatever prompt the page sent, as the hook's body is merged
 * over the request's.
 * @param ctx - The request to Better Auth, its body parsed but not yet checked.
 * @returns The prompt to merge into the request's body, or nothing for any other request.
 */
export async function beforePublicSignIn(
  ctx: PublicSignInContext,
): Promise<PublicSignInPrompt | undefined> {
  if (ctx.path !== SOCIAL_SIGN_IN) return undefined
  if (!isPublicDeviceCookie(ctx.getCookie(PUBLIC_DEVICE_COOKIE)))
    return undefined
  const prompt = promptFor(providerOf(ctx.body))
  return prompt
    ? { context: { body: { additionalParams: { prompt } } } }
    : undefined
}

/** The provider a body names, read with care: the endpoint hasn't checked the body yet. */
function providerOf(body: unknown): unknown {
  return typeof body === 'object' && body !== null && 'provider' in body
    ? body.provider
    : undefined
}
