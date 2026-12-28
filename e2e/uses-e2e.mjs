// Players' spells and features from the app, end to end: the real module, in a stand-in Foundry
// with dnd5e 5.3.3's real dice classes (D20Roll, DamageRoll) and its activities ported
// (fvtt/activity5e.mjs), fetches from the production app, from a browser on the game's page. Alice
// casts from Thorin's sheet on her phone: Fireball at 4th at two of the foes, its damage following
// with no tap; Cure Wounds on Vex; Bless on them both; Second Wind; Chromatic Orb, its kind of
// damage chosen in the tray; and a longsword swung two-handed. Then from her other tabs: Cure Wounds
// from the Spells tab, Witch Bolt, which she hasn't prepared, rolled on her phone alone, Second Wind
// from Features, and a javelin she carries, not equipped, from Inventory; then Fireball cast at its
// highest from its damage's menu, and a longsword's damage with a die more, made d12s, from the
// tray's. Then wands cast higher for more of their charges: Magic Missile at 2nd, a dart more, and
// Fireball at 5th, ten d6; a wand's every level on a narrower phone, those its charges don't reach
// greyed out; Hex, which the Gamemaster gives the flame, and its damage used from beneath it,
// spending no charge; and a wand's last charge, out of combat; the app showing what charges each
// has left as the game sends the sheet again. Then his old-style resources, named Second Wind
// and Bardic Inspiration, among his favorites as those features, and used from there (#151). Last,
// from module 0.42.1, spells prepared and unprepared from their rows' menus: Witch Bolt prepared on
// the Spells tab and unprepared on the Actions tab with a held touch, his cleric's count of spells
// prepared following each, Bless and back, none for a spell an item casts or a cantrip, and Witch
// Bolt among his favorites (round 0.42.1 §P). MIDI=1 puts the stand-in Midi-QOL workflow in the
// world (fvtt/midi-fake.mjs). SKEW=042 with MODULE=module-0.42.0, from before 0.42.1: all of it but
// the last, the app keeping no spell slots spent nor spells prepared; then no count of his cleric's
// prepared spells, Witch Bolt's and Bless's menus with no Prepare nor Unprepare and no word why,
// and one posted anyway turned down. Since v0.55, in every run, the picker names the level a spell
// is cast at, and since v0.56 says nothing beneath its lead: Bless, its count written a plain 3 in
// Foundry, cast at 2nd level at four with a warning just left of its button, on its row, the
// button's words on one line beside it at 320 wide too, the warning's words over the dialog at 390
// and at 320, the game casting it at all four, or, with module 0.42.0, no fourth to tick; its count
// 3 + @scaling again, up to 4, past it with the warning, but held there under Midi-QOL, which reads
// it as a formula; Cure Wounds, one target, a tap at 1st and, cast at 2nd, a tick list a second can
// be ticked on with the warning, or with module 0.42.0 the tap again; and the Wand of Magic
// Missiles' darts ticked past their count with the warning, or, with module 0.42.0, not. And the
// Spells tab's Show: All, reading how many spells he has, every one it lists, then Prepared on its
// right, All chosen the first time while Witch Bolt isn't prepared, and gone once it is; since item
// 153 a radio group, one Tab stop, Tab from the search reaching All, Right choosing Prepared and
// Left All again, focus with each, and Tab going on past it; All counting one fewer while his Wand
// of Fireballs isn't identified, and about as wide; Prepared hiding Witch Bolt and keeping every
// level with slots, All still reading the same, kept after a reload with Witch Bolt never drawn, a
// spell unprepared under it from the keyboard leaving with focus on the next, and All showing it
// again; with module 0.42.0, which sends whether a spell is prepared too, Prepared hiding Witch
// Bolt and All showing it. Since v0.58 (ROADMAP item 127), Wild Companion led by its Wild Shape
// way: its Use spends one of Wild Shape's uses and no slot, its spell-slot way beneath it with a
// Use of its own; with module 0.42.0, no Use.
// Since v0.59 (item 131), that way saying "1st-level slot or higher" beneath the row, its Use
// opening the picker with a "Spell slot" row of his slots, his 1st preset and the levels he has none
// of not shown; at the 3rd the game spending one 3rd and no 1st, its card scaled 2; with no 1st left,
// the 1st not to be chosen and the 2nd preset; and at 1280 in the Table layout the same.
// And a use restored (item 128): a touch held on Wild Companion's Use opens its row's menu, using
// nothing, and "Restore 1 · Wild Shape" gives back the one it spent, its line in Foundry's chat and
// the tray; held again at full, greyed "None used"; at 1280 a right-click on the row opens the same;
// and Wild Shape spent to none from its count, that count a button whose popover restores alone.
// With module 0.42.0 none of it: no Restore, and the count at none plain text. And (item 129) Shape
// of the Wolf, a transformation into one set creature: its row saying the Gamemaster transforms, its
// Use posting its card, its own use counted, greyed at none and restored from its menu, held; at
// 1280 in the Table layout, its row saying so too and Wild Companion led by Wild Shape, as in a
// list. Under Midi-QOL and with module 0.42.0, the transformation Foundry's, in a table too.
// Since v0.61 (batch 20), SKEW=059 with MODULE=module-0.59.0, from before the batch: all of it, the
// app's answers turning nothing of that module's off, Shape of the Wolf's tray naming no creature,
// as it sends no `form`, and the app keeping none of the features module 0.61.0 says.
// Since v0.61 (item 144), Font of Magic: its row saying "Regains a spell slot", its Use opening the
// picker with "Slot to regain", Thorin's 1st to 4th each saying what it costs, those past the
// points left greyed and the 2nd chosen; Use giving the 2nd back for 3 points; opened again with 1
// point left, every level greyed and nothing sent. With module 0.59.0, no such row, its Use giving
// the 1st back as dnd5e's activity does; with module 0.42.0, none of the batch's parts.
// And (item 139) Turn off Cast with no slots left, the phone's switch under Send to the table,
// hinted, and disabled with Send off: off, Bless cast at the 2nd with no 1st left, nothing asked;
// on, Cast asking first, focus on Back, Escape keeping the picker; with no slot left, Bless's Cast
// and Fireball's save chip greyed, "No slots left", its damage going on its own with nothing spent,
// Chromatic Orb's attack rolled on the phone and Spirit Guardians' save each turn sent; and the
// Gamemaster's page of Thorin, at 1280, hinting it in his words. The switch is the app's alone: the
// same with module 0.59.0.
// And (item 174) Vine Lash, a spell of another module's kind, in a second fight: its row's Cast and
// "Gamemaster finishes", its picker saying so, cast at the goblin with a 1st spent and its card
// posted at it, the tray saying the Gamemaster finishes it from its card; at the Gamemaster's seat,
// "You finish". With module 0.59.0, which offers no use of a kind it doesn't know, no Cast and
// nothing sent.
// And (item 175) Fireball's picker saying above its tick list that the Gamemaster can check in
// Foundry who the area catches, and at the Gamemaster's seat that you can; with an older module,
// nothing.
// Since v0.63 (item 190), what a use came to in a line under its row, the row still closed: Cure
// Wounds', in view at 390 with no sideways scroll, its total the one on Chat's card, and gone once
// Bless, which has its own, is cast; Bless turned down by the game, its line saying why in the
// tray's words, its × handing focus to its name; Hex cast from the flame's opened row and then its
// damage, nothing beneath the line moved from one to the other; Second Wind, among his favorites,
// tapped twice in one spot in its own list at the foot of the page, used once with all of its line
// in view; and in the Table layout a row of its own across the table. The app's alone: the same
// with every module.
// And (item 192) what can be pressed twice in one spot, looked at frame by frame, a touch a quarter
// of a second after another: the kinds a homebrew cantrip's line offers, at 390, its roll made once
// and no row moving until it is. And the rolls a spell keeps beneath its row, the row closed: Hex's
// damage beneath the flame's, used from there for no charge, and folded away again once the wand is
// used; and, from module 0.63.0, which says the level a spell is held at, "Damage again" of
// Moonbeam, cast at the 3rd, there from the frame its first roll is made; pressed twice, 3d10 both
// times for no slot, its button never moving, in the middle of the Actions tab, and so while it's a
// favorite too, whose row in the same page says as much above it; the same of Falling Stars, a
// homebrew spell which takes the concentration from it, the last in the tab, scrolled to its very
// end, and in the Table layout; and gone as its concentration ends in Foundry.
// Since v0.64 (item 204), damage still owed whose kind Alice chooses, rolled from its row:
// Chromatic Orb's number, once it hits, asking which kind first, as the tray does, and closed with
// none chosen rolling nothing; the dice in its description, once it hits again, asking the same and
// rolling the kind chosen there; and so the number of Elemental Burst, a homebrew cantrip with a
// save. The app's alone: the same with every module.
// Run with --import ./fvtt/unref-timers.mjs --import ./fvtt/dnd5e-register.mjs. Screenshots to SHOTS.
import { combat, combatant, settings, user, users, actors } from './fvtt/stub.mjs'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { BASE, MODULE, cookieFor, sql } from './env.mjs'
import { DND5E5 } from './fvtt/paths.mjs'

const DND5E = `${DND5E5}/module/dice`
const GAME = 'https://lonely-mountain.forge-vtt.com'
const SECRET = 'ashlands-secret-123'
const SHOTS = process.env.SHOTS
const MIDI = !!process.env.MIDI
/** Module 0.42.0, from before 0.42.1: no spell slots spent from the app, no spells prepared from it. */
const SKEW042 = process.env.SKEW === '042'
/**
 * Module 0.59.0, from before batch 20 (0.61.0): it sends no transformation's creature (`form`), no
 * slot given back (`slotBack`) and no spell of another module's kind marked, says no `gmCreatures`,
 * `asIsTargets` or `areaCheck`, and draws no Place area.
 */
const SKEW059 = process.env.SKEW === '059'
/** A module from before batch 20, which what the batch adds has an older branch for. */
const OLDER = SKEW042 || SKEW059
const cookie = await cookieFor('e2e-token')
const check = (cond, msg) => { if (!cond) throw new Error('FAIL: ' + msg); console.log('ok -', msg) }
const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
async function until(test, what, ms = 30_000) {
  const end = Date.now() + ms
  while (!(await test())) {
    if (Date.now() > end) throw new Error(`Timed out waiting for ${what}`)
    await wait(100)
  }
}
const shoot = async (page, name) => {
  if (!SHOTS) return
  await page.waitForTimeout(350)
  await page.screenshot({ path: `${SHOTS}/${name}${MIDI ? '-midi' : ''}${SKEW042 ? '-skew042' : ''}${SKEW059 ? '-skew059' : ''}.png` })
}

// Foundry's hooks: callAll and call run their handlers at once, as Foundry's do.
const registry = new Map()
globalThis.Hooks = {
  on(name, fn) { if (!registry.has(name)) registry.set(name, []); registry.get(name).push(fn); return fn },
  once(name, fn) {
    const once = (...args) => { this.off(name, once); return fn(...args) }
    return this.on(name, once)
  },
  off(name, fn) { registry.set(name, (registry.get(name) ?? []).filter(f => f !== fn)) },
  call(name, ...args) {
    for (const fn of registry.get(name) ?? []) if (fn(...args) === false) return false
    return true
  },
  callAll(name, ...args) { return Promise.all((registry.get(name) ?? []).map(fn => fn(...args))).then(() => true) },
}

// ---- Foundry's page, which the module's requests come from ----
const browser = await chromium.launch()
// Banner mode: these checks read the banner at the bottom of the sheet, which shows only where the
// player has chosen it over toasts, the default; so each browser starts with the banner chosen, as a
// player who turned toasts off has it.
const newContext = browser.newContext.bind(browser)
browser.newContext = async (...args) => {
  const made = await newContext(...args)
  await made.addInitScript(() => {
    try {
      if (localStorage.getItem('sending-stone:roll-toasts') === null) localStorage.setItem('sending-stone:roll-toasts', 'off')
    } catch {}
  })
  return made
}
const problems = []
const foundryContext = await browser.newContext()
await foundryContext.grantPermissions(['local-network-access'], { origin: GAME })
await foundryContext.route(`${GAME}/**`, route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Foundry VTT</title>' }))
const gmTab = await foundryContext.newPage()
await gmTab.goto(`${GAME}/game`)
const posted = []
let fetches = 0
globalThis.fetch = async (url, init) => {
  // Made from the game's page, and given up on there when the module gives it up.
  const id = ++fetches
  init.signal?.addEventListener('abort', () => {
    void gmTab.evaluate(id => globalThis.__aborts?.[id]?.abort(), id).catch(() => {})
  }, { once: true })
  const { status, statusText, type, body, error } = await gmTab.evaluate(async ({ id, url, init }) => {
    const controller = new AbortController()
    ;(globalThis.__aborts ??= {})[id] = controller
    try {
      const response = await fetch(url, { ...init, signal: controller.signal })
      return { status: response.status, statusText: response.statusText, type: response.headers.get('content-type'), body: await response.text() }
    } catch (error) {
      return { error: error.name }
    } finally {
      delete globalThis.__aborts[id]
    }
  }, { id, url: String(url), init: { method: init.method, headers: init.headers, body: init.body, mode: init.mode, credentials: init.credentials, cache: init.cache } })
  if (error) throw new DOMException('The fetch was given up on', error)
  const sent = JSON.parse(init.body)
  posted.push({ url: String(url), type: sent.type ?? 'fetch', session: sent.session, data: sent.data, status, body })
  if (status >= 300) problems.push(`${sent.type ?? url} → ${status}`)
  return {
    ok: status >= 200 && status < 300, status, statusText,
    headers: new Headers(type ? { 'content-type': type } : {}),
    json: async () => JSON.parse(body), text: async () => body,
  }
}

// ---- The Gamemaster sets up the campaign in the app ----
const context = await browser.newContext()
await context.addCookies([cookie])
const gm = await context.newPage()
await gm.goto(`${BASE}/campaigns`)
await gm.getByRole('button', { name: 'New campaign' }).click()
const modal = gm.getByRole('dialog', { name: 'New campaign' })
await modal.getByLabel('Campaign title').fill('Ashlands')
await modal.getByLabel('Forge game address').fill('lonely-mountain.forge-vtt.com')
await modal.getByLabel('Secret', { exact: true }).fill(SECRET)
await modal.getByRole('button', { name: 'Set up campaign' }).click()
await modal.getByRole('button', { name: 'Done' }).click()

// ---- Foundry, with dnd5e's dice, items and activities ----
// The Gamemaster's tab is in view, so Dice So Nice would show Midi's rolls.
globalThis.document = { hidden: false }
const { messages } = await import('./fvtt/dice-core.mjs')
const { default: BasicDie } = await import(`${DND5E}/basic-die.mjs`)
const { default: BasicRoll } = await import(`${DND5E}/basic-roll.mjs`)
const { default: D20Die } = await import(`${DND5E}/d20-die.mjs`)
const { default: D20Roll } = await import(`${DND5E}/d20-roll.mjs`)
const { default: DamageRoll } = await import(`${DND5E}/damage-roll.mjs`)
Object.assign(CONFIG.Dice, { BasicDie, BasicRoll, D20Die, D20Roll, DamageRoll })
CONFIG.Dice.terms.d = BasicDie
const ABILITIES = { str: 'Strength', dex: 'Dexterity', con: 'Constitution', int: 'Intelligence', wis: 'Wisdom', cha: 'Charisma' }
const TYPES = ['slashing', 'piercing', 'bludgeoning', 'acid', 'cold', 'fire', 'lightning', 'poison', 'force', 'radiant', 'necrotic']
const ELEMENTS = ['acid', 'cold', 'fire', 'lightning', 'poison']
const capital = text => text.charAt(0).toUpperCase() + text.slice(1)
// Spellcasting by spell levels, as dnd5e's model, with what its sheet and its usage dialog use.
const ordinal = n => ['Cantrips', '1st Level', '2nd Level', '3rd Level', '4th Level'][n] ?? `${n}th Level`
const leveled = {
  key: 'spell', slots: true, cantrips: true, prepares: true, order: 20, exclusive: { spells: false, slots: false },
  getAvailableLevels: actor => [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(l => (actor.system.spells[`spell${l}`]?.max ?? 0) > 0),
  getSpellSlotKey: level => `spell${level}`, getLabel: ({ level }) => ordinal(level),
}
const innate = { key: 'innate', order: -20, getAvailableLevels: () => [], getSpellSlotKey: () => 'innate', getLabel: () => 'Innate' }
CONFIG.DND5E = {
  skills: { prc: { label: 'Perception', ability: 'wis' } },
  tools: {},
  abilities: Object.fromEntries(Object.entries(ABILITIES).map(([id, label]) => [id, { label, abbreviation: id }])),
  defaultAbilities: { initiative: 'dex' },
  spellcasting: { spell: leveled, innate },
  damageTypes: Object.fromEntries(TYPES.map(type => [type, { label: capital(type) }])),
  healingTypes: { healing: { label: 'Healing' }, temphp: { label: 'Temporary HP' } },
  activityActivationTypes: {
    action: { label: 'Action', header: 'Actions' }, bonus: { label: 'Bonus Action', header: 'Bonus Actions' },
    reaction: { label: 'Reaction', header: 'Reactions' },
  },
}
settings.set('messageMode', 'public')
settings.set('criticalDamageModifiers', false)
settings.set('criticalDamageMaxDice', false)
settings.set('attackRollVisibility', 'hideAC')

const { Actor5e } = await import('./fvtt/actor5e.mjs')
const { AttackActivity, SaveActivity, DamageActivity, HealActivity, Collection, Item5e, equip, screen, activityTypes, Activity } = await import('./fvtt/activity5e.mjs')
const { midi, placeables, installMidi } = await import('./fvtt/midi-fake.mjs')
// dnd5e's ActivityCollection finds activities by type, as the sheet's actions do.
Collection.prototype.getByType ??= function (type) { return this.contents.filter(activity => activity.type === type) }
globalThis.dnd5e = {
  settings: { rulesVersion: 'modern' },
  documents: { activity: { AttackActivity, SaveActivity, DamageActivity, HealActivity } },
  registry: {
    messages: {
      get(id, type) {
        return [...messages.values()].filter(m => (m.flags?.dnd5e?.originatingMessage === id) && (m.flags?.dnd5e?.roll?.type === type))
      },
    },
  },
}
globalThis.Item = { implementation: class { constructor(data) { Object.assign(this, data); this.system ??= {} } } }

users.activeGM = user('gm', 'Gamemaster', true)
users.get('gm').targets = new Set()
const alice = user('alice', 'Alice')
user('bob', 'Bob')
if (MIDI) installMidi()
// Since v0.58 (ROADMAP item 129): dnd5e's Transform activity, transform5e.mjs's port, registered after
// Midi-QOL's, which puts its own in its place.
const { installTransformActivity, oneFormItem } = await import('./fvtt/transform5e.mjs')
installTransformActivity()
// Since v0.59 (item 132): the Wolf that Shape of the Wolf becomes, as dnd5e's 2024 compendium holds it,
// found as Foundry's fromUuidSync finds it: the module casts Midi-QOL's own from here only into a
// creature it finds.
const SHAPE_WOLF = 'Compendium.dnd5e.actors24.Actor.mmWolf0000000000'
const foundSync = globalThis.fromUuidSync
globalThis.fromUuidSync = (uuid, options) => ((uuid === SHAPE_WOLF) ? { name: 'Wolf', uuid } : (foundSync?.(uuid, options) ?? null))

// What dnd5e labels a part of damage or healing with, for the sheet.
const hits = (formula, type) => ({ formula, damageType: type, label: `${formula} ${capital(type)}` })
const spell = (id, name, level, activity, { duration = { units: 'inst' }, flags, ...system } = {}) => ({
  id, name, type: 'spell', flags,
  system: { level, method: 'spell', prepared: 1, canPrepare: true, properties: [], duration, ...system },
  activities: [activity],
})

// Thorin, a cleric who fights: Wisdom +3, Strength +3, and spell slots up to 4th level.
const thorin = new Actor5e({ id: 'thorin', name: 'Thorin', owners: ['alice'], mods: { str: 3, dex: 1, con: 3, wis: 3 }, hp: { value: 20, max: 44, temp: 0 } })
thorin.system.details = { level: 7 }
thorin.system.attributes.spellcasting = 'wis'
thorin.system.attributes.spell = { dc: 14, attack: 6, mod: 3 }
thorin.spellcastingClasses = { cleric: { name: 'Cleric', spellcasting: { ability: 'wis', save: 14, attack: 6 } } }
actors.set('thorin', thorin)
alice.character = thorin
equip(thorin, {
  ac: 18,
  spells: {
    spell1: { value: 4, max: 4, level: 1 }, spell2: { value: 3, max: 3, level: 2 },
    spell3: { value: 2, max: 3, level: 3 }, spell4: { value: 1, max: 1, level: 4 },
    // As dnd5e's actors have every level's, though he has no slots of them.
    ...Object.fromEntries([5, 6, 7, 8, 9].map(level => [`spell${level}`, { value: 0, max: 0, level }])),
  },
  items: [
    spell('fireball', 'Fireball', 3, {
      id: 'blast', type: 'save', template: 'sphere', affects: 'creature', save: ['dex'], dc: 15,
      damage: [{ number: 8, denomination: 6, types: ['fire'], scaling: 1 }], labels: { damage: [hits('8d6', 'fire')] },
    }),
    // Tidy 5e lists a healing spell among actions where its player adds it.
    spell('cure', 'Cure Wounds', 1, {
      id: 'mend', type: 'heal', affects: 'ally', count: 1,
      healing: { number: 2, denomination: 8, bonus: '@mod', types: ['healing'], scaling: 2 },
      labels: { damage: [hits('2d8 + 3', 'healing')] }, ability: 'wis',
    }, { flags: { 'tidy5e-sheet': { 'action-filter-override': true } } }),
    spell('bless', 'Bless', 1, {
      id: 'blessing', type: 'utility', affects: 'ally', count: '3 + @scaling', concentration: true, effects: ['Bless'],
    }, { duration: { units: 'minute', value: 1 }, properties: ['concentration'] }),
    spell('orb', 'Chromatic Orb', 1, {
      id: 'orbCast', ability: 'wis', damage: [{ number: 3, denomination: 8, types: ELEMENTS, scaling: 1 }],
      labels: { modifier: '+6', damage: [{ formula: '3d8', label: '3d8 Acid, Cold, Fire, Lightning or Poison' }] },
    }, { description: { value: '<p>On a hit, the target takes 3d8 damage of the chosen type.</p>' } }),
    {
      id: 'wind', name: 'Second Wind', type: 'feat', system: { properties: [], uses: { max: 2, spent: 0, recovery: [] } },
      activities: [{
        id: 'breather', type: 'heal', affects: 'self', range: 'self', activation: { type: 'bonus', value: 1 },
        consumption: [{ type: 'itemUses', value: 1 }],
        healing: { number: 1, denomination: 10, bonus: '5', types: ['healing'] }, labels: { damage: [hits('1d10 + 5', 'healing')] },
      }],
    },
    // A feature with a roll of its own, Thorin's Wisdom in it.
    {
      id: 'omen', name: 'Fey Omen', type: 'feat', system: { properties: [] },
      activities: [{ id: 'foresee', type: 'utility', affects: '', formula: '1d4 + @abilities.wis.mod', rollName: 'Omen' }],
    },
    // Spirit Guardians is cast, then its save is used each turn, spending no slot.
    {
      id: 'guardians', name: 'Spirit Guardians', type: 'spell',
      system: { level: 3, method: 'spell', prepared: 1, canPrepare: true, properties: [], duration: { units: 'minute', value: 10 } },
      activities: [
        { id: 'guard', name: 'Cast', type: 'utility', affects: 'self', range: 'self' },
        {
          id: 'aura', name: 'Emanation Save', type: 'save', affects: 'creature', save: ['wis'], dc: 14, spellSlot: false,
          damage: [{ number: 3, denomination: 8, types: ['radiant'], scaling: 1 }], labels: { damage: [hits('3d8', 'radiant')] },
        },
      ],
    },
    // A spell he hasn't prepared: the Spells tab rolls it, but the game isn't asked to cast it.
    spell('witch', 'Witch Bolt', 1, {
      id: 'witchBolt', ability: 'wis', damage: [{ number: 2, denomination: 12, types: ['lightning'], scaling: 1 }],
      labels: { modifier: '+6', damage: [hits('2d12', 'lightning')] },
    }, { prepared: 0 }),
    // Carried, not equipped, so not among his actions: thrown from his inventory.
    {
      id: 'javelin', name: 'Javelin', type: 'weapon',
      system: { properties: [], quantity: 3, attackType: 'ranged', equipped: false },
      activities: [{
        id: 'hurl', damage: [{ number: 1, denomination: 6, bonus: '@mod', types: ['piercing'] }],
        labels: { modifier: '+6', damage: [hits('1d6 + 3', 'piercing')] },
      }],
    },
    {
      id: 'sword', name: 'Longsword', type: 'weapon',
      system: { properties: ['ver'], quantity: 1, attackType: 'melee', equipped: true },
      activities: [{
        id: 'swing', versatile: 10, damage: [{ number: 1, denomination: 8, bonus: '@mod', types: ['slashing'] }],
        labels: { modifier: '+6', damage: [hits('1d8 + 3', 'slashing')] },
      }],
    },
    // A bard's flame: it strikes, and casts Starry Wisp as an action and Shield as a reaction, each
    // for a charge, through the copies of the spells dnd5e keeps on the actor.
    {
      id: 'flame', name: 'Bardic Flame', type: 'weapon',
      system: { properties: ['mgc'], quantity: 1, attackType: 'melee', equipped: true, uses: { max: 10, spent: 0, recovery: [{ period: 'dawn' }] } },
      activities: [
        { id: 'strike', damage: [{ number: 1, denomination: 6, bonus: '@mod', types: ['bludgeoning'] }], labels: { modifier: '+6', damage: [hits('1d6 + 3', 'bludgeoning')] } },
        { id: 'castWisp', type: 'cast', name: 'Starry Wisp', consumption: [{ type: 'itemUses', value: '1' }], labels: { range: '60 ft' } },
        { id: 'castShield', type: 'cast', name: 'Shield', activation: { type: 'reaction', value: 1 }, consumption: [{ type: 'itemUses', value: '1' }], labels: { activation: 'Reaction', range: 'Self' } },
      ],
    },
    {
      id: 'wisp', name: 'Starry Wisp', type: 'spell', flags: { dnd5e: { cachedFor: '.Item.flame.Activity.castWisp' } },
      system: { level: 0, method: 'spell', properties: [] },
      activities: [{ id: 'wisp-shot', ability: 'wis', damage: [{ number: 1, denomination: 8, types: ['radiant'] }], labels: { modifier: '+6', damage: [hits('1d8', 'radiant')] } }],
    },
    {
      id: 'flameShield', name: 'Shield', type: 'spell', flags: { dnd5e: { cachedFor: '.Item.flame.Activity.castShield' } },
      system: { level: 1, method: 'spell', properties: [] },
      activities: [{ id: 'barrier', type: 'utility', affects: 'self', range: 'self', activation: { type: 'reaction', value: 1 }, labels: { activation: 'Reaction', range: 'Self' } }],
    },
    // Wands that cast their spells higher for more of their charges (module 0.20.0), each before
    // the copy of its spell dnd5e keeps on the actor. Magic missiles from 1st level, a level higher
    // for each charge more, as many levels as it has charges left, up to three; its darts two, and
    // one more for each level they're cast at.
    {
      id: 'mmWand', name: 'Wand of Magic Missiles', type: 'consumable', system: { properties: [], quantity: 1, uses: { max: 7, spent: 0 } },
      activities: [{
        id: 'castMm', type: 'cast', name: 'Magic Missile', spell: { level: 1 }, scaling: { allowed: true, max: 'min(@item.uses.value,3)' },
        consumption: [{ type: 'itemUses', value: '1', scaling: { mode: 'amount' } }], labels: { range: '120 ft' },
      }],
    },
    {
      id: 'mm', name: 'Magic Missile', type: 'spell', flags: { dnd5e: { cachedFor: '.Item.mmWand.Activity.castMm' } },
      system: { level: 1, method: 'spell', properties: [] },
      activities: [{
        id: 'mmDarts', type: 'damage', affects: 'creature', count: '2 + @item.level',
        damage: [{ number: 1, denomination: 4, bonus: '1', types: ['force'] }], labels: { damage: [hits('1d4 + 1', 'force')] },
      }],
    },
    // Fireballs, the same from 3rd level.
    {
      id: 'fbWand', name: 'Wand of Fireballs', type: 'consumable', system: { properties: [], quantity: 1, uses: { max: 7, spent: 0 } },
      activities: [{
        id: 'castFb', type: 'cast', name: 'Fireball', spell: { level: 3 }, scaling: { allowed: true, max: 'min(@item.uses.value,3)' },
        consumption: [{ type: 'itemUses', value: '1', scaling: { mode: 'amount' } }], labels: { range: '150 ft' },
      }],
    },
    {
      id: 'fb', name: 'Fireball', type: 'spell', flags: { dnd5e: { cachedFor: '.Item.fbWand.Activity.castFb' } },
      system: { level: 3, method: 'spell', properties: [] },
      activities: [{
        id: 'fbSave', type: 'save', template: 'sphere', affects: 'creature', save: ['dex'], dc: 15,
        damage: [{ number: 8, denomination: 6, types: ['fire'], scaling: 1 }], labels: { damage: [hits('8d6', 'fire')] },
      }],
    },
    // An older wand of lightning bolts, from 3rd level as high as its charges reach, with three of
    // its seven left.
    {
      id: 'boltWand', name: 'Wand of Lightning Bolts', type: 'consumable', system: { properties: [], quantity: 1, uses: { max: 7, spent: 4 } },
      activities: [{
        id: 'castBolt', type: 'cast', name: 'Lightning Bolt', spell: { level: 3 }, scaling: { allowed: true, max: '' },
        consumption: [{ type: 'itemUses', value: '1', scaling: { mode: 'amount' } }], labels: { range: 'Self' },
      }],
    },
    {
      id: 'bolt', name: 'Lightning Bolt', type: 'spell', flags: { dnd5e: { cachedFor: '.Item.boltWand.Activity.castBolt' } },
      system: { level: 3, method: 'spell', properties: [] },
      activities: [{
        id: 'boltSave', type: 'save', template: 'line', affects: 'creature', save: ['dex'], dc: 15,
        damage: [{ number: 8, denomination: 6, types: ['lightning'], scaling: 1 }], labels: { damage: [hits('8d6', 'lightning')] },
      }],
    },
    // Since v0.58 (ROADMAP items 127 and 128): the 2024 druid's Wild Shape, two uses, and Wild
    // Companion (classes24's wild-companion.yml), no uses of its own, two ways to summon a beast:
    // with a spell slot, then with Wild Shape, its target his Wild Shape by its id, as dnd5e leaves
    // it once remapped from its compendium uuid. Since v0.59 (item 131) as dnd5e has it: its slot
    // way's target, a 1st-level slot, scales by the slot's level, and its activity allows scaling,
    // with no most, so that it may spend a higher one.
    { id: 'phbdrdWildShape0', name: 'Wild Shape', type: 'feat', system: { properties: [], uses: { max: 2, spent: 0, recovery: [{ period: 'lr' }] } }, activities: [] },
    {
      id: 'phbdrdWildCompan', name: 'Wild Companion', type: 'feat', system: { properties: [] },
      activities: [
        { id: 'dnd5eactivity000', name: 'Summon with Spell Slot', scaling: { allowed: true, max: '' },
          consumption: [{ type: 'spellSlots', target: '1', value: '1', scaling: { mode: 'level' } }] },
        { id: 'jKEcwnfOpZdxX2JV', name: 'Summon with Wild Shape', consumption: [{ type: 'itemUses', target: 'phbdrdWildShape0', value: '1' }] },
      ].map(way => ({
        ...way, type: 'summon', affects: '', activation: { type: 'action', value: 1 }, summon: { mode: 'cr', prompt: true },
        profiles: [{ _id: 'wcProfile0000000', cr: '0', count: '', name: '', uuid: '', level: { min: null, max: null }, types: ['beast'] }],
      })),
    },
    // Since v0.58 (item 129): Shape of the Wolf, into one set creature, the Wolf, once a long rest.
    oneFormItem(),
  ],
})
// Foundry tells every client of a change to Thorin or his items, as when a use spends a slot or a
// use of a feature; the module then sends his sheet again.
thorin.documentName = 'Actor'
const updateThorin = thorin.update.bind(thorin)
thorin.update = async changes => {
  await updateThorin(changes)
  Hooks.callAll('updateActor', thorin, changes, {}, 'gm')
}
const updateItems = thorin.updateEmbeddedDocuments
thorin.updateEmbeddedDocuments = async (type, updates) => {
  await updateItems(type, updates)
  for (const { _id, ...changes } of updates) Hooks.callAll('updateItem', thorin.items.get(_id), changes, {}, 'gm')
}
const vex = new Actor5e({ id: 'vex', name: 'Vex', owners: ['bob'], mods: { dex: 3 }, hp: { value: 10, max: 30, temp: 0 } })
actors.set('vex', vex)
equip(vex, {})

// The tokens on the Gamemaster's canvas: Thorin's and Vex's, and the foes'.
const place = actor => {
  const token = { id: `tok-${actor.id}`, name: actor.name, uuid: `Scene.scene.Token.tok-${actor.id}`, actor, hidden: false }
  const placeable = { id: token.id, name: actor.name, document: token, actor }
  token.object = placeable
  placeables.set(token.id, placeable)
  return token
}
const foe = (id, name, ac) => {
  const actor = new Actor5e({ id, name, mods: {}, hp: { value: 40, max: 40, temp: 0 } })
  actor.type = 'npc'
  actors.set(id, actor)
  equip(actor, { ac })
  return { actor, token: place(actor) }
}
const tokens = { thorin: place(thorin), vex: place(vex) }
const goblin = foe('goblin', 'Goblin', 13)
const hobgoblin = foe('hobgoblin', 'Hobgoblin', 18)
const ogre = foe('ogre', 'Ogre', 11)
if (MIDI) canvas.scene.tokens.size = placeables.size
// The Gamemaster had the ogre targeted before anything was cast.
users.get('gm').targets = new Set([ogre.token.object])
// The hobgoblin makes its saving throws, as far as Midi rolls them.
midi.saves.set(hobgoblin.token.id, true)
// Foundry's escapeHTML (common/utils/helpers.mjs), which the lines charges spent and restored post
// pass names through (v0.58).
foundry.utils.escapeHTML = value => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;' })[ch])
// Foundry's enricher, for the descriptions here: handed on as they are.
foundry.applications.ux.TextEditor = { implementation: { async enrichHTML(html) { return html } } }

await import(`${MODULE}/scripts/module.mjs`)
await Hooks.callAll('init')
settings.set('listenerUrl', new URL(BASE).host)
settings.set('campaignSecrets', { 'camp-ash': SECRET })
settings.set('chatEvents', true)
settings.set('combatEvents', true)
settings.set('campaigns', [{ id: 'camp-ash', title: 'Ashlands', characters: ['thorin'], rolls: true, attacks: true }])
await Hooks.callAll('ready')
await until(() => posted.some(p => p.url.endsWith('/api/bridge/commands')), "the module's first fetch")
const stored = () => sql(`select "rollsEnabled", array_to_string("rollKinds", ','), "bridgePolledAt" is not null from campaign where title = 'Ashlands'`)
await until(() => stored().includes('use'), 'the app to hear the game takes spells and features', 10_000)
// From module 0.21.0, ending an enchantment with them; and the hello says check activities' checks
// are made (dnd5e 5) and that more dice change only a die damage adds.
// From module 0.29.0, ending a concentration, wherever players' rolls are made; and spending
// charges and Heroic Inspiration, wherever they may attack and cast.
// Changed on purpose (round 0.36.0 §13.4): from module 0.36.0, ending a turn wherever players' rolls
// are made, and damage on its own and recharges wherever they may attack and cast.
// Changed on purpose (round 0.36.0 §13.4, v6): and taking back a turn ended, right after it.
// Changed on purpose (round 0.42.1 §U.7.4): from module 0.42.1, a spell slot spent or restored,
// right after Heroic Inspiration.
// Changed on purpose (round 0.42.1 §P.6.4): from module 0.42.1, a spell prepared or unprepared,
// right after the charge kinds.
// Changed on purpose (v0.44): from module 0.44.0, a plain roll, right after a formula.
// Changed on purpose (item 128): from module 0.58.0, charges restored, right after a spell slot.
// Changed on purpose (item 130): from module 0.58.0, a summoning's creatures listed, right after
// ending an enchantment.
if (SKEW042) {
  check(stored() === 't|skill,tool,ability,save,death,initiative,hitDie,hitDice,formula,endConcentration,endTurn,undoEndTurn,attack,use,damage,endEnchantment,spend,inspiration,textRoll,textDamage,itemDamage,recharge|t', `with module 0.42.0 the app keeps that the game takes players' attacks, spells and features, and their damage, and no spell slots spent, spells prepared or plain rolls (${stored()})`)
} else {
  check(stored() === 't|skill,tool,ability,save,death,initiative,hitDie,hitDice,formula,plainRoll,endConcentration,endTurn,undoEndTurn,attack,use,damage,endEnchantment,summonCreatures,spend,inspiration,spellSlot,restore,prepare,textRoll,textDamage,itemDamage,recharge|t', `the app keeps that the game takes players' attacks, spells and features, and their damage (${stored()})`)
}
const features = sql(`select array_to_string("rollFeatures", ',') from campaign where title = 'Ashlands'`)
// From module 0.22.0, wherever uses are made, it makes one at its user too, as asked.
// Changed on purpose (round 0.41.0 §8.4): from module 0.41.0, damage on its own's choices wherever it's offered.
// Changed on purpose (item 121): from module 0.56.0, `moreTargets`, last; module 0.42.0 says nothing of it.
// Changed on purpose (item 135): from module 0.61.0, `gmCreatures`, last, kept with the rolls on or off.
// Changed on purpose (item 174): from module 0.61.0, `asIsTargets`, last, kept with the rolls on or off.
// Changed on purpose (item 175): from module 0.61.0, `areaCheck`, last, kept with the rolls on or off.
// Changed on purpose (item 203): from module 0.64.0, `heldUses`, last, kept with the rolls on or off.
// Module 0.59.0 says `moreTargets` and none of 0.61.0's three, nor `heldUses`.
let keptFeatures = 'modifiers,areaAttacks,activityChecks,signedDice,selfTargets,gmRolls,gmRollMessages,aloneChoices'
if (!SKEW042) keptFeatures += ',moreTargets'
if (!OLDER) keptFeatures += ',gmCreatures,asIsTargets,areaCheck,heldUses'
const since056 = SKEW042 ? '' : ', from 0.56.0 a use at more targets than its count'
const since061 = OLDER ? '' : ', from 0.61.0 the creature chosen at the Gamemaster\'s seat, the player\'s targets on a use finished in Foundry, and Place area on an area use\'s card, and from 0.64.0 a use that counts on its spell being held'
check(features === keptFeatures, `and that it takes damage a player changed, makes area attacks, makes a use at its user, and, from module 0.23.0, the Gamemaster's rolls as a character, from 0.25.0 each one's result listing its messages${since056}${since061} (${features})`)

// The Gamemaster's card says so.
await gm.reload()
const card = gm.getByRole('article', { name: 'Ashlands' })
await card.getByText("Players' rolls").waitFor()
check(/death saves, attacks and spells your players roll and cast here are made in your game too/.test(await card.textContent()), "the Gamemaster's campaign card says players' spells reach the game")
await shoot(gm, 'gm-card-uses')

// A fight: Thorin and Vex, against a goblin, a hobgoblin and an ogre.
const fight = combat('fight')
combatant(fight, 'cbGob', goblin.actor, { name: 'Goblin', initiative: 17, token: goblin.token })
combatant(fight, 'cbThorin', thorin, { initiative: 15, token: tokens.thorin })
combatant(fight, 'cbHob', hobgoblin.actor, { name: 'Hobgoblin', initiative: 13, token: hobgoblin.token })
combatant(fight, 'cbVex', vex, { initiative: 11, token: tokens.vex })
combatant(fight, 'cbOgre', ogre.actor, { name: 'Ogre', initiative: 6, token: ogre.token })
fight.getCombatantsByActor = actor => fight.combatants.filter(cb => cb.actor?.id === actor.id)
fight.started = true
fight.round = 1
Object.defineProperty(game, 'combat', { get: () => game.combats.get('fight'), configurable: true })
await Hooks.callAll('createCombat', fight)
await until(() => sql('select count(*) from combat') === '1', 'the app to hear of the fight', 15_000)

// Alice plays Thorin.
sql(`insert into "character" (id, name, "gameUrl", "campaignTitle", "campaignId", "actorId", "userId", "updatedAt")
  select 'sheet-thorin', 'Thorin', '${GAME}', 'Ashlands', id, 'thorin', 'e2e-user', now() from campaign where title = 'Ashlands'`)

// ---- On a phone ----
// Since v0.58 at a phone's pixel density, two to a point, as its screenshots are kept.
const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: 'dark' })
await phone.addCookies([cookie])
await phone.route(`${GAME}/**`, route => route.fulfill({ contentType: 'text/html', body: '' }))
const page = await phone.newPage()
page.on('pageerror', e => problems.push(`pageerror: ${e.message}`))
// What the app answers a roll it refuses, for when one is.
page.on('response', async response => {
  if (response.request().method() === 'POST' && response.url().endsWith('/rolls') && response.status() !== 202) {
    console.log('refused:', response.status(), await response.text().catch(() => ''), response.request().postData())
  }
})
await page.goto(`${BASE}/characters/sheet-thorin`)
// In a fight too, the phone opens on Thorin's sheet; a tap on Character keeps it there.
await page.getByRole('navigation', { name: 'Table' }).getByRole('button', { name: 'Character' }).click()
await page.getByRole('tab', { name: 'Actions' }).click()
const panel = page.getByRole('tabpanel')
const tray = page.getByRole('region', { name: 'Your rolls' })
const status = tray.getByRole('status')
const fireballChip = panel.getByRole('button', { name: 'Fireball, DEX saving throw DC 15' })
await fireballChip.waitFor({ timeout: 15_000 })
await tray.getByText('Checks, saves, attacks, spells and hit dice you roll, cast or spend here are made in your Gamemaster’s game too, with the same dice.').waitFor({ timeout: 15_000 })
check(true, "Thorin's spells and features are on his Actions tab, their chips casting them in the game, as the tray says")
await shoot(page, 'phone-actions')

/** The d20 the app throws next, or Math.random again. */
const forceD20 = value => page.evaluate(v => { globalThis.__random ??= Math.random; Math.random = () => (v - 0.5) / 20 }, value)
const unforce = () => page.evaluate(() => { if (globalThis.__random) Math.random = globalThis.__random })
const requestRow = where => JSON.parse(sql(`select row_to_json(r)::text from (select id, kind, status, payload, "useId", result from roll_request ${where} order by "createdAt" desc limit 1) r`) || 'null')
const latestRequest = () => requestRow('')
const requests = () => Number(sql('select count(*) from roll_request'))
const useCard = id => game.messages.contents.find(m => m.flags?.['sending-stone']?.use === id)
const madeFor = id => game.messages.contents.find(m => m.flags?.['sending-stone']?.request === id)
const hp = actor => actor.system.attributes.hp.value
const sum = values => values.reduce((total, value) => total + value, 0)
const settled = request => ['done', 'failed'].includes(request?.status)

/**
 * Wait for room under the app's limit of 20 rolls a minute from a player, which a script tapping
 * faster than any player would reach, keeping two for damage that follows on its own.
 */
const lastMinute = () => Number(sql(`select count(*) from roll_request where "createdAt" > now() - interval '1 minute'`))
const paced = () => until(() => lastMinute() < 18, 'room under the rate limit', 70_000)

/** Send what a tap uses or rolls, and wait until the game has made it. */
async function sent(tap, what) {
  await paced()
  const before = requests()
  await tap()
  try {
    await until(() => requests() > before, `${what} to be sent`)
  } catch (error) {
    // A use the app refused never reaches the game: the tray says why.
    console.log('tray:', await status.textContent())
    throw error
  }
  const request = latestRequest()
  await until(() => settled(requestRow(`where id = '${request.id}'`)), `${what} to be made`)
  return { request, made: requestRow(`where id = '${request.id}'`) }
}

/** The damage or healing the app sends of a use by itself, once the game has made it, made too. */
async function followed(useId, what) {
  await until(() => settled(requestRow(`where "useId" = '${useId}'`)), `${what} to follow, sent and made`, 30_000)
  return requestRow(`where "useId" = '${useId}'`)
}

/**
 * What came of the last use, in its line under a row of the tab in view (v0.63, item 190): the row's
 * name and whether it's open, the line's words, whether all of it is above the page's foot and a tap
 * on it meets it, and whether anything it's in has come to scroll sideways.
 */
const rowLines = () => panel.evaluate(tab => [...tab.querySelectorAll('[data-row-roll]')].map(line => {
  // In a table the line is a row of its own, after its name's and those of the rolls its spell keeps.
  let row = line.closest('li, tr')
  while (!row.querySelector('button[aria-expanded]')) row = row.previousElementSibling
  const name = row.querySelector('button[aria-expanded]')
  const { left, top, right, bottom } = line.getBoundingClientRect()
  let sideways = document.documentElement.scrollWidth > innerWidth
  for (let el = line; el; el = el.parentElement) {
    sideways ||= ['auto', 'scroll'].includes(getComputedStyle(el).overflowX) && el.scrollWidth > el.clientWidth
  }
  return {
    under: name.textContent, open: name.getAttribute('aria-expanded') === 'true',
    words: line.querySelector('p').textContent.replaceAll('\u00A0', ' '),
    met: left >= 0 && right <= innerWidth && bottom <= line.closest('[data-scroller]').getBoundingClientRect().bottom + 0.5
      && line.contains(document.elementFromPoint((left + right) / 2, (top + bottom) / 2)),
    sideways,
  }
}))
/** This row's end brought to the foot of the page, its button still there to tap; how far off it then is. */
const standAtFoot = button => button.evaluate(el => {
  const page = el.closest('[data-scroller]')
  const below = () => el.closest('li').getBoundingClientRect().bottom - page.getBoundingClientRect().bottom
  page.scrollTop += below()
  return Math.round(below())
})
/** Until the one line there is says these words; as it's drawn then, or as it last was. */
async function lineSays(words) {
  let lines = []
  await until(async () => {
    lines = await rowLines()
    return lines.length === 1 && lines[0].words === words
  }, `the line under the row to say "${words}"`, 10_000).catch(error => console.log(error.message, JSON.stringify(lines)))
  await page.evaluate(() => new Promise(drawn => requestAnimationFrame(() => requestAnimationFrame(drawn))))
  return rowLines()
}
/** One line, under a row's name with the row closed, saying just this, in view, with no sideways scroll. */
const lineIs = (lines, under, words) => lines.length === 1 && lines[0].under.startsWith(under) && !lines[0].open
  && lines[0].words === words && lines[0].met && !lines[0].sideways

// ---- Fireball at 4th, at the goblin and the hobgoblin ----
await fireballChip.click()
const fireballPicker = page.getByRole('dialog', { name: 'Fireball' })
await fireballPicker.waitFor()
const castAt = fireballPicker.getByRole('radiogroup', { name: 'Cast at' })
check(await castAt.getByRole('radio', { name: '3rd Level, 2 slots left' }).getAttribute('aria-checked') === 'true'
  && await castAt.getByRole('radio', { name: '4th Level, 1 slot left' }).getAttribute('aria-checked') === 'false',
  'Fireball is cast with its own level, 3rd, unless 4th is chosen')
const ticks = await fireballPicker.getByRole('checkbox').allTextContents()
// From module 0.22.0 its caster may be caught in it too, as Self, last, and isn't to start with.
// Since this round, a use that harms lists the others first, then the allies, Self last among
// them, each pill read after a comma.
check(JSON.stringify(ticks) === JSON.stringify(['Goblin', 'Hobgoblin', 'Ogre', 'Vex, Ally', 'Self, You'])
  && (await fireballPicker.getByRole('checkbox').evaluateAll(boxes => boxes.map(box => box.getAttribute('aria-checked')))).every(on => on === 'false'),
  `whoever is caught in the area is ticked, Thorin himself, as Self, last, none to start with: ${JSON.stringify(ticks)}`)
// From module 0.61.0 (item 175), which draws Place area on the card, the picker says above its tick
// list that the Gamemaster can check in Foundry who the area catches; an older module, nothing.
const areaLine = await fireballPicker.evaluate(d => {
  const line = [...d.querySelectorAll('p')].find(p => /who the area catches/.test(p.textContent))
  const first = d.querySelector('[role=checkbox], input[type=checkbox]')
  return { line: line?.textContent.trim() ?? null, before: !!line && !!first && !!(line.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING) }
})
if (!OLDER) {
  check(areaLine.line === 'Your Gamemaster can check in Foundry who the area catches.' && areaLine.before,
    `above its tick list the picker says "${areaLine.line}", before the first checkbox`)
} else {
  check(areaLine.line === null, `with module ${SKEW042 ? '0.42.0' : '0.59.0'}, nothing is said of who the area catches (${JSON.stringify(areaLine)})`)
}
await castAt.getByRole('radio', { name: '4th Level, 1 slot left' }).click()
await fireballPicker.getByRole('checkbox', { name: 'Goblin', exact: true }).click()
await fireballPicker.getByRole('checkbox', { name: 'Hobgoblin' }).click()
await shoot(page, 'phone-fireball-picker')
const gobBefore = hp(goblin.actor)
const hobBefore = hp(hobgoblin.actor)
const appliedFrom = MIDI ? midi.applied.length : 0
let { request, made } = await sent(() => fireballPicker.getByRole('button', { name: 'Cast at 2 targets' }).click(), 'Fireball')
check(request.kind === 'use' && request.payload.item === 'fireball' && request.payload.activity === 'blast' && request.payload.slot === 'spell4'
  && JSON.stringify(request.payload.targets) === JSON.stringify([{ combatId: 'fight', combatantId: 'cbGob' }, { combatId: 'fight', combatantId: 'cbHob' }])
  && request.payload.dice.length === 0,
  `the app sends Fireball at the two ticked, with a 4th-level slot, and no dice (${JSON.stringify(request.payload)})`)
check(made.status === 'done' && made.result.use?.type === 'save' && made.result.damage?.rolls?.[0]?.dice?.[0]?.number === 9,
  `the game casts it, its damage nine d6 for the higher slot (${JSON.stringify(made.result.damage)})`)
check(thorin.system.spells.spell4.value === 0 && thorin.system.spells.spell3.value === 2, 'a 4th-level slot is spent, and no 3rd')
const fireCard = useCard(request.id)
check(fireCard && screen.templates === 0, "the game posts Fireball's card, with no template placed")
let damage = await followed(request.id, "Fireball's damage")
const fire = damage.payload.dice[0]
check(damage.kind === 'damage' && fire.faces === 6 && fire.results.length === 9 && damage.status === 'done',
  `its damage follows with no tap: the app throws nine d6 and the game rolls them (${JSON.stringify(fire.results)})`)
const fireTotal = sum(fire.results)
if (MIDI) {
  const workflow = midi.made.at(-1)
  check(workflow.damageRolls?.[0]?.dice[0].results.map(r => r.result).join() === fire.results.join(), "Midi's workflow goes on with Alice's d6")
  // Hit points stop at 0, as Foundry's and the Midi stand-in's do; what Midi applied keeps the
  // amount exact there (item 120). Its order is the order it walks its targets in: sorted.
  const half = Math.floor(fireTotal / 2)
  const applied = midi.applied.slice(appliedFrom).map(({ target, amount }) => [target, amount]).sort()
  check(hp(goblin.actor) === Math.max(0, gobBefore - fireTotal) && hp(hobgoblin.actor) === Math.max(0, hobBefore - half)
    && JSON.stringify(applied) === JSON.stringify([[goblin.token.id, fireTotal], [hobgoblin.token.id, half]]),
    `Midi has the goblins save, and applies the damage: ${fireTotal} to the goblin, which failed (${gobBefore} → ${hp(goblin.actor)}), half to the hobgoblin, which made it (${hobBefore} → ${hp(hobgoblin.actor)}); applied ${JSON.stringify(applied)}`)
  check(hp(ogre.actor) === 40 && hp(vex) === 10, 'no one else is hurt')
  check([...users.get('gm').targets].length === 1 && users.get('gm').targets.has(ogre.token.object), "the Gamemaster's own target is theirs again")
} else {
  check(JSON.stringify(fireCard.flags.dnd5e.targets?.map(t => t.name)) === JSON.stringify(['Goblin', 'Hobgoblin']), 'dnd5e marks the card with its two targets')
  const damageMessage = madeFor(damage.id)
  check(damageMessage?.flags.dnd5e.originatingMessage === fireCard.id && damageMessage.rolls[0].dice[0].results.map(r => r.result).join() === fire.results.join(),
    'dnd5e rolls its damage on the card with Alice\'s d6, for the Gamemaster to apply')
}
await status.getByText(`At the table: ${fireTotal}`).waitFor({ timeout: 30_000 })
check(/Fireball damage/.test(await status.textContent()), `the tray shows Fireball's damage, and its total at the table, ${fireTotal}`)
await shoot(page, 'phone-fireball-damage')

// ---- Spirit Guardians' save each turn, beneath it: used at 4th, with no 4th-level slot left ----
await panel.getByRole('button', { name: /^Spirit Guardians/, expanded: false }).click()
const guardianRows = panel.getByRole('list', { name: 'Spirit Guardians: its other activities' }).getByRole('listitem')
check(await guardianRows.count() === 1 && /^Emanation Save/.test(await guardianRows.first().textContent()),
  `Spirit Guardians lists its save each turn beneath it: "${await guardianRows.first().textContent()}"`)
await panel.getByRole('button', { name: 'Spirit Guardians (Emanation Save), WIS saving throw DC 14' }).scrollIntoViewIfNeeded()
await shoot(page, 'phone-activities')
await panel.getByRole('button', { name: 'Spirit Guardians (Emanation Save), WIS saving throw DC 14' }).click()
const auraPicker = page.getByRole('dialog', { name: 'Spirit Guardians (Emanation Save)' })
await auraPicker.waitFor()
const atLevel = auraPicker.getByRole('radiogroup', { name: 'At level' })
check(await atLevel.getByRole('radio', { name: '3rd Level' }).getAttribute('aria-checked') === 'true'
  && await atLevel.getByRole('radio', { name: '4th Level' }).isEnabled(),
  "it's used at the spell's own level, or at 4th though no 4th-level slot is left, since it spends none")
await atLevel.getByRole('radio', { name: '4th Level' }).click()
await auraPicker.getByRole('checkbox', { name: 'Hobgoblin' }).click()
await shoot(page, 'phone-aura-picker')
const slotsBefore = JSON.stringify(thorin.system.spells)
;({ request, made } = await sent(() => auraPicker.getByRole('button', { name: 'Use at 1 target' }).click(), "Spirit Guardians' save"))
check(request.payload.item === 'guardians' && request.payload.activity === 'aura' && request.payload.slot === 'spell4'
  && made.status === 'done' && made.result.damage?.rolls?.[0]?.dice?.[0]?.number === 4,
  `the game uses the save at 4th level, its damage four d8 (${JSON.stringify(made.result.damage)})`)
check(JSON.stringify(thorin.system.spells) === slotsBefore, 'and spends no slot')
damage = await followed(request.id, "the save's damage")
const aura = damage.payload.dice[0]
check(damage.status === 'done' && aura.faces === 8 && aura.results.length === 4, `its damage follows, four d8, made in the game (${aura.results})`)
await status.getByText(`At the table: ${sum(aura.results)}`).waitFor({ timeout: 30_000 })
check(/Spirit Guardians \(Emanation Save\) damage/.test(await status.textContent()), `the tray names it: "${await status.textContent()}"`)

// ---- Cure Wounds on Vex ----
await panel.getByRole('button', { name: 'Cure Wounds healing, 2d8 + 3' }).click()
const curePicker = page.getByRole('dialog', { name: 'Cure Wounds' })
await curePicker.waitFor()
const listed = await curePicker.getByRole('listitem').allTextContents()
// From module 0.22.0 the player's own combatant is listed as Self.
// Since this round, each pill read after a comma, and "No target" a button after the lists.
check(JSON.stringify(listed) === JSON.stringify(['Self, You', 'Vex, Ally', 'Goblin', 'Hobgoblin', 'Ogre']) && await curePicker.getByRole('button', { name: 'No target' }).isVisible(), `healing lists Thorin, as Self, and his allies first: ${JSON.stringify(listed)}`)
;({ request, made } = await sent(() => curePicker.getByRole('button', { name: /^Vex/ }).click(), 'Cure Wounds'))
check(request.payload.slot === 'spell1' && JSON.stringify(request.payload.targets) === JSON.stringify([{ combatId: 'fight', combatantId: 'cbVex' }]),
  `the app casts Cure Wounds on Vex, with a 1st-level slot (${JSON.stringify(request.payload)})`)
check(made.status === 'done' && made.result.use?.type === 'heal' && made.result.damage?.healing === true, 'the game casts it, its healing to follow')
damage = await followed(request.id, 'its healing')
const healed = sum(damage.payload.dice[0].results) + 3
check(damage.payload.dice[0].faces === 8 && damage.payload.dice[0].results.length === 2 && damage.status === 'done', `the healing follows, two d8: ${healed}`)
if (MIDI) {
  check(hp(vex) === Math.min(30, 10 + healed), `Midi heals Vex: ${hp(vex)}`)
} else {
  const healMessage = madeFor(damage.id)
  check(healMessage?.flags.dnd5e.roll.type === 'healing' && healMessage.rolls[0].total === healed, 'dnd5e rolls the healing on the card')
}
await status.getByText(`At the table: ${healed}`).waitFor({ timeout: 30_000 })
check(/Cure Wounds healing/.test(await status.textContent()), 'the tray shows the healing')
// From v0.63 (item 190) what it came to is in a line under its row too, the row still closed, as
// the healing's card in the Chat tab has it.
let lines = await lineSays(`${healed} Healing · At the table`)
check(lineIs(lines, 'Cure Wounds', `${healed} Healing · At the table`),
  `under Cure Wounds' row, still closed, a line says what it came to, in view at 390 with no sideways scroll (${JSON.stringify(lines)})`)
await shoot(page, 'phone-row-line')
{
  const said = /^\d+/.exec(lines[0]?.words)?.[0]
  const nav = page.getByRole('navigation', { name: 'Table' })
  await nav.getByRole('button', { name: 'Chat' }).click()
  const card = page.getByRole('list', { name: 'Chat log' }).getByRole('listitem').filter({ hasText: 'Cure Wounds' }).last()
  const total = card.getByText(String(said), { exact: true }).first()
  await total.waitFor({ timeout: 20_000 }).catch(() => {})
  check(await total.isVisible(), `and the line's total, ${said}, is the one on Chat's card (${(await card.textContent()).replace(/\s+/g, ' ').trim()})`)
  await nav.getByRole('button', { name: 'Character' }).click()
}

// ---- Bless on Thorin and Vex ----
// Its row is at the foot of the page, where its line would come in past it (v0.63, item 190).
const castBless = panel.getByRole('button', { name: 'Cast Bless' })
const offFoot = await standAtFoot(castBless)
await castBless.click()
const blessPicker = page.getByRole('dialog', { name: 'Bless' })
await blessPicker.waitFor()
await blessPicker.getByText('Tick who to target. Up to 3 at 1st level.').waitFor()
await blessPicker.getByRole('checkbox', { name: /^Self/ }).click()
await blessPicker.getByRole('checkbox', { name: /^Vex/ }).click()
await shoot(page, 'phone-bless-picker')
const count = requests()
;({ request, made } = await sent(() => blessPicker.getByRole('button', { name: 'Cast at 2 targets' }).click(), 'Bless'))
check(JSON.stringify(request.payload.targets.map(t => t.combatantId)) === JSON.stringify(['cbThorin', 'cbVex']) && request.payload.slot === 'spell1',
  `the app casts Bless on Thorin and Vex (${JSON.stringify(request.payload)})`)
check(made.status === 'done' && made.result.use?.type === 'utility' && made.result.damage === null, 'the game casts it, with nothing to roll after')
const blessCard = useCard(request.id)
if (MIDI) {
  check(midi.effects.filter(e => e.effect === 'Bless').map(e => e.target).sort().join() === 'tok-thorin,tok-vex', 'Midi blesses them both')
} else {
  check(JSON.stringify(blessCard.flags.dnd5e.targets?.map(t => t.name)) === JSON.stringify(['Thorin', 'Vex']), "dnd5e's card targets them both, for its effect")
}
await status.getByText('Cast at the table').waitFor({ timeout: 30_000 })
await wait(2500)
check(requests() === count + 1, 'nothing follows it')
lines = await lineSays('Cast at the table')
check(lineIs(lines, 'Bless', 'Cast at the table') && offFoot === 0,
  `Bless's row, cast from the foot of the page (${offFoot} px off it), has the line now, all of it in view, saying it was cast, and Cure Wounds' none (${JSON.stringify(lines)})`)

// ---- Bless turned down by the game (v0.63, item 190) ----
// Its 1st-level slots spent in Foundry as its picker is open here, no hook run, so the app offers one
// still: the game turns it down, and the line says so in the tray's words. Its × closes it, and
// focus goes to the row's name.
{
  await castBless.click()
  await blessPicker.waitFor()
  await blessPicker.getByRole('checkbox', { name: /^Self/ }).click()
  const { spell1 } = thorin.system.spells
  const left = spell1.value
  spell1.value = 0
  ;({ request, made } = await sent(() => blessPicker.getByRole('button', { name: 'Cast at 1 target' }).click(), 'Bless with no slot'))
  spell1.value = left
  const words = 'Not cast at the table: that spell slot can’t cast it'
  lines = await lineSays(words)
  check(made.status === 'failed' && lineIs(lines, 'Bless', words) && (await status.textContent()).includes(words),
    `turned down (${made.status}), Bless's line says why, as the tray does (${JSON.stringify(lines)}; "${await status.textContent()}")`)
  await shoot(page, 'phone-row-line-refused')
  await panel.getByRole('button', { name: 'Close Bless’s result', exact: true }).click()
  const focused = await page.evaluate(() => ({ name: document.activeElement.textContent.slice(0, 40), open: document.activeElement.getAttribute('aria-expanded') }))
  check((await rowLines()).length === 0 && focused.name.startsWith('Bless') && focused.open === 'false',
    `its × closes it, and focus goes to Bless's name (${JSON.stringify(focused)})`)
}

// ---- Bless cast higher, its count a plain 3 in Foundry (v0.55, v0.56) ----
// The picker names the level it's cast at, and since v0.56 says nothing beneath its lead, whether
// Foundry has a spell take no more targets higher (a plain 3) or more (dnd5e's own 3 + @scaling).
// From module 0.56.0 a fourth may be ticked at a plain 3, with a warning beside the button, and the
// game casts it at all four; but not past 3 + @scaling under Midi-QOL, which holds a count it reads
// as a formula. Module 0.42.0 takes no more than the count: no fourth to tick.
{
  const bless = thorin.items.get('bless')
  /**
   * Bless's target count in Foundry, as the Gamemaster writes it, and the sheet sent again: written
   * on the activity, overriding the spell's target, where Midi-QOL reads a count as typed: the
   * world's Bless writes its count on its activity with no target of its own, which Midi takes for
   * no formula.
   */
  const countOf = async (count, override = true) => {
    await bless.updateActivity('blessing', { count, targetOverride: override })
    await Hooks.callAll('updateItem', bless, { system: { activities: {} } }, {}, 'gm')
  }
  /** Whom Bless is cast at, as Thorin's sheet stored in the app says: each copy of it. */
  const blessTargets = () => {
    const sheet = JSON.parse(sql(`select coalesce(s.data::text, 'null') from actor_sheet s join campaign c on c.id = s."campaignId" where c.title = 'Ashlands' and s."actorId" = 'thorin'`) || 'null')
    const found = []
    const walk = value => {
      if (Array.isArray(value)) value.forEach(walk)
      else if (value && typeof value === 'object') {
        if (value.activity?.id === 'blessing') found.push(value.activity.targets)
        Object.values(value).forEach(walk)
      }
    }
    walk(sheet)
    return found
  }
  /**
   * The words a player sees between a lead and the list beneath it, paragraph by paragraph: none
   * since v0.56. The list's own screen-reader line, one pixel wide, isn't seen.
   */
  const beneath = lead => blessPicker.getByText(lead, { exact: true }).evaluate(said => {
    const seen = []
    for (let next = said.nextElementSibling; next && !next.querySelector('ul, input'); next = next.nextElementSibling) {
      if (next.offsetWidth > 1 && next.textContent.trim()) seen.push(next.textContent.trim())
    }
    return seen
  })
  const castAt = blessPicker.getByRole('radiogroup', { name: 'Cast at' })
  /** Opens Cast Bless at 2nd level until its lead reads so, as once the sheet is back it will. */
  const atSecond = lead => until(async () => {
    await panel.getByRole('button', { name: 'Cast Bless' }).click()
    await blessPicker.waitFor()
    await castAt.getByRole('radio', { name: /^2nd Level/ }).click()
    if (await blessPicker.getByText(lead, { exact: true }).isVisible()) return true
    await page.keyboard.press('Escape')
    await blessPicker.waitFor({ state: 'hidden' })
    await wait(400)
    return false
  }, `Cast Bless at 2nd level to read "${lead}"`, 20_000)
  const close = async () => {
    await page.keyboard.press('Escape')
    await blessPicker.waitFor({ state: 'hidden' })
  }
  const box = name => blessPicker.getByRole('checkbox', { name: new RegExp(`^${name}`) })
  /** The warning beside the button, by its name, the words it shows. */
  const overButton = blessPicker.getByRole('button', { name: /^Over/ })
  /** The words the warning shows open: the popover's, which screen readers hear as its name. */
  const shownWords = () => blessPicker.locator('div[aria-hidden="true"]').evaluateAll(divs => divs.map(div => div.textContent.trim()).filter(Boolean))
  const showing = (words, ms = 5_000) => until(async () => (await shownWords()).includes(words), `the words "${words}" to show`, ms).then(() => true, () => false)
  /** The picker's live line holding the words, which a screen reader hears as they change. */
  const saidAloud = words => blessPicker.locator('p[aria-live="polite"]').evaluateAll((lines, said) => lines.some(line => line.textContent.trim() === said), words)

  await countOf('3')
  await atSecond('Tick who to target. Up to 3 at 2nd level.')
  const quiet = await beneath('Tick who to target. Up to 3 at 2nd level.')
  await shoot(page, 'phone-bless-second')
  await castAt.getByRole('radio', { name: /^1st Level/ }).click()
  const first = await blessPicker.getByText('Tick who to target. Up to 3 at 1st level.', { exact: true }).isVisible()
  check(quiet.length === 0 && first,
    `with Bless's count a plain 3, at 2nd level the picker says "Up to 3 at 2nd level." and nothing beneath it (${JSON.stringify(quiet)}); at 1st, "Up to 3 at 1st level."`)
  await castAt.getByRole('radio', { name: /^2nd Level/ }).click()
  // Item 119: under the list, above the Cast row, the picker says only those in the encounter can
  // be targeted, inside the dialog at 390 and at 320 wide, with nothing sideways.
  const onlyLine = () => blessPicker.evaluate(d => {
    const line = [...d.querySelectorAll('p')].find(p => p.textContent.trim() === 'Only those in the encounter can be targeted.')
    const list = [...d.querySelectorAll('ul')].at(-1)
    const go = [...d.querySelectorAll('button')].find(b => /^Cast( at \d+ targets?)?$/.test(b.textContent.trim()))
    if (!line || !list || !go) return null
    const box = el => el.getBoundingClientRect()
    const [l, u, g, dialog] = [box(line), box(list), box(go), box(d)]
    const scroll = line.closest('.overflow-y-auto')
    return {
      under: l.top >= u.bottom - 0.5, above: l.bottom <= g.top + 0.5, inside: l.left >= dialog.left && l.right <= dialog.right + 0.5,
      sideways: Math.max(scroll.scrollWidth - scroll.clientWidth, document.documentElement.scrollWidth - innerWidth),
      lines: Math.round(l.height / Number.parseFloat(getComputedStyle(line).lineHeight)), width: Math.round(dialog.width),
    }
  })
  const only390 = await onlyLine()
  await page.setViewportSize({ width: 320, height: 844 })
  const only320 = await until(async () => (await onlyLine())?.width < only390?.width, 'the picker at 320 wide', 5_000).then(onlyLine, () => null)
  await page.setViewportSize({ width: 390, height: 844 })
  await until(async () => (await blessPicker.boundingBox())?.width > 288, 'the picker at 390 wide', 5_000)
  const lineFits = row => !!row && row.under && row.above && row.inside && row.sideways <= 0
  check(lineFits(only390) && lineFits(only320),
    `under the list and above the Cast row, "Only those in the encounter can be targeted.", inside the dialog at 390 and at 320 wide, nothing sideways (${JSON.stringify({ only390, only320 })})`)
  for (const name of ['Self', 'Vex', 'Goblin']) await box(name).click()
  const over3 = 'Over this spell’s limit of 3 at 2nd level.'
  if (SKEW042) {
    check(await box('Hobgoblin').isDisabled() && await overButton.count() === 0,
      'with module 0.42.0, three ticked at a count of 3, no fourth can be, and nothing warns')
    await close()
  } else {
    const open = await box('Hobgoblin').isEnabled()
    await box('Hobgoblin').click()
    const warned = await overButton.isVisible() && await overButton.getAttribute('aria-label') === over3
    check(open && warned && await saidAloud(over3),
      `from module 0.56.0, a fourth can be ticked past its count of 3, and a warning beside the button is named "${over3}", which the picker's live line says too`)
    // Item 121 (fix round 1): where the warning sits, as drawn. Just left of the button, on its row
    // (the owner's answer to limit-Q4); and on the narrowest phone the button's words stay on one
    // line beside it, at 20 targets, the most a use is sent, as at 4: each label written into the
    // button and measured as drawn, then put back, in one go, before React draws again.
    const rowOf = () => blessPicker.evaluate((d, labels) => {
      const box = el => el.getBoundingClientRect()
      const warn = d.querySelector('button[aria-label^="Over "]')
      const go = [...d.querySelectorAll('button')].find(b => /^Cast at \d+ targets$/.test(b.textContent.trim()))
      const text = [...go.childNodes].find(n => (n.nodeType === Node.TEXT_NODE) && /targets/.test(n.textContent))
      const [w, g] = [box(warn), box(go)]
      const was = text.textContent
      const lines = {}
      for (const label of labels) {
        text.textContent = label
        const range = document.createRange()
        range.selectNodeContents(text)
        lines[label] = [range.getClientRects().length, Math.round(box(go).height)]
      }
      text.textContent = was
      return { left: Math.round(g.left - w.right), centres: Math.abs((w.top + w.bottom) / 2 - (g.top + g.bottom) / 2), lines, width: Math.round(g.width) }
    }, ['Cast at 4 targets', 'Cast at 20 targets'])
    const at390 = await rowOf()
    await page.setViewportSize({ width: 320, height: 844 })
    const at320 = await until(async () => (await rowOf()).width < at390.width, 'the picker at 320 wide', 5_000).then(rowOf)
    await page.setViewportSize({ width: 390, height: 844 })
    const oneLine = sizes => Object.values(sizes.lines).every(([lines, height]) => (lines === 1) && (height <= 45))
    check([at390, at320].every(row => (row.left >= 0) && (row.centres <= 1)) && oneLine(at390) && oneLine(at320),
      `the warning sits just left of the Cast button, on its row; at 390 and at 320 wide the button's words stay on one line beside it, "Cast at 20 targets" as "Cast at 4 targets" (${JSON.stringify({ at390, at320 })})`)
    // Its words open above it from its start, kept 8 px inside the dialog: at 390 from the
    // warning's own left edge, and at 320, the narrowest phone, shifted in; there too the longest
    // words a picker says, written in, placed again, measured and put back, wrap rather than run
    // past it. Each read once placed, 6 px above the warning, as before that they sit at the
    // dialog's corner.
    const longest = 'Over this spell’s limit of 19 at 9th level.'
    const wordsBox = () => blessPicker.evaluate(d => {
      const dialog = d.getBoundingClientRect()
      const warn = d.querySelector('button[aria-label^="Over "]').getBoundingClientRect()
      const words = [...d.ownerDocument.querySelectorAll('div[aria-hidden="true"]')].find(div => /^Over /.test(div.textContent.trim()))?.getBoundingClientRect()
      return words && { left: Math.round(words.left - dialog.left), right: Math.round(dialog.right - words.right), fromWarn: Math.round(words.left - warn.left), width: Math.round(words.width), height: Math.round(words.height), placed: Math.abs(warn.top - words.bottom - 6) <= 1 }
    })
    const wordsAre = text => blessPicker.evaluate((d, said) => {
      const node = [...d.ownerDocument.querySelectorAll('div[aria-hidden="true"]')].find(div => /^Over /.test(div.textContent.trim())).firstChild
      const was = node.data
      node.data = said
      return was
    }, text)
    const tapWords = async longer => {
      await overButton.tap()
      const shown = await showing(over3)
      const box = await until(async () => (await wordsBox())?.placed, 'the words placed above the warning', 5_000).then(wordsBox, () => null)
      let long = null
      if (longer && box) {
        const was = await wordsAre(longer)
        // Two frames for floating-ui to see the new size and place them again, if it changed.
        await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))))
        long = await until(async () => (await wordsBox())?.placed, 'the longest words placed again', 5_000).then(wordsBox, () => null)
        await wordsAre(was)
      }
      await page.keyboard.press('Escape')
      const hidden = await until(async () => (await shownWords()).length === 0, 'the warning to close', 5_000).then(() => true, () => false)
      return { shown, hidden, box, long }
    }
    const insideOf = box => (box?.left >= 8) && (box?.right >= 8)
    const tapped390 = await tapWords()
    await page.setViewportSize({ width: 320, height: 844 })
    await until(async () => (await blessPicker.boundingBox())?.width <= 288, 'the picker at 320 wide', 5_000)
    const tapped320 = await tapWords(longest)
    await page.setViewportSize({ width: 390, height: 844 })
    await until(async () => (await blessPicker.boundingBox())?.width > 288, 'the picker at 390 wide', 5_000)
    check([tapped390, tapped320].every(({ shown, hidden, box }) => shown && hidden && insideOf(box)) && insideOf(tapped320.long) && (Math.abs(tapped390.box?.fromWarn) <= 1) && await blessPicker.isVisible(),
      `a tap on the warning shows its words above it from its start, 8 px inside the dialog, at 390 and at 320 wide, "${longest}" too (${JSON.stringify({ at390: tapped390.box, at320: tapped320.box, longest: tapped320.long })}); Escape hides them, the picker still open`)
    await box('Hobgoblin').focus()
    let presses = 0
    while (presses < 8 && await page.evaluate(() => document.activeElement?.getAttribute('aria-label')) !== over3) {
      await page.keyboard.press('Tab')
      presses += 1
    }
    const focused = await page.evaluate(() => document.activeElement?.getAttribute('aria-label')) === over3
    check(focused && await showing(over3), `Tab reaches the warning (${presses} presses from the last ticked) and shows its words`)
    await shoot(page, 'phone-bless-over')
    await page.keyboard.press('Escape')
    const effectsBefore = MIDI ? midi.effects.length : 0
    ;({ request, made } = await sent(() => blessPicker.getByRole('button', { name: 'Cast at 4 targets' }).click(), 'Bless at four'))
    check(JSON.stringify(request.payload.targets.map(t => t.combatantId).sort()) === JSON.stringify(['cbGob', 'cbHob', 'cbThorin', 'cbVex']) && request.payload.slot === 'spell2' && made.status === 'done',
      `the app casts Bless at 2nd at the four of them, past its count, and the game casts it (${JSON.stringify({ payload: request.payload, status: made.status, error: made.error })})`)
    const four = [goblin.token.id, hobgoblin.token.id, tokens.thorin.id, tokens.vex.id].sort()
    if (MIDI) {
      const blessed = midi.effects.slice(effectsBefore).filter(e => e.effect === 'Bless').map(e => e.target).sort()
      check(JSON.stringify(blessed) === JSON.stringify(four), `Midi blesses all four (${JSON.stringify(blessed)})`)
    } else {
      const named = useCard(request.id)?.flags.dnd5e.targets?.map(t => t.name).sort()
      check(JSON.stringify(named) === JSON.stringify(['Goblin', 'Hobgoblin', 'Thorin', 'Vex']), `dnd5e's card targets all four, for its effect (${JSON.stringify(named)})`)
    }
  }

  await countOf('3 + @scaling')
  await atSecond('Tick who to target. Up to 4 at 2nd level.')
  const grown = await beneath('Tick who to target. Up to 4 at 2nd level.')
  for (const name of ['Goblin', 'Hobgoblin', 'Ogre', 'Vex']) await box(name).click()
  const over4 = 'Over this spell’s limit of 4 at 2nd level.'
  if (MIDI || SKEW042) {
    const held = await box('Self').isDisabled() && await overButton.count() === 0
    check(grown.length === 0 && held,
      `with its count 3 + @scaling again, as dnd5e writes it, at 2nd level it says "Up to 4 at 2nd level." and nothing beneath it (${JSON.stringify(grown)}); ${MIDI ? 'Midi-QOL holds it there, reading it as a formula: ' : 'with module 0.42.0, '}no fifth can be ticked`)
  } else {
    await box('Self').click()
    const warned = await overButton.getAttribute('aria-label') === over4
    await box('Self').click()
    check(grown.length === 0 && warned && await overButton.count() === 0,
      `with its count 3 + @scaling again, as dnd5e writes it, at 2nd level it says "Up to 4 at 2nd level." and nothing beneath it (${JSON.stringify(grown)}); a fifth ticked warns "${over4}", and unticked, no more`)
  }
  await close()
  // The world's Bless as it was written, with no override; under Midi-QOL, held no longer, as the
  // stored sheet says, so nothing later meets either.
  await countOf('3 + @scaling', false)
  if (MIDI) {
    await until(() => { const found = blessTargets(); return found.length > 0 && found.every(targets => !targets?.capped) }, "Bless's sheet without Midi-QOL's hold", 20_000)
  }
}

// ---- Cure Wounds cast higher (v0.55, v0.56) ----
// A spell that takes one names the level it's cast at, as the tick list does of more. From module
// 0.56.0, cast higher, where the game takes more, it's a tick list a second can be ticked on, with
// the warning, the picker's live line kept in the page as the list beneath changes; with module
// 0.42.0, the tap at every level. Its count of 1 is a plain number, no formula to Midi-QOL, which
// holds it no more than without it.
{
  const castAt = curePicker.getByRole('radiogroup', { name: 'Cast at' })
  const tapAt = level => curePicker.getByText(`Choose who to cast it at. Up to 1 at ${level} level.`, { exact: true })
  const tickAt2 = curePicker.getByText('Tick who to target. Up to 1 at 2nd level.', { exact: true })
  const seen = locator => locator.waitFor({ timeout: 10_000 }).then(() => true, () => false)
  const boxes = () => curePicker.getByRole('checkbox').count()
  await panel.getByRole('button', { name: 'Cure Wounds healing, 2d8 + 3' }).click()
  await curePicker.waitFor()
  const first = await seen(tapAt('1st'))
  check(first && await boxes() === 0,
    'Cure Wounds, one target, at 1st: the picker says "Choose who to cast it at. Up to 1 at 1st level." and offers the tap, no box to tick')
  await castAt.getByRole('radio', { name: /^2nd Level/ }).click()
  if (SKEW042) {
    const second = await seen(tapAt('2nd'))
    await shoot(page, 'phone-cure-second')
    check(second && await boxes() === 0,
      'with module 0.42.0, cast at 2nd it says "Choose who to cast it at. Up to 1 at 2nd level.", the tap again')
  } else {
    const ticks = await seen(tickAt2)
    const chip = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '')
    check(ticks && chip.startsWith('2nd Level') && await curePicker.isVisible(),
      `from module 0.56.0, cast at 2nd it says "Tick who to target. Up to 1 at 2nd level.", the 2nd Level chip still focused ("${chip}"), the picker open`)
    const over = 'Over this spell’s limit of 1 at 2nd level.'
    const ticked = async () => [
      await curePicker.getByRole('checkbox', { name: /^Vex/ }).getAttribute('aria-checked'),
      await curePicker.getByRole('checkbox', { name: /^Self/ }).getAttribute('aria-checked'),
    ].every(state => state === 'true')
    await curePicker.getByRole('checkbox', { name: /^Vex/ }).click()
    await curePicker.getByRole('checkbox', { name: /^Self/ }).click()
    const warned = await curePicker.getByRole('button', { name: over }).isVisible()
    // The live line holding the words, kept as itself: a screen reader hears it as its words change,
    // where a line put in the page already holding them is generally not read out.
    const live = await curePicker.locator('p[aria-live="polite"]').filter({ hasText: over }).elementHandle({ timeout: 5_000 }).catch(() => null)
    await shoot(page, 'phone-cure-second')
    await castAt.getByRole('radio', { name: /^1st Level/ }).click()
    const tapped = await seen(tapAt('1st')) && await boxes() === 0
    const quiet = await live?.evaluate(line => line.isConnected && line.textContent.trim() === '')
    await castAt.getByRole('radio', { name: /^2nd Level/ }).click()
    await seen(tickAt2)
    const kept = await ticked()
    const again = await curePicker.getByRole('button', { name: over }).isVisible()
    const said = await live?.evaluate((line, words) => line.isConnected && line.textContent.trim() === words, over)
    check(warned && live !== null && tapped && quiet && kept && again && said,
      `ticking Vex then Self at 2nd warns "${over}", the live line saying it; back at 1st, the tap again, that line still in the page and empty; at 2nd again, both still ticked, the warning again, and the same line saying it (${JSON.stringify({ warned, live: live !== null, tapped, quiet, kept, again, said })})`)
  }
  await page.keyboard.press('Escape')
  await curePicker.waitFor({ state: 'hidden' })
}

// ---- Second Wind, at once ----
const thorinBefore = hp(thorin)
;({ request, made } = await sent(() => panel.getByRole('button', { name: 'Second Wind healing, 1d10 + 5' }).click(), 'Second Wind'))
check(await page.getByRole('dialog').count() === 0, 'Second Wind asks nothing: it heals its user')
check(request.payload.item === 'wind' && request.payload.targets.length === 0 && request.payload.slot === null && made.status === 'done',
  `the app uses it at once (${JSON.stringify(request.payload)})`)
check(thorin.items.get('wind').system.uses.spent === 1, 'the game spends a use of it')
damage = await followed(request.id, "Second Wind's healing")
const breath = damage.payload.dice[0].results[0] + 5
if (MIDI) check(hp(thorin) === Math.min(44, thorinBefore + breath), `Midi heals Thorin: ${hp(thorin)}`)
await status.getByText(`At the table: ${breath}`).waitFor({ timeout: 30_000 })
check(/Second Wind healing/.test(await status.textContent()), `the tray shows its healing, ${breath}`)

// ---- Fey Omen's roll, any time ----
const omen = panel.getByRole('button', { name: 'Roll Fey Omen: Omen, 1d4 + 3' })
check(await omen.textContent() === '1d4 + 3', "Fey Omen's own roll is a chip, with Thorin's Wisdom in it")
;({ request, made } = await sent(() => omen.click(), "Fey Omen's roll"))
const [omened] = request.payload.dice[0].results
check(request.kind === 'formula' && request.payload.item === 'omen' && request.payload.activity === 'foresee'
  && request.payload.dice.length === 1 && request.payload.dice[0].faces === 4 && made.status === 'done',
  `the app sends its d4, and the game rolls it (${JSON.stringify(request.payload)})`)
const omenRoll = madeFor(request.id)
check(omenRoll?.rolls[0].dice[0].results[0].result === omened && omenRoll.rolls[0].total === omened + 3 && omenRoll.flags.dnd5e.targets?.length === 0,
  `with Alice's ${omened}, for ${omenRoll?.rolls[0].total}, naming none of the Gamemaster's targets`)
await status.getByText(`At the table: ${omened + 3}`).waitFor({ timeout: 30_000 })
check(/Fey Omen: Omen1d4 \(\d\) \+3/.test(await status.textContent()), `the tray shows it: "${await status.textContent()}"`)

// ---- Chromatic Orb at the ogre, as fire ----
await forceD20(14)
await panel.getByRole('button', { name: 'Chromatic Orb attack, +6' }).click()
const orbPicker = page.getByRole('dialog', { name: 'Chromatic Orb attack' })
await orbPicker.waitFor()
console.log('orb slots:', JSON.stringify(await orbPicker.getByRole('radio').evaluateAll(radios => radios.map(r => [r.getAttribute('aria-label'), r.getAttribute('aria-checked')]))))
check(await orbPicker.getByRole('radio', { name: '1st Level, 2 slots left' }).getAttribute('aria-checked') === 'true', 'a spell attack is cast with a slot chosen too, its own level first')
;({ request, made } = await sent(() => orbPicker.getByRole('button', { name: 'Ogre' }).click(), 'Chromatic Orb'))
await unforce()
check(request.kind === 'attack' && request.payload.slot === 'spell1' && request.payload.target?.combatantId === 'cbOgre', `the app makes the spell attack at the ogre (${JSON.stringify(request.payload)})`)
const choices = made.result.damage?.rolls?.[0]?.types?.map(t => t.key)
check(made.result.attack?.outcome === 'hit' && JSON.stringify(choices) === JSON.stringify(ELEMENTS), `a hit, its damage of a kind to choose (${JSON.stringify(choices)})`)
await tray.getByText('Choose its kind of damage:').waitFor({ timeout: 30_000 })
check(await tray.getByRole('button', { name: /^Roll \w+ damage$/ }).count() === 5, 'the tray offers each kind, a button each')
await shoot(page, 'phone-orb-types')
// Its number in the row asks which first too, and rolls nothing where none is chosen (item 204).
{
  const number = panel.getByRole('button', { name: 'Chromatic Orb damage, 3d8' })
  const before = requests()
  await number.click()
  const kinds = page.getByRole('menu', { name: 'Chromatic Orb 3d8' })
  await kinds.waitFor({ timeout: 10_000 })
  const offered = await kinds.getByRole('menuitem').allTextContents()
  await shoot(page, 'phone-orb-kinds')
  await page.keyboard.press('Escape')
  await kinds.waitFor({ state: 'hidden' })
  await wait(1000)
  check(same(offered, ELEMENTS.map(kind => `Roll ${capital(kind)} damage`)) && requests() === before && await tray.getByRole('button', { name: 'Roll Fire damage' }).isVisible(),
    `the number in its row asks which first too, and closed with none chosen rolls nothing, its damage still owed (${JSON.stringify(offered)})`)
}
const ogreBefore = hp(ogre.actor)
;({ request: damage, made } = await sent(() => tray.getByRole('button', { name: 'Roll Fire damage' }).click(), "the orb's damage"))
check(JSON.stringify(damage.payload.types) === JSON.stringify(['fire']) && damage.payload.dice[0].faces === 8 && damage.payload.dice[0].results.length === 3,
  `the app sends it as fire, with three d8 (${JSON.stringify(damage.payload)})`)
const orbTotal = sum(damage.payload.dice[0].results)
check(made.status === 'done', 'the game rolls it')
if (MIDI) {
  const roll = midi.made.at(-1).damageRolls?.[0]
  check(roll?.options.type === 'fire' && hp(ogre.actor) === ogreBefore - orbTotal, `Midi applies it as fire, with no dialog: ${orbTotal}`)
} else {
  const orbMessage = madeFor(damage.id)
  check(orbMessage?.rolls[0].options.type === 'fire', 'dnd5e rolls it as fire, with no dialog')
}
check(screen.notifications.length === 0 && !(globalThis.__dialogs ?? []).length, "nothing opened on the Gamemaster's screen")
await status.getByText(`At the table: ${orbTotal}`).waitFor({ timeout: 30_000 })
check(/3d8 \(\d, \d, \d\) Fire/.test(await status.textContent()), `the tray shows the damage as fire: "${await status.textContent()}"`)

// Hit again, the "3d8 damage" in its description, which names no kind, asks which too, and rolls
// the one chosen (item 204). Then the ogre's hit points and Thorin's slots are as they were.
{
  const ogreHad = hp(ogre.actor)
  const slotsHad = [1, 2, 3, 4].map(level => thorin.system.spells[`spell${level}`].value)
  await forceD20(14)
  await panel.getByRole('button', { name: 'Chromatic Orb attack, +6' }).click()
  await orbPicker.waitFor()
  const { request: again } = await sent(() => orbPicker.getByRole('button', { name: 'Ogre' }).click(), 'Chromatic Orb again')
  await unforce()
  await tray.getByText('Choose its kind of damage:').waitFor({ timeout: 30_000 })
  await panel.getByRole('button', { name: /^Chromatic Orb/, expanded: false }).click()
  await panel.getByRole('button', { name: /^3d8 damage/ }).click()
  const kinds = page.getByRole('menu', { name: 'Chromatic Orb 3d8' })
  await kinds.waitFor({ timeout: 10_000 })
  const offered = await kinds.getByRole('menuitem').allTextContents()
  await shoot(page, 'phone-orb-text-kinds')
  const { request: cold, made: rolled } = await sent(() => kinds.getByRole('menuitem', { name: 'Roll Cold damage' }).click(), "the orb's cold damage")
  const roll = MIDI ? midi.made.at(-1).damageRolls?.[0] : madeFor(cold.id)?.rolls[0]
  check(same(offered, ELEMENTS.map(kind => `Roll ${capital(kind)} damage`)) && cold.kind === 'damage' && cold.payload.use === again.id
    && same(cold.payload.types, ['cold']) && rolled.status === 'done' && roll?.options.type === 'cold',
    `hit again, the dice in its description ask which kind too, and the cold chosen there is what the game rolls (${JSON.stringify([offered, cold.kind, cold.payload.types, roll?.options.type])})`)
  await panel.getByRole('button', { name: /^Chromatic Orb/, expanded: true }).click()
  ogre.actor.system.attributes.hp.value = ogreHad
  await setCompanionSlots(slotsHad)
}

// ---- The longsword, two-handed ----
await forceD20(12)
await panel.getByRole('button', { name: 'Longsword attack, +6' }).click()
const swordPicker = page.getByRole('dialog', { name: 'Longsword attack' })
await swordPicker.waitFor()
const modes = swordPicker.getByRole('radiogroup', { name: 'Mode' })
check(await modes.getByRole('radio', { name: 'One-Handed' }).getAttribute('aria-checked') === 'true', 'the longsword is swung one-handed unless chosen otherwise')
await modes.getByRole('radio', { name: 'Two-Handed' }).click()
await shoot(page, 'phone-sword-mode')
;({ request, made } = await sent(() => swordPicker.getByRole('button', { name: 'Goblin', exact: true }).click(), 'the two-handed swing'))
await unforce()
check(request.payload.attackMode === 'twoHanded' && made.result.attack?.outcome === 'hit' && made.result.damage?.rolls?.[0]?.dice?.[0]?.faces === 10,
  `swung two-handed, it hits, its damage a d10 (${JSON.stringify(made.result.damage)})`)
await tray.getByRole('button', { name: 'Roll damage' }).waitFor({ timeout: 30_000 })
;({ request: damage, made } = await sent(() => tray.getByRole('button', { name: 'Roll damage' }).click(), 'its damage'))
check(damage.payload.dice[0].faces === 10 && made.status === 'done', `the app throws a d10 for it, which the game rolls (${JSON.stringify(damage.payload.dice)})`)
await status.getByText(`At the table: ${damage.payload.dice[0].results[0] + 3}`).waitFor({ timeout: 30_000 })
check(true, 'and the tray shows its total')

// ---- Cure Wounds from the Spells tab, on Thorin ----
await page.getByRole('tab', { name: 'Spells' }).click()
await panel.getByRole('heading', { name: '1st Level' }).waitFor()
check(await tray.isVisible(), 'the tray shows with the spells, as they roll and cast')
await shoot(page, 'phone-spells-tab')
await panel.getByRole('button', { name: 'Cure Wounds healing, 2d8 + 3' }).click()
const spellsPicker = page.getByRole('dialog', { name: 'Cure Wounds' })
await spellsPicker.waitFor()
;({ request, made } = await sent(() => spellsPicker.getByRole('button', { name: /^Self/ }).click(), 'Cure Wounds from the Spells tab'))
check(request.payload.item === 'cure' && request.payload.activity === 'mend'
  && JSON.stringify(request.payload.targets) === JSON.stringify([{ combatId: 'fight', combatantId: 'cbThorin' }]) && made.status === 'done',
  `the Spells tab casts Cure Wounds in the game, as the Actions tab does (${JSON.stringify(request.payload)})`)
damage = await followed(request.id, 'its healing')
check(damage.status === 'done' && damage.payload.dice[0].results.length === 2, 'its healing follows, two d8, made in the game')

// ---- Witch Bolt, not prepared: rolled here alone ----
let before = requests()
await forceD20(11)
// Cure Wounds' healing, rolled by itself, may still tumble: Witch Bolt, tapped after it, is the
// latest roll whichever dice land first.
const tumbling = (await status.textContent()).includes('Rolling')
await panel.getByRole('button', { name: 'Witch Bolt attack, +6' }).click()
try {
  await status.getByText('Witch Bolt attack').waitFor({ timeout: 20_000 })
} catch (error) {
  console.log('tray:', await status.textContent())
  console.log('whole tray:', await tray.textContent())
  await page.screenshot({ path: `${SHOTS ?? '.'}/debug-witch.png` })
  throw error
}
await unforce()
await wait(1500)
check(requests() === before && await page.getByRole('dialog').count() === 0,
  `Witch Bolt, which Thorin hasn't prepared, rolls on Alice's phone alone: the game isn't asked to cast it${tumbling ? " (tapped while the healing's dice still tumbled)" : ''}`)
await panel.getByRole('button', { name: 'Witch Bolt damage, 2d12' }).click()
await status.getByText('Witch Bolt damage').waitFor({ timeout: 20_000 })
check(requests() === before && /2d12 \(\d+, \d+\) Lightning/.test(await status.textContent()), `and its damage too: "${await status.textContent()}"`)

// ---- Second Wind from Features ----
await page.getByRole('tab', { name: 'Features' }).click()
;({ request, made } = await sent(() => panel.getByRole('button', { name: 'Second Wind healing, 1d10 + 5' }).click(), 'Second Wind from Features'))
check(request.payload.item === 'wind' && request.payload.activity === 'breather' && made.status === 'done'
  && thorin.items.get('wind').system.uses.spent === 2,
  'the Features tab uses Second Wind in the game, spending its second use')
damage = await followed(request.id, "Second Wind's healing")
check(damage.status === 'done', 'its healing follows, made in the game')
await shoot(page, 'phone-features-tab')

// ---- The javelin from Inventory, at the goblin ----
await page.getByRole('tab', { name: 'Inventory' }).click()
await forceD20(15)
await panel.getByRole('button', { name: 'Javelin attack, +6' }).click()
const javelinPicker = page.getByRole('dialog', { name: 'Javelin attack' })
await javelinPicker.waitFor()
// The goblin, attacked last, is marked so.
;({ request, made } = await sent(() => javelinPicker.getByRole('button', { name: /^Goblin/ }).click(), 'the javelin'))
await unforce()
check(request.kind === 'attack' && request.payload.item === 'javelin' && request.payload.activity === 'hurl'
  && request.payload.target?.combatantId === 'cbGob' && made.result.attack?.outcome === 'hit',
  `a javelin carried, not equipped, is thrown from the Inventory tab, and hits (${JSON.stringify(request.payload)})`)
await tray.getByRole('button', { name: 'Roll damage' }).waitFor({ timeout: 30_000 })
;({ request: damage, made } = await sent(() => tray.getByRole('button', { name: 'Roll damage' }).click(), "the javelin's damage"))
check(damage.payload.dice[0].faces === 6 && made.status === 'done', `its damage, a d6, is made in the game (${JSON.stringify(damage.payload.dice)})`)
await shoot(page, 'phone-inventory-tab')

// ---- Fireball at its highest, from its damage's menu ----
await page.getByRole('tab', { name: 'Actions' }).click()
await panel.getByRole('button', { name: 'Fireball damage, 8d6' }).click({ button: 'right' })
const fireMenu = page.getByRole('menu', { name: 'Fireball damage 8d6' })
await fireMenu.waitFor()
check(JSON.stringify(await fireMenu.getByRole('menuitem').allTextContents()) === JSON.stringify(['Cast with maximum damage', 'Cast with damage modified…']),
  "Fireball's damage offers to cast it at its highest, or changed")
await shoot(page, 'phone-cast-menu')
await fireMenu.getByRole('menuitem', { name: 'Cast with maximum damage' }).click()
const highestPicker = page.getByRole('dialog', { name: 'Fireball' })
await highestPicker.waitFor()
await highestPicker.getByRole('checkbox', { name: 'Ogre' }).click()
;({ request, made } = await sent(() => highestPicker.getByRole('button', { name: 'Cast at 1 target' }).click(), 'Fireball at its highest'))
check(request.kind === 'use' && request.payload.modifiers === undefined && made.status === 'done', 'Fireball is cast at the ogre, the use itself as any other')
damage = await followed(request.id, 'its damage, at its highest')
check(JSON.stringify(damage.payload.modifiers) === JSON.stringify({ maximize: true }) && damage.payload.dice[0].results.length === 8
  && damage.payload.dice[0].results.every(result => result === 6) && damage.status === 'done',
  `its damage follows at its highest, every d6 a 6, and the game rolls it so (${JSON.stringify(damage.payload)})`)
await status.getByText('At the table: 48').waitFor({ timeout: 30_000 })
check(/8d6 \(6, 6, 6, 6, 6, 6, 6, 6\) Fire · Maximum/.test(await status.textContent()), `the tray shows it at its highest: "${await status.textContent()}"`)

// ---- The longsword, its damage a die more, made d12s ----
await forceD20(12)
await panel.getByRole('button', { name: 'Longsword attack, +6' }).click()
const againPicker = page.getByRole('dialog', { name: 'Longsword attack' })
await againPicker.waitFor()
;({ request, made } = await sent(() => againPicker.getByRole('button', { name: /^Goblin/ }).click(), 'the longsword again'))
await unforce()
check(made.result.attack?.outcome === 'hit', 'the longsword hits the goblin')
const rollIt = tray.getByRole('button', { name: 'Roll damage' })
await rollIt.waitFor({ timeout: 30_000 })
await rollIt.click({ button: 'right' })
await page.getByRole('menuitem', { name: 'Modify damage…' }).click()
const modify = page.getByRole('dialog', { name: 'Modify damage' })
await modify.waitFor()
await modify.getByRole('button', { name: 'One die more' }).click()
await modify.locator('label', { hasText: /^d12$/ }).click()
const shown = await modify.getByRole('status').textContent()
check(/^2d12 \+ 3 Slashing$/.test(shown), `the dialog shows what it will throw: ${shown}`)
await shoot(page, 'phone-modify-damage')
;({ request: damage, made } = await sent(() => modify.getByRole('button', { name: 'Roll' }).click(), 'the longsword\'s damage, changed'))
check(JSON.stringify(damage.payload.modifiers) === JSON.stringify({ extra: 1, faces: 12 })
  && damage.payload.dice.length === 1 && damage.payload.dice[0].faces === 12 && damage.payload.dice[0].results.length === 2 && made.status === 'done',
  `its damage goes to the game as two d12s, which it rolls (${JSON.stringify(damage.payload)})`)
const changedTotal = sum(damage.payload.dice[0].results) + 3
await status.getByText(`At the table: ${changedTotal}`).waitFor({ timeout: 30_000 })
check(true, `and the tray shows the game's total, ${changedTotal}`)

// ---- The flame's spells, cast from it under each kind of action ----
await page.getByRole('tab', { name: 'Actions' }).click()
const reactionsBox = panel.getByRole('region', { name: 'Reactions', exact: true })
const shieldRow = reactionsBox.getByRole('button', { name: /^Bardic Flame/, expanded: false })
await shieldRow.waitFor()
check(await panel.getByRole('button', { name: /^Bardic Flame/, expanded: false }).count() === 2 && /^Bardic FlameShield · Self · 1 charge/.test(await shieldRow.textContent()),
  `the flame is under Actions and under Reactions, its reaction row named for the Shield it casts, without saying it's a reaction: "${await shieldRow.textContent()}"`)
const casts = await sent(() => reactionsBox.getByRole('button', { name: 'Cast Bardic Flame (Shield)' }).click(), 'Shield, from the flame')
check(casts.request.kind === 'use' && casts.request.payload.item === 'flame' && casts.request.payload.activity === 'castShield' && casts.made.status === 'done',
  `Shield is cast from the flame by its Cast activity, and made in the game (${JSON.stringify(casts.request.payload)})`)
check(thorin.items.get('flame').system.uses.spent === 1 && useCard(casts.request.id)?.flags.dnd5e.item.id === 'flameShield',
  "the game spends a charge of the flame's, no spell slot, and posts the spell's card")
await panel.getByRole('region', { name: 'Actions', exact: true }).getByRole('button', { name: /^Bardic Flame/, expanded: false }).click()
const flameOthers = await panel.getByRole('list', { name: 'Bardic Flame: its other activities' }).getByRole('listitem').allTextContents()
check(flameOthers.length === 1 && /^Starry Wisp60 ft · Radiant · 1 charge\+61d8$/.test(flameOthers[0]),
  `opened, the flame lists Starry Wisp, cast for a charge, its attack and damage beside it: ${JSON.stringify(flameOthers)}`)
await shoot(page, 'phone-flame')

// ---- Earlier ----
await tray.getByText(/^Earlier rolls/).click()
const earlier = await tray.getByRole('listitem').allTextContents()
check(earlier.some(row => /^Fireballcast· at the table$/.test(row)) && earlier.some(row => /^Second Windused· at the table$/.test(row)),
  `the tray keeps each cast among the earlier rolls: ${JSON.stringify(earlier.slice(0, 8))}`)
// Folded away again.
await tray.getByText(/^Earlier rolls/).click()

// ---- Wands that cast their spells higher, for more of their charges ----
/** An item's row, by the button that opens it, whether it's open or not. */
const rowButton = (name, within = panel) => within.locator('button[aria-expanded]').filter({ hasText: name })
/**
 * The chip of an item's charges beside its row, such as "5/7", as a screen reader is told it: "5 of
 * 7". A phone, too narrow for it beside what the row rolls, shows them once the row's opened.
 */
const chargesShown = async button => {
  const told = button.locator('xpath=..').getByText(/^\d+ of \d+ uses left$/)
  if (!(await told.count())) return undefined
  const [shown, said] = await told.evaluate(span => [span.previousElementSibling?.textContent, span.textContent.replace(' uses left', '')])
  return shown === said.replace(' of ', '/') ? said : `${shown}, said as ${said}`
}
/** What an opened row lists of its uses, as a phone shows it: such as "5 of 7 left". */
const usesFact = button => button.locator('xpath=ancestor::li[1]').locator('dt', { hasText: /^Uses$/ }).locator('xpath=following-sibling::dd[1]')
/**
 * What it says of them, as read: since this round, where the row's count is folded away beside a
 * roll on a phone and its charges may be spent, the fact has a button to spend them besides.
 */
const factText = fact => fact.evaluate(dd => [...dd.childNodes].filter(node => !(node.nodeType === 1 && (node.matches('button') || node.querySelector('button')))).map(node => node.textContent).join(''))
/** Wait for the game to send the sheet again, and the app to show the charges it has now. */
const chargesBecome = (button, shown, what) => until(async () => (await chargesShown(button)) === shown, what, 20_000)
/** Each level chip: its text, what a screen reader is told, whether it's chosen, and whether it can be. */
const chipsOf = group => group.getByRole('radio').evaluateAll(radios => radios.map(r => [r.textContent, r.getAttribute('aria-label'), r.getAttribute('aria-checked'), !r.disabled]))
const spentOf = id => thorin.items.get(id).system.uses.spent

// Magic Missile from its wand at 2nd, at four of them, for two charges.
const mmRow = rowButton('Wand of Magic Missiles')
await mmRow.scrollIntoViewIfNeeded()
check(/^Wand of Magic Missiles.*120 ft · Force · 1–3 charges$/.test(await mmRow.textContent()) && await chargesShown(mmRow) === '7 of 7',
  `the wand of magic missiles casts for one to three of its charges, seven of seven left: "${await mmRow.locator('xpath=..').textContent()}"`)
const mmChip = panel.getByRole('button', { name: 'Wand of Magic Missiles damage, 1d4 + 1' })
await mmChip.click()
const mmPicker = page.getByRole('dialog', { name: 'Wand of Magic Missiles' })
await mmPicker.waitFor()
const mmLevels = mmPicker.getByRole('radiogroup', { name: 'Cast at' })
const mmChips = await chipsOf(mmLevels)
check(same(mmChips, [
  ['1st · 1 charge', '1st Level, 1 charge', 'true', true],
  ['2nd · 2 charges', '2nd Level, 2 charges', 'false', true],
  ['3rd · 3 charges', '3rd Level, 3 charges', 'false', true],
]), `it's cast at 1st for a charge, unless 2nd or 3rd is chosen, for a charge more each: ${JSON.stringify(mmChips)}`)
// Three darts at 1st: a fourth target can be ticked from module 0.56.0, with a warning; with
// module 0.42.0, not. Under Midi-QOL as without it: the darts' 2 + @item.level is written on the
// copy's activity, not overriding the spell's target, where Midi reads no formula (Bless is the
// count it holds).
await mmPicker.getByText('Tick who to target. Up to 3 at 1st level.').waitFor()
for (const name of ['Goblin', 'Hobgoblin', 'Ogre']) await mmPicker.getByRole('checkbox', { name, exact: true }).click()
const mmOver = mmPicker.getByRole('button', { name: /^Over/ })
if (SKEW042) {
  check(await mmPicker.getByRole('checkbox', { name: /^Vex/ }).isDisabled(), 'at 1st, its three darts are at three of them, and no more can be ticked')
} else {
  const open = await mmPicker.getByRole('checkbox', { name: /^Vex/ }).isEnabled()
  await mmPicker.getByRole('checkbox', { name: /^Vex/ }).click()
  const warned = await mmOver.getAttribute('aria-label')
  await mmPicker.getByRole('checkbox', { name: /^Vex/ }).click()
  check(open && warned === 'Over this spell’s limit of 3 at 1st level.' && await mmOver.count() === 0,
    `at 1st, its three darts at three of them, a fourth can be ticked, with a warning, "${warned}", and unticked, none`)
}
await mmLevels.getByRole('radio', { name: '2nd Level, 2 charges' }).click()
await mmPicker.getByText('Tick who to target. Up to 4 at 2nd level.').waitFor()
await mmPicker.getByRole('checkbox', { name: /^Vex/ }).click()
const mmBoxes = await mmPicker.getByRole('checkbox').evaluateAll(boxes => boxes.map(b => [b.textContent, b.getAttribute('aria-checked'), b.disabled]))
// From module 0.22.0 Thorin himself is offered too, as Self, last: with four ticked, he can be
// ticked past them from module 0.56.0, though he isn't; with module 0.42.0, none is left for him.
check(same(mmBoxes.map(([name]) => name), ['Goblin', 'Hobgoblin', 'Ogre', 'Vex, Ally', 'Self, You'])
  && mmBoxes.slice(0, 4).every(([, ticked]) => ticked === 'true') && mmBoxes[4][1] === 'false' && mmBoxes[4][2] === SKEW042
  && await mmOver.count() === 0,
  `at 2nd, a fourth dart: all four of them ticked, and Self, last, not ticked, ${SKEW042 ? "and can't be" : 'though he can be'}, and nothing warns (${JSON.stringify(mmBoxes)})`)
await shoot(page, 'phone-wand-levels')
;({ request, made } = await sent(() => mmPicker.getByRole('button', { name: 'Cast at 4 targets' }).click(), 'Magic Missile at 2nd'))
check(request.kind === 'use' && request.payload.item === 'mmWand' && request.payload.activity === 'castMm' && request.payload.slot === 'spell2'
  && same(request.payload.targets.map(t => t.combatantId).sort(), ['cbGob', 'cbHob', 'cbOgre', 'cbVex']) && request.payload.dice.length === 0,
  `the app casts it from the wand at 2nd, at the four of them (${JSON.stringify(request.payload)})`)
const mmCard = useCard(request.id)
check(made.status === 'done' && spentOf('mmWand') === 2 && mmCard?.system.scaling === 1 && mmCard.flags.dnd5e.item.id === 'mm',
  `the game casts it a level higher, as dnd5e's card says (scaling ${mmCard?.system.scaling}), spending two of the wand's charges (${spentOf('mmWand')} spent)`)
damage = await followed(request.id, "the darts' damage")
const darts = damage.payload.dice[0]
check(damage.kind === 'damage' && damage.status === 'done' && damage.payload.dice.length === 1 && darts.faces === 4 && darts.results.length === 1,
  `the darts' damage follows, a d4 thrown on the phone, and the game rolls it (${JSON.stringify(damage.payload.dice)})`)
const dartsRoll = MIDI ? midi.made.at(-1).damageRolls?.[0] : madeFor(damage.id)?.rolls[0]
check(same(dartsRoll?.dice[0].results.map(r => r.result), darts.results) && dartsRoll.total === darts.results[0] + 1,
  `${MIDI ? "Midi's workflow" : "dnd5e's card"} rolls them with Alice's d4: ${dartsRoll?.total}`)
await status.getByText(`At the table: ${darts.results[0] + 1}`).waitFor({ timeout: 30_000 })
await chargesBecome(mmRow, '5 of 7', 'the app to show the charges the wand has left')
await mmRow.click()
await usesFact(mmRow).waitFor()
check(await chargesShown(mmRow) === '5 of 7' && await factText(usesFact(mmRow)) === '5 of 7 left' && await usesFact(mmRow).isVisible()
  && /1–3 charges$/.test(await mmRow.textContent()),
  `once the game sends Thorin's sheet again, the app shows the wand with two charges fewer, five of seven, and opened, says so on the phone: "${await factText(usesFact(mmRow))}"`)
// Changed on purpose (item 128): from module 0.58.0, which takes charges restored too, named for both.
check(await usesFact(mmRow).getByRole('button', { name: `${SKEW042 ? 'Spend' : 'Spend or restore'} Wand of Magic Missiles: 5 of 7 left` }).isVisible(),
  'and, its count folded away beside the cast, offers to spend them there (module 0.29.0)')
await usesFact(mmRow).scrollIntoViewIfNeeded()
await shoot(page, 'phone-wand-charges')
await mmRow.click()

// Fireball from its wand at 5th, for three charges, its damage ten d6.
const fbRow = rowButton('Wand of Fireballs')
await fbRow.scrollIntoViewIfNeeded()
check(/1–3 charges$/.test(await fbRow.textContent()) && await chargesShown(fbRow) === '7 of 7', `the wand of fireballs too: "${await fbRow.textContent()}"`)
await panel.getByRole('button', { name: 'Wand of Fireballs, DEX saving throw DC 15' }).click()
const fbPicker = page.getByRole('dialog', { name: 'Wand of Fireballs' })
await fbPicker.waitFor()
const fbLevels = fbPicker.getByRole('radiogroup', { name: 'Cast at' })
const fbChips = await chipsOf(fbLevels)
check(same(fbChips.map(([text, , chosen]) => [text, chosen]), [['3rd · 1 charge', 'true'], ['4th · 2 charges', 'false'], ['5th · 3 charges', 'false']]),
  `it's cast at 3rd, 4th or 5th: ${JSON.stringify(fbChips)}`)
await fbLevels.getByRole('radio', { name: '5th Level, 3 charges' }).click()
await fbPicker.getByRole('checkbox', { name: 'Goblin', exact: true }).click()
await fbPicker.getByRole('checkbox', { name: 'Hobgoblin' }).click()
;({ request, made } = await sent(() => fbPicker.getByRole('button', { name: 'Cast at 2 targets' }).click(), 'Fireball at 5th'))
check(request.payload.item === 'fbWand' && request.payload.activity === 'castFb' && request.payload.slot === 'spell5' && request.payload.targets.length === 2,
  `the app casts it from the wand at 5th (${JSON.stringify(request.payload)})`)
check(made.status === 'done' && spentOf('fbWand') === 3 && useCard(request.id)?.system.scaling === 2
  && same(made.result.damage?.rolls?.map(roll => roll.dice), [[{ faces: 6, number: 10 }]]),
  `the game casts it two levels higher, spending three charges, its damage ten d6 (${JSON.stringify(made.result.damage?.rolls)})`)
damage = await followed(request.id, "the wand's Fireball's damage")
const fireballs = damage.payload.dice[0]
check(damage.status === 'done' && damage.payload.dice.length === 1 && fireballs.faces === 6 && fireballs.results.length === 10,
  `its damage follows, ten d6 thrown on the phone, made in the game (${fireballs.results})`)
const fbRoll = MIDI ? midi.made.at(-1).damageRolls?.[0] : madeFor(damage.id)?.rolls[0]
check(same(fbRoll?.dice[0].results.map(r => r.result), fireballs.results) && fbRoll.total === sum(fireballs.results),
  `with Alice's ten d6, for ${fbRoll?.total}`)
await status.getByText(`At the table: ${sum(fireballs.results)}`).waitFor({ timeout: 30_000 })
check(/10d6 \((\d+, ){9}\d+\) Fire/.test(await status.textContent()), `the tray shows the ten d6: "${await status.textContent()}"`)
await chargesBecome(fbRow, '4 of 7', 'the app to show the charges the wand of fireballs has left')
check(true, 'and the app shows the wand with three charges fewer, four of seven')

// An older wand of lightning bolts, with three charges left, on a narrower phone: each level to
// 9th, those its charges don't reach greyed out, none wider than the screen.
await page.setViewportSize({ width: 360, height: 780 })
const boltRow = rowButton('Wand of Lightning Bolts')
await boltRow.scrollIntoViewIfNeeded()
check(/1–3 charges$/.test(await boltRow.textContent()) && await chargesShown(boltRow) === '3 of 7',
  `a wand with three charges left says it casts for one to three: "${await boltRow.textContent()}"`)
await panel.getByRole('button', { name: 'Wand of Lightning Bolts, DEX saving throw DC 15' }).click()
const boltPicker = page.getByRole('dialog', { name: 'Wand of Lightning Bolts' })
await boltPicker.waitFor()
const boltChips = await chipsOf(boltPicker.getByRole('radiogroup', { name: 'Cast at' }))
check(same(boltChips.map(([text, , , enabled]) => [text, enabled]), [
  ['3rd · 1 charge', true], ['4th · 2 charges', true], ['5th · 3 charges', true], ['6th · 4 charges', false],
  ['7th · 5 charges', false], ['8th · 6 charges', false], ['9th · 7 charges', false],
]), `it's offered at each level from 3rd to 9th, those for more charges than are left greyed out: ${JSON.stringify(boltChips)}`)
const widths = await page.evaluate(() => ({ page: document.documentElement.scrollWidth, screen: innerWidth, dialog: (d => d.scrollWidth <= d.clientWidth)(document.querySelector('dialog[open]')) }))
check(widths.page <= widths.screen && widths.dialog, `on a phone 360 wide, its seven chips fit, nothing wider than the screen (${JSON.stringify(widths)})`)
await shoot(page, 'phone-360-wand-levels')
const unsent = requests()
await boltPicker.getByRole('radio', { name: '6th Level, 4 charges' }).click({ force: true })
check(await boltPicker.getByRole('radio', { name: '3rd Level, 1 charge' }).getAttribute('aria-checked') === 'true', 'a level its charges don\'t reach can\'t be chosen')
await page.keyboard.press('Escape')
await boltPicker.waitFor({ state: 'hidden' })
check(requests() === unsent && spentOf('boltWand') === 4, 'closed, nothing is cast')
await page.setViewportSize({ width: 390, height: 844 })

// ---- Hex, cast from the flame, its damage used beneath it ----
// The Gamemaster gives the flame Hex to cast, for a charge, as a bonus action: dnd5e adds the Cast
// activity to the flame, and keeps a copy of the spell on Thorin, its curse first, then its damage,
// used after it's cast, spending nothing.
const flame = thorin.items.get('flame')
flame._source.activities.push({
  id: 'castHex', type: 'cast', name: 'Hex', spell: { level: 1 }, activation: { type: 'bonus', value: 1 },
  consumption: [{ type: 'itemUses', value: '1' }], labels: { activation: 'Bonus Action', range: '90 ft' },
})
flame.updateSource({})
thorin.items.set('hex', new Item5e(thorin, {
  id: 'hex', name: 'Hex', type: 'spell', flags: { dnd5e: { cachedFor: '.Item.flame.Activity.castHex' } },
  system: { level: 1, method: 'spell', properties: [], duration: { units: 'hour', value: 1 } },
  activities: [
    { id: 'hexCurse', type: 'utility', affects: 'creature', count: 1, activation: { type: 'bonus', value: 1 }, labels: { activation: 'Bonus Action', range: '90 ft' } },
    {
      id: 'hexDamage', name: 'Bonus Hex Damage', type: 'damage', affects: 'creature', count: 1, spellSlot: false, activation: { type: 'bonus', value: 1 },
      damage: [{ number: 1, denomination: 6, types: ['necrotic'] }], labels: { activation: 'Bonus Action', damage: [hits('1d6', 'necrotic')] },
    },
  ],
}))
await Hooks.callAll('updateItem', flame, { system: { activities: {} } }, {}, 'gm')
await Hooks.callAll('createItem', thorin.items.get('hex'), {}, 'gm')
const bonusBox = panel.getByRole('region', { name: 'Bonus Actions', exact: true })
const hexRow = rowButton('Bardic Flame', bonusBox)
await hexRow.waitFor({ timeout: 20_000 })
check(/^Bardic FlameHex · 90 ft · 1 charge · 1 more$/.test(await hexRow.textContent()) && await chargesShown(hexRow) === '9 of 10',
  `the flame is under Bonus Actions too, named for the Hex it casts, for a charge, with one more beneath it, nine of its ten charges left: "${await hexRow.textContent()}"`)
await hexRow.click()
const hexOthers = bonusBox.getByRole('list', { name: 'Bardic Flame: its other activities' }).getByRole('listitem')
const hexLater = await hexOthers.allTextContents()
check(hexLater.length === 1 && /^Hex \(Bonus Hex Damage\)/.test(hexLater[0]) && !/charge/.test(hexLater[0]) && /1d6$/.test(hexLater[0]),
  `opened, Hex's damage is beneath it, named for the spell, costing no charge: ${JSON.stringify(hexLater)}`)
check(await factText(usesFact(hexRow)) === '9 of 10 left', `and its uses: "${await factText(usesFact(hexRow))}"`)
await shoot(page, 'phone-hex-beneath')
// Hex cast from the flame, at the goblin.
await bonusBox.getByRole('button', { name: 'Cast Bardic Flame (Hex)' }).click()
const hexPicker = page.getByRole('dialog', { name: 'Bardic Flame (Hex)' })
await hexPicker.waitFor()
await hexPicker.getByText('Choose who to cast it at.').waitFor()
check(await hexPicker.getByRole('radiogroup').count() === 0, "it's cast at its own level, with nothing to choose but whom")
;({ request, made } = await sent(() => hexPicker.getByRole('button', { name: 'Goblin', exact: true }).click(), 'Hex from the flame'))
check(request.payload.item === 'flame' && request.payload.activity === 'castHex' && request.payload.slot === null
  && same(request.payload.targets.map(t => t.combatantId), ['cbGob']) && made.status === 'done',
  `the app casts Hex from the flame at the goblin (${JSON.stringify(request.payload)})`)
check(spentOf('flame') === 2 && useCard(request.id)?.flags.dnd5e.item.id === 'hex', "the game spends a charge of the flame's, and posts Hex's card")
await chargesBecome(hexRow, '8 of 10', 'the app to show the charge the flame spent')
check(await factText(usesFact(hexRow)) === '8 of 10 left', `the app shows the flame with a charge fewer, eight of ten: "${await factText(usesFact(hexRow))}"`)
// What came of it is said under the flame's name (v0.63, item 190), the row open: how far below the
// name its damage's button stands is noted at every frame, as another result takes the line's place.
lines = await lineSays('Cast at the table')
const hexButton = bonusBox.getByRole('button', { name: 'Hex (Bonus Hex Damage) damage, 1d6' })
await hexButton.evaluate((button, name) => {
  const gaps = globalThis.__gaps = new Set()
  const look = () => {
    gaps.add(Math.round(button.getBoundingClientRect().top - name.getBoundingClientRect().top))
    globalThis.__look = requestAnimationFrame(look)
  }
  look()
}, await hexRow.elementHandle())
// Its damage, from beneath it.
await hexButton.click()
const hexDamagePicker = page.getByRole('dialog', { name: 'Hex (Bonus Hex Damage)' })
await hexDamagePicker.waitFor()
await hexDamagePicker.getByText('Choose who to use it at.').waitFor()
check(await hexDamagePicker.getByRole('radiogroup').count() === 0, "its damage is used, not cast, with nothing to choose but whom")
;({ request, made } = await sent(() => hexDamagePicker.getByRole('button', { name: 'Goblin', exact: true }).click(), "Hex's damage"))
check(request.kind === 'use' && request.payload.item === 'hex' && request.payload.activity === 'hexDamage' && request.payload.slot === null
  && same(request.payload.targets.map(t => t.combatantId), ['cbGob']) && made.status === 'done',
  `the app uses it through the copy of Hex, with no slot (${JSON.stringify(request.payload)})`)
check(spentOf('flame') === 2, 'the game spends none of the flame\'s charges for it')
damage = await followed(request.id, "Hex's damage")
const hexDie = damage.payload.dice[0]
check(damage.status === 'done' && damage.payload.dice.length === 1 && hexDie.faces === 6 && hexDie.results.length === 1,
  `its d6 follows, thrown on the phone (${hexDie.results})`)
const hexRoll = MIDI ? midi.made.at(-1).damageRolls?.[0] : madeFor(damage.id)?.rolls[0]
check(same(hexRoll?.dice[0].results.map(r => r.result), hexDie.results) && hexRoll.total === hexDie.results[0],
  `and the game rolls it with Alice's d6: ${hexRoll?.total}`)
await status.getByText(`At the table: ${hexDie.results[0]}`).waitFor({ timeout: 30_000 })
check(/Hex \(Bonus Hex Damage\) damage1d6 \(\d\) Necrotic/.test(await status.textContent()), `the tray names it: "${await status.textContent()}"`)
{
  const cast = lines
  const words = `Hex (Bonus Hex Damage): ${hexDie.results[0]} Necrotic · At the table`
  lines = await lineSays(words)
  check(cast.length === 1 && cast[0].words === 'Cast at the table' && lines.length === 1 && lines[0].words === words && lines[0].under.startsWith('Bardic Flame'),
    `the line under the flame's name says Hex was cast, then what its damage came to, and names it (${JSON.stringify([cast, lines])})`)
  const gaps = await page.evaluate(() => {
    cancelAnimationFrame(globalThis.__look)
    return [...globalThis.__gaps]
  })
  check(gaps.length === 1, `and from one to the other nothing moved: the damage's button was ${gaps.join(', ')} px below the name throughout`)
}
await usesFact(hexRow).scrollIntoViewIfNeeded()
await shoot(page, 'phone-hex-damage')
// The game sends the sheet again for the damage's card; the flame's charges stay as they were.
await wait(4000)
check(await chargesShown(hexRow) === '8 of 10' && await factText(usesFact(hexRow)) === '8 of 10 left', 'the app still shows eight of the flame\'s ten charges')
// Inventory lists the flame's activities in order, but Hex's damage, which its row keeps beneath its
// name while Hex is the spell used last (v0.63, item 192).
await page.getByRole('tab', { name: 'Inventory' }).click()
const flameItem = rowButton('Bardic Flame')
await flameItem.click()
const [flameKept, flameAll] = await Promise.all(['its later rolls', 'its other activities'].map(async which => (
  await panel.getByRole('list', { name: `Bardic Flame: ${which}` }).getByRole('listitem').allTextContents()
).map(row => /^(Starry Wisp|Shield|Hex \(Bonus Hex Damage\)|Hex)/.exec(row)?.[1])))
check(same(flameKept, ['Hex (Bonus Hex Damage)']) && same(flameAll, ['Starry Wisp', 'Shield', 'Hex']) && await chargesShown(flameItem) === '8 of 10',
  `in the inventory, the flame keeps Hex's damage beneath its name and lists the rest, and eight of its ten charges: ${JSON.stringify({ flameKept, flameAll })}`)
await flameItem.click()

// ---- Hex's damage again, from the flame's closed row (v0.63, item 192) ----
// This Hex takes no concentration, so the flame's row keeps its damage beneath its name, the row
// closed, until something else is used, as the wand is next: used from there at the goblin, for no
// charge, what it came to said beneath it.
await page.getByRole('tab', { name: 'Actions' }).click()
const flameKeeps = bonusBox.getByRole('list', { name: 'Bardic Flame: its later rolls' })
{
  await hexRow.waitFor()
  if (await hexRow.getAttribute('aria-expanded') === 'true') await hexRow.click()
  const says = await hexRow.textContent()
  const kept = await flameKeeps.getByRole('listitem').allTextContents()
  await flameKeeps.getByRole('button', { name: 'Hex (Bonus Hex Damage) damage, 1d6', exact: true }).click()
  await hexDamagePicker.waitFor()
  await shoot(page, 'phone-hex-kept')
  ;({ request, made } = await sent(() => hexDamagePicker.getByRole('button', { name: 'Goblin', exact: true }).click(), "Hex's damage, from the flame's closed row"))
  damage = await followed(request.id, "Hex's damage again")
  const words = `Hex (Bonus Hex Damage): ${damage.payload.dice[0].results[0]} Necrotic · At the table`
  lines = await lineSays(words)
  check(/ · 1 charge$/.test(says) && kept.length === 1 && request.payload.activity === 'hexDamage' && made.status === 'done' && damage.status === 'done' && spentOf('flame') === 2
    && lines.length === 1 && lines[0].words === words && lines[0].under.startsWith('Bardic Flame') && !lines[0].open,
    `from the flame's closed row, which says nothing more is folded away, Hex's damage is used again for no charge, the line beneath saying what it came to (${JSON.stringify([says, kept, lines])})`)
}

// ---- The wand's last charge, out of combat ----
await page.getByRole('tab', { name: 'Actions' }).click()
await thorin.updateEmbeddedDocuments('Item', [{ _id: 'mmWand', 'system.uses.spent': 6 }])
await chargesBecome(mmRow, '1 of 7', 'the app to show the wand with one charge')
check(/· 1 charge$/.test(await mmRow.textContent()), `with a charge left, the wand says it casts for one: "${await mmRow.textContent()}"`)
game.combats.delete('fight')
await Hooks.callAll('deleteCombat', fight)
await until(() => sql('select count(*) from combat') === '0', 'the fight to end in the app', 15_000)
// The page hears of it when it next asks.
await wait(3500)
;({ request, made } = await sent(() => mmChip.click(), 'Magic Missile with the last charge'))
check(await page.getByRole('dialog').count() === 0, 'out of combat, with one level it can be cast at, it asks nothing')
check(request.payload.item === 'mmWand' && request.payload.slot === null && request.payload.targets.length === 0 && made.status === 'done'
  && spentOf('mmWand') === 7 && !useCard(request.id)?.system.scaling,
  `it's cast at 1st, spending the last charge (${JSON.stringify(request.payload)})`)
damage = await followed(request.id, "the last darts' damage")
check(damage.status === 'done' && damage.payload.dice[0].faces === 4, 'its damage follows, made in the game')
{
  const says = await hexRow.textContent()
  check(/ · 1 charge · 1 more$/.test(says) && await flameKeeps.count() === 0,
    `and the darts used since, the flame's closed row keeps nothing, Hex's damage folded away again (v0.63, item 192): "${says}"`)
}
await status.getByText(`At the table: ${damage.payload.dice[0].results[0] + 1}`).waitFor({ timeout: 30_000 })
await chargesBecome(mmRow, '0 of 7', 'the app to show the wand spent')
check(/No charges left$/.test(await mmRow.textContent()) && /opacity-60/.test(await mmRow.getAttribute('class')),
  `the app shows the wand with none left, faded: "${await mmRow.textContent()}"`)
await shoot(page, 'phone-wand-spent')
// Item 119: out of an encounter, Bless's picker, opened for its slot, lists no one and says why
// above Cast, as Cast's description; Escape closes it, nothing sent.
{
  const why = 'No encounter, so there’s no one to target.'
  const before = requests()
  await panel.getByRole('button', { name: 'Cast Bless' }).click()
  await blessPicker.waitFor()
  const said = await blessPicker.getByText(why, { exact: true }).waitFor({ timeout: 10_000 }).then(() => true, () => false)
  const placed = await blessPicker.evaluate((d, words) => {
    const line = [...d.querySelectorAll('p')].find(p => p.textContent.trim() === words)
    const go = [...d.querySelectorAll('button')].find(b => b.textContent.trim() === 'Cast')
    return !!line && !!go && line.getBoundingClientRect().bottom <= go.getBoundingClientRect().top + 0.5
      && go.getAttribute('aria-describedby') === line.id
  }, why)
  const noOne = await blessPicker.getByRole('checkbox').count() === 0 && await blessPicker.getByRole('list').count() === 0
  await shoot(page, 'phone-bless-no-encounter')
  await page.keyboard.press('Escape')
  await blessPicker.waitFor({ state: 'hidden' })
  await wait(1500)
  check(said && placed && noOne && requests() === before,
    `out of an encounter, Bless's picker, opened for its slot, lists no one and says "${why}" above Cast, its description; Escape closes it, nothing sent`)
}

// ---- Old-style resources that stand for features, as favorites (#151, module 0.23.0) ----
// dnd5e lists Thorin's resources first among his favorites: "Second Wind", his feature's name,
// and "Bardic Inspiration", a feature he's given now, whose own uses are 3 of 3 while the
// resource has 3 of 4. Each shows as its feature's own row, its Use and description, with the
// resource's count; and a tap uses the feature in the game, as its row on Actions does.
await paced()
thorin.items.set('inspire', new Item5e(thorin, {
  id: 'inspire', name: 'Bardic Inspiration', type: 'feat',
  system: { properties: [], uses: { max: 3, spent: 0, recovery: [{ period: 'lr' }] }, description: { value: '<p>You inspire a creature that can hear you: once within the next 10 minutes, it adds a d6 to a roll.</p>' } },
  activities: [{
    id: 'inspireUse', type: 'utility', affects: 'self', range: 'self', activation: { type: 'bonus', value: 1 },
    consumption: [{ type: 'itemUses', value: '1' }], labels: { activation: 'Bonus Action', range: 'Self' },
  }],
}))
await thorin.updateEmbeddedDocuments('Item', [{ _id: 'wind', 'system.uses.spent': 0 }])
thorin.system.resources = {
  primary: { label: 'Second Wind', value: 2, max: 2, sr: true },
  secondary: { label: 'Bardic Inspiration', value: 3, max: 4, lr: true },
}
await Hooks.callAll('updateActor', thorin, { system: { resources: thorin.system.resources } })
const favStrip = panel.getByRole('region', { name: 'Favorites' })
await favStrip.getByRole('button', { name: 'Use Bardic Inspiration' }).waitFor({ timeout: 20_000 })
const stripRows = await favStrip.locator('li').evaluateAll(rows => rows.filter(row => !row.parentElement.closest('li')).map(row => [
  row.querySelector('.font-medium')?.textContent,
  [...row.querySelectorAll('.sr-only')].map(span => span.textContent).find(text => / of \d+ uses left$/.test(text)) ?? null,
  !!row.querySelector('button[aria-expanded]'),
]))
check(same(stripRows, [['Second Wind', '2 of 2 uses left', true], ['Bardic Inspiration', '3 of 4 uses left', true]]),
  `his favorites show both resources as their features' rows, each opening, with the resources' counts, Bardic Inspiration's 3 of 4, not its own 3 of 3 (${JSON.stringify(stripRows)})`)
await favStrip.getByRole('button', { name: /^Bardic Inspiration/, expanded: false }).click()
await favStrip.getByText('You inspire a creature that can hear you', { exact: false }).waitFor({ timeout: 10_000 })
check(true, "Bardic Inspiration's row opens to its description")
await favStrip.getByRole('button', { name: /^Bardic Inspiration/, expanded: true }).click()
await shoot(page, 'phone-resource-favorites')
;({ request, made } = await sent(() => favStrip.getByRole('button', { name: 'Second Wind healing, 1d10 + 5' }).click(), 'Second Wind from his favorites'))
check(request.payload.item === 'wind' && request.payload.activity === 'breather' && made.status === 'done' && spentOf('wind') === 1,
  `from the favorites, Second Wind is used in the game as on Actions, spending one of its own uses (${JSON.stringify(request.payload).slice(0, 120)})`)
damage = await followed(request.id, "Second Wind's healing")
check(damage.status === 'done', 'its healing follows, made in the game')
;({ request, made } = await sent(() => favStrip.getByRole('button', { name: 'Use Bardic Inspiration' }).click(), 'Bardic Inspiration from his favorites'))
check(request.payload.item === 'inspire' && request.payload.activity === 'inspireUse' && made.status === 'done' && spentOf('inspire') === 1,
  `and Bardic Inspiration's Use uses it in the game (${JSON.stringify(request.payload).slice(0, 120)})`)
const windRows = await favStrip.locator('li').filter({ hasText: 'Second Wind' }).count()
const windCounters = await favStrip.locator('li').filter({ hasText: 'Second Wind' }).filter({ hasNot: page.locator('button[aria-expanded]') }).count()
check(windRows === 1 && windCounters === 0 && await panel.getByRole('region', { name: 'Bonus Actions', exact: true }).getByText('Second Wind', { exact: true }).count() === 1,
  'the strip has one Second Wind row, no counter of that name, and Actions lists it too')
// Tapped twice in one spot in that list, its row at the foot of the page (v0.63, item 190): the
// favorite's line comes in above it in the same page, which here holds nothing in place by itself,
// as not every browser does. All of its own line is in view all the same, and the second tap, a
// fifth of a second after, neither closes that nor uses anything.
{
  const windChip = panel.getByRole('region', { name: 'Bonus Actions', exact: true }).getByRole('button', { name: 'Second Wind healing, 1d10 + 5' })
  const held = await page.addStyleTag({ content: '[data-scroller] { overflow-anchor: none }' })
  const off = await standAtFoot(windChip)
  const { x, y, width, height } = await windChip.boundingBox()
  const tap = () => page.touchscreen.tap(x + width / 2, y + height / 2)
  const uses = () => Number(sql("select count(*) from roll_request where kind = 'use'"))
  const count = uses()
  await sent(async () => {
    await tap()
    await wait(200)
    await tap()
  }, 'Second Wind tapped twice in one spot')
  const words = / Healing · At the table$/
  await until(async () => { lines = await rowLines(); return lines.length > 0 && lines.every(line => words.test(line.words)) },
    'both its lines to say what it came to', 20_000).catch(error => console.log(error.message))
  lines = await rowLines()
  check(off === 0 && uses() === count + 1 && spentOf('wind') === 2 && lines.length === 2 && same(...lines.map(line => line.words)) && lines[1].met,
    `tapped twice in one spot in that list, ${off} px off the foot, it's used once, its line there and in the favorites, all of the list's in view (${JSON.stringify(lines)})`)
  await held.evaluate(style => style.remove())
}

/** A menu as a screen reader has it: each item's name, without what's said under it, and whether it can be chosen. */
const menuLook = menu => menu.evaluate(m => {
  const said = ids => (ids ?? '').split(' ').filter(Boolean).map(id => document.getElementById(id)?.textContent.trim()).join(' ')
  const items = [...m.querySelectorAll('[role="menuitem"]')]
  return {
    items: items.map(i => i.textContent.replace(said(i.getAttribute('aria-describedby')), '').trim()),
    disabled: items.map(i => i.disabled === true || i.getAttribute('aria-disabled') === 'true'),
  }
})
/** A touch held on an element for `ms`, as a finger does (world-030.mjs's `hold`). */
const hold = async (locator, ms) => {
  const box = await locator.boundingBox()
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  const cdp = await phone.newCDPSession(page)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
  await page.waitForTimeout(ms)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await cdp.detach()
}
// ---- Spells prepared and unprepared from the row menus (round 0.42.1 §P) ----
// From module 0.42.1 a spell's own menu, wherever its row is, prepares it in the game or unprepares
// it, as dnd5e's sheet's Prepare and Unprepare do, and the Spells tab shows how many spells his
// cleric has prepared, of how many, as dnd5e's sheet does. Witch Bolt is prepared from the Spells tab
// and unprepared on the Actions tab with a held touch; Bless, drawn otherwise once unprepared, goes
// and comes back; a spell an item casts and a cantrip offer neither; the app turns down one posted
// anyway; and Witch Bolt is prepared and unprepared among his favorites. Witch Bolt is left
// unprepared, Bless prepared and his favorites as they were. With module 0.42.0, none of it is
// offered, and the part ends early (`break preparing`), the rest of the suite to follow.
preparing: {
  const PLAIN = { mode: 0, explicit: false, extras: [], dice: [] }
  /** As Postgres keeps JSON: each object's keys in its own order, so compared sorted. */
  const sorted = value => (Array.isArray(value) ? value.map(sorted)
    : (value && (typeof value === 'object')) ? Object.fromEntries(Object.keys(value).sort().map(key => [key, sorted(value[key])])) : value)
  const sameJson = (a, b) => same(sorted(a), sorted(b))
  const preparedIn = id => thorin.items.get(id).system.prepared
  const chatCount = () => game.messages.contents.length
  /** Thorin's sheet as the app keeps it, and whether its Actions tab lists a spell. */
  const storedSheet = () => JSON.parse(sql(`select coalesce(s.data::text, 'null') from actor_sheet s join campaign c on c.id = s."campaignId" where c.title = 'Ashlands' and s."actorId" = 'thorin'`) || 'null')
  const listedOnActions = id => (storedSheet()?.actions ?? []).some(section => (section.actions ?? []).some(action => action.id === id))
  /** What a row's menu opens from, by its name: an action's name, or a row's summary. */
  const anchorOf = (name, within) => within.locator('button[aria-expanded], summary').filter({ hasText: new RegExp(`^${name}`) })
  /**
   * A spell's collapsed row as seen: its "Not prepared" marks, the first one's width and whether
   * it shows, the row's opacity, and what its menu opens from.
   */
  const looksOf = async anchor => {
    if ((await anchor.count()) !== 1) return null
    const marks = anchor.locator('xpath=ancestor::li[1]').getByText('Not prepared', { exact: true })
    const count = await marks.count()
    // Read at once: a row the next sheet redraws is read again rather than waited for.
    const quick = { timeout: 5_000 }
    return {
      marks: count,
      width: count ? (await marks.first().boundingBox(quick).catch(() => null))?.width ?? 0 : 0,
      visible: count ? await marks.first().isVisible() : false,
      opacity: await anchor.evaluate(el => getComputedStyle(el).opacity, undefined, quick),
      tag: await anchor.evaluate(el => el.tagName, undefined, quick),
    }
  }
  /**
   * The Spells tab's Prepared fact, as shown and as a screen reader reads it with its label, such
   * as "5 / 10" and "Prepared 5 of 10"; null where there's none.
   */
  const preparedFact = () => panel.getByRole('region', { name: 'Spellcasting', exact: true }).evaluate(section => {
    const term = [...section.querySelectorAll('dt')].find(dt => dt.textContent.trim() === 'Prepared')
    if (!term) return null
    const words = (node, skip) => ((node.nodeType === Node.TEXT_NODE) ? node.textContent
      : ((node.nodeType === Node.ELEMENT_NODE) && !skip(node)) ? [...node.childNodes].map(child => words(child, skip)).join('') : '')
    const tidy = text => text.replace(/\s+/g, ' ').trim()
    const fact = term.nextElementSibling
    return {
      shown: tidy(words(fact, el => el.classList.contains('sr-only'))),
      said: tidy(`${term.textContent} ${words(fact, el => el.getAttribute('aria-hidden') === 'true')}`),
    }
  })
  /** A row's own menu, by a right-click on its name near its start, or a touch held there. */
  const menuFor = async (anchor, name, how = 'right') => {
    await anchor.evaluate(el => el.scrollIntoView({ block: 'center' }))
    if (how === 'hold') {
      await hold(anchor, 600)
    } else {
      const box = await anchor.boundingBox()
      await anchor.click({ button: 'right', position: { x: Math.min(30, box.width / 2), y: Math.min(box.height / 2, 14) } })
    }
    const menu = page.getByRole('menu', { name, exact: true })
    await menu.waitFor({ timeout: 10_000 })
    return menu
  }
  /**
   * A row's menu once it offers `item`, enabled, and what it says then. The sheet comes before the
   * game's answer to what changed it, and the page asks after each apart: till it has heard the
   * answer, the item waits, "on its way". So the menu is opened again until then, for up to 15 s;
   * one never offered, or never enabled, is given as last seen.
   */
  const menuOffering = async (anchor, name, item) => {
    let menu
    let look
    await until(async () => {
      menu = await menuFor(anchor, name)
      look = await menuLook(menu)
      const at = look.items.indexOf(item)
      if (at !== -1 && !look.disabled[at]) return true
      await page.keyboard.press('Escape')
      await menu.waitFor({ state: 'hidden' }).catch(() => {})
      return false
    }, `${name}'s menu to offer ${item}, enabled`, 15_000).catch(() => {})
    return { menu, look }
  }
  /** A right-click on a row's name: what the menu that opens offers, or null where none opens. */
  const offeredBy = async anchor => {
    await anchor.evaluate(el => el.scrollIntoView({ block: 'center' }))
    const box = await anchor.boundingBox()
    await anchor.click({ button: 'right', position: { x: Math.min(30, box.width / 2), y: Math.min(box.height / 2, 14) } })
    await wait(600)
    const menu = page.getByRole('menu')
    if (!(await menu.count())) return null
    const { items } = await menuLook(menu.first())
    await page.keyboard.press('Escape')
    await menu.first().waitFor({ state: 'hidden' }).catch(() => {})
    return items
  }
  /** Whether the tray's latest line has each of these in it. */
  const traySays = async (...words) => {
    const text = await status.textContent()
    return words.every(word => text.includes(word))
  }
  /** How the page, and the tab's scroller, scroll sideways, and how far the tab reaches past the screen. */
  const sideways = () => panel.evaluate(tab => {
    const root = document.documentElement
    const scroller = tab.parentElement
    return { page: root.scrollWidth - root.clientWidth, scroller: scroller.scrollWidth - scroller.clientWidth, past: tab.getBoundingClientRect().right - innerWidth }
  })

  // dnd5e counts a class's prepared spells as it prepares the character (D5 data/item/spell.mjs:
  // 225-229, :468-473): each of its leveled spells cast in a way that prepares, prepared, and never
  // a copy an item casts. Thorin's are all his cleric's, which may prepare ten (its formula, 7th
  // level and Wisdom +3), as dnd5e's sheet shows it: "Prepared 5 / 10".
  const PREPARE_MAX = 10
  const counted = () => [...thorin.items.values()].filter(item => (item.type === 'spell') && !item.getFlag('dnd5e', 'cachedFor')
    && (item.system.level > 0) && (item.system.prepared === 1) && CONFIG.DND5E.spellcasting[item.system.method]?.prepares).length
  const countIs = n => ({ shown: `${n} / ${PREPARE_MAX}`, said: `Prepared ${n} of ${PREPARE_MAX}` })
  const countReads = async n => same(await preparedFact(), countIs(n))
  // The Spells tab's Show: All or Prepared (v0.55), offered while a spell isn't prepared; a radio
  // group from item 153.
  const showGroup = panel.getByRole('radiogroup', { name: 'Show spells', exact: true })
  const showPrepared = showGroup.getByRole('radio', { name: 'Prepared', exact: true })
  const showAll = showGroup.getByRole('radio', { name: /^All\b/ })
  /**
   * Every spell's row the Spells tab lists, and nothing else: the By class list has a name, the
   * favorites' rows are in their own boxes, and an open row holds no section.
   */
  const spellRows = () => panel.locator('section[aria-labelledby] > ul:not([aria-label]) > li')

  if (SKEW042) {
    // Module 0.42.0 sends no count of a class's prepared spells, and takes no spell prepared or
    // unprepared: the Spells tab shows no count, and the menus offer neither, saying nothing of it.
    await page.getByRole('tab', { name: 'Spells' }).click()
    const level1 = panel.getByRole('region', { name: '1st Level', exact: true })
    await level1.waitFor()
    thorin.spellcastingClasses.cleric.spellcasting.preparation = { get value() { return counted() }, max: PREPARE_MAX }
    await Hooks.callAll('updateActor', thorin, { system: {} }, {}, 'gm')
    await wait(7_000)
    const uncounted = await preparedFact()
    check(uncounted === null && counted() === 5, `with module 0.42.0 the Spells tab shows no count of his cleric's prepared spells, though dnd5e counts 5 of 10 (${JSON.stringify(uncounted)})`)
    const oldMenu = async (anchor, name, shot) => {
      const menu = await menuFor(anchor, name)
      // All it says: its title, the spell's name, and its items.
      const look = { ...(await menuLook(menu)), text: (await menu.textContent()).replace(/\s+/g, ' ').trim() }
      if (shot) await shoot(page, shot)
      await page.keyboard.press('Escape')
      await menu.waitFor({ state: 'hidden' }).catch(() => {})
      return look
    }
    const witchMenu = await oldMenu(anchorOf('Witch Bolt', level1), 'Witch Bolt', 'phone-prepare-menu')
    const blessMenu = await oldMenu(anchorOf('Bless', level1), 'Bless')
    const favoritesOnly = (look, name) => same(look.items, ['Add to favorites']) && same(look.disabled, [false]) && look.text === `${name}Add to favorites`
    check(favoritesOnly(witchMenu, 'Witch Bolt') && favoritesOnly(blessMenu, 'Bless'),
      `Witch Bolt, not prepared, and Bless, prepared, each open a menu of Add to favorites alone: no Prepare, no Unprepare, and no word why (${JSON.stringify({ witchMenu, blessMenu })})`)
    await paced()
    const postedBefore = requests()
    const refused = await page.evaluate(async body => {
      const response = await fetch('/api/characters/sheet-thorin/rolls', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      let json = null
      try { json = JSON.parse(await response.text()) } catch {}
      return { status: response.status, json }
    }, { kind: 'prepare', prepare: { op: 'prepare', id: 'witch' }, ...PLAIN })
    check(refused.status === 409 && refused.json?.reason === 'unavailable' && requests() === postedBefore && preparedIn('witch') === 0,
      `Witch Bolt's prepare posted anyway is turned down, ${refused.status} ${refused.json?.reason}, nothing kept, and it stays unprepared`)
    // Module 0.42.0 sends whether a spell is prepared too (v0.55): Prepared hides Witch Bolt.
    await showPrepared.click()
    await until(async () => (await anchorOf('Witch Bolt', level1).count()) === 0, 'Prepared to hide Witch Bolt', 10_000).catch(() => {})
    const hid = await anchorOf('Witch Bolt', level1).count() === 0 && await anchorOf('Bless', level1).count() === 1
    await showAll.click()
    await anchorOf('Witch Bolt', level1).waitFor({ timeout: 10_000 }).catch(() => {})
    check(hid && await anchorOf('Witch Bolt', level1).count() === 1,
      'with module 0.42.0 too, Show: Prepared hides Witch Bolt, not prepared, keeping Bless, and All shows it again')
    // Changed on purpose (v0.58): what follows, Wild Companion and a use restored, runs with module
    // 0.42.0 too.
    break preparing
  }

  // 1. The Spells tab: Witch Bolt, which he hasn't prepared, says so in words; his cleric's count.
  await page.getByRole('tab', { name: 'Spells' }).click()
  const level1 = panel.getByRole('region', { name: '1st Level', exact: true })
  await level1.waitFor()
  const uncounted = await preparedFact()
  thorin.spellcastingClasses.cleric.spellcasting.preparation = { get value() { return counted() }, max: PREPARE_MAX }
  await Hooks.callAll('updateActor', thorin, { system: {} }, {}, 'gm')
  await until(() => countReads(5), "the Spells tab to show his cleric's count", 20_000).catch(() => {})
  const firstCount = await preparedFact()
  check(uncounted === null && counted() === 5 && same(firstCount, countIs(5)),
    `the Spells tab shows no count while dnd5e counts none, then his cleric's, "5 / 10", read "Prepared 5 of 10" (${JSON.stringify({ uncounted, firstCount, counted: counted() })})`)
  // A picture of the count beside Ability, DC and Attack; it checks nothing.
  await panel.getByRole('region', { name: 'Spellcasting', exact: true }).evaluate(el => el.scrollIntoView({ block: 'start' }))
  await shoot(page, 'phone-prepared-count')
  const witch = anchorOf('Witch Bolt', level1)
  await witch.evaluate(el => el.scrollIntoView({ block: 'center' }))
  const unmarked = await looksOf(witch)
  const fits = await sideways()
  check(unmarked?.marks === 1 && unmarked.visible && unmarked.width >= 20 && unmarked.opacity === '0.6' && fits.page <= 0 && fits.scroller <= 0 && fits.past <= 0.5,
    `collapsed, Witch Bolt's row says "Not prepared" where it's seen, faded as before, and the tab is no wider than the phone (${JSON.stringify({ unmarked, fits })})`)
  await shoot(page, 'phone-not-prepared')
  check(await showGroup.isVisible() && await showAll.getAttribute('aria-checked') === 'true' && await showPrepared.getAttribute('aria-checked') === 'false',
    'with Witch Bolt not prepared, the Spells tab offers "Show spells", All or Prepared, All chosen the first time (v0.55)')
  // S1. All first, saying how many spells he has, every row the tab lists; Prepared on its right
  //     (v0.56). Since item 153 Show is a radio group, one Tab stop, the one chosen: Tab from the
  //     search reaches All, Right chooses Prepared and Left All again, focus going with each and
  //     the list following, and Tab goes on past Show. Step 1 has just found the tab no wider than
  //     the phone.
  {
    const owned = [...thorin.items.values()].filter(item => item.type === 'spell').length
    const rows = await spellRows().count()
    const radios = await showGroup.getByRole('radio').evaluateAll(list => list.map(radio => {
      const box = radio.getBoundingClientRect()
      return { text: radio.textContent, name: radio.getAttribute('aria-label') ?? radio.textContent, left: box.left, right: box.right, top: box.top }
    }))
    const focused = choice => choice.evaluate(el => el === document.activeElement)
    const witchListed = async () => (await anchorOf('Witch Bolt', level1).count()) === 1
    await page.getByRole('searchbox', { name: 'Search spells by name' }).focus()
    await page.keyboard.press('Tab')
    const allFirst = await focused(showAll)
    await page.keyboard.press('ArrowRight')
    await until(async () => (await showPrepared.getAttribute('aria-checked')) === 'true' && !(await witchListed()), 'Right to choose Prepared, hiding Witch Bolt', 10_000).catch(() => {})
    const right = { checked: await showPrepared.getAttribute('aria-checked'), focused: await focused(showPrepared), witch: await witchListed() }
    await page.keyboard.press('ArrowLeft')
    await until(async () => (await showAll.getAttribute('aria-checked')) === 'true' && await witchListed(), 'Left to choose All again, listing Witch Bolt', 10_000).catch(() => {})
    const left = { checked: await showAll.getAttribute('aria-checked'), focused: await focused(showAll), witch: await witchListed() }
    await page.keyboard.press('Tab')
    const past = await showGroup.evaluate(group => ({ inside: group.contains(document.activeElement), page: !document.activeElement || document.activeElement === document.body }))
    await page.evaluate(() => document.activeElement?.blur())
    const [all, prepared] = radios
    const keys = allFirst && right.checked === 'true' && right.focused && !right.witch && left.checked === 'true' && left.focused && left.witch && !past.inside && !past.page
    check(rows === owned && radios.length === 2 && all.text === `All (${owned})` && all.name === `All, ${owned} spells` && prepared.name === 'Prepared'
      && all.right <= prepared.left + 0.5 && Math.abs(all.top - prepared.top) <= 1 && keys,
      `Show reads All first, "All (${owned})", read "All, ${owned} spells", every spell he has and every row the tab lists, then Prepared on its right on the same line; Show is one Tab stop, All, chosen: Tab from the search goes to All, Right chooses Prepared and Left All again, focus with each, and Tab goes on past Show (item 153) (${JSON.stringify({ rows, owned, radios, allFirst, right, left, past })})`)
    await shoot(page, 'phone-show-all')
  }
  // S2. All follows his spells as they change, and stays about as wide (tabular figures, v0.56):
  //     the Gamemaster marks the Wand of Fireballs not identified, which leaves out the Fireball it
  //     casts, 12 to 11, which proportional figures would draw 4 px narrower; then identified
  //     again.
  {
    const wand = thorin.items.get('fbWand')
    /** All's words and width, in the app's font, and the rows listed. */
    const allLook = async () => ({
      ...(await showAll.evaluate(button => {
        const style = getComputedStyle(button)
        return {
          text: button.textContent, name: button.getAttribute('aria-label'), width: button.getBoundingClientRect().width,
          font: document.fonts.check(`${style.fontWeight} ${style.fontSize} Geist`, button.textContent),
        }
      })),
      rows: await spellRows().count(),
    })
    const identify = async identified => {
      wand.updateSource({ 'system.identified': identified })
      await Hooks.callAll('updateItem', wand, { system: { identified } }, {}, 'gm')
    }
    const before = await allLook()
    await identify(false)
    await until(async () => (await showAll.textContent()) === `All (${before.rows - 1})`, 'All to leave out the Fireball', 20_000).catch(() => {})
    const fewer = await allLook()
    await identify(true)
    await until(async () => (await showAll.textContent()) === `All (${before.rows})`, 'All to count the Fireball again', 20_000).catch(() => {})
    const again = await allLook()
    const n = before.rows - 1
    check(before.text === `All (${n + 1})` && fewer.text === `All (${n})` && fewer.name === `All, ${n} spells` && fewer.rows === n
      && again.text === before.text && again.rows === before.rows && before.font && fewer.font && Math.abs(fewer.width - before.width) <= 2,
      `the Wand of Fireballs not identified, All reads "All (${n})", read "All, ${n} spells", one row fewer, and within 2 px of its width at ${n + 1} in the app's font; identified again, "All (${n + 1})" (v0.56) (${JSON.stringify({ before, fewer, again })})`)
  }

  // 2. Its name's menu: Add to favorites, then Prepare, which can be chosen.
  const favoritesOn = sql(`select "favoritesEnabled" from campaign where title = 'Ashlands'`)
  const prepareMenu = await menuFor(witch, 'Witch Bolt')
  const prepareLook = await menuLook(prepareMenu)
  check(favoritesOn === 't' && same(prepareLook.items, ['Add to favorites', 'Prepare']) && same(prepareLook.disabled, [false, false]),
    `a right-click on Witch Bolt's name opens its menu, "Witch Bolt": Add to favorites, as the game takes favorites here, then Prepare (${JSON.stringify({ favoritesOn, ...prepareLook })})`)
  await shoot(page, 'phone-prepare-menu')

  // 3. Prepare: made in the game, nothing in chat; the row, the count and the chips follow.
  const chatBefore = chatCount()
  const made3 = await sent(() => prepareMenu.getByRole('menuitem', { name: 'Prepare', exact: true }).click(), 'Witch Bolt prepared')
  check(made3.request.kind === 'prepare' && sameJson(made3.request.payload, { kind: 'prepare', prepare: { op: 'prepare', id: 'witch' }, ...PLAIN })
    && made3.made.status === 'done' && preparedIn('witch') === 1 && chatCount() === chatBefore,
    `Prepare sends the spell and the state wanted, throwing no dice, and the game prepares it, posting nothing (${JSON.stringify(made3.request.payload)}, ${made3.made.status})`)
  await until(async () => (await traySays('Witch Bolt')) && (await status.getByText('Prepared', { exact: true }).count()) === 1, 'the tray to say Witch Bolt was prepared', 15_000).catch(() => {})
  check(await traySays('Witch Bolt') && await status.getByText('Prepared', { exact: true }).isVisible(), `the tray says so: "${await status.textContent()}"`)
  await until(async () => (await looksOf(witch))?.marks === 0 && (await countReads(6)), 'the Spells tab to show Witch Bolt prepared', 20_000).catch(() => {})
  const preparedLook = await looksOf(witch)
  const raisedCount = await preparedFact()
  check(preparedLook?.marks === 0 && preparedLook.opacity === '1' && same(raisedCount, countIs(6)),
    `with the next sheet, its row has no "Not prepared" and isn't faded, and the count is one more, "6 / 10" (${JSON.stringify({ preparedLook, raisedCount })})`)
  await until(async () => (await showGroup.count()) === 0, 'Show to go', 10_000).catch(() => {})
  check(await showGroup.count() === 0, 'with Witch Bolt prepared, no spell of his is unprepared, and Show is gone (v0.55)')
  const slotsBefore = JSON.stringify(thorin.system.spells)
  const hpBefore = hp(thorin)
  const asked = requests()
  await level1.getByRole('button', { name: 'Witch Bolt attack, +6' }).click()
  const witchPicker = page.getByRole('dialog', { name: /^Witch Bolt/ })
  const picked = await witchPicker.waitFor({ timeout: 10_000 }).then(() => true, () => false)
  await page.keyboard.press('Escape')
  await witchPicker.waitFor({ state: 'hidden' }).catch(() => {})
  await wait(1000)
  check(picked && await witchPicker.count() === 0 && requests() === asked && JSON.stringify(thorin.system.spells) === slotsBefore && hp(thorin) === hpBefore,
    'its attack now opens the picker a cast at the table opens, where unprepared it rolled here alone; Escape closes it, nothing sent, no slot or hit point spent')
  await page.getByRole('tab', { name: 'Actions' }).click()
  const listed = anchorOf('Witch Bolt', panel)
  await until(async () => (await listed.count()) === 1, 'the Actions tab to list Witch Bolt', 15_000).catch(() => {})
  check(await listed.count() === 1 && listedOnActions('witch'), 'prepared, Witch Bolt is on the Actions tab, as it deals damage')

  // 4. On the Actions tab, a touch held on its name: Unprepare.
  const unprepareMenu = await menuFor(listed, 'Witch Bolt', 'hold')
  const menuBox = await unprepareMenu.boundingBox()
  const screen4 = page.viewportSize()
  const unprepareLook = await menuLook(unprepareMenu)
  check(screen4.width === 390 && screen4.height === 844 && menuBox.x >= 0 && menuBox.y >= 0 && menuBox.x + menuBox.width <= 390 && menuBox.y + menuBox.height <= 844
    && same(unprepareLook.items, ['Add to favorites', 'Unprepare']) && same(unprepareLook.disabled, [false, false]),
    `a 600 ms held touch on its name opens its menu inside the 390 × 844 screen: Add to favorites, Unprepare (${JSON.stringify({ menuBox, ...unprepareLook })})`)
  await shoot(page, 'phone-unprepare-menu')
  const chatBefore4 = chatCount()
  const made4 = await sent(() => unprepareMenu.getByRole('menuitem', { name: 'Unprepare', exact: true }).click(), 'Witch Bolt unprepared')
  check(made4.request.kind === 'prepare' && sameJson(made4.request.payload, { kind: 'prepare', prepare: { op: 'unprepare', id: 'witch' }, ...PLAIN })
    && made4.made.status === 'done' && preparedIn('witch') === 0 && chatCount() === chatBefore4,
    `Unprepare sends the state wanted, and the game unprepares it, posting nothing (${JSON.stringify(made4.request.payload)}, ${made4.made.status})`)
  await until(async () => (await traySays('Witch Bolt')) && (await status.getByText('Unprepared', { exact: true }).count()) === 1, 'the tray to say Witch Bolt was unprepared', 15_000).catch(() => {})
  const earlierRows = await tray.locator('details li').allTextContents()
  check(await traySays('Witch Bolt') && await status.getByText('Unprepared', { exact: true }).isVisible() && earlierRows.some(row => /^Witch Boltprepared\b/.test(row)),
    `the tray says "Unprepared", and among the earlier rolls the prepare, in short, "prepared" ("${await status.textContent()}"; ${JSON.stringify(earlierRows.slice(0, 3))})`)
  await until(async () => (await listed.count()) === 0, 'the Actions tab to drop Witch Bolt', 20_000).catch(() => {})
  check(await listed.count() === 0 && !listedOnActions('witch'), 'with the next sheet, Witch Bolt leaves the Actions tab')
  await page.getByRole('tab', { name: 'Spells' }).click()
  await level1.waitFor()
  await until(async () => (await looksOf(witch))?.marks === 1 && (await countReads(5)), 'the Spells tab to mark Witch Bolt again', 20_000).catch(() => {})
  const remarked = await looksOf(witch)
  const loweredCount = await preparedFact()
  check(remarked?.marks === 1 && remarked.visible && remarked.opacity === '0.6' && same(loweredCount, countIs(5)),
    `the Spells tab marks it "Not prepared" again, faded, and the count is back to "5 / 10" (${JSON.stringify({ remarked, loweredCount })})`)

  // 4b. Show: All or Prepared (v0.55), offered again now that Witch Bolt isn't prepared. Prepared
  //     hides it, kept on this device; a spell unprepared under it leaves, focus going to the next;
  //     All shows it again, prepared from there. All is left chosen, Chromatic Orb prepared.
  {
    // P1. Prepared hides Witch Bolt and keeps the rest, every level with slots among them; All
    //     reads as it did under All, as wide (v0.56).
    const before = { rows: await spellRows().count(), width: (await showAll.boundingBox()).width }
    await showPrepared.click()
    await until(async () => (await anchorOf('Witch Bolt', level1).count()) === 0, 'Prepared to hide Witch Bolt', 10_000).catch(() => {})
    const kept = []
    for (const name of ['Bless', 'Chromatic Orb', 'Cure Wounds']) kept.push(await anchorOf(name, level1).count())
    const levelLook = name => panel.getByRole('region', { name, exact: true }).evaluate(section => ({
      dots: section.querySelectorAll('[role="group"] button').length,
      empty: [...section.querySelectorAll('p')].map(p => p.textContent).includes('No spells of this level.'),
    }))
    const second = await levelLook('2nd Level')
    const fourth = await levelLook('4th Level')
    const all = await showAll.evaluate(button => ({ text: button.textContent, name: button.getAttribute('aria-label'), width: button.getBoundingClientRect().width }))
    const listed = await spellRows().count()
    const fits = await sideways()
    check(await anchorOf('Witch Bolt', level1).count() === 0 && same(kept, [1, 1, 1]) && second.dots === 3 && second.empty && fourth.dots === 1 && fourth.empty
      && all.text === `All (${before.rows})` && all.name === `All, ${before.rows} spells` && Math.abs(all.width - before.width) <= 0.5 && listed === before.rows - 1
      && fits.page <= 0 && fits.scroller <= 0 && fits.past <= 0.5,
      `Prepared hides Witch Bolt and keeps Bless, Chromatic Orb and Cure Wounds; 2nd and 4th Level keep their dots and say "No spells of this level."; All still reads "All (${before.rows})", read "All, ${before.rows} spells", as wide as before, while one row fewer is listed; nothing sideways at 390 (${JSON.stringify({ kept, second, fourth, before, all, listed, fits })})`)
    await shoot(page, 'phone-spells-prepared')

    // P2. Kept after a reload, Witch Bolt never drawn as the tab opens.
    await page.reload()
    await page.getByRole('tab', { name: 'Spells' }).waitFor({ timeout: 20_000 })
    await page.evaluate(() => {
      globalThis.__sawWitch = false
      const look = () => {
        if ([...document.querySelectorAll('[role="tabpanel"] section li')].some(li => li.textContent.includes('Witch Bolt'))) globalThis.__sawWitch = true
      }
      new MutationObserver(look).observe(document.body, { childList: true, subtree: true, characterData: true })
    })
    await page.getByRole('tab', { name: 'Spells' }).click()
    await level1.waitFor()
    await anchorOf('Bless', level1).waitFor({ timeout: 20_000 })
    const chosenAgain = await showPrepared.getAttribute('aria-checked')
    const saw = await page.evaluate(() => globalThis.__sawWitch)
    check(chosenAgain === 'true' && saw === false && await anchorOf('Witch Bolt', level1).count() === 0,
      `after a reload, the Spells tab opens on Prepared, kept on this device, and never draws Witch Bolt's row (${JSON.stringify({ chosenAgain, saw })})`)

    // P3. Under Prepared, Chromatic Orb unprepared from the keyboard: its row leaves, focus going on.
    await paced()
    const orb = anchorOf('Chromatic Orb', level1)
    await orb.evaluate(el => el.scrollIntoView({ block: 'center' }))
    await orb.focus()
    await page.keyboard.press('Shift+F10')
    const orbMenu = page.getByRole('menu', { name: 'Chromatic Orb', exact: true })
    await orbMenu.waitFor({ timeout: 10_000 })
    await orbMenu.getByRole('menuitem', { name: 'Unprepare', exact: true }).focus()
    const orbOff = await sent(() => page.keyboard.press('Enter'), 'Chromatic Orb unprepared')
    await until(async () => (await orb.count()) === 0, 'Chromatic Orb to leave the list', 20_000).catch(() => {})
    const focus = await page.evaluate(() => ({ body: document.activeElement === document.body, text: document.activeElement?.textContent?.trim().slice(0, 30) }))
    const onCure = await anchorOf('Cure Wounds', level1).evaluate(el => el === document.activeElement)
    check(sameJson(orbOff.request.payload.prepare, { op: 'unprepare', id: 'orb' }) && orbOff.made.status === 'done' && preparedIn('orb') === 0
      && await orb.count() === 0 && onCure && !focus.body,
      `under Prepared, Shift+F10 on Chromatic Orb's name and Unprepare from the keyboard: the game unprepares it, its row leaves, and focus is on Cure Wounds' name, not the page (${JSON.stringify(focus)})`)

    // P4. All shows it again, not prepared; its menu's Prepare prepares it; All stays chosen.
    await showAll.click()
    await orb.waitFor({ timeout: 10_000 })
    const orbLook = await looksOf(orb)
    const { menu: orbAgain } = await menuOffering(orb, 'Chromatic Orb', 'Prepare')
    const orbOn = await sent(() => orbAgain.getByRole('menuitem', { name: 'Prepare', exact: true }).click(), 'Chromatic Orb prepared again')
    await until(() => countReads(5), 'the count back at 5 / 10', 20_000).catch(() => {})
    check(orbLook?.marks === 1 && sameJson(orbOn.request.payload.prepare, { op: 'prepare', id: 'orb' }) && orbOn.made.status === 'done' && preparedIn('orb') === 1
      && await countReads(5) && await showAll.getAttribute('aria-checked') === 'true',
      `All shows Chromatic Orb again, "Not prepared"; its menu's Prepare prepares it, the count back to "5 / 10", All left chosen (${JSON.stringify(orbLook)})`)
  }

  // 5. Bless: an action's row while prepared, a row of its own once not, and back.
  const bless = anchorOf('Bless', level1)
  const blessMenu = await menuFor(bless, 'Bless')
  const blessLook = await menuLook(blessMenu)
  const blessWas = await looksOf(bless)
  const blessOff = await sent(() => blessMenu.getByRole('menuitem', { name: 'Unprepare', exact: true }).click(), 'Bless unprepared')
  check(same(blessLook.items, ['Add to favorites', 'Unprepare']) && same(blessLook.disabled, [false, false]) && blessWas?.tag === 'BUTTON'
    && sameJson(blessOff.request.payload.prepare, { op: 'unprepare', id: 'bless' }) && blessOff.made.status === 'done' && preparedIn('bless') === 0,
    `Bless, prepared, offers Unprepare after Add to favorites, and the game unprepares it (${JSON.stringify({ ...blessLook, blessWas })})`)
  await until(async () => { const look = await looksOf(bless); return look?.tag === 'SUMMARY' && look.marks === 1 && countReads(4) }, 'Bless redrawn unprepared', 20_000).catch(() => {})
  const blessNow = await looksOf(bless)
  const blessCount = await preparedFact()
  const { menu: blessAgain, look: blessAgainLook } = await menuOffering(bless, 'Bless', 'Prepare')
  check(blessNow?.tag === 'SUMMARY' && blessNow.marks === 1 && blessNow.visible && blessNow.opacity === '0.6' && same(blessCount, countIs(4))
    && same(blessAgainLook?.items, ['Add to favorites', 'Prepare']) && same(blessAgainLook?.disabled, [false, false]),
    `unprepared, Bless is a row of its own, faded and marked "Not prepared", the count "4 / 10", and its summary's menu offers Prepare (${JSON.stringify({ blessNow, blessCount, ...blessAgainLook })})`)
  const blessOn = await sent(() => blessAgain.getByRole('menuitem', { name: 'Prepare', exact: true }).click(), 'Bless prepared again')
  await until(async () => { const look = await looksOf(bless); return look?.tag === 'BUTTON' && look.marks === 0 && countReads(5) }, 'Bless redrawn prepared', 20_000).catch(() => {})
  const blessBack = await looksOf(bless)
  check(sameJson(blessOn.request.payload.prepare, { op: 'prepare', id: 'bless' }) && blessOn.made.status === 'done' && preparedIn('bless') === 1
    && blessBack?.tag === 'BUTTON' && blessBack.marks === 0 && blessBack.opacity === '1' && await countReads(5),
    `Prepare there prepares it again: an action's row once more, unmarked, the count back to "5 / 10" (${JSON.stringify(blessBack)})`)

  // 6. Neither offered for a spell an item casts, nor for a cantrip.
  const castCopy = anchorOf('Magic Missile', panel)
  const cantrip = anchorOf('Starry Wisp', panel)
  const copyRows = [await castCopy.count(), await cantrip.count()]
  const copyOffers = copyRows[0] === 1 ? await offeredBy(castCopy) : undefined
  const cantripOffers = copyRows[1] === 1 ? await offeredBy(cantrip) : undefined
  const favoritesOnly = items => (items === null) || ((items?.length > 0) && items.every(item => /^(Add to|Remove from) favorites$/.test(item)))
  check(same(copyRows, [1, 1]) && favoritesOnly(copyOffers) && favoritesOnly(cantripOffers),
    `the wand's Magic Missile and the flame's Starry Wisp, on the Spells tab, offer neither Prepare nor Unprepare: no menu, or the favorites entry alone (${JSON.stringify({ copyRows, copyOffers, cantripOffers })})`)

  // 7. Posted anyway, from the page: the app turns them down by the sheet it holds.
  await paced()
  const post = prepare => page.evaluate(async body => {
    const response = await fetch('/api/characters/sheet-thorin/rolls', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const text = await response.text()
    let json = null
    try { json = JSON.parse(text) } catch {}
    return { status: response.status, json }
  }, { kind: 'prepare', prepare, ...PLAIN })
  const postedBefore = requests()
  const wisp = await post({ op: 'prepare', id: 'wisp' })
  const nope = await post({ op: 'prepare', id: 'nope' })
  check(wisp.status === 422 && wisp.json?.reason === 'prepare' && nope.status === 422 && nope.json?.reason === 'gone' && requests() === postedBefore,
    `a cantrip posted anyway is turned down "prepare", a spell he hasn't "gone", neither kept (${wisp.status} ${wisp.json?.reason}; ${nope.status} ${nope.json?.reason})`)

  // 8. Among his favorites, on the Actions tab: drawn as a spell, then as an action.
  await page.getByRole('tab', { name: 'Actions' }).click()
  const hadFavorites = thorin.system.favorites
  thorin.system.favorites = [...(hadFavorites ?? []), { type: 'item', id: '.Item.witch', sort: 400000 }]
  await Hooks.callAll('updateActor', thorin, { system: { favorites: thorin.system.favorites } })
  const strip = panel.getByRole('region', { name: 'Favorites', exact: true })
  const starred = anchorOf('Witch Bolt', strip)
  await until(async () => (await starred.count()) === 1, 'Witch Bolt among his favorites', 20_000).catch(() => {})
  const starredLook = await looksOf(starred)
  const stripMenu = await menuFor(starred, 'Witch Bolt')
  const stripLook = await menuLook(stripMenu)
  check(starredLook?.marks === 1 && same(stripLook.items, ['Remove from favorites', 'Prepare']) && same(stripLook.disabled, [false, false]),
    `among his favorites, Witch Bolt, not prepared, is marked so, and its menu offers Remove from favorites, then Prepare (${JSON.stringify({ starredLook, ...stripLook })})`)
  const made8 = await sent(() => stripMenu.getByRole('menuitem', { name: 'Prepare', exact: true }).click(), 'Witch Bolt prepared from the favorites')
  check(sameJson(made8.request.payload, { kind: 'prepare', prepare: { op: 'prepare', id: 'witch' }, ...PLAIN }) && made8.made.status === 'done' && preparedIn('witch') === 1,
    `Prepare there prepares it in the game (${JSON.stringify(made8.request.payload)})`)
  await until(async () => listedOnActions('witch') && (await looksOf(starred))?.marks === 0, 'the next sheet to draw the favorite as an action', 20_000).catch(() => {})
  const asAction = await looksOf(starred)
  const { menu: actionMenu, look: actionLook } = await menuOffering(starred, 'Witch Bolt', 'Unprepare')
  check(listedOnActions('witch') && asAction?.marks === 0 && asAction.opacity === '1' && same(actionLook?.items, ['Remove from favorites', 'Unprepare']) && same(actionLook?.disabled, [false, false]),
    `once the next sheet lists it on the Actions tab, the favorite is drawn as an action, and its menu offers Remove from favorites, then Unprepare (${JSON.stringify({ asAction, ...actionLook })})`)
  const back8 = await sent(() => actionMenu.getByRole('menuitem', { name: 'Unprepare', exact: true }).click(), 'Witch Bolt unprepared from the favorites')
  check(sameJson(back8.request.payload, { kind: 'prepare', prepare: { op: 'unprepare', id: 'witch' }, ...PLAIN }) && back8.made.status === 'done' && preparedIn('witch') === 0,
    `Unprepare there unprepares it in the game (${JSON.stringify(back8.request.payload)})`)
  if (hadFavorites === undefined) delete thorin.system.favorites
  else thorin.system.favorites = hadFavorites
  await Hooks.callAll('updateActor', thorin, { system: { favorites: thorin.system.favorites ?? [] } })
  await until(async () => (await starred.count()) === 0, 'the favorite to go', 20_000).catch(() => {})
  check(await starred.count() === 0 && !(storedSheet()?.favorites ?? []).some(favorite => favorite.id === 'witch') && preparedIn('witch') === 0 && preparedIn('bless') === 1,
    'the favorite taken away again; Witch Bolt is left unprepared and Bless prepared, as they were')
}

// ---- Wild Companion, led by the way that spends a use (v0.58, ROADMAP item 127) ----
// A module before 0.54.0 casts no summon: both ways are Foundry's, and the row is as it was.
await page.getByRole('tab', { name: 'Actions' }).click()
const companionRow = panel.getByRole('button', { name: /^Wild Companion\b/ }).first()
const companionUse = panel.getByRole('button', { name: 'Use Wild Companion (Summon with Wild Shape)', exact: true })
const wildShapeLeft = () => thorin.items.get('phbdrdWildShape0').system.uses.value ?? (2 - thorin.items.get('phbdrdWildShape0').system.uses.spent)
const companionSlotUse = within => within.getByRole('button', { name: 'Use Wild Companion (Summon with Spell Slot)', exact: true })
/** His slots of the 1st to the 4th level left, as the game has them (v0.59, item 131). */
const companionSlots = () => [1, 2, 3, 4].map(level => thorin.system.spells[`spell${level}`].value)
/** His slots of the 1st to the 4th level set in the game, once the Actions tab's Spell slots shows them. */
async function setCompanionSlots(values) {
  await thorin.update(Object.fromEntries(values.map((value, i) => [`system.spells.spell${i + 1}.value`, value])))
  await slotsShown(values)
}
/** Waits for the sheet to show Thorin's slots left, the 1st to the 4th, as the game set or spent them. */
async function slotsShown(values) {
  const shown = values.map((value, i) => `${value} of ${[4, 3, 3, 1][i]} spell slots left`)
  const block = panel.getByRole('region', { name: 'Spell slots', exact: true })
  await until(async () => same(await block.locator('.sr-only').filter({ hasText: 'spell slots left' }).allTextContents(), shown),
    `the sheet to show his slots, ${values.join(', ')}`, 20_000)
}
/** Wild Companion's picker, opened from its slot way's Use. */
async function openCompanionPicker(use) {
  await use.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await use.click()
  const picker = page.getByRole('dialog', { name: 'Wild Companion' })
  await picker.waitFor({ timeout: 10_000 })
  return picker
}
if (!SKEW042) {
  await companionUse.waitFor({ timeout: 20_000 })
  await companionRow.evaluate(el => el.scrollIntoView({ block: 'center' }))
  check(/Summon with Wild Shape/.test(await companionRow.textContent()) && /1 more/.test(await companionRow.textContent()),
    `Wild Companion's row reads "Summon with Wild Shape", "1 more" beneath it (${await companionRow.textContent()})`)
  await shoot(page, 'phone-wild-companion')
  const leftBefore = wildShapeLeft()
  const slotsBefore = thorin.system.spells.spell1.value
  // Changed on purpose (item 130): from module 0.58.0 a summoning by Challenge Rating opens the
  // picker, its creature to be chosen or left to the Gamemaster; Use in it uses it, none chosen.
  await companionUse.click()
  const companionPicker = page.getByRole('dialog', { name: 'Wild Companion' })
  await companionPicker.waitFor({ timeout: 10_000 })
  check(await companionPicker.getByRole('button', { name: 'Choose a creature' }).count() === 1,
    "Wild Companion's Use opens the picker, its creature to choose (item 130)")
  const usedWay = await sent(() => companionPicker.getByRole('button', { name: /^Use/ }).last().click(), "Wild Companion's Use")
  check(usedWay.request.payload.item === 'phbdrdWildCompan' && usedWay.request.payload.activity === 'jKEcwnfOpZdxX2JV' && usedWay.made.status === 'done',
    `its Use summons with Wild Shape (${JSON.stringify(usedWay.request.payload)}, ${usedWay.made.status})`)
  check(wildShapeLeft() === leftBefore - 1 && thorin.system.spells.spell1.value === slotsBefore,
    `the game spends one of Wild Shape's uses, ${leftBefore} to ${wildShapeLeft()}, and no spell slot`)
  await companionRow.click()
  const otherWay = panel.getByRole('list', { name: 'Wild Companion: its other activities' })
  await otherWay.waitFor()
  check(/Summon with Spell Slot/.test(await otherWay.textContent())
    && await companionSlotUse(otherWay).count() === 1,
    'opened, "Summon with Spell Slot" is beneath it with a Use of its own')

  // ---- Its slot way at a higher slot (v0.59, ROADMAP item 131) ----
  // From module 0.59.0, to an app that reads it, the slot way says it spends a 1st-level slot or
  // higher, and its picker asks which, of the levels he has slots of. His slots are set first, as
  // uses before this spent some, and set back after.
  check(/1st-level slot or higher/.test(await otherWay.textContent()),
    `beneath the row, "Summon with Spell Slot" says "1st-level slot or higher" (${await otherWay.textContent()})`)
  const slotsHad = companionSlots()
  await setCompanionSlots([4, 3, 2, 1])
  const slotPicker = await openCompanionPicker(companionSlotUse(otherWay))
  const slotRow = slotPicker.getByRole('radiogroup', { name: 'Spell slot' })
  const fullChips = await chipsOf(slotRow)
  check(same(fullChips, [
    ['1st · 4 left', '1st Level, 4 slots left', 'true', true], ['2nd · 3 left', '2nd Level, 3 slots left', 'false', true],
    ['3rd · 2 left', '3rd Level, 2 slots left', 'false', true], ['4th · 1 left', '4th Level, 1 slot left', 'false', true],
  ]), `its Use opens the picker with "Spell slot": his slots, his 1st preset, to the 4th, none of the levels he has no slots of (${JSON.stringify(fullChips)})`)
  await shoot(page, 'phone-wild-companion-slot')
  await slotRow.getByRole('radio', { name: '3rd Level, 2 slots left' }).click()
  const atThird = await sent(() => slotPicker.getByRole('button', { name: /^Use/ }).last().click(), "Wild Companion's slot way at the 3rd")
  check(atThird.request.payload.item === 'phbdrdWildCompan' && atThird.request.payload.activity === 'dnd5eactivity000'
    && atThird.request.payload.slot === 'spell3' && atThird.made.status === 'done',
    `the 3rd chosen, its Use sends that slot (${JSON.stringify(atThird.request.payload)}, ${atThird.made.status})`)
  const thirdCard = useCard(atThird.request.id)
  check(same(companionSlots(), [4, 3, 1, 1]) && thirdCard?.system.scaling === 2,
    `the game spends one 3rd-level slot, 2 to 1, and no 1st, its card scaled 2 (${JSON.stringify(companionSlots())}, scaling ${thirdCard?.system.scaling})`)
  await setCompanionSlots([0, 3, 1, 1])
  const noFirst = await openCompanionPicker(companionSlotUse(otherWay))
  const noFirstChips = await chipsOf(noFirst.getByRole('radiogroup', { name: 'Spell slot' }))
  check(same(noFirstChips.slice(0, 2), [['1st · 0 left', '1st Level, 0 slots left', 'false', false], ['2nd · 3 left', '2nd Level, 3 slots left', 'true', true]]),
    `with no 1st-level slot left, "1st · 0 left" can't be chosen and the 2nd is preset (${JSON.stringify(noFirstChips)})`)
  await shoot(page, 'phone-wild-companion-no-first')
  await page.keyboard.press('Escape')
  await noFirst.waitFor({ state: 'hidden' })
  await setCompanionSlots(slotsHad)
  await companionRow.click()
} else {
  await companionRow.waitFor({ timeout: 20_000 })
  check(await panel.getByRole('button', { name: /^Use Wild Companion\b/ }).count() === 0 && /Used in Foundry/.test(await companionRow.textContent()),
    `with module 0.42.0, Wild Companion has no Use of either way, its row saying "Used in Foundry" (${await companionRow.textContent()})`)
}

// ---- A use restored (v0.58, ROADMAP item 128) ----
// From module 0.58.0, a row's menu restores what its Use spends: held on the phone, Wild
// Companion's Use opens it, using nothing, and "Restore 1 · Wild Shape" gives back the one it spent,
// from the count shown, with a line in Foundry's chat; then, at full, it's greyed. Wide, a
// right-click on the row opens the same. Wild Shape spent to none, its count is a button whose
// popover restores alone. Module 0.42.0 offers no Restore, and its count at none stays text.
{
  const wildShapeCount = () => panel.getByRole('button', { name: /Wild Shape: \d of 2 left$/ })
  const restoreItem = menu => menu.getByRole('menuitem', { name: /^Restore 1 · Wild Shape/ })
  const lastLine = () => game.messages.contents.at(-1)?.content ?? ''
  if (!SKEW042) {
    await companionUse.evaluate(el => el.scrollIntoView({ block: 'center' }))
    const before = requests()
    await hold(companionUse, 600)
    const held = page.getByRole('menu', { name: 'Wild Companion', exact: true })
    await held.waitFor({ timeout: 10_000 })
    await wait(400)
    const heldLook = await menuLook(held)
    check(requests() === before && heldLook.items.includes('Restore 1 · Wild Shape') && !heldLook.disabled[heldLook.items.indexOf('Restore 1 · Wild Shape')]
      && /1 of 2 left/.test(await restoreItem(held).textContent()),
      `a touch held on Wild Companion's Use opens its row's menu and uses nothing; it offers "Restore 1 · Wild Shape", 1 of 2 left (${JSON.stringify(heldLook)})`)
    await shoot(page, 'phone-restore-menu')
    const restored = await sent(() => restoreItem(held).click(), 'one of Wild Shape restored')
    const { kind, counter, count: restoredCount, from, dice } = restored.request.payload
    check(kind === 'restore' && same(counter, { item: 'phbdrdWildShape0' }) && restoredCount === 1 && from === 1 && same(dice, [])
      && restored.made.status === 'done' && wildShapeLeft() === 2,
      `"Restore 1 · Wild Shape" restores one in the game, from the 1 shown, 2 of 2 now (${JSON.stringify(restored.request.payload)})`)
    // The stand-in's i18n writes a line's key and what fills it; the module's words for it are its
    // language file's, "Regains {count} · {name}".
    const regains = JSON.parse(readFileSync(`${MODULE}/lang/en.json`, 'utf8')).SENDINGSTONE.Chat.Regains
    check(regains === 'Regains {count} · {name}' && lastLine().includes('SENDINGSTONE.Chat.Regains') && lastLine().includes('"count":1') && lastLine().includes('"name":"Wild Shape"'),
      `Foundry's chat has his line, "Regains 1 · Wild Shape": "${lastLine()}"`)
    await status.getByText('Restored 1 at the table').waitFor({ timeout: 15_000 })
    check(/Wild Shape/.test(await status.textContent()), `the tray says so: "${await status.textContent()}"`)
    await until(async () => /^Spend Wild Shape: 2 of 2 left$/.test(await wildShapeCount().first().getAttribute('aria-label').catch(() => '') ?? ''), 'the sheet to show Wild Shape full', 20_000).catch(() => {})
    await hold(companionUse, 600)
    const full = page.getByRole('menu', { name: 'Wild Companion', exact: true })
    await full.waitFor({ timeout: 10_000 })
    await wait(400)
    const fullItem = restoreItem(full)
    const fullWhy = await fullItem.evaluate(item => (item.getAttribute('aria-describedby') ?? '').split(' ').map(id => document.getElementById(id)?.textContent ?? '').join(' '))
    const greyed = await fullItem.evaluate(item => item.disabled === true || item.getAttribute('aria-disabled') === 'true')
    check(greyed && /None used/.test(fullWhy),
      `held again at full, "Restore 1 · Wild Shape" is greyed: "${fullWhy}"`)
    await shoot(page, 'phone-restore-none-used')
    await page.keyboard.press('Escape')
    await full.waitFor({ state: 'hidden' }).catch(() => {})

    // Wide, a right-click on the row.
    await page.setViewportSize({ width: 1280, height: 900 })
    await companionRow.evaluate(el => el.scrollIntoView({ block: 'center' }))
    const box = await companionRow.boundingBox()
    await companionRow.click({ button: 'right', position: { x: Math.min(30, box.width / 2), y: Math.min(box.height / 2, 14) } })
    const wide = page.getByRole('menu', { name: 'Wild Companion', exact: true })
    await wide.waitFor({ timeout: 10_000 })
    check(await restoreItem(wide).count() === 1, 'at 1280, a right-click on the row opens the same menu, with "Restore 1 · Wild Shape"')
    await shoot(page, 'wide-restore-menu')
    await page.keyboard.press('Escape')
    await wide.waitFor({ state: 'hidden' }).catch(() => {})
    await page.setViewportSize({ width: 390, height: 844 })
  }

  // Wild Shape spent to none, from its own count.
  await page.getByRole('tab', { name: 'Features' }).click()
  const count = wildShapeCount().first()
  await count.waitFor({ timeout: 20_000 })
  await count.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await count.click()
  const spending = page.getByRole('dialog', { name: 'Spend Wild Shape' })
  await spending.waitFor()
  await spending.getByRole('button', { name: 'One more' }).click()
  const spentAll = await sent(() => spending.getByRole('button', { name: 'Spend 2', exact: true }).click(), 'Wild Shape spent to none')
  check(spentAll.made.status === 'done' && wildShapeLeft() === 0, `Wild Shape spent from its count, none left (${JSON.stringify(spentAll.made.result)})`)
  if (!SKEW042) {
    const none = panel.getByRole('button', { name: 'Restore Wild Shape: 0 of 2 left', exact: true })
    await none.waitFor({ timeout: 20_000 })
    await none.click()
    const alone = page.getByRole('dialog', { name: 'Restore Wild Shape' })
    await alone.waitFor()
    const buttons = await alone.getByRole('button').allTextContents()
    check(same(buttons.map(text => text.trim()), ['Restore 1']),
      `at none, its count is a button, "Restore Wild Shape: 0 of 2 left", whose popover offers "Restore 1" alone (${JSON.stringify(buttons)})`)
    await shoot(page, 'phone-restore-popover')
    const fromNone = await sent(() => alone.getByRole('button', { name: 'Restore 1', exact: true }).click(), 'one of Wild Shape restored from its count')
    check(fromNone.request.payload.kind === 'restore' && fromNone.request.payload.from === 0 && fromNone.made.status === 'done' && wildShapeLeft() === 1,
      `"Restore 1" there restores one, from none (${JSON.stringify(fromNone.request.payload)})`)
  } else {
    await until(async () => (await panel.getByText('0/2', { exact: true }).count()) > 0, 'the sheet to show none left', 20_000)
    check(await panel.getByRole('button', { name: /Wild Shape: 0 of 2 left$/ }).count() === 0,
      'with module 0.42.0, at none Wild Shape\'s count is text, with no Restore')
    const offered = await (async () => {
      await page.getByRole('tab', { name: 'Actions' }).click()
      await companionRow.evaluate(el => el.scrollIntoView({ block: 'center' }))
      const box = await companionRow.boundingBox()
      await companionRow.click({ button: 'right', position: { x: Math.min(30, box.width / 2), y: Math.min(box.height / 2, 14) } })
      await wait(600)
      const menu = page.getByRole('menu')
      if (!(await menu.count())) return []
      const { items } = await menuLook(menu.first())
      await page.keyboard.press('Escape')
      return items
    })()
    check(!offered.some(item => item.startsWith('Restore')), `nor does Wild Companion's row offer one (${JSON.stringify(offered)})`)
  }
}

// ---- A transformation finished in Foundry (v0.58, ROADMAP item 129) ----
// From module 0.58.0, to an app that reads them, a transformation into one set creature is used from
// here as it is: its row says the Gamemaster transforms, its Use posts its card, flagged with the
// Wolf, and nothing is transformed; the Gamemaster presses Transform on it in Foundry. With module
// 0.42.0 it's Foundry's, as before, with no Use.
// Changed on purpose (module 0.59.0, item 132): under Midi-QOL it's Midi's own, cast from here and
// transformed as it's cast: a Use, its row saying nothing of the Gamemaster.
{
  await page.getByRole('tab', { name: 'Actions' }).click()
  const wolfRow = panel.getByRole('button', { name: /^Shape of the Wolf\b/ }).first()
  await wolfRow.waitFor({ timeout: 20_000 })
  await wolfRow.evaluate(el => el.scrollIntoView({ block: 'center' }))
  const wolfUse = panel.getByRole('button', { name: 'Use Shape of the Wolf', exact: true })
  if (!MIDI && !SKEW042) {
    await wolfUse.waitFor({ timeout: 20_000 })
    check(/Gamemaster transforms/.test(await wolfRow.textContent()) && !/Used in Foundry/.test(await wolfRow.textContent()),
      `Shape of the Wolf's row says "Gamemaster transforms", with a Use (${await wolfRow.textContent()})`)
    await shoot(page, 'phone-transform-row')
    const spentBefore = thorin.items.get('shapeOfTheWolf0').system.uses.spent
    const used = await sent(() => wolfUse.click(), 'Shape of the Wolf')
    const card = useCard(used.request.id)
    check(used.request.payload.item === 'shapeOfTheWolf0' && used.request.payload.activity === 'shapeOfTheWoForm' && same(used.request.payload.targets, [])
      && used.made.status === 'done' && used.made.result?.use?.type === 'transform'
      && card?.flags?.dnd5e?.transform?.uuid === 'Compendium.dnd5e.actors24.Actor.mmWolf0000000000'
      && thorin.items.get('shapeOfTheWolf0').system.uses.spent === spentBefore + 1 && thorin.name === 'Thorin',
      `its Use posts its card, flagged with the Wolf, spends its use, and transforms no one (${JSON.stringify(used.made.result?.use)})`)
    // Changed on purpose (module 0.61.0, item 150): the sheet names the creature it turns into
    // (`form`), so the tray says it. Module 0.59.0 sends no `form`: the tray says it as before.
    const wolfTray = SKEW059 ? 'Used at the table · your Gamemaster transforms from its card in Foundry'
      : 'Used at the table · your Gamemaster transforms the targets into a Wolf from its card in Foundry'
    await status.getByText(wolfTray).waitFor({ timeout: 15_000 })
    check(true, `the tray says the Gamemaster transforms ${SKEW059 ? 'from its card, naming no creature, with module 0.59.0' : 'the targets into a Wolf'}: "${await status.textContent()}"`)
    // Its own use counted on its row, as dnd5e prepares its "1", and restored from its menu, held.
    await until(async () => /0\/1/.test(await wolfRow.evaluate(el => el.closest('li')?.textContent ?? '')), 'the sheet to show its use spent', 20_000)
    const beforeNone = requests()
    // Greyed with aria-disabled, which Playwright won't tap unless forced: a tap lands all the same.
    await wolfUse.click({ force: true })
    await wait(600)
    check(await wolfUse.getAttribute('aria-disabled') === 'true' && requests() === beforeNone,
      'with none left its Use is greyed, and a tap of it sends nothing')
    await hold(wolfUse, 600)
    const wolfMenu = page.getByRole('menu', { name: 'Shape of the Wolf', exact: true })
    await wolfMenu.waitFor({ timeout: 10_000 })
    const wolfRestore = wolfMenu.getByRole('menuitem', { name: /^Restore 1 · Shape of the Wolf/ })
    const back = await sent(() => wolfRestore.click(), 'the use of Shape of the Wolf restored')
    check(back.request.payload.kind === 'restore' && same(back.request.payload.counter, { item: 'shapeOfTheWolf0' }) && back.request.payload.from === 0
      && back.made.status === 'done' && thorin.items.get('shapeOfTheWolf0').system.uses.spent === spentBefore,
      `its use counted, 0 of 1 once used, and "Restore 1 · Shape of the Wolf" gives it back, from 0 (${JSON.stringify(back.request.payload)})`)
    await until(async () => (await wolfUse.getAttribute('aria-disabled')) === null, 'its Use to be offered again', 20_000)
    check(true, 'restored, its Use is offered again')
  } else if (MIDI) {
    await wolfUse.waitFor({ timeout: 20_000 }).catch(() => {})
    const said = await wolfRow.textContent()
    const sheet = JSON.parse(sql(`select coalesce(s.data::text, 'null') from actor_sheet s join campaign c on c.id = s."campaignId" where c.title = 'Ashlands' and s."actorId" = 'thorin'`) || 'null')
    const listed = (sheet?.actions ?? []).flatMap(section => section.actions ?? []).find(action => action.id === 'shapeOfTheWolf0')
    check(await wolfUse.count() === 1 && !/Gamemaster transforms|Used in Foundry/.test(said),
      `under Midi-QOL, Shape of the Wolf has a Use, its row saying nothing of the Gamemaster or Foundry (${said}; ${JSON.stringify(listed?.activity ?? null)})`)
  } else {
    const said = await wolfRow.textContent()
    check(!/Gamemaster transforms/.test(said) && await panel.getByRole('button', { name: /^Use Shape of the Wolf\b/ }).count() === 0,
      `with module 0.42.0, Shape of the Wolf is Foundry's, as before: no Use, nothing said of the Gamemaster (${said})`)
  }
}

// ---- What a line owes, pressed twice in one spot (v0.63, items 190 and 192) ----
// Elemental Burst, a homebrew cantrip whose kind of damage is chosen as it's rolled: on the phone the
// kinds stand beneath the words of the line under its row, and go as one is pressed. The line stays
// as tall until that roll is made, so that a second press in the same spot meets nothing else.
/** A touch in the middle of a button, and another a quarter of a second after, whatever is there by then. */
async function tapTwice(button) {
  const { x, y, width, height } = await button.boundingBox()
  for (const pause of [250, 0]) {
    await page.touchscreen.tap(x + width / 2, y + height / 2)
    await wait(pause)
  }
}
/**
 * Each look the tab has from now on, at every frame until it's told to stop, those alike one after
 * another as one: where a held spell's "Damage again" is, in its own row rather than a favorite's
 * above, what each line under a row says and how tall it is, and how far down each row's name is.
 */
async function watchFrames() {
  await panel.evaluate(tab => {
    const box = el => {
      const { left, top, width, height } = el.getBoundingClientRect()
      return [left, top, width, height].map(Math.round)
    }
    const looks = globalThis.__looks = []
    const frame = () => {
      const again = [...tab.querySelectorAll('button[aria-label*=" damage again, "]')].at(-1)
      const look = JSON.stringify({
        again: again && box(again),
        lines: [...tab.querySelectorAll('[data-row-roll]')].map(line => ({ words: line.querySelector('p').textContent.replaceAll('\u00A0', ' '), tall: box(line)[3] })),
        rows: [...tab.querySelectorAll('button[aria-expanded]')].map(name => box(name)[1]),
      })
      if (looks.at(-1) !== look) looks.push(look)
      globalThis.__look = requestAnimationFrame(frame)
    }
    frame()
  })
  return async () => (await page.evaluate(() => {
    cancelAnimationFrame(globalThis.__look)
    return globalThis.__looks
  })).map(look => JSON.parse(look))
}
/** Adds a spell to Thorin in Foundry, which tells every client of it. */
async function learn(data) {
  thorin.items.set(data.id, new Item5e(thorin, data))
  await Hooks.callAll('createItem', thorin.items.get(data.id), {}, 'gm')
}
/** Takes one from him there. */
async function forget(id) {
  const item = thorin.items.get(id)
  thorin.items.delete(id)
  await Hooks.callAll('deleteItem', item, {}, 'gm')
}
/** A spell's save, to cast it by, in the middle of the page. */
async function saveOf(name, save) {
  const chip = panel.getByRole('button', { name: `${name}, ${save} saving throw DC 14`, exact: true })
  await chip.waitFor({ timeout: 20_000 })
  await chip.evaluate(el => el.scrollIntoView({ block: 'center' }))
  return chip
}
{
  await page.getByRole('tab', { name: 'Actions' }).click()
  await learn(spell('burst', 'Elemental Burst', 0, {
    id: 'bursting', type: 'save', template: 'sphere', affects: 'creature', save: ['dex'], dc: 14,
    damage: [{ number: 3, denomination: 6, types: ELEMENTS }], labels: { damage: [{ formula: '3d6', label: '3d6 Acid, Cold, Fire, Lightning or Poison' }] },
  }))
  const burst = await saveOf('Elemental Burst', 'DEX')
  const cast = () => sent(() => burst.click(), 'Elemental Burst')
  await cast()
  const fire = panel.getByRole('button', { name: 'Roll Fire damage for Elemental Burst', exact: true })
  await fire.waitFor({ timeout: 20_000 })
  await fire.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await wait(1500)
  await shoot(page, 'phone-line-kinds')
  await paced()
  const before = requests()
  const stop = await watchFrames()
  await tapTwice(fire)
  await until(() => requests() > before && settled(latestRequest()), 'its damage to be made')
  const words = `${sum(latestRequest().payload.dice[0].results)} Fire · At the table`
  await lineSays(words)
  await wait(500)
  const looks = await stop()
  const owed = looks.filter(({ lines: [line] }) => line?.words !== words)
  const [done] = looks.filter(({ lines: [line] }) => line?.words === words)
  const talls = looks.map(({ lines: [line] }) => [line?.words, line?.tall])
  check(requests() === before + 1 && same(latestRequest().payload.types, ['fire']) && await page.getByRole('dialog').count() === 0
    && owed.length > 1 && owed.every(({ lines: [line], rows }) => line?.tall === owed[0].lines[0].tall && same(rows, owed[0].rows)) && done?.lines[0].tall < owed[0].lines[0].tall,
    `Fire pressed twice in one spot, beneath the words of the line under Elemental Burst: rolled once, no row moving at any frame until its roll was made (${JSON.stringify(talls)})`)
  // Cast again, and its damage rolled from its number, which asks which kind first (item 204).
  const { request: again } = await cast()
  await fire.waitFor({ timeout: 20_000 })
  await panel.getByRole('button', { name: 'Elemental Burst damage, 3d6' }).click()
  const kinds = page.getByRole('menu', { name: 'Elemental Burst 3d6' })
  const { request: cold, made: rolled } = await sent(() => kinds.getByRole('menuitem', { name: 'Roll Cold damage' }).click(), "the burst's cold damage")
  const roll = MIDI ? midi.made.at(-1).damageRolls?.[0] : madeFor(cold.id)?.rolls[0]
  check(cold.kind === 'damage' && cold.payload.use === again.id && same(cold.payload.types, ['cold']) && rolled.status === 'done' && roll?.options.type === 'cold',
    `cast again, its number asks which kind first, and the cold chosen there is what the game rolls (${JSON.stringify([cold.payload.types, roll?.options.type])})`)
  await forget('burst')
}

// ---- A held spell's damage again, from its closed row (v0.63, item 192) ----
// From module 0.63.0, which says the level a spell is held at. Moonbeam, cast at the 3rd, keeps
// "Damage again" at that level beneath its name while Thorin concentrates on it, once its first roll
// is made. Pressed twice in one spot it rolls both times, for no slot, its button in one place at
// every frame: in the middle of the Actions tab on the phone, and again once it's a favorite too,
// its row at the top of the same page; with the tab scrolled to its very end, that of Falling Stars,
// a homebrew spell, the last in it, which has taken the concentration from Moonbeam; and in the
// Table layout, below. And it goes as the concentration ends.
/** A spell's "Damage again", in its own row rather than a favorite's above. */
const againOf = name => panel.getByRole('button', { name: new RegExp(`^${name} damage again, `) }).last()
/** Casts one; and each look the tab had from then until its row kept its damage. */
async function untilKept(name, cast) {
  const stop = await watchFrames()
  await sent(cast, name)
  await againOf(name).waitFor({ timeout: 30_000 }).catch(error => console.log(error.message))
  await wait(500)
  return stop()
}
/** "Damage again" pressed twice in one spot: the rolls made, each place its button was at, and its line. */
async function againTwice(name) {
  await paced()
  const before = requests()
  const stop = await watchFrames()
  await tapTwice(againOf(name))
  const made = () => JSON.parse(sql(`select coalesce(json_agg(r), '[]')::text from (select kind, status, payload from roll_request order by "createdAt" desc limit ${requests() - before || 1}) r`))
  await until(() => requests() === before + 2 && made().every(settled), 'both rolls to be made', 30_000).catch(error => console.log(error.message))
  const rolls = made()
  const words = `Damage again: ${sum(rolls[0].payload.dice?.[0].results ?? [])} Radiant · At the table · on its own, for your Gamemaster to apply`
  let line
  await until(async () => (line = (await rowLines()).find(each => each.words === words)), `a line to say "${words}"`, 10_000).catch(error => console.log(error.message))
  await wait(500)
  const places = [...new Set((await stop()).map(({ again }) => JSON.stringify(again)))]
  return { rolls: rolls.map(({ kind, status, payload }) => [kind, status, payload.item, payload.slot, payload.consume ?? null, payload.dice?.map(({ faces, results }) => `${results.length}d${faces}`).join()]), places, line }
}
/** Rolled both times, at the slot's level, for no slot, by a button in one place throughout, its line beneath a closed row. */
const isTwice = ({ rolls, places, line }, item, slot, dice, slots) => same(rolls, [1, 2].map(() => ['itemDamage', 'done', item, slot, null, dice]))
  && places.length === 1 && places[0] !== 'null' && line?.open === false && same(companionSlots(), slots)
const { beginConcentrating } = thorin
if (!OLDER) {
  // Each concentration's id as Foundry makes one, letters and digits, which the app takes an effect's
  // to be: the stand-in's own (activity5e.mjs's equip) has hyphens.
  thorin.beginConcentrating = async (...args) => {
    const effect = await beginConcentrating(...args)
    thorin.concentration.effects.delete(effect.id)
    effect.id = effect.id.replaceAll('-', '')
    thorin.concentration.effects.set(effect.id, effect)
    await Hooks.callAll('createActiveEffect', effect, {}, 'gm')
    return effect
  }
  const lasting = (id, name, level, number, more) => spell(id, name, level, {
    id: `${id}Save`, type: 'save', template: 'cylinder', affects: 'creature', save: ['con'], dc: 14, duration: { override: false },
    damage: [{ number, denomination: 10, types: ['radiant'], scaling: 1 }], labels: { damage: [hits(`${number}d10`, 'radiant')] }, ...more,
  }, { duration: { units: 'minute', value: 1 }, properties: ['concentration'], ...more })
  const slotsHad = companionSlots()
  await setCompanionSlots([4, 3, 3, 1])
  await learn(lasting('moonbeam', 'Moonbeam', 2, 2))
  // The last row of the Actions tab, under Special.
  await learn(lasting('fallingStars', 'Falling Stars', 4, 4, { activation: { type: 'special', value: null } }))

  await (await saveOf('Moonbeam', 'CON')).click()
  const beamPicker = page.getByRole('dialog', { name: 'Moonbeam' })
  await beamPicker.getByRole('radio', { name: /^3rd Level/ }).click()
  const looks = await untilKept('Moonbeam', () => beamPicker.getByRole('button', { name: 'Cast', exact: true }).click())
  const kept = looks.find(({ again }) => again)
  const keptAs = await againOf('Moonbeam').getAttribute('aria-label')
  const keptRow = await panel.getByRole('list', { name: 'Moonbeam: its later rolls' }).getByRole('listitem').allTextContents()
  check(/^\d+ Radiant · At the table$/.test(kept?.lines[0]?.words) && keptAs === 'Moonbeam damage again, 3d10, goes to the table on its own'
    && keptRow.length === 1 && /no slot spent/.test(keptRow[0]) && await rowButton('Moonbeam').getAttribute('aria-expanded') === 'false',
    `Moonbeam cast at the 3rd keeps its damage beneath its name, at that level, for no slot, from the frame its first roll is made and not before (${JSON.stringify([keptAs, keptRow, looks.map(({ again, lines }) => [!!again, lines[0]?.words])])})`)
  await againOf('Moonbeam').evaluate(el => el.scrollIntoView({ block: 'center' }))
  await wait(300)
  const inside = await againTwice('Moonbeam')
  check(isTwice(inside, 'moonbeam', 'spell3', '3d10', [4, 3, 2, 1]),
    `"Damage again" pressed twice in one spot, in the middle of the list, rolls 3d10 both times at the 3rd for no slot, its button never moving (${JSON.stringify([inside, companionSlots()])})`)
  await shoot(page, 'phone-damage-again')

  // A favorite's row, at the top of the same page, has the line as well: the page is scrolled by as
  // much as that takes. The browser is kept from holding the page in place by itself, as some don't.
  const hadFavorites = thorin.system.favorites
  const favor = favorites => {
    thorin.system.favorites = favorites
    return Hooks.callAll('updateActor', thorin, { system: { favorites: favorites ?? [] } })
  }
  await panel.getByRole('button', { name: /^Close .*result$/ }).click()
  await favor([...(hadFavorites ?? []), { type: 'item', id: '.Item.moonbeam', sort: 400000 }])
  await favStrip.getByRole('button', { name: /^Moonbeam damage again, / }).waitFor({ timeout: 20_000 })
  const unheld = await page.addStyleTag({ content: '[data-scroller] { overflow-anchor: none }' })
  await againOf('Moonbeam').evaluate(el => el.scrollIntoView({ block: 'center' }))
  await wait(300)
  const tall = () => favStrip.evaluate(el => Math.round(el.getBoundingClientRect().height))
  const lower = await tall()
  const beneath = await againTwice('Moonbeam')
  const grew = await tall() - lower
  const both = (await rowLines()).filter(line => line.words === beneath.line?.words)
  check(isTwice(beneath, 'moonbeam', 'spell3', '3d10', [4, 3, 2, 1]) && both.length === 2 && grew > 30,
    `a favorite too, whose row in the same page says as much above it, ${grew} pixels of it, its own row's is pressed twice in one spot all the same (${JSON.stringify([beneath, both.length])})`)
  await shoot(page, 'phone-damage-again-favorite')

  // At the very end of the page, the button would come down as anything on it, or the banner beneath
  // it, grew shorter, if only for as long as the favorites are measured; the browser still kept from
  // holding it. Cast at once: he has slots of no other level to cast it with.
  const stars = await saveOf('Falling Stars', 'CON')
  await untilKept('Falling Stars', () => stars.click())
  const replaced = await againOf('Moonbeam').count() === 0
  await sent(() => againOf('Falling Stars').click(), "Falling Stars' damage again")
  await until(async () => /on its own/.test((await rowLines())[0]?.words), 'its line', 20_000)
  const atEnd = await panel.evaluate(tab => {
    const scroller = tab.closest('[data-scroller]') ?? tab.querySelector('[data-scroller]')
    scroller.scrollTop = scroller.scrollHeight
    return Math.round(scroller.scrollTop)
  })
  await wait(300)
  const below = await againTwice('Falling Stars')
  check(replaced && atEnd > 0 && isTwice(below, 'fallingStars', 'spell4', '4d10', [4, 3, 2, 0]),
    `and with the tab scrolled to its very end, Falling Stars', which took the concentration from Moonbeam, whose row keeps nothing now, 4d10 both times with no 4th-level slot left (${JSON.stringify([replaced, atEnd, below, companionSlots()])})`)
  await shoot(page, 'phone-damage-again-end')
  await unheld.evaluate(tag => tag.remove())
  await favor(hadFavorites)
  await setCompanionSlots(slotsHad)
}

// ---- A table's rows say what a list's do (v0.58, ROADMAP items 127 and 129) ----
// At 1280 in the Actions tab's Table layout, Shape of the Wolf's row says the Gamemaster transforms,
// as its list row does, and Wild Companion's is led by its Wild Shape way, its Use that way's.
{
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.getByRole('tab', { name: 'Actions' }).click()
  await page.getByRole('button', { name: 'Settings', exact: true }).click()
  const settings = page.getByRole('dialog', { name: 'Settings' })
  await settings.waitFor()
  await settings.getByRole('radiogroup', { name: 'Actions layout' }).getByRole('radio', { name: 'Table', exact: true }).click()
  await page.keyboard.press('Escape')
  await settings.waitFor({ state: 'detached' })
  const table = panel.getByRole('table', { name: 'Actions', exact: true })
  await table.waitFor({ timeout: 20_000 })
  const rowText = name => table.getByRole('button', { name: new RegExp(`^${name}\\b`) }).first().textContent()
  const wolfSays = await rowText('Shape of the Wolf')
  const companionSays = await rowText('Wild Companion')
  if (!MIDI && !SKEW042) {
    check(/Gamemaster transforms/.test(wolfSays) && !/Used in Foundry/.test(wolfSays),
      `in a table at 1280, Shape of the Wolf's row says "Gamemaster transforms" (${wolfSays})`)
  } else if (MIDI) {
    // Changed on purpose (module 0.59.0, item 132): Midi-QOL's own, with a Use, as its list row.
    check(!/Gamemaster transforms|Used in Foundry/.test(wolfSays)
      && await table.getByRole('button', { name: 'Use Shape of the Wolf', exact: true }).count() === 1,
      `under Midi-QOL, in a table Shape of the Wolf has a Use, as its list row, saying nothing of the Gamemaster or Foundry (${wolfSays})`)
  } else {
    check(!/Gamemaster transforms/.test(wolfSays), `in a table, Shape of the Wolf's row says nothing of the Gamemaster, as its list row (${wolfSays})`)
  }
  if (!SKEW042) {
    check(/Summon with Wild Shape/.test(companionSays) && /1 more/.test(companionSays)
      && await table.getByRole('button', { name: 'Use Wild Companion (Summon with Wild Shape)', exact: true }).count() === 1,
      `in a table, Wild Companion's row is led by "Summon with Wild Shape", its Use that way's (${companionSays})`)
  } else {
    check(/Used in Foundry/.test(companionSays), `with module 0.42.0, in a table Wild Companion's row says "Used in Foundry", as its list row (${companionSays})`)
  }
  await table.getByRole('button', { name: /^Shape of the Wolf\b/ }).first().evaluate(el => el.scrollIntoView({ block: 'center' }))
  await shoot(page, 'wide-table-layout')
  // Opened, Wild Companion's slot way, in a row of its own beneath it, says what it spends, and its
  // Use opens the picker with "Spell slot", as in a list (v0.59, item 131).
  if (!SKEW042) {
    await table.getByRole('button', { name: /^Wild Companion\b/ }).first().click()
    const slotWayRow = table.getByRole('row').filter({ has: companionSlotUse(page) })
    await slotWayRow.waitFor({ timeout: 10_000 })
    check(/Summon with Spell Slot/.test(await slotWayRow.textContent()) && /1st-level slot or higher/.test(await slotWayRow.textContent()),
      `in a table, its slot way's row beneath it says "1st-level slot or higher" (${await slotWayRow.textContent()})`)
    const widePicker = await openCompanionPicker(companionSlotUse(slotWayRow))
    const wideChips = await chipsOf(widePicker.getByRole('radiogroup', { name: 'Spell slot' }))
    check(same(wideChips.map(([text]) => text.split(' · ')[0]), ['1st', '2nd', '3rd', '4th']),
      `at 1280 its Use opens the picker with "Spell slot", the 1st to the 4th (${JSON.stringify(wideChips)})`)
    await shoot(page, 'wide-wild-companion-slot')
    await page.keyboard.press('Escape')
    await widePicker.waitFor({ state: 'hidden' })
  }
  // Cure Wounds cast from its row there, at no one, as the fight is over: what it came to is said in
  // a row of its own beneath it, the table's whole width (v0.63, item 190).
  await table.getByRole('button', { name: 'Cure Wounds healing, 2d8 + 3', exact: true }).click()
  await curePicker.waitFor()
  ;({ request, made } = await sent(() => curePicker.getByRole('button', { name: 'Cast', exact: true }).click(), 'Cure Wounds from the table'))
  damage = await followed(request.id, 'its healing')
  const words = `${sum(damage.payload.dice.flatMap(({ results }) => results)) + 3} Healing · At the table`
  await lineSays(words)
  await panel.locator('[data-row-roll]').scrollIntoViewIfNeeded()
  lines = await rowLines()
  const across = await table.evaluate(el => {
    const row = el.querySelector('[data-row-roll]')?.closest('tr')
    return { cells: row?.cells.length, share: row && row.cells[0].getBoundingClientRect().width / el.getBoundingClientRect().width }
  })
  check(lineIs(lines, 'Cure Wounds', words) && across.cells === 1 && Math.abs(across.share - 1) < 0.01,
    `in a table, a row of its own beneath Cure Wounds', the table's whole width, says what it came to (${JSON.stringify([lines, across])})`)
  await shoot(page, 'wide-table-row-line')
  // Falling Stars, still held, there too; and gone from its row as its concentration ends in Foundry.
  if (!OLDER) {
    const again = againOf('Falling Stars')
    await again.evaluate(el => el.scrollIntoView({ block: 'center' }))
    await wait(300)
    const left = companionSlots()
    const above = await again.evaluate(button => button.closest('tr').previousElementSibling.querySelector('button[aria-expanded]')?.textContent)
    const wide = await againTwice('Falling Stars')
    lines = await rowLines()
    check(above?.startsWith('Falling Stars') && isTwice(wide, 'fallingStars', 'spell4', '4d10', left)
      && lines.length === 2 && lines.every(line => line.words === (line.under.startsWith('Cure Wounds') ? words : wide.line?.words)),
      `in a table too, Falling Stars' "Damage again", in a row of its own beneath its name's, pressed twice in one spot, Cure Wounds' line left as it was (${JSON.stringify([wide, lines])})`)
    await shoot(page, 'wide-table-damage-again')
    await thorin.endConcentration(thorin.concentration.effects.contents[0].id)
    await again.waitFor({ state: 'detached', timeout: 20_000 }).catch(() => {})
    check(await again.count() === 0 && thorin.concentration.effects.size === 0, 'and gone once its concentration ends in Foundry')
    await forget('moonbeam')
    await forget('fallingStars')
    thorin.beginConcentrating = beginConcentrating
  }
}


// ---- Batch 20's sections (v0.61): the phone back at 390, its Actions tab a list again ----
// Last, so that their items and slots touch no earlier check. Module 0.42.0 spends no slot from the
// app: they're skipped with it.
if (!SKEW042) {
  await page.getByRole('button', { name: 'Settings', exact: true }).click()
  const settings = page.getByRole('dialog', { name: 'Settings' })
  await settings.waitFor()
  await settings.getByRole('radiogroup', { name: 'Actions layout' }).getByRole('radio', { name: 'List', exact: true }).click()
  await page.keyboard.press('Escape')
  await settings.waitFor({ state: 'detached' })
  await page.setViewportSize({ width: 390, height: 844 })
  await panel.getByRole('table', { name: 'Actions', exact: true }).waitFor({ state: 'detached', timeout: 20_000 })
}

// ---- Font of Magic gives a slot back, by its level and what it costs (v0.61, item 144) ----
// Sorcery Points its own uses, 4 of 5 left; Regain Spell Slot gives a slot back for points, its most
// the 5th: dnd5e's `1 + @scaling + floor(@scaling / 3)`, written as the module's harness writes it
// for the stand-in's bare `@scaling` and its rolls, which take no floor() (feature-slots.mjs), to the
// same 2, 3, 5 and 6 at the 1st to the 4th, where Thorin's slots end. From module 0.61.0 its row says
// "Regains a spell slot" and its Use opens the picker with "Slot to regain", the levels it may give
// back and what each costs, the 2nd chosen, the lowest with a slot used; module 0.59.0 sends no
// `slotBack`, and its Use gives the 1st back as dnd5e's activity does, full or not, for 2 points.
if (!SKEW042) {
  const FONT_POINTS = '2 + @scaling + min(@scaling, 2) - min(@scaling, 1)'
  thorin.items.set('fontOfMagic', new Item5e(thorin, {
    id: 'fontOfMagic', name: 'Font of Magic', type: 'feat', system: { properties: [], uses: { max: 5, spent: 1, recovery: [{ period: 'lr' }] } },
    activities: [{
      id: 'fmRegainSlot0000', name: 'Regain Spell Slot', type: 'utility', affects: '', activation: { type: 'bonus', value: 1 },
      scaling: { allowed: true, max: '5' },
      consumption: [{ type: 'itemUses', value: FONT_POINTS }, { type: 'spellSlots', target: '1', value: '-1', scaling: { mode: 'level' } }],
    }],
  }))
  await Hooks.callAll('createItem', thorin.items.get('fontOfMagic'), {}, 'gm')
  const slotsHad = companionSlots()
  await setCompanionSlots([4, 2, 1, 0])
  const fontRow = panel.getByRole('button', { name: /^Font of Magic\b/ }).first()
  const fontUse = panel.getByRole('button', { name: /^Use Font of Magic\b/ }).first()
  await fontUse.waitFor({ timeout: 20_000 })
  await fontRow.evaluate(el => el.scrollIntoView({ block: 'center' }))
  const fontSays = await fontRow.textContent()
  const fontPicker = page.getByRole('dialog', { name: /^Font of Magic\b/ })
  const regain = fontPicker.getByRole('radiogroup', { name: 'Slot to regain' })
  const pointsLeft = () => 5 - thorin.items.get('fontOfMagic').system.uses.spent
  if (!SKEW059) {
    check(/Regains a spell slot/.test(fontSays), `Font of Magic's row says "Regains a spell slot" (${fontSays})`)
    await fontUse.click()
    await fontPicker.waitFor({ timeout: 10_000 })
    const backed = await chipsOf(regain)
    check(same(backed, [
      ['1st · full · costs 2', '1st Level, full, costs 2', 'false', true],
      ['2nd · costs 3', '2nd Level, costs 3', 'true', true],
      ['3rd · costs 5', '3rd Level, costs 5', 'false', false],
      ['4th · costs 6', '4th Level, costs 6', 'false', false],
    ]), `its Use opens the picker with "Slot to regain": the 1st, full, for 2, the 2nd chosen, for 3, the 3rd and 4th greyed, at 5 and 6, more than the 4 points left (${JSON.stringify(backed)})`)
    await shoot(page, 'phone-font-of-magic')
    const given = await sent(() => fontPicker.getByRole('button', { name: 'Use', exact: true }).click(), 'a 2nd given back')
    await until(() => thorin.system.spells.spell2.value === 3, 'the 2nd to be given back', 10_000).catch(() => {})
    check(given.request.payload.item === 'fontOfMagic' && given.request.payload.activity === 'fmRegainSlot0000' && given.request.payload.slot === 'spell2'
      && given.made.status === 'done' && same(companionSlots(), [4, 3, 1, 0]) && pointsLeft() === 1,
      `Use sends it with "spell2", and the game gives the 2nd back, 3 of 3, for 3 points, 1 left (${JSON.stringify({ payload: given.request.payload, slots: companionSlots(), points: pointsLeft() })})`)
    // With 1 point left: nothing it can pay for. Opened until the sheet says so, every chip greyed,
    // then once more, so that what it chose while the sheet still said 4 isn't what's read.
    const before = requests()
    const reopen = async () => {
      await fontUse.click()
      await fontPicker.waitFor({ timeout: 10_000 })
      return chipsOf(regain)
    }
    await until(async () => {
      const greyed = (await reopen()).every(([, , , enabled]) => !enabled)
      await page.keyboard.press('Escape')
      await fontPicker.waitFor({ state: 'hidden' })
      return greyed
    }, 'the picker to read 1 point left', 20_000)
    const again = await reopen()
    const go = await fontPicker.getByRole('button', { name: 'Use', exact: true }).isDisabled()
    await page.keyboard.press('Escape')
    await fontPicker.waitFor({ state: 'hidden' })
    await wait(1000)
    check(again.every(([, , checked, enabled]) => checked === 'false' && !enabled) && go && requests() === before,
      `opened again with 1 point left, every chip is greyed and none chosen, Use held; closed, nothing sent (${JSON.stringify(again)})`)
  } else {
    const before = requests()
    let regainRows = 0
    const given = await sent(async () => {
      await fontUse.click()
      // Module 0.59.0 asks the app nothing of it: a picker, if any, offers no slot to regain.
      // Either the picker opens or the use is sent at once.
      await until(async () => (await fontPicker.isVisible()) || requests() > before, 'a picker or the use sent', 10_000)
      if (await fontPicker.isVisible()) {
        regainRows = await regain.count()
        await fontPicker.getByRole('button', { name: 'Use', exact: true }).click()
      }
    }, 'Font of Magic with module 0.59.0')
    await until(() => thorin.system.spells.spell1.value === 5, 'the 1st to be given back', 10_000).catch(() => {})
    check(!/Regains a spell slot/.test(fontSays) && regainRows === 0 && given.made.status === 'done' && requests() === before + 1
      && same(companionSlots(), [5, 2, 1, 0]) && pointsLeft() === 2,
      `with module 0.59.0, its row says nothing of a slot regained, no "Slot to regain", and its Use gives the 1st back, 5 of 4, for 2 points (${JSON.stringify({ said: fontSays, payload: given.request.payload, slots: companionSlots(), points: pointsLeft() })})`)
    await shoot(page, 'phone-font-of-magic')
  }
  // His slots set back as they were before it, as Wild Companion's section sets back his.
  await setCompanionSlots(slotsHad)
}


// ---- Turn off Cast with no slots left (v0.61, item 139) ----
// The phone's switch, under Send to the table: off out of the box, disabled with Send off. Off, a
// spell with none of its own level left is cast higher, asking nothing; on, the picker asks first
// (Q3), Back leaving it as it was; and with no slot left at all, Cast and a save that would spend
// one grey, damage goes on its own with nothing spent, an attack is rolled on the phone, and a
// concentration spell's later part, which spends none, is used as ever. The switch is the app's
// alone: module 0.59.0 sees the same.
if (!SKEW042) {
  const CAST_OFF = 'Cast greys on a spell or feature with no spell slot left for it. Damage still goes to Foundry, and while you concentrate on a spell its later parts are free.'
  const settings = page.getByRole('dialog', { name: 'Settings' })
  const cog = async () => {
    if (!(await settings.isVisible())) {
      await page.getByRole('button', { name: 'Settings', exact: true }).click()
      await settings.waitFor()
    }
  }
  const closeCog = async () => {
    await page.keyboard.press('Escape')
    await settings.waitFor({ state: 'detached' })
  }
  const send = settings.getByRole('switch', { name: 'Send to the table', exact: true })
  const castOff = settings.getByRole('switch', { name: 'Turn off Cast with no slots left', exact: true })
  /** A switch flipped as a finger does it: on its label, the input itself being drawn by the track. */
  const flip = input => input.locator('xpath=ancestor::label[1]').click()
  /** What a switch shows: checked, disabled and its hint. */
  const switchLook = input => input.evaluate(el => ({
    checked: el.checked, disabled: el.disabled, hint: document.getElementById(el.getAttribute('aria-describedby'))?.textContent ?? null,
  }))
  await cog()
  await castOff.waitFor({ timeout: 15_000 })
  const order = await settings.evaluate(el => [...el.querySelectorAll('input[role=switch]')].map(input => input.closest('label').textContent.trim()))
  const at = order.findIndex(label => label.startsWith('Turn off Cast with no slots left'))
  const look = await switchLook(castOff)
  const aloneOff = !(await settings.getByRole('switch', { name: 'Damage on its own', exact: true }).isChecked())
  check(order[at - 1]?.startsWith('Damage on its own') && order[at - 2]?.startsWith('Send to the table') && !look.checked && !look.disabled && look.hint === CAST_OFF,
    `the phone's settings have "Turn off Cast with no slots left" under Send to the table, after Damage on its own, off, hinted "${look.hint}" (${JSON.stringify(order)})`)
  await shoot(page, 'phone-cast-off-switch')
  await flip(send)
  await until(async () => (await switchLook(castOff)).disabled, 'the switch disabled with Send off', 5_000).catch(() => {})
  const sendOff = await switchLook(castOff)
  await flip(send)
  await until(async () => !(await switchLook(castOff)).disabled, 'the switch enabled again', 5_000).catch(() => {})
  const sendOn = await switchLook(castOff)
  check(sendOff.disabled && !sendOff.checked && sendOff.hint === 'Turn on Send to the table first.' && !sendOn.disabled && !sendOn.checked && sendOn.hint === CAST_OFF,
    `with Send to the table off it's disabled, hinted "${sendOff.hint}"; Send back on, as it was`)
  await closeCog()

  // Off, with no 1st left: Bless is cast at the 2nd, asking nothing.
  const slotPrompt = page.getByRole('dialog', { name: 'Cast with a 2nd-level spell slot?' })
  const blessCast = panel.getByRole('button', { name: 'Cast Bless' })
  await setCompanionSlots([0, 3, 3, 1])
  await blessCast.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await blessCast.click()
  await blessPicker.waitFor()
  const quietly = await sent(() => blessPicker.getByRole('button', { name: 'Cast', exact: true }).click(), 'Bless at the 2nd, the switch off')
  check(quietly.request.payload.item === 'bless' && quietly.request.payload.slot === 'spell2' && quietly.made.status === 'done' && await slotPrompt.count() === 0,
    `with the switch off and no 1st-level slot left, Bless's Cast sends it at the 2nd with no prompt (${JSON.stringify(quietly.request.payload)})`)
  await blessPicker.waitFor({ state: 'hidden' })
  // The 2nd it spent on the sheet before it's given back, so that the sheet ends at 3 of 3.
  await slotsShown([0, 2, 3, 1])

  // On: the picker asks before the 2nd is spent; Back leaves it as it was.
  await cog()
  await flip(castOff)
  await until(async () => (await switchLook(castOff)).checked, 'the switch on', 5_000)
  await closeCog()
  await setCompanionSlots([0, 3, 3, 1])
  await blessCast.click()
  await blessPicker.waitFor()
  const castAtRow = blessPicker.getByRole('radiogroup', { name: 'Cast at' })
  const before = requests()
  await blessPicker.getByRole('button', { name: 'Cast', exact: true }).click()
  await slotPrompt.waitFor({ timeout: 10_000 })
  const asked = await slotPrompt.evaluate(d => ({
    body: [...d.querySelectorAll('p')].map(p => p.textContent.trim()),
    buttons: [...d.querySelectorAll('button')].map(b => b.textContent.trim()).filter(Boolean),
    focused: document.activeElement?.textContent.trim(),
  }))
  check(asked.body.includes('No 1st-level spell slots are left for Bless. 3 of 3 left, 2 once it’s spent.') && same(asked.buttons.slice(-2), ['Back', 'Cast']) && asked.focused === 'Back',
    `switched on, Cast asks "Cast with a 2nd-level spell slot?": "No 1st-level spell slots are left for Bless. 3 of 3 left, 2 once it’s spent.", Cast and Back, focus on Back (${JSON.stringify(asked)})`)
  await shoot(page, 'phone-slot-confirm')
  await page.keyboard.press('Escape')
  await slotPrompt.waitFor({ state: 'hidden' })
  await wait(1000)
  const kept = await castAtRow.getByRole('radio', { name: /^2nd Level/ }).getAttribute('aria-checked')
  check(await blessPicker.isVisible() && kept === 'true' && requests() === before,
    `Escape keeps the picker and its choice, the 2nd, and sends nothing (${kept})`)
  await blessPicker.getByRole('button', { name: 'Cast', exact: true }).click()
  await slotPrompt.waitFor({ timeout: 10_000 })
  const confirmed = await sent(() => slotPrompt.getByRole('button', { name: 'Cast', exact: true }).click(), 'Bless at the 2nd, confirmed')
  check(confirmed.request.payload.item === 'bless' && confirmed.request.payload.slot === 'spell2' && confirmed.made.status === 'done',
    `its Cast sends Bless at the 2nd (${JSON.stringify(confirmed.request.payload)})`)
  await blessPicker.waitFor({ state: 'hidden' })
  await slotsShown([0, 2, 3, 1])

  // On, with no slot left: Cast and a save that would spend one grey; the rest go.
  await setCompanionSlots([0, 0, 0, 0])
  const fireDamage = panel.getByRole('button', { name: 'Fireball damage, 8d6' })
  await until(async () => (await blessCast.getAttribute('aria-disabled')) === 'true', "Bless's Cast to grey", 20_000)
  const greyed = async button => ({ disabled: await button.getAttribute('aria-disabled'), title: await button.getAttribute('title') })
  const blessLook = await greyed(blessCast)
  const saveLook = await greyed(fireballChip)
  const tapped = requests()
  await blessCast.click({ force: true })
  await fireballChip.click({ force: true })
  await wait(1500)
  check(same(blessLook, { disabled: 'true', title: 'No slots left' }) && same(saveLook, { disabled: 'true', title: 'No slots left' })
    && requests() === tapped && await page.getByRole('dialog').count() === 0,
    `with every slot spent, Bless's Cast and Fireball's save chip are greyed, titled "No slots left", and a tap sends nothing (${JSON.stringify({ blessLook, saveLook })})`)
  await fireballChip.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await shoot(page, 'phone-no-slots-left')
  // Its damage chip says it goes on its own; its picker offers every level, empty as they are, and
  // no switch for a slot spent.
  const freeName = await fireDamage.getAttribute('aria-label')
  let freeLook = null
  const freeDamage = await sent(async () => {
    await fireDamage.click()
    await fireballPicker.waitFor({ timeout: 10_000 })
    freeLook = await fireballPicker.evaluate(d => ({
      switches: d.querySelectorAll('[role=switch]').length,
      levels: [...d.querySelectorAll('[role=radio]')].map(r => r.disabled || r.getAttribute('aria-disabled') === 'true' ? 'greyed' : 'open'),
    }))
    await fireballPicker.getByRole('button', { name: 'Roll damage' }).click()
  }, "Fireball's damage on its own")
  check(aloneOff && /goes to the table on its own$/.test(freeName ?? '') && freeLook.switches === 0 && freeLook.levels.length > 0 && freeLook.levels.every(level => level === 'open')
    && freeDamage.request.kind === 'itemDamage' && freeDamage.request.payload.item === 'fireball' && freeDamage.request.payload.consume === undefined
    && freeDamage.made.status === 'done' && same(companionSlots(), [0, 0, 0, 0]),
    `Fireball's damage goes on its own, Damage on its own off, its picker every level and no switch, with nothing spent (${JSON.stringify({ freeName, freeLook, payload: freeDamage.request.payload })})`)
  const orbBefore = requests()
  await panel.getByRole('button', { name: 'Chromatic Orb attack, +6' }).click()
  await status.getByText('Chromatic Orb attack').waitFor({ timeout: 20_000 })
  await wait(1500)
  check(requests() === orbBefore && await page.getByRole('dialog').count() === 0,
    "Chromatic Orb's attack is rolled on the phone, nothing sent")
  const auraChip = panel.getByRole('button', { name: 'Spirit Guardians (Emanation Save), WIS saving throw DC 14' })
  if (!(await auraChip.isVisible())) await panel.getByRole('button', { name: /^Spirit Guardians/, expanded: false }).click()
  await auraChip.evaluate(el => el.scrollIntoView({ block: 'center' }))
  const auraLook = await auraChip.getAttribute('aria-disabled')
  const auraPicker = page.getByRole('dialog', { name: 'Spirit Guardians (Emanation Save)' })
  const aura = await sent(async () => {
    await auraChip.click()
    await auraPicker.waitFor()
    await auraPicker.getByRole('button', { name: /^Use\b/ }).click()
  }, "Spirit Guardians' save with no slot left")
  check(auraLook === null && aura.request.payload.item === 'guardians' && aura.made.status === 'done' && same(companionSlots(), [0, 0, 0, 0]),
    `Spirit Guardians' save each turn, which spends no slot, stays bright and is sent (${JSON.stringify(aura.request.payload)})`)
  await followed(aura.request.id, "the save's damage").catch(() => {})

  // Off again: Bless's Cast is bright.
  await cog()
  await flip(castOff)
  await until(async () => !(await switchLook(castOff)).checked, 'the switch off', 5_000)
  await closeCog()
  await until(async () => (await blessCast.getAttribute('aria-disabled')) === null, "Bless's Cast to brighten", 10_000).catch(() => {})
  check(await blessCast.getAttribute('aria-disabled') === null && await blessCast.getAttribute('title') === null,
    "the switch off again, Bless's Cast is bright, though no slot is left")
  await setCompanionSlots([4, 3, 3, 1])
}


// ---- A spell of another module's kind, cast at the table and finished in Foundry (v0.61, item 174) ----
// Vine Lash, a 1st-level spell whose one activity is of a kind no dnd5e release has, `homebrew`, as
// the module's harness registers it (test/fvtt/in-foundry.mjs), at one creature. From module 0.61.0
// it's cast from the app as it is, at the creature chosen, its slot spent, for the Gamemaster to
// finish from its card; under Midi-QOL too, through dnd5e's use, as any activity not Midi's own.
// Module 0.59.0 offers no use of it at all. It holds for a round, so that Tidy 5e's rules list it
// among his actions, as they do a spell that lasts a round or a minute. In a second fight, the
// goblin and Thorin, which the Gamemaster's page below is opened in too. His slots are set first,
// whatever the sections before it left, a 1st among them: it's cast with the switch on or off.
let vines
if (!SKEW042) {
  await setCompanionSlots([4, 3, 3, 1])
  activityTypes.homebrew ??= class HomebrewActivity extends Activity { static type = 'homebrew'; static title = 'Homebrew' }
  thorin.items.set('vineLash', new Item5e(thorin, spell('vineLash', 'Vine Lash', 1, {
    id: 'lash', type: 'homebrew', affects: 'creature', count: 1, activation: { type: 'action', value: 1 },
    labels: { activation: 'Action', range: '30 ft' },
  }, { duration: { units: 'round', value: 1 } })))
  await Hooks.callAll('createItem', thorin.items.get('vineLash'), {}, 'gm')
  vines = combat('vines')
  combatant(vines, 'cbVineGob', goblin.actor, { name: 'Goblin', initiative: 17, token: goblin.token })
  combatant(vines, 'cbVineThorin', thorin, { initiative: 15, token: tokens.thorin })
  vines.getCombatantsByActor = actor => vines.combatants.filter(cb => cb.actor?.id === actor.id)
  vines.started = true
  vines.round = 1
  Object.defineProperty(game, 'combat', { get: () => game.combats.get('vines'), configurable: true })
  await Hooks.callAll('createCombat', vines)
  await until(() => sql('select count(*) from combat') === '1', 'the app to hear of the second fight', 15_000)
  const lashRow = panel.getByRole('button', { name: /^Vine Lash\b/ }).first()
  await lashRow.waitFor({ timeout: 20_000 })
  await lashRow.evaluate(el => el.scrollIntoView({ block: 'center' }))
  const lashCast = panel.getByRole('button', { name: 'Cast Vine Lash', exact: true })
  if (!SKEW059) {
    await lashCast.waitFor({ timeout: 20_000 })
    const lashSays = await lashRow.textContent()
    check(/Gamemaster finishes/.test(lashSays) && !/Used in Foundry/.test(lashSays),
      `Vine Lash, of another module's kind, has Cast, its row saying "Gamemaster finishes", not "Used in Foundry" (${lashSays})`)
    await lashCast.click()
    const lashPicker = page.getByRole('dialog', { name: 'Vine Lash' })
    await lashPicker.waitFor()
    // One target at its own level, the goblin is tapped, as Hex's is, once the page has heard of
    // the fight, as it next asks: waited for here, and the check below fails if it never does.
    const lashGoblin = lashPicker.getByRole('button', { name: /^Goblin\b/ })
    await lashGoblin.waitFor({ timeout: 15_000 }).catch(() => {})
    const lashChips = await chipsOf(lashPicker.getByRole('radiogroup', { name: 'Cast at' }))
    const choose = await lashPicker.getByText('Choose who to cast it at. Up to 1 at 1st level.', { exact: true }).count()
    const finishing = await lashPicker.getByText('Your Gamemaster finishes it in Foundry from the card.', { exact: true }).count()
    const lashShown = lashChips[0]?.[2] === 'true' && /^1st/.test(lashChips[0]?.[0]) && choose === 1 && await lashGoblin.count() === 1 && finishing === 1
    const lashSaid = lashShown ? undefined : await lashPicker.innerText()
    check(lashShown,
      `its picker has the slot row, the 1st chosen, "Choose who to cast it at. Up to 1 at 1st level." with the goblin to tap, and "Your Gamemaster finishes it in Foundry from the card." (${JSON.stringify({ lashChips, lashSaid })})`)
    await shoot(page, 'phone-vine-lash-picker')
    const slotsBefore = companionSlots()
    const lashed = await sent(() => lashGoblin.click(), 'Vine Lash')
    const lashCard = useCard(lashed.request.id)
    check(lashed.request.payload.item === 'vineLash' && lashed.request.payload.activity === 'lash' && lashed.request.payload.slot === 'spell1'
      && same(lashed.request.payload.targets, [{ combatId: 'vines', combatantId: 'cbVineGob' }])
      && lashed.made.status === 'done' && lashed.made.result?.use?.type === 'homebrew' && companionSlots()[0] === slotsBefore[0] - 1,
      `the goblin tapped, it is sent with "spell1", and the game casts it as it is, a 1st spent (${JSON.stringify({ payload: lashed.request.payload, use: lashed.made.result?.use, slots: companionSlots() })})`)
    check(same(lashCard?.flags?.dnd5e?.targets?.map(t => t.name), ['Goblin']),
      `its card is posted with the goblin its target, for the Gamemaster to finish (${JSON.stringify(lashCard?.flags?.dnd5e?.targets ?? null)})`)
    await status.getByText('Cast at the table · your Gamemaster finishes it from its card in Foundry').waitFor({ timeout: 20_000 })
    check(true, `the tray says the Gamemaster finishes it: "${await status.textContent()}"`)
    await shoot(page, 'phone-vine-lash-tray')
  } else {
    // Module 0.59.0 offers no use of a kind outside its own (its `USES`): the row has nothing to
    // cast, and says nothing of who finishes it.
    const lashSays = await lashRow.textContent()
    const before = requests()
    await lashRow.click()
    await wait(1500)
    check(!/Gamemaster finishes|You finish|Used in Foundry/.test(lashSays) && await lashCast.count() === 0 && requests() === before,
      `with module 0.59.0, which offers no use of a kind it doesn't know, Vine Lash has no Cast and says nothing of who finishes it; tapped, nothing sent (${lashSays})`)
    await shoot(page, 'phone-vine-lash-picker')
    await lashRow.click()
  }
}


// ---- The Gamemaster's page of Thorin (v0.61, item 139) ----
// Opened in the Gamemaster's own browser at 1280, as summons opens it: the settings' switch hinted
// in the Gamemaster's words, naming Thorin.
if (!SKEW042) {
  const ashlands = sql("select id from campaign where title = 'Ashlands'")
  const gmSheet = await context.newPage()
  gmSheet.on('pageerror', e => problems.push(`pageerror (the Gamemaster's page): ${e.message}`))
  await gmSheet.setViewportSize({ width: 1280, height: 900 })
  await gmSheet.goto(`${BASE}/campaigns/${ashlands}/characters/thorin`)
  await gmSheet.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })
  await gmSheet.getByRole('tab', { name: 'Actions' }).click()
  await gmSheet.getByRole('button', { name: 'Settings', exact: true }).click()
  const gmSettings = gmSheet.getByRole('dialog', { name: 'Settings' })
  await gmSettings.waitFor()
  const gmCastOff = gmSettings.getByRole('switch', { name: 'Turn off Cast with no slots left', exact: true })
  await gmCastOff.waitFor({ timeout: 15_000 })
  const gmHint = await gmCastOff.evaluate(el => document.getElementById(el.getAttribute('aria-describedby'))?.textContent ?? null)
  check(gmHint === 'Cast greys on Thorin’s spells and features with no spell slot left for them. Damage still goes to Foundry, and while Thorin concentrates on a spell its later parts are free.',
    `at the Gamemaster's seat the switch's hint names Thorin: "${gmHint}"`)
  await shoot(gmSheet, 'gm-cast-off-hint')
  await gmSheet.keyboard.press('Escape')
  await gmSettings.waitFor({ state: 'detached' })
  // Item 174: Vine Lash, at the Gamemaster's seat, is the seat's to finish.
  const gmPanel = gmSheet.getByRole('tabpanel')
  const gmLash = gmPanel.getByRole('button', { name: /^Vine Lash\b/ }).first()
  await gmLash.waitFor({ timeout: 20_000 })
  const gmLashSays = await gmLash.textContent()
  const gmBefore = requests()
  if (!SKEW059) {
    await gmPanel.getByRole('button', { name: 'Cast Vine Lash', exact: true }).click()
    const gmLashPicker = gmSheet.getByRole('dialog', { name: 'Vine Lash' })
    await gmLashPicker.waitFor()
    const gmFinishing = await gmLashPicker.getByText('You finish it in Foundry from the card.', { exact: true }).count()
    await gmSheet.keyboard.press('Escape')
    await gmLashPicker.waitFor({ state: 'hidden' })
    await wait(1000)
    check(/You finish/.test(gmLashSays) && !/Gamemaster finishes|Used in Foundry/.test(gmLashSays) && gmFinishing === 1 && requests() === gmBefore,
      `at the Gamemaster's seat Vine Lash's row says "You finish", its picker "You finish it in Foundry from the card."; closed, nothing sent (${gmLashSays})`)
  } else {
    check(!/You finish|Gamemaster finishes|Used in Foundry/.test(gmLashSays) && await gmPanel.getByRole('button', { name: 'Cast Vine Lash', exact: true }).count() === 0,
      `with module 0.59.0, at the Gamemaster's seat Vine Lash has no Cast and says nothing of who finishes it, as before (${gmLashSays})`)
  }
  // Item 175: Fireball's picker, in the fight, says above its tick list that the seat can check in
  // Foundry who the area catches; module 0.59.0 draws no Place area, so says nothing.
  await gmPanel.getByRole('button', { name: 'Fireball, DEX saving throw DC 15' }).click()
  const gmFireball = gmSheet.getByRole('dialog', { name: 'Fireball' })
  await gmFireball.waitFor()
  await gmFireball.getByRole('checkbox').first().waitFor({ timeout: 10_000 })
  const gmAreaLine = await gmFireball.evaluate(d => {
    const line = [...d.querySelectorAll('p')].find(p => /who the area catches/.test(p.textContent))
    const first = d.querySelector('[role=checkbox], input[type=checkbox]')
    return { line: line?.textContent.trim() ?? null, before: !!line && !!first && !!(line.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING) }
  })
  await shoot(gmSheet, 'gm-area-line')
  await gmSheet.keyboard.press('Escape')
  await gmFireball.waitFor({ state: 'hidden' })
  await wait(1000)
  if (!SKEW059) {
    check(gmAreaLine.line === 'You can check in Foundry who the area catches.' && gmAreaLine.before && requests() === gmBefore,
      `at the Gamemaster's seat Fireball's picker says "${gmAreaLine.line}" above its tick list; closed, nothing sent`)
  } else {
    check(gmAreaLine.line === null && requests() === gmBefore,
      `with module 0.59.0, at the Gamemaster's seat Fireball's picker says nothing of who the area catches (${JSON.stringify(gmAreaLine)})`)
  }
  await gmSheet.close()
}


// The second fight over.
if (vines) {
  game.combats.delete('vines')
  await Hooks.callAll('deleteCombat', vines)
  await until(() => sql('select count(*) from combat') === '0', 'the second fight to end in the app', 15_000)
}

await finish()

/** The end of a run: no page errors, and everything the module sent taken. */
async function finish() {
  console.log('problems:', problems)
  check(problems.filter(p => !p.includes('Failed to load resource')).length === 0, 'no page errors, and the app took everything the module sent')
  await browser.close()
  process.exit(0)
}
