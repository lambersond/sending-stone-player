# The driver: how the app speaks to its database (stage 1, first step)

**Not built.** The owner looked on December 25, 2026: the live address has no `pgbouncer=true`, and
the app works, so the pooler keeps prepared statements and each question is billed once. Kept for a
database that needs it.

Part of [batch 18](README.md), which wins where the two differ and says where the figures come from.
The app alone, cited at bd9e543. **Build it only if the live database's address has
`pgbouncer=true`,** which only the owner can see: in Vercel, Settings, Environment Variables, the
end of `DB_DATABASE_URL_POOLED`. Ask for a yes or a no, **never for the address: it holds the
database's password.** If Vercel hides it, Prisma's count of one evening tells: 0.3 to 0.5 million
operations without it, 0.9 to 1.5 million with it (worked out). If it isn't there, leave this out:
nothing else in the batch rests on it. If it is, this comes first, a commit of its own.

**It's probably there.** Behind Prisma's pooler, prepared statements "do not carry over from one
transaction to the next" (https://www.prisma.io/docs/postgres/database/connection-pooling). Today's
engine uses them, and 345 of 400 calls failed here behind such a pooler without the setting
(measured), yet the live app works.

**Start from the throwaway's patch,** `/home/user/wt/b18/try-first/driver.patch` on the machine that
made this plan: this change alone, as it's told here, in 43 lines. It was measured on the test rig
and through a real PgBouncer, never on the live database.

## Words

- **Driver:** the code that carries the app's SQL statements, which Prisma bills by, to the
  database. Today it's inside Prisma's own query engine. This puts node-postgres (`pg`) there,
  through Prisma's `@prisma/adapter-pg`.
- **Pooler:** a program in front of the database that lends its few connections out, one transaction
  at a time. Prisma Postgres's is PgBouncer in transaction mode.
- **Prepared statement:** one the database is told once, by a name, and then asked for by that name.
  Behind such a pooler the next transaction may get another connection, which doesn't know it.

## What is true today

- `src/clients/prisma.ts:11` makes the app's one client: `new PrismaClient()`, with no settings. It
  takes its address from `prisma/schema.prisma:9`, `DB_DATABASE_URL_POOLED`.
- Prisma 6.19.3's engine names every statement it prepares, and fails behind a pooler that keeps
  none (`prepared statement … already exists`), unless the address says `pgbouncer=true`, as
  `README.md:153-157` says to add then.
- With it, each call outside a transaction is four statements: `BEGIN`, `DEALLOCATE ALL`, the call's
  own, `COMMIT`. A quiet minute of one table was billed 2,987, against 935 without it; five saves
  3,870 and 1,213 (measured). An evening is then 870,000 statements at light play, not 272,000, and
  1.53 million at heavy, not 478,000 (worked out from those). Each call also makes four trips to the
  database in place of one.
- node-postgres names nothing, so it needs no setting: the same minute was billed 929, the same
  saves 1,180, and all 400 calls worked, in 0.3 s against 2.5 (measured). Prisma's own page on that
  error says to use this driver at its pooled address
  (https://www.prisma.io/postgres/prepared-statement-already-exists).
- **A connection can die without a word,** as an idle one may while Vercel keeps a copy of the app
  asleep. Today's engine then left a question waiting after 20 seconds, and failed the next ones
  after 10 each. With the driver as below, a question on a dead one fails after 5, a transaction
  after 10 (measured). That alone isn't reason enough to build it.

## What is to be built

**`package.json`:** `@prisma/adapter-pg` at **exactly** `@prisma/client`'s version (6.19.3), with no
caret, as the client's own line has none (`:31`): its own parts are of that version alone. It's the
only package to add, and brings `pg` 8.23.1. Never run npm where `node_modules` is linked to another
copy's.

**`src/clients/prisma.ts`,** the whole change in code. Keep its shape: one client a process, kept
across reloads in development (`:9-13`).

```ts
function newClient(): PrismaClient {
  const adapter = new PrismaPg({
    connectionString: process.env.DB_DATABASE_URL_POOLED,
    max: 10,
    connectionTimeoutMillis: 10_000,
    query_timeout: 5000,
    idleTimeoutMillis: 10_000,
  })
  return new PrismaClient({ adapter })
}

const prisma = globalForPrisma.prisma ?? newClient()
```

- **The settings are the driver's now:** `connection_limit`, `pool_timeout` and the rest no longer
  count in the address
  (https://www.prisma.io/docs/orm/v6/prisma-client/setup-and-configuration/databases-connections/connection-pool).
  Name all four, each with its reason:
  - `max` 10, the driver's own default. The engine's is twice the processors and one, so a page's
    ten reads queue less. Pro's pooler takes 5,000 connections at once (its page, above).
  - `connectionTimeoutMillis` 10 s, for a free connection or a new one. **The driver's own default
    is no limit at all,** so a database that doesn't answer would hold every request until Vercel
    ends it.
  - `query_timeout` 5 s, for an answer: the question then fails, and its connection is thrown away.
    **By default there's no limit here either,** and a question over a dead connection was still
    waiting after 25 s (measured). A statement of ours takes tens of milliseconds.
  - `idleTimeoutMillis` 10 s, the driver's default.
- **Not Vercel's `attachDatabasePool`,** made to close idle connections before a copy sleeps
  (https://vercel.com/docs/functions/functions-api-reference/vercel-functions-package). It looks for
  the request being served, and Prisma's engine calls the driver from outside it. So all it does is
  write a warning in the log at each question (tried, `@vercel/functions` 4.0.8).
- **Keep the engine and the generator as they are** (`prisma/schema.prisma:1-3`): the driver works
  with them (tried). Prisma's engine without Rust wasn't tested with this generator, by its own
  release note (https://github.com/prisma/prisma/releases/tag/6.16.0).

**`eslint.config.mjs`:** `query_timeout` joins the names its `camelcase` rule lets through
(`:259-267`).

**`jest.setup.ts`:** suites run in jsdom unless they say otherwise (`jest.config.ts:42`), and `pg`
makes a `TextEncoder` as it loads (its `lib/crypto/utils.js:24`), which jsdom lacks. So stand in for
`@prisma/adapter-pg` beside `@prisma/client` (`:11-17`): `PrismaPg: jest.fn()`.

**`README.md`,** "The database" (`:131-157`): what the driver is and where its settings are; that
`pgbouncer=true` is no longer needed nor read; and that the certificate is checked (below). The
bullet on that error (`:153-157`) stays true of the version before: keep it, and say so.
**`CHANGELOG.md`:** one line.

**The live address stays as it is,** `pgbouncer=true` and all: node-postgres doesn't read it, and
the version before needs it if you go back. Take it out some weeks later, if ever.

## The rules it must keep

- No database call as the file loads: a pool opens nothing until it's asked.
- The address is never logged. The driver's errors name a host at most; look at one.
- `goneKey` and `isTaken` (`src/db/taken.ts:10-32`) read an error's `code` and its `meta.constraint`
  as a string, which the driver gives as today's engine does (tried). If a later one gave an object
  there, a refusal would be taken for a crash (`src/db/commands.ts:145`, `src/db/loans.ts:164-165`,
  `src/db/characters.ts:110`, `:150`, `src/db/cookbook.ts:124`, `src/db/notes.ts:396`).

## What happens in each failure

| What fails                                                                                                                                                                                            | What's seen                                                                                                                                                                                                                                                        | What to do                                                                                                                  |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| **The certificate.** `sslmode=require` means more to node-postgres than to the engine: it checks the certificate, as `verify-full` does (pg-connection-string 2.14.1, `index.js:139-149`, `:219-226`) | Every question fails at once: open pages say "Reconnecting", and no other opens                                                                                                                                                                                    | Seen on the preview first. Never turn the check off. If it fails there, stop, and leave the driver out until it's known why |
| No free connection for 10 s, or the database refuses more                                                                                                                                             | That request answers 500; a page asks again by itself, and the module sends again                                                                                                                                                                                  | See how long the reads take before raising `max`. If it's refused, lower it                                                 |
| A connection dies                                                                                                                                                                                     | The request that was using it answers 500, after 5 s or a transaction's 10, and its page says "Reconnecting" and asks again. With all of them let die, one page of six saw it, for 2 s (measured)                                                                  | Nothing, unless it's often                                                                                                  |
| **The database stalls for over 5 s**                                                                                                                                                                  | The limit is a timer in the driver (`pg`'s `lib/client.js:702-731`): the database isn't told to stop. So a roll said to have failed may be held after all, and made twice if it's sent again; or be claimed and handed to nobody, as its player is told after 75 s | Nothing more to build. Find what stalls                                                                                     |
| Anything else                                                                                                                                                                                         |                                                                                                                                                                                                                                                                    | Deploy the version before: no table, column or stored value changes                                                         |

## Tests and proofs

- **Jest:** all of it, unchanged but for `jest.setup.ts`. No frozen list moves: they record what
  Prisma is asked for, not how it travels.
- **The two refusals, once, on a scratch database** (never a real one), through the driver: a
  `roll_request` naming a loan that isn't there (`P2003`, `roll_request_loanId_fkey`), and a
  `character_loan` for a character lent already (`P2002`). Add both, as it gives them, to
  `src/db/taken.test.ts:15-25`, which holds the engine's from the same check.
- **Through a pooler,** once: PgBouncer in transaction mode with `max_prepared_statements` at 0, and
  the app's own calls: a read, one with a relation, an update, `$transaction([…])`, and the
  interactive `$transaction(async tx => …)`, which 15 places use (`src/db/campaign-events.ts:103`
  for every event). Here 200 of 200 worked, eight at a time (tried).
- **Connections that die without a word,** once: let every open one die behind a relay that stops
  passing bytes, and ask again (`relay.mjs` and `silent.mjs`, in
  `/home/user/wt/b18/try-first/steps/`). Each one asked fails after 5 seconds, and the next question
  is answered at once.
- **The whole e2e** on the driver's build. No script of it changes.
- **What is billed, before and after:** the quiet minute and the five saves of the rig, through its
  relay (`e2e/load/billed.mjs`, in `/home/user/wt/b18/try-adapter/sending-stone-player/`): about 930
  and 1,180.

## On a preview, then live

1. Deploy the branch as a preview. **Its database is its own, never production's**
   (`README.md:141-143`), and must be a Prisma Postgres one behind the same pooler, or the
   certificate check proves nothing. Only the owner knows whether there is one, and making one is
   theirs: ask first.
2. Open the front page, sign in, open a character. A certificate that fails shows at once.
3. Look in the preview's log for `SECURITY WARNING: The SSL modes`. If all works, `sslmode=require`
   can be written `sslmode=verify-full` in the address, which says the same and warns no more. Leave
   the Prisma CLI's own address, `DB_POSTGRES_URL`.
4. Leave the page open for five minutes with nothing happening, close it, wait fifteen, open it
   again. A copy that slept answers at once, or after one question that failed at 5 seconds.
5. Live: watch the log through one evening for `prepared statement`, `Query read timeout`,
   `too many connections` and `timeout exceeded when trying to connect`.

## At the table

Nothing to see. The proof is Prisma's own count: the owner notes it for a session on today's
version, and for one like it after. It should be about a third, and less again after the rest of
stage 1.

## What must not change

The schema, the generator, the migrations and their address, the build's commands, any query, and
any answer of the app's.

## Not known

- Whether the live address has the setting, and whether Prisma's certificate passes the stricter
  check. It should.
- How many copies of the app run at once. Here one had 8 connections open at most (measured).
- What Prisma's own pooler will be like, which is to replace PgBouncer (the same page). A driver
  that names no statements works either way.
