import { Prisma } from '@prisma/client'

// The database's own refusal of a key it holds, read alike by every table one writer may beat
// another to; and of a key it no longer holds (item 107), as a write naming a row deleted
// meanwhile meets it.

/**
 * A key the database already holds: a second write of it made at once meets it (Prisma's P2002).
 */
export function isTaken(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  )
}

/**
 * A key the database no longer holds (Prisma's P2003): the foreign key a write named a row by,
 * that row gone. Prisma 6.19's engine gives the key's name in the error's `meta.constraint`, as
 * Postgres names it (`roll_request_loanId_fkey`), which callers compare whole.
 * @returns The foreign key's name, or undefined for any other error.
 */
export function goneKey(error: unknown): string | undefined {
  if (
    !(error instanceof Prisma.PrismaClientKnownRequestError) ||
    error.code !== 'P2003'
  ) {
    return undefined
  }
  const constraint = error.meta?.constraint
  return typeof constraint === 'string' ? constraint : undefined
}
