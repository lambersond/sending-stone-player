-- AlterTable
-- A guest's row (item 107): the loan it was sent under, so that the loan's end drops it while it waits to be fetched. Unset on every other row.
ALTER TABLE "roll_request" ADD COLUMN     "loanId" TEXT;

-- CreateTable
-- A character a campaign's Gamemaster lent to another of its players (item 107), held through the guest's own character in the campaign, with the guest's own place in its chat and typed-dice switch. A loan ends by being deleted.
CREATE TABLE "character_loan" (
    "id" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,
    "characterId" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "guestCharacterId" TEXT NOT NULL,
    "chatReadAt" TIMESTAMP(3),
    "manualDice" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "character_loan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
-- Who took a character back from its guest (item 107), for the guest's page to say so: written by a take back alone, never read for access.
CREATE TABLE "character_loan_end" (
    "id" TEXT NOT NULL,
    "characterId" TEXT NOT NULL,
    "guestCharacterId" TEXT NOT NULL,
    "byGm" BOOLEAN NOT NULL,
    "endedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "character_loan_end_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
-- One guest per character at a time.
CREATE UNIQUE INDEX "character_loan_characterId_key" ON "character_loan"("characterId");

-- CreateIndex
-- The loans held through a guest's character, as its pages and list read them, and its delete's cascade.
CREATE INDEX "character_loan_guestCharacterId_idx" ON "character_loan"("guestCharacterId");

-- CreateIndex
-- A guest's character's takings back, and its delete's cascade.
CREATE INDEX "character_loan_end_guestCharacterId_idx" ON "character_loan_end"("guestCharacterId");

-- CreateIndex
-- One taking back kept for each character and guest's character, the latest.
CREATE UNIQUE INDEX "character_loan_end_characterId_guestCharacterId_key" ON "character_loan_end"("characterId", "guestCharacterId");

-- CreateIndex
-- A loan's rows, as its end detaches or drops them.
CREATE INDEX "roll_request_loanId_idx" ON "roll_request"("loanId");

-- AddForeignKey
-- A campaign removed takes its loans with it.
ALTER TABLE "character_loan" ADD CONSTRAINT "character_loan_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
-- A character deleted, or its player removed, ends its loan.
ALTER TABLE "character_loan" ADD CONSTRAINT "character_loan_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "character"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
-- The guest's character deleted, or its player removed, ends the loans held through it.
ALTER TABLE "character_loan" ADD CONSTRAINT "character_loan_guestCharacterId_fkey" FOREIGN KEY ("guestCharacterId") REFERENCES "character"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
-- A character deleted takes its takings back with it.
ALTER TABLE "character_loan_end" ADD CONSTRAINT "character_loan_end_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "character"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
-- So does the guest's character.
ALTER TABLE "character_loan_end" ADD CONSTRAINT "character_loan_end_guestCharacterId_fkey" FOREIGN KEY ("guestCharacterId") REFERENCES "character"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
-- A loan's end drops its rows still waiting to be fetched (those Foundry has are detached first), and a row written after its loan has gone fails.
ALTER TABLE "roll_request" ADD CONSTRAINT "roll_request_loanId_fkey" FOREIGN KEY ("loanId") REFERENCES "character_loan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
