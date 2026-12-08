/** The sign-in providers the app offers, each switched on by its *_ENABLED environment variable. */
export type SocialProviderId = 'google' | 'discord'

/**
 * What the public device's before hook reads of a request to Better Auth (`auth-public-device.ts`):
 * the endpoint's path, the body as parsed but not yet checked, and its cookies.
 */
export type PublicSignInContext = {
  path: string
  body?: unknown
  getCookie: (key: string) => string | null
}

/**
 * What the public device's before hook gives Better Auth: the provider's prompt, merged over the
 * request's own body, its values winning.
 */
export type PublicSignInPrompt = {
  context: { body: { additionalParams: { prompt: string } } }
}

/** The public device's own cookie, as `cookies().set` takes it. */
export type PublicDeviceCookie = {
  name: string
  value: string
  attributes: {
    httpOnly: true
    sameSite: 'lax'
    path: '/'
    maxAge: number
    secure: boolean
  }
}
