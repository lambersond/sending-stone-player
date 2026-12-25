// Guest access (ROADMAP item 107, batch 17), end to end, in the world of world-030.mjs: the
// Gamemaster lends an absent player's character to another player. Alice sets up "Erebor" and is
// its Gamemaster; Bob follows the invite and chooses Thorin (and in G9 Balin too), Carol
// (seed.sql's third player) chooses Vex; in Foundry, Thorin and Balin are Foundry's Bob's and Vex
// is Foundry's Carol's, with a goblin shaman whose Burning Hands asks saves; dishes on, so that
// Thorin's cog offers Bob the cookbook. G1: Alice lends Thorin to Carol from Erebor's card, the
// form's words, the toast, "Played by Carol" and focus on Take back. G2: Carol's list, Vex then
// Thorin, lent. G3: Carol's strip, her switch to Thorin, his own sheet, the Lent pill, and her
// cog's Give back; at 360 with a name as long as "Thorin Oakenshield". G4: Carol's Perception check
// for Thorin, made in Foundry as Bob's, its row hers through the loan; a whisper to Bob on her
// Thorin page, and her place in its chat her own; the roll's toast under the strip; Vex counted at
// the table with Thorin's page alone open. G5: the news on Vex's page, a save asked of Thorin and
// his turn, each said once over the page's life; Thorin counted at the table with Vex's page alone
// open. G6: Bob's page, cog and list while Thorin is lent, and Delete's words; Alice, the
// Gamemaster, no seat at Thorin's page. G7: Bob takes Thorin back with Carol's roll on its way: the
// roll dropped, her made roll kept, her page's taken-back words, Vex's page told. G8: lent again,
// with no page of Carol's open; Bob closes his, and the module hears within 25 seconds that no one
// has Thorin open; taken back by the Gamemaster on a phone, its toast at 390. G9: lent again, and
// Balin lent to Carol too; Carol gives Thorin back, which ends his loan alone, then Balin from her
// list. G10: lent again, the all-campaigns list's words. G11: Carol removed, locked out. G12: no
// page errors.
// Dice fixed at sixes where a roll is made. Phones are 390 wide, the Gamemaster's page 1280, and
// 390 in G1 and G8 too. Synthetic characters only. Run with --import ./fvtt/unref-timers.mjs
// --import ./fvtt/dnd5e-register.mjs. Screenshots, with manifest.json saying what each shows, to
// SHOTS: what the batch tints in both themes, and the roll's and the Gamemaster's toasts at 390.
import { mkdirSync, writeFileSync } from 'node:fs'
import {
  ALICE, BASE, BOB, CAROL, VARIANT, W, activeScene, browse, call, character, check, finish, foundryWorld, launch, newCampaign,
  note, npc, part, place, postsOf, posted, sceneWorld, settled, shoot, sideways, sql, startFetching, startModule,
  stopFetching, theme, until, wait,
} from './world-030.mjs'

const SHOTS = process.env.SHOTS
const GAME = 'https://erebor-guests.forge-vtt.com'
const ADDRESS = 'erebor-guests.forge-vtt.com'
const SECRET = 'erebor-guests-107'
const TITLE = 'Erebor'

// ---- The world ----
part('the world')
await launch(GAME)
const { id: A, invite } = await newCampaign({ title: TITLE, address: ADDRESS, secret: SECRET })
await foundryWorld({ more: true })
const T = await sceneWorld()
game.modules.get('sending-stone').version = '0.59.0'
const thorin = character({ id: 'thorin', name: 'Thorin', owners: ['bob'], mods: { str: 3, dex: 2, con: 2, wis: 1 }, skills: { prc: { ability: 'wis' } }, hp: { value: 38, max: 44, temp: 0 } }, { ac: 18, items: [] })
thorin.system.details = { level: 5 }
thorin.system.attributes.init.total = 2
const vex = character({ id: 'vex', name: 'Vex', owners: ['carol'], mods: { dex: 3, wis: 2 }, hp: { value: 27, max: 33, temp: 0 } }, { ac: 15, items: [] })
vex.system.details = { level: 5 }
// Balin, a second character of Foundry's Bob, whom Bob chooses too in G9, for Carol to hold two at once.
const balin = character({ id: 'balin', name: 'Balin', owners: ['bob'], mods: { str: 2, con: 3, wis: 2 }, hp: { value: 40, max: 40, temp: 0 } }, { ac: 17, items: [] })
balin.system.details = { level: 5 }
game.users.get('bob').character = thorin
game.users.get('carol').character = vex
// The goblin shaman, whose Burning Hands asks Thorin for a Dexterity save.
const goblin = npc('goblin', 'Goblin Shaman', 12, { dex: 1 })
const burning = { id: 'burning', name: 'Burning Hands', img: 'burning.webp', uuid: 'Actor.goblin.Item.burning' }
goblin.items.set('burning', burning)
const arena = await activeScene('arena')
const tokens = {}
for (const actor of [thorin, vex, goblin]) tokens[actor.id] = await place(arena, actor, { id: `tok-${actor.id}`, actorLink: true, tell: false })
W.gm.targets = new Set()
// Dishes on, so that Thorin's player's cog offers Configure Magical Cookbook and his guest's doesn't.
await startModule({
  campaigns: [{ id: 'camp-erebor', title: TITLE, characters: ['thorin', 'vex', 'balin'], groups: [], rolls: true, attacks: true, prompts: true, dishes: true }],
  secrets: { 'camp-erebor': SECRET },
})
await settled()

// ---- Bob chooses Thorin and Carol Vex, each by the invite ----
async function join(who, name) {
  const s = await browse({ width: 390, height: 844, who, toasts: false })
  await s.page.goto(invite)
  await s.page.getByRole('radio', { name: new RegExp(`^${name}`) }).check()
  await s.page.getByRole('button', { name: 'Join as this character' }).click()
  await s.page.waitForURL(/\/characters\/[\w-]+$/)
  await s.view.close()
}
await join(BOB, 'Thorin')
await join(CAROL, 'Vex')
const THORIN = sql(`select id from "character" where "actorId" = 'thorin' and "campaignId" = '${A}' and "userId" = 'e2e-bob'`)
const VEX = sql(`select id from "character" where "actorId" = 'vex' and "campaignId" = '${A}' and "userId" = 'e2e-carol'`)
note(`Bob's Thorin ${THORIN}, Carol's Vex ${VEX}`)
const THORIN_PAGE = `/characters/${THORIN}`
const VEX_PAGE = `/characters/${VEX}`
const GM_PAGE = `/campaigns?campaign=${A}`
const features = () => sql(`select array_to_string("rollFeatures", ',') from campaign where id = '${A}'`).split(',')
await until(() => features().includes('prompts'), 'the hello to be taken, prompts and all', 15_000)

// ---- What's kept, posted and made ----
const loans = () => JSON.parse(sql(`select coalesce(json_agg(l)::text, '[]') from (select id, "characterId", "guestCharacterId", "actorId" from character_loan where "campaignId" = '${A}') l`))
const ends = () => JSON.parse(sql(`select coalesce(json_agg(e)::text, '[]') from (select "characterId", "guestCharacterId", "byGm" from character_loan_end where "characterId" = '${THORIN}') e`))
const requests = () => Number(sql(`select count(*) from roll_request where "campaignId" = '${A}'`))
const rollRow = id => JSON.parse(sql(`select row_to_json(r)::text from (select id, kind, status, role, "characterId", "requestedById", "loanId" from roll_request ${id ? `where id = '${id}'` : `where "campaignId" = '${A}' order by "createdAt" desc limit 1`}) r`) || 'null')
/** Whether a character's table was noted open in the last 15 seconds, or its guest's own character's, as the module counts it at the table. */
const fresh = id => sql(`select coalesce((greatest(c."tableSeenAt", g."tableSeenAt") > now() - interval '15 seconds')::text, 'false') from "character" c
  left join character_loan l on l."characterId" = c.id left join "character" g on g.id = l."guestCharacterId" where c.id = '${id}'`) === 'true'
/** When a character's own table was last noted open; empty where it never was. */
const markOf = id => sql(`select coalesce("tableSeenAt"::text, '') from "character" where id = '${id}'`)
/** Whose tables the app last told the module are open, by their actors' ids. */
const lastOpen = () => JSON.parse(postsOf('fetch').findLast(p => p.status === 200)?.body ?? '{}').open ?? []
const madeFor = id => W.messages.contents.find(m => m.flags?.['sending-stone']?.request === id)
const force = (who, value) => who.page.evaluate(v => { globalThis.__random ??= Math.random; Math.random = () => (v - 0.5) / 20 }, value)
/** What has focus: its accessible name where it has one, else its words. */
const focusOf = who => who.page.evaluate(() => {
  const e = document.activeElement
  return (e?.getAttribute('aria-label') || e?.textContent || '').trim()
})
/** Until focus is on `want`, or a while has gone by: then where it is. */
async function focusOn(who, want) {
  await until(async () => (await focusOf(who)) === want, `focus on ${want}`, 10_000).catch(() => {})
  return focusOf(who)
}

// ---- The screenshots, and what each shows ----
const manifest = []
let partNow = ''
const begin = name => { partNow = name; part(name) }
/** A shot of the page, or of a part of it, at its width and theme, noted with the words it shows. */
async function snap(who, name, locator, words) {
  if (!SHOTS) return
  await shoot(who, name, locator)
  manifest.push({ file: `${name}-${who.width}-${who.scheme}${VARIANT}.png`, part: partNow, width: who.width, theme: who.scheme, shows: words })
}
/** The same in the dark theme too, the page left light. */
async function snapBoth(who, name, locator, words) {
  await snap(who, name, typeof locator === 'function' ? locator() : locator, words)
  if (!SHOTS) return
  await theme(who, 'dark')
  await snap(who, name, typeof locator === 'function' ? locator() : locator, words)
  await theme(who, 'light')
}

// ---- The Gamemaster's page ----
const cardOf = who => who.page.getByRole('article', { name: TITLE })
/** A character's row on Erebor's card: the li that holds its sheet's link. */
const rowOf = (who, name) => cardOf(who).locator('li').filter({ has: who.page.getByRole('link', { name: `Open ${name}'s sheet`, exact: true }) })
const pageToast = who => who.page.locator('[data-page-toast]')
const LEAD = 'Choose who plays Thorin for Bob. They see everything Bob sees at Thorin’s sheet, and can do everything there but delete Thorin or set up its cookbook, until one of you takes Thorin back. Their rolls are made in your game as Bob’s.'
/** A character's Lend form, Thorin's unless said, opened from its row. */
async function lendForm(who, name = 'Thorin') {
  await rowOf(who, name).getByRole('button', { name: `Lend ${name}` }).click()
  const form = who.page.getByRole('dialog', { name: `Lend ${name}` })
  await form.waitFor()
  return form
}
/** A character, Thorin unless said, lent to Carol (again), from the Gamemaster's page read afresh. */
async function lendAgain(who, name = 'Thorin', id = THORIN) {
  await who.page.reload()
  await cardOf(who).waitFor({ timeout: 20_000 })
  const form = await lendForm(who, name)
  await form.getByRole('button', { name: `Lend ${name}` }).click()
  await form.waitFor({ state: 'hidden', timeout: 15_000 })
  await until(() => loans().some(loan => loan.characterId === id), `${name} lent to Carol`, 15_000)
  await rowOf(who, name).getByText('Played by Carol').waitFor({ timeout: 15_000 })
}

// ---- A player's pages ----
const strip = who => who.page.getByRole('navigation', { name: 'Also playing' })
const sheetOf = who => who.page.locator('#sheet-panel')
const ready = who => who.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 25_000 })
/** The sheet's cog opened: its panel. */
async function cogOf(who) {
  await who.page.getByRole('button', { name: 'Settings', exact: true }).first().click()
  const panel = who.page.getByRole('dialog', { name: 'Settings' })
  await panel.waitFor()
  return panel
}
/** A player's characters list: the li of a character's row, by the link to its page. */
const listRow = (who, id) => who.page.locator('li').filter({ has: who.page.locator(`a[href="/characters/${id}"]`) })
const LENT_OUT = 'Vex’s player is playing Thorin for you, lent by your Gamemaster.'

// =================================================================================================
// G1. The Gamemaster lends Thorin to Carol
// =================================================================================================
begin('G1. the Gamemaster lends Thorin to Carol')
const gm = await browse({ width: 1280, height: 800, who: ALICE, path: GM_PAGE, toasts: false })
await cardOf(gm).waitFor({ timeout: 20_000 })
await rowOf(gm, 'Thorin').getByText('Bob', { exact: true }).waitFor({ timeout: 20_000 })
check(await rowOf(gm, 'Thorin').getByRole('button', { name: 'Lend Thorin' }).isVisible() && await rowOf(gm, 'Vex').getByRole('button', { name: 'Lend Vex' }).isVisible(),
  'Erebor\'s card: Thorin\'s row has "Lend Thorin", Vex\'s "Lend Vex"')
// The form on a phone first, then on the wide page, where it's used.
const gmPhone = await browse({ width: 390, height: 844, who: ALICE, path: GM_PAGE, toasts: false })
await cardOf(gmPhone).waitFor({ timeout: 20_000 })
const phoneForm = await lendForm(gmPhone)
await wait(400)
await snap(gmPhone, 'g1-lend-form', undefined, ['Lend Thorin', LEAD, 'Who plays Thorin?', 'Carol as Vex', 'Cancel', 'Lend Thorin'])
const phoneFits = await sideways(gmPhone.page)
await phoneForm.getByRole('button', { name: 'Cancel' }).click()
await phoneForm.waitFor({ state: 'hidden' })
const form = await lendForm(gm)
const lead = (await form.locator('form > p').first().textContent())?.trim()
check(lead === LEAD && await form.locator('legend').textContent() === 'Who plays Thorin?',
  `the form, "Lend Thorin": its lead and question ("${lead}")`)
const radios = form.getByRole('radio')
const lendFocus = await focusOn(gm, 'Lend Thorin')
check(await radios.count() === 1 && await form.getByRole('radio', { name: 'Carol as Vex', exact: true }).isChecked() && lendFocus === 'Lend Thorin'
  && await form.evaluate(dialog => dialog.contains(document.activeElement) && document.activeElement.type === 'submit'),
  `one player offered, "Carol as Vex", chosen, and Lend focused (${await radios.count()}, focus "${lendFocus}")`)
await snap(gm, 'g1-lend-form', undefined, ['Lend Thorin', LEAD, 'Who plays Thorin?', 'Carol as Vex', 'Cancel', 'Lend Thorin'])
check(phoneFits <= 0, `at 390, the form fits the page (sideways ${phoneFits})`)
await form.getByRole('button', { name: 'Lend Thorin' }).click()
await until(async () => (await pageToast(gm).count()) > 0, 'the toast', 15_000).catch(() => {})
const toast = (await pageToast(gm).first().textContent().catch(() => ''))?.trim()
check(toast === 'Thorin lent to Carol', `the toast: "${toast}"`)
await rowOf(gm, 'Thorin').getByText('Played by Carol', { exact: true }).waitFor({ timeout: 15_000 }).catch(() => {})
check(await rowOf(gm, 'Thorin').getByText('Played by Carol', { exact: true }).isVisible(), 'Thorin\'s row: "Played by Carol"')
const takeBackFocus = await focusOn(gm, 'Take back Thorin from Carol')
check(takeBackFocus === 'Take back Thorin from Carol', `focus on "Take back Thorin from Carol" in Lend's place (${takeBackFocus})`)
const lent = loans()
check(lent.length === 1 && lent[0].characterId === THORIN && lent[0].guestCharacterId === VEX && lent[0].actorId === 'thorin',
  `one loan kept, Bob's Thorin to Carol's Vex, actor thorin (${JSON.stringify(lent)})`)
const LOAN = lent[0]?.id
await until(async () => (await pageToast(gm).count()) === 0, 'the toast to go', 15_000).catch(() => {})
await snap(gm, 'g1-gm-row-lent', cardOf(gm), ['Thorin', 'Bob', 'Played by Carol', 'Take back Thorin from Carol (icon)', 'Vex', 'Carol', 'Lend Vex (icon)', 'Balin', 'Not chosen yet'])
await gmPhone.page.reload()
await rowOf(gmPhone, 'Thorin').getByText('Played by Carol', { exact: true }).waitFor({ timeout: 20_000 })
await snapBoth(gmPhone, 'g1-gm-row-lent', cardOf(gmPhone), ['Thorin', 'Bob', 'Played by Carol', 'Take back Thorin from Carol (icon)', 'Vex', 'Carol', 'Lend Vex (icon)', 'Balin', 'Not chosen yet'])
await gmPhone.view.close()

// =================================================================================================
// G2. Carol's list
// =================================================================================================
begin('G2. Carol\'s list')
const carolList = await browse({ width: 390, height: 844, who: CAROL, path: '/characters', toasts: false })
await carolList.page.locator(`a[href="/characters/${THORIN}"]`).first().waitFor({ timeout: 20_000 })
const order = [...new Set(await carolList.page.locator(`a[href="/characters/${VEX}"], a[href="/characters/${THORIN}"]`).evaluateAll(all => all.map(a => a.getAttribute('href'))))]
check(order.join() === [VEX_PAGE, THORIN_PAGE].join(), `Carol's list: Vex, then Thorin (${order.join(', ')})`)
const lentRow = listRow(carolList, THORIN)
const pill = (await lentRow.locator(`a[href="/characters/${THORIN}"] span`).filter({ hasText: /^Lent to you$/ }).count())
const pillSr = await lentRow.locator(`a[href="/characters/${THORIN}"] .sr-only`).filter({ hasText: /^ to you$/ }).count()
check(pill === 1 && pillSr === 1 && await lentRow.getByText('Lent to you by your Gamemaster.', { exact: true }).isVisible(),
  'Thorin\'s row: the "Lent" pill, " to you" to a screen reader, and "Lent to you by your Gamemaster."')
check(await lentRow.getByRole('button', { name: 'Give back Thorin', exact: true }).isVisible() && await lentRow.getByRole('button', { name: /^Delete/ }).count() === 0,
  'with Give back, and no Delete')
await snapBoth(carolList, 'g2-carol-list', undefined, ['Vex', 'Thorin', 'Lent', 'Lent to you by your Gamemaster.', 'Give back'])
await carolList.view.close()

// =================================================================================================
// G3. Carol switches
// =================================================================================================
begin('G3. Carol switches')
// Her pages for Thorin: toasts on, for G4's roll.
const carol = await browse({ width: 390, height: 844, who: CAROL, path: VEX_PAGE })
await ready(carol)
const toThorin = strip(carol).getByRole('link', { name: 'Thorin, lent to you', exact: true })
await toThorin.waitFor({ timeout: 20_000 })
check(await toThorin.getAttribute('href') === THORIN_PAGE, 'Vex\'s page: the "Also playing" strip\'s link "Thorin, lent to you", to his page')
await snapBoth(carol, 'g3-strip-vex', () => strip(carol), ['Thorin', 'Lent to you'])
// Thorin's page's reads of his cookbook, from the moment she opens it: the server gives a guest's
// seat no cookbook, so there's none to read, nor any to offer.
let bookReads = 0
const countBook = request => { if (new URL(request.url()).pathname === `/api/characters/${THORIN}/cookbook`) bookReads += 1 }
carol.page.on('request', countBook)
await toThorin.click()
await carol.page.waitForURL(`**${THORIN_PAGE}`)
await ready(carol)
const vexBack = strip(carol).getByRole('link', { name: 'Vex, your character', exact: true })
await vexBack.waitFor({ timeout: 20_000 })
const h1 = (await carol.page.getByRole('heading', { level: 1 }).first().textContent())?.trim()
const namePill = (await carol.page.locator('h1 + span').first().textContent())?.trim()
check(h1 === 'Thorin' && namePill === 'Lent to you' && await carol.page.getByRole('button', { name: 'Delete Thorin' }).count() === 0,
  `Thorin's page: "${h1}" with the "Lent" pill ("${namePill}"), and no Delete`)
// The h1 is the page's character's; the sheet is the seat's. Thorin's own seat, not Vex's: his
// Perception check, from the skill he's proficient in, which Vex hasn't.
const hisPerception = sheetOf(carol).getByRole('button', { name: /^Perception check, / }).first()
await hisPerception.waitFor({ timeout: 10_000 }).catch(() => {})
const perceptionName = (await hisPerception.count()) > 0 ? await hisPerception.getAttribute('aria-label') : null
check(/^Perception check, [+−]\d+ \(proficient\b/.test(perceptionName ?? ''), `its sheet Thorin's: his Perception check, from the skill he's proficient in, which Vex hasn't ("${perceptionName}")`)
const backFocus = await focusOn(carol, 'Vex, your character')
check(backFocus === 'Vex, your character', `focus on the link back, "Vex, your character" (${backFocus})`)
await snapBoth(carol, 'g3-strip-pill', undefined, ['Thorin', 'Lent', 'Vex', 'Your character'])
let panel = await cogOf(carol)
// The entry is drawn as the cog opens only where the server gave the seat a cookbook, and then
// once a read of it says the game takes dishes: with no read of Thorin's, it's never drawn.
await panel.getByRole('button', { name: 'Give back Thorin', exact: true }).waitFor()
const cookbook = await panel.getByRole('button', { name: /Configure Magical Cookbook/ }).count()
carol.page.off('request', countBook)
check(await panel.getByText('Thorin is lent to you.', { exact: true }).isVisible() && await panel.getByRole('button', { name: 'Give back Thorin', exact: true }).isVisible() && cookbook === 0 && bookReads === 0,
  `the cog: "Thorin is lent to you." and Give back Thorin, and no Configure Magical Cookbook, his cookbook never read (${bookReads} reads)`)
await panel.getByRole('button', { name: 'Give back Thorin' }).scrollIntoViewIfNeeded()
await snap(carol, 'g3-cog-give-back', panel, ['Settings', 'Thorin is lent to you.', 'Give back Thorin'])
await carol.page.keyboard.press('Escape')
const carolFits = await sideways(carol.page)
// A name as long as "Thorin Oakenshield", at 360: the name cut short, the pill and the strip in view.
sql(`update "character" set name = 'Thorin Oakenshield' where id = '${THORIN}'`)
const narrow = await browse({ width: 360, height: 780, who: CAROL, path: THORIN_PAGE, toasts: false })
await ready(narrow)
await strip(narrow).waitFor({ timeout: 20_000 })
const pillBox = await narrow.page.locator('h1 + span').first().boundingBox()
const narrowFits = await sideways(narrow.page)
await snap(narrow, 'g3-strip-pill-long', undefined, ['Thorin Oakenshield (cut short)', 'Lent', 'Vex', 'Your character'])
await narrow.page.goto(`${BASE}${VEX_PAGE}`)
await ready(narrow)
await strip(narrow).getByRole('link', { name: 'Thorin Oakenshield, lent to you', exact: true }).waitFor({ timeout: 20_000 })
const narrowVexFits = await sideways(narrow.page)
await snap(narrow, 'g3-strip-vex-long', strip(narrow), ['Thorin Oakenshield', 'Lent to you'])
await narrow.view.close()
sql(`update "character" set name = 'Thorin' where id = '${THORIN}'`)
check(carolFits <= 0 && narrowFits <= 0 && narrowVexFits <= 0 && pillBox && pillBox.x + pillBox.width <= 360,
  `the strip and the pill fit at 390 and at 360 with "Thorin Oakenshield" (sideways ${carolFits}, ${narrowFits}, ${narrowVexFits}; pill ends at ${pillBox && Math.round(pillBox.x + pillBox.width)})`)

// =================================================================================================
// G4. Carol plays Thorin
// =================================================================================================
begin('G4. Carol plays Thorin')
await carol.page.reload()
await ready(carol)
await strip(carol).waitFor({ timeout: 20_000 })
await force(carol, 6)
let before = requests()
await sheetOf(carol).getByRole('button', { name: /^Perception/ }).first().click()
await until(() => requests() > before, 'Carol\'s Perception check to be sent', 20_000)
const perception = rollRow()
await until(() => ['done', 'failed'].includes(rollRow(perception.id)?.status), 'it to be made', 30_000)
const made = madeFor(perception.id)
check(rollRow(perception.id).status === 'done' && made?.author?.id === 'bob' && made?.speaker?.actor === 'thorin',
  `a Perception check made in Foundry as Thorin's, its card's author Foundry's Bob (${made?.author?.id}, ${made?.rolls?.[0]?.total})`)
check(perception.characterId === THORIN && perception.requestedById === 'e2e-carol' && perception.loanId === LOAN && perception.role === 'player',
  `its row: Bob's Thorin's, asked by Carol, through the loan (${JSON.stringify(perception)})`)
// The roll's toast at 390, below the strip.
const firstToast = carol.page.getByRole('log', { name: 'Roll results' }).locator('[data-roll-toast]').first()
await firstToast.waitFor({ timeout: 15_000 }).catch(() => {})
const toastBox = await firstToast.boundingBox()
const stripBox = await strip(carol).boundingBox()
check(toastBox && stripBox && toastBox.y >= stripBox.y + stripBox.height - 1,
  `at 390, the roll's toast starts below the strip, not over it (toast at ${toastBox && Math.round(toastBox.y)}, strip ends at ${stripBox && Math.round(stripBox.y + stripBox.height)})`)
// Shot once it says what the game made of it, while it shows (4 s): its words as drawn, and a note
// where it went first.
await firstToast.getByText(/^At the table:/).first().waitFor({ timeout: 10_000 }).catch(() => {})
const toastWords = ((await firstToast.innerText({ timeout: 1_000 }).catch(() => '')) ?? '').split('\n').map(line => line.trim()).filter(Boolean)
await snap(carol, 'g4-roll-toast', undefined, ['Thorin', 'Lent', 'Vex', 'Your character', `the roll's toast, below the strip: ${toastWords.join(' · ')}`])
if (SHOTS && (await firstToast.count()) === 0) note('g4-roll-toast: the roll\'s toast had gone by the end of its shot')
// A whisper to Foundry's Bob, on Carol's Thorin page; her reading it moves the loan's place in the
// chat, not Bob's own.
const readOf = table => sql(`select coalesce("chatReadAt"::text, '') from ${table} where id = '${table === 'character_loan' ? LOAN : THORIN}'`)
const bobRead = readOf('"character"')
const carolRead = readOf('character_loan')
await ChatMessage.create({ author: 'gm', content: '<p>Thorin, a word: the door is trapped.</p>', whisper: ['bob'] })
await carol.chat()
await carol.log.getByText('the door is trapped').waitFor({ timeout: 20_000 }).catch(() => {})
check(await carol.log.getByText('the door is trapped').count() === 1, 'the Gamemaster\'s whisper to Foundry\'s Bob, on Carol\'s Thorin page')
// Her place is saved once a minute at most while she reads, and as she turns from the chat.
await carol.character()
await until(() => readOf('character_loan') !== carolRead, 'Carol\'s place in the chat', 15_000).catch(() => {})
check(readOf('character_loan') !== carolRead && readOf('character_loan') !== '' && readOf('"character"') === bobRead,
  `Carol's reading moves the loan's chatReadAt (${carolRead || 'none'} → ${readOf('character_loan')}), not Bob's Thorin's (${bobRead || 'none'})`)
// Vex counted at the table with only Thorin's page open: Carol's list and the 360 view are closed,
// and Vex's page isn't open, so either of her pages counts both (G5 has the other way round).
sql(`update "character" set "tableSeenAt" = now() - interval '1 hour' where id = '${VEX}'`)
await until(() => fresh(VEX), 'Vex\'s table to be noted open from Thorin\'s page', 20_000).catch(() => {})
check(fresh(VEX) && fresh(THORIN), 'Vex counted open with only Thorin\'s page open, as Thorin is')

// =================================================================================================
// G5. News
// =================================================================================================
begin('G5. news')
// Vex's page, with what its strip's live line says recorded from the moment the page is drawn, and
// its reads of Vex's table counted, in each document afresh. The page begins each read only once
// it has handled the one before (useTableView), so a read begun says the one before it came and went.
const said = await browse({ width: 390, height: 844, who: CAROL, toasts: false })
await said.view.addInitScript(api => {
  globalThis.__said = []
  globalThis.__reads = 0
  const original = globalThis.fetch
  globalThis.fetch = function (input) {
    try {
      const { pathname } = new URL(typeof input === 'string' ? input : (input.href ?? input.url), location.href)
      if (pathname === `${api}/table`) globalThis.__reads += 1
    } catch {}
    return original.apply(this, arguments)
  }
  const watched = new WeakSet()
  const watch = () => {
    const line = document.querySelector('nav[aria-label="Also playing"] + p[aria-live="polite"]')
    if (!line || watched.has(line)) return
    watched.add(line)
    const note = () => { if (line.textContent) globalThis.__said.push(line.textContent) }
    note()
    new MutationObserver(note).observe(line, { childList: true, characterData: true, subtree: true })
  }
  new MutationObserver(watch).observe(document, { childList: true, subtree: true })
}, `/api/characters/${VEX}`)
await said.page.goto(`${BASE}${VEX_PAGE}`)
await ready(said)
const thorinLink = strip(said).locator(`a[href="${THORIN_PAGE}"]`)
await thorinLink.waitFor({ timeout: 20_000 })
const saidNow = () => said.page.evaluate(() => globalThis.__said ?? [])
const readsNow = () => said.page.evaluate(() => globalThis.__reads ?? 0)
const ASKED = 'Thorin is asked for a Dexterity saving throw.'
const card = await W.cards.saveCard({ by: goblin, item: burning, dc: 13, abilities: ['dex'], targets: [thorin] })
await until(async () => /^Thorin, asked for a Dexterity saving throw/.test(await thorinLink.getAttribute('aria-label')), 'the save on Vex\'s strip', 30_000).catch(() => {})
const askedLabel = await thorinLink.getAttribute('aria-label')
const readsAsked = await readsNow()
const tinted = await thorinLink.evaluate(a => a.classList.contains('border-primary/30') && a.classList.contains('bg-primary/5') && Boolean(a.querySelector('.absolute.rounded-full')))
check(askedLabel === 'Thorin, asked for a Dexterity saving throw' && tinted, `Vex's page: the link "${askedLabel}", tinted, with its dot`)
await snapBoth(said, 'g5-strip-asked', strip(said), ['Thorin (tinted, with its dot)', 'Asked for a Dexterity saving throw'])
// Said once, as it came, through two more reads that brought the same news, the third begun; and
// not again as the page is drawn anew, nor at the new page's first read, the second begun.
await until(async () => (await readsNow()) >= readsAsked + 3, 'two more reads of Vex\'s table handled', 30_000).catch(() => {})
const readsSince = (await readsNow()) - readsAsked
const saidOnce = (await saidNow()).filter(words => words === ASKED).length
const saidAll = await saidNow()
await said.page.reload()
await ready(said)
await thorinLink.waitFor({ timeout: 20_000 })
await until(async () => (await readsNow()) >= 2, 'the page drawn anew to handle its first read of Vex\'s table', 20_000).catch(() => {})
const readsAgain = await readsNow()
const saidAgain = await saidNow()
check(saidOnce === 1 && readsSince >= 3 && saidAgain.length === 0 && readsAgain >= 2,
  `its live line says "${ASKED}" once, through the reads begun since (${readsSince}), and nothing as the page is drawn anew and reads it again (${readsAgain} begun) (${JSON.stringify(saidAll)}; then ${JSON.stringify(saidAgain)})`)
// Thorin's turn in a fight, round 2.
const fight = T.combatOf('fight', [
  { id: 'cbThorin', actor: thorin, token: tokens.thorin, fields: { name: 'Thorin', initiative: 15 } },
  { id: 'cbVex', actor: vex, token: tokens.vex, fields: { name: 'Vex', initiative: 12 } },
  { id: 'cbGoblin', actor: goblin, token: tokens.goblin, fields: { name: 'Goblin Shaman', initiative: 8 } },
])
fight._source.scene = 'arena'
fight.round = 2
fight.turn = 0
Object.defineProperty(game, 'combat', { get: () => game.combats.get('fight') ?? null, configurable: true })
await Hooks.callAll('createCombat', fight)
await until(() => sql(`select data->>'combatantId' from combat where "campaignId" = '${A}'`) === 'cbThorin', 'the app to hear of the fight, Thorin\'s turn', 15_000)
await until(async () => /Thorin’s turn$/.test(await thorinLink.getAttribute('aria-label')), 'Thorin\'s turn on Vex\'s strip', 30_000).catch(() => {})
const turnLabel = await thorinLink.getAttribute('aria-label')
check(turnLabel === 'Thorin, asked for a Dexterity saving throw, Thorin’s turn', `Thorin's turn: "${turnLabel}"`)
// Said once over the page's life: the live line's next words, since the reload, are the turn alone,
// the save not said again with it.
await until(async () => (await saidNow()).length > 0, 'the live line to say the turn', 15_000).catch(() => {})
const saidTurn = await saidNow()
check(JSON.stringify(saidTurn) === JSON.stringify(['Thorin’s turn.']), `since the reload, its live line has said "Thorin’s turn." alone (${JSON.stringify(saidTurn)})`)
await snap(said, 'g5-strip-turn', strip(said), ['Thorin', 'Asked for a Dexterity saving throw · Thorin’s… (cut short at 390; the link\'s name has it whole)'])
// Thorin counted at the table with only Vex's page open: Carol's Thorin page closed, Bob's none.
await carol.page.goto('about:blank')
sql(`update "character" set "tableSeenAt" = now() - interval '1 hour' where id = '${THORIN}'`)
await until(() => fresh(THORIN), 'Thorin\'s table to be noted open', 20_000).catch(() => {})
check(fresh(THORIN) && fresh(VEX), 'Thorin counted open with only Vex\'s page open, as Vex is')
// The save and the fight over, for the pages that follow.
await W.cards.deleteMessage(card)
game.combats.delete('fight')
await Hooks.callAll('deleteCombat', fight)
await until(() => sql(`select count(*) from combat where "campaignId" = '${A}'`) === '0', 'the fight to end in the app', 15_000)
await until(async () => (await thorinLink.getAttribute('aria-label')) === 'Thorin, lent to you', 'Thorin\'s news gone', 30_000)

// =================================================================================================
// G6. Bob sees it
// =================================================================================================
begin('G6. Bob sees it')
const bob = await browse({ width: 390, height: 844, who: BOB, path: THORIN_PAGE, toasts: false })
await ready(bob)
const lentNote = bob.page.getByRole('status').filter({ hasText: LENT_OUT })
await lentNote.waitFor({ timeout: 20_000 })
check(await lentNote.getByRole('button', { name: 'Take back', exact: true }).isVisible(),
  `Bob's Thorin page: "${LENT_OUT}" with Take back`)
await snapBoth(bob, 'g6-lent-out-line', undefined, ['Thorin', LENT_OUT, 'Take back'])
panel = await cogOf(bob)
await panel.getByRole('button', { name: /Configure Magical Cookbook/ }).waitFor({ timeout: 15_000 }).catch(() => {})
check(await panel.getByText(LENT_OUT, { exact: true }).isVisible() && await panel.getByRole('button', { name: 'Take back Thorin', exact: true }).isVisible()
  && await panel.getByRole('button', { name: /Configure Magical Cookbook/ }).count() === 1,
  'his cog: the same line and "Take back Thorin", and his own Configure Magical Cookbook still')
await panel.getByRole('button', { name: /Configure Magical Cookbook/ }).scrollIntoViewIfNeeded()
await snap(bob, 'g6-cog-take-back', panel, ['Send to the table', 'Roll results', 'Theme', LENT_OUT, 'Take back Thorin', 'Configure Magical Cookbook'])
await bob.page.keyboard.press('Escape')
// Delete says the loan it ends, on Thorin's page and in Bob's list; Cancel leaves it be.
const ENDS = 'Vex’s player stops playing Thorin too.'
await bob.page.getByRole('button', { name: 'Delete Thorin', exact: true }).click()
let dialog = bob.page.getByRole('dialog', { name: 'Delete Thorin?' })
await dialog.waitFor()
const pageEnds = await dialog.getByText(ENDS, { exact: true }).isVisible()
await snap(bob, 'g6-delete-words', undefined, ['Delete Thorin?', 'You stop following your campaign as Thorin. Someone else can then choose Thorin from the campaign’s invite link, and so can you.', ENDS, 'Cancel', 'Delete'])
await dialog.getByRole('button', { name: 'Cancel' }).click()
await dialog.waitFor({ state: 'hidden' })
const bobFits = await sideways(bob.page)
const bobList = await browse({ width: 390, height: 844, who: BOB, path: '/characters', toasts: false })
const ownRow = listRow(bobList, THORIN)
await ownRow.getByText(LENT_OUT, { exact: true }).waitFor({ timeout: 20_000 })
check(await ownRow.getByRole('button', { name: 'Take back Thorin', exact: true }).isVisible(), 'his list: Thorin\'s strip, the same line and Take back')
await snapBoth(bobList, 'g6-list-strip', ownRow, ['Thorin', LENT_OUT, 'Take back'])
await ownRow.getByRole('button', { name: 'Delete Thorin', exact: true }).click()
dialog = bobList.page.getByRole('dialog', { name: 'Delete Thorin?' })
await dialog.waitFor()
const listEnds = await dialog.getByText(ENDS, { exact: true }).isVisible()
await dialog.getByRole('button', { name: 'Cancel' }).click()
await dialog.waitFor({ state: 'hidden' })
check(pageEnds && listEnds && loans().length === 1 && bobFits <= 0, `Delete says "${ENDS}" on his page and in his list; Cancel leaves Thorin lent (sideways ${bobFits})`)
// Only Carol is Thorin's guest: Alice, Erebor's Gamemaster but neither his player nor his guest,
// has no seat at his page while he's lent, as Carol has none once he isn't (G11).
const aliceAt = await browse({ width: 1280, height: 800, who: ALICE, path: THORIN_PAGE, toasts: false })
const aliceNotFound = aliceAt.page.getByRole('heading', { name: 'This page could not be found.' })
await aliceNotFound.waitFor({ timeout: 20_000 }).catch(() => {})
const aliceTable = await call(aliceAt.page, `/api/characters/${THORIN}/table`)
check(aliceTable.status === 404 && await aliceNotFound.isVisible() && loans().length === 1,
  `while Thorin is lent to Carol, Alice's GET of his table is ${aliceTable.status}, and his page not found for her`)
await aliceAt.view.close()

// =================================================================================================
// G7. Bob takes Thorin back, a roll on its way
// =================================================================================================
begin('G7. Bob takes Thorin back, a roll on its way')
await carol.page.goto(`${BASE}${THORIN_PAGE}`)
await ready(carol)
await stopFetching()
await force(carol, 6)
before = requests()
await sheetOf(carol).getByRole('button', { name: /^Perception/ }).first().click()
await until(() => requests() > before, 'Carol\'s second Perception check to be sent', 20_000)
const pending = rollRow()
// Nothing can take it: the module's fetches wait at the gate until the end of G7, where its being
// dropped, and no card made for it once they go on, say it never reached the game.
check(rollRow(pending.id)?.status === 'pending' && pending.loanId === LOAN && pending.requestedById === 'e2e-carol',
  `fetches held: Carol's roll waits, through the loan (${JSON.stringify(rollRow(pending.id))})`)
await ownRow.getByRole('button', { name: 'Take back Thorin', exact: true }).click()
dialog = bobList.page.getByRole('dialog', { name: 'Take back Thorin?' })
await dialog.waitFor()
const TAKE_BACK_WORDS = 'Vex’s player stops playing Thorin. Rolls they’ve sent that haven’t reached your Gamemaster’s game yet are dropped.'
const bobCancel = await focusOn(bobList, 'Cancel')
check(await dialog.getByText(TAKE_BACK_WORDS, { exact: true }).isVisible() && bobCancel === 'Cancel',
  `Bob's list's confirm, "Take back Thorin?": "${TAKE_BACK_WORDS}", Cancel focused (${bobCancel})`)
await snap(bobList, 'g7-list-take-back', undefined, ['Take back Thorin?', TAKE_BACK_WORDS, 'Cancel', 'Take back'])
await dialog.getByRole('button', { name: 'Take back', exact: true }).click()
await until(() => loans().length === 0, 'the loan to end', 15_000).catch(() => {})
check(rollRow(pending.id) === null, 'the roll on its way dropped with the loan')
const kept = rollRow(perception.id)
check(kept?.status === 'done' && kept.loanId === null && kept.requestedById === 'e2e-carol',
  `G4's made roll kept, its loanId null (${JSON.stringify(kept)})`)
check(loans().length === 0 && JSON.stringify(ends()) === JSON.stringify([{ characterId: THORIN, guestCharacterId: VEX, byGm: false }]),
  `the loan gone, its end written by its player (${JSON.stringify(ends())})`)
const takenBack = carol.page.getByRole('heading', { level: 2, name: 'Thorin was taken back' })
await takenBack.waitFor({ timeout: 20_000 }).catch(() => {})
const BY_PLAYER = 'Thorin’s player took Thorin back, so you no longer play Thorin. Rolls you sent that hadn’t reached the game yet were dropped.'
check(await takenBack.isVisible() && await carol.page.getByText(BY_PLAYER, { exact: true }).isVisible()
  && await carol.page.getByRole('link', { name: 'Back to Vex', exact: true }).getAttribute('href') === VEX_PAGE,
  `Carol's Thorin page: "Thorin was taken back", "${BY_PLAYER}", "Back to Vex"`)
await snapBoth(carol, 'g7-taken-back', undefined, ['Thorin', 'Thorin was taken back', BY_PLAYER, 'Back to Vex'])
await until(async () => (await strip(said).count()) === 0 && (await saidNow()).includes('Thorin was taken back.'), 'Vex\'s page to hear', 20_000).catch(() => {})
// Everything its live line has said since G5's reload: the turn, then this, each once.
check(await strip(said).count() === 0 && JSON.stringify(await saidNow()) === JSON.stringify(['Thorin’s turn.', 'Thorin was taken back.']),
  `Vex's page: the link gone, and "Thorin was taken back." said, after the turn alone (${JSON.stringify(await saidNow())})`)
const fetchesBefore = posted.filter(p => p.url.endsWith('/api/bridge/commands')).length
startFetching()
await until(() => posted.filter(p => p.url.endsWith('/api/bridge/commands')).length > fetchesBefore, 'the module to fetch again', 30_000)
await settled(1500)
check(!madeFor(pending.id) && postsOf('command.result').every(p => p.data?.id !== pending.id), 'fetches resumed, and no card made for the roll dropped')

// =================================================================================================
// G8. The Gamemaster lends again, and takes back
// =================================================================================================
begin('G8. the Gamemaster lends again, and takes back')
await lendAgain(gm)
// Thorin's table open on Bob's page alone, and Vex's never noted open, as before a guest first comes:
// both of Carol's pages are closed, a read on its way let land, and her mark emptied. Bob closes his:
// his mark runs out at most 15 seconds later, and the fetch held then is answered early, saying that
// no one has Thorin open. Were that missed, only the fetch after it would say so, as it ended, some
// 30 to 55 seconds after he left.
await said.view.close()
await carol.page.goto('about:blank')
await wait(2_000)
sql(`update "character" set "tableSeenAt" = null where id = '${VEX}'`)
await until(() => lastOpen().includes('thorin'), 'the module to hear that Thorin\'s table is open', 30_000)
const bobLeft = Date.now()
await bob.view.close()
await until(() => !lastOpen().includes('thorin'), 'the module to hear that Thorin\'s is open no more', 60_000).catch(() => {})
const heardIn = Date.now() - bobLeft
check(loans().length === 1 && markOf(VEX) === '' && !lastOpen().includes('thorin') && heardIn <= 25_000,
  `Thorin lent, Vex's table never noted open: within 25 s of Bob's closing his page the module's list is without Thorin (${(heardIn / 1000).toFixed(1)} s: ${JSON.stringify(lastOpen())})`)
await carol.page.goto(`${BASE}${THORIN_PAGE}`)
await ready(carol)
await carol.page.locator('h1 + span').first().waitFor({ timeout: 20_000 })
// Taken back from the Gamemaster's page on a phone, at 390, where the toast has least room: "Thorin
// taken back from Carol", as wide as its words (lend.md's w-max), shot at once while it shows (1.8 s).
const gmPhone8 = await browse({ width: 390, height: 844, who: ALICE, path: GM_PAGE, toasts: false })
await rowOf(gmPhone8, 'Thorin').getByText('Played by Carol', { exact: true }).waitFor({ timeout: 20_000 })
await rowOf(gmPhone8, 'Thorin').getByRole('button', { name: 'Take back Thorin from Carol' }).click()
dialog = gmPhone8.page.getByRole('dialog', { name: 'Take back Thorin from Carol?' })
await dialog.waitFor()
const GM_WORDS = 'Carol stops playing Thorin for Bob. Rolls Carol has sent that haven’t reached your game yet are dropped.'
const gmCancel = await focusOn(gmPhone8, 'Cancel')
check(await dialog.getByText(GM_WORDS, { exact: true }).isVisible() && gmCancel === 'Cancel',
  `the Gamemaster's confirm, "Take back Thorin from Carol?": "${GM_WORDS}", Cancel focused (${gmCancel})`)
await snap(gmPhone8, 'g8-gm-take-back', undefined, ['Take back Thorin from Carol?', GM_WORDS, 'Cancel', 'Take back'])
await dialog.getByRole('button', { name: 'Take back', exact: true }).click()
await until(async () => ((await pageToast(gmPhone8).first().textContent().catch(() => '')) ?? '').trim() === 'Thorin taken back from Carol', 'the toast', 15_000).catch(() => {})
const backToast = ((await pageToast(gmPhone8).first().textContent().catch(() => '')) ?? '').trim()
await snap(gmPhone8, 'g8-gm-toast', undefined, [`${backToast} (the toast, at the foot of the page)`, 'Thorin', 'Bob', 'Lend Thorin (icon)'])
if (SHOTS && (await pageToast(gmPhone8).count()) === 0) note('g8-gm-toast: the toast had gone by the end of its shot')
const lendFocusAgain = await focusOn(gmPhone8, 'Lend Thorin')
check(backToast === 'Thorin taken back from Carol' && lendFocusAgain === 'Lend Thorin',
  `the toast "${backToast}", and focus on "Lend Thorin" in its place (${lendFocusAgain})`)
const BY_GM = 'Your Gamemaster took Thorin back, so you no longer play Thorin. Rolls you sent that hadn’t reached the game yet were dropped.'
await carol.page.getByText(BY_GM, { exact: true }).waitFor({ timeout: 20_000 }).catch(() => {})
check(await carol.page.getByText(BY_GM, { exact: true }).isVisible() && JSON.stringify(ends()) === JSON.stringify([{ characterId: THORIN, guestCharacterId: VEX, byGm: true }]),
  `Carol's page: "${BY_GM}"; the end written by the Gamemaster (${JSON.stringify(ends())})`)
await snap(carol, 'g8-taken-back-by-gm', undefined, ['Thorin', 'Thorin was taken back', BY_GM, 'Back to Vex'])
await gmPhone8.view.close()

// =================================================================================================
// G9. Carol gives back
// =================================================================================================
begin('G9. Carol gives back')
await lendAgain(gm)
// Bob chooses Balin too, and the Gamemaster lends him to Carol as well: she holds two at once,
// both through Vex, and her Thorin page's strip has Vex, then Balin.
await join(BOB, 'Balin')
const BALIN = sql(`select id from "character" where "actorId" = 'balin' and "campaignId" = '${A}' and "userId" = 'e2e-bob'`)
const BALIN_PAGE = `/characters/${BALIN}`
await lendAgain(gm, 'Balin', BALIN)
await carol.page.goto(`${BASE}${THORIN_PAGE}`)
await ready(carol)
await strip(carol).getByRole('link', { name: 'Balin, lent to you', exact: true }).waitFor({ timeout: 20_000 }).catch(() => {})
const both = loans()
const thorinStrip = await strip(carol).getByRole('link').evaluateAll(all => all.map(a => [a.getAttribute('aria-label'), a.getAttribute('href')]))
check(both.length === 2 && both.every(loan => loan.guestCharacterId === VEX) && JSON.stringify(thorinStrip) === JSON.stringify([['Vex, your character', VEX_PAGE], ['Balin, lent to you', BALIN_PAGE]]),
  `Carol holds Thorin and Balin at once, both through Vex; her Thorin page's strip: ${JSON.stringify(thorinStrip)} (${JSON.stringify(both)})`)
panel = await cogOf(carol)
await panel.getByRole('button', { name: 'Give back Thorin', exact: true }).click()
dialog = carol.page.getByRole('dialog', { name: 'Give back Thorin?' })
await dialog.waitFor()
const GIVE_WORDS = 'You stop playing Thorin. Your Gamemaster can lend Thorin to you again.'
const carolCancel = await focusOn(carol, 'Cancel')
check(await dialog.getByText(GIVE_WORDS, { exact: true }).isVisible() && carolCancel === 'Cancel',
  `the cog's confirm, "Give back Thorin?": "${GIVE_WORDS}", Cancel focused (${carolCancel})`)
await snap(carol, 'g9-give-back', undefined, ['Give back Thorin?', GIVE_WORDS, 'Cancel', 'Give back', 'behind it, the strip: Vex, Your character', 'Balin, Lent to you'])
await dialog.getByRole('button', { name: 'Give back', exact: true }).click()
await carol.page.waitForURL(`**${VEX_PAGE}`, { timeout: 20_000 }).catch(() => {})
check(new URL(carol.page.url()).pathname === VEX_PAGE && !loans().some(loan => loan.characterId === THORIN) && ends().length === 0,
  `Carol on Vex's page, Thorin's loan gone, and no end written (${carol.page.url()}, ${JSON.stringify(ends())})`)
// Give back ends its own loan alone: Balin's is still kept, his link still on Vex's strip, and his
// row on the Gamemaster's page still "Played by Carol".
const kept9 = loans()
check(kept9.length === 1 && kept9[0].characterId === BALIN && kept9[0].guestCharacterId === VEX,
  `Balin's loan still kept, Balin's to Vex's (${JSON.stringify(kept9)})`)
const toBalin = strip(carol).getByRole('link', { name: 'Balin, lent to you', exact: true })
await toBalin.waitFor({ timeout: 20_000 }).catch(() => {})
check(await toBalin.isVisible() && await toBalin.getAttribute('href') === BALIN_PAGE && await strip(carol).locator(`a[href="${THORIN_PAGE}"]`).count() === 0,
  'Vex\'s page: Balin\'s link, "Balin, lent to you", still on the strip, and Thorin\'s gone')
await gm.page.reload()
await cardOf(gm).waitFor({ timeout: 20_000 })
check(await rowOf(gm, 'Thorin').getByRole('button', { name: 'Lend Thorin' }).isVisible() && await rowOf(gm, 'Thorin').getByText('Played by Carol').count() === 0,
  'the Gamemaster\'s row has Lend again')
check(await rowOf(gm, 'Balin').getByText('Played by Carol', { exact: true }).isVisible()
  && await rowOf(gm, 'Balin').getByRole('button', { name: 'Take back Balin from Carol' }).isVisible(),
  'and Balin\'s row still "Played by Carol", with Take back')
// Balin given back too, from Carol's characters list, as G10 and G11 have Thorin alone lent.
const carolList9 = await browse({ width: 390, height: 844, who: CAROL, path: '/characters', toasts: false })
const balinRow = listRow(carolList9, BALIN)
await balinRow.getByRole('button', { name: 'Give back Balin', exact: true }).click()
dialog = carolList9.page.getByRole('dialog', { name: 'Give back Balin?' })
await dialog.waitFor()
await dialog.getByRole('button', { name: 'Give back', exact: true }).click()
await until(() => loans().length === 0, 'Balin given back', 15_000).catch(() => {})
await balinRow.waitFor({ state: 'detached', timeout: 15_000 }).catch(() => {})
check(loans().length === 0 && await listRow(carolList9, BALIN).count() === 0 && await listRow(carolList9, VEX).count() === 1,
  'Carol\'s list\'s Give back Balin: his loan gone, and his row with it, Vex\'s kept')
await carolList9.view.close()

// =================================================================================================
// G10. The all-campaigns list
// =================================================================================================
begin('G10. the all-campaigns list')
await lendAgain(gm)
await gm.page.goto(`${BASE}/campaigns`)
const listed = gm.page.locator(`[data-campaign="${A}"]`)
await listed.waitFor({ timeout: 20_000 })
const listedWords = (await listed.textContent()) ?? ''
const srWords = await listed.locator('.sr-only').filter({ hasText: 'Thorin played by Carol' }).count()
check(listedWords.includes('3 of 3 characters chosen, Thorin played by Carol') && srWords === 1,
  `Erebor's row: ", Thorin played by Carol" after its count, to a screen reader alone ("${listedWords.trim()}")`)

// =================================================================================================
// G11. Removed, locked out
// =================================================================================================
begin('G11. removed, locked out')
await gm.page.goto(`${BASE}${GM_PAGE}`)
await cardOf(gm).waitFor({ timeout: 20_000 })
await rowOf(gm, 'Vex').getByRole('button', { name: 'Remove Carol as Vex' }).click()
dialog = gm.page.getByRole('dialog', { name: 'Remove Carol as Vex?' })
await dialog.waitFor()
const REMOVE_ENDS = 'Carol stops playing Thorin for Bob too.'
const removeCancel = await focusOn(gm, 'Cancel')
check(await dialog.getByText(REMOVE_ENDS, { exact: true }).isVisible() && removeCancel === 'Cancel',
  `"Remove Carol as Vex?": "${REMOVE_ENDS}", Cancel focused (${removeCancel})`)
await snap(gm, 'g11-remove', undefined, ['Remove Carol as Vex?', 'Carol stops following Erebor as Vex, and Vex can be chosen again from the invite link.', REMOVE_ENDS, 'Cancel', 'Remove'])
await dialog.getByRole('button', { name: 'Remove', exact: true }).click()
await until(() => loans().length === 0, 'the loan to go with Vex', 15_000).catch(() => {})
check(loans().length === 0 && sql(`select count(*) from "character" where id = '${VEX}'`) === '0', 'Carol removed: Vex gone, and the loan with him')
const locked = await call(carol.page, `/api/characters/${THORIN}/table`)
await carol.page.goto(`${BASE}${THORIN_PAGE}`)
const notFound = carol.page.getByRole('heading', { name: 'This page could not be found.' })
await notFound.waitFor({ timeout: 20_000 }).catch(() => {})
check(locked.status === 404 && await notFound.isVisible(), `Carol's GET of Thorin's table is ${locked.status}, and her Thorin page not found`)

// =================================================================================================
// G12. No page errors
// =================================================================================================
begin('G12. no page errors')
if (SHOTS) {
  mkdirSync(SHOTS, { recursive: true })
  writeFileSync(`${SHOTS}/manifest.json`, `${JSON.stringify(manifest, null, 2)}\n`)
}
await finish()
