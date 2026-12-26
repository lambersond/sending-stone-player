// Sign-in reads (ROADMAP item 62), end to end, with no Foundry: the session's cookie as a browser
// holds it. Who is signed in is taken from Better Auth's cookie cache, `better-auth.session_data`,
// sealed (JWE) and good for a minute, beside the signed `better-auth.session_token`; every Server
// Action asks the database. Each part has its own browser context and its own session for Alice
// (e2e-signin-1 … e2e-signin-8), inserted here and deleted by id; seed.sql's own sessions are never
// touched, no token is read from the database, and no cookie's value is printed.
// 1. The page's first read of the app sets the cookie: HttpOnly, SameSite Lax, Path /, for a
//    minute; sealed. (Those are the journal's and the recipe card's, as the page loads; the table's
//    first poll comes a second later and takes the cookie.)
// 2. Signed out in another tab: the session and both cookies gone, Thorin's tab to Sign in.
// 3. A session deleted from the database still reads Thorin's table while its cookie lasts, but
//    deleting Thorin asks the database: sent to Sign in, Thorin kept, both cookies gone.
// 4. Once its cookie is gone, a deleted session's table goes to Sign in; signed in again there,
//    Alice is back at Thorin's page, not at her list of characters.
// 5. Removed from the campaign, Vex's table is not found at its next read, cookie or no, and the
//    page then says that it isn't open here, with the way to all characters.
// 6. A Server Action writes no cookie, so its page isn't read again.
// 7. A public device (item 140), in a context signed out at first: Sign in's Public device switch
//    off, described by its hint, and no device cookie; a sign-in's address for Discord with
//    `prompt=none` and for Google with none, as before; turned on, the app's own cookie, HttpOnly,
//    Lax, Path / and 400 days, the note, and the switch on after a reload; then Discord's address
//    with `prompt=consent`, Google's with `prompt=select_account`, and Discord's `consent` over a
//    page's own `prompt: 'none'`; at 320 wide, the switch, its hint and the note inside the card;
//    Alice's session (e2e-signin-6) added to the context and signed out on All characters, the
//    session's cookies gone and the device cookie kept, Sign in showing the switch on with its
//    note; turned off, the cookie gone and Discord's `prompt=none` again. Every sign-in is posted
//    from the page, as Continue with posts it, so that the browser's Origin goes with it (Better
//    Auth refuses a post with cookies and neither Origin nor Referer), and the provider's address it
//    answers with is read, never followed. The servers run `next start`, so Better Auth limits a
//    path that starts /sign-in to 3 posts in 10 s, the count starting again only at a post 10 s or
//    more after the last one allowed: part 7 makes six, and waits 10 s after its third.
// 8. A session in use (item 88), with 7 days left of its 30, so that its end is due to be pushed
//    back: Thorin's page drawn, all it asks the app held on its way, leaves the end where it was,
//    in the database and in the browser's cookie; the first thing it asked, let go, pushes both
//    30 days on together.
// Parts 3 to 5 delete a row as soon as the cookie is fresh and every read the page asked before it
// is answered, and `cacheHeld` fails, as "too slow to test the cache", rather than let a check run
// once the cookie may have lapsed. Run with --import ./fvtt/unref-timers.mjs --import
// ./fvtt/dnd5e-register.mjs, as regress.sh does.
import { chromium } from 'playwright'
import { BASE, cookieFor, sql } from './env.mjs'

const TOKEN = 'better-auth.session_token'
const DATA = 'better-auth.session_data'
const check = (cond, msg) => { if (!cond) throw new Error('FAIL: ' + msg); console.log('ok -', msg) }
const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
async function until(test, what, ms = 15_000) {
  const end = Date.now() + ms
  while (!(await test())) {
    if (Date.now() > end) throw new Error(`Timed out waiting for ${what}`)
    await wait(100)
  }
}
const began = Date.now()
const part = name => console.log(`# ${name}, at ${((Date.now() - began) / 1000).toFixed(1)} s`)

const browser = await chromium.launch()
const problems = []

/** A session of its own for Alice, inserted by id, and the cookie that holds it. */
async function aliceSession(n) {
  const id = `e2e-signin-${n}`
  const token = `e2e-signin-token-${n}`
  sql(`insert into "session" (id, token, "userId", "expiresAt", "createdAt", "updatedAt")
    values ('${id}', '${token}', 'e2e-user', now() + interval '7 days', now(), now())`)
  return { id, cookie: await cookieFor(token) }
}
/** A context of its own, signed in as Alice with a session of its own, inserted for it. */
async function signedIn(n) {
  const { id, cookie } = await aliceSession(n)
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } })
  await context.addCookies([cookie])
  const page = await context.newPage()
  page.on('pageerror', e => problems.push(`${id} pageerror: ${e.message}`))
  return { id, context, page, open: openReads(page) }
}
const sessionRows = id => Number(sql(`select count(*) from "session" where id = '${id}'`))
const characterRows = id => Number(sql(`select count(*) from "character" where id = '${id}'`))
/** The session's cookies the context holds, by name: never their values. */
const cookiesOf = async context => (await context.cookies()).filter(c => c.name === TOKEN || c.name === DATA)
const names = async context => (await cookiesOf(context)).map(c => c.name).sort()
const dataCookie = async context => (await cookiesOf(context)).find(c => c.name === DATA)

/** Whether a request, or the response to one, is a read of the app. */
const isApp = r => r.url().startsWith(`${BASE}/api/`)
const setsData = async response => ((await response.headerValue('set-cookie')) ?? '').includes(`${DATA}=`)
/** The page's reads of the app asked and not yet answered, kept from its first. */
function openReads(page) {
  const open = new Set()
  page.on('request', r => { if (isApp(r)) open.add(r) })
  page.on('requestfinished', r => open.delete(r))
  page.on('requestfailed', r => open.delete(r))
  return open
}
/**
 * Waits for a read of the app that sets the session's cookie cache, then for every read the page
 * asked before it to be answered, and says when the cache landed. As it loads, a page asks for its
 * journal and its recipe card together, with no cache yet, so both go to the database: a session
 * deleted while one of them is on its way is found gone there, and both cookies are expired. Begin
 * it before the navigation it waits on.
 */
async function freshCache({ page, open }) {
  const landed = await page.waitForResponse(async r => isApp(r) && await setsData(r), { timeout: 20_000 }).then(() => Date.now())
  const asked = [...open]
  await until(() => asked.every(r => !open.has(r)), 'the reads asked before the cookie cache to be answered')
  return landed
}
/** The answer to a table's next read: one asked from now on, never one already on its way. */
const nextTable = async (page, sheet) => {
  const asked = await page.waitForRequest(r => r.url().startsWith(`${BASE}/api/characters/${sheet}/table`), { timeout: 15_000 })
  return asked.response()
}
/** Fails the run unless the cookie cache is held with at least `seconds` left: a check after it could pass once it lapsed. */
async function cacheHeld(context, seconds, what) {
  const data = await dataCookie(context)
  const left = data ? data.expires - Date.now() / 1000 : -1
  if (left < seconds) {
    throw new Error(`FAIL: too slow to test the cache, ${what}: ${data ? `${left.toFixed(1)} s of the cookie left` : 'no cookie'}, ${seconds} s needed`)
  }
}
const atSignIn = page => page.getByRole('heading', { level: 1, name: 'Sign in' }).isVisible()

// ---- 1. The cookie ----
part('1. the cookie')
const one = await signedIn(1)
const thorin = one.page
let fresh = freshCache(one)
await thorin.goto(`${BASE}/characters/seedthorin`)
let at = await fresh
const cache = await dataCookie(one.context)
const life = cache ? cache.expires - at / 1000 : NaN
check(cache?.httpOnly === true && cache.sameSite === 'Lax' && cache.path === '/' && life >= 55 && life <= 65,
  `the page's first read sets the session's cookie cache: HttpOnly, SameSite Lax, Path /, for a minute (${JSON.stringify(cache && { httpOnly: cache.httpOnly, sameSite: cache.sameSite, path: cache.path, life: Math.round(life) })})`)
const parts = cache.value.split('.')
const readable = parts.map(p => Buffer.from(p, 'base64url').toString('latin1'))
check(parts.length === 5 && !readable.some(text => /Alice|Adventurer|alice@/.test(text)),
  `the cookie is sealed: nobody holding it can read Alice's name or email (${parts.length} parts)`)

// ---- 2. Signed out in another tab ----
part('2. signed out in another tab')
const list = await one.context.newPage()
list.on('pageerror', e => problems.push(`${one.id} list pageerror: ${e.message}`))
await list.goto(`${BASE}/characters`)
const signOut = list.getByRole('button', { name: 'Sign out' })
await signOut.waitFor()
// A read of Thorin's table that went to the database just as the session ended could write the
// cache again: sign out well inside the cookie's minute, where every read takes it from the cookie.
await cacheHeld(one.context, 15, 'before signing out')
const signedOut = list.waitForResponse(r => r.url().startsWith(`${BASE}/api/auth/sign-out`))
await signOut.click()
const answered = (await signedOut).status()
await until(async () => (await names(one.context)).length === 0, 'both cookies gone', 5_000).catch(() => {})
const kept = await names(one.context)
check(answered === 200 && sessionRows(one.id) === 0 && kept.length === 0,
  `signed out in another tab, the session is gone and the browser keeps neither cookie (${answered}, ${JSON.stringify(kept)})`)
await thorin.bringToFront()
await thorin.waitForURL(/\/login/, { timeout: 15_000 })
await thorin.getByRole('heading', { level: 1, name: 'Sign in' }).waitFor({ timeout: 15_000 })
check(await atSignIn(thorin), "Thorin's tab, signed out elsewhere, goes to Sign in at its next read")
await one.context.close()

// ---- 3. A session deleted from the database ----
part('3. a session deleted from the database')
const two = await signedIn(2)
fresh = freshCache(two)
await two.page.goto(`${BASE}/characters/seedthorin`)
await fresh
sql(`delete from "session" where id = '${two.id}'`)
await cacheHeld(two.context, 10, 'after the session was deleted')
const reads = []
for (let i = 0; i < 2; i++) reads.push((await nextTable(two.page, 'seedthorin')).status())
check(reads.every(status => status === 200 || status === 204),
  `a session deleted from the database still reads the table while its cookie lasts (${reads.join(', ')})`)
await two.page.getByRole('button', { name: 'Delete Thorin Oakenshield', exact: true }).click()
const confirm = two.page.getByRole('dialog', { name: 'Delete Thorin Oakenshield?' })
await confirm.waitFor()
await cacheHeld(two.context, 10, 'before deleting Thorin')
await confirm.getByRole('button', { name: 'Delete', exact: true }).click()
await two.page.waitForURL(/\/login/, { timeout: 15_000 })
await two.page.getByRole('heading', { level: 1, name: 'Sign in' }).waitFor({ timeout: 15_000 })
const left = await names(two.context)
check(characterRows('seedthorin') === 1 && left.length === 0,
  `…but deleting Thorin asks the database: sent to Sign in, Thorin kept, both cookies gone (${JSON.stringify(left)})`)
await two.context.close()

// ---- 4. The cookie runs out ----
part('4. the cookie runs out')
const three = await signedIn(3)
fresh = freshCache(three)
await three.page.goto(`${BASE}/characters/seedthorin`)
await fresh
sql(`delete from "session" where id = '${three.id}'`)
// As at its Max-Age.
await three.context.clearCookies({ name: DATA })
const refused = (await nextTable(three.page, 'seedthorin')).status()
await three.page.waitForURL(/\/login/, { timeout: 15_000 })
await three.page.getByRole('heading', { level: 1, name: 'Sign in' }).waitFor({ timeout: 15_000 })
check(refused === 401 && await atSignIn(three.page),
  `once its cookie is gone, a deleted session's table goes to Sign in (${refused})`)
// Signed in again, as by Discord or Google, who send her to where Sign in sends anyone signed in.
const again = await aliceSession(8)
await three.context.addCookies([again.cookie])
await three.page.reload()
await three.page.waitForURL(url => url.pathname !== '/login', { timeout: 15_000 })
const back = new URL(three.page.url()).pathname
check(back === '/characters/seedthorin', `signed in again there, she's back at Thorin's page (${back})`)
await three.context.close()
sql(`delete from "session" where id = '${again.id}'`)

// ---- 5. Removed from the campaign ----
part('5. removed from the campaign')
const four = await signedIn(4)
fresh = freshCache(four)
await four.page.goto(`${BASE}/characters/seedvex`)
await fresh
// As the Gamemaster's Remove does (removePlayer deletes the row).
sql(`delete from "character" where id = 'seedvex'`)
await cacheHeld(four.context, 10, 'after Vex was removed')
const gone = (await nextTable(four.page, 'seedvex')).status()
const notHere = four.page.getByRole('heading', { name: 'This character isn’t open here.' })
await notHere.waitFor({ timeout: 15_000 })
check(gone === 404 && await notHere.isVisible() && await four.page.getByRole('link', { name: 'All characters' }).isVisible(),
  `removed from the campaign, Vex's table is not found at the next read, cookie or no, and the page isn't open here, with the way to all characters (${gone})`)
await four.context.close()
sql(`delete from "session" where id = '${four.id}'`)

// ---- 6. A Server Action writes no cookie ----
part('6. a Server Action writes no cookie')
const five = await signedIn(5)
await five.page.goto(`${BASE}/characters`)
const invite = five.page.getByRole('textbox', { name: 'Invite link' })
await invite.waitFor()
// So that any read that may use the cache goes to the database.
await five.context.clearCookies({ name: DATA })
await invite.fill('not an invite')
const action = five.page.waitForResponse(r => r.request().method() === 'POST' && Boolean(r.request().headers()['next-action']))
await five.page.getByRole('button', { name: 'Join campaign' }).click()
const answer = await action
const wrote = await setsData(answer)
const revalidated = await answer.headerValue('x-action-revalidated')
const said = five.page.getByText('Paste the invite link your Gamemaster shared.')
await said.waitFor({ timeout: 15_000 })
const held = await dataCookie(five.context)
check(!wrote && revalidated === null && await said.isVisible() && !held,
  `a Server Action reads the session without writing its cookie, so its page isn't read again (cookie written: ${wrote}, x-action-revalidated: ${revalidated}, cookie held: ${Boolean(held)})`)
await five.context.close()
sql(`delete from "session" where id = '${five.id}'`)

// ---- 7. A public device ----
part('7. a public device')
const DEVICE = 'sending-stone.public-device'
const HINT = 'For a phone or tablet the table shares. Discord and Google ask every time you sign in.'
const NOTE = 'Sign out before you hand the device on, or the next player is in as you.'
/** Better Auth's window for a path that starts /sign-in, in which it allows 3 posts. */
const LIMIT_WINDOW = 10_000
const device = await browser.newContext({ viewport: { width: 1280, height: 900 } })
const shared = await device.newPage()
shared.on('pageerror', e => problems.push(`public device pageerror: ${e.message}`))
const publicSwitch = shared.getByRole('switch', { name: 'Public device', exact: true })
const deviceCookie = async () => (await device.cookies()).find(c => c.name === DEVICE)
const noteShown = () => shared.getByText(NOTE, { exact: false }).isVisible()
/** The switch's description, from the elements its aria-describedby names. */
const describedAs = () => publicSwitch.evaluate(el => (el.getAttribute('aria-describedby') ?? '').split(' ')
  .map(id => document.getElementById(id)?.textContent ?? '').join(' '))
/** The switch turned as a finger does it, on its label, and the answer to its Server Action. */
async function turnSwitch() {
  const saved = shared.waitForResponse(r => r.request().method() === 'POST' && Boolean(r.request().headers()['next-action']))
  await publicSwitch.locator('xpath=ancestor::label[1]').click()
  return (await saved).status()
}
/**
 * A sign-in posted from the page, as Continue with posts it, so that the browser's own Origin goes
 * with it: the answer's status, and the provider's address it gives, read and never followed.
 */
const signInWith = (provider, additionalParams) => shared.evaluate(async ({ provider, additionalParams }) => {
  const response = await fetch('/api/auth/sign-in/social', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ provider, callbackURL: '/characters', errorCallbackURL: '/login', ...(additionalParams && { additionalParams }) }),
  })
  const body = await response.json().catch(() => ({}))
  return { status: response.status, url: body.url }
}, { provider, additionalParams })
/** The address's host and prompt (null for none), and how the post was answered, a 429 named. */
const addressOf = ({ status, url }) => {
  const address = url ? new URL(url) : undefined
  return {
    status: status === 429 ? "429, Better Auth's limit on sign-in: 3 posts in 10 s" : status,
    host: address?.host,
    prompt: address?.searchParams.get('prompt'),
  }
}

await shared.goto(`${BASE}/login`)
await publicSwitch.waitFor({ state: 'attached' })
{
  const described = await describedAs()
  check(!(await publicSwitch.isChecked()) && described === HINT && !(await deviceCookie()) && !(await noteShown()),
    `signed out, Sign in shows Public device off, described by its hint, and the browser holds no device cookie (${JSON.stringify(described)})`)
}
{
  const discord = addressOf(await signInWith('discord'))
  const google = addressOf(await signInWith('google'))
  check(discord.status === 200 && discord.host === 'discord.com' && discord.prompt === 'none'
    && google.status === 200 && google.host === 'accounts.google.com' && google.prompt === null,
    `off, as before: Discord's address has prompt=none and Google's no prompt (${JSON.stringify({ discord, google })})`)
}
{
  const saved = await turnSwitch()
  await until(async () => Boolean(await deviceCookie()), 'the device cookie', 10_000).catch(() => {})
  const cookie = await deviceCookie()
  const days = cookie ? (cookie.expires - Date.now() / 1000) / 86_400 : NaN
  const shown = await publicSwitch.isChecked() && await noteShown()
  await shared.reload()
  await publicSwitch.waitFor({ state: 'attached' })
  const reloaded = await publicSwitch.isChecked() && await noteShown()
  const look = cookie && { httpOnly: cookie.httpOnly, sameSite: cookie.sameSite, path: cookie.path, secure: cookie.secure, days: days.toFixed(3) }
  // Secure as Better Auth's own session cookie is, which over the lanes' http isn't (its name has no __Secure- prefix).
  check(saved === 200 && cookie?.value === '1' && cookie.httpOnly === true && cookie.sameSite === 'Lax' && cookie.path === '/'
    && cookie.secure === false && Math.abs(days - 400) < 0.01 && shown && reloaded,
    `turned on, the app's own cookie: HttpOnly, SameSite Lax, Path /, 400 days; the note shows, and the switch is on after a reload (${saved}, ${JSON.stringify(look)})`)
}
let third
{
  const discord = addressOf(await signInWith('discord'))
  third = Date.now()
  check(discord.status === 200 && discord.host === 'discord.com' && discord.prompt === 'consent',
    `on, Discord's address has prompt=consent, its authorize screen every time (${JSON.stringify(discord)})`)
}
// Better Auth's count starts again at a post 10 s or more after the last one allowed, this third.
await wait(third + LIMIT_WINDOW + 250 - Date.now())
{
  const google = addressOf(await signInWith('google'))
  check(google.status === 200 && google.host === 'accounts.google.com' && google.prompt === 'select_account',
    `…and Google's has prompt=select_account, its account chooser every time (${JSON.stringify(google)})`)
}
{
  const discord = addressOf(await signInWith('discord', { prompt: 'none' }))
  check(discord.status === 200 && discord.prompt === 'consent',
    `a post that sends its own prompt=none still gets consent: the server sets the prompt (${JSON.stringify(discord)})`)
}
{
  await shared.setViewportSize({ width: 320, height: 720 })
  const fit = await publicSwitch.evaluate(input => {
    const block = input.closest('label').parentElement
    const card = document.querySelector('h1').parentElement.getBoundingClientRect()
    const parts = [input.closest('label'), ...block.querySelectorAll('p')].map(el => {
      const { left, right } = el.getBoundingClientRect()
      return { left: Math.round(left), right: Math.round(right), over: el.scrollWidth - el.clientWidth }
    })
    const page = document.documentElement
    return { card: [Math.round(card.left), Math.round(card.right)], parts, sideways: page.scrollWidth - page.clientWidth }
  })
  const inside = fit.parts.every(p => p.left >= fit.card[0] && p.right <= fit.card[1] && p.over <= 0)
  check(fit.parts.length === 3 && inside && fit.sideways === 0,
    `at 320 wide, the switch, its hint and the note stay inside the card, and nothing runs off the side (${JSON.stringify(fit)})`)
  await shared.setViewportSize({ width: 1280, height: 900 })
}
const six = await aliceSession(6)
{
  await device.addCookies([six.cookie])
  await shared.goto(`${BASE}/characters`)
  const signOutButton = shared.getByRole('button', { name: 'Sign out' })
  await signOutButton.waitFor()
  const out = shared.waitForResponse(r => r.url().startsWith(`${BASE}/api/auth/sign-out`))
  await signOutButton.click()
  const status = (await out).status()
  await shared.waitForURL(url => url.pathname === '/', { timeout: 15_000 })
  await until(async () => (await names(device)).length === 0, 'both session cookies gone', 5_000).catch(() => {})
  const left = await names(device)
  const kept = Boolean(await deviceCookie())
  await shared.goto(`${BASE}/login`)
  await publicSwitch.waitFor({ state: 'attached' })
  check(status === 200 && sessionRows(six.id) === 0 && left.length === 0 && kept && await publicSwitch.isChecked() && await noteShown(),
    `Alice signed out on All characters: her session and its cookies gone, the device cookie kept, and Sign in shows the switch on with its note (${status}, ${JSON.stringify(left)})`)
}
{
  const saved = await turnSwitch()
  await until(async () => !(await deviceCookie()), 'the device cookie gone', 10_000).catch(() => {})
  const gone = !(await deviceCookie())
  const off = !(await publicSwitch.isChecked()) && !(await noteShown())
  const discord = addressOf(await signInWith('discord'))
  check(saved === 200 && gone && off && discord.status === 200 && discord.prompt === 'none',
    `turned off, the cookie is gone, and Discord's address has prompt=none again (${saved}, ${JSON.stringify(discord)})`)
}
await device.close()
sql(`delete from "session" where id = '${six.id}'`)

// ---- 8. A session in use ----
part('8. a session in use')
const DAY = 86_400
/** A session's end as the database holds it, and how many days on it is. */
const heldEnd = id => {
  const [end, days] = sql(`select "expiresAt", extract(epoch from "expiresAt" - now() at time zone 'utc') / ${DAY} from "session" where id = '${id}'`).split('|')
  return { end, days: Number(days) }
}
const seven = await aliceSession(7)
const week = Math.floor(Date.now() / 1000) + 7 * DAY
const inUse = await browser.newContext({ viewport: { width: 1280, height: 900 } })
// As a browser has it: the session's cookie ends when the session does.
await inUse.addCookies([{ ...seven.cookie, expires: week }])
const tokenEnd = async () => (await inUse.cookies()).find(c => c.name === TOKEN)?.expires ?? 0
const drawn = await inUse.newPage()
drawn.on('pageerror', e => problems.push(`${seven.id} pageerror: ${e.message}`))
const asked = []
await drawn.route(`${BASE}/api/**`, route => { asked.push(route) })
const start = heldEnd(seven.id)
await drawn.goto(`${BASE}/characters/seedthorin`)
await drawn.getByRole('heading', { level: 1, name: 'Thorin Oakenshield', exact: true }).waitFor()
await until(() => asked.length > 0, 'the page to ask the app something')
const alone = heldEnd(seven.id)
check(alone.end === start.end && Math.abs(await tokenEnd() - week) < 1,
  `Thorin's page drawn, and nothing it asks answered: the session ends when it did, ${alone.days.toFixed(2)} days on in the database (${start.days.toFixed(2)} before) and ${((await tokenEnd() - Date.now() / 1000) / DAY).toFixed(2)} in the browser`)
const question = asked[0].request()
await asked[0].continue()
const firstAnswer = await question.response()
await until(async () => await tokenEnd() > week + 1, "the cookie's new end", 5_000).catch(() => {})
const pushed = heldEnd(seven.id)
const cookieDays = (await tokenEnd() - Date.now() / 1000) / DAY
check(firstAnswer.ok() && Math.abs(pushed.days - 30) < 0.01 && Math.abs(cookieDays - 30) < 0.01,
  `the first thing it asked, ${new URL(question.url()).pathname}, pushes both 30 days on: ${pushed.days.toFixed(3)} in the database, ${cookieDays.toFixed(3)} in the browser (${firstAnswer.status()})`)
await inUse.close()
sql(`delete from "session" where id = '${seven.id}'`)

await browser.close()
if (problems.length) throw new Error(`FAIL: page errors ${JSON.stringify(problems)}`)
