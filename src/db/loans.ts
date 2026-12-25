import prisma from '@/clients/prisma'
import { goneKey, isTaken } from '@/db/taken'
import { orderedLinks } from '@/utils/loans'
import { seatListed } from '@/utils/roster'
import type { Tx } from '@/db/types'
import type { SheetSeat } from '@/types/character'
import type { LendRefusal, LentTo, LoanEnd, LoanLink } from '@/types/loans'
import type { Prisma } from '@prisma/client'

// A character lent by its campaign's Gamemaster to another of the campaign's players (item 107):
// the loan made, the guest's seat found, the guest's own place in its chat and typed-dice switch,
// the loans a seat's page shows, and every way a loan ends. Every query is scoped by the user who
// asks, as its player, its guest or the campaign's Gamemaster, never by ids alone. The lent
// character's fields are written out here, as `characters.ts` has them, as that script imports
// this one.

/**
 * The writes every end of a loan makes before the loan goes, for the caller's transaction, so that
 * each way one ends keeps the same rules: the matching loans' rows that Foundry has fetched are
 * detached, to stay the character's history, while those still pending go with the loan; and the
 * version of the campaign with such a loan is bumped, so that its pages see the end. Where no loan
 * matches, neither changes a row.
 * @param db - The client the caller's transaction writes through: `prisma` in an array
 *   transaction, or an interactive transaction's own.
 * @param where - The loans that end.
 * @returns The two writes, unawaited, for the caller to put in its array or await in order.
 */
export function loanEndSteps(db: Tx, where: Prisma.CharacterLoanWhereInput) {
  return [
    db.rollRequest.updateMany({
      where: { loan: { is: where }, status: { not: 'pending' } },
      data: { loanId: null },
    }),
    db.campaign.updateMany({
      where: { loans: { some: where } },
      data: { version: { increment: 1 } },
    }),
  ] as const
}

/** What the guest's seat reads of a loan: the loan, the lent character and the guest's own. */
const heldSelect = {
  id: true,
  campaignId: true,
  actorId: true,
  chatReadAt: true,
  manualDice: true,
  character: {
    select: {
      id: true,
      name: true,
      gameUrl: true,
      campaignTitle: true,
      campaignId: true,
      actorId: true,
      campaign: { select: { title: true, origin: true } },
    },
  },
  guestCharacter: {
    select: {
      id: true,
      name: true,
      campaignId: true,
      actorId: true,
      manualDice: true,
    },
  },
} as const

/**
 * The loan of a character held through one of the user's own characters: one query, the unique
 * character finding at most one.
 * @returns Undefined where the character isn't lent to the user.
 */
export async function heldLoan(userId: string, characterId: string) {
  const loan = await prisma.characterLoan.findFirst({
    where: { characterId, guestCharacter: { is: { userId } } },
    select: heldSelect,
  })
  return loan ?? undefined
}

/**
 * Lend one of the Gamemaster's campaign's characters to another of its players, through their own
 * character in it: in one transaction, the campaign theirs; the character in it, playing an actor
 * in its roster, its player not the Gamemaster; the guest's character in it, playing an actor, its
 * player neither the Gamemaster nor the character's; any earlier taking back of the same character
 * from the same guest's character forgotten; the loan made; and the campaign's version bumped. A
 * player whose own character is lent out may still be the guest.
 * @returns True once lent; else 'lent' where the character is lent already, 'guest-gone' where the
 *   guest's character can't be one, or 'gone' where the campaign or the character can't be lent,
 *   or went meanwhile.
 */
export async function lendCharacter(
  ownerId: string,
  campaignId: string,
  characterId: string,
  guestCharacterId: string,
): Promise<true | LendRefusal> {
  try {
    return await prisma.$transaction(async tx => {
      const campaign = await tx.campaign.findFirst({
        where: { id: campaignId, ownerId },
        select: { characters: true },
      })
      if (!campaign) return 'gone'
      const lent = await tx.character.findFirst({
        where: { id: characterId, campaignId },
        select: { actorId: true, userId: true },
      })
      if (
        !lent?.actorId ||
        !seatListed(lent, campaign) ||
        lent.userId === ownerId
      ) {
        return 'gone'
      }
      const guest = await tx.character.findFirst({
        where: { id: guestCharacterId, campaignId },
        select: { actorId: true, userId: true },
      })
      if (
        !guest?.actorId ||
        guest.userId === ownerId ||
        guest.userId === lent.userId
      ) {
        return 'guest-gone'
      }
      await tx.characterLoanEnd.deleteMany({
        where: { characterId, guestCharacterId },
      })
      await tx.characterLoan.create({
        data: {
          campaignId,
          characterId,
          actorId: lent.actorId,
          guestCharacterId,
        },
        select: { id: true },
      })
      await tx.campaign.update({
        where: { id: campaignId },
        data: { version: { increment: 1 } },
      })
      return true
    })
  } catch (error) {
    return lendRefusal(error)
  }
}

/** The foreign keys a loan is made with, as Postgres names them, and what each one gone refuses. */
const LEND_KEYS = new Map<string, LendRefusal>([
  ['character_loan_guestCharacterId_fkey', 'guest-gone'],
  ['character_loan_characterId_fkey', 'gone'],
  ['character_loan_campaignId_fkey', 'gone'],
])

/**
 * Why the database refused a loan: the character lent already, from another tab; or a character
 * or the campaign deleted between the lend's reads and its write.
 */
function lendRefusal(error: unknown): LendRefusal {
  if (isTaken(error)) return 'lent'
  const refusal = LEND_KEYS.get(goneKey(error) ?? '')
  if (refusal) return refusal
  throw error
}

/**
 * End the loan a page showed, where it's still as it was shown: in one transaction, its rows that
 * Foundry has detached and its campaign's version bumped (`loanEndSteps`), the loan deleted,
 * dropping its rows still pending, and for a take back, who took it back kept for the guest's
 * page. A loan ended or replaced meanwhile, as from a second tab, is never another's to end.
 * @param where - The loan, by its id and character, scoped by who ends it.
 * @param takenBack - For a take back: whether by the campaign's Gamemaster.
 * @returns Whether it ended a loan.
 */
async function endLoan(
  where: Prisma.CharacterLoanWhereInput,
  takenBack?: { byGm: boolean },
): Promise<boolean> {
  return prisma.$transaction(async tx => {
    const loan = await tx.characterLoan.findFirst({
      where,
      select: { id: true, characterId: true, guestCharacterId: true },
    })
    if (!loan) return false
    const [detach, bump] = loanEndSteps(tx, { id: loan.id })
    await detach
    await bump
    const { count } = await tx.characterLoan.deleteMany({
      where: { id: loan.id },
    })
    if (count === 0) return false
    if (takenBack) {
      const { characterId, guestCharacterId } = loan
      const endedAt = new Date()
      await tx.characterLoanEnd.upsert({
        where: {
          characterId_guestCharacterId: { characterId, guestCharacterId },
        },
        create: {
          characterId,
          guestCharacterId,
          byGm: takenBack.byGm,
          endedAt,
        },
        update: { byGm: takenBack.byGm, endedAt },
      })
    }
    return true
  })
}

/**
 * Take one of the player's own characters back from its guest: the loan their page showed.
 * @returns Whether it ended that loan.
 */
export async function takeBackAsPlayer(
  userId: string,
  characterId: string,
  loanId: string,
): Promise<boolean> {
  return endLoan(
    { id: loanId, characterId, character: { is: { userId } } },
    { byGm: false },
  )
}

/**
 * Take one of the Gamemaster's campaign's characters back from its guest: the loan their campaign
 * page showed.
 * @returns Whether it ended that loan.
 */
export async function takeBackAsGm(
  ownerId: string,
  campaignId: string,
  characterId: string,
  loanId: string,
): Promise<boolean> {
  return endLoan(
    { id: loanId, characterId, campaignId, campaign: { is: { ownerId } } },
    { byGm: true },
  )
}

/**
 * Give back a character lent to the user: the loan their page showed. Nothing is kept of it, as
 * the guest's page goes with it.
 * @returns Whether it ended that loan.
 */
export async function giveBack(
  userId: string,
  characterId: string,
  loanId: string,
): Promise<boolean> {
  return endLoan({
    id: loanId,
    characterId,
    guestCharacter: { is: { userId } },
  })
}

/**
 * Who last took a character back from the user, through one of their own characters, for the
 * page that no longer opens to say so. Read only where the page found no seat.
 * @returns Undefined where none did.
 */
export async function loanEnd(
  userId: string,
  characterId: string,
): Promise<LoanEnd | undefined> {
  const end = await prisma.characterLoanEnd.findFirst({
    where: { characterId, guestCharacter: { is: { userId } } },
    orderBy: { endedAt: 'desc' },
    select: {
      byGm: true,
      character: { select: { name: true } },
      guestCharacter: { select: { id: true, name: true } },
    },
  })
  return end
    ? { name: end.character.name, byGm: end.byGm, back: end.guestCharacter }
    : undefined
}

/**
 * Note how far a guest has read the chat of a character lent to them: their own place, the loan's,
 * apart from its player's. It only ever moves forward, as `markChatRead`'s does.
 */
export async function markLoanChatRead(
  userId: string,
  characterId: string,
  readAt: Date,
): Promise<void> {
  await prisma.characterLoan.updateMany({
    where: {
      characterId,
      guestCharacter: { is: { userId } },
      OR: [{ chatReadAt: null }, { chatReadAt: { lt: readAt } }],
    },
    data: { chatReadAt: readAt },
  })
}

/**
 * Remember whether a guest types in their own dice for a character lent to them: their own switch,
 * the loan's, apart from its player's.
 */
export async function setLoanManualDice(
  userId: string,
  characterId: string,
  on: boolean,
): Promise<void> {
  await prisma.characterLoan.updateMany({
    where: { characterId, guestCharacter: { is: { userId } } },
    data: { manualDice: on },
  })
}

/**
 * The loans a player's seat's view says: those held through the guest's own character, or the
 * player's, and at the player's own seat that of their character to a guest. None at the
 * Gamemaster's seat or a companion's.
 */
export function loansOf(
  seat: SheetSeat,
): Prisma.CharacterLoanWhereInput | undefined {
  const id = seat.guest?.via.id ?? seat.characterId
  if (seat.role !== 'player' || seat.companion || !id) return undefined
  return seat.guest
    ? { guestCharacterId: id }
    : { OR: [{ guestCharacterId: id }, { characterId: id }] }
}

/**
 * What a player's seat's view says of loans: its strip's links, the guest's own character and
 * those lent to them through it, in their order (`orderedLinks`); and at the player's own seat,
 * the loan of their character to a guest, if it's lent. One query (`loansOf`).
 */
export async function seatLoans(
  seat: SheetSeat,
): Promise<{ links: LoanLink[]; lentTo?: LentTo }> {
  const where = loansOf(seat)
  if (!where) return { links: [] }
  const id = seat.guest?.via.id ?? seat.characterId
  const loans = await prisma.characterLoan.findMany({
    where,
    select: {
      id: true,
      characterId: true,
      guestCharacterId: true,
      actorId: true,
      manualDice: true,
      character: { select: { name: true } },
      guestCharacter: { select: { name: true } },
    },
  })
  const held = loans
    .filter(({ guestCharacterId }) => guestCharacterId === id)
    .map(loan => ({
      characterId: loan.characterId,
      name: loan.character.name,
      actorId: loan.actorId,
      manualDice: loan.manualDice,
      status: 'lent' as const,
    }))
  const lent = seat.guest
    ? undefined
    : loans.find(({ characterId }) => characterId === id)
  return {
    links: orderedLinks(held, seat),
    ...(lent && {
      lentTo: { loanId: lent.id, name: lent.guestCharacter.name },
    }),
  }
}
