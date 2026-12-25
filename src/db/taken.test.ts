/**
 * @jest-environment node
 */
import { Prisma } from '@prisma/client'
import { goneKey, ifThere, isTaken } from './taken'

/** Prisma's error for a query the database refused, as its engine gives it. */
const refused = (code: string, meta: Record<string, unknown>) =>
  new Prisma.PrismaClientKnownRequestError('refused', {
    code,
    clientVersion: Prisma.prismaVersion.client,
    meta,
  })

// Each `meta` exactly as Prisma 6.19.3 gave it against Postgres 16 (item 107's one check, in the
// e2e's scratch database): a roll_request naming a loan the database didn't hold, and a
// character_loan naming a character lent already.
const LOAN_GONE = refused('P2003', {
  modelName: 'RollRequest',
  constraint: 'roll_request_loanId_fkey',
})
const LENT_ALREADY = refused('P2002', {
  modelName: 'CharacterLoan',
  target: ['characterId'],
})

describe('db/taken', () => {
  describe('isTaken', () => {
    it.each([
      ['a key held already (P2002)', LENT_ALREADY, true],
      ['a key no longer held (P2003)', LOAN_GONE, false],
      ['any other error', new Error('P2002'), false],
    ])('%s', (_, error, taken) => {
      expect(isTaken(error)).toBe(taken)
    })
  })

  describe('goneKey (item 107)', () => {
    it("names the foreign key whose row has gone, as Postgres names it, from Prisma's P2003", () => {
      expect(goneKey(LOAN_GONE)).toBe('roll_request_loanId_fkey')
    })

    it.each([
      ['a key held already (P2002)', LENT_ALREADY],
      ['a P2003 naming no constraint', refused('P2003', { modelName: 'X' })],
      [
        'a P2003 whose constraint is no name',
        refused('P2003', { constraint: 7 }),
      ],
      ['any other error', new Error('roll_request_loanId_fkey')],
      ['no error at all', undefined],
    ])('names none for %s', (_, error) => {
      expect(goneKey(error)).toBeUndefined()
    })
  })

  describe('ifThere', () => {
    it('lets a row that has gone pass (P2025), and no other refusal', async () => {
      const gone = refused('P2025', { modelName: 'Character' })
      await expect(ifThere(Promise.resolve({}))).resolves.toBeUndefined()
      await expect(ifThere(Promise.reject(gone))).resolves.toBeUndefined()
      await expect(ifThere(Promise.reject(LOAN_GONE))).rejects.toBe(LOAN_GONE)
    })
  })
})
