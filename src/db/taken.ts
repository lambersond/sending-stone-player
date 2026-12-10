import { Prisma } from '@prisma/client'

// The database's own refusal of a key it holds, read alike by every table one writer may beat
// another to.

/**
 * A key the database already holds: a second write of it made at once meets it (Prisma's P2002).
 */
export function isTaken(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  )
}
