-- AlterTable
-- Whether the campaign's module restores a counter's uses spent from the app: module 0.58.0 or later, from its latest bridge.hello's version, for Help. Off until the campaign's next hello.
ALTER TABLE "campaign" ADD COLUMN "restoresUses" BOOLEAN NOT NULL DEFAULT false;
