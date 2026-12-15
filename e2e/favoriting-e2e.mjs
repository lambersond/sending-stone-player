// Favorites added and removed from the app (module 0.37.0 and the app, its contract §4-§7, §12.2),
// end to end, in the world of world-030.mjs, Thorin's favorites dnd5e's own (fvtt/favorites-core.mjs
// through `favoring`). Alice plays Thorin in Ashlands, with moves on: a Longsword, a Rope, two
// Potions of Healing, Fire Bolt, Second Wind (a feature that rolls) and Lucky (one that doesn't), a
// Fighter class, a Staff of Embers that strikes and casts Fireball, two Wands whose second
// activities share one id (as dnd5e's staticID gives migrated items), a Cloak with its effect "Cloak
// of Protection", Bless on him, Prone, and a resource Ki standing for his Ki feature; his favorites
// already Stealth, his 1st-level slots and Lucky, after Ki. Bob plays Vex, whose game character has
// no favorites of dnd5e's; the Iron Company holds a Rope; a Wolf Alice owns is his companion. A
// right-click, a held touch, Shift+F10 or the context-menu key opens each row's menu, titled with its
// name: Add to favorites or Remove from favorites as the character's favorites say, first, then
// Inventory's Send to… and Remove…; on the Actions list and table, Spells, Features and its class
// card, Effects, an activity beneath its item, and among the favorites Remove alone. Each is made by
// dnd5e's own addFavorite or removeFavorite on the Gamemaster's Foundry, stored by the id dnd5e's
// menus build, a new one last, nothing posted in chat; the tray, the rolls and the toasts follow it.
// Waiting while on its way, a second refused; a favorite made in Foundry meanwhile done with nothing
// written; an item deleted in Foundry meanwhile refused `gone` by the module; crafted posts refused by
// the app; never on a resource's feature, a resource, a skill, slots, a condition, a party's sheet, a
// companion's pane or the Gamemaster's page (a skill and slots have their moves all the same, below,
// item 47); no switch; no longer offered once Foundry has been closed
// a while (the view's 204 key, §7.7); phones; both themes. The contract's steps run in the order
// Thorin's favorites allow: the keyboard (6) before the adds of 4, which make its rows favorites;
// waiting (7) as 4 adds Fire Bolt; never offered (10) before the Rope is deleted (9). DND5E6=1: steps 1-5
// under dnd5e 6.0.5's stand-ins. SKEW=036 with MODULE=module-0.36.0: no favorites at all. Synthetic
// characters only. Run with --import ./fvtt/unref-timers.mjs --import ./fvtt/dnd5e-register.mjs.
// Since module 0.47.0 (the app's ROADMAP item 28), part 14: Thorin's favorites put in order, by
// Reorder's drag and keys and by Move up and Move down in a favorite's menu at 390, each the order
// Foundry's actor keeps, Ki first, and (item 48) one made a favorite in Foundry while an order is on
// its way moved up; under dnd5e 6.0.5 too; and module 0.36.0 offering none. SKEW=046
// with MODULE=module-0.46.0 (part 16): favorites, never put in order. And (item 47) a skill and spell
// slots, which have no favorites entry of their own, moved all the same: at 390 Stealth's Move up
// from its roll's menu, after its ways to roll, which rolls nothing, and his slots' from a menu of
// their own, held by their name (part 14); at 1280 that menu by a right-click and from the keyboard
// (part 10); with module 0.46.0 neither (part 16). And (items 74 and 75) at 1366, where his
// favorites lie in two lists: Reorder closed by Cancel and by Save order leaves two lists that follow
// the window; and a favorite moved from the keyboard to the other list keeps focus, an item's from
// its own menu, a skill's from its roll's and spell slots' from theirs, as one moved within a list
// does; and one open to its description stays open as Favorites is hidden and shown and as it's
// moved by the mouse, the sheet scrolling to it where its new place is out of sight. And (items 103
// and 104): at 1366 a favorite moved by Move down to the top of the second list, where the toasts
// show, its move's toast said in the log and not drawn, its name and focus ring in sight, and still
// not drawn once the order is saved; and, the Staff of Embers made a favorite in Foundry and opened
// among them, Cast Fireball beneath it, a favorite too, offering Remove from favorites alone there,
// its own row still moving. Screenshots to SHOTS. Where `relay.lose` loses a sheet or a roll's
// result, it answers it 400 on the app's behalf, so the module's log warns that the app couldn't
// read it and dropped it, "a bug in Sending Stone": the loss, not a bug.
import {
  BASE, BOB, DND5E6, SKEW036, W, activeScene, actors, browse, call, capital, character, check, companion, embedded, escapeRe,
  favoring, finish, focusInside, foundryWorld, group, launch, newCampaign, note, part, place, posted, postsOf, relay, same, sceneWorld,
  settled, shoot, shootBoth, sideways, sql, startFetching, startModule, stopFetching, theme, until, wait,
} from './world-030.mjs'

const GAME = 'https://ashlands-favorites.forge-vtt.com'
const SECRET = 'ashlands-favorites-37'
const TITLE = 'Ashlands'
const NEW = !SKEW036
/** Module 0.46.0, from before 0.47.0: favorites, never put in order. */
const SKEW046 = process.env.SKEW === '046'
await launch(GAME)
const { id: A, invite } = await newCampaign({ title: TITLE, address: 'ashlands-favorites.forge-vtt.com', secret: SECRET })
await foundryWorld()
await sceneWorld()
game.modules.get('sending-stone').version = SKEW036 ? '0.36.0' : '0.37.0'
// As Foundry's (common/constants.mjs), which dnd5e's addFavorite sorts a new favorite by.
CONST.SORT_INTEGER_DENSITY = 100000
// What an NPC's sheet names, as dnd5e configures it, for the Wolf's (as companions-e2e has it).
Object.assign(CONFIG.DND5E, {
  movementTypes: { walk: { label: 'DND5E.MOVEMENT.Type.Speed' } },
  movementUnits: { ft: { label: 'Feet', abbreviation: 'DND5E.DistFtAbbr' } },
  actorSizes: { med: { label: 'DND5E.SizeMedium' } },
})
CONFIG.DND5E.skills.ste = { label: 'Stealth', ability: 'dex' }
CONFIG.statusEffects.push({ id: 'prone', name: 'Prone', img: 'systems/dnd5e/icons/svg/statuses/prone.svg' })
// A class's identifier, as dnd5e prepares it from its data.
W.itemPreparers.push(item => { if (item.type === 'class') item.identifier = item._source?.system?.identifier ?? item.id })

// The module's results to the app, held while `results.held` is, as a result on its way takes its time.
const results = { held: null, release: null }
{
  const inner = globalThis.fetch
  globalThis.fetch = async (url, init) => {
    if (results.held) {
      let type = null
      try { type = JSON.parse(init.body).type } catch {}
      while ((type === 'command.result') && results.held) await results.held
    }
    return inner(url, init)
  }
}
const holdResults = () => { results.held = new Promise(resolve => { results.release = resolve }) }
const releaseResults = () => {
  const release = results.release
  results.held = null
  results.release = null
  release?.()
}

// ---- The world ----
const hits = (formula, type) => ({ formula, damageType: type, label: `${formula} ${capital(type)}` })
const POTION = 'Compendium.dnd5e.items.Item.phb-potion'
const DRINK = [{ id: 'drink', type: 'heal', affects: 'self', range: 'self', healing: { number: 2, denomination: 4, bonus: '2', types: ['healing'] }, labels: { damage: [hits('2d4 + 2', 'healing')] } }]
const zap = (id, name) => ({ id, name, attack: { ability: 'dex' }, damage: [{ number: 1, denomination: 4, types: ['piercing'] }], labels: { modifier: '+4', damage: [hits('1d4', 'piercing')] } })
const thorin = character({
  id: 'thorin', name: 'Thorin', owners: ['alice'], mods: { str: 3, dex: 2, con: 2, wis: 1 },
  skills: { ste: { ability: 'dex' }, prc: { ability: 'wis' } }, hp: { value: 30, max: 44, temp: 0 },
}, {
  ac: 16,
  spells: { spell1: { value: 2, max: 2, level: 1 } },
  items: [
    {
      id: 'longsword', name: 'Longsword', type: 'weapon', system: { properties: [], quantity: 1, attackType: 'melee', equipped: true, weight: { value: 3, units: 'lb' } },
      activities: [{ id: 'slash', attack: { ability: 'str' }, damage: [{ number: 1, denomination: 8, bonus: '@mod', types: ['slashing'] }], labels: { modifier: '+6', damage: [hits('1d8 + 3', 'slashing')] } }],
    },
    {
      id: 'potion', name: 'Potion of Healing', type: 'consumable', _stats: { compendiumSource: POTION },
      system: { quantity: 2, identified: true, properties: [], weight: { value: 0.5, units: 'lb' } }, activities: DRINK,
    },
    {
      id: 'firebolt', name: 'Fire Bolt', type: 'spell', system: { level: 0, method: 'spell', prepared: 1, properties: [], duration: { units: 'inst' } },
      activities: [{ id: 'bolt', ability: 'wis', damage: [{ number: 1, denomination: 10, types: ['fire'] }], labels: { modifier: '+4', damage: [hits('1d10', 'fire')] } }],
    },
    {
      id: 'secondwind', name: 'Second Wind', type: 'feat', system: { properties: [], uses: { max: 1, spent: 0, recovery: [{ period: 'sr' }] } },
      activities: [{
        id: 'breather', type: 'heal', affects: 'self', range: 'self', activation: { type: 'bonus', value: 1 }, consumption: [{ type: 'itemUses', value: 1 }],
        healing: { number: 1, denomination: 10, bonus: '5', types: ['healing'] }, labels: { damage: [hits('1d10 + 5', 'healing')] },
      }],
    },
    { id: 'lucky', name: 'Lucky', type: 'feat', system: { properties: [], description: { value: '<p>Three luck points a long rest.</p>' } }, activities: [] },
    { id: 'ki', name: 'Ki', type: 'feat', system: { properties: [] }, activities: [] },
    { id: 'fighter', name: 'Fighter', type: 'class', system: { identifier: 'fighter', levels: 5, hd: { denomination: 'd10', spent: 0, value: 5, max: 5 } }, activities: [] },
    {
      id: 'staff', name: 'Staff of Embers', type: 'weapon', system: { properties: [], quantity: 1, attackType: 'melee', equipped: true, weight: { value: 4, units: 'lb' } },
      activities: [
        { id: 'strike', name: 'Strike', attack: { ability: 'str' }, damage: [{ number: 1, denomination: 6, bonus: '@mod', types: ['piercing'] }], labels: { modifier: '+6', damage: [hits('1d6 + 3', 'piercing')] } },
        {
          id: 'castfireball', name: 'Cast Fireball', type: 'save', template: 'sphere', affects: 'creature', save: ['dex'], dc: 15, sort: 1,
          damage: [{ number: 8, denomination: 6, types: ['fire'] }], labels: { damage: [hits('8d6', 'fire')] },
        },
      ],
    },
    // Two wands whose second activities share one id, as dnd5e's staticID gives migrated items.
    {
      id: 'wandfrost', name: 'Wand of Frost', type: 'weapon', system: { properties: [], quantity: 1, attackType: 'ranged', equipped: true, weight: { value: 1, units: 'lb' } },
      activities: [zap('frostzap', 'Frost Zap'), { id: 'burst', name: 'Frost Burst', type: 'damage', sort: 1, damage: [{ number: 2, denomination: 6, types: ['cold'] }], labels: { damage: [hits('2d6', 'cold')] } }],
    },
    {
      id: 'wandsparks', name: 'Wand of Sparks', type: 'weapon', system: { properties: [], quantity: 1, attackType: 'ranged', equipped: true, weight: { value: 1, units: 'lb' } },
      activities: [zap('sparkzap', 'Spark Zap'), { id: 'burst', name: 'Spark Burst', type: 'damage', sort: 1, damage: [{ number: 2, denomination: 6, types: ['thunder'] }], labels: { damage: [hits('2d6', 'thunder')] } }],
    },
  ],
})
thorin.system.details = { level: 5 }
thorin.system.attributes.spellcasting = 'wis'
thorin.system.attributes.spell = { dc: 12, attack: 4, mod: 1 }
thorin.system.resources = { primary: { label: 'Ki', value: 4, max: 4, sr: true, lr: false } }
// Bless on him; Prone, a condition, which the sheet lists among its conditions.
const effect = (parent, data) => ({
  documentName: 'ActiveEffect', parent, origin: null, disabled: false, isSuppressed: false, isTemporary: false, transfer: false,
  statuses: new Set(), duration: {}, description: '', system: {}, img: 'icons/effect.webp', ...data, _id: data.id,
})
thorin.effects.push(
  effect(thorin, { id: 'bless', name: 'Bless', isTemporary: true, description: '<p>A d4 added to attacks and saving throws.</p>' }),
  effect(thorin, { id: 'proneeffect', name: 'Prone', type: 'condition', statuses: new Set(['prone']) }),
)
const loot = (_id, name, system = {}) => ({ _id, name, type: 'loot', system: { quantity: 1, identified: true, ...system } })
embedded(thorin, {
  items: [
    loot('rope', 'Rope', { weight: { value: 10, units: 'lb' } }),
    {
      _id: 'cloak', name: 'Cloak', type: 'equipment', system: { quantity: 1, identified: true, equipped: true, attunement: 'required', attuned: true, weight: { value: 1, units: 'lb' } },
      effects: [{ _id: 'cloakfx', name: 'Cloak of Protection', transfer: true, description: '<p>+1 to armor class and saving throws.</p>' }],
    },
  ],
  currency: { gp: 15 },
})
// His favorites already, after Ki, the resource dnd5e lists first: Stealth, his 1st-level slots and Lucky.
const port = favoring(thorin, [{ type: 'skill', id: 'ste', sort: 100000 }, { type: 'slots', id: 'spell1', sort: 200000 }, { type: 'item', id: '.Item.lucky', sort: 300000 }])
const vex = character({ id: 'vex', name: 'Vex', owners: ['bob'], mods: { dex: 3, wis: 2 }, hp: { value: 24, max: 30, temp: 0 } }, {
  ac: 14,
  items: [{
    id: 'dagger', name: 'Dagger', type: 'weapon', system: { properties: [], quantity: 1, attackType: 'melee', equipped: true, weight: { value: 1, units: 'lb' } },
    activities: [{ id: 'stab', attack: { ability: 'dex' }, damage: [{ number: 1, denomination: 4, bonus: '@mod', types: ['piercing'] }], labels: { modifier: '+6', damage: [hits('1d4 + 3', 'piercing')] } }],
  }],
})
vex.system.details = { level: 5 }
embedded(vex, { currency: { gp: 10 } })
game.users.get('alice').character = thorin
game.users.get('bob').character = vex
const company = group('company', 'The Iron Company', { members: [thorin, vex], ownership: { alice: 3, bob: 2 }, currency: { gp: 20 } })
embedded(company, { items: [loot('crope', 'Rope', { weight: { value: 10, units: 'lb' } })] })
Object.defineProperty(actors, 'party', { get: () => actors.get('company') ?? null, configurable: true })
// The Wolf, a companion Alice owns: a linked NPC, with a bite.
const wolf = companion('wolf', 'Wolf', {
  owners: ['alice'], linked: true, ac: 13,
  gear: { items: [{
    id: 'bite', name: 'Bite', type: 'weapon', system: { properties: [], quantity: 1, attackType: 'melee', equipped: true },
    activities: [{ id: 'chomp', attack: { ability: 'str' }, damage: [{ number: 2, denomination: 4, bonus: '@mod', types: ['piercing'] }], labels: { modifier: '+4', damage: [hits('2d4 + 2', 'piercing')] } }],
  }] },
  npc: {
    spec: { mods: { str: 2, dex: 2 }, prof: 2, hp: { value: 11, max: 11, temp: 0 }, npc: { denomination: 8, max: 2, spent: 0 } },
    system: {
      traits: { size: 'med' }, details: { cr: 0.25, type: { value: 'beast', label: 'Beast' } },
      currency: { pp: 0, gp: 0, ep: 0, sp: 0, cp: 0 }, attributes: { movement: { walk: 40, units: 'ft' }, init: { total: 2 } },
    },
  },
})
const arena = await activeScene('arena')
for (const actor of [thorin, wolf]) await place(arena, actor, { id: `tok-${actor.id}`, actorLink: true, tell: false })
const campaign = changes => ({ id: 'camp-ash', title: TITLE, characters: ['thorin', 'vex'], groups: ['company'], rolls: true, transfers: true, ...changes })
await startModule({ campaigns: [campaign()], secrets: { 'camp-ash': SECRET } })
await settled()

// ---- What's kept and posted ----
const hello = () => postsOf('bridge.hello').at(-1)
const favoritesEnabled = () => sql(`select "favoritesEnabled" from campaign where id = '${A}'`)
const PLAIN = { mode: 0, explicit: false, extras: [], dice: [] }
const rowsOf = kind => JSON.parse(sql(`select coalesce(json_agg(r order by r."createdAt")::text, '[]') from (select id, role, "actorId", label, status, payload, result, "createdAt" from roll_request where "campaignId" = '${A}' and kind = '${kind}') r`))
const favorites = () => rowsOf('favorite')
/** The `count`th favorite, once the module has answered it and posted its result. */
async function answered(count, what) {
  await until(() => favorites().length >= count && ['done', 'failed'].includes(favorites()[count - 1].status), what, 30_000)
  const made = favorites()[count - 1]
  await until(() => postsOf('command.result').some(p => p.data?.id === made.id), `${what}: its result as posted`, 10_000)
  return made
}
/** Wait for room under the app's limit of 20 rolls a minute from a seat. */
const paced = () => until(() => Number(sql(`select count(*) from roll_request where "campaignId" = '${A}' and "createdAt" > now() - interval '1 minute'`)) < 15, 'room under the rate limit', 70_000)
/** Thorin's favorites in Foundry, by sort: `{type, id}` each. */
const stored = () => [...thorin.system.favorites].sort((a, b) => a.sort - b.sort).map(({ type, id }) => ({ type, id }))
/** Is this the last of Thorin's favorites in Foundry, by the highest sort? */
const lastStored = (type, id) => {
  const list = thorin.system.favorites
  const top = Math.max(...list.map(f => f.sort))
  const found = list.filter(f => f.id === id)
  return found.length === 1 && found[0].type === type && found[0].sort === top
}
/** A favorite posted as a page would post it, through a seat's API. */
const crafted = (who, api, favorite, extra = {}) => call(who.page, `${api}/rolls`, { method: 'POST', body: { kind: 'favorite', favorite, ...PLAIN, ...extra } })
/**
 * A change to Thorin in Foundry, a hit point lost, so that his sheet goes again: the module never
 * sends again a sheet the app refused, as one `relay.lose` loses is.
 */
const poke = () => thorin.update({ 'system.attributes.hp.value': thorin.system.attributes.hp.value - 1 })

// ---- Alice plays Thorin; Bob follows the invite and chooses Vex ----
sql(`insert into "character" (id, name, "gameUrl", "campaignTitle", "campaignId", "actorId", "userId", "updatedAt")
  values ('sheet-thorin', 'Thorin', '${GAME}', '${TITLE}', '${A}', 'thorin', 'e2e-user', now())`)
const API = '/api/characters/sheet-thorin'
const GM_API = `/api/campaigns/${A}/characters/thorin`
const WOLF_API = `${API}/companions/wolf`
const desk = await browse({ width: 1280, height: 800, path: '/characters/sheet-thorin' })
await desk.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })
const sentBy = []
desk.page.on('request', request => {
  if (request.method() === 'POST' && /\/rolls$/.test(request.url())) sentBy.push(request.postDataJSON())
})
const view = async (who, path) => (await call(who.page, `${path}/table`)).json
const sheetOf = async (who, path = API) => (await view(who, path))?.sheet

// ---- The page's parts ----
/** The sheet's own tab, apart from any companion's. */
const tabOf = who => who.page.locator('#sheet-panel')
/** The favorites, a strip at the top of the tab or a column beside it. */
const panelOf = who => who.page.getByRole('region', { name: 'Favorites', exact: true }).or(who.page.getByRole('complementary', { name: 'Favorites', exact: true }))
const FAVORITES = 'section:has(> h2 > button[aria-expanded]), aside'
const TARGETS = ':is(summary, button[aria-expanded], div[tabindex="0"], span[tabindex="0"], li[tabindex="0"])'
/** What a row's menu opens from, by its name: outside the favorites, or within them. */
const rowTarget = (scope, name) => scope.locator(`${TARGETS}:not(:is(${FAVORITES}) *):not(:is(${FAVORITES}))`).filter({ hasText: new RegExp(`^${escapeRe(name)}`) }).first()
const panelTarget = (who, name) => panelOf(who).locator(TARGETS).filter({ hasText: new RegExp(`^${escapeRe(name)}`) }).first()
/** A row by its name, whatever it opens from, as one with no menu and nothing to open: its li. */
const plainRow = (scope, name) => scope.locator(`li:not(:is(${FAVORITES}) *)`).filter({ hasText: new RegExp(`^${escapeRe(name)}`) }).first()
const panelRow = (who, name) => panelOf(who).locator('li').filter({ hasText: new RegExp(`^${escapeRe(name)}`) }).first()
/** The names of the rows in a part of the sheet, the outermost, in order. */
const namesIn = scope => scope.locator('li').evaluateAll(rows => rows.filter(row => row.checkVisibility() && !row.parentElement.closest('li')).map(row => row.querySelector('.font-medium')?.textContent))
/** The names of the rows starred in a part of the sheet. */
const starredIn = scope => scope.getByText(', favorite', { exact: true }).evaluateAll(stars => stars.map(star => {
  // A row of a list, or of the Actions table.
  const row = star.closest('li, tr')
  return row?.querySelector('.font-medium')?.textContent ?? row?.textContent ?? null
}))
/** A menu, as a screen reader has it: each item's name, without what's said under it, whether it can be chosen, and why not. */
const lookOf = menu => menu.evaluate(m => {
  const said = ids => (ids ?? '').split(' ').filter(Boolean).map(id => document.getElementById(id)?.textContent.trim()).join(' ')
  const items = [...m.querySelectorAll('[role="menuitem"]')]
  return {
    items: items.map(i => i.textContent.replace(said(i.getAttribute('aria-describedby')), '').trim()),
    disabled: items.map(i => i.disabled === true || i.getAttribute('aria-disabled') === 'true'),
    reasons: items.map(i => said(i.getAttribute('aria-describedby'))),
    menu: said(m.getAttribute('aria-describedby')),
    focused: document.activeElement?.closest('[role="menuitem"]')?.textContent.replace(said(document.activeElement?.getAttribute('aria-describedby')), '').trim() ?? null,
    inside: m.contains(document.activeElement),
  }
})
const itemsOf = async menu => (await lookOf(menu)).items
/** A right-click on a row's name, near its start: the menu named so. */
async function menuOf(who, target, name, timeout = 10_000) {
  await target.scrollIntoViewIfNeeded()
  const box = await target.boundingBox()
  await target.click({ button: 'right', position: { x: Math.min(30, box.width / 2), y: Math.min(box.height / 2, 14) } })
  const menu = who.page.getByRole('menu', { name, exact: true })
  await menu.waitFor({ timeout })
  return menu
}
/** A right-click that should open no menu: whether none opened. */
async function noMenu(who, target) {
  await target.scrollIntoViewIfNeeded()
  const box = await target.boundingBox()
  await target.click({ button: 'right', position: { x: Math.min(30, box.width / 2), y: Math.min(box.height / 2, 14) } })
  await wait(500)
  const none = await who.page.getByRole('menu').count() === 0
  if (!none) await who.page.keyboard.press('Escape')
  return none
}
async function closeMenu(who, menu) {
  await who.page.keyboard.press('Escape')
  await menu.waitFor({ state: 'hidden' })
}
const toastLog = who => who.page.getByRole('log', { name: 'Roll results' })
/** The rolls' line of a label, as the rolls' button shows it in Toasts: its words. */
async function rollLine(who, label) {
  const dialog = who.page.getByRole('dialog', { name: 'Your rolls' })
  await who.page.getByRole('button', { name: /^Your rolls/ }).click()
  await dialog.waitFor()
  const line = dialog.locator('li').filter({ hasText: new RegExp(`^${escapeRe(label)}`) }).first()
  const text = (await line.count()) ? await line.textContent() : await dialog.textContent()
  await who.page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  return text
}
/**
 * Whether anything was rolled, by the rolls behind the rolls' button: how many of them, the latest
 * and the earlier, have these words (`listed`), and whether dice were tumbling there (`tumbled`).
 * A roll is listed only as its dice land, seconds after the tap that threw them, its place saying
 * "Rolling…" until then: so a look made sooner finds none of it, and this one waits for them to
 * land, longer than the app lets them tumble (15 s) before it lists their roll all the same.
 */
async function rollsSaying(who, words) {
  const dialog = who.page.getByRole('dialog', { name: 'Your rolls' })
  await who.page.getByRole('button', { name: /^Your rolls/ }).click()
  await dialog.waitFor()
  const tumbling = async () => await dialog.getByText('Rolling…', { exact: true }).count() > 0
  const tumbled = await tumbling()
  if (tumbled) await until(async () => !(await tumbling()), 'the dice to land', 20_000).catch(() => {})
  const listed = await dialog.locator('[role="status"], li').filter({ hasText: words }).count()
  await who.page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  return { listed, tumbled }
}
/** The ways to roll a check, as its menu lists them, before whatever else its row offers there. */
const ROLL_WAYS = ['Roll with advantage', 'Roll with disadvantage', 'Modify roll…']
/** A menu that should be open by now: its look, or null where none opened, so that a check says so. */
const lookIfOpen = (menu, timeout = 5_000) => menu.waitFor({ timeout }).then(() => lookOf(menu), () => null)
/** Until the page's own sheet says whether something is one of the character's favorites. */
const sheetSays = (who, test, what) => until(async () => test((await sheetOf(who))?.favorites ?? []), what, 15_000)
const GAME_WORDS = 'your Gamemaster’s game'
/** Choose an entry of a menu, and wait until the game has made it. */
async function chosen(menu, label, what) {
  await paced()
  const count = favorites().length
  await menu.getByRole('menuitem', { name: label, exact: true }).click()
  return answered(count + 1, what)
}
/** Until a row's menu says this, as the sheet comes back: its items. */
async function menuSays(who, target, name, items, what) {
  let seen = null
  await until(async () => {
    // A row may have no menu yet, as before its page's next poll.
    const menu = await menuOf(who, target, name, 3_000).catch(() => null)
    seen = menu && await itemsOf(menu)
    if (menu) await closeMenu(who, menu)
    return same(seen, items)
  }, what, 30_000).catch(() => {})
  return seen
}

if (SKEW036) {
  // ===============================================================================================
  // 15. Module 0.36.0: no favorites
  // ===============================================================================================
  part('15. module 0.36.0')
  check(!('favorites' in (hello().data.features ?? {})), `module 0.36.0's hello says nothing of favorites (${JSON.stringify(Object.keys(hello().data.features ?? {}))})`)
  await wait(4000)
  check(favoritesEnabled() === 'f', `the app keeps favoritesEnabled off (${favoritesEnabled()})`)
  await desk.tab('Inventory')
  await rowTarget(tabOf(desk), 'Rope').waitFor({ timeout: 15_000 })
  const tableView = await view(desk, API)
  check(tableView?.favorites === undefined, `Alice's view says nothing of favorites (${tableView?.favorites})`)
  const menu = await menuOf(desk, rowTarget(tabOf(desk), 'Rope'), 'Rope')
  const items = await itemsOf(menu)
  check(same(items, ['Send to…', 'Remove…']), `the Rope's menu is as module 0.36.0's: ${JSON.stringify(items)}`)
  await closeMenu(desk, menu)
  await desk.tab('Actions')
  await panelTarget(desk, 'Lucky').waitFor({ timeout: 15_000 })
  check(await noMenu(desk, panelTarget(desk, 'Lucky')), 'among his favorites, a right-click on Lucky opens no menu')
  // Since module 0.47.0's favorites put in order: none offered with this module.
  check(await panelOf(desk).getByRole('button', { name: 'Reorder favorites' }).count() === 0 && tableView?.favoriteOrders === undefined
    && sql(`select "favoriteFeatures"::text from campaign where id = '${A}'`) === '{}',
  `nor are they put in order: no Reorder among them, nothing in Alice's view or kept (${tableView?.favoriteOrders})`)
  const refused = await crafted(desk, API, { op: 'add', type: 'item', id: 'rope' })
  check(refused.status === 409 && refused.json?.reason === 'unavailable', `a crafted favorite: ${refused.status} ${refused.json?.reason}`)
  check(favorites().length === 0 && same(stored(), [{ type: 'skill', id: 'ste' }, { type: 'slots', id: 'spell1' }, { type: 'item', id: '.Item.lucky' }]), 'nothing is kept, and Foundry\'s favorites are as they were')
  await finish()
}

if (SKEW046) {
  // ===============================================================================================
  // 16. Module 0.46.0: favorites, never put in order (module 0.47.0's `orders`, item 28)
  // ===============================================================================================
  part('16. module 0.46.0')
  check(same(hello().data.features.favorites, { enabled: true, kinds: ['favorite'], reason: null }),
    `module 0.46.0's hello offers favorites, saying nothing of orders (${JSON.stringify(hello().data.features.favorites)})`)
  await until(() => favoritesEnabled() === 't', 'the app to take favorites', 15_000)
  await desk.tab('Actions')
  await panelTarget(desk, 'Lucky').waitFor({ timeout: 15_000 })
  const tableView = await view(desk, API)
  check(tableView?.favorites === true && tableView?.favoriteOrders === undefined && sql(`select "favoriteFeatures"::text from campaign where id = '${A}'`) === '{}',
    `the app takes favorites, never orders: Alice's view offers favorites alone, the campaign keeps none (${JSON.stringify({ favorites: tableView?.favorites, orders: tableView?.favoriteOrders })})`)
  // Lucky, last of the three that move, would be offered Move up with orders.
  const menu = await menuOf(desk, panelTarget(desk, 'Lucky'), 'Lucky')
  const items = await itemsOf(menu)
  await closeMenu(desk, menu)
  check(same(items, ['Remove from favorites']) && await panelOf(desk).getByRole('button', { name: 'Reorder favorites' }).count() === 0,
    `among his favorites no Reorder, and Lucky's menu "Remove from favorites" alone (${JSON.stringify(items)})`)
  // Item 47: nor do his slots or Stealth move, which have no favorites entry of their own.
  const slotsNone = await noMenu(desk, panelRow(desk, '1st Level'))
  await panelOf(desk).getByRole('button', { name: /^Stealth check/ }).click({ button: 'right' })
  const d20 = desk.page.getByRole('menu', { name: /^Stealth check/ })
  const rolls = (await lookIfOpen(d20, 10_000))?.items ?? null
  if (rolls) await closeMenu(desk, d20)
  check(slotsNone && same(rolls, ROLL_WAYS), `nor do his slots or Stealth move: his 1st-level slots open no menu, and Stealth's is its ways to roll alone (${JSON.stringify({ slotsNone, rolls })})`)
  const LUCKY = { type: 'item', id: 'lucky' }
  const STEALTH = { type: 'skill', id: 'ste' }
  const SLOTS = { type: 'slots', id: 'spell1' }
  const refused = await crafted(desk, API, { op: 'order', order: [LUCKY, STEALTH, SLOTS], was: [STEALTH, SLOTS, LUCKY] })
  check(refused.status === 409 && refused.json?.reason === 'unavailable' && favorites().length === 0
    && same(stored(), [STEALTH, SLOTS, { type: 'item', id: '.Item.lucky' }]),
  `a crafted order: ${refused.status} ${refused.json?.reason}, nothing kept, and Foundry's favorites as they were`)
  await finish()
}

// =================================================================================================
// 1. The hello and the answer
// =================================================================================================
part('1. the hello and the answer')
{
  const features = hello().data.features
  // Changed on purpose (round 0.38.0 §D10.4): dishes from the Magical Recipe Book follow favorites, under dnd5e 6 too ("off").
  // Changed on purpose (round 0.39.0 §1.11): and a player's own effects follow dishes.
  // Changed on purpose (round 0.40.0 §10.4): and Wild Shape follows effects.
  // Changed on purpose (v0.44): and hit points set from the app follow Wild Shape (module 0.44.0).
  // Changed on purpose (module 0.47.0): favorites say they're put in order, `orders: true`.
  // Changed on purpose (items 67 and 68): and coins follow hit points (module 0.49.0).
  // Changed on purpose (item 58): and other creatures' health follows coins (module 0.50.0).
  check(same(features.favorites, { enabled: true, kinds: ['favorite'], reason: null, orders: true }) && same(Object.keys(features).slice(-8), ['companions', 'favorites', 'dishes', 'effects', 'wildShape', 'hitPoints', 'coins', 'health'])
    && !(features.rolls?.kinds ?? []).includes('favorite') && !(features.companions?.kinds ?? []).includes('favorite'),
  `the hello offers favorites, after companions, before dishes, effects and Wild Shape, never among the rolls' nor a companion's kinds (${JSON.stringify({ favorites: features.favorites, keys: Object.keys(features) })})`)
  check(JSON.parse(hello().body ?? '{}').features?.favorites === 1, `the app answers favorites: 1 (${hello().body})`)
  await until(() => favoritesEnabled() === 't', 'the app to keep favorites on', 15_000)
  check(favoritesEnabled() === 't', 'the app keeps favoritesEnabled on in the campaign row')
  await until(async () => (await view(desk, API))?.favorites === true, 'Alice\'s view to offer favorites', 15_000)
  const [own, gm, pet] = await Promise.all([API, GM_API, WOLF_API].map(path => call(desk.page, `${path}/table`)))
  check(own.json?.favorites === true && gm.status === 200 && !('favorites' in (gm.json ?? {})) && pet.status === 200 && !('favorites' in (pet.json ?? {})),
    `Alice's view at Thorin's seat has favorites: true; the Gamemaster's at Thorin's page and the Wolf's pane's say nothing of them (${JSON.stringify([own.json?.favorites, gm.status, gm.json?.favorites, pet.status, pet.json?.favorites])})`)
}

// =================================================================================================
// 2. Add from Inventory
// =================================================================================================
part('2. add the Rope from Inventory')
await desk.tab('Inventory')
{
  const rope = rowTarget(tabOf(desk), 'Rope')
  await rope.waitFor({ timeout: 15_000 })
  await rope.scrollIntoViewIfNeeded()
  const box = await rope.boundingBox()
  await rope.click({ button: 'right', position: { x: 30, y: box.height / 2 } })
  let menu = desk.page.getByRole('menu', { name: 'Rope', exact: true })
  await menu.waitFor()
  const look = await lookOf(menu)
  const at = await menu.boundingBox()
  const pointer = { x: box.x + 30, y: box.y + box.height / 2 }
  const near = Math.min(Math.abs(at.y - pointer.y), Math.abs(at.y + at.height - pointer.y))
  check(same(look.items, ['Add to favorites', 'Send to…', 'Remove…']) && look.disabled.every(d => !d) && near < 60 && at.x <= pointer.x + 60 && at.x + at.width >= pointer.x - 60,
    `a right-click on the Rope's name opens its menu, "Rope", at the pointer: "Add to favorites" first, then "Send to…" and "Remove…" (${JSON.stringify([look.items, pointer, at])})`)
  const icon = await menu.getByRole('menuitem', { name: 'Add to favorites' }).evaluate(item => {
    const svg = item.querySelector('svg')
    return { lucide: svg?.getAttribute('class') ?? '', hidden: svg?.getAttribute('aria-hidden') }
  })
  check(/lucide-star\b/.test(icon.lucide) && /text-gold-text/.test(icon.lucide) && icon.hidden === 'true', `"Add to favorites" has the gold star, hidden from screen readers (${icon.lucide})`)
  await shootBoth(desk, 'favoriting-menu', menu)
  // Fetching held, so that it waits on its way.
  await paced()
  const messagesBefore = W.messages.size
  const chatBefore = (await view(desk, API))?.messages?.length ?? 0
  const postsBefore = posted.length
  await stopFetching()
  await menu.getByRole('menuitem', { name: 'Add to favorites' }).click()
  await menu.waitFor({ state: 'hidden' })
  await until(() => favorites().length === 1, 'the Rope\'s favorite to be posted', 15_000)
  const body = sentBy.at(-1)
  check(body?.kind === 'favorite' && sameJsonish(body.favorite, { op: 'add', type: 'item', id: 'rope' }) && same([body.mode, body.explicit, body.extras, body.dice], [0, false, [], []]),
    `the POST: ${JSON.stringify(body)}`)
  const row = favorites()[0]
  check(row.role === 'player' && row.actorId === 'thorin' && sameJsonish(row.payload?.favorite, { op: 'add', type: 'item', id: 'rope' }) && !('label' in (row.payload ?? {})) && !('typed' in (row.payload ?? {})),
    `kept for Thorin, the player's, its payload without a label: ${JSON.stringify({ role: row.role, actorId: row.actorId, payload: row.payload })}`)
  let line = await rollLine(desk, 'Rope')
  check(line?.includes(`Sending to ${GAME_WORDS}…`), `the rolls' line: "${line}"`)
  holdResults()
  startFetching()
  await until(() => favorites()[0].status === 'claimed', 'the module to take it', 20_000)
  await until(async () => (await rollLine(desk, 'Rope'))?.includes(`Adding it to favorites in ${GAME_WORDS}…`), 'the line to say it\'s being added', 10_000).catch(() => {})
  line = await rollLine(desk, 'Rope')
  check(line?.includes(`Adding it to favorites in ${GAME_WORDS}…`), `taken, the line says: "${line}"`)
  releaseResults()
  const made = await answered(1, 'the Rope added')
  await toastLog(desk).getByText('Added to favorites').first().waitFor({ timeout: 10_000 })
  const toast = await toastLog(desk).locator('[data-roll-toast]').filter({ hasText: 'Added to favorites' }).first().textContent()
  check(made.status === 'done' && made.result?.favorited === true && toast.startsWith('Rope'), `done, favorited; a toast "${toast}"`)
  line = await rollLine(desk, 'Rope')
  check(line?.includes('Added to favorites'), `the rolls' line: "${line}"`)
  check(lastStored('item', '.Item.rope') && stored().length === 4, `Foundry's favorites gain {type: "item", id: ".Item.rope"}, last, its sort the highest (${JSON.stringify(thorin.system.favorites)})`)
  const result = postsOf('command.result').find(p => p.data.id === made.id)
  const resultAt = posted.indexOf(result)
  const sheetAt = posted.findIndex((p, i) => i >= postsBefore && i < resultAt && p.type === 'character.updated' && p.data?.character?.id === 'thorin'
    && (p.data.character.sheet?.favorites ?? []).some(f => f.type === 'item' && f.id === 'rope'))
  check(sheetAt >= 0 && resultAt > sheetAt && result.data.favorited === true && result.data.messageId === null && same(result.data.rolls, []),
    `posted: Thorin's sheet with the Rope a favorite (${sheetAt}), then the result (${resultAt}): ${JSON.stringify(result.data)}`)
  await wait(1000)
  check(W.messages.size === messagesBefore && ((await view(desk, API))?.messages?.length ?? 0) === chatBefore, 'nothing is posted in Foundry\'s chat, nor the app\'s')
  await until(async () => (await namesIn(panelOf(desk))).at(-1) === 'Rope', 'the Rope among his favorites', 15_000)
  check(same(await namesIn(panelOf(desk)), ['Ki', 'Stealth', '1st Level', 'Lucky', 'Rope']), `his favorites list the Rope last: ${JSON.stringify(await namesIn(panelOf(desk)))}`)
  await until(async () => (await starredIn(tabOf(desk))).includes('Rope'), 'the Rope starred', 15_000)
  check(true, 'the Rope\'s row on Inventory is starred')
  menu = await menuOf(desk, rowTarget(tabOf(desk), 'Rope'), 'Rope')
  check(same(await itemsOf(menu), ['Remove from favorites', 'Send to…', 'Remove…']), `reopened, its menu: ${JSON.stringify(await itemsOf(menu))}`)
  const off = await menu.getByRole('menuitem', { name: 'Remove from favorites' }).evaluate(item => item.querySelector('svg')?.getAttribute('class') ?? '')
  check(/lucide-star-off\b/.test(off), `"Remove from favorites" has the struck star (${off})`)
  await closeMenu(desk, menu)
}
function sameJsonish(a, b) { return same(Object.keys(a ?? {}).sort().map(k => [k, a[k]]), Object.keys(b).sort().map(k => [k, b[k]])) }

// =================================================================================================
// 3. Remove from the panel, on a phone
// =================================================================================================
part('3. remove the Rope among his favorites, on a phone')
const phone = await browse({ width: 390, height: 844, path: '/characters/sheet-thorin' })
await phone.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })
await phone.tab('Inventory')
{
  const strip = phone.page.getByRole('region', { name: 'Favorites', exact: true })
  const rope = panelTarget(phone, 'Rope')
  await rope.waitFor({ timeout: 15_000 })
  await rope.evaluate(el => el.scrollIntoView({ block: 'center' }))
  const box = await rope.boundingBox()
  await phone.hold(rope, 600)
  const menu = phone.page.getByRole('menu', { name: 'Rope', exact: true })
  await menu.waitFor({ timeout: 5_000 })
  const at = await menu.boundingBox()
  const finger = box.y + box.height / 2
  // Changed on purpose (module 0.47.0): last among his favorites, it may move up.
  check(await strip.isVisible() && same(await itemsOf(menu), ['Remove from favorites', 'Move up']) && at.y + at.height <= finger,
    `a 600 ms held touch on the Rope in the Favorites strip opens its menu above the finger, "Remove from favorites", then "Move up", as it's last (${JSON.stringify({ items: await itemsOf(menu), menu: at, finger })})`)
  await shootBoth(phone, 'favoriting-menu', menu)
  const made = await chosen(menu, 'Remove from favorites', 'the Rope removed')
  await toastLog(phone).getByText('Removed from favorites').first().waitFor({ timeout: 10_000 })
  check(made.status === 'done' && made.result?.favorited === false && !thorin.system.favorites.some(f => f.id === '.Item.rope'),
    'done, favorited false: "Removed from favorites"; Foundry\'s favorites lose the Rope')
  await until(async () => (await panelTarget(phone, 'Rope').count()) === 0, 'the strip\'s Rope to go', 15_000)
  await until(async () => !(await starredIn(tabOf(phone))).includes('Rope'), 'the Rope\'s star to go', 15_000)
  check(same(await namesIn(strip), ['Ki', 'Stealth', '1st Level', 'Lucky']), `the strip's Rope row is gone, and its star: ${JSON.stringify(await namesIn(strip))}`)
}

// =================================================================================================
// 6. The keyboard (before the adds of step 4, which make these favorites)
// =================================================================================================
if (!DND5E6) {
  part('6. the keyboard')
  await desk.tab('Actions')
  const scope = tabOf(desk)
  const staff = rowTarget(scope, 'Staff of Embers')
  await staff.waitFor({ timeout: 15_000 })
  if (await staff.getAttribute('aria-expanded') !== 'true') await staff.click()
  const cast = rowTarget(scope, 'Cast Fireball')
  await cast.waitFor({ timeout: 10_000 })
  await cast.evaluate(el => el.scrollIntoView({ block: 'center' }))
  // Reached by Tab from what comes before it.
  const before = await cast.evaluate(el => {
    const all = [...document.querySelectorAll('a[href], button:not([disabled]), summary, input, [tabindex="0"]')].filter(n => n.getClientRects().length > 0)
    const at = all.indexOf(el)
    if (at > 0) all[at - 1].focus()
    return at
  })
  await desk.page.keyboard.press('Tab')
  const ring = await cast.evaluate(el => ({ focused: document.activeElement === el, visible: el.matches(':focus-visible'), shadow: getComputedStyle(el).boxShadow, tag: el.tagName }))
  check(before > 0 && ring.focused && ring.visible && ring.shadow !== 'none' && ring.tag === 'SPAN', `Tab reaches the Staff's Cast Fireball, its focus ring shown (${JSON.stringify(ring)})`)
  await desk.page.keyboard.press('Shift+F10')
  let menu = desk.page.getByRole('menu', { name: 'Cast Fireball', exact: true })
  await menu.waitFor()
  await focusInside(menu)
  let bottom = (await cast.boundingBox()).y + (await cast.boundingBox()).height
  let look = await lookOf(menu)
  let below = await menu.evaluate((m, under) => m.getBoundingClientRect().top >= under - 2, bottom)
  check(below && same(look.items, ['Add to favorites']) && look.focused === 'Add to favorites', `Shift+F10 opens "Cast Fireball" below it, "Add to favorites" focused (${JSON.stringify(look)})`)
  await closeMenu(desk, menu)
  check(await cast.evaluate(el => document.activeElement === el), 'Escape closes it, focus back on its name')
  await desk.tab('Effects')
  const bless = rowTarget(tabOf(desk), 'Bless')
  await bless.waitFor({ timeout: 15_000 })
  // Changed on purpose (module 0.47.0): Reorder, beneath his favorites at the tab's top, moves the
  // tab's rows down, which left Bless at the window's foot (755 to 803 px of 800) and its menu above
  // it; in the middle, as Cast Fireball is.
  await bless.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await bless.focus()
  await desk.page.keyboard.press('ContextMenu')
  menu = desk.page.getByRole('menu', { name: 'Bless', exact: true })
  await menu.waitFor()
  await focusInside(menu)
  bottom = (await bless.boundingBox()).y + (await bless.boundingBox()).height
  look = await lookOf(menu)
  below = await menu.evaluate((m, under) => m.getBoundingClientRect().top >= under - 2, bottom)
  check(below && same(look.items, ['Add to favorites']) && look.focused === 'Add to favorites', `the context-menu key on Bless's row opens "Bless" below it, "Add to favorites" focused (${JSON.stringify(look)})`)
  await closeMenu(desk, menu)
  check(await bless.evaluate(el => document.activeElement === el), 'Escape closes it, focus back on Bless\'s row')
}

// =================================================================================================
// 4. Every row (and 7, waiting, as Fire Bolt is added)
// =================================================================================================
part('4. every row')
/** Add a row's target, by right-click: its menu, what's made, where it's kept. */
async function addFrom(who, target, name, items, stored, what) {
  const menu = await menuOf(who, target, name)
  const seen = await itemsOf(menu)
  const made = await chosen(menu, 'Add to favorites', what)
  const [type, id] = stored
  check(same(seen, items) && made.status === 'done' && made.result?.favorited === true && lastStored(type, id),
    `${what}: its menu ${JSON.stringify(seen)}; made, kept in Foundry as {type: "${type}", id: "${id}"}, last`)
  // Until the app's sheet has it last, as the page's next poll brings it.
  await sheetSays(who, list => sheetId(list.at(-1)) === id, `${name} last in the app's sheet`)
  return made
}
/** A favorite as the app's sheet names it, by the id dnd5e stores it by. */
const sheetId = favorite => {
  if (!favorite) return null
  if (favorite.type === 'item') return `.Item.${favorite.id}`
  if (favorite.type === 'activity') return `.Item.${favorite.itemId}.Activity.${favorite.id}`
  if (favorite.type === 'effect') {
    const [first, second] = favorite.id.split('.')
    return second === undefined ? `.ActiveEffect.${first}` : `.Item.${first}.ActiveEffect.${second}`
  }
  return favorite.id
}
const panelNames = () => namesIn(panelOf(desk))
await desk.tab('Actions')
{
  const scope = tabOf(desk)
  await addFrom(desk, rowTarget(scope, 'Longsword'), 'Longsword', ['Add to favorites'], ['item', '.Item.longsword'], 'the Actions list\'s Longsword')
  await until(async () => (await panelNames()).at(-1) === 'Longsword', 'the Longsword last', 15_000)
  check(true, 'the Longsword shows last among his favorites')
  await until(async () => (await starredIn(scope)).includes('Longsword'), 'the Longsword starred', 15_000)
  check(true, 'and it\'s starred on the Actions tab')
}
await desk.tab('Spells')
{
  // 7. Waiting: fetching held, Fire Bolt added.
  part('7. waiting, as Fire Bolt is added')
  const scope = tabOf(desk)
  const bolt = rowTarget(scope, 'Fire Bolt')
  await bolt.waitFor({ timeout: 15_000 })
  let menu = await menuOf(desk, bolt, 'Fire Bolt')
  const items = await itemsOf(menu)
  await paced()
  const count = favorites().length
  const updates = port.updates
  await stopFetching()
  await menu.getByRole('menuitem', { name: 'Add to favorites' }).click()
  await until(() => favorites().length === count + 1, 'Fire Bolt\'s favorite to be posted', 15_000)
  menu = await menuOf(desk, bolt, 'Fire Bolt')
  let look = await lookOf(menu)
  check(same(items, ['Add to favorites']) && same(look.items, ['Add to favorites']) && same(look.disabled, [true]) && same(look.reasons, ['It’s on its way already'])
    && look.menu === 'It’s on its way already',
  `on Spells, Fire Bolt's menu "Add to favorites"; while it's on its way, disabled, described "It’s on its way already", as is the menu, whose only item it is (${JSON.stringify(look)})`)
  await shootBoth(desk, 'favoriting-waiting', menu)
  await closeMenu(desk, menu)
  const second = await crafted(desk, API, { op: 'add', type: 'item', id: 'firebolt' })
  check(second.status === 409 && second.json?.reason === 'moving', `a crafted second one for it meanwhile: ${second.status} ${second.json?.reason}`)
  // Its sheet lost on the way back, so the page has only the result.
  relay.lose = sent => sent.type === 'character.updated' && sent.data?.character?.id === 'thorin'
  const sentAt = Date.now()
  startFetching()
  const made = await answered(count + 1, 'Fire Bolt added')
  menu = await menuOf(desk, bolt, 'Fire Bolt')
  look = await lookOf(menu)
  const soon = Date.now() - sentAt
  check(made.status === 'done' && made.result?.favorited === true && favorites().length === count + 1 && port.updates === updates + 1
    && thorin.system.favorites.filter(f => f.id === '.Item.firebolt').length === 1 && same(look.disabled, [true]) && same(look.items, ['Add to favorites']),
  `fetching again, made once (one update, one entry in Foundry); done, and until the sheet comes the entry still waits (${soon} ms; ${JSON.stringify(look)})`)
  await closeMenu(desk, menu)
  // Past FAVORITE_SETTLE with the sheet still lost: it waits no more, and offers what the sheet says.
  await wait(Math.max(0, 10_500 - (Date.now() - sentAt)))
  menu = await menuOf(desk, bolt, 'Fire Bolt')
  look = await lookOf(menu)
  check(same(look.items, ['Add to favorites']) && same(look.disabled, [false]), `ten seconds on, with no sheet, it waits no more: ${JSON.stringify(look)}`)
  await closeMenu(desk, menu)
  relay.lose = null
  // The module doesn't send again a sheet the app refused, so the sheet comes with his next change.
  await poke()
  const seen = await menuSays(desk, bolt, 'Fire Bolt', ['Remove from favorites'], 'Fire Bolt\'s menu to say Remove')
  check(same(seen, ['Remove from favorites']), `the sheet come, its menu says "Remove from favorites" (${JSON.stringify(seen)})`)
  await until(async () => (await panelNames()).at(-1) === 'Fire Bolt', 'Fire Bolt last', 15_000)
  check(true, 'Fire Bolt shows last among his favorites')
}
part('4. every row, Features and Effects')
await desk.tab('Features')
{
  const scope = tabOf(desk)
  await addFrom(desk, rowTarget(scope, 'Second Wind'), 'Second Wind', ['Add to favorites'], ['item', '.Item.secondwind'], 'on Features, Second Wind')
  const fighter = rowTarget(scope, 'Fighter')
  const tag = await fighter.evaluate(el => ({ tag: el.tagName, tab: el.tabIndex }))
  check(tag.tag === 'LI' && tag.tab === 0, `the Fighter class card takes focus, as it has a menu (${JSON.stringify(tag)})`)
  await addFrom(desk, fighter, 'Fighter', ['Add to favorites'], ['item', '.Item.fighter'], 'the Fighter class card')
  const lucky = await menuOf(desk, rowTarget(scope, 'Lucky'), 'Lucky')
  check(same(await itemsOf(lucky), ['Remove from favorites']), `Lucky's row, already a favorite, says "Remove from favorites" (${JSON.stringify(await itemsOf(lucky))})`)
  await closeMenu(desk, lucky)
}
await desk.tab('Effects')
{
  const scope = tabOf(desk)
  // Banner on for this step: Effects shows the rolls once the player has acted.
  await desk.page.getByRole('button', { name: 'Settings', exact: true }).click()
  const cog = desk.page.getByRole('dialog', { name: 'Settings' })
  await cog.waitFor()
  await cog.getByRole('radiogroup', { name: 'Roll results' }).getByRole('radio', { name: 'Banner' }).click()
  await desk.page.keyboard.press('Escape')
  await cog.waitFor({ state: 'hidden' })
  const banner = desk.page.getByRole('region', { name: 'Your rolls' })
  await addFrom(desk, rowTarget(scope, 'Bless'), 'Bless', ['Add to favorites'], ['effect', '.ActiveEffect.bless'], 'on Effects, Bless')
  await banner.getByText('Added to favorites').first().waitFor({ timeout: 10_000 })
  const said = await banner.locator('li').filter({ hasText: /^Bless/ }).first().textContent().catch(() => banner.textContent())
  check(said.startsWith('Bless') && said.includes('Added to favorites'), `with Roll results Banner, Effects shows its line: "${said}"`)
  await addFrom(desk, rowTarget(scope, 'Cloak of Protection'), 'Cloak of Protection', ['Add to favorites'], ['effect', '.Item.cloak.ActiveEffect.cloakfx'], 'the Cloak\'s effect')
  await desk.page.getByRole('button', { name: 'Settings', exact: true }).click()
  await cog.waitFor()
  await cog.getByRole('radiogroup', { name: 'Roll results' }).getByRole('radio', { name: 'Toasts' }).click()
  await desk.page.keyboard.press('Escape')
  await cog.waitFor({ state: 'hidden' })
}
part('4. every row, the Actions table')
await desk.tab('Actions')
{
  await desk.page.getByRole('button', { name: 'Settings', exact: true }).click()
  const cog = desk.page.getByRole('dialog', { name: 'Settings' })
  await cog.waitFor()
  await cog.getByRole('radiogroup', { name: 'Actions layout' }).getByRole('radio', { name: 'Table' }).click()
  await desk.page.keyboard.press('Escape')
  await cog.waitFor({ state: 'hidden' })
  const scope = tabOf(desk)
  await scope.locator('table').first().waitFor({ timeout: 10_000 })
  const sword = scope.locator('table button[aria-expanded]').filter({ hasText: /^Longsword/ }).first()
  const menu = await menuOf(desk, sword, 'Longsword')
  check(same(await itemsOf(menu), ['Remove from favorites']), `in the Actions table, the Longsword's menu: ${JSON.stringify(await itemsOf(menu))}`)
  await closeMenu(desk, menu)
  const staff = scope.locator('table button[aria-expanded]').filter({ hasText: /^Staff of Embers/ }).first()
  if (await staff.getAttribute('aria-expanded') !== 'true') await staff.click()
  const cast = scope.locator('table span[tabindex="0"]').filter({ hasText: /^Cast Fireball/ }).first()
  await cast.waitFor({ timeout: 10_000 })
  await addFrom(desk, cast, 'Cast Fireball', ['Add to favorites'], ['activity', '.Item.staff.Activity.castfireball'], 'in the table, the Staff\'s Cast Fireball beneath it')
  await until(async () => (await panelNames()).at(-1) === 'Cast Fireball', 'Cast Fireball last', 15_000)
  const seen = await menuSays(desk, cast, 'Cast Fireball', ['Remove from favorites'], 'Cast Fireball\'s menu to say Remove')
  const star = await cast.evaluate(el => el.textContent.includes(', favorite'))
  const staffStar = (await starredIn(scope)).includes('Staff of Embers')
  check(same(seen, ['Remove from favorites']) && !star && !staffStar, `then its menu says ${JSON.stringify(seen)}; no star on the sub-row, nor on the Staff, which isn't one`)
  await desk.page.getByRole('button', { name: 'Settings', exact: true }).click()
  await cog.waitFor()
  await cog.getByRole('radiogroup', { name: 'Actions layout' }).getByRole('radio', { name: 'List' }).click()
  await desk.page.keyboard.press('Escape')
  await cog.waitFor({ state: 'hidden' })
}
const ADDED = ['Longsword', 'Fire Bolt', 'Second Wind', 'Fighter 5', 'Bless', 'Cloak of Protection', 'Cast Fireball']
{
  const names = await panelNames()
  check(same(names, ['Ki', 'Stealth', '1st Level', 'Lucky', ...ADDED]), `each shows last among his favorites, in the order added: ${JSON.stringify(names)}`)
  check(same(stored(), [
    { type: 'skill', id: 'ste' }, { type: 'slots', id: 'spell1' }, { type: 'item', id: '.Item.lucky' }, { type: 'item', id: '.Item.longsword' },
    { type: 'item', id: '.Item.firebolt' }, { type: 'item', id: '.Item.secondwind' }, { type: 'item', id: '.Item.fighter' }, { type: 'effect', id: '.ActiveEffect.bless' },
    { type: 'effect', id: '.Item.cloak.ActiveEffect.cloakfx' }, { type: 'activity', id: '.Item.staff.Activity.castfireball' },
  ]), `and Foundry's list matches, by the ids dnd5e's own menus build: ${JSON.stringify(stored())}`)
}
// 13. The panel, at every width, in both themes, once the toasts have gone.
const toastsGone = who => until(async () => (await toastLog(who).locator('[data-roll-toast]').count()) === 0, 'the toasts to go', 15_000).catch(() => {})
/**
 * Where a drawn toast whose words start with `label` lies, once its slide in has ended, polled for
 * up to 8 s: its box; null where none is drawn by then (item 104).
 */
async function toastBox(who, label) {
  const toast = toastLog(who).locator('[data-roll-toast]').filter({ hasText: new RegExp(`^${escapeRe(label)}`) }).first()
  if (!(await toast.waitFor({ timeout: 8_000 }).then(() => true, () => false))) return null
  const box = await toast.evaluate(async el => {
    await Promise.all(el.getAnimations().map(animation => animation.finished.catch(() => {})))
    const { left, top, right, bottom, width, height } = el.getBoundingClientRect()
    return { left, top, right, bottom, width, height }
  })
  return box.width > 1 && box.height > 1 ? box : null
}
await toastsGone(desk)
await shootBoth(desk, 'favoriting-panel', panelOf(desk))
await phone.tab('Actions')
await until(async () => (await namesIn(panelOf(phone))).length === 11, 'the phone\'s strip with all of them', 15_000)
await toastsGone(phone)
await shootBoth(phone, 'favoriting-panel', panelOf(phone))

// =================================================================================================
// 14. Put in order (module 0.47.0, the app's ROADMAP item 28): run last, under dnd5e 5 and 6
// =================================================================================================
/** A favorite's key, as the sheet names it: an activity's by its item's id too. */
const keyOf = ({ type, id, item, itemId }) => (type === 'activity' ? `activity:${item ?? itemId}.${id}` : `${type}:${id}`)
/** The key of a favorite as dnd5e stores it, by its relative UUID or its key. */
function storedKey({ type, id }) {
  if (!id.startsWith('.')) return `${type}:${id}`
  const [, collection, first, embedded, second] = id.split('.')
  if (collection === 'ActiveEffect') return `effect:${first}`
  if (embedded === undefined) return `item:${first}`
  return embedded === 'Activity' ? `activity:${first}.${second}` : `effect:${first}.${second}`
}
/** The rows whose own menu has Remove from favorites, among those that may be moved. */
const WITH_MENUS = ['Lucky', 'Longsword', 'Fire Bolt', 'Second Wind', 'Fighter 5', 'Bless', 'Cloak of Protection', 'Cast Fireball', 'Spark Burst', 'Potion of Healing']
/**
 * Thorin's favorites put in order from the app, where his module takes it: the hello and the view
 * say so; Reorder, beneath them at 1280, lists all but Ki, a drag of the third to the top and the
 * down key on a grip shown at once, saved as one order of them all, the list in the new order at
 * once, and Foundry's actor keeping it by dnd5e's sorts; then at 390 (item 47) Stealth's roll menu
 * ends with Move up and Move down and his slots, held by their name, have a menu of the two alone,
 * each move made at once and kept, nothing rolled; a favorite's menu offers Move
 * up and Move down, each made at once and kept; and (item 48) one made a favorite in Foundry while an
 * order is on its way is taken into the order shown, its Move up made. Shots of the list and a
 * favorite's menu at 1280 and 390, at twice the pixels.
 */
async function putInOrder() {
  part('14. put in order')
  check(hello().data.features.favorites?.orders === true, `the hello says favorites are put in order (${JSON.stringify(hello().data.features.favorites)})`)
  await until(async () => (await view(desk, API))?.favoriteOrders === true, 'Alice\'s view to offer orders', 15_000)
  const [gm, pet] = await Promise.all([GM_API, WOLF_API].map(path => call(desk.page, `${path}/table`)))
  check(sql(`select "favoriteFeatures"::text from campaign where id = '${A}'`) === '{orders}' && !('favoriteOrders' in (gm.json ?? {})) && !('favoriteOrders' in (pet.json ?? {})),
    'the app keeps the campaign\'s favoriteFeatures {orders}; Alice\'s view at Thorin\'s seat offers orders, the Gamemaster\'s page and the Wolf\'s pane none')
  const orders = () => favorites().filter(row => row.payload?.favorite?.op === 'order')
  /** Until the latest order is made, as the module answers it. */
  async function ordered(count, what) {
    await until(() => orders().length >= count && ['done', 'failed'].includes(orders()[count - 1].status), what, 30_000)
    return orders()[count - 1]
  }
  /** The favorites the page's sheet lists but Ki, by key, in its order. */
  const sheetKeys = async who => ((await sheetOf(who))?.favorites ?? []).filter(f => f.type !== 'resource').map(keyOf)
  /** Foundry's favorites as dnd5e sorts them, by key, those the sheet lists. */
  const foundryKeys = async who => {
    const listed = new Set(await sheetKeys(who))
    return stored().map(storedKey).filter(key => listed.has(key))
  }
  /**
   * Item 104, at one moment: the toasts in the log, each by its roll's id, words and box; the one
   * whose words start with `name`; how many are drawn, wider or taller than 1 px; the row that has
   * focus, its name and its control's box, and whether that shows its ring (item 110); and for that
   * control and the row's name, at four points each (2 px inside the top edge at the left + 8, the
   * middle and the right − 8, and the centre), whether the page there is the row's. A drawn toast
   * takes the pointer, so a point under one is the toast's; one said and not drawn takes none.
   */
  const moveLook = (who, name) => who.page.evaluate(name => {
    const boxOf = el => {
      const { left, top, right, bottom, width, height } = el.getBoundingClientRect()
      return { left, top, right, bottom, width, height }
    }
    const log = document.querySelector('[role="log"][aria-label="Roll results"]')
    const toasts = [...(log?.querySelectorAll('[data-roll-toast]') ?? [])].map(toast => ({ id: toast.dataset.rollToast, text: toast.textContent, ...boxOf(toast) }))
    const active = document.activeElement
    const row = active?.closest('li') ?? null
    const label = row?.querySelector('.font-medium') ?? null
    const points = el => {
      if (!el || !row) return []
      const { left, top, right, bottom } = el.getBoundingClientRect()
      const middle = (left + right) / 2
      return [[left + 8, top + 2], [middle, top + 2], [right - 8, top + 2], [middle, (top + bottom) / 2]]
        .map(([x, y]) => row.contains(document.elementFromPoint(x, y)))
    }
    return {
      toasts,
      toast: toasts.find(toast => toast.text.startsWith(name)) ?? null,
      drawn: toasts.filter(toast => toast.width > 1 || toast.height > 1).length,
      focus: { name: label?.textContent ?? null, ...(active && row ? boxOf(active) : {}) },
      ring: !!row && active.matches(':focus-visible'),
      control: points(active),
      label: points(label),
    }
  }, name)
  /** Whether every point `moveLook` tried of the focused control and its row's name is the row's. */
  const inSight = look => [...look.control, ...look.label].length === 8 && [...look.control, ...look.label].every(Boolean)
  /** The toast labelled `label`, by the words after its badge, as a check's total comes first. */
  const toastOf = (who, label) => toastLog(who).locator('[data-roll-toast]').filter({ has: who.page.locator('.font-semibold', { hasText: new RegExp(`^${escapeRe(label)}`) }) }).first()
  /**
   * Item 109, once the toasts' slides have ended: the top set on their region; the top they'd have
   * below the sheet's row, and below what has focus, 8 px under each, rounded up; what has focus,
   * its name and box and whether it shows its ring; and the box of the toast labelled `label`, by
   * the words after its badge, or null where none is drawn.
   */
  const placeNow = (who, label) => who.page.evaluate(async label => {
    const log = document.querySelector('[role="log"][aria-label="Roll results"]')
    await Promise.all([...log.querySelectorAll('[data-roll-toast]')].flatMap(el => el.getAnimations().map(animation => animation.finished.catch(() => {}))))
    const boxOf = el => {
      const { left, top, right, bottom, width, height } = el.getBoundingClientRect()
      return { left, top, right, bottom, width, height }
    }
    const below = el => `${Math.ceil(el.getBoundingClientRect().bottom) + 8}px`
    const toast = [...log.querySelectorAll('[data-roll-toast]')].find(el => el.querySelector('.font-semibold')?.textContent.startsWith(label))
    const active = document.activeElement
    const focused = active && active !== document.body ? active : null
    return {
      set: log.parentElement.style.top,
      row: below(document.querySelector('[role=tablist][aria-label="Character sheet"]').parentElement),
      below: focused && below(focused),
      name: focused && (focused.getAttribute('aria-label') ?? focused.textContent.slice(0, 40)),
      ring: focused?.matches(':focus-visible') ?? false,
      focus: focused && boxOf(focused),
      toast: toast && toast.getBoundingClientRect().width > 1 ? boxOf(toast) : null,
    }
  }, label)
  /** Whether a box `placeNow` gave starts at a top it gave, to half a pixel. */
  const startsAt = (box, top) => !!box && top !== null && Math.abs(box.top - Number.parseFloat(top)) <= 0.5
  /**
   * A favorite's menu opened from the keyboard: focus on what opens it, Shift+F10, and the down key
   * until `move` has focus in it.
   */
  async function toMove(who, control, title, move) {
    await control.focus()
    await who.page.keyboard.press('Shift+F10')
    const menu = who.page.getByRole('menu', { name: title })
    await menu.waitFor({ timeout: 5_000 })
    await focusInside(menu)
    const { items } = await lookOf(menu)
    for (let i = 0; i < items.length && (await lookOf(menu)).focused !== move; i++) await who.page.keyboard.press('ArrowDown')
  }
  /**
   * Item 110: the page's posts of rolls held a second, then lost, as where Sending Stone isn't
   * reached, so that an order sent is put back; and how to let them through again.
   */
  async function losePosts(who) {
    const ROLLS = '**/api/characters/*/rolls'
    const lose = route => (route.request().method() === 'POST' ? wait(1_000).then(() => route.abort()).catch(() => {}) : route.fallback())
    await who.page.route(ROLLS, lose)
    return () => who.page.unroute(ROLLS, lose)
  }
  const big = await browse({ device: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 }, path: '/characters/sheet-thorin' })
  await big.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })
  const bigPosts = []
  big.page.on('request', request => {
    if (request.method() === 'POST' && /\/rolls$/.test(request.url())) bigPosts.push(request.postDataJSON())
  })
  await big.tab('Actions')
  const column = panelOf(big)
  const reorder = column.getByRole('button', { name: 'Reorder favorites' })
  await reorder.waitFor({ timeout: 15_000 })
  const names = await namesIn(column)
  const before = await sheetKeys(big)
  // Each row's favorite, by its place: the sheet lists them in dnd5e's order, after Ki.
  const listed = new Map(before.map((key, i) => [key, names[i + 1]]))
  check(names[0] === 'Ki' && before.length === names.length - 1 && same(await foundryKeys(big), before),
    `among his favorites Ki first, then a row for each of Foundry's, in dnd5e's order (${JSON.stringify({ names, before })})`)
  // The list's end in the page, Reorder beneath it.
  await reorder.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await shoot(big, 'favorites-list')
  let menu = await menuOf(big, panelTarget(big, names.find(name => WITH_MENUS.includes(name))), names.find(name => WITH_MENUS.includes(name)))
  await shoot(big, 'favorites-menu')
  await closeMenu(big, menu)

  // Reorder, opened from the keyboard: its heading takes focus, the first grip a Tab away; then a
  // drag, and the keys on a grip.
  /** What has focus: its tag, and its label or text. */
  const focusOf = () => big.page.evaluate(() => `${document.activeElement?.tagName} ${document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent}`)
  await reorder.focus()
  await big.page.keyboard.press('Enter')
  const grips = column.getByRole('button', { name: /^Reorder .*: drag it, or press the up and down arrows$/ })
  await grips.first().waitFor({ timeout: 5_000 })
  const reorderNames = () => grips.evaluateAll(all => all.map(grip => grip.getAttribute('aria-label').replace(/^Reorder (.*): drag it, or press the up and down arrows$/, '$1')))
  check(same(await reorderNames(), names.slice(1)), `Reorder lists every favorite but Ki, in their order (${JSON.stringify(await reorderNames())})`)
  await until(async () => (await focusOf()) === 'H3 Reorder favorites', 'focus on Reorder\'s heading', 5_000).catch(() => {})
  const opened = await focusOf()
  await big.page.keyboard.press('Tab')
  const tabbed = await focusOf()
  check(opened === 'H3 Reorder favorites' && tabbed.startsWith(`BUTTON Reorder ${names[1]}:`),
    `opened by Enter, Reorder's heading has focus, then a Tab its first grip (${JSON.stringify({ opened, tabbed })})`)
  // The whole of it, Save order too: the column scrolls inside a window 800 px tall.
  await big.page.setViewportSize({ width: 1280, height: 1200 })
  await shoot(big, 'favorites-reorder', column.getByRole('region', { name: 'Reorder favorites' }))
  await big.page.setViewportSize({ width: 1280, height: 800 })
  // The third to the top, both in sight: the list runs past the window's foot at 1280.
  await grips.first().scrollIntoViewIfNeeded()
  const from = await grips.nth(2).boundingBox()
  const to = await grips.first().boundingBox()
  const x = from.x + from.width / 2
  const y = from.y + from.height / 2
  await big.page.mouse.move(x, y)
  await big.page.mouse.down()
  for (let step = 1; step <= 12; step++) await big.page.mouse.move(x, y - ((y - to.y + 12) * step) / 12)
  await big.page.mouse.up()
  const dragged = [names[3], names[1], names[2], ...names.slice(4)]
  await until(async () => same(await reorderNames(), dragged), 'the dragged favorite first', 5_000).catch(() => {})
  check(same(await reorderNames(), dragged), `dragged by its grip, ${names[3]} is first at once (${JSON.stringify({ names: await reorderNames(), from, to })})`)
  await grips.nth(1).focus()
  await big.page.keyboard.press('ArrowDown')
  const keyed = [dragged[0], dragged[2], dragged[1], ...dragged.slice(3)]
  await until(async () => same(await reorderNames(), keyed), 'moved down by its key', 5_000).catch(() => {})
  const focused = await big.page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '')
  const said = await column.locator('p[aria-live="polite"]').textContent()
  check(same(await reorderNames(), keyed) && focused.startsWith(`Reorder ${dragged[1]}:`) && said === `${dragged[1]}, now 3 of ${keyed.length}.`,
    `the down key on ${dragged[1]}'s grip moves it third, its grip still focused, "${said}" said`)
  await paced()
  const sent = orders().length
  await column.getByRole('button', { name: 'Save order' }).focus()
  await big.page.keyboard.press('Enter')
  await until(async () => same(await namesIn(column), ['Ki', ...keyed]), 'the list in the new order', 5_000).catch(() => {})
  check(same(await namesIn(column), ['Ki', ...keyed]), `saved, his favorites show the new order at once, Ki first (${JSON.stringify(await namesIn(column))})`)
  await until(async () => (await focusOf()) === 'BUTTON Reorder favorites', 'focus back on Reorder', 5_000).catch(() => {})
  check(await focusOf() === 'BUTTON Reorder favorites', `saved by Enter, focus is back on Reorder (${await focusOf()})`)
  let made = await ordered(sent + 1, 'the order made')
  const body = bigPosts.filter(post => post?.kind === 'favorite')
  const { order, was } = made.payload.favorite
  check(made.status === 'done' && body.length === 1 && same(order.map(keyOf).map(key => listed.get(key)), keyed) && same(was.map(keyOf), before),
    `one POST, one order, of every favorite but Ki, from the order shown: ${JSON.stringify({ status: made.status, reason: made.result?.reason, posts: body.length, order, was })}`)
  await until(async () => same(await foundryKeys(big), order.map(keyOf)), 'Foundry\'s favorites in the new order', 15_000).catch(() => {})
  const sorts = [...thorin.system.favorites].sort((a, b) => a.sort - b.sort).map(f => f.sort)
  check(same(await foundryKeys(big), order.map(keyOf)) && sorts.every((sort, i) => i === 0 || sort > sorts[i - 1]),
    `the stand-in Foundry's actor keeps them in that order, by dnd5e's sorts (${JSON.stringify(thorin.system.favorites)})`)
  // The line follows the game's answer as the page next reads it.
  await until(async () => (await rollLine(big, 'Favorites'))?.includes('Order saved'), 'the rolls\' line to say the order is saved', 15_000).catch(() => {})
  const line = await rollLine(big, 'Favorites')
  check(line?.includes('Order saved'), `the rolls' line: "${line}"`)

  // Item 109 at 1280, his favorites one list at the top of Actions, the toasts in one column over
  // the left of its first rows (item 147): Stealth's roll among them, its row's whole width from
  // its left, scrolled to lie under their place, reached by Tab and rolled by Enter. Its toast
  // starts 8 px below the roll, rounded up; the roll under their place, where they'd lie, or the
  // check fails. And the log in one column: its right edge left of the combat and chat column's,
  // its centre that of the sheet's side, left of that column, to a pixel.
  await toastsGone(big)
  await paced()
  const keyRoll = column.getByRole('button', { name: /^Stealth check/ }).first()
  const keyRollShown = await keyRoll.waitFor({ timeout: 5_000 }).then(() => true, () => false)
  if (keyRollShown) {
    await keyRoll.evaluate(el => {
      let scroller = el.parentElement
      while (scroller && !(scroller.scrollHeight > scroller.clientHeight && /auto|scroll/.test(getComputedStyle(scroller).overflowY))) scroller = scroller.parentElement
      scroller ??= document.scrollingElement
      const row = document.querySelector('[role=tablist][aria-label="Character sheet"]').parentElement
      scroller.scrollTop += el.getBoundingClientRect().top - (Math.ceil(row.getBoundingClientRect().bottom) + 8 + 10)
    })
    await keyRoll.focus()
    await big.page.keyboard.press('Shift+Tab')
    await big.page.keyboard.press('Tab')
    await big.page.keyboard.press('Enter')
  }
  const keyToastShown = keyRollShown && await toastOf(big, 'Stealth check').waitFor({ timeout: 8_000 }).then(() => true, () => false)
  let keyLook = keyToastShown ? await placeNow(big, 'Stealth check') : null
  if (keyToastShown) await until(async () => (keyLook = await placeNow(big, 'Stealth check')).set === keyLook.below, 'the toasts below Stealth\'s roll', 3_000).catch(() => {})
  const onKeyRoll = keyRollShown && await keyRoll.evaluate(el => el === document.activeElement)
  {
    const { focus, toast, row } = keyLook ?? {}
    const from = row && Number.parseFloat(row)
    const under = !!focus && !!toast && focus.top - 4 < from + toast.height && focus.bottom + 4 > from && focus.left - 4 < toast.right && focus.right + 4 > toast.left
    check(keyToastShown && onKeyRoll && keyLook.ring && keyLook.set === keyLook.below && startsAt(toast, keyLook.below) && under,
      `at 1280, Stealth's roll among his favorites, under the toasts' place, reached by Tab and rolled by Enter: its toast starts 8 px below the roll, rounded up (${JSON.stringify({ keyRollShown, onKeyRoll, ...keyLook })})`)
  }
  {
    const columnLook = await big.page.evaluate(() => {
      const log = document.querySelector('[role="log"][aria-label="Roll results"]').getBoundingClientRect()
      const aside = document.querySelector('[role=tablist][aria-label="Combat or chat"]')?.parentElement.parentElement.getBoundingClientRect()
      return { log: { left: log.left, right: log.right }, aside: aside ? aside.left : null }
    })
    const { log, aside } = columnLook
    check(aside !== null && log.right <= aside && Math.abs((log.left + log.right) / 2 - aside / 2) <= 1,
      `at 1280, the toasts in one column: the log's right edge left of the combat and chat column's, its centre that of the sheet's side (${JSON.stringify(columnLook)})`)
  }
  await big.page.evaluate(() => document.activeElement?.blur())

  // Item 110 at 1280, one list: Move up from the keyboard on a favorite not first, its order lost on
  // its way: one place up at once, then back, focus on its row's control there, its ring in sight,
  // its toast drawn saying the order isn't saved, and no order stored. Within one list its row is
  // moved, not drawn anew, and React gives focus back to the element it moves as it commits: this
  // guards that, as `useRowFocus` gives focus only to a row drawn anew.
  await toastsGone(big)
  const upAt = keyed.findIndex((name, i) => i > 0 && WITH_MENUS.includes(name))
  const upName = keyed[upAt]
  const wentUp = [...keyed]
  wentUp.splice(upAt - 1, 2, keyed[upAt], keyed[upAt - 1])
  await toMove(big, panelTarget(big, upName), upName, 'Move up')
  await paced()
  const lostFrom = orders().length
  const letThrough = await losePosts(big)
  await big.page.keyboard.press('Enter')
  const upFirst = await until(async () => same(await namesIn(column), ['Ki', ...wentUp]), `${upName} up`, 2_000).then(() => true, () => false)
  await until(async () => same(await namesIn(column), ['Ki', ...keyed]), `${upName} back`, 8_000).catch(() => {})
  const putBack = await namesIn(column)
  let upBack = null
  await until(async () => {
    upBack = await moveLook(big, upName)
    return upBack.focus.name === upName && upBack.toasts.some(toast => toast.text.includes('Order not saved') && toast.width > 1)
  }, `focus back on ${upName}, its order not saved`, 8_000).catch(() => {})
  await wait(500)
  const lostTo = orders().length
  await letThrough()
  check(upFirst && same(putBack, ['Ki', ...keyed]) && upBack?.focus.name === upName && upBack.ring && inSight(upBack)
    && upBack.toasts.some(toast => toast.text.includes('Order not saved') && toast.width > 1) && lostTo === lostFrom,
  `at 1280, Move up from the keyboard on ${upName}, its order lost on its way: one place up at once, then back, focus on its row there, its ring and name in sight, its toast drawn saying "Order not saved", and no order stored (${JSON.stringify({ upFirst, putBack, focus: upBack?.focus, ring: upBack?.ring, control: upBack?.control, label: upBack?.label, toasts: upBack?.toasts.map(toast => toast.text), stored: lostTo - lostFrom })})`)

  // Move up and Move down at 390, in a favorite's menu.
  const small = await browse({ device: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, path: '/characters/sheet-thorin' })
  await small.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })
  await small.tab('Actions')
  const strip = panelOf(small)
  await until(async () => same(await namesIn(strip), ['Ki', ...keyed]), 'the phone\'s strip in the new order', 15_000)

  // Item 47: a skill and spell slots, which have no favorites entry of their own, moved from their
  // menus. Stealth up and then his slots up leaves the list as it was, for what follows.
  const smallPosts = []
  small.page.on('request', request => {
    if (request.method() === 'POST' && /\/rolls$/.test(request.url())) smallPosts.push(request.postDataJSON())
  })
  /** Tap a move in a menu, where it offers it, and close the menu where it doesn't: whether tapped. */
  async function tapMove(menu, move) {
    const item = menu.getByRole('menuitem', { name: move, exact: true })
    if (await item.count()) {
      await paced()
      await item.click()
      return true
    }
    if (await small.page.getByRole('menu').count()) {
      await small.page.keyboard.press('Escape')
      await small.page.getByRole('menu').first().waitFor({ state: 'hidden' }).catch(() => {})
    }
    return false
  }
  /** The order a move made, once the module has answered it; none where none was sent. */
  const moved = async (count, what) => ordered(count, what).catch(() => null)
  /** Until the strip shows these, and Foundry's actor keeps them so: what each then has. */
  async function kept(want, what) {
    await until(async () => same(await namesIn(strip), ['Ki', ...want]), `${what}, shown`, 5_000).catch(() => {})
    const shown = await namesIn(strip)
    await until(async () => same((await foundryKeys(small)).map(key => listed.get(key)), want), `${what}, in Foundry`, 15_000).catch(() => {})
    return { shown, foundry: (await foundryKeys(small)).map(key => listed.get(key)) }
  }
  const slotsAt = keyed.indexOf('1st Level')
  const swapped = [...keyed]
  swapped.splice(slotsAt, 2, 'Stealth', '1st Level')
  const stealth = strip.getByRole('button', { name: /^Stealth check/ })
  await stealth.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await small.hold(stealth, 600)
  menu = small.page.getByRole('menu', { name: /^Stealth check/ })
  let look = await lookIfOpen(menu)
  check(slotsAt > 0 && keyed[slotsAt + 1] === 'Stealth' && same(look?.items, [...ROLL_WAYS, 'Move up', 'Move down']),
    `at 390, his slots just above Stealth and neither first, a held touch on Stealth opens its roll's menu, its ways to roll, then "Move up" and "Move down" (${JSON.stringify({ keyed: keyed.slice(0, slotsAt + 2), items: look?.items })})`)
  if (look) await shoot(small, 'favorites-skill-menu')
  let sentBefore = orders().length
  let tapped = await tapMove(menu, 'Move up')
  let now = await kept(swapped, 'Stealth above his slots')
  made = tapped ? await moved(sentBefore + 1, 'Stealth moved up in Foundry') : null
  // Nothing rolled. The POSTs alone can't say so where the game takes no rolls, as in the plain run
  // since part 11 turned them off ("Only you see these rolls for now"): a roll there is only on the
  // page, behind its rolls' button once its dice have landed. The phone, opened for this part, has
  // thrown none before.
  const rolled = await rollsSaying(small, 'Stealth check')
  check(same(now.shown, ['Ki', ...swapped]) && made?.status === 'done' && made.payload.favorite.order.map(keyOf)[slotsAt] === 'skill:ste' && same(now.foundry, swapped)
    && smallPosts.length === 1 && smallPosts[0]?.kind === 'favorite' && rolled.listed === 0 && !rolled.tumbled,
  `Move up puts Stealth above his slots at once, made as an order with skill:ste there, and Foundry's actor keeps it; nothing rolled: the phone's one POST a favorite's, no dice tumbling and no "Stealth check" among its rolls (${JSON.stringify({ shown: now.shown.slice(0, slotsAt + 3), made: made?.status, reason: made?.result?.reason, posts: smallPosts.map(post => post?.kind), rolled })})`)
  // Held by its name's own element: at 390 the row's middle can lie on its dots, which are their own.
  // Once the toast of Stealth's move has gone: said and not drawn since item 104, it still waits,
  // so that the next hold starts as it always has.
  await toastsGone(small)
  const slotsName = panelRow(small, '1st Level').getByText('1st Level', { exact: true })
  await slotsName.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await small.hold(slotsName, 600)
  menu = small.page.getByRole('menu', { name: '1st Level', exact: true })
  look = await lookIfOpen(menu)
  check(same(look?.items, ['Move up', 'Move down']), `a held touch on his slots' name opens "1st Level", "Move up" and "Move down" alone (${JSON.stringify(look?.items ?? null)})`)
  if (look) await shoot(small, 'favorites-slots-menu')
  sentBefore = orders().length
  tapped = await tapMove(menu, 'Move up')
  now = await kept(keyed, 'his slots above Stealth again')
  made = tapped ? await moved(sentBefore + 1, 'his slots moved up in Foundry') : null
  check(same(now.shown, ['Ki', ...keyed]) && made?.status === 'done' && made.payload.favorite.order.map(keyOf)[slotsAt] === 'slots:spell1' && same(now.foundry, keyed),
    `Move up puts his slots back above Stealth at once, made as an order with slots:spell1 there, and Foundry's actor keeps it (${JSON.stringify({ shown: now.shown.slice(0, slotsAt + 3), made: made?.status, reason: made?.result?.reason })})`)
  await toastsGone(small)
  // What follows waits on its own orders, counted from here.
  const base = orders().length

  const at = keyed.findIndex((name, i) => i > 0 && i < keyed.length - 1 && WITH_MENUS.includes(name))
  const name = keyed[at]
  const target = panelTarget(small, name)
  await target.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await small.hold(target, 600)
  menu = small.page.getByRole('menu', { name, exact: true })
  await menu.waitFor({ timeout: 5_000 })
  check(same(await itemsOf(menu), ['Remove from favorites', 'Move up', 'Move down']), `at 390, ${name}'s menu among them: ${JSON.stringify(await itemsOf(menu))}`)
  await shoot(small, 'favorites-menu')
  await paced()
  await menu.getByRole('menuitem', { name: 'Move up', exact: true }).click()
  const up = [...keyed]
  up.splice(at - 1, 2, keyed[at], keyed[at - 1])
  await until(async () => same(await namesIn(strip), ['Ki', ...up]), 'moved up', 5_000).catch(() => {})
  check(same(await namesIn(strip), ['Ki', ...up]), `Move up puts ${name} one up at once (${JSON.stringify(await namesIn(strip))})`)
  made = await ordered(base + 1, 'moved up in Foundry')
  await until(async () => same((await foundryKeys(small)).map(key => listed.get(key)), up), 'Foundry\'s order with it up', 15_000).catch(() => {})
  check(made.status === 'done' && same((await foundryKeys(small)).map(key => listed.get(key)), up), `made, Foundry's actor keeps it one up (${made.status})`)
  const first = at - 1 === 0
  await small.hold(panelTarget(small, name), 600)
  menu = small.page.getByRole('menu', { name, exact: true })
  await menu.waitFor({ timeout: 5_000 })
  check(same(await itemsOf(menu), ['Remove from favorites', ...(first ? [] : ['Move up']), 'Move down']), `its menu then: ${JSON.stringify(await itemsOf(menu))}`)
  await paced()
  await menu.getByRole('menuitem', { name: 'Move down', exact: true }).click()
  await until(async () => same(await namesIn(strip), ['Ki', ...keyed]), 'moved down', 5_000).catch(() => {})
  check(same(await namesIn(strip), ['Ki', ...keyed]), `Move down puts it back at once (${JSON.stringify(await namesIn(strip))})`)
  made = await ordered(base + 2, 'moved down in Foundry')
  await until(async () => same((await foundryKeys(small)).map(key => listed.get(key)), keyed), 'Foundry\'s order with it back', 15_000).catch(() => {})
  check(made.status === 'done' && same((await foundryKeys(small)).map(key => listed.get(key)), keyed), `made, Foundry's actor keeps it back (${made.status})`)
  await toastsGone(small)
  await strip.getByRole('button', { name: 'Reorder favorites' }).evaluate(el => el.scrollIntoView({ block: 'center' }))
  await shoot(small, 'favorites-list')
  check(await sideways(small.page) === 0, 'nothing sideways at 390')

  // Item 48: while an order is on its way, its result lost so that it stays so, the Wand of Frost
  // made a favorite in Foundry reaches the sheet, last; shown last, its Move up names it, and the
  // order shown before it. One wait for room under the limit makes room for both orders, so nothing
  // waits between them: the app takes an order fetched and never answered as lost, no longer on its
  // way, ROLL_ANSWER_WITHIN after it was fetched, and the Move up must come before that.
  const ROLL_ANSWER_WITHIN = 75_000
  await paced()
  await stopFetching()
  const ahead = orders().length
  const again = panelTarget(small, name)
  await again.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await small.hold(again, 600)
  menu = small.page.getByRole('menu', { name, exact: true })
  await menu.waitFor({ timeout: 5_000 })
  await menu.getByRole('menuitem', { name: 'Move up', exact: true }).click()
  await until(() => orders().length > ahead, 'the order posted', 15_000)
  const { id: lostId } = orders()[ahead]
  relay.lose = sent => sent.type === 'command.result' && sent.data?.id === lostId
  startFetching()
  const sent48 = orders()[ahead].payload.favorite.order.map(keyOf)
  await until(async () => posted.some(p => p.lost && p.data?.id === lostId) && same(await foundryKeys(small), sent48), 'the order made in Foundry, its result lost', 20_000)
  await thorin.system.addFavorite({ type: 'item', id: '.Item.wandfrost' })
  await until(async () => (await namesIn(strip)).at(-1) === 'Wand of Frost', 'the Wand of Frost last among them', 15_000)
  const frost = panelTarget(small, 'Wand of Frost')
  await frost.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await small.hold(frost, 600)
  menu = small.page.getByRole('menu', { name: 'Wand of Frost', exact: true })
  await menu.waitFor({ timeout: 5_000 })
  const answer = small.page.waitForResponse(r => r.request().method() === 'POST' && /\/rolls$/.test(r.url()))
  await menu.getByRole('menuitem', { name: 'Move up', exact: true }).click()
  const status = (await answer).status()
  const [waited, since] = sql(`select status, extract(epoch from now() - "claimedAt") * 1000 from roll_request where id = '${lostId}'`).split('|')
  const onItsWay = waited === 'claimed' && Number(since) < ROLL_ANSWER_WITHIN
  relay.lose = null
  const shown = [...sent48, 'item:wandfrost']
  const wanted = [...sent48.slice(0, -1), 'item:wandfrost', sent48.at(-1)]
  made = status === 202 ? await ordered(ahead + 2, 'the Wand of Frost moved up') : null
  await until(async () => same(await foundryKeys(small), wanted), 'Foundry\'s order with the Wand one up', 15_000).catch(() => {})
  check(status === 202 && onItsWay && made?.status === 'done' && same(made.payload.favorite.was.map(keyOf), shown)
    && same(made.payload.favorite.order.map(keyOf), wanted) && same(await foundryKeys(small), wanted),
  `an order on its way, the Wand of Frost made a favorite in Foundry is last, and its Move up is taken (${status}) and made from the order shown, the Wand among it, Foundry keeping it one up (${JSON.stringify({ waited, since: Math.round(Number(since)), made: made?.status, reason: made?.result?.reason, favorite: made?.payload?.favorite })})`)
  await small.view.close()

  // Items 74 and 75 at 1366: the sheet beside the chat's column is 866 px, under the 936 his
  // favorites' own column needs, so they're at the top of Actions, their card some 790 px wide, over
  // the 720 two lists need.
  const wide = await browse({ device: { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2 }, path: '/characters/sheet-thorin' })
  await wide.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })
  await wide.tab('Actions')
  const top = panelOf(wide)
  const reorderTop = top.getByRole('button', { name: 'Reorder favorites' })
  await reorderTop.waitFor({ timeout: 15_000 })
  /** The names in each of the strip's own lists, in order: one list, or two side by side. */
  const listsOf = () => top.evaluate(panel => [...panel.querySelectorAll('ul')].filter(list => !list.closest('li'))
    .map(list => [...list.children].map(row => row.querySelector('.font-medium')?.textContent)))
  /** What has focus: its tag, its row's name, and which of the strip's lists that row is in, from 0. */
  const focusAt = () => top.evaluate(panel => {
    const active = document.activeElement
    const row = active?.closest('li')
    const lists = [...panel.querySelectorAll('ul')].filter(list => !list.closest('li'))
    return { tag: active?.tagName ?? null, name: row?.querySelector('.font-medium')?.textContent ?? null, list: row ? lists.indexOf(row.parentElement) : -1 }
  })
  const all = await namesIn(top)
  const half = Math.ceil(all.length / 2)
  await until(async () => (await listsOf()).length === 2, 'two lists at 1366', 10_000).catch(() => {})
  let lists = await listsOf()
  const tag = await top.evaluate(panel => panel.tagName)
  check(tag === 'SECTION' && same(lists, [all.slice(0, half), all.slice(half)]),
    `at 1366, too narrow for their column, his favorites are at the top of Actions in two lists, the first half first (${JSON.stringify({ tag, lists })})`)

  // Item 75: Reorder closed, by Cancel and by Save order, leaves two lists that follow the window.
  await toastsGone(wide)
  await reorderTop.click()
  const cancel = top.getByRole('button', { name: 'Cancel', exact: true })
  await cancel.waitFor({ timeout: 5_000 })
  await cancel.click()
  await reorderTop.waitFor({ timeout: 5_000 })
  await until(async () => (await listsOf()).length === 2, 'two lists once Reorder is cancelled', 5_000).catch(() => {})
  lists = await listsOf()
  check(same(lists, [all.slice(0, half), all.slice(half)]), `Reorder opened and closed by Cancel: still two lists (${JSON.stringify(lists)})`)
  // By its grips' keys, the Longsword last of the first list, Stealth first of the second and his
  // 1st Level slots second: each in turn from the top, its grip's up key until it's in its place.
  await reorderTop.focus()
  await wide.page.keyboard.press('Enter')
  const gripsTop = top.getByRole('button', { name: /^Reorder .*: drag it, or press the up and down arrows$/ })
  await gripsTop.first().waitFor({ timeout: 5_000 })
  const reorderedTop = () => gripsTop.evaluateAll(grips => grips.map(grip => grip.getAttribute('aria-label').replace(/^Reorder (.*): drag it, or press the up and down arrows$/, '$1')))
  const BOUNDARY = ['Longsword', 'Stealth', '1st Level']
  const placed = (await reorderedTop()).filter(name => !BOUNDARY.includes(name))
  placed.splice(half - 2, 0, ...BOUNDARY)
  for (const [at, name] of placed.entries()) {
    for (let from = (await reorderedTop()).indexOf(name); from > at; from--) {
      await gripsTop.nth(from).focus()
      await wide.page.keyboard.press('ArrowUp')
      await until(async () => (await reorderedTop())[from - 1] === name, `${name} up one`, 5_000).catch(() => {})
    }
  }
  await paced()
  const sentTop = orders().length
  await top.getByRole('button', { name: 'Save order' }).focus()
  await wide.page.keyboard.press('Enter')
  // Item 104: where a toast is drawn on this page, by Reorder's, which is drawn as before and alone
  // in the log, so lies where a favorite's own move's would.
  const drawnBox = await toastBox(wide, 'Favorites')
  const twoLists = [['Ki', ...placed].slice(0, half), ['Ki', ...placed].slice(half)]
  await until(async () => same(await listsOf(), twoLists), 'two lists in the new order', 5_000).catch(() => {})
  lists = await listsOf()
  made = await ordered(sentTop + 1, 'the order saved at 1366')
  await until(async () => same(await foundryKeys(wide), made.payload.favorite.order.map(keyOf)), 'Foundry\'s favorites in the order saved at 1366', 15_000).catch(() => {})
  check(same(lists, twoLists) && made.status === 'done' && same(await foundryKeys(wide), made.payload.favorite.order.map(keyOf)),
    `Reorder's order saved: two lists at once, in the new order; made, and Foundry keeps it (${JSON.stringify({ lists, made: made.status, reason: made.result?.reason })})`)
  await toastsGone(wide)
  await shoot(wide, 'favorites-two-lists', top)
  // Item 110: focus on the first of the second list, Stealth's roll, from the keyboard, as the card
  // is drawn anew in one list and in two again.
  await top.getByRole('button', { name: /^Stealth check/ }).focus()
  const focusedTwo = await focusAt()
  await wide.page.setViewportSize({ width: 1024, height: 768 })
  await until(async () => (await listsOf()).length === 1, 'one list at 1024', 5_000).catch(() => {})
  const narrowed = await listsOf()
  await until(async () => (await focusAt()).name === 'Stealth', 'focus on Stealth in one list', 3_000).catch(() => {})
  const focusedOne = await focusAt()
  await wide.page.setViewportSize({ width: 1366, height: 768 })
  await until(async () => same(await listsOf(), twoLists), 'two lists at 1366 again', 5_000).catch(() => {})
  lists = await listsOf()
  await until(async () => (await focusAt()).list === 1, 'focus on Stealth in the second list', 3_000).catch(() => {})
  const focusedAgain = await focusAt()
  await wide.page.evaluate(() => document.activeElement?.blur())
  check(narrowed.length === 1 && same(lists, twoLists), `narrowed to 1024, one list; widened to 1366 again, two: the card drawn after Reorder is watched (${JSON.stringify({ narrowed: narrowed.length, lists })})`)
  const onStealth = list => ({ tag: 'BUTTON', name: 'Stealth', list })
  check(same(focusedTwo, onStealth(1)) && same(focusedOne, onStealth(0)) && same(focusedAgain, onStealth(1)),
    `focus on Stealth's roll, first of the second list, stays on it as the card is drawn anew: in the one list at 1024, and in the second again at 1366 (${JSON.stringify({ focusedTwo, focusedOne, focusedAgain })})`)

  // Item 74: a favorite moved from the keyboard to the other list keeps focus there, as one moved
  // within a list does: an item's from its own menu, a skill's from its roll's, spell slots' from
  // theirs. Each move made, and Foundry keeping its order.
  /**
   * A move from the keyboard: focus on what opens the row's menu, Shift+F10, the down key to the
   * move and Enter; `watch`, where given, right then, before the order is made; until the order it
   * sends is made, and Foundry keeps it. The order made, and what `watch` saw.
   */
  async function keyMove(control, title, move, watch) {
    await toastsGone(wide)
    await toMove(wide, control, title, move)
    await paced()
    const sent = orders().length
    await wide.page.keyboard.press('Enter')
    const seen = await watch?.()
    const done = await ordered(sent + 1, `${move} made`)
    await until(async () => same(await foundryKeys(wide), done.payload.favorite.order.map(keyOf)), `Foundry's favorites after ${move}`, 15_000).catch(() => {})
    return { done, kept: same(await foundryKeys(wide), done.payload.favorite.order.map(keyOf)), seen }
  }
  /**
   * Right after a move of `name` from its own menu: until its toast is in the log, found by its
   * label alone, whatever its words say then, and focus is on its row, polled every 100 ms for up
   * to 8 s; then what `moveLook` sees, and an in-page watch, from then, of that toast's words,
   * which notes how it's drawn the first time they say the order is saved (`savedLook`). `found`
   * false where they never were, so that the check says so.
   */
  async function saidOfMove(who, name) {
    let look = null
    const found = await until(async () => {
      look = await moveLook(who, name)
      return look.toast !== null && look.focus.name === name
    }, `${name}'s move said, and focus on it`, 8_000).then(() => true, () => false)
    if (look?.toast) {
      await who.page.evaluate(id => {
        const log = document.querySelector('[role="log"][aria-label="Roll results"]')
        const note = () => {
          const toast = log.querySelector(`[data-roll-toast="${CSS.escape(id)}"]`)
          if (globalThis.__orderSaved || !toast || !/order saved/i.test(toast.textContent)) return
          const drawn = [...log.querySelectorAll('[data-roll-toast]')].filter(each => each.getBoundingClientRect().width > 1 || each.getBoundingClientRect().height > 1).length
          const { width, height } = toast.getBoundingClientRect()
          globalThis.__orderSaved = { id, text: toast.textContent, width, height, drawn }
        }
        globalThis.__orderSaved = null
        new MutationObserver(note).observe(log, { childList: true, subtree: true, characterData: true })
        note()
      }, look.toast.id)
    }
    return { found, ...look }
  }
  /**
   * What the toast `saidOfMove` watches looked like once it said the order was saved: polled for up
   * to 8 s.
   */
  async function savedLook(who) {
    let saved = null
    await until(async () => (saved = await who.page.evaluate(() => globalThis.__orderSaved ?? null)) !== null, 'the move\'s toast to say the order is saved', 8_000).catch(() => {})
    return saved
  }
  const onPage = [...placed]
  /** The two lists `onPage` makes, Ki first. */
  const splitPage = () => [['Ki', ...onPage].slice(0, half), ['Ki', ...onPage].slice(half)]
  /** `onPage` with a favorite moved one place, up (-1) or down (1). */
  const step = (name, by) => {
    const at = onPage.indexOf(name)
    onPage.splice(at, 1)
    onPage.splice(at + by, 0, name)
  }
  /** After a move: its order, the lists, and where focus is once it has settled on `name`. */
  async function afterMove(name) {
    await until(async () => same(await listsOf(), splitPage()), 'the lists in the order moved', 5_000).catch(() => {})
    await until(async () => (await focusAt()).name === name, `focus on ${name}`, 5_000).catch(() => {})
    return { lists: await listsOf(), focus: await focusAt() }
  }
  let byKey = await keyMove(panelTarget(wide, 'Longsword'), 'Longsword', 'Move down', () => saidOfMove(wide, 'Longsword'))
  step('Longsword', 1)
  let after = await afterMove('Longsword')
  check(byKey.done.status === 'done' && byKey.kept && same(after.lists, splitPage()) && after.lists[1][0] === 'Longsword' && same(after.focus, { tag: 'BUTTON', name: 'Longsword', list: 1 }),
    `Move down on the Longsword, last of the first list, puts it first in the second, focus on its name there (${JSON.stringify({ made: byKey.done.status, kept: byKey.kept, ...after })})`)
  // Item 104: its move's toast said and not drawn, at the very place a drawn one lies over it. The
  // focused control under Reorder's toast's box, or the check fails rather than pass with nothing
  // there to cover.
  {
    const { found, toast, drawn, focus, control, label } = byKey.seen
    const under = drawnBox !== null && focus.top < drawnBox.bottom && focus.left < drawnBox.right && focus.right > drawnBox.left
    check(found && toast.width <= 1 && toast.height <= 1 && drawn === 0 && [...control, ...label].length === 8 && [...control, ...label].every(Boolean) && under,
      `Move down on the Longsword, at the top of the second list where the toasts show: its move's toast said in the log and not drawn, its name and focus ring in sight at every point (${JSON.stringify({ found, toast, drawn, control, label, focus, drawnBox, margin: drawnBox && Math.round(drawnBox.bottom - focus.top) })})`)
    const saved = await savedLook(wide)
    check(saved !== null && saved.id === toast?.id && saved.width <= 1 && saved.height <= 1 && saved.drawn === 0,
      `once the order is made, the same toast says "Order saved", still said and not drawn (${JSON.stringify(saved)})`)
  }
  await toastsGone(wide)
  await shoot(wide, 'favorites-moved-focus', top)
  byKey = await keyMove(top.getByRole('button', { name: /^Stealth check/ }), /^Stealth check/, 'Move down')
  step('Stealth', 1)
  after = await afterMove('Stealth')
  check(byKey.done.status === 'done' && byKey.kept && same(after.lists, splitPage()) && after.lists[1][0] === 'Stealth' && same(after.focus, { tag: 'BUTTON', name: 'Stealth', list: 1 }),
    `Move down on Stealth, now last of the first list, puts it first in the second, focus on its roll there (${JSON.stringify({ made: byKey.done.status, kept: byKey.kept, ...after })})`)
  // Item 109: Enter on Stealth's roll, where Reorder's toast lay, rolls it, and its toast starts 8 px
  // below the roll, its name and ring in sight; a click on the page's header, and they're back below
  // the row; the roll clicked with the mouse, and its toast lies at its place, over it (focus-Q2 A).
  const stealthRoll = top.getByRole('button', { name: /^Stealth check/ })
  await paced()
  await wide.page.keyboard.press('Enter')
  const keyToast = await toastOf(wide, 'Stealth check').waitFor({ timeout: 8_000 }).then(() => true, () => false)
  let byEnter = await placeNow(wide, 'Stealth check')
  if (keyToast) await until(async () => (byEnter = await placeNow(wide, 'Stealth check')).set === byEnter.below, 'the toasts below Stealth\'s roll', 3_000).catch(() => {})
  {
    const look = await moveLook(wide, 'Stealth')
    const { focus } = look
    const under = drawnBox !== null && focus.top < drawnBox.bottom && focus.left < drawnBox.right && focus.right > drawnBox.left
    check(keyToast && focus.name === 'Stealth' && look.ring && byEnter.set === byEnter.below && startsAt(byEnter.toast, byEnter.below) && inSight(look) && under,
      `Enter on Stealth's roll, under the toasts' place, rolls it, and its toast starts 8 px below the roll, rounded up, its name and focus ring in sight at every point (${JSON.stringify({ keyToast, ...byEnter, control: look.control, label: look.label, drawnBox })})`)
  }
  const blank = await wide.page.evaluate(() => {
    const header = document.querySelector('a[aria-label="All characters"], a[aria-label="Your campaigns"]')?.closest('header') ?? document.querySelector('header')
    if (!header) return null
    const { left, right, top, bottom } = header.getBoundingClientRect()
    const y = (top + bottom) / 2
    for (let x = left + 4; x < right; x += 8) {
      const at = document.elementFromPoint(x, y)
      if (at && header.contains(at) && !at.closest('a, button, input, select, textarea, summary, label, [tabindex]')) return { x, y }
    }
    return null
  })
  if (blank) await wide.page.mouse.click(blank.x, blank.y)
  let byHeader = await placeNow(wide, 'Stealth check')
  await until(async () => (byHeader = await placeNow(wide, 'Stealth check')).set === byHeader.row, 'the toasts back below the row', 3_000).catch(() => {})
  check(blank !== null && byHeader.focus === null && byHeader.set === byHeader.row && (byHeader.toast === null || startsAt(byHeader.toast, byHeader.row)),
    `a click on the page's header, and the toasts are back 8 px below the row (${JSON.stringify({ blank, ...byHeader })})`)
  await toastsGone(wide)
  await paced()
  await stealthRoll.click()
  const mouseToast = await toastOf(wide, 'Stealth check').waitFor({ timeout: 8_000 }).then(() => true, () => false)
  await wait(300)
  const byMouse = await placeNow(wide, 'Stealth check')
  const onRoll = await stealthRoll.evaluate(el => el === document.activeElement)
  {
    const { focus, toast } = byMouse
    const over = !!focus && !!toast && toast.top < focus.bottom && toast.bottom > focus.top && toast.left < focus.right && toast.right > focus.left
    check(mouseToast && onRoll && byMouse.set === byMouse.row && startsAt(toast, byMouse.row) && over,
      `Stealth's roll clicked with the mouse: its toast lies at its place, 8 px below the row, over the roll (${JSON.stringify({ mouseToast, onRoll, ...byMouse })})`)
  }
  byKey = await keyMove(panelTarget(wide, '1st Level'), '1st Level', 'Move up')
  step('1st Level', -1)
  after = await afterMove('1st Level')
  check(byKey.done.status === 'done' && byKey.kept && same(after.lists, splitPage()) && after.lists[1][0] === '1st Level' && same(after.focus, { tag: 'DIV', name: '1st Level', list: 1 }),
    `Move up on his 1st Level slots, second in the second list, puts them first there, within their list, focus still on their row (${JSON.stringify({ made: byKey.done.status, kept: byKey.kept, ...after })})`)
  byKey = await keyMove(panelTarget(wide, '1st Level'), '1st Level', 'Move up')
  step('1st Level', -1)
  after = await afterMove('1st Level')
  check(byKey.done.status === 'done' && byKey.kept && same(after.lists, splitPage()) && after.lists[0].at(-1) === '1st Level' && after.lists[1][0] === 'Longsword' && same(after.focus, { tag: 'DIV', name: '1st Level', list: 0 }),
    `Move up on his 1st Level slots, first of the second list, puts them last of the first, focus on their row there (${JSON.stringify({ made: byKey.done.status, kept: byKey.kept, ...after })})`)
  // Item 110: Move down on them again from the keyboard, its order lost on its way: first of the
  // second list at once, then back last of the first, focus on their row there, its ring in sight,
  // its toast drawn saying the order isn't saved, and no order stored.
  {
    await toastsGone(wide)
    await toMove(wide, panelTarget(wide, '1st Level'), '1st Level', 'Move down')
    await paced()
    const from = orders().length
    const letThrough = await losePosts(wide)
    await wide.page.keyboard.press('Enter')
    const crossed = await until(async () => (await listsOf())[1]?.[0] === '1st Level', 'his slots first of the second list', 2_000).then(() => true, () => false)
    await until(async () => same(await listsOf(), splitPage()), 'his slots back', 8_000).catch(() => {})
    const back = await listsOf()
    let look = null
    await until(async () => {
      look = await moveLook(wide, '1st Level')
      return look.focus.name === '1st Level' && look.toasts.some(toast => toast.text.includes('Order not saved') && toast.width > 1)
    }, 'focus back on his slots, their order not saved', 8_000).catch(() => {})
    const focus = await focusAt()
    await wait(500)
    const to = orders().length
    await letThrough()
    check(crossed && same(back, splitPage()) && back[0].at(-1) === '1st Level' && same(focus, { tag: 'DIV', name: '1st Level', list: 0 }) && look?.ring && inSight(look)
      && look.toasts.some(toast => toast.text.includes('Order not saved') && toast.width > 1) && to === from,
    `Move down on his slots from the keyboard, its order lost on its way: first of the second list at once, then back last of the first, focus on their row there, its ring and name in sight, its toast drawn saying "Order not saved", and no order stored (${JSON.stringify({ crossed, back, focus, ring: look?.ring, control: look?.control, label: look?.label, toasts: look?.toasts.map(toast => toast.text), stored: to - from })})`)
  }

  // Item 74: one open to its description stays open as Favorites is hidden and shown, and as it's
  // moved to the other list by the mouse, focus following it there.
  const longsword = () => panelTarget(wide, 'Longsword')
  await toastsGone(wide)
  await longsword().click()
  await until(async () => (await longsword().getAttribute('aria-expanded')) === 'true', 'the Longsword open', 5_000).catch(() => {})
  const heading = top.getByRole('button', { name: /^Favorites/, expanded: true })
  await heading.click()
  // Hidden, the card is 0 wide, and its favorites in one list.
  await until(async () => (await listsOf()).length === 1, 'one list while hidden', 5_000).catch(() => {})
  await top.getByRole('button', { name: /^Favorites/, expanded: false }).click()
  await until(async () => same(await listsOf(), splitPage()), 'two lists once Favorites is shown', 5_000).catch(() => {})
  lists = await listsOf()
  let isOpen = await longsword().getAttribute('aria-expanded')
  check(same(lists, splitPage()) && lists[1][0] === 'Longsword' && isOpen === 'true',
    `the Longsword, first of the second list, opened; Favorites hidden and shown again by its heading: still open there (${JSON.stringify({ lists, isOpen })})`)
  await toastsGone(wide)
  const swordMenu = await menuOf(wide, longsword(), 'Longsword')
  await paced()
  const sentOpen = orders().length
  await swordMenu.getByRole('menuitem', { name: 'Move up', exact: true }).click()
  made = await ordered(sentOpen + 1, 'the Longsword moved up by the mouse')
  step('Longsword', -1)
  after = await afterMove('Longsword')
  isOpen = await longsword().getAttribute('aria-expanded')
  check(made.status === 'done' && same(after.lists, splitPage()) && after.lists[0].at(-1) === 'Longsword' && isOpen === 'true' && same(after.focus, { tag: 'BUTTON', name: 'Longsword', list: 0 }),
    `moved up by a right-click, the Longsword is last of the first list, still open, focus on its name (${JSON.stringify({ made: made.status, isOpen, ...after })})`)
  await toastsGone(wide)
  await shoot(wide, 'favorites-moved-open', top)

  // Item 74, by the mouse too: moved to a place out of sight, the page scrolls to it. The Longsword,
  // last of the first list, its name in sight and the top of the card above the sheet's scroller.
  /**
   * The sheet's scroller, scrolled first by `by` pixels: how far it's scrolled, where the
   * Longsword's name is in it, and whether that name and the second list's first row are wholly in
   * its sight.
   */
  const sightOf = (by = 0) => top.evaluate((panel, by) => {
    let scroller = panel.parentElement
    while (scroller && !(scroller.scrollHeight > scroller.clientHeight && /auto|scroll/.test(getComputedStyle(scroller).overflowY))) scroller = scroller.parentElement
    scroller ??= document.scrollingElement
    scroller.scrollTop += by
    const box = scroller === document.scrollingElement ? { top: 0, bottom: innerHeight } : scroller.getBoundingClientRect()
    const inSight = element => {
      const rect = element?.getBoundingClientRect()
      return !!rect && rect.top >= box.top && rect.bottom <= box.bottom
    }
    const lists = [...panel.querySelectorAll('ul')].filter(list => !list.closest('li'))
    const name = [...panel.querySelectorAll('li')].find(row => row.querySelector('.font-medium')?.textContent === 'Longsword')?.querySelector(':scope > div > button')
    return { scrolled: Math.round(scroller.scrollTop), at: Math.round((name?.getBoundingClientRect().top ?? 0) - box.top), name: inSight(name), second: inSight(lists[1]?.firstElementChild) }
  }, by)
  await toastsGone(wide)
  const outOfSight = await sightOf((await sightOf()).at - 100)
  const sightMenu = await menuOf(wide, longsword(), 'Longsword')
  await paced()
  const sentSight = orders().length
  await sightMenu.getByRole('menuitem', { name: 'Move down', exact: true }).click()
  made = await ordered(sentSight + 1, 'the Longsword moved down by the mouse, out of sight')
  step('Longsword', 1)
  after = await afterMove('Longsword')
  await until(async () => (await sightOf()).name, 'the Longsword scrolled to', 5_000).catch(() => {})
  const scrolledTo = await sightOf()
  check(outOfSight.name && !outOfSight.second && made.status === 'done' && same(after.lists, splitPage()) && after.lists[1][0] === 'Longsword' && same(after.focus, { tag: 'BUTTON', name: 'Longsword', list: 1 }) && scrolledTo.name && scrolledTo.scrolled < outOfSight.scrolled,
    `moved down by a right-click while the top of his favorites is out of sight, the Longsword is first of the second list, focus on its name, and the sheet has scrolled to it (${JSON.stringify({ made: made.status, outOfSight, scrolledTo, ...after })})`)

  // Item 103: a favorite listed inside another keeps its place there. The Staff of Embers, made a
  // favorite in Foundry as item 48's Wand of Frost is, opened among them lists Cast Fireball, a
  // favorite too, beneath it: its menu there has Remove from favorites alone, and its own row among
  // them still moves it. Part 14 runs last, so the Staff stays a favorite.
  await toastsGone(wide)
  await thorin.system.addFavorite({ type: 'item', id: '.Item.staff' })
  await until(async () => (await namesIn(top)).includes('Staff of Embers'), 'the Staff of Embers among his favorites', 15_000)
  const staff = panelTarget(wide, 'Staff of Embers')
  await staff.scrollIntoViewIfNeeded()
  await staff.click()
  const beneath = top.getByRole('list', { name: 'Staff of Embers: its other activities' }).locator('span[tabindex="0"]').filter({ hasText: /^Cast Fireball/ }).first()
  await beneath.waitFor({ timeout: 5_000 })
  const insideMenu = await menuOf(wide, beneath, 'Cast Fireball')
  const inside = await itemsOf(insideMenu)
  await closeMenu(wide, insideMenu)
  await staff.click()
  await beneath.waitFor({ state: 'detached', timeout: 5_000 }).catch(() => {})
  const ownMenu = await menuOf(wide, panelTarget(wide, 'Cast Fireball'), 'Cast Fireball')
  const own = await itemsOf(ownMenu)
  await closeMenu(wide, ownMenu)
  check(same(inside, ['Remove from favorites']) && own[0] === 'Remove from favorites' && (own.includes('Move up') || own.includes('Move down')),
    `a favorite listed inside another, Cast Fireball beneath the Staff of Embers opened among his favorites, has Remove from favorites alone in its menu there; its own row among them still moves it (${JSON.stringify({ inside, own })})`)
  await wide.view.close()
  await big.view.close()
}

// =================================================================================================
// 5. The wands
// =================================================================================================
part('5. the wands')
await desk.tab('Actions')
{
  const scope = tabOf(desk)
  for (const [wand, burst, item] of [['Wand of Frost', 'Frost Burst', 'wandfrost'], ['Wand of Sparks', 'Spark Burst', 'wandsparks']]) {
    const row = rowTarget(scope, wand)
    if (await row.getAttribute('aria-expanded') !== 'true') await row.click()
    const sub = rowTarget(scope, burst)
    await sub.waitFor({ timeout: 10_000 })
    await addFrom(desk, sub, burst, ['Add to favorites'], ['activity', `.Item.${item}.Activity.burst`], `${wand}'s ${burst}`)
  }
  check(thorin.system.favorites.some(f => f.id === '.Item.wandfrost.Activity.burst') && thorin.system.favorites.some(f => f.id === '.Item.wandsparks.Activity.burst'),
    'both wands\' activities of one id are kept in Foundry, each by its item')
  await until(async () => (await panelNames()).includes('Frost Burst') && (await panelNames()).includes('Spark Burst'), 'both among his favorites', 15_000)
  check(same((await panelNames()).slice(-2), ['Frost Burst', 'Spark Burst']), `two rows among his favorites: ${JSON.stringify(await panelNames())}`)
  const menu = await menuOf(desk, panelTarget(desk, 'Frost Burst'), 'Frost Burst')
  // Changed on purpose (module 0.47.0): next to last among them, it may move up or down.
  check(same(await itemsOf(menu), ['Remove from favorites', 'Move up', 'Move down']), `among his favorites, Frost Burst's menu: "Remove from favorites", "Move up", "Move down" (${JSON.stringify(await itemsOf(menu))})`)
  const made = await chosen(menu, 'Remove from favorites', 'Frost Burst removed')
  await until(async () => !(await panelNames()).includes('Frost Burst'), 'Frost Burst to go', 15_000)
  check(made.status === 'done' && made.result?.favorited === false && !thorin.system.favorites.some(f => f.id === '.Item.wandfrost.Activity.burst')
    && thorin.system.favorites.some(f => f.id === '.Item.wandsparks.Activity.burst') && (await panelNames()).includes('Spark Burst'),
  'removed from among them, Frost Burst goes from Foundry and the panel; Spark Burst stays in both')
}
if (DND5E6) {
  check(game.system.version === '6.0.5', 'all of it under dnd5e 6.0.5\'s stand-ins')
  await putInOrder()
  await finish()
}

// =================================================================================================
// 8. Foundry first
// =================================================================================================
part('8. made a favorite in Foundry meanwhile')
await desk.tab('Inventory')
{
  const scope = tabOf(desk)
  const potion = rowTarget(scope, 'Potion of Healing')
  await potion.waitFor({ timeout: 15_000 })
  await stopFetching()
  relay.lose = sent => sent.type === 'character.updated' && sent.data?.character?.id === 'thorin'
  await thorin.system.addFavorite({ type: 'item', id: '.Item.potion' })
  const updates = port.updates
  await wait(1500)
  const menu = await menuOf(desk, potion, 'Potion of Healing')
  const items = await itemsOf(menu)
  const count = favorites().length
  await paced()
  const answer = desk.page.waitForResponse(r => r.request().method() === 'POST' && /\/rolls$/.test(r.url()))
  await menu.getByRole('menuitem', { name: 'Add to favorites' }).click()
  const status = (await answer).status()
  relay.lose = null
  await poke()
  startFetching()
  const made = await answered(count + 1, 'the Potion added again')
  await toastLog(desk).getByText('Added to favorites').first().waitFor({ timeout: 10_000 })
  check(same(items, ['Add to favorites', 'Send to…', 'Remove…']) && status === 202 && made.status === 'done' && made.result?.favorited === true && port.updates === updates
    && thorin.system.favorites.filter(f => f.id === '.Item.potion').length === 1,
  `the Gamemaster made the Potion a favorite in Foundry, her sheet not yet told: her menu still says "Add to favorites" (${JSON.stringify(items)}); taken (${status}), it's "Added to favorites", nothing written by her (${port.updates - updates} updates), one entry`)
  const seen = await menuSays(desk, potion, 'Potion of Healing', ['Remove from favorites', 'Send to…', 'Remove…'], 'the Potion\'s menu to say Remove')
  check(same(seen, ['Remove from favorites', 'Send to…', 'Remove…']), `within a poll, her menu: ${JSON.stringify(seen)}`)
}

// =================================================================================================
// 10. Never offered
// =================================================================================================
part('10. never offered')
await desk.tab('Features')
{
  const scope = tabOf(desk)
  const ki = plainRow(scope, 'Ki')
  await ki.waitFor({ timeout: 15_000 })
  const stop = await ki.locator(TARGETS).count()
  check((await starredIn(scope)).includes('Ki') && stop === 0 && await noMenu(desk, ki), `on Features, Ki's row, which the resource stands for, is starred, takes no focus and opens no menu (${stop})`)
}
await desk.tab('Actions')
{
  check(await noMenu(desk, panelRow(desk, 'Ki')), 'among his favorites, the Ki resource\'s row opens no menu')
  // Changed on purpose (item 47): his slots and Stealth, which have no favorites entry of their
  // own, are put in order all the same: Move up and Move down, never Remove from favorites. All but
  // Ki move: Move up but for the first of them, Move down but for the last.
  const moving = (await panelNames()).slice(1)
  const movesOf = name => [...(moving[0] === name ? [] : ['Move up']), ...(moving.at(-1) === name ? [] : ['Move down'])]
  const moves = movesOf('1st Level')
  // His slots' row takes focus once it may move, and so has a menu to open.
  const slots = panelTarget(desk, '1st Level')
  await slots.waitFor({ timeout: 15_000 }).catch(() => {})
  const row = await slots.count() > 0
  let menu = row ? await menuOf(desk, slots, '1st Level').catch(() => null) : null
  let items = menu && await itemsOf(menu)
  if (menu) await closeMenu(desk, menu)
  check(moving.includes('1st Level') && same(items, moves), `a right-click on his 1st-level slots' row opens "1st Level", its moves alone, no "Remove from favorites" (${JSON.stringify({ items, moves })})`)
  // From the keyboard. The menu's first item takes focus a frame after the menu shows (item 41's
  // race), so focus is read only once it's inside the menu, and after Escape once it's on the row.
  const onRow = () => slots.evaluate(el => document.activeElement === el)
  let look = null
  let back = false
  if (row) {
    await slots.focus()
    await desk.page.keyboard.press('Shift+F10')
    menu = desk.page.getByRole('menu', { name: '1st Level', exact: true })
    if (await lookIfOpen(menu, 10_000)) {
      await until(async () => (await lookOf(menu)).inside, 'focus inside the menu', 5_000).catch(() => {})
      look = await lookOf(menu)
      await closeMenu(desk, menu)
      await until(onRow, 'focus back on the row', 5_000).catch(() => {})
      back = await onRow()
    }
  }
  check(same(look?.items, moves) && look.focused === moves[0] && back, `Shift+F10 on that row opens it, "${moves[0]}" focused; Escape closes it, focus back on the row (${JSON.stringify({ look, back })})`)
  await panelOf(desk).getByRole('button', { name: /^Stealth check/ }).click({ button: 'right' })
  const d20 = desk.page.getByRole('menu', { name: /^Stealth check/ })
  items = (await lookIfOpen(d20, 10_000))?.items ?? null
  if (items) await closeMenu(desk, d20)
  check(moving.includes('Stealth') && same(items, [...ROLL_WAYS, ...movesOf('Stealth')]), `Stealth's menu is its ways to roll, then its moves, no "Remove from favorites": ${JSON.stringify(items)}`)
}
await desk.tab('Effects')
{
  const prone = tabOf(desk).locator(`${TARGETS}, li`).filter({ hasText: /^Prone/ }).first()
  await prone.waitFor({ timeout: 15_000 })
  check(await noMenu(desk, prone), 'a condition, Prone, opens no menu')
}
{
  await desk.party('The Iron Company')
  const panel = desk.page.getByRole('dialog', { name: 'The Iron Company' })
  const rope = panel.locator('summary, div[tabindex="0"]').filter({ hasText: /^Rope/ }).first()
  await rope.waitFor({ timeout: 15_000 })
  const menu = await menuOf(desk, rope, 'Rope')
  check(same(await itemsOf(menu), ['Send to…']), `the Company's Rope in its panel: ${JSON.stringify(await itemsOf(menu))}`)
  await closeMenu(desk, menu)
  await panel.getByRole('button', { name: 'Close' }).click()
}
{
  await desk.page.locator('#creature-tab-wolf').click()
  const pane = desk.page.locator('#creature-panel-wolf')
  await pane.waitFor()
  await desk.page.locator('#creature-wolf-sheet-tab-actions').click()
  const bite = pane.locator('button[aria-expanded]').filter({ hasText: /^Bite/ }).first()
  await bite.waitFor({ timeout: 15_000 })
  check(await noMenu(desk, bite), 'the Wolf\'s pane: a right-click on its Bite opens no menu')
  const refused = await crafted(desk, WOLF_API, { op: 'add', type: 'item', id: 'bite' })
  check(refused.status === 409 && refused.json?.reason === 'unavailable', `a crafted favorite at the Wolf's seat: ${refused.status} ${refused.json?.reason}`)
  await desk.page.locator('#creature-tab-self').click()
}
const gm = await browse({ width: 1280, height: 800, path: `/campaigns/${A}/characters/thorin` })
await gm.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })
await gm.tab('Inventory')
{
  const rope = rowTarget(gm.page.getByRole('tabpanel').first(), 'Rope')
  await rope.waitFor({ timeout: 15_000 })
  const menu = await menuOf(gm, rope, 'Rope')
  check(same(await itemsOf(menu), ['Send to…', 'Remove…']), `at Thorin's page as the Gamemaster, the Rope's menu: ${JSON.stringify(await itemsOf(menu))}`)
  await closeMenu(gm, menu)
  const refused = await crafted(gm, GM_API, { op: 'add', type: 'item', id: 'rope' })
  check(refused.status === 409 && refused.json?.reason === 'unavailable', `a crafted favorite from the Gamemaster's seat: ${refused.status} ${refused.json?.reason}`)
  await gm.view.close()
}

// =================================================================================================
// 9. Refusals
// =================================================================================================
part('9. refusals')
await desk.tab('Inventory')
{
  const scope = tabOf(desk)
  const rope = rowTarget(scope, 'Rope')
  await stopFetching()
  relay.lose = sent => sent.type === 'character.updated' && sent.data?.character?.id === 'thorin'
  await thorin.deleteEmbeddedDocuments('Item', ['rope'])
  await wait(1500)
  const menu = await menuOf(desk, rope, 'Rope')
  const count = favorites().length
  await paced()
  const answer = desk.page.waitForResponse(r => r.request().method() === 'POST' && /\/rolls$/.test(r.url()))
  await menu.getByRole('menuitem', { name: 'Add to favorites' }).click()
  const status = (await answer).status()
  relay.lose = null
  startFetching()
  const made = await answered(count + 1, 'the Rope, deleted meanwhile')
  const words = 'Not added to favorites: it can’t be found in the game any more'
  await toastLog(desk).getByText(words).first().waitFor({ timeout: 10_000 })
  check(status === 202 && made.status === 'failed' && made.result?.reason === 'gone' && !thorin.system.favorites.some(f => f.id === '.Item.rope'),
    `the Gamemaster deleted the Rope in Foundry, her sheet not yet told: her add is taken (${status}), and the module's "gone": "${words}"`)
  const results = [
    await crafted(desk, API, { op: 'add', type: 'item', id: 'nowhere' }),
    await crafted(desk, API, { op: 'add', type: 'resource', id: 'primary' }),
    await crafted(desk, API, { op: 'add', type: 'item', id: 'potion', item: 'potion' }),
    await crafted(desk, API, { op: 'remove', type: 'tool', id: 'resources.primary' }),
  ].map(r => [r.status, r.json?.reason ?? null])
  check(same(results.map(([s]) => s), [422, 400, 400, 400]) && results[0][1] === 'gone' && thorin.system.resources.primary.max === 4,
    `crafted: an item the held sheet lacks 422 gone; a "resource" 400; "item" on an item 400; a tool "resources.primary" 400; Ki's maximum still 4 (${JSON.stringify(results)})`)
}
{
  // Vex, whose game character has no favorites of dnd5e's: the module's "unknown".
  const bob = await browse({ width: 768, height: 1024, scheme: 'dark', who: BOB })
  await bob.page.goto(invite)
  await bob.page.getByRole('radio', { name: /^Vex/ }).check()
  await bob.page.getByRole('button', { name: 'Join as this character' }).click()
  await bob.page.waitForURL(/\/characters\/[\w-]+$/)
  await bob.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })
  await bob.tab('Inventory')
  const dagger = rowTarget(bob.page.getByRole('tabpanel').first(), 'Dagger')
  await dagger.waitFor({ timeout: 15_000 })
  await until(async () => (await view(bob, `/api/characters/${sql(`select id from "character" where "actorId" = 'vex' and "campaignId" = '${A}'`)}`))?.favorites === true, 'Bob\'s view to offer favorites', 15_000)
  const menu = await menuOf(bob, dagger, 'Dagger')
  const items = await itemsOf(menu)
  // 13. A menu at 768, in both themes.
  await shootBoth(bob, 'favoriting-menu', menu)
  const count = favorites().length
  const made = await chosen(menu, 'Add to favorites', 'Vex\'s Dagger')
  const words = 'Not added to favorites: your character in the game can’t make it'
  await toastLog(bob).getByText(words).first().waitFor({ timeout: 10_000 })
  check(same(items, ['Add to favorites', 'Send to…', 'Remove…']) && made.status === 'failed' && made.result?.reason === 'unknown' && made.actorId === 'vex' && favorites().length === count + 1,
    `Bob's menu on Vex's Dagger ${JSON.stringify(items)}; Vex has no favorites in the game, the module's "unknown": "${words}"`)
  await bob.view.close()
}

// =================================================================================================
// 11. No switch
// =================================================================================================
part('11. no switch')
await desk.tab('Inventory')
{
  const scope = tabOf(desk)
  const hellos = postsOf('bridge.hello').length
  await game.settings.set('sending-stone', 'campaigns', [campaign({ rolls: false })])
  await until(() => postsOf('bridge.hello').length > hellos && postsOf('bridge.hello').at(-1).data.features.rolls?.enabled === false, 'the hello with rolls off', 15_000)
  await wait(1500)
  const frost = rowTarget(scope, 'Wand of Frost')
  await addFrom(desk, frost, 'Wand of Frost', ['Add to favorites', 'Send to…', 'Remove…'], ['item', '.Item.wandfrost'], 'with Players roll in the app off, the Wand of Frost')
  await desk.page.getByRole('button', { name: 'Settings', exact: true }).click()
  const cog = desk.page.getByRole('dialog', { name: 'Settings' })
  await cog.waitFor()
  const send = cog.getByRole('switch', { name: 'Send to the table', exact: true })
  if (await send.count() && await send.isChecked()) await send.locator('xpath=ancestor::label[1]').click()
  const off = (await send.count()) === 0 || !(await send.isChecked())
  await desk.page.keyboard.press('Escape')
  await cog.waitFor({ state: 'hidden' })
  // As the page's next poll brings the sheet with it a favorite.
  const items = await menuSays(desk, frost, 'Wand of Frost', ['Remove from favorites', 'Send to…', 'Remove…'], 'the Wand of Frost\'s menu to say Remove')
  const menu = await menuOf(desk, frost, 'Wand of Frost')
  const made = await chosen(menu, 'Remove from favorites', 'with Send to the table off, the Wand of Frost removed')
  check(off && same(items, ['Remove from favorites', 'Send to…', 'Remove…']) && made.status === 'done' && made.result?.favorited === false && !thorin.system.favorites.some(f => f.id === '.Item.wandfrost'),
    `with this device's Send to the table off too, still offered and made: ${JSON.stringify(items)}`)
}

// =================================================================================================
// 11. Foundry closed a while: no longer offered, as the page's view says, its 204 key with it
// =================================================================================================
part('11. Foundry closed a while')
await desk.tab('Features')
{
  const lucky = rowTarget(tabOf(desk), 'Lucky')
  await lucky.waitFor({ timeout: 15_000 })
  await stopFetching({ age: [A] })
  await until(async () => (await view(desk, API))?.favorites === undefined, 'the view to stop offering favorites', 15_000)
  let none = false
  await until(async () => (none = await noMenu(desk, lucky)), 'Lucky\'s menu to go, as the page polls', 20_000).catch(() => {})
  check(none, 'Foundry closed a while: the view offers no favorites, and the page, polling, drops Lucky\'s menu')
  startFetching()
  await until(async () => (await view(desk, API))?.favorites === true, 'the view to offer favorites again', 45_000)
  const back = await menuSays(desk, lucky, 'Lucky', ['Remove from favorites'], 'Lucky\'s menu to come back')
  check(same(back, ['Remove from favorites']), `open again, it's offered again: ${JSON.stringify(back)}`)
}

// =================================================================================================
// 12. On a phone
// =================================================================================================
part('12. on a phone')
for (const width of [390, 360]) {
  const small = width === 390 ? phone : await browse({ width: 360, height: 780, path: '/characters/sheet-thorin' })
  if (width === 360) await small.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })
  await small.tab('Features')
  const scope = tabOf(small)
  const lucky = rowTarget(scope, 'Lucky')
  await lucky.waitFor({ timeout: 15_000 })
  await lucky.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await small.hold(lucky, 600)
  const menu = small.page.getByRole('menu', { name: 'Lucky', exact: true })
  await menu.waitFor({ timeout: 5_000 })
  await wait(300)
  const at = await menu.boundingBox()
  const look = await small.page.evaluate(() => ({ width: document.documentElement.clientWidth, height: innerHeight, selected: String(getSelection()) }))
  const open = await lucky.evaluate(el => el.closest('details')?.open ?? false)
  check(same(await itemsOf(menu), ['Remove from favorites']) && at.x >= 8 - 0.5 && at.x + at.width <= look.width - 8 + 0.5 && at.y >= 8 - 0.5 && at.y + at.height <= look.height - 8 + 0.5
    && !open && look.selected === '' && await sideways(small.page) === 0,
  `at ${width} px, a held touch on Lucky's row opens its menu within the screen, 8 px from its edges; let go, the row's still closed, its name not selected, nothing sideways (${JSON.stringify({ at, look, open })})`)
  await closeMenu(small, menu)
  // A drag while pressed, as a scroll: 30 px within the press, and on, as a finger scrolling the
  // list does; nothing opens, and the list scrolls.
  await small.tab('Inventory')
  const sword = panelTarget(small, 'Longsword')
  await sword.waitFor({ timeout: 15_000 })
  await sword.evaluate(el => el.scrollIntoView({ block: 'center' }))
  const box = await sword.boundingBox()
  const x = box.x + Math.min(30, box.width / 2)
  const y = box.y + box.height / 2
  const scrolls = () => small.page.evaluate(() => [document.scrollingElement, ...document.querySelectorAll('*')]
    .filter(el => el.scrollHeight > el.clientHeight + 1).reduce((sum, el) => sum + el.scrollTop, 0))
  const scrolled = await scrolls()
  const cdp = await small.view.newCDPSession(small.page)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
  for (let step = 1; step <= 9; step++) {
    await small.page.waitForTimeout(15)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - step * 10 }] })
  }
  await small.page.waitForTimeout(600)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await cdp.detach()
  await wait(400)
  const after = await scrolls()
  check(await small.page.getByRole('menu').count() === 0 && after > scrolled && await sword.getAttribute('aria-expanded') === 'false',
    `at ${width} px, a drag of 30 px and on while pressed on Longsword among his favorites opens nothing, nor the row, and scrolls (${scrolled} → ${after})`)
  if (width === 360) await small.view.close()
}

// =================================================================================================
// 13. Widths and themes: a menu at 1280, 768 (Bob's) and 390, in both themes, and the panel, above
// =================================================================================================
part('13. widths and themes')
const tablet = await browse({ width: 768, height: 1024, path: '/characters/sheet-thorin' })
await tablet.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })
for (const who of [desk, tablet, phone]) {
  await who.tab('Inventory')
  const potion = rowTarget(tabOf(who), 'Potion of Healing')
  await potion.waitFor({ timeout: 15_000 })
  for (const scheme of ['light', 'dark']) {
    await theme(who, scheme)
    const menu = await menuOf(who, potion, 'Potion of Healing')
    const look = await menu.evaluate(m => {
      const box = m.getBoundingClientRect()
      const item = m.querySelector('[role="menuitem"]')
      return { inside: box.left >= 0 && box.right <= document.documentElement.clientWidth, height: item.getBoundingClientRect().height, width: box.width }
    })
    check(look.inside && look.width >= 224 && look.height >= 24 && await sideways(who.page) === 0,
      `at ${who.width} px, ${scheme}: the Potion's menu within the screen, at least 224 px wide, its items ${Math.round(look.height)} px tall; nothing sideways`)
    // The whole page, the menu open on it.
    await shoot(who, 'favoriting-potion-menu')
    await closeMenu(who, menu)
  }
  await theme(who, 'light')
}
await putInOrder()
note(`Thorin's favorites at the end: ${JSON.stringify(stored())}`)
await finish()
