import {
  PUBLIC_DEVICE_COOKIE,
  beforePublicSignIn,
  isPublicDeviceCookie,
  promptFor,
  publicDeviceCookie,
} from './auth-public-device'

/**
 * A request to Better Auth, as the before hook reads it: a sign-in with Discord on a public device,
 * but for what's given (a body given as undefined is none).
 */
const request = (
  given: {
    path?: string
    body?: unknown
    cookies?: Record<string, string>
  } = {},
) => {
  const { path, body, cookies } = {
    path: '/sign-in/social',
    body: { provider: 'discord' },
    cookies: { [PUBLIC_DEVICE_COOKIE]: '1' },
    ...given,
  }
  return { path, body, getCookie: (key: string) => cookies[key] ?? null }
}

/** What the hook gives Better Auth for a prompt. */
const asked = (prompt: string) => ({
  context: { body: { additionalParams: { prompt } } },
})

describe('auth-public-device', () => {
  it.each([
    ['1', true],
    ['0', false],
    ['true', false],
    ['', false],
    [' 1', false],
    [null, false],
    [undefined, false],
  ])('reads the cookie %p as a public device: %p', (value, publicDevice) => {
    expect(isPublicDeviceCookie(value)).toBe(publicDevice)
  })

  it.each([
    ['discord', 'consent'],
    ['google', 'select_account'],
    ['apple', undefined],
    ['toString', undefined],
    ['', undefined],
    [undefined, undefined],
    [{ provider: 'discord' }, undefined],
  ])('asks %p for the prompt %p', (provider, prompt) => {
    expect(promptFor(provider)).toBe(prompt)
  })

  it.each([true, false])(
    'sets its cookie HttpOnly, Lax, at / for 400 days, Secure %p as given',
    secure => {
      expect(publicDeviceCookie(secure)).toEqual({
        name: 'sending-stone.public-device',
        value: '1',
        attributes: {
          httpOnly: true,
          sameSite: 'lax',
          path: '/',
          maxAge: 400 * 24 * 60 * 60,
          secure,
        },
      })
    },
  )

  describe('beforePublicSignIn', () => {
    it.each([
      ['discord', 'consent'],
      ['google', 'select_account'],
    ])(
      'asks %p for %p on a public device, whatever prompt the page sent',
      async (provider, prompt) => {
        await expect(
          beforePublicSignIn(request({ body: { provider } })),
        ).resolves.toEqual(asked(prompt))
        await expect(
          beforePublicSignIn(
            request({
              body: { provider, additionalParams: { prompt: 'none' } },
            }),
          ),
        ).resolves.toEqual(asked(prompt))
      },
    )

    it.each([
      ['no device cookie', request({ cookies: {} })],
      [
        'another value',
        request({ cookies: { [PUBLIC_DEVICE_COOKIE]: 'true' } }),
      ],
      ['another path', request({ path: '/sign-out' })],
      ['the callback', request({ path: '/callback/:id' })],
      ['no provider', request({ body: {} })],
      ['another provider', request({ body: { provider: 'apple' } })],
      ['no body', request({ body: undefined })],
      ['a body that is no object', request({ body: 'discord' })],
      ['a null body', request({ body: null })],
    ])('gives nothing with %s', async (_what, ctx) => {
      await expect(beforePublicSignIn(ctx)).resolves.toBeUndefined()
    })
  })
})
