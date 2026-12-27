import { redirect } from 'next/navigation'
import {
  getCurrentUser,
  getPageUser,
  requireCheckedUser,
  requireUser,
} from './session'
import { auth } from '@/auth'

/** What the request under test has read, by what its reader was asked: a new one for each test. */
const mockRequest = new Map<unknown, unknown>()
// As the server's React keeps it for one request; the React the tests run on keeps nothing.
jest.mock('react', () => ({
  ...jest.requireActual('react'),
  cache: (read: (asked: unknown) => unknown) => (asked: unknown) => {
    if (!mockRequest.has(asked)) mockRequest.set(asked, read(asked))
    return mockRequest.get(asked)
  },
}))
jest.mock('@/auth', () => ({ auth: { api: { getSession: jest.fn() } } }))
jest.mock('next/headers', () => ({
  headers: jest.fn(async () => new Headers({ cookie: 'session=abc' })),
}))
jest.mock('next/navigation', () => ({
  redirect: jest.fn(() => {
    throw new Error('NEXT_REDIRECT')
  }),
}))

const getSession = auth.api.getSession as unknown as jest.Mock
const user = { id: 'user-1', name: 'Alice' }

describe('lib/session', () => {
  beforeEach(() => mockRequest.clear())

  // The cookie may answer for pages and the routes; a Server Action always asks the database and
  // writes no cookie, so its page isn't read again (ROADMAP item 62). A page can't hand the browser
  // a cookie, so its read never pushes the session's end back: the next Route Handler's does, and
  // the browser's cookie's with it (ROADMAP item 88).
  it.each([
    ['getCurrentUser', undefined, getCurrentUser],
    ['getPageUser', { disableRefresh: true }, getPageUser],
    ['requireUser', { disableRefresh: true }, () => requireUser()],
    [
      'requireCheckedUser',
      { disableCookieCache: true, disableRefresh: true },
      () => requireCheckedUser(),
    ],
  ])(
    '%s reads the session from the request headers, with query %p',
    async (_name, query, read) => {
      getSession.mockResolvedValue({ session: {}, user })

      await expect(read()).resolves.toBe(user)
      const [options] = getSession.mock.calls[0]
      expect(options).toEqual({
        headers: expect.any(Headers),
        ...(query && { query }),
      })
      expect(options.headers.get('cookie')).toBe('session=abc')
    },
  )

  it.each([
    ['getCurrentUser', getCurrentUser],
    ['getPageUser', getPageUser],
  ])('%s has no user when nobody is signed in', async (_name, read) => {
    getSession.mockResolvedValue(null)

    await expect(read()).resolves.toBeUndefined()
  })

  it('reads the session once for all that one page draws', async () => {
    getSession.mockResolvedValue({ session: {}, user })

    // The header's account menu, the page's title and the page itself.
    await Promise.all([getPageUser(), requireUser('/a'), requireUser('/b')])
    expect(getSession).toHaveBeenCalledTimes(1)
  })

  describe.each([
    ['requireUser', requireUser],
    ['requireCheckedUser', requireCheckedUser],
  ])('%s', (_name, readUser) => {
    it('returns the signed-in user', async () => {
      getSession.mockResolvedValue({ session: {}, user })

      await expect(readUser()).resolves.toBe(user)
      expect(redirect).not.toHaveBeenCalled()
    })

    it('sends anyone not signed in to the login page', async () => {
      getSession.mockResolvedValue(null)

      await expect(readUser()).rejects.toThrow('NEXT_REDIRECT')
      expect(redirect).toHaveBeenCalledWith('/login')
    })

    it('can bring them back to the page they were on once signed in', async () => {
      getSession.mockResolvedValue(null)

      await expect(readUser('/join/abc?x=1')).rejects.toThrow('NEXT_REDIRECT')
      expect(redirect).toHaveBeenCalledWith('/login?next=%2Fjoin%2Fabc%3Fx%3D1')
    })
  })
})
