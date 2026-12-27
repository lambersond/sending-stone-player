// Dishes from the Magical Recipe Book (module 0.38.0 and the app, its contract D§10), end to end, in
// the world of world-030.mjs: the cookbook's server posting each dish with a player's link code
// (cookbook-post.mjs, synthetic dishes only), the app keeping it and handing it to Foundry, the real
// module posting its card for the Gamemaster, and the module's own applyDish and dismissDish, as the
// card's dialog calls them, serving it to the characters chosen; their effects, the effects' hooks,
// world time, the card's drawing and its deletion the module's harness's stand-ins
// (fvtt/dish-core.mjs). Ashlands, on dnd5e 5.3.3, has one campaign, Erebor, with dishes on. Alice
// plays Thorin Oakenshield at 1280 × 800 and on a phone at 390 × 844 (360 × 780 where said); Bob
// plays Vex at 768 × 1024; the Gamemaster, Alice's own campaign, at Thorin's page and on the
// campaigns page at 1280, 768, 390 and 360. Since round 0.39.0 (its contract §2.11) the player's
// Magical Recipe Book is a modal, opened by Configure Magical Cookbook in the sheet's cog, offered
// while the game takes dishes or the character has a link, read as the cog opens; the Biography tab
// draws none. In it: a link code made, shown once and wholly, copied, kept across a close, made
// again and revoked, by the player and by the Gamemaster; each dish's state as the module reports
// it, waiting, with the Gamemaster, eaten, set aside and removed; the cookbook's refusals, every one
// JSON and never cached; an unknown change listed on Foundry's card; enricher syntax made inert on
// the Effects tab; a link whose seat moved; the switch off, a revoke then, and back on; the
// Gamemaster's section and counts, on the campaign the address chooses; phones and both themes. A
// dish's card is whispered to the Gamemaster and the campaign's players, whose Foundry draws what
// became of it and no button, and reaches their app's chat as text; Foundry's card in each state as
// a stand-in chat log draws it with the module's styles. Since v0.44 the Gamemaster clears Erebor's
// chat in the app from its card: the dish's card goes from every player's chat, Foundry's
// untouched, and comes back to none once served; and Foundry's own Clear Chat Log empties the
// players' chat too, removing a dish still waiting. DND5E6=1: dnd5e 6.0.5, dishes off with the
// switch on. SKEW=037 with MODULE=module-0.37.0: no dishes at all, and a dish queued by hand never
// handed over. Synthetic characters only. Run with --import ./fvtt/unref-timers.mjs --import
// ./fvtt/dnd5e-register.mjs. Screenshots to SHOTS.
// The cookbook's server first: it keeps Node's own fetch, which the Foundry stand-ins replace.
import { dishBody, linkCode, postDish, postRaw } from './cookbook-post.mjs'
import { mkdirSync } from 'node:fs'
import { JSDOM } from 'jsdom'
import {
  BOB, DND5E6, MODULE, SHOTS, SKEW037, VARIANT, W, browse, browser, call, character, check, finish, foundryWorld,
  lastHello, launch, newCampaign, note, part, posted, postsOf, same, sameJson, settled, shoot, shootBoth, sideways, sql,
  startFetching, startModule, stopFetching, theme, until, wait,
} from './world-030.mjs'

const GAME = 'https://ashlands-cookbook.forge-vtt.com'
const ADDRESS = 'ashlands-cookbook.forge-vtt.com'
const SECRET = 'erebor-cookbook-38'
const TITLE = 'Erebor'
const NEW = !SKEW037
/** Dishes taken: module 0.38.0 under dnd5e 5. */
const TAKING = NEW && !DND5E6
await launch(GAME)
const { id: A, invite } = await newCampaign({ title: TITLE, address: ADDRESS, secret: SECRET })
await foundryWorld()
// A checkout's module.json says 0.1.0, which the Gamemaster's card reads as before dishes: the
// version the release would stamp (round 0.38.0 D§10.1). Changed on purpose (round 0.39.0 §2.11):
// 0.39.0, since the card says players see a dish's card only from that version (0.38.x: GM only).
game.modules.get('sending-stone').version = SKEW037 ? '0.37.0' : '0.39.0'

// The module's harness's stand-ins for what a dish needs: the current checkout's under every
// variant, module 0.37.0's included, which loads none of the module's dish code.
const D = await import('./fvtt/dish-core.mjs')
D.installDishCore()
const notices = []
ui.notifications.error = (message, options) => notices.push({ message, options })
// Foundry's enricher, as far as an inline roll goes (as the module's fvtt/texts.mjs draws one): a
// `[[/r formula]]` that reaches it whole becomes a roll waiting to be rolled, which the module makes a
// roll to click in the app. World-030's hands HTML on as it is.
const INLINE_ROLL = formula => `<a class="inline-roll roll" data-mode="roll" data-flavor="" data-formula="${formula}"><i class="fas fa-dice-d20"></i>${formula}</a>`
{
  const editor = foundry.applications.ux.TextEditor.implementation
  const enrich = editor.enrichHTML.bind(editor)
  editor.enrichHTML = async (html, options) => String(await enrich(html, options) ?? '').replace(/\[\[\/r ([^\]]+)\]\]/g, (match, formula) => INLINE_ROLL(formula))
}

// ---- The world: Thorin, with a charm whose roll is whole, and Vex ----
const thorin = character({ id: 'thorin', name: 'Thorin Oakenshield', owners: ['alice'], mods: { str: 3, con: 2, wis: 1 }, hp: { value: 30, max: 40, temp: 0 } }, { ac: 16, items: [] })
thorin.system.details = { level: 5 }
const vex = character({ id: 'vex', name: 'Vex', owners: ['bob'], mods: { dex: 3, wis: 2 }, hp: { value: 20, max: 30, temp: 0 } }, { ac: 14, items: [] })
vex.system.details = { level: 5 }
D.withDishes(thorin, { hp: { value: 30, max: 40 } })
D.withDishes(vex, { hp: { value: 20, max: 30 } })
thorin.effects.push({
  documentName: 'ActiveEffect', id: 'charm', _id: 'charm', parent: thorin, name: 'Lucky Charm', origin: null, disabled: false,
  isSuppressed: false, isTemporary: true, transfer: false, statuses: new Set(), duration: {}, system: {}, img: 'icons/charm.webp',
  description: '<p>Roll [[/r 1d4]] for luck.</p>',
})
game.users.get('alice').character = thorin
game.users.get('bob').character = vex
const campaign = changes => ({ id: 'erebor', title: TITLE, characters: ['thorin', 'vex'], groups: [], rolls: false, dishes: true, ...changes })
await startModule({ campaigns: [campaign()], secrets: { erebor: SECRET } })
await settled()
// The module's own, the instance its scripts loaded: as the card's dialog calls them.
const cards = TAKING ? await import(`${MODULE}/scripts/dish-card.mjs`) : null

// ---- What's kept, posted and handed over ----
const hello = () => lastHello('erebor')
const enabled = () => sql(`select "dishesEnabled", array_to_string("dishVersions", ',') from campaign where id = '${A}'`)
const rowOf = id => JSON.parse(sql(`select coalesce((select row_to_json(d)::text from (select id, status, reason, "messageId", attempts, "appliedTo", rolled, payload, "linkId" from cookbook_dish where id = '${id}') d), 'null')`))
const linkRow = () => sql(`select coalesce((select id from cookbook_link where "characterId" = 'sheet-thorin'), '')`)
/** Every command the app handed the module, as its answers to the module's fetches said them. */
const handed = () => postsOf('fetch').filter(p => p.url.endsWith('/api/bridge/commands') && p.status === 200)
  .flatMap(p => { try { return JSON.parse(p.body).commands ?? [] } catch { return [] } })
const fetchesAnswered = () => postsOf('fetch').filter(p => p.url.endsWith('/api/bridge/commands')).length
/** Foundry's dish cards, in order, and one by its row in the app. */
const dishCards = () => [...W.messages.values()].filter(m => m.flags?.['sending-stone']?.dish)
const cardFor = id => dishCards().find(m => m.flags['sending-stone'].dish.command === `dish-${id}`)
/** Until the module has posted a row's card and the app holds it as delivered: the card. */
async function delivered(id, what) {
  await until(() => rowOf(id)?.status === 'delivered', `${what} to be delivered`, 30_000)
  return cardFor(id)
}
/** The dishes through a link in the last minute, as the app counts them for its limit of 5. */
const lastMinute = link => Number(sql(`select count(*) from cookbook_dish where "linkId" = '${link}' and "createdAt" > now() - interval '60 seconds'`))
/** Until a link has room under its limit of 5 dishes a minute. */
const room = (link, under = 5) => until(() => lastMinute(link) < under, 'room under the limit of 5 dishes a minute', 75_000)
/** Every answer the cookbook was given, for what each must carry. */
const answers = []
const post = async (code, body) => { const answer = await postDish(code, body); answers.push(answer); return answer }
const raw = async options => { const answer = await postRaw(options); answers.push(answer); return answer }

// ---- The app's words ----
const UNKNOWN_CODE = 'Sending Stone doesn’t know this link code. Make a new one on your character’s page in Sending Stone and link again.'
const MOVED = 'This link code is for a character you no longer play in Sending Stone. Make a new one and link again.'
const OFF_WORDS = 'Your Gamemaster hasn’t turned on dishes from the Magical Recipe Book for this game.'
const NOT_TAKING = 'Your Gamemaster’s game isn’t taking dishes right now.'
const COPY_NOW = 'Copy it now: Sending Stone keeps only a check of it, so it can’t be shown again. In the Magical Recipe Book, open this character’s menu and choose Link Sending Stone, or Sending Stone Link if it’s linked already. Paste it there.'
// Changed on purpose (round 0.39.0 §2.11): a dish's card is the campaign's players' to read too.
const GM_ON = 'On in Foundry. Players send dishes from the Magical Recipe Book, and each reaches your game as a card its players see too; you choose who ate it.'
const GM_BEFORE = 'Your Sending Stone module doesn’t take dishes yet. Version 0.38.0 or later does.'
const GM_SYSTEM = 'Off. Dishes need dnd5e 5.x in Foundry for now.'
const GM_OFF = 'Off. To take dishes, tick Dishes from the Magical Recipe Book on the campaign’s Player actions tab in Sending Stone’s settings in Foundry.'
const flat = text => String(text ?? '').replace(/\s+/g, ' ').trim()

// ---- The pages and their parts ----
sql(`insert into "character" (id, name, "gameUrl", "campaignTitle", "campaignId", "actorId", "userId", "updatedAt")
  values ('sheet-thorin', 'Thorin Oakenshield', '${GAME}', '${TITLE}', '${A}', 'thorin', 'e2e-user', now())`)
const desk = await browse({ width: 1280, height: 800, path: '/characters/sheet-thorin', toasts: false })
await desk.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })
// Changed on purpose (round 0.39.0 §2.11): the player's Magical Recipe Book is a modal, opened by
// Configure Magical Cookbook in the sheet's cog, which reads it as it opens; every part of it is read
// inside the modal. The Biography tab draws none.
const COG_ITEM = 'Configure Magical Cookbook'
/** The sheet's cog, its own Settings button, and the item in its settings that opens the modal. */
const cogOf = who => who.page.getByRole('button', { name: 'Settings', exact: true }).first()
const cogItem = who => who.page.getByRole('button', { name: COG_ITEM, exact: true })
/** The modal, by its title. */
const cardOf = who => who.page.getByRole('dialog', { name: 'Magical Recipe Book', exact: true })
const opened = async who => (await cardOf(who).count()) > 0 && cardOf(who).isVisible()
/** A read of the player's book, as the page makes one. */
const isRead = response => /\/api\/characters\/[^/]+\/cookbook(\?|$)/.test(new URL(response.url()).pathname + new URL(response.url()).search)
  && response.request().method() === 'GET'
/** The sheet in view, on a page that shows the table's panes one at a time. */
async function sheetShown(who) {
  if (await who.nav.isVisible()) await who.character()
}
/** The cog's settings opened, as a tap on it does: the book read again as they open. */
async function openCog(who) {
  await sheetShown(who)
  if ((await cogOf(who).getAttribute('aria-expanded')) !== 'true') await cogOf(who).click()
}
async function closeCog(who) {
  if ((await cogOf(who).getAttribute('aria-expanded')) === 'true') await cogOf(who).click()
}
/**
 * What the cog offers once the read its opening makes has come back: whether Configure Magical
 * Cookbook is among its settings. Left open.
 */
async function cogOffers(who) {
  await closeCog(who)
  await sheetShown(who)
  const read = who.page.waitForResponse(isRead, { timeout: 15_000 })
  await cogOf(who).click()
  await read
  await wait(500)
  return (await cogItem(who).count()) > 0
}
/** The modal, opened from the cog where it isn't open already. */
async function cookbook(who) {
  if (await opened(who)) return cardOf(who)
  await openCog(who)
  await cogItem(who).waitFor({ timeout: 15_000 })
  await cogItem(who).click()
  await cardOf(who).waitFor({ timeout: 10_000 })
  return cardOf(who)
}
/** The modal closed by its own Close, where it's open. */
async function closeCookbook(who) {
  if (await opened(who)) {
    await cardOf(who).getByRole('button', { name: 'Close', exact: true }).first().click()
    await cardOf(who).waitFor({ state: 'hidden', timeout: 5_000 })
  }
}
/** The table's chat shown: its tab beside the sheet on a wide page, else its pane. */
async function showChat(who) {
  if (await who.nav.isVisible()) await who.chat()
  else await who.page.getByRole('tab', { name: /^Chat/ }).click()
}
/** The table's chat, shown, once it holds a message. */
async function chatOf(who) {
  await showChat(who)
  await who.log.waitFor({ timeout: 15_000 })
  return who.log
}
/** New (v0.44 item 8): the chat's empty state once it's cleared, its heading; and its words. */
const clearedOf = who => who.page.getByRole('heading', { name: 'Chat cleared', exact: true })
const clearedWords = async who => flat(await clearedOf(who).locator('xpath=following-sibling::div[1]').textContent())
const CLEARED_WORDS = /^The chat was cleared at .+\. Chat and rolls from the table appear here as they happen\.$/
/** The page's next answer to its table's poll. */
const tablePolled = who => who.page.waitForResponse(response => response.request().method() === 'GET'
  && /\/api\/characters\/[^/]+\/table$/.test(new URL(response.url()).pathname), { timeout: 45_000 })
/** Whether a page's chat lists an item with these words. */
const listing = async (who, words) => (await who.log.getByRole('listitem').filter({ hasText: words }).count()) > 0
/** The app's chat rows for Erebor: all of them, or one message's. */
const chatRows = messageId => Number(sql(`select count(*) from chat_message where "campaignId" = '${A}'${messageId ? ` and "messageId" = '${messageId}'` : ''}`))
/** What has focus: its name. */
const focusedName = who => who.page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent.trim() ?? null)
const journalOf = who => who.page.getByRole('region', { name: 'Journal', exact: true })
/** The card's dishes, newest first: each its recipe, its chip and what became of it. */
const shown = who => cardOf(who).getByRole('list', { name: 'Dishes sent' }).locator(':scope > li').evaluateAll(lis => lis.map(li => {
  const [head, state] = li.querySelectorAll(':scope > span')
  return { recipe: head?.children[0]?.textContent ?? null, chip: head?.children[1]?.textContent ?? null, state: state?.textContent ?? null }
}))
/** Until the newest dish in a page's modal reads so: opened, as it reads while it's open. */
const newestSays = (who, recipe, state, what) => until(async () => {
  await cookbook(who)
  const [first] = await shown(who)
  return first?.recipe === recipe && first.state === state
}, what, 30_000)
/** The Biography tab, and the journal's card on it, drawn. */
async function biography(who) {
  await sheetShown(who)
  await who.tab('Biography')
  await journalOf(who).waitFor({ timeout: 15_000 })
}
/** The regions on the Biography tab, by name, in order. */
const regionsOf = who => who.page.getByRole('tabpanel').first().evaluate(panel => [...panel.querySelectorAll('section[aria-labelledby]')]
  .map(section => document.getElementById(section.getAttribute('aria-labelledby'))?.textContent.trim()))
/** The code just made: its block's words, the code, whether it's wholly shown, and on how many lines. */
const freshOf = who => cardOf(who).getByRole('status').evaluate(block => {
  const code = block.querySelector('code')
  const style = getComputedStyle(code)
  const lines = Math.round(code.getBoundingClientRect().height / parseFloat(style.lineHeight))
  return {
    words: block.querySelector('p')?.textContent ?? '', code: code.textContent, whole: code.scrollWidth <= code.clientWidth,
    ellipsis: style.textOverflow === 'ellipsis', lines,
    copy: [...block.querySelectorAll('button')].map(b => b.getAttribute('aria-label') ?? b.textContent.trim()),
  }
})
/** Every button in the modal, by its name, and how tall it is: its header's Close aside. */
const buttonsOf = who => cardOf(who).locator('button').evaluateAll(buttons => buttons.filter(b => b.checkVisibility() && !b.closest('header'))
  .map(b => ({ name: b.getAttribute('aria-label') ?? b.textContent.trim(), height: b.getBoundingClientRect().height })))
/** The linked line, as read. */
const linkedLine = who => cardOf(who).getByText(/^Linked with a code ending /).textContent().then(flat)
/** Make a link code on the card: the code shown, as read from its field. */
async function makeCode(who) {
  await cardOf(who).getByRole('button', { name: 'Make a link code', exact: true }).click()
  await cardOf(who).getByRole('status').waitFor({ timeout: 15_000 })
  return (await cardOf(who).getByRole('status').locator('code').textContent()).trim()
}
const done = who => cardOf(who).getByRole('button', { name: 'Done', exact: true }).click()
/** A confirm dialog, named by its title, and its button. */
const confirmIn = (who, title, label) => who.page.getByRole('dialog', { name: title, exact: true }).getByRole('button', { name: label, exact: true })

// The Gamemaster's campaign, its roster and its section on dishes. Changed on purpose (round 0.39.0
// §4.8): the campaign chosen in the address, which shows it on a phone in the list's place, and
// stays chosen across a reload.
const GM_PAGE = `/campaigns?campaign=${A}`
/** Round 0.39.0's pictures, beside the others, whatever folder a run's SHOTS is. */
const SHOTS_039 = SHOTS && `${SHOTS.replace(/\/[^/]*\/?$/, '')}/shots-039`
if (SHOTS_039) mkdirSync(SHOTS_039, { recursive: true })
const gmCard = who => who.page.getByRole('article', { name: TITLE })
const gmSection = who => gmCard(who).locator('section').filter({ has: who.page.getByRole('heading', { name: 'Cookbook dishes', exact: true }) })
const gmLines = async who => (await gmSection(who).locator('p').allTextContents()).map(flat)
/** New (v0.44 item 8): the card's Chat section, and its line. */
const gmChat = who => gmCard(who).locator('section').filter({ has: who.page.getByRole('heading', { name: 'Chat', exact: true }) })
const gmChatLine = async who => flat(await gmChat(who).locator('p').first().textContent())
const thorinRow = who => gmCard(who).getByRole('listitem').filter({ hasText: 'Thorin Oakenshield' }).first()
const gmReload = async who => { await who.page.reload(); await gmSection(who).waitFor({ timeout: 15_000 }) }

// Foundry's card, drawn as a Gamemaster's client or a player's draws it, with jsdom's document as
// the page's, as alone-e2e draws a badge; and as a stand-in chat log shows it, the module's own
// stylesheet and icons served under modules/sending-stone/, at three widths in both themes.
async function drawn(message, { asGm = true } = {}) {
  const dom = new JSDOM('')
  const held = { document: globalThis.document, HTMLElement: globalThis.HTMLElement }
  Object.assign(globalThis, { document: dom.window.document, HTMLElement: dom.window.HTMLElement })
  try {
    return await D.renderCard(message, { asGm })
  } finally {
    Object.assign(globalThis, held)
  }
}
const controlsOf = html => [...html.querySelectorAll('.sending-stone-dish-actions > *')].map(el => flat(el.textContent))
const FOUNDRY = 'https://foundry-chat.test'
const CHAT = html => `<!doctype html><html><head><meta charset="utf-8"><title>Chat</title>
<link rel="stylesheet" href="/modules/sending-stone/styles/sending-stone.css">
<style>
  body { margin: 0; font: 14px/1.4 "Signika", system-ui, sans-serif; min-height: 100vh; }
  body.theme-dark { background: #0b0a13; color: #efe6d8; --color-text-primary: #efe6d8; }
  body.theme-light { background: #c9c7b8; color: #191813; --color-text-primary: #191813; }
  #sidebar { margin-left: auto; width: min(300px, 100vw); box-sizing: border-box; padding: 8px; }
  #chat-log { list-style: none; margin: 0; padding: 0; }
  .chat-message { padding: 6px 8px; border-radius: 6px; }
  .theme-dark .chat-message { background: #23212d; border: 1px solid #4b4a44; }
  .theme-light .chat-message { background: #ece9dd; border: 1px solid #a8a596; }
  .message-header { display: flex; justify-content: space-between; font-size: 12px; opacity: .8; }
  .chat-message h3 { font-size: 16px; }
  .chat-message .hint { font-size: 12px; opacity: .8; }
  .chat-message button { font: inherit; padding: 4px 8px; border-radius: 4px; border: 1px solid currentColor; background: transparent; color: inherit; }
</style></head><body class="theme-light"><aside id="sidebar"><ol id="chat-log">${html}</ol></aside></body></html>`
async function foundryShots(name, message, { asGm = true } = {}) {
  if (!SHOTS) return
  const html = (await drawn(message, { asGm })).outerHTML
  for (const width of [390, 768, 1280]) {
    const view = await browser.newContext({ viewport: { width, height: 900 } })
    await view.route(`${FOUNDRY}/**`, route => {
      const path = new URL(route.request().url()).pathname
      if (path === '/chat') return route.fulfill({ contentType: 'text/html', body: CHAT(html) })
      if (path.startsWith('/modules/sending-stone/')) return route.fulfill({ path: `${MODULE}/${path.slice('/modules/sending-stone/'.length)}` })
      return route.fulfill({ status: 404, body: '' })
    })
    const page = await view.newPage()
    await page.goto(`${FOUNDRY}/chat`)
    for (const scheme of ['light', 'dark']) {
      await page.evaluate(s => { document.body.className = `theme-${s}` }, scheme)
      await page.waitForTimeout(150)
      await page.locator('#chat-log > li').screenshot({ path: `${SHOTS}/foundry-dish-${name}-${width}-${scheme}${VARIANT}.png` })
    }
    await view.close()
  }
}

// =================================================================================================
// Module 0.37.0, and dnd5e 6.0.5: no dishes
// =================================================================================================
if (!TAKING) {
  part(SKEW037 ? 'module 0.37.0: no dishes' : 'dnd5e 6.0.5: dishes off')
  const features = hello().data.features ?? {}
  if (SKEW037) {
    check(!('dishes' in features), `module 0.37.0's hello says nothing of dishes (${JSON.stringify(Object.keys(features))})`)
  } else {
    // Changed on purpose (round 0.39.0 §1.11): a player's own effects follow dishes.
    // Changed on purpose (round 0.40.0 §10.4): and Wild Shape follows effects.
    // Changed on purpose (v0.44): and hit points set from the app follow Wild Shape (module 0.44.0).
    // Changed on purpose (item 58): and other creatures' health follows coins (module 0.50.0).
    check(same(features.dishes, { enabled: false, kinds: [], reason: 'system', versions: [] }) && same(Object.keys(features).slice(-7), ['favorites', 'dishes', 'effects', 'wildShape', 'hitPoints', 'coins', 'health']),
      `under dnd5e 6.0.5, with the switch on, the hello says dishes are off for the system, after favorites, before effects, Wild Shape and hit points (${JSON.stringify({ dishes: features.dishes, keys: Object.keys(features) })})`)
  }
  await wait(3000)
  check(enabled() === 'f|', `the app keeps dishes off, with no versions (${enabled()})`)
  // Changed on purpose (round 0.39.0 §2.11): Alice's cog, read as it opens, offers no Magical Recipe
  // Book; nor does her Biography tab.
  const offered = await cogOffers(desk)
  await closeCog(desk)
  check(!offered, `with dishes off and no link, Alice's cog, read as it opens, offers no ${COG_ITEM}`)
  await biography(desk)
  check(same((await regionsOf(desk)).slice(0, 1), ['Journal']) && !(await regionsOf(desk)).includes('Magical Recipe Book'),
    `and her Biography tab draws no Magical Recipe Book (${JSON.stringify(await regionsOf(desk))})`)
  const code = await linkCode('sheet-thorin', A, 'thorin')
  const refused = await post(code, dishBody({ recipe: 'Ember Skewers' }))
  check(refused.status === 409 && refused.body?.reason === 'off' && refused.words === OFF_WORDS,
    `a dish through a link made by hand is refused 409 off, the cookbook telling its player "${refused.words}"`)
  await until(() => cogOffers(desk), `her cog to offer ${COG_ITEM}, once linked`, 30_000)
  await cookbook(desk)
  const said = flat(await cardOf(desk).textContent())
  check(said.includes(`Linked with a code ending …${code.slice(-4)}`) && said.includes(NOT_TAKING) && said.includes('No dishes sent yet.'),
    `linked, her cog offers ${COG_ITEM}, whose modal says so and that the game isn't taking dishes right now: "${said}"`)
  await closeCookbook(desk)
  const gm = await browse({ width: 1280, height: 800, path: GM_PAGE, toasts: false })
  await gmSection(gm).waitFor({ timeout: 15_000 })
  const lines = await gmLines(gm)
  check(same(lines, [SKEW037 ? GM_BEFORE : GM_SYSTEM]), `the Gamemaster's card says "${lines.join(' / ')}"`)
  await shootBoth(gm, 'cookbook-gm', gmSection(gm))
  if (SKEW037) {
    // A dish queued by hand, as one from before a downgrade: module 0.37.0 is never handed it.
    sql(`insert into cookbook_dish (id, "campaignId", "characterId", "actorId", "dishId", version, recipe, outcome, payload, "updatedAt")
      values ('e2equeued037', '${A}', 'sheet-thorin', 'thorin', 'cme2equeued037', 1, 'Ember Skewers', 'boon', '${JSON.stringify(dishBody({ id: 'cme2equeued037' })).replaceAll("'", "''")}', now())`)
    const from = fetchesAnswered()
    await until(() => fetchesAnswered() >= from + 2, 'two more of the module\'s fetches answered', 120_000)
    const row = rowOf('e2equeued037')
    check(!handed().some(command => command.kind === 'dish') && row.status === 'queued' && row.attempts === 0,
      `module 0.37.0 still fetches, and no answer hands it a dish: the row stays queued, never tried (${JSON.stringify({ fetches: fetchesAnswered() - from, status: row.status, attempts: row.attempts })})`)
  } else {
    await wait(3000)
    check(!handed().some(command => command.kind === 'dish'), 'and nothing is ever handed over as a dish')
  }
  check(answers.every(a => a.headers.get('cache-control') === 'no-store' && !a.headers.get('access-control-allow-origin') && a.status !== 404),
    'every answer the cookbook was given is never cached, has no CORS header, and none is a 404')
  await finish()
}

// =================================================================================================
// 1. The hello and the answer
// =================================================================================================
part('1. the hello and the answer')
{
  const features = hello().data.features
  // Changed on purpose (round 0.39.0 §1.11): a player's own effects follow dishes.
  // Changed on purpose (round 0.40.0 §10.4): and Wild Shape follows effects.
  // Changed on purpose (v0.44): and hit points set from the app follow Wild Shape (module 0.44.0).
  // Changed on purpose (items 67 and 68): and coins follow hit points (module 0.49.0), here and above.
  // Changed on purpose (item 58): and other creatures' health follows coins (module 0.50.0), here and above.
  check(same(features.dishes, { enabled: true, kinds: ['dish'], reason: null, versions: [1] })
    && same(Object.keys(features), ['rolls', 'transfers', 'removals', 'notes', 'companions', 'favorites', 'dishes', 'effects', 'wildShape', 'hitPoints', 'coins', 'health']),
  `the hello takes dishes, by the campaign's switch, version 1, after favorites, before effects and Wild Shape (${JSON.stringify({ dishes: features.dishes, keys: Object.keys(features) })})`)
  check(JSON.parse(hello().body ?? '{}').features?.dishes === 1, `the app answers dishes: 1 (${hello().body})`)
  await until(() => enabled() === 't|1', 'the app to keep dishes on', 15_000)
  check(enabled() === 't|1', 'the campaign row keeps dishesEnabled on, and dishVersions {1}')
}

// =================================================================================================
// 2. Where the card is
// =================================================================================================
// Changed on purpose (round 0.39.0 §2.11): in the cog, as a modal; no longer on the Biography tab.
part('2. where it is')
await biography(desk)
{
  const regions = await regionsOf(desk)
  check(regions[0] === 'Journal' && !regions.includes('Magical Recipe Book') && await desk.page.getByRole('region', { name: 'Magical Recipe Book' }).count() === 0,
    `Alice's Biography tab draws no Magical Recipe Book, the journal's card first (${JSON.stringify(regions)})`)
}
await openCog(desk)
await cogItem(desk).waitFor({ timeout: 20_000 })
{
  const items = await desk.page.getByRole('dialog').filter({ has: cogItem(desk) }).locator('button, a').evaluateAll(all => all.map(el => el.textContent.replace(/\s+/g, ' ').trim()))
  // Changed on purpose (ROADMAP item 12, the owner's H1): the cog's Help group opens with "How to
  // use Sending Stone", before its links; help-e2e's part 3 pins the group's order.
  const help = items.indexOf('How to use Sending Stone')
  check(await cogItem(desk).getAttribute('aria-haspopup') === 'dialog' && help > 0 && items[help - 1] === COG_ITEM,
    `Alice's cog offers "${COG_ITEM}", last among its settings, before its Help group and its "How to use Sending Stone" (${JSON.stringify(items)})`)
  await cogItem(desk).click()
  await cardOf(desk).waitFor({ timeout: 10_000 })
  check(await cogOf(desk).getAttribute('aria-expanded') !== 'true' && await cardOf(desk).getByRole('button', { name: 'Make a link code', exact: true }).isVisible()
    && await cardOf(desk).getByRole('list', { name: 'Dishes sent' }).count() === 0,
    'pressed, the cog\'s settings close and the modal "Magical Recipe Book" opens, offering "Make a link code", no dishes listed')
  const words = flat(await cardOf(desk).locator('p').first().textContent())
  check(words === 'Send dishes you cook in the Magical Recipe Book to this game. Your Gamemaster chooses who ate them in Foundry.', `its words: "${words}"`)
  await closeCookbook(desk)
  check(await focusedName(desk) === 'Settings', `closed, focus is back on the cog's own Settings button (${await focusedName(desk)})`)
}
const bob = await browse({ width: 768, height: 1024, who: BOB, toasts: false })
await bob.page.goto(invite)
await bob.page.getByRole('radio', { name: /^Vex/ }).check()
await bob.page.getByRole('button', { name: 'Join as this character' }).click()
await bob.page.waitForURL(/\/characters\/[\w-]+$/)
await bob.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })
const BOB_SHEET = sql(`select id from "character" where "actorId" = 'vex' and "campaignId" = '${A}'`)
await cookbook(bob)
check(await cardOf(bob).getByRole('button', { name: 'Make a link code', exact: true }).isVisible(), `Bob's cog offers ${COG_ITEM} too, his own, offering him a code`)
await closeCookbook(bob)
{
  const gmSheet = await browse({ width: 1280, height: 800, path: `/campaigns/${A}/characters/thorin`, toasts: false })
  const reads = []
  gmSheet.page.on('request', request => { if (request.url().includes('/cookbook')) reads.push(request.url()) })
  await gmSheet.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })
  await biography(gmSheet)
  await openCog(gmSheet)
  await gmSheet.page.getByText('Help', { exact: true }).waitFor()
  await wait(3000)
  check(await cogItem(gmSheet).count() === 0 && await gmSheet.page.getByRole('region', { name: 'Magical Recipe Book' }).count() === 0 && reads.length === 0,
    `at Thorin's page as the Gamemaster, the cog offers no ${COG_ITEM}, the Biography tab draws none, and nothing reads one (${JSON.stringify({ regions: await regionsOf(gmSheet), reads })})`)
  await gmSheet.view.close()
}

// =================================================================================================
// 3. Making a code, on a phone
// =================================================================================================
part('3. making a code at 390')
const phone = await browse({ width: 390, height: 844, path: '/characters/sheet-thorin', toasts: false })
await phone.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })
// Changed on purpose (round 0.39.0 §2.11): inside the modal, which fills a phone's width.
await cookbook(phone)
await shootBoth(phone, 'cookbook-unlinked', () => cardOf(phone))
{
  const buttons = await buttonsOf(phone)
  const width = await cardOf(phone).evaluate(dialog => dialog.getBoundingClientRect().width)
  check(buttons.length === 1 && buttons.every(b => b.height >= 44) && width === 390,
    `unlinked, its one button is at least 44 px tall, the modal as wide as the phone (${JSON.stringify({ buttons, width })})`)
}
const code = await makeCode(phone)
{
  const fresh = await freshOf(phone)
  check(flat(fresh.words) === COPY_NOW, `the code's block says: "${flat(fresh.words)}"`)
  check(/^sscb_[A-Za-z0-9_-]{43}$/.test(fresh.code) && fresh.code.length === 48 && fresh.whole && !fresh.ellipsis && fresh.lines >= 2,
    `the 48-character code is shown whole, wrapped over ${fresh.lines} lines at 390, never cut (${JSON.stringify({ ...fresh, words: undefined })})`)
  check(fresh.copy.includes('Copy link code') && fresh.copy.includes('Done'), `beside it "Copy link code", and "Done" (${JSON.stringify(fresh.copy)})`)
  check(Boolean(sql(`select 1 from cookbook_link where "characterId" = 'sheet-thorin' and "codeHash" = encode(sha256('${code}'::bytea), 'hex') and hint = '${code.slice(-4)}'`)),
    'the app keeps only its hash, and its last four characters')
  await until(async () => (await buttonsOf(phone)).some(b => b.name === 'Make a new code'), 'the card to say it is linked', 15_000)
  const buttons = await buttonsOf(phone)
  check(buttons.every(b => b.height >= 44), `every button in the modal is at least 44 px tall (${JSON.stringify(buttons)})`)
  await shootBoth(phone, 'cookbook-code', () => cardOf(phone))
  await shootBoth(phone, 'cookbook-modal', undefined, SHOTS_039)
}
// Changed on purpose (round 0.39.0 §2.11): closed with Escape and opened again, the code is still shown.
await phone.page.keyboard.press('Escape')
await cardOf(phone).waitFor({ state: 'hidden', timeout: 5_000 })
check(await focusedName(phone) === 'Settings', `Escape closes the modal, focus back on the cog (${await focusedName(phone)})`)
await cookbook(phone)
await cardOf(phone).getByRole('status').waitFor({ timeout: 10_000 })
check((await freshOf(phone)).code === code, 'opened again from the cog, the code is still shown')
await done(phone)
await until(async () => (await cardOf(phone).getByRole('status').count()) === 0, 'the code to go', 5_000)
await until(async () => (await linkedLine(phone)) === `Linked with a code ending …${code.slice(-4)}, made just now · not used yet`, 'the linked line', 10_000).catch(() => {})
{
  const line = await linkedLine(phone)
  const focused = await phone.page.evaluate(() => document.activeElement?.textContent.trim())
  check(line === `Linked with a code ending …${code.slice(-4)}, made just now · not used yet` && focused === 'Make a new code',
    `Done: "${line}", and the focus on "${focused}", in the modal`)
}
await closeCookbook(phone)

// =================================================================================================
// 4-6. A dish, a repeat, and delivered
// =================================================================================================
part('4. a dish')
const LINK = linkRow()
const ember = dishBody({ recipe: 'Ember Skewers' })
const first = await post(code, ember)
check(first.status === 202 && same(Object.keys(first.body ?? {}), ['id', 'status']) && first.body.status === 'queued' && first.words === null,
  `the cookbook's post of Ember Skewers: ${first.status} ${JSON.stringify(first.body)}, nothing for its player to read`)
const EMBER = first.body.id

part('5. a repeat')
{
  const again = await post(code, { ...ember, effect: { ...ember.effect, changes: [{ type: 'maxHitPoints', value: 9, formula: '3+1d6' }, ember.effect.changes[1]] } })
  const value = sql(`select payload->'effect'->'changes'->0->>'value' from cookbook_dish where id = '${EMBER}'`)
  check(again.status === 200 && again.body?.id === EMBER && value === '7' && Number(sql(`select count(*) from cookbook_dish where "campaignId" = '${A}'`)) === 1,
    `posted again, its dice rolled again to 9: ${again.status}, the same id, the first body kept (${value}), one row`)
}

part('6. delivered')
const emberCard = await delivered(EMBER, 'Ember Skewers')
{
  const dishes = handed().filter(command => command.kind === 'dish')
  const flags = emberCard?.flags['sending-stone'].dish
  check(dishes.length === 1 && dishes[0].id === `dish-${EMBER}` && dishes[0].actorId === 'thorin' && sameJson(dishes[0].dish.body, ember),
    `the module was handed one dish, for Thorin, the body as sent (${JSON.stringify(dishes.map(c => c.id))})`)
  // Changed on purpose (round 0.39.0 §2.11): whispered to the campaign's players too.
  check(dishCards().length === 1 && same([...emberCard.whisper].sort(), ['alice', 'bob', 'gm']) && emberCard.author?.id === 'gm' && flags.state === 'waiting' && flags.app === EMBER && flags.campaignId === 'erebor',
    `and posted one card, whispered to the Gamemaster and the campaign's players, by the bridge's user, waiting (${JSON.stringify({ whisper: emberCard?.whisper, author: emberCard?.author?.id, state: flags?.state })})`)
  // The app records the result before it answers it, so its post is listed a moment after.
  await until(() => postsOf('command.result').some(p => p.data?.id === `dish-${EMBER}`), 'the dish\'s result as posted', 10_000)
  const result = postsOf('command.result').find(p => p.data?.id === `dish-${EMBER}`)?.data
  // Changed on purpose (round 0.39.0 §2.11): visible, as the cook's player reads it.
  check(result?.status === 'done' && result.visible === true && same(result.rolls, []) && same(result.dish, { card: emberCard.id, state: 'waiting' }) && rowOf(EMBER).messageId === emberCard.id,
    `its result: done, visible, its card waiting (${JSON.stringify(result)})`)
  const gmView = await drawn(emberCard)
  const playerView = await drawn(emberCard, { asGm: false })
  check(same(controlsOf(gmView), ['Apply…', 'Set aside']) && controlsOf(playerView).length === 0 && playerView.querySelectorAll('button').length === 0
    && gmView.querySelector('.sending-stone-dish-badge') && playerView.querySelector('.sending-stone-dish-badge') && flat(playerView.textContent).includes('Ember Skewers'),
    `drawn for a Gamemaster, the card offers ${JSON.stringify(controlsOf(gmView))} under its bowl badge; for a player, its text and badge, no button`)
  await foundryShots('waiting', emberCard)
  await foundryShots('player', emberCard, { asGm: false })
}
// New (round 0.39.0 §2.11, →Q9): the card reaches its readers' app chat as text, a whisper.
part('6b. the app\'s chat')
{
  const desktopChat = await chatOf(desk)
  const bobChat = await chatOf(bob)
  const said = {}
  for (const [name, log] of [['alice', desktopChat], ['bob', bobChat]]) {
    const item = log.getByRole('listitem').filter({ hasText: 'Ember Skewers Boon' })
    await item.first().waitFor({ timeout: 30_000 })
    said[name] = {
      text: flat(await item.first().textContent()), whisper: await item.first().getByText('Whisper', { exact: true }).count(),
      buttons: await item.first().locator('button').count(),
    }
  }
  check(Object.values(said).every(each => each.whisper === 1 && each.buttons === 0 && /Ember Skewers Boon Cooked by \S.* in the Magical Recipe Book/.test(each.text)),
    `within a poll, Alice's chat and Bob's hold the card as text, marked Whisper, its blocks apart, with no button (${JSON.stringify(said)})`)
  await shoot(desk, 'cookbook-chat', desktopChat.getByRole('listitem').filter({ hasText: 'Ember Skewers Boon' }).first())
}
await newestSays(desk, 'Ember Skewers', 'With your Gamemaster', 'Alice\'s card to say it\'s with her Gamemaster')
check(same((await shown(desk))[0], { recipe: 'Ember Skewers', chip: 'Boon', state: 'With your Gamemaster' }), 'within a poll, Alice\'s card: Ember Skewers, Boon, "With your Gamemaster"')

// New (v0.44 item 8): the Gamemaster clears Erebor's chat in the app, from its card on the
// campaigns page. The dish's card goes from every player's chat, while Foundry's still waits for
// her.
part('6c. the Gamemaster clears the chat')
{
  const gm = await browse({ width: 1280, height: 800, path: GM_PAGE, toasts: false })
  await gmChat(gm).waitFor({ timeout: 15_000 })
  const held = chatRows()
  const counted = held === 1
    ? '1 message in your players’ chat here. Clearing Foundry’s chat log clears it too.'
    : `${held} messages in your players’ chat here. Clearing Foundry’s chat log clears them too.`
  const line = await gmChatLine(gm)
  check(chatRows(emberCard.id) === 1 && line === counted, `Erebor's Chat section counts what the app holds, the dish's card among it: "${line}"`)
  await shootBoth(gm, 'cookbook-gm-chat', gmChat(gm))
  await gmChat(gm).getByRole('button', { name: 'Clear chat', exact: true }).click()
  const dialog = gm.page.getByRole('dialog', { name: `Clear ${TITLE}’s chat?`, exact: true })
  await dialog.waitFor()
  const opened = await focusedName(gm)
  await dialog.getByRole('button', { name: 'Clear chat', exact: true }).click()
  await gm.page.locator('[data-page-toast]').filter({ hasText: `${TITLE}’s chat cleared` }).waitFor({ timeout: 15_000 })
  await until(async () => /^No messages in your players’ chat here\. Last cleared .+\.$/.test(await gmChatLine(gm)), 'the Chat section to say when it was cleared', 15_000)
  const focused = await gm.page.evaluate(() => document.activeElement?.id ?? null)
  check(opened === 'Cancel' && focused === `campaign-${A}-chat` && await gmChat(gm).getByRole('button', { name: 'Clear chat' }).count() === 0
    && chatRows() === 0 && sql(`select "chatClearedAt" is not null from campaign where id = '${A}'`) === 't',
    `Clear chat: its dialog opens on Cancel (${opened}); then the toast "${TITLE}’s chat cleared", "${await gmChatLine(gm)}", no button, focus on the Chat heading (${focused}), and the app holds none of Erebor's chat`)
  await shootBoth(gm, 'cookbook-gm-chat-cleared', gmChat(gm))
  await gm.view.close()
  // Within a poll, Alice's chat and Bob's are empty, and say so.
  await closeCookbook(desk)
  for (const who of [desk, bob]) await showChat(who)
  await until(async () => (await clearedOf(desk).isVisible()) && (await clearedOf(bob).isVisible()), 'Alice\'s chat and Bob\'s to say "Chat cleared"', 45_000)
  const said = {}
  for (const [name, who] of [['alice', desk], ['bob', bob]]) said[name] = { words: await clearedWords(who), card: await listing(who, 'Ember Skewers') }
  check(Object.values(said).every(each => CLEARED_WORDS.test(each.words) && !each.card),
    `within a poll, Alice's chat and Bob's are empty, the dish's card gone: "Chat cleared" (${JSON.stringify(said)})`)
  await shoot(desk, 'cookbook-chat-cleared', clearedOf(desk).locator('xpath=..'))
  // Foundry's card is untouched: still waiting, its Apply… and Set aside offered.
  const controls = controlsOf(await drawn(cardFor(EMBER)))
  check(dishCards().length === 1 && cardFor(EMBER)?.flags['sending-stone'].dish.state === 'waiting' && same(controls, ['Apply…', 'Set aside']),
    `Foundry's card is untouched: one card, waiting, offering ${JSON.stringify(controls)} to its Gamemaster`)
}

// =================================================================================================
// 7. Applied
// =================================================================================================
part('7. applied')
{
  const served = await cards.applyDish(emberCard, ['thorin', 'vex'])
  check(same(served.map(s => s.name), ['Thorin Oakenshield', 'Vex']), `served to ${JSON.stringify(served.map(s => s.name))}`)
  await until(() => rowOf(EMBER).status === 'applied', 'the row to be applied', 20_000)
  const row = rowOf(EMBER)
  check(same(row.appliedTo?.map(c => c.name), ['Thorin Oakenshield', 'Vex']) && sameJson(row.rolled, [{ type: 'maxHitPoints', value: 7, formula: '3+1d6' }]),
    `the app keeps who ate it and what was rolled (${JSON.stringify({ appliedTo: row.appliedTo, rolled: row.rolled })})`)
  await newestSays(desk, 'Ember Skewers', 'Eaten by Thorin Oakenshield and Vex · Max HP +7 (3+1d6)', 'Alice\'s card to say who ate it')
  check(true, 'within a poll, Alice\'s card: "Eaten by Thorin Oakenshield and Vex · Max HP +7 (3+1d6)"')
  // New (v0.44 item 8): served, its card changes in Foundry, and the change reaches the app; posted
  // before the Gamemaster cleared the chat, it comes back to no one's, the players' tables polled
  // since.
  await until(() => postsOf('chat.message.updated').some(p => p.data?.message?.id === emberCard.id && p.status >= 200 && p.status < 300), 'the card\'s change to reach the app', 20_000)
  await Promise.all([tablePolled(desk), tablePolled(bob)])
  const back = { alice: await listing(desk, 'Ember Skewers'), bob: await listing(bob, 'Ember Skewers') }
  check(chatRows(emberCard.id) === 0 && !back.alice && !back.bob,
    `its card, changed in Foundry as it's served, comes back to neither Alice's chat nor Bob's, the app holding none of it (${JSON.stringify(back)})`)
  const gmView = await drawn(emberCard)
  check(same(controlsOf(gmView), ['Eaten by Thorin Oakenshield, Vex', 'Thorin Oakenshield regained 7 HP', 'Vex regained 7 HP', 'Apply to others…']),
    `Foundry's card, for a Gamemaster: ${JSON.stringify(controlsOf(gmView))}`)
  await foundryShots('applied', emberCard)
  // Changed on purpose (round 0.39.0 §2.11, →Q8): a player's Foundry draws what became of it, and no button.
  const playerView = await drawn(emberCard, { asGm: false })
  check(same(controlsOf(playerView), ['Eaten by Thorin Oakenshield, Vex', 'Thorin Oakenshield regained 7 HP', 'Vex regained 7 HP']) && playerView.querySelectorAll('button').length === 0,
    `Foundry's card, for a player: ${JSON.stringify(controlsOf(playerView))}, and no button`)
  await foundryShots('player-applied', emberCard, { asGm: false })
  await closeCookbook(desk)
  await desk.tab('Effects')
  const temporary = desk.page.getByRole('region', { name: 'Temporary Effects' })
  await until(async () => (await temporary.count()) > 0 && (await temporary.textContent()).includes('Ember Skewers (Boon)'), 'the effect on Thorin\'s Effects tab', 30_000)
  check(true, 'Thorin\'s Effects tab lists "Ember Skewers (Boon)"')
  const bobsCard = (await call(bob.page, `/api/characters/${BOB_SHEET}/cookbook`)).json
  await cookbook(bob)
  await cardOf(bob).getByRole('button', { name: 'Make a link code', exact: true }).waitFor()
  check(bobsCard?.dishes?.length === 0 && bobsCard.link === null && await cardOf(bob).getByRole('list', { name: 'Dishes sent' }).count() === 0,
    `Bob's modal shows no dishes, though Vex ate it: only the sender's shows a dish (${JSON.stringify(bobsCard)})`)
  await closeCookbook(bob)
}

// =================================================================================================
// 8-9. Set aside, and deleted
// =================================================================================================
part('8. set aside')
let porridgeCard
{
  const answer = await post(code, dishBody({ recipe: 'Plain Porridge' }))
  check(answer.status === 202, `Plain Porridge: ${answer.status}`)
  porridgeCard = await delivered(answer.body.id, 'Plain Porridge')
  check(same(controlsOf(await drawn(porridgeCard)), ['Who ate it…', 'Set aside']), 'a standard dish\'s card asks who ate it, or sets it aside')
  await foundryShots('standard', porridgeCard)
  await cards.dismissDish(porridgeCard)
  await until(() => rowOf(answer.body.id).status === 'dismissed', 'the row to be set aside', 20_000)
  check(rowOf(answer.body.id).reason === 'dismissed', 'the app keeps it dismissed, set aside')
  check(same(controlsOf(await drawn(porridgeCard)), ['Set aside by Gamemaster']) && same(controlsOf(await drawn(porridgeCard, { asGm: false })), ['Set aside by Gamemaster']),
    'Foundry\'s card: "Set aside by Gamemaster", for a player too')
  await foundryShots('dismissed', porridgeCard)
  await newestSays(desk, 'Plain Porridge', 'Set aside by your Gamemaster', 'Alice\'s card to say it was set aside')
  check(true, 'within a poll, Alice\'s card: Plain Porridge "Set aside by your Gamemaster"')
}
part('9. deleted')
{
  const answer = await post(code, dishBody({ recipe: 'Gloom Stew' }))
  check(answer.status === 202, `Gloom Stew: ${answer.status}`)
  const gloom = await delivered(answer.body.id, 'Gloom Stew')
  await D.deleteCards([gloom])
  await until(() => rowOf(answer.body.id).status === 'dismissed', 'the row to be dismissed', 20_000)
  check(rowOf(answer.body.id).reason === 'deleted' && !cardFor(answer.body.id), 'its card deleted in Foundry, the app keeps it dismissed, deleted')
  await newestSays(desk, 'Gloom Stew', 'Removed in Foundry', 'Alice\'s card to say it was removed')
  const list = await shown(desk)
  check(same(list, [
    { recipe: 'Gloom Stew', chip: 'Bane', state: 'Removed in Foundry' },
    { recipe: 'Plain Porridge', chip: 'Standard', state: 'Set aside by your Gamemaster' },
    { recipe: 'Ember Skewers', chip: 'Boon', state: 'Eaten by Thorin Oakenshield and Vex · Max HP +7 (3+1d6)' },
  ]), `within a poll, Alice's card lists her three dishes, newest first: ${JSON.stringify(list)}`)
  const line = await linkedLine(desk)
  check(/ · last dish (just now|\d+ minutes? ago)$/.test(line), `and its link was last used just now: "${line}"`)
}
// Her card, linked, with three dishes, at each width and in both themes.
const tablet = await browse({ width: 768, height: 1024, path: '/characters/sheet-thorin', toasts: false })
await tablet.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })
for (const who of [phone, tablet, desk]) {
  await cookbook(who)
  await until(async () => (await shown(who)).length === 3, `her three dishes at ${who.width}`, 30_000)
  await shootBoth(who, 'cookbook-card', () => cardOf(who))
  await shootBoth(who, 'cookbook-modal-dishes', undefined, SHOTS_039)
}
await tablet.view.close()

// New (v0.44 item 8): Foundry's own Clear Chat Log, as ever, empties Erebor's chat in the app too,
// and now marks when, as the Gamemaster's clear does; a dish still waiting goes with its card.
part('9b. Foundry\'s Clear Chat Log')
await room(LINK)
{
  const answer = await post(code, dishBody({ recipe: 'Plain Porridge' }))
  check(answer.status === 202, `Plain Porridge again: ${answer.status}`)
  const waiting = await delivered(answer.body.id, 'Plain Porridge again')
  await until(() => chatRows(waiting.id) === 1, 'the app to hold its card in Erebor\'s chat', 20_000)
  const marked = () => Number(sql(`select coalesce(extract(epoch from "chatClearedAt"), 0) from campaign where id = '${A}'`))
  const before = marked()
  const from = postsOf('chat.cleared').length
  await D.deleteCards([...W.messages.values()], { deleteAll: true })
  await until(() => postsOf('chat.cleared').slice(from).some(p => p.campaign === 'erebor' && p.status >= 200 && p.status < 300), 'Foundry\'s clear to reach the app', 20_000)
  await until(() => rowOf(answer.body.id).status === 'dismissed', 'the waiting dish to be dismissed', 20_000)
  check(dishCards().length === 0 && chatRows() === 0 && marked() > before && rowOf(answer.body.id).reason === 'deleted',
    `Foundry's Clear Chat Log: every card gone, the app holds none of Erebor's chat, marked cleared again, the waiting dish dismissed, deleted (${JSON.stringify({ before, after: marked() })})`)
  await closeCookbook(desk)
  for (const who of [desk, bob]) await showChat(who)
  await until(async () => (await clearedOf(desk).isVisible()) && (await clearedOf(bob).isVisible()), 'Alice\'s chat and Bob\'s to say "Chat cleared" again', 45_000)
  const said = { alice: await clearedWords(desk), bob: await clearedWords(bob) }
  check(Object.values(said).every(words => CLEARED_WORDS.test(words)), `within a poll, Alice's chat and Bob's are empty again: "Chat cleared" (${JSON.stringify(said)})`)
  await newestSays(desk, 'Plain Porridge', 'Removed in Foundry', 'Alice\'s card to say the waiting dish was removed')
  check(true, 'and Alice\'s card: Plain Porridge "Removed in Foundry"')
}

// =================================================================================================
// 10. Refusals
// =================================================================================================
part('10. refusals')
{
  const body = JSON.stringify(dishBody({ recipe: 'Gloom Stew' }))
  let answer = await raw({ text: body })
  check(answer.status === 401 && answer.body?.reason === 'noCode' && answer.words === UNKNOWN_CODE, `no code: ${answer.status} ${answer.body?.reason}, its player told "${answer.words}"`)
  answer = await raw({ code: 'sscb_short', text: body })
  check(answer.status === 401 && answer.body?.reason === 'noCode', `"sscb_short": ${answer.status} ${answer.body?.reason}`)
  answer = await raw({ code, type: 'text/plain', text: body })
  check(answer.status === 415 && answer.body?.reason === 'notJson' && answer.words === 'Sending Stone takes dishes as JSON.', `as text/plain: ${answer.status} ${answer.body?.reason}`)
  const large = JSON.stringify(dishBody({ recipe: 'Gloom Stew', message: 'x'.repeat(40_000) }))
  answer = await raw({ code, text: large })
  check(Buffer.byteLength(large) > 40_000 && answer.status === 413 && answer.body?.reason === 'tooLarge' && answer.body.limit === 32_768,
    `${Buffer.byteLength(large)} bytes: ${answer.status} ${answer.body?.reason}, limit ${answer.body?.limit}`)
  answer = await raw({ code, text: '{' })
  check(answer.status === 400 && answer.body?.reason === 'invalid' && answer.words === 'Sending Stone couldn’t read this dish (not JSON).', `"{": ${answer.status} ${answer.body?.reason}, "${answer.words}"`)
  answer = await post(code, { ...dishBody({ recipe: 'Gloom Stew' }), version: 2 })
  check(answer.status === 400 && answer.body?.reason === 'version' && answer.words === 'This dish comes from a newer Magical Recipe Book than Sending Stone reads.',
    `version 2: ${answer.status} ${answer.body?.reason}, "${answer.words}"`)
  answer = await post(code, dishBody({ recipe: 'Gloom Stew', changes: [{ type: '<img>', value: 1 }] }))
  check(answer.status === 400 && answer.body?.reason === 'invalid' && answer.body.field === 'effect.changes.0.type' && answer.words === 'Sending Stone couldn’t read this dish (effect.changes.0.type).',
    `a change of type "<img>": ${answer.status} ${answer.body?.reason}, field ${answer.body?.field}`)
  // Five within the minute, counted as the app counts them, then one more: room for all six first,
  // so that none of the earlier ones ages out of the minute meanwhile.
  await until(() => {
    const oldest = Number(sql(`select coalesce(extract(epoch from now() - min("createdAt")), 0) from cookbook_dish where "linkId" = '${LINK}' and "createdAt" > now() - interval '60 seconds'`))
    return oldest < 40
  }, 'the minute\'s oldest dish to be recent enough', 75_000)
  // As many as the suite's earlier dishes still within the minute leave room for, so one check
  // after them, which counts the same whatever the time. A refusal stops it, as it counts no dish,
  // and so does a fifth post, room enough from none.
  const statuses = []
  while (lastMinute(LINK) < 5 && statuses.length < 5 && statuses.every(status => status === 202)) {
    answer = await post(code, dishBody({ recipe: 'Gloom Stew' }))
    statuses.push(answer.status)
  }
  const sent = statuses.length
  check(lastMinute(LINK) === 5 && statuses.every(status => status === 202),
    `five dishes through the link within the minute, the ${sent} posted here each a 202 (${statuses.join(', ') || 'none'}; ${lastMinute(LINK)} counted)`)
  answer = await post(code, dishBody({ recipe: 'Gloom Stew' }))
  check(answer.status === 429 && answer.body?.reason === 'busy' && answer.headers.get('retry-after') === '60' && answer.words === 'That’s a lot of dishes at once. Wait a minute and send again.',
    `with five through the link in the last minute (${sent} of them here), the sixth: ${answer.status} ${answer.body?.reason}, Retry-After ${answer.headers.get('retry-after')}`)
  const options = await raw({ method: 'OPTIONS', type: null })
  check(!options.headers.get('access-control-allow-origin') && /\bPOST\b/.test(options.headers.get('allow') ?? '') && options.status < 300,
    `an OPTIONS: ${options.status}, Allow "${options.headers.get('allow')}", no Access-Control-Allow-Origin`)
  answers.pop()
  check(answers.length > 10 && answers.every(a => a.headers.get('cache-control') === 'no-store' && !a.headers.get('access-control-allow-origin') && a.status !== 404),
    `every one of the ${answers.length} answers so far is never cached, has no CORS header, and none is a 404`)
  check(answers.filter(a => a.status >= 400).every(a => typeof a.body?.message === 'string' && a.body.message.length < 200),
    'and every refusal\'s message is under 200 characters')
}

// =================================================================================================
// 11. An unknown kind
// =================================================================================================
part('11. an unknown kind')
await room(LINK)
{
  const body = dishBody({ recipe: 'Ember Skewers', changes: [...dishBody().effect.changes, { type: 'tempHitPoints', value: 5 }] })
  const answer = await post(code, body)
  check(answer.status === 202, `Ember Skewers with a change the app doesn't know, tempHitPoints: ${answer.status}`)
  const card = await delivered(answer.body.id, 'the unknown kind')
  check(sameJson(rowOf(answer.body.id).payload.effect.changes.at(-1), { type: 'tempHitPoints', value: 5 }), 'kept as sent')
  check(card.content.includes('Not applied automatically: tempHitPoints.'), 'its card in Foundry says "Not applied automatically: tempHitPoints."')
}

// =================================================================================================
// 12. Enricher strings
// =================================================================================================
part('12. enricher strings')
await room(LINK)
{
  // The stand-in's own proof: Thorin's charm, whose roll reaches it whole, is a roll to click.
  await closeCookbook(desk)
  await desk.tab('Effects')
  const temporary = desk.page.getByRole('region', { name: 'Temporary Effects' })
  const row = name => temporary.locator('li').filter({ hasText: name }).first()
  await row('Lucky Charm').locator('summary').click()
  await row('Lucky Charm').getByRole('button', { name: '1d4, roll it' }).waitFor({ timeout: 15_000 })
  check(true, 'a whole [[/r 1d4]] in an effect\'s description, enriched, is a roll to click on the Effects tab')
  const body = dishBody({ recipe: 'Ember Skewers', ingredients: [{ name: 'Emberroot', text: 'Gain 3+1d6 Maximum Hit Points; roll [[/r 1d20]] for luck.' }] })
  const answer = await post(code, body)
  check(answer.status === 202, `Ember Skewers with [[/r 1d20]] in an ingredient's text: ${answer.status}`)
  const card = await delivered(answer.body.id, 'the enricher dish')
  const served = await cards.applyDish(card, ['thorin'])
  check(served[0]?.replaced?.recipe === 'Ember Skewers' && thorin.effects.filter(e => e.getFlag?.('sending-stone', 'dish')).length === 1,
    `served to Thorin, it replaces his earlier dish (${JSON.stringify(served[0]?.replaced)}), one dish effect left`)
  let text = ''
  await until(async () => {
    const li = row('Ember Skewers (Boon)')
    if (!(await li.count())) return false
    if ((await li.locator('details').getAttribute('open')) === null) await li.locator('summary').click()
    text = await li.textContent()
    return text.includes('for luck')
  }, 'the new dish\'s description on the Effects tab', 30_000)
  const rolls = await row('Ember Skewers (Boon)').getByRole('button', { name: /roll it$/ }).count()
  check(text.includes('roll [​[/r 1d20]​] for luck') && rolls === 0,
    `his Effects tab shows it as text, the zero-width spaces in it, with no roll to click (${JSON.stringify(text.slice(text.indexOf('roll')))}, ${rolls} rolls)`)
}

// =================================================================================================
// 13-14. Revoke, and a new code
// =================================================================================================
part('13. revoke')
await cookbook(desk)
await cardOf(desk).getByRole('button', { name: 'Revoke', exact: true }).click()
await confirmIn(desk, 'Revoke this link code?', 'Revoke').click()
await cardOf(desk).getByRole('button', { name: 'Make a link code', exact: true }).waitFor({ timeout: 15_000 })
{
  const answer = await post(code, dishBody({ recipe: 'Gloom Stew' }))
  check(answer.status === 401 && answer.body?.reason === 'unlinked' && answer.words === UNKNOWN_CODE && linkRow() === '',
    `revoked on the card, the code is refused: ${answer.status} ${answer.body?.reason}; the card offers "Make a link code"`)
}
part('14. a new code')
{
  const a = await makeCode(desk)
  await done(desk)
  await cardOf(desk).getByRole('button', { name: 'Make a new code', exact: true }).click()
  await confirmIn(desk, 'Make a new link code?', 'Make a new code').click()
  await until(async () => (await cardOf(desk).getByRole('status').count()) > 0 && (await freshOf(desk)).code !== a, 'the new code', 15_000)
  const b = (await freshOf(desk)).code
  await done(desk)
  const old = await post(a, dishBody({ recipe: 'Gloom Stew' }))
  await room(linkRow())
  const fresh = await post(b, dishBody({ recipe: 'Ink Risotto' }))
  check(a !== b && old.status === 401 && old.body?.reason === 'unlinked' && fresh.status === 202,
    `Make a new code: the old code is refused ${old.status} ${old.body?.reason}, the new one taken ${fresh.status}`)
  await delivered(fresh.body.id, 'Ink Risotto')

  // ===============================================================================================
  // 15. The Gamemaster's revoke
  // ===============================================================================================
  part('15. the Gamemaster\'s revoke')
  const gmDesk = await browse({ width: 1280, height: 800, path: GM_PAGE, toasts: false })
  const gmTablet = await browse({ width: 768, height: 1024, path: GM_PAGE, toasts: false })
  const gmPhone = await browse({ width: 390, height: 844, path: GM_PAGE, toasts: false })
  for (const who of [gmDesk, gmTablet, gmPhone]) await gmSection(who).waitFor({ timeout: 15_000 })
  const LABEL = 'Revoke Alice Adventurer’s cookbook link for Thorin Oakenshield'
  check(await thorinRow(gmDesk).getByText('Cookbook linked', { exact: true }).isVisible() && await thorinRow(gmDesk).getByRole('button', { name: LABEL, exact: true }).isVisible()
    && await gmCard(gmDesk).getByRole('listitem').filter({ hasText: 'Vex' }).getByText('Cookbook linked').count() === 0,
  `the campaigns page lists "Cookbook linked" beside Alice's Thorin, with "${LABEL}", and nothing beside Bob's Vex`)
  for (const who of [gmPhone, gmTablet, gmDesk]) await shootBoth(who, 'cookbook-gm-roster', () => thorinRow(who))
  /** A roster row on a phone: how far it scrolls, what in it runs past it, and the page's own scroll sideways. */
  async function rowOnPhone(who, row) {
    const fit = await row.evaluate(li => {
      const box = li.getBoundingClientRect()
      const past = [...li.querySelectorAll('*')].filter(el => el.getBoundingClientRect().right > box.right + 0.5).map(el => `${el.tagName.toLowerCase()} ${flatText(el)}`)
      function flatText(el) { return (el.getAttribute('aria-label') ?? el.textContent).replace(/\s+/g, ' ').trim().slice(0, 40) }
      return { scroll: li.scrollWidth, client: li.clientWidth, past }
    })
    const page = await sideways(who.page)
    // What runs past the page's right edge, the outermost of each, should the page scroll sideways.
    const wide = page === 0 ? [] : await who.page.evaluate(() => {
      const edge = document.documentElement.clientWidth
      const over = [...document.body.querySelectorAll('*')].filter(el => el.getBoundingClientRect().right > edge + 0.5)
      return over.filter(el => ![...el.children].some(child => over.includes(child))).map(el => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} ${Math.round(el.getBoundingClientRect().right)}: ${(el.getAttribute('aria-label') ?? el.textContent).replace(/\s+/g, ' ').trim().slice(0, 50)}`)
    })
    return { ...fit, page, wide }
  }
  const fits = row => row.scroll <= row.client && row.past.length === 0 && row.page === 0
  {
    const row = await rowOnPhone(gmPhone, thorinRow(gmPhone))
    check(fits(row),
      `at 390, the row's chip and buttons wrap under its name: nothing runs past the row, and the page doesn't scroll sideways (${JSON.stringify(row)})`)
  }
  // A player's name of 29 characters beside the chip, at 390 and at 360: Bob's, renamed for this
  // check alone, his Vex linked by hand. The chip and buttons drop to a line of their own, the name
  // kept whole where it fits the row, and still nothing runs past a row.
  {
    const LONG = 'Bartholomew Underhill-Baggins'
    sql(`update "user" set name = '${LONG}' where id = 'e2e-bob'`)
    await linkCode(BOB_SHEET, A, 'vex')
    const vexRow = who => gmCard(who).getByRole('listitem').filter({ hasText: 'Vex' }).first()
    for (const [width, height] of [[390, 844], [360, 780]]) {
      await gmPhone.page.setViewportSize({ width, height })
      gmPhone.width = width
      await gmReload(gmPhone)
      await vexRow(gmPhone).getByText('Cookbook linked', { exact: true }).waitFor({ timeout: 15_000 })
      const rows = { thorin: await rowOnPhone(gmPhone, thorinRow(gmPhone)), vex: await rowOnPhone(gmPhone, vexRow(gmPhone)) }
      const named = flat(await vexRow(gmPhone).textContent()).includes(LONG)
      check(named && fits(rows.thorin) && fits(rows.vex),
        `at ${width}, "${LONG}" and its chip on Vex's row, and Alice's on Thorin's: nothing runs past either row, and the page doesn't scroll sideways (${JSON.stringify({ named, ...rows })})`)
    }
    await shootBoth(gmPhone, 'cookbook-gm-roster-long', () => thorinRow(gmPhone).locator('xpath=..'))
    sql(`delete from cookbook_link where "characterId" = '${BOB_SHEET}'`)
    sql(`update "user" set name = 'Bob' where id = 'e2e-bob'`)
    await gmPhone.page.setViewportSize({ width: 390, height: 844 })
    gmPhone.width = 390
    await gmReload(gmPhone)
  }
  await thorinRow(gmDesk).getByRole('button', { name: LABEL, exact: true }).click()
  const dialog = gmDesk.page.getByRole('dialog', { name: `${LABEL}?`, exact: true })
  await dialog.waitFor()
  const said = flat(await dialog.locator('p').first().textContent())
  check(said === `Dishes from Alice Adventurer’s Magical Recipe Book stop reaching ${TITLE} until they make a new link code.`, `its dialog: "${said}"`)
  await dialog.getByRole('button', { name: 'Revoke link', exact: true }).click()
  await until(async () => (await thorinRow(gmDesk).getByText('Cookbook linked', { exact: true }).count()) === 0, 'the chip to go', 15_000)
  const after = await post(b, dishBody({ recipe: 'Gloom Stew' }))
  check(after.status === 401 && after.body?.reason === 'unlinked' && linkRow() === '', `revoked by the Gamemaster, the code is refused: ${after.status} ${after.body?.reason}`)
  await cardOf(desk).getByRole('button', { name: 'Make a link code', exact: true }).waitFor({ timeout: 30_000 })
  check(true, 'within a poll, Alice\'s modal offers "Make a link code" again')
  await gmTablet.view.close()

  // ===============================================================================================
  // 16. Moved
  // ===============================================================================================
  part('16. moved')
  {
    const c = await makeCode(desk)
    await done(desk)
    sql(`update "character" set "actorId" = 'thorin-elsewhere' where id = 'sheet-thorin'`)
    const answer = await post(c, dishBody({ recipe: 'Gloom Stew' }))
    sql(`update "character" set "actorId" = 'thorin' where id = 'sheet-thorin'`)
    check(answer.status === 401 && answer.body?.reason === 'moved' && answer.words === MOVED && linkRow() === '',
      `its seat moved to another actor, the code is refused ${answer.status} ${answer.body?.reason}, "${answer.words}", and its link is gone`)
  }

  // ===============================================================================================
  // 17. The switch off
  // ===============================================================================================
  part('17. the switch off')
  await cardOf(desk).getByRole('button', { name: 'Make a link code', exact: true }).waitFor({ timeout: 30_000 })
  const d = await makeCode(desk)
  await done(desk)
  await game.settings.set('sending-stone', 'campaigns', [campaign({ dishes: false })])
  await until(() => enabled().startsWith('f|'), 'the app to keep dishes off', 20_000)
  // The app keeps the hello before it answers it, so its post is listed a moment after.
  await until(() => hello().data.features.dishes?.enabled === false, 'the hello with the switch off, as posted', 10_000).catch(() => {})
  check(same(hello().data.features.dishes, { enabled: false, kinds: [], reason: 'off', versions: [] }), 'the switch off, the hello says dishes are off')
  {
    const answer = await post(d, dishBody({ recipe: 'Gloom Stew' }))
    check(answer.status === 409 && answer.body?.reason === 'off' && answer.words === OFF_WORDS, `a dish now: ${answer.status} ${answer.body?.reason}, "${answer.words}"`)
  }
  await until(async () => flat(await cardOf(desk).textContent()).includes(NOT_TAKING), 'Alice\'s modal to say the game isn\'t taking dishes', 30_000)
  check(flat(await linkedLine(desk)).startsWith(`Linked with a code ending …${d.slice(-4)}`), `within a poll, Alice's modal is still linked, and says "${NOT_TAKING}"`)
  await gmReload(gmDesk)
  check(same((await gmLines(gmDesk)).slice(0, 1), [GM_OFF]), `the Gamemaster's card: "${(await gmLines(gmDesk))[0]}"`)
  // Changed on purpose (round 0.39.0 §2.11): linked, the cog still offers it while dishes are off;
  // revoked then, the modal stays open on the off line, and once it's closed the cog offers nothing.
  await closeCookbook(desk)
  {
    const offered = await cogOffers(desk)
    await cogItem(desk).click()
    await cardOf(desk).waitFor({ timeout: 10_000 })
    check(offered && flat(await cardOf(desk).textContent()).includes(NOT_TAKING),
      `linked, with dishes off, Alice's cog still offers ${COG_ITEM}, its modal saying "${NOT_TAKING}"`)
  }
  await cardOf(desk).getByRole('button', { name: 'Revoke', exact: true }).click()
  await confirmIn(desk, 'Revoke this link code?', 'Revoke').click()
  await until(() => linkRow() === '', 'the link to go', 15_000)
  await until(async () => (await cardOf(desk).getByText(/^Linked with a code ending /).count()) === 0, 'the modal to drop the link', 15_000)
  {
    const said = flat(await cardOf(desk).textContent())
    const inside = await desk.page.evaluate(() => Boolean(document.activeElement?.closest('dialog')))
    check(await cardOf(desk).isVisible() && said.includes(NOT_TAKING) && await cardOf(desk).getByRole('button', { name: 'Make a link code', exact: true }).count() === 0 && inside,
      `revoked while dishes are off, the modal stays open on "${NOT_TAKING}", with no Make a link code, focus kept in it (${await focusedName(desk)})`)
    await shootBoth(desk, 'cookbook-modal-off', undefined, SHOTS_039)
  }
  await closeCookbook(desk)
  {
    const focused = await focusedName(desk)
    const offered = await cogOffers(desk)
    check(focused === 'Settings' && !offered, `closed, focus goes back to the cog's Settings button (${focused}), and the cog offers ${COG_ITEM} no longer`)
    await closeCog(desk)
  }

  // ===============================================================================================
  // 18. Back on (round 0.39.0 §2.11, new)
  // ===============================================================================================
  part('18. back on')
  await game.settings.set('sending-stone', 'campaigns', [campaign({ dishes: true })])
  await until(() => enabled() === 't|1', 'the app to keep dishes on again', 20_000)
  await until(() => cogOffers(desk), `Alice's cog to offer ${COG_ITEM} again`, 30_000)
  check(true, `dishes on again in Foundry, Alice's cog, opened again, offers ${COG_ITEM} within a read, with no reload`)
  await cogItem(desk).click()
  await cardOf(desk).waitFor({ timeout: 10_000 })
  const e = await makeCode(desk)
  await done(desk)

  // ===============================================================================================
  // 19. The Gamemaster's section
  // ===============================================================================================
  part('19. the Gamemaster\'s section')
  await until(() => Number(sql(`select count(*) from cookbook_dish where "campaignId" = '${A}' and status in ('queued', 'claimed')`)) === 0, 'every dish so far to reach Foundry', 60_000)
  await gmReload(gmDesk)
  check((await gmLines(gmDesk))[0] === GM_ON, `the switch on again: "${(await gmLines(gmDesk))[0]}"`)
  await stopFetching()
  await room(linkRow())
  const held = await post(e, dishBody({ recipe: 'Ink Risotto' }))
  check(held.status === 202, `a dish while Foundry fetches nothing: ${held.status}`)
  const inFoundry = Number(sql(`select count(*) from cookbook_dish where "campaignId" = '${A}' and status = 'delivered'`))
  for (const who of [gmDesk, gmPhone]) await gmReload(who)
  const lines = await gmLines(gmDesk)
  check(inFoundry > 0 && same(lines, [GM_ON, `1 waiting for Foundry · ${inFoundry} in Foundry for you`]) && same(await gmLines(gmPhone), lines), `with it held, at 1280 and 390: ${JSON.stringify([lines, await gmLines(gmPhone)])}`)
  const gmTablet2 = await browse({ width: 768, height: 1024, path: GM_PAGE, toasts: false })
  await gmSection(gmTablet2).waitFor({ timeout: 15_000 })
  for (const who of [gmPhone, gmTablet2, gmDesk]) await shootBoth(who, 'cookbook-gm', () => gmSection(who))
  await gmTablet2.view.close()
  startFetching()
  // A fetch given up on may still have claimed it: handed over again once its claim is 75 s old.
  await until(() => rowOf(held.body.id)?.status === 'delivered', 'the held dish to be delivered', 120_000)
  await gmReload(gmDesk)
  check(same(await gmLines(gmDesk), [GM_ON, `0 waiting for Foundry · ${inFoundry + 1} in Foundry for you`]), `Foundry open again, it reaches it: ${JSON.stringify(await gmLines(gmDesk))}`)
  await gmDesk.view.close()
  await gmPhone.view.close()
}

// =================================================================================================
// 20. Phones and themes
// =================================================================================================
part('20. phones and themes')
await cookbook(phone)
for (const [width, height] of [[390, 844], [360, 780]]) {
  await phone.page.setViewportSize({ width, height })
  phone.width = width
  await wait(400)
  // Open since part 9, it may have last read her book in part 17, with no link and dishes off: its
  // next read, within 15 seconds, has her new link.
  await until(async () => (await shown(phone)).length > 0 && (await buttonsOf(phone)).some(b => b.name === 'Make a new code'), `her dishes and her link at ${width}`, 30_000)
  const buttons = await buttonsOf(phone)
  check(await sideways(phone.page) === 0 && buttons.length >= 2 && buttons.every(b => b.height >= 44),
    `at ${width}, the page doesn't scroll sideways, and every button in the modal is at least 44 px tall (${JSON.stringify(buttons)})`)
}
await theme(phone, 'dark')
check(await sideways(phone.page) === 0, 'and in the dark theme')
await shoot(phone, 'cookbook-card', cardOf(phone))
await theme(phone, 'light')
await shootBoth(phone, 'cookbook-modal-dishes', undefined, SHOTS_039)
check(notices.length === 0, `Foundry showed no error (${JSON.stringify(notices)})`)
check(posted.filter(p => p.type?.startsWith('dish.')).every(p => p.status === 204 || p.status === 200),
  `the app took every dish event the module sent (${posted.filter(p => p.type?.startsWith('dish.')).map(p => `${p.type} ${p.status}`).join(', ')})`)
note(`${dishCards().length} cards in Foundry; ${Number(sql(`select count(*) from cookbook_dish where "campaignId" = '${A}'`))} dishes kept`)
await finish()
