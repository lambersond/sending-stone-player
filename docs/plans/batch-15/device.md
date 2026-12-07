# Batch 15, `device`: item 140

Planned on 2026-12-07 (Eastern), from the app at 1256397 on `claude/dazzling-dirac-m8cq54`, with
batch 15's `picker` landed. Corrected the same day after an independent check, and the owner's
answers folded in the same day. Read only: nothing was run, no `.env` was opened, and no session
was read from the database. The app's alone: nothing in the module changes. Cited lines are the
app's at 1256397.

Abbreviations, for the packages as the app installs them: BA is `node_modules/better-auth/dist`
(1.7.7). CORE is `node_modules/@better-auth/core/dist` (1.7.7). BC is
`node_modules/better-call/dist` (1.4.0). NEXT is `node_modules/next/dist/docs/01-app` (16.3.8).

## The item

Item 140, asked for by the owner on 2026-12-07, verbatim:

> Currently, we can use Discord as a login for the Sending Stone app. However, once someone logs in
> the first time, it perpetually keeps them logged in if they click login with Discord. I would like
> it so that we can have it act as public devices or store a setting if the device is public, so
> that it keeps asking for a login and it does not auto log them in. The acceptance for this is if
> the setting for is public device is true, then it should always prompt for login and not auto
> cache and auto log the last user in.

The owner answered this plan's four questions the same day: a switch on Sign in (device-Q1); the
session as now, 30 days, against the recommendation (device-Q2); a sixth area of batch 15, in
v0.59.0 (device-Q3); and Discord's own screen (device-Q4). So only the sign-in screens change.

## What happens now

- **Discord signs in whoever is signed in to discord.com, with no screen.** The app gives Discord
  no prompt (`src/auth-providers.ts:13-17`). Better Auth then sends `prompt=none`
  (CORE/social-providers/discord.mjs:24). Discord's docs: "If set to `none`, it will skip the
  authorization screen and redirect them back to your redirect URI"
  (https://docs.discord.com/developers/topics/oauth2). This is the "auto log the last user in".
- **Google does the same after the first time.** It gets no prompt (`src/auth-providers.ts:8-12`;
  CORE/social-providers/google.mjs:78). With no prompt, "the user will be prompted only the first
  time your project requests access"
  (https://developers.google.com/identity/protocols/oauth2/web-server#request-parameter-prompt).
- **The page sends nothing that could change it.** "Continue with …" calls
  `authClient.signIn.social({ provider, callbackURL, errorCallbackURL })`
  (`src/components/sign-in-buttons/sign-in-buttons.tsx:31-35`). The request could carry
  `additionalParams` (BA/api/routes/sign-in.mjs:112, passed on at :233). `prompt` is not a reserved
  key, and it is written after the provider's own `none`, so it replaces it
  (CORE/oauth2/create-authorization-url.mjs:9-18, 34, 54-57; discord.mjs:25-28; google.mjs:83-86).
- **The app's own session lasts 30 days.** `expiresIn` is AUTH_MAX_AGE or 30 days, and `updateAge`
  is a day (`src/auth-session.ts:24-25`). The session cookie's Max-Age is that length
  (BA/cookies/index.mjs:171-176). A sign-in through Discord makes the full-length row
  (BA/oauth2/link-account.mjs:322; BA/db/internal-adapter.mjs:271). Better Auth pushes its end
  back once a day while it's used, though the browser's cookie may keep its first end (the
  ROADMAP's v1.x item 5). Until then a browser signed in once skips Sign in
  (`src/app/login/page.tsx:17`).
- **Sign out ends the app's session, not Discord's.** `SignOutButton` calls `authClient.signOut()`,
  then `router.push('/')` and `router.refresh()`
  (`src/components/sign-out-button/sign-out-button.tsx:12-17`). Better Auth deletes the row and
  expires its own cookies, and no others (BA/api/routes/sign-out.mjs:42-54;
  BA/cookies/index.mjs:241-255). It signs out of a provider only where the provider has an
  end-session address (sign-out.mjs:60). Neither Discord nor Google has one in
  CORE/social-providers (grep). Discord's discovery document lists no `end_session_endpoint`
  (https://discord.com/.well-known/openid-configuration).
- **There is no device setting.** Per-device choices are in localStorage
  (`src/hooks/use-stored.ts:16-43`), which the server can't read: a page drawn on the server has
  their fallback until it has loaded (`:33-43`). The app sets no cookie of its own: nothing in
  `src` calls `cookies()`.
- **Sign out is only in the site's header** (`src/components/site-header/header-account.tsx:38`). A
  character's page has no site header (`src/components/site-header/site-header.tsx:10-11`;
  `not-on-character-page.tsx:7-16`). Its own header's arrow goes to All characters
  (`src/features/table/components/table-header/table-header.tsx:72-84`), where Sign out is.

## The plan

### What a player sees

- **On Sign in**, under the "Continue with" buttons, a switch: **Public device**. Under it: "For a
  phone or tablet the table shares. Discord and Google ask every time you sign in." Off by default,
  so nothing changes for anyone who doesn't turn it on. It shows only where a provider is set up.
- **When it's on**, a note under it: "Sign out before you hand the device on, or the next player is
  in as you. Signing out of Sending Stone doesn't sign you out of Discord or Google. Their screen
  shows whose account they'll use. If it isn't yours, switch account there, or sign out on their own
  site first." If saving fails: "Couldn't save that. Try again."
- **Continue with Discord** shows Discord's authorize screen every time, with the account it will
  use, and an Authorize button. **Continue with Google** shows Google's account chooser every time.
- **Signed in, nothing changes** (device-Q2). The session is as any device's: 30 days, pushed back
  while it's used, until the player taps Sign out.
- **Sign out is as now:** it goes to the home page. The switch stays on for the next player, as its
  cookie is the app's own.
- **A device that's signed in now** goes straight past Sign in (`page.tsx:17`), so it can't reach
  the switch. Sign out first, then turn it on. CHANGELOG, Help and the table checks say so.
- **What the app can't do, said plainly:** it can't sign anyone out of Discord or Google, and it
  can't make Discord ask for a password. Discord documents only `consent` and `none`, and no
  `prompt=login` or `max_age` (https://docs.discord.com/developers/topics/oauth2). So the next
  player sees the last Discord account on Discord's screen, and must switch it or sign out of
  Discord. The note, Help and a Known limit say so, as device-Q4 accepted.
- **Handing the device on without signing out** leaves the next player signed in as the last, as on
  any device: device-Q2's answer says so. The sheet has no Sign out of its own; it is behind the
  sheet's arrow, on All characters. This plan doesn't add one there. The note, Help and a Known
  limit say to sign out first.

### The app, by file

**`src/auth-public-device.ts`** (new). The rules and the before hook's body, beside
`auth-session.ts`, so Jest can test them without Better Auth or the database (as
`auth-session.ts:1-2` says of itself). It imports nothing of Better Auth's but a type.

- `PUBLIC_DEVICE_COOKIE = 'sending-stone.public-device'`. It is the app's own cookie, so sign-out
  keeps it (Better Auth expires only its own, cookies/index.mjs:241-255). The name uses a dot,
  because a cookie's name can't hold the storage keys' colon.
- `publicDeviceCookie(secure)`: `{ name, value: '1', attributes }`. It is HttpOnly, SameSite Lax,
  Path / and Max-Age 400 days, the most a browser keeps, and Secure as given.
- `isPublicDeviceCookie(value)`: true for `'1'` only.
- `promptFor(provider)`: `'consent'` for discord, `'select_account'` for google, else undefined.
- `beforePublicSignIn(ctx)`: on `/sign-in/social` (`ctx.path` is the endpoint's path,
  BA/api/dispatch.mjs:202) with the device cookie (`ctx.getCookie`, BC/context.mjs:33-37), it
  returns `{ context: { body: { additionalParams: { prompt } } } }` where `promptFor` gives one for
  `ctx.body?.provider`. Else it returns nothing.
  - Better Auth merges that over the request's body, the hook's values winning, before the endpoint
    checks the body (dispatch.mjs:211-220; BC/context.mjs:10). So the server sets the prompt,
    whatever the page sent.
  - The body is parsed before the hook (BC/router.mjs:67), but not yet checked: the hook reads the
    provider with care.

**`src/auth.ts`** (changed). Wiring only: its `hooks.before` is
`createAuthMiddleware(beforePublicSignIn)`, from `better-auth/api` (BA/api/index.mjs:27, 220).
Options' hooks match every path and run before plugins' (dispatch.mjs:141-166), so `nextCookies`
stays the last plugin (`src/auth.ts:12-13`). A comment names the Better Auth lines the hook relies
on.

**`src/lib/public-device.ts`** (new, server only, beside `session.ts`). `isPublicDevice()` reads the
cookie with `cookies()` and asks `isPublicDeviceCookie`. That makes a page dynamic
(NEXT/03-api-reference/04-functions/cookies.md:69). `/login` already is (`page.tsx:14-17`).

**`src/app/login/actions.ts`** (new, `'use server'`, like `src/app/characters/actions.ts`).
`setPublicDevice(on: boolean)` changes nothing for anything but a boolean. It takes `secure` from
Better Auth's own session cookie, `(await auth.$context).authCookies.sessionToken.attributes.secure`
(BA/auth/base.mjs:58; BA/types/auth.d.mts:18; BA/cookies/index.mjs:49, 54-57). Then it sets the
cookie from `publicDeviceCookie(secure)`, or deletes it. It needs no session, because the setting
belongs to the browser and holds nothing of anyone's. Cookies are written only in a Server Function
(cookies.md:74), and the page comes back drawn again in the same round trip (cookies.md:87).

**`src/app/login/types.ts`** (new). `PublicDeviceSwitchProps` (`{ on: boolean }`), as the sign-in
buttons keep their props in their own `types.ts` (`sign-in-buttons.tsx:8`).

**`src/app/login/public-device-switch.tsx`** (new, `'use client'`, one component), with its state in
**`src/app/login/use-public-device.ts`** (new). The switch is drawn as the picker's Spend switch is
(`src/features/sheet/components/use-picker/spend-switch.tsx:22-59`): a checkbox with
`role='switch'`, a label a finger tall, and its hint by `aria-describedby`. It turns at once
(`useOptimistic`) and calls the action in a transition. On a failure it turns back and says so. The
note is drawn here, from the switch's own state.

**`src/app/login/page.tsx`** (changed). After the redirect (`:17`), it reads `isPublicDevice()`, and
draws the switch under the buttons (`:37-46`), only when there are providers.

**`src/features/help/constants.ts`** (changed). A ninth section, last: **Signing in and out** (see
Documents). Its header's "The eight sections" (`:26`) says nine. The Settings section is about the
sheet's cog (`:198-202`), so this doesn't go there.

**`src/features/help/components/help-panel/help-panel.tsx`** (changed, a comment). Its header's
"the eight sections" (`:16`) says nine.

**`e2e/env.sh`** (changed). `app_env` (`:63-66`) turns both providers on, each with a client id and
secret that no provider knows (Google's address needs both, CORE/social-providers/google.mjs:58-60;
Discord's a client id, create-authorization-url.mjs:24-25). Then `/api/auth/sign-in/social` answers
with the provider's address, which a suite reads and never follows. No suite clicks "Continue with"
or reads "No sign-in providers" (grep). The three other suites that wait on `/login` read only its
address, its heading or its lead, and none of those changes (`gm-e2e.mjs:214-215`,
`gmroll-e2e.mjs:771-780`, `launch-e2e.mjs:340, 355-357`).

**`e2e/help-e2e.mjs`** (changed). `SECTIONS` (`:64`) gains "Signing in and out", and "eight"
becomes "nine" in its header and messages (`:8`, `:205`, `:250`, `:256`, `:433`). No new check.

**`src/components/sign-in-buttons/`** and **`src/components/sign-out-button/`** are unchanged: the
server sets the prompt, and Sign out is as now.

**Left out with device-Q2's answer:** `dont_remember`, the 12-hour session, the hooks and the
sign-in's mark they needed, and Sign out loading Sign in afresh (see Calls made in planning).

### The module

Nothing changes: no script, no LAYERS row, no harness run.

## Protocol and older versions

Nothing sent to or taken from the module changes, so PROTOCOL.md gains nothing. It works the same
with any module version, because it is all sign-in.

## Calls made in planning

- **The server sets the prompt, from the app's own cookie.** With device-Q2's answer only
  `/sign-in/social` needs to know, so the page could keep the setting in localStorage and send the
  prompt itself. The cookie is kept. Sign in is drawn on the server with the switch as it stands,
  where a localStorage choice shows its fallback until the page has loaded (`use-stored.ts:33-43`).
  The prompt is set in one place, whatever a page sends. The sign-in buttons and their test don't
  change (`sign-in-buttons.test.tsx:39-43`). It costs a Server Action and a one-line reader.
- **Discord gets `consent`,** its only other documented value. It shows the authorize screen again
  to someone who authorized before (https://docs.discord.com/developers/topics/oauth2).
- **Google gets the same, with `select_account`.** The setting belongs to the device, and the
  acceptance asks that every sign-in prompt. `select_account` "prompts the user to select a user
  account" (https://developers.google.com/identity/openid-connect/openid-connect#prompt). Google
  documents no `login`. `consent` would add a screen that names no account. `login_hint` is never
  sent, because it "suppresses the account chooser" (Google's table of parameters,
  https://developers.google.com/identity/openid-connect/openid-connect#authenticationuriparameters).
- **The prompt is set per request, never on the provider.** Better Auth reads a provider's options
  once (BA/context/create-context.mjs:98-103), so a provider-wide prompt would ask again of every
  player on every device. A second Discord provider would need its own callback, and would keep
  separate account rows.
- **Secure follows Better Auth's own session cookie,** not a rule of the app's, so the two can't
  differ. Better Auth asks `advanced.useSecureCookies`, then a base URL from any of several
  environment variables, then `NODE_ENV` (BA/cookies/index.mjs:23, 34; BA/utils/url.mjs:68-72;
  BA/context/create-context.mjs:64, 86, 96).
- **The device cookie is set by the switch alone.** It lasts 400 days from then. Setting it again at
  each sign-in would need an after hook for that alone. A device whose switch has been on that long
  shows it off on Sign in, where a tap turns it on again.
- **The Discord token is not revoked at sign-out.** Revoking ends the app's authorization, not the
  discord.com sign-in (https://docs.discord.com/developers/topics/oauth2), and `consent` already
  brings the screen back.
- **No Sign out is added to the sheet.** It is a change to the sheet's header, which the owner
  hasn't asked for. The note, Help and a Known limit say to sign out before handing the device on.
- **Browser storage is left alone.** It holds view choices (layouts, sections shown, a druid's last
  form), not who is signed in.
- **What device-Q2's answer drops.** Its words: "Only the sign-in screens change (Discord and Google
  always ask). A player stays signed in until they tap Sign out; if they forget, the next person is
  in as them." So these go from the plan as it was checked:
  - Better Auth's `dont_remember` on a public sign-in, and the after hook that set it at
    `/sign-in/social` and again at the callback. The session cookie keeps its Max-Age, as on any
    device.
  - The 12-hour session: a `databaseHooks.session.create.before` that cut a public row's end, with
    `publicSessionEnd` and `PUBLIC_SESSION_MOST`.
  - The mark that carried "public" from the sign-in to the callback (`addOAuthServerContext` and
    `getOAuthState`). Only `/sign-in/social` reads the cookie now, so nothing need cross.
  - The cookie cache's cost. With no `dont_remember`, the sealed cookie is set again as on any
    device, once its 60 s are up (`src/auth-session.ts:27-30`), and a public device adds no reads
    of the database.
  - Sign out loading Sign in afresh on a public device: `loadAfresh`, a prop on `SignOutButton` and
    on `HeaderAccount`, and their tests. The answer changes only the sign-in screens. Sign out goes
    to the home page as now, and the switch is kept for the next player. Back after Sign out is as
    today: Next reuses pages on Back (NEXT/04-glossary.md:47). Not tried.
  - The e2e's checks of `dont_remember`, of Sign out landing on Sign in, and of Back. The table's
    checks of the session's end on an iPad and an Android phone, of the 12-hour row, and of Back.
  - Signing out after a time idle was left out before, and stays out.

## Questions for the owner

### device-Q1: Who sets it

**Question:** The app is getting a "Public device" setting for shared phones and tablets. On such a
device, every sign-in asks who is signing in, and nobody stays signed in for long. Where should a
device be marked as public, and who can change it?

**Options:**

- **Switch on Sign in (Recommended).** A "Public device" switch on the Sign in page. That browser
  keeps it until someone turns it off. Anyone at the device can turn it on or off before signing
  in. A device that's signed in now must sign out first to reach it. Nothing to set up anywhere
  else.
- **Gamemaster's link.** No switch. The Gamemaster opens a set-up link once on each shared device,
  and another link to undo it. Players can't turn it off by mistake, but the page doesn't show
  that it's on, and the link needs a route of its own.
- **Every device.** A server setting makes every device public, for an install used only on shared
  devices. Every player sees Discord's screen at each sign-in, and is signed out after 12 hours.

**Recommendation:** Switch on Sign in. What is public is the device, not the player, so the setting
belongs to the browser. The Sign in page is where the next player lands, and the switch is one tap.
A link adds set-up, and a server setting changes things for everyone.

**Answer:** Switch on Sign in (A), on 2026-12-07. The question's "nobody stays signed in for long"
was device-Q2's recommendation, which went the other way.

### device-Q2: How long

**Question:** On a device marked public, how long should a player stay signed in to Sending Stone
if they don't sign out? Today every device keeps a player signed in for 30 days, pushed back while
it's in use. Until it ends, whoever picks the device up is in as that player: the sheet has no Sign
out of its own (it's behind the sheet's arrow, on All characters).

**Options:**

- **Close or 12 hours (Recommended).** Signed out 12 hours after signing in, and usually when the
  browser is closed (phones and tablets often bring their tabs back, and the session with them).
  The cost: Better Auth then stops caching the session in its cookie, so after the first 5 minutes
  the table's 3-second poll asks the database each time. That's about 1,200 reads an hour per
  public device, instead of about 60.
- **12 hours only.** Signed out 12 hours after signing in, whether or not the browser is closed.
  About one database read and one write a minute per public device, about a tenth of the first
  choice. A second database hook holds the 12 hours.
- **Browser close only.** Signed out only when the browser closes, which a shared tablet may never
  do. The same 1,200 reads an hour as the first choice, and up to 30 days signed in.
- **As now, 30 days.** Only the sign-in screens change: Discord and Google always ask. The player
  stays signed in until they tap Sign out, so if they forget, the next person is in as them.

**Recommendation:** Close or 12 hours. The 12-hour end is the promise either way, and closing the
browser adds what it can on a laptop or a phone closed properly. Its cost is about 4,800 reads in a
4-hour game per public device, 1 to 2 per cent of the 207k to 367k database calls measured for a
game of six (ROADMAP item 105). If that's too many, "12 hours only" keeps the 12-hour end for about
a tenth of the reads.

**Answer:** As now, 30 days (D), on 2026-12-07, against the recommendation. Only the sign-in
screens change: Discord and Google always ask. A public device's session is as any device's, 30
days and pushed back while it's used, until Sign out; a player who forgets to sign out leaves the
next one in as them. So this plan has no `dont_remember`, no 12-hour end and no session hook. The
session's length and its cookie cache don't change, and nor does Sign out.

### device-Q3: Which batch

**Question:** Batch 15 is being built now. This change is small and touches only the app: the Sign
in page, Better Auth's settings, Sign out, a Help section, and the sign-in e2e suite. It shares no
code with batch 15's five areas. When should it be built?

**Options:**

- **Join batch 15 (Recommended).** Add it as a sixth area, `device`, app only. Its e2e is one part
  added to signin and a name added to help's list of sections, so it can land after the other
  areas or in any free lane. It ships in v0.59.0.
- **Batch 16.** Batch 15 stays as it is, and this waits for the next batch. Until then, shared
  devices keep signing in the last player.
- **Own release first.** Build and release it on its own before batch 15 ships, as an app release
  with no module change. It reaches the table soonest, but needs its own version and CHANGELOG
  entry ahead of the batch's.

**Recommendation:** Join batch 15. It is small, and the only files it shares with the batch's areas
are CHANGELOG, ROADMAP, and Help's words with help-e2e's list of sections. The problem happens at
the table now, and batch 15's work starts this week.

**Answer:** Join batch 15 (A), on 2026-12-07. It is built in the batch's third step, beside
`transform`, and lands whenever it's ready, before or after it (the batch's README). With
device-Q2's answer it no longer touches Sign out.

### device-Q4: Discord step

**Question:** On a public device, Continue with Discord shows Discord's own screen every time,
naming the Discord account it will use, with an Authorize button. Google shows its account chooser.
No setting can make Discord ask for a password, and Sending Stone can't sign anyone out of Discord
or Google. So if the last player is still signed in to discord.com in that browser, one tap on
Authorize signs in as them. Is Discord's screen enough?

**Options:**

- **Discord's screen (Recommended).** Accept it. The screen names the account. The note on Sign
  in, Help and a Known limit say to switch account there, or sign out of Discord first. Nothing
  more to build.
- **"Not you?" step.** After a public sign-in, Sending Stone shows "Signed in as X (Discord). Not
  you?" before the characters. Not you signs out here and says to sign out of Discord first. One
  more tap for every player, and a page with its tests to build.
- **Private window.** Also tell players, in the note and Help, to sign in from a private window,
  which keeps no Discord sign-in once it's closed. Nothing more to build, but it works only if
  each player does it.

**Recommendation:** Discord's screen. Discord's screen already shows whose account it will use,
before the sign-in. A "Not you?" step shows the same thing after it, and asks a tap of everyone.
Advice to use a private window can be added to the words later if players take to it.

**Answer:** Discord's screen (A), on 2026-12-07.

## Tests

### Jest

- **`src/auth-public-device.test.ts`** (new). Each function gets plain values, and the hook a fake
  `ctx`. Nothing is mocked.
  - `isPublicDeviceCookie` is true for `'1'` only, checked over a table of values.
  - `promptFor` gives consent for Discord, select_account for Google, and nothing for anything else.
  - `publicDeviceCookie` is HttpOnly, Lax, Path / and 400 days, and Secure as given, with both
    values.
  - `beforePublicSignIn`, with the device cookie on `/sign-in/social`, gives Discord `consent` and
    Google `select_account`, whatever prompt the page sent. With no cookie, another value, another
    path or no provider, it gives nothing. (Better Auth's merge over the page's own prompt is e2e
    check 6's.)
- **`src/app/login/actions.test.ts`** (new), with `next/headers` and `@/auth` mocked as in
  `src/lib/session.test.ts:5-8`: on sets the cookie, Secure as Better Auth's session cookie is,
  with both values; off deletes it; a value that isn't a boolean changes nothing.
- **`src/app/login/public-device-switch.test.tsx`** (new):
  - There is a switch named "Public device", described by its hint, and checked as given.
  - A tap calls the action with true, and the next with false.
  - The note shows only when the switch is on.
  - A failed action turns the switch back and says "Couldn't save that. Try again."
- **`src/app/login/page.test.tsx`** (changed): it mocks `@/lib/public-device` and the switch, as it
  already mocks SignInButtons (`:14-20`). The switch gets the device's state, and there is no
  switch when no provider is set up.
- **`src/features/help/constants.test.ts`** (changed): a case, "says in Signing in and out what
  Public device does, and to sign out before handing the device on (item 140)".
- **`src/features/help/utils.test.ts`** (changed): its count of each section's parts (`:313-320`)
  gains a ninth number, 2, for the new section, under a "Changed on purpose (item 140)" comment.
  It fails without it, as `helpSections` maps every section (`src/features/help/utils.ts:44`).
- **`src/features/help/components/help-panel/help-panel.test.tsx`** (changed): its own `SECTIONS`
  (`:16-25`) gains "Signing in and out", and its "eight sections" (`:50`) says nine. Its checks of
  the chips and the headings (`:65`, `:68`) would fail without it.
- `auth.ts` only wires the hook up. It has no Jest test today and gets none (`jest.config.ts:23`
  leaves it out of coverage). `src/lib/public-device.ts` is one line over a tested rule, which
  `page.test.tsx` mocks. `sign-in-buttons.test.tsx:39-43` passes as it is.

### The module harness

Nothing: no module change. `test/README.md` keeps its counts.

### The e2e

**`signin`** gets part 7, "a public device", in a context of its own, signed out at first. Alice's
session for its last checks is `e2e-signin-6`, inserted by id as the other parts' are, and ended by
its Sign out. No cookie's value is printed and no token is read from the database, as the suite's
header requires (`e2e/signin-e2e.mjs:5-6`).

Every post to `/api/auth/sign-in/social` is made from the page, with
`page.evaluate(() => fetch(…))`, so the browser's own Origin goes with it. Once the context holds a
cookie, Better Auth refuses a post with neither Origin nor Referer
(BA/api/middlewares/origin-check.mjs:96-111, on every path at BA/api/index.mjs:159-162), and
Playwright's `context.request` sends neither. No suite posts to `/api/auth` today (grep). Each post
answers with the provider's address as JSON (sign-in.mjs:236-239), which the suite reads and never
follows.

**Better Auth's rate limit.** The lanes' servers run `next start` (`e2e/env.sh:116`), so `NODE_ENV`
is production, and Better Auth then limits requests unless told not to
(BA/context/create-context.mjs:172; CORE/env/env-impl.mjs:32). `src/auth.ts` sets no `rateLimit`,
so the counts are kept in each lane's server's memory (create-context.mjs:175). A path that starts
`/sign-in` takes 3 posts in 10 s (BA/api/rate-limiter/index.mjs:305-311), counted for every
request the router takes (BA/api/index.mjs:172; rate-limiter :292-303). The count starts again only
at a post 10 s or more after the last one allowed, and a post refused isn't counted (:37-58,
:219-226). Part 7's posts all come from one machine to one path, so they share one key (:242-248).
So a fourth post less than 10 s after the third gets a 429, and no address.

Part 7 makes six posts: two in check 2, and one each in checks 4, 5, 6 and 9. It waits 10 s from
check 4's answer before check 5's post, so that checks 5, 6 and 9 make the next three. A 429 fails
its check, and the message names the limit.

Its nine checks:

1. Signed out, `/login` shows "Public device" off, described by its hint, and the browser holds no
   device cookie.
2. A Discord sign-in's address has `prompt=none`, and a Google one's has no `prompt`, as today
   (google.mjs:78; create-authorization-url.mjs:34).
3. Turned on, the cookie is HttpOnly, Lax, Path / and lasts about 400 days. The note shows, and the
   switch is still on after a reload.
4. Discord's address now has `prompt=consent`.
5. After the wait, Google's address has `prompt=select_account`.
6. A post that sends `additionalParams: { prompt: 'none' }` still gets `consent`.
7. At 320 wide, the switch, its hint and the note stay inside the card, and nothing runs off the
   side.
8. With Alice's session added to the same context, she signs out on All characters. The session's
   cookies are gone and the device cookie is kept. Sign in then shows the switch on, with the note.
9. Turned off, the cookie is gone, and Discord's prompt is `none` again.

- `run signin 9` becomes `run signin 18` (`e2e/regress.sh:292`), and its comment (`:288-291`)
  names part 7. Its time in `e2e/lanes/lanes.conf:69` (19 s) grows, by the 10 s wait at least,
  and is timed again as built.
- The suite's header (`:1-19`) gains part 7 and `e2e-signin-6`, and `e2e/README.md:48-49` names
  `e2e-signin-1` to `e2e-signin-6`.
- `help`'s list of sections changes and its wants don't (30, and 4 in each of its other two runs,
  `regress.sh:275-277`).
- No new suite or run: `e2e/README.md` keeps "63 suites" and its count of runs.
- The callback can't be run without a real Discord, and nothing in it changes. What Discord and
  Google show is checked at the table.

## Documents

- **CHANGELOG `## v0.59.0-rc`**:
  - Features: "**Public device.** A switch on the Sign in page, for a phone or tablet the table
    shares. With it on, Discord always shows its authorize screen and Google its account chooser,
    so neither signs in the last player unasked. Nothing else changes: a player stays signed in
    until they sign out, as on any device. On a shared device that's signed in now, sign out
    first, then turn it on. Sending Stone can't sign anyone out of Discord or Google, and the page
    says so. (app, item 140)"
  - Maintenance: the Jest tests above; signin's part 7 and its want of 18; help-e2e's sections;
    env.sh's providers; and e2e/README.md's sessions.
- **ROADMAP.md**:
  - Item 140 is filed with this plan, under "**Asked for on 2026-12-07**", and batch 15's entry
    names it. It gives way to its done line when it lands: "Item 140, a public device's sign-in
    that asks who is signing in every time, is done, in [CHANGELOG.md](CHANGELOG.md)'s v0.59.0."
  - Known limits gains: "Signing out of Sending Stone doesn't sign anyone out of Discord or Google,
    and Discord can't be made to ask for a password. On a shared device, the next player sees
    whose account Discord or Google offers, and changes it there." And: "Public device changes
    only the sign-in screens. A player who hands a device on without signing out leaves the next
    player signed in as them, as on any device. The sheet has no Sign out of its own: it's on All
    characters, behind the sheet's arrow."
  - v0.59's "To check at the table" gets the checks below.
- **Help**, a new last section, **Signing in and out**:
  - "**Handing the device on.** Sign out first, or the next player is signed in as you. The arrow
    at the top of your sheet goes to All characters, and Sign out is at the top there."
  - "**Public device.** On a phone or tablet the table shares, turn on Public device on the Sign in
    page. On a device that's signed in now, sign out first. Discord then shows its screen and
    Google its account chooser every time you sign in. It doesn't sign you out: do that yourself
    when you're done. Signing out here doesn't sign you out of Discord or Google."
- **`e2e/README.md`**: signin's sessions, as above. Its counts don't change.
- No changes to README.md, default.env (no new variable) or PROTOCOL.md.

## To check at the table

These need the real app with real Discord and Google, on the table's own devices:

- **Discord's screen.** With `consent`, does it name the account, and does it offer a way to switch
  it? Only a comment of 2020-02-20 on an issue of Discord's API docs says so: "New OAuth2 pages now
  have an account switcher" (https://github.com/discord/discord-api-docs/issues/617). If it has
  none, the note drops "switch account there".
- **Discord's app installed.** On a phone and a tablet with Discord's app installed and signed in:
  does Continue with Discord open the app, or stay in the browser? Whose account does it offer? Does
  `consent` still show the screen? A comment of 2018-06-21 on the same issue says that Discord
  hands its sign-in on to its own apps where it can. Its exact words weren't checked. If the app
  takes over, the note and the Known limit name Discord's app too.
- **Google's chooser.** Continue with Google shows the accounts signed in to that browser, and a way
  to use another, every time.
- **An app installed to the Home Screen.** Does it share the switch with the browser? On iOS it may
  keep its own cookies. This was not checked.
- **A device that's signed in now:** sign out, turn on Public device, sign in again.

## Risks

- **Discord can't be made to ask for a password.** One tap on Authorize signs in whoever is still
  signed in to discord.com in that browser. Google's chooser is the same. "Always prompt" is met by
  Discord's screen and by the app's own Sign in page, not by a Discord password. The owner accepted
  that (device-Q4).
- **Handing the device on without signing out** keeps the last player signed in, as on any device,
  for as long as the session lasts (device-Q2). The sheet the player uses all night has no Sign out
  of its own (`site-header.tsx:10-11`; `header-account.tsx:38`). The note, Help and a Known limit
  say to sign out first. A Sign out on the sheet could follow if the owner asks.
- **Discord's app may take over the sign-in** on a device that has it, and offer its own account.
  The table check finds out.
- **The hook rests on reading Better Auth 1.7.7.** Jest checks its body with a fake `ctx`. The e2e
  checks the address it gives, over a page's own prompt too. An upgrade of Better Auth could move
  it, so `auth.ts` names the lines it relies on.
- **Better Auth's rate limit on sign-in** allows 3 posts in 10 s from one machine, as the lanes'
  servers run (The e2e). Part 7 makes six, and waits 10 s before its fourth: without the wait,
  check 5 gets a 429. Should an upgrade of Better Auth tighten the limit, part 7 fails with a 429
  that says so. At the table nothing changes: a sign-in is one post, as today.
- **Every lane's server turns both providers on.** A grep found no suite that reads the providers.
  The landing runs every suite that opens `/login`: `gm`, `gmroll`, `launch` and `signin`.
- **The switch lasts 400 days** from when it was turned on (Calls made in planning). Sign in then
  shows it off.

## Overlaps with the other areas

No code is shared: nothing in `src/auth*`, `src/app/login/`, `src/lib/` or `e2e/env.sh` is another
area's, and the help panel and `e2e/help-e2e.mjs` are this area's alone. It is built in the batch's
third step, beside `transform`, and lands before or after it (the batch's README). Shared files:

- **`src/features/help/constants.ts`:** the `picker`'s Attacks (`:41`, landed), `slots`' Spells and
  features (`:49`, `:304`), `focus`'s Roll results (`:218`) and `transform`'s transformations
  (`:52-53`), each its own entry. This area adds a section at the end and the header's count
  (`:26`). Its test, `constants.test.ts`, gains a case from `slots` and one from this area.
- **`e2e/regress.sh`:** this area's `signin` line and its comment; the others change other suites'.
- **`e2e/README.md`:** `transform` its count of runs (`:5`), this area signin's sessions (`:48-49`).
- **`e2e/lanes/lanes.conf`:** `signin`'s time here, `uses`' and `summons`' from other areas.
- **The documents pass:** CHANGELOG's v0.59.0-rc, the ROADMAP's done line and Known limits, and
  v0.59's "To check at the table".

## Size

**S.** One file of rules and the before hook's body, a line of wiring in `auth.ts`, one server
reader, one Server Action, one switch with its hook, and a `types.ts`. Help gets a section, and the
help panel a word in a comment. Three new Jest files and four changed ones. One e2e part with nine
checks and a 10 s wait, help-e2e's list of sections, and env.sh's providers. No module change, no
protocol change and no new run.
