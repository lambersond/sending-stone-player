/**
 * @jest-environment node
 */
import { scrypt, scryptSync } from 'node:crypto'
import {
  bearerSecret,
  generateInviteCode,
  generateSecret,
  hashSecret,
  proveSecret,
  verifySecret,
} from './campaign-secret'

jest.mock('node:crypto', () => {
  const crypto = jest.requireActual('node:crypto')
  return { ...crypto, scrypt: jest.fn(crypto.scrypt) }
})

describe('lib/campaign-secret', () => {
  it('generates long random secrets and invite codes, safe in a URL', () => {
    const secrets = new Set([generateSecret(), generateSecret()])
    expect(secrets.size).toBe(2)
    for (const secret of secrets) expect(secret).toMatch(/^[\w-]{32}$/)
    expect(generateInviteCode()).toMatch(/^[\w-]{16}$/)
  })

  it('checks a secret against its salted hash', async () => {
    const hash = await hashSecret('hunter2-hunter2')

    expect(hash).toMatch(/^scrypt\$16384\$8\$1\$[\w-]+\$[\w-]+$/)
    expect(hash).not.toContain('hunter2')
    await expect(verifySecret('hunter2-hunter2', hash)).resolves.toBe(true)
    await expect(verifySecret('hunter2-hunter3', hash)).resolves.toBe(false)
  })

  it('proves a secret against its hash once, then knows it again, and checks any other in full', async () => {
    const [hash, changed] = [await hashSecret('first'), await hashSecret('new')]
    jest.mocked(scrypt).mockClear()

    await expect(proveSecret('first', hash)).resolves.toBe(true)
    await expect(proveSecret('first', hash)).resolves.toBe(true)
    expect(scrypt).toHaveBeenCalledTimes(1)

    // A wrong one is never remembered, nor taken for the one that was.
    await expect(proveSecret('wrong', hash)).resolves.toBe(false)
    await expect(proveSecret('wrong', hash)).resolves.toBe(false)
    expect(scrypt).toHaveBeenCalledTimes(3)

    // The secret changed: another hash, which the one proven before doesn't match.
    await expect(proveSecret('first', changed)).resolves.toBe(false)
    await expect(proveSecret('new', changed)).resolves.toBe(true)
    expect(scrypt).toHaveBeenCalledTimes(5)
  })

  it('knows again the last 1,000 hashes proven, the oldest let go first', async () => {
    // Made with the least work, which each hash says of itself.
    const hashes = Array.from({ length: 1001 }, (_, index) => {
      const salt = Buffer.from(`salt ${index}`)
      const key = scryptSync('secret', salt, 32, { N: 2, r: 1, p: 1 })
      return `scrypt$2$1$1$${salt.toString('base64url')}$${key.toString('base64url')}`
    })
    for (const hash of hashes) await proveSecret('secret', hash)
    jest.mocked(scrypt).mockClear()

    await expect(proveSecret('secret', hashes[1])).resolves.toBe(true)
    expect(scrypt).not.toHaveBeenCalled()
    await expect(proveSecret('secret', hashes[0])).resolves.toBe(true)
    expect(scrypt).toHaveBeenCalledTimes(1)
  })

  it('salts each hash differently', async () => {
    const [first, second] = await Promise.all([
      hashSecret('same secret'),
      hashSecret('same secret'),
    ])
    expect(first).not.toBe(second)
  })

  it('refuses a hash it cannot read', async () => {
    await expect(verifySecret('x', 'sha1$abc')).resolves.toBe(false)
    await expect(verifySecret('x', '')).resolves.toBe(false)
    await expect(
      verifySecret('x', 'scrypt$16384$8$1$c2FsdA$c2hvcnQ'),
    ).resolves.toBe(false)
  })

  it('reads the secret a request carries', () => {
    expect(bearerSecret('Bearer hunter2')).toBe('hunter2')
    expect(bearerSecret('Basic aHVudGVyMg==')).toBeUndefined()
    expect(bearerSecret('Bearer ')).toBeUndefined()
    expect(bearerSecret(null)).toBeUndefined()
  })
})
