// Summon activities cast from the app (module 0.54.0 and the app, ROADMAP item 59), end to end, in
// the world of world-030.mjs with scenes and tokens (fvtt/token-core.mjs) and dnd5e's summon activity,
// its card's Summon button and its dialog (the module's fvtt/activity5e.mjs). Alice plays Thorin in
// Ashlands: Find Familiar, a Bat, a Cat or an Owl, Celestial, Fey or Fiend; Summon Beast, a Land or
// Sea spirit, an Air one from the 3rd level; Conjure Animals, by Challenge Rating; a Find Familiar
// of dnd5e's fourteen creatures; and Pack of Wolves, a feature summoning two wolves once a day.
// 1. The hello's rolls carry summons and the app answers summons: 2 and transforms: 2; since v0.61
//    featureSlots: 2 too; since v0.62 inFoundry: 3; and since v0.63 heldAt: 2.
// 2. Find Familiar has Cast, not "Used in Foundry"; its picker offers the creatures and types and
//    says who places it; Owl, Fey, Cast: a 1st-level slot spent, the tray's line, the card's
//    "Chosen on Sending Stone: Owl (Fey)".
// 3. The Gamemaster clicks the card's Summon button: dnd5e's dialog has the Owl and Fey chosen; the
//    token placed as dnd5e places it, an Owl tab, "Summoned by Thorin with Find Familiar", its
//    Perception rolled.
// 4. Summon Beast: Land and Sea at the 2nd, Air too at the 3rd; Air chosen, then the 2nd again:
//    Land chosen in its place; cast at the 3rd as Air, concentration shown. Conjure Animals' labels
//    at the 3rd and the 5th; cast at the 5th as its Challenge Rating 2, two beasts there: "…places
//    the creatures", the card's "2 × Challenge Rating of 2 or lower". Summon Air Spirit's one spirit,
//    Medium or Large: Large cast, the card's "Air Spirit (Large)", dnd5e's dialog with Large chosen.
// 5. Pack of Wolves used at once, "…places the creatures in Foundry", its card with no line.
// 6. The Gamemaster's seat casts Find Familiar for Thorin: "You place it…".
// 7. The keyboard and the layout at 390: focus in the picker, Tab through each chip to Cast, the
//    chips wrapping with nothing sideways; the fourteen listed one under another; Conjure Animals'
//    chips at the 5th read whole; the tray's line after a cast at 390.
// 8. Since v0.58 (item 129), the 2024 Conjure Animals, its creature found nowhere, its save after
//    its summon: since v0.61 (item 174) "Gamemaster finishes", Cast at the 4th, its picker asking
//    only the level, saying "Your Gamemaster finishes it in Foundry from the card.", the card posted,
//    nothing placed, the tray's "…your Gamemaster finishes it from its card in Foundry"; at the
//    Gamemaster's seat "You finish", "You finish it in Foundry from the card." and "…you finish it
//    from its card in Foundry". With module 0.53.0, "Used in Foundry" and no Cast.
// 8b. Since v0.61 (item 174, Q2), its save while Thorin concentrates on it at the 4th: held at the
//    4th on his sheet; in a fight with Gorrak, the page read afresh, kept beneath the spell's name,
//    its row closed (since v0.63, item 192), and opened from there, its picker saying "As cast at
//    the 4th level · no slot spent" in place of the slot row, the fight's creatures listed;
//    used at no one as a save, no slot spent, no concentration begun again; with every slot spent
//    and "Turn off Cast with no slots left" on, its chip still bright. With module 0.58.0, its
//    picker's slot row, and a slot spent. Since v0.61 (item 181), its damage on its own (the 2024
//    spell's 3d8, a d8 more a level above the 3rd) while it's held: its chip asking nothing, no
//    slot named, rolled at the 4th, 4d8 = 24 with sixes, no slot spent, Thorin's concentration
//    kept. With module 0.58.0, its picker's slot chips, rolled at the one preset with nothing
//    spent. Since module 0.62.0 (item 184), its chip's name holds 4d8 at the 4th, as its row's
//    damage is at the level held; with module 0.58.0, 3d8. Since v0.64 (item 203), its picker left
//    open as the concentration ends in Foundry: it stays open, and Use sends nothing, the tray
//    saying that the concentration has already ended. Since module 0.64.0 (item 203), Use pressed as
//    it has just ended there, the page not told yet: the game turns it down, nothing spent or
//    posted, the tray saying the same.
// 9. Since v0.58 (item 130), the creature of a summoning by Challenge Rating chosen in the app, from the
//    campaign's compendium (transform5e.mjs's pack stand-in): Conjure Animals at the 3rd as "2 ×
//    Challenge Rating of 1 or lower", Choose…, its six Beasts strongest first, searched and checked
//    by the arrows, Choose Wolf; Cast, "…places 2 × Wolf", the card's line; the card's Summon placing
//    the Wolves without dnd5e's compendium browser, Shift-click opening it; the list at 390 and
//    1280, nothing of it showing below Choose; the Gamemaster's seat choosing none, or from module
//    0.61.0 (item 135) offering Choose… too, "Or leave it to Foundry.": the six listed, asked from
//    their seat; Choose Wolf, its × "Clear"; Cast, "…you place 2 × Wolf", and the player's table
//    view showing no listing among the Gamemaster's rolls.
// 10. Since v0.59 (item 132), Polymorph cast from the app at the 4th: its Creature row and the line saying
//    the Gamemaster transforms them from the card; Choose…, its seven Beasts of Challenge Rating 4 or
//    lower; Choose Wolf, Gorrak tapped: the request's transform, the tray's "…transforms Gorrak into a
//    Wolf from the card", no browser opened as it's cast, the card's flags and line; the card's
//    Transform with Gorrak's token controlled making him the Wolf, Shift-click opening the browser;
//    the picker at 390 and 1280, nothing sideways. Since v0.61 (item 135), from the Gamemaster's seat:
//    "Or leave it to Foundry." with Choose…, listing the seven; nothing cast.
// 11. Since v0.59, Shapes of the Pack's Form: the Wolf alone at the 2nd, the Riding Horse too at the
//    3rd, the arrows choosing along it; cast at no one as the Riding Horse, the card's line.
// 12. Since v0.59, under MIDI=1 Polymorph is Midi-QOL's own: its Creature row says the game
//    transforms them as it's cast, Gorrak not to be tapped and no "No target" until the Wolf is
//    chosen; cast at Gorrak, Midi transforms him as it's cast, the tray's "Gorrak transformed into a
//    Wolf". Since v0.61 (item 135), from the Gamemaster's seat: Cast, the same Creature row, Choose…
//    listing the seven; nothing cast. With modules 0.53.0, 0.57.0 and 0.58.0 (SKEW=058), Polymorph with no Cast and no request
//    naming a transformation; with 0.58.0, Shapes of the Pack and Shape of the Wolf used as they are.
// MIDI=1: the uses through Midi-QOL's stand-in. DND5E6=1: dnd5e 6.0.5's card and dice. SKEW=053 with
// MODULE=module-0.53.0: nothing to cast, and no request naming a summon. SKEW=057 with
// MODULE=module-0.57.0: summonings cast, but Conjure Animals' picker reads "Creature" with no
// Choose…, no request names a creature or lists them, and the card's Summon opens the browser.
// Synthetic characters only. Run with --import ./fvtt/unref-timers.mjs --import ./fvtt/dnd5e-register.mjs.
// Screenshots to SHOTS.
import {
  DND5E6, MIDI, SHOTS, W, activeScene, browse, call, character, check, companion, finish, focusInside, foundryWorld, launch,
  newCampaign, part, place, postsOf, same, sameJson, sceneWorld, settled, shootBoth, sideways, sql, startModule, summoned, until,
} from './world-030.mjs'
import { combat, combatant } from './fvtt/stub.mjs'
import { JSDOM } from 'jsdom'
import { readFileSync } from 'node:fs'
import { MODULE } from './env.mjs'

/** Module 0.53.0, which casts no summon activity (the app's ROADMAP item 59). */
const SKEW053 = process.env.SKEW === '053'
/** Module 0.57.0, which casts them, its player choosing no creature (the app's ROADMAP item 130). */
const SKEW057 = process.env.SKEW === '057'
/** Module 0.58.0, which casts no transformation with a choice from the app (the app's ROADMAP item 132). */
const SKEW058 = process.env.SKEW === '058'
/** Summonings cast from the app, from module 0.54.0. */
const CASTS = !SKEW053
/** Module 0.58.0: a summoning's creature chosen in the app, and one whose creature is lost cast. */
const NEW = !SKEW053 && !SKEW057
/** Module 0.59.0: a transformation with a choice cast from the app. */
const TRANSFORMS = NEW && !SKEW058
/** The row of a summoning's bands by Challenge Rating, "How many" where its creature is chosen too. */
const BAND = NEW ? 'How many' : 'Creature'
const GAME = 'https://ashlands-summons.forge-vtt.com'
const SECRET = 'ashlands-summons-54'
const TITLE = 'Ashlands'
await launch(GAME)
const { id: A } = await newCampaign({ title: TITLE, address: 'ashlands-summons.forge-vtt.com', secret: SECRET })
await foundryWorld({ dice6: DND5E6 })
await sceneWorld()
// Changed on purpose (item 132): the module it stands in for is 0.59.0, or the older one a SKEW run names.
// Changed on purpose (batch 20): 0.61.0 now.
game.modules.get('sending-stone').version = { '053': '0.53.0', '057': '0.57.0', '058': '0.58.0' }[process.env.SKEW] ?? '0.61.0'
const { clickSummon, screen } = await import('./fvtt/activity5e.mjs')
const { renderCard } = await import('./fvtt/dish-core.mjs')

// ---- dnd5e, as far as summons read it ----
// config.mjs's creature types and sizes, as dnd5e's dialog labels a summon's choices by them.
Object.assign(CONFIG.DND5E, {
  creatureTypes: { beast: { label: 'Beast' }, celestial: { label: 'Celestial' }, fey: { label: 'Fey' }, fiend: { label: 'Fiend' } },
  actorSizes: { tiny: { label: 'Tiny' }, sm: { label: 'Small' }, med: { label: 'Medium' }, lg: { label: 'Large' } },
})
/**
 * Arithmetic as dnd5e's simplifyRollFormula and simplifyBonus work it out of these summons'
 * formulas, their data put in already: numbers, + - * / and floor; anything else kept as written.
 */
const arithmetic = formula => {
  const text = String(formula ?? '').trim()
  if (!text || !/^[\d\s+\-*/().]*$/.test(text.replace(/floor/g, ''))) return null
  return Function('const floor = Math.floor; return (' + text + ')')()
}
// dice/simplify-roll-formula.mjs and utils.mjs's formatCR and simplifyBonus, for these formulas.
globalThis.dnd5e.dice.simplifyRollFormula = formula => {
  const value = arithmetic(formula)
  return (value === null) ? String(formula ?? '').trim() : String(value)
}
globalThis.dnd5e.utils = {
  ...globalThis.dnd5e.utils,
  formatCR: value => ((value === null) ? '—' : ({ 0.125: '⅛', 0.25: '¼', 0.5: '½' }[value] ?? String(value))),
  simplifyBonus: (bonus, data = {}) => {
    if (!bonus) return 0
    if (/^-?\d+(\.\d+)?$/.test(String(bonus).trim())) return Number(bonus)
    return arithmetic(Roll.replaceFormulaData(String(bonus), data)) ?? 0
  },
}
// The creatures summoned, as dnd5e's compendium holds them, found as fromUuidSync finds them, before
// the world's and the scenes' own.
const FOURTEEN = ['Bat', 'Cat', 'Crab', 'Frog', 'Hawk', 'Lizard', 'Octopus', 'Owl', 'Poisonous Snake', 'Quipper', 'Rat', 'Raven', 'Spider', 'Weasel']
const CREATURES = Object.fromEntries([...FOURTEEN, 'Wolf', 'Bestial Spirit'].map(name => [`Compendium.dnd5e.monsters.Actor.${name.replace(/\W/g, '').padEnd(16, '0')}`, { name }]))
const MONSTER = name => Object.keys(CREATURES).find(uuid => CREATURES[uuid].name === name)
// Since v0.59 (item 132): Shapes of the Pack's and Shape of the Wolf's set creatures, dnd5e's 2024 ones.
const SET_WOLF = 'Compendium.dnd5e.actors24.Actor.mmWolf0000000000'
const SET_HORSE = 'Compendium.dnd5e.actors24.Actor.mmRidingHorse000'
Object.assign(CREATURES, { [SET_WOLF]: { name: 'Wolf' }, [SET_HORSE]: { name: 'Riding Horse' } })
// Since v0.58 (item 130): the compendium the campaign's players choose a summoning's creature from,
// transform5e.mjs's stand-in, its index read as Foundry's is: Beasts of Challenge Rating 0 to 2, a
// Fey, and a summon's spirit in a Summons folder; each saved as dnd5e saves it, its speeds under
// `movement.speeds` under dnd5e 6.
// Since v0.59 (item 132): its Transform activity too, registered after Midi-QOL's, which puts its own in
// its place, with its card's Transform and dnd5e's compendium browser, counted (`port.browsers`).
const {
  PackStandIn, packs, clickTransform, getSceneTargets, installTransformActivity, oneFormItem, packShapesItem, polymorphItem,
  port: transforming,
} = await import('./fvtt/transform5e.mjs')
installTransformActivity()
// utils.mjs's getSceneTargets, which the module's Shift-click on a card's Transform reads.
globalThis.dnd5e.utils.getSceneTargets = getSceneTargets
game.packs = packs
const poolCreature = (_id, name, cr, type, size, { ac = { calc: 'default' }, dex = 10, speeds = { walk: '30' }, folder = null } = {}) => ({
  _id, name, type: 'npc', img: `icons/${_id}.webp`, folder,
  system: {
    abilities: { dex: { value: dex } },
    attributes: { ac, movement: DND5E6 ? { speeds, units: null, hover: false } : { ...speeds, units: null, hover: false } },
    details: { cr, type: { value: type } }, traits: { size },
  },
})
const POOL = new PackStandIn({
  collection: 'pool.beasts', title: 'Pool Beasts', packageType: 'world', folders: [{ _id: 'summonsFolder000', name: 'Summons' }],
  documents: [
    poolCreature('poolWolf00000000', 'Wolf', 0.25, 'beast', 'med', { ac: { calc: 'natural', flat: 13 }, dex: 15, speeds: { walk: '40' } }),
    poolCreature('poolBoar00000000', 'Boar', 0.25, 'beast', 'med', { ac: { calc: 'natural', flat: 11 }, speeds: { walk: '40' } }),
    poolCreature('poolPanther00000', 'Panther', 0.25, 'beast', 'med', { dex: 15, speeds: { walk: '50', climb: '40' } }),
    poolCreature('poolBrownBear000', 'Brown Bear', 1, 'beast', 'lg', { ac: { calc: 'natural', flat: 11 }, speeds: { walk: '40', climb: '30' } }),
    poolCreature('poolDireWolf0000', 'Dire Wolf', 1, 'beast', 'lg', { ac: { calc: 'natural', flat: 14 }, dex: 15, speeds: { walk: '50' } }),
    poolCreature('poolGiantElk0000', 'Giant Elk', 2, 'beast', 'lg', { ac: { calc: 'natural', flat: 14 }, speeds: { walk: '60' } }),
    poolCreature('poolBlinkDog0000', 'Blink Dog', 0.25, 'fey', 'med', { ac: { calc: 'natural', flat: 13 }, dex: 17, speeds: { walk: '40' } }),
    poolCreature('poolOwl000000000', 'Owl', 0, 'beast', 'tiny', { dex: 13, speeds: { walk: '5', fly: '60' } }),
    poolCreature('poolSpirit000000', 'Bestial Spirit', 0.25, 'beast', 'sm', { folder: 'summonsFolder000' }),
  ],
})
packs.set(POOL.collection, POOL)
const POOL_UUID = name => `Compendium.pool.beasts.Actor.${POOL.index.find(entry => entry.name === name)._id}`
const worldSync = globalThis.fromUuidSync
// The compendium's creatures first; then, since v0.58, a world compendium's entry, as Foundry's
// fromUuidSync gives its index entry where the document isn't loaded, null where it's gone.
globalThis.fromUuidSync = (uuid, options) => {
  if (CREATURES[uuid]) return CREATURES[uuid]
  const [kind, scope, name, type, id] = String(uuid).split('.')
  if ((kind === 'Compendium') && packs.has(`${scope}.${name}`)) return ((type === 'Actor') && packs.get(`${scope}.${name}`).index.get(id)) || null
  return worldSync?.(uuid, options) ?? null
}

// ---- The world ----
const profile = (_id, fields = {}) => ({ _id, count: '', cr: '', name: '', uuid: '', level: { min: null, max: null }, types: [], ...fields })
/** A spell Thorin casts with an action through its summon activity, its duration the spell's. */
const summonSpell = (id, name, level, activity, system = {}) => ({
  id, name, type: 'spell',
  system: { level, method: 'spell', prepared: 1, canPrepare: true, properties: [], duration: { units: 'hour', value: 1 }, ...system },
  activities: [{ type: 'summon', affects: '', activation: { type: 'action', value: 1 }, duration: { override: false }, ...activity }],
})
const P = {
  bat: 'batProfile000000', cat: 'catProfile000000', owl: 'owlProfile000000', land: 'landProfile00000', sea: 'seaProfile000000',
  air: 'airProfile000000', wolves: 'wolvesProfile000', spirit: 'airSpiritProfile', cr2: 'caCr200000000000',
}
const FAMILIAR = [profile(P.bat, { uuid: MONSTER('Bat') }), profile(P.cat, { uuid: MONSTER('Cat') }), profile(P.owl, { uuid: MONSTER('Owl') })]
const level = n => [`spell${n}`, { value: [0, 4, 3, 3, 3, 2][n] ?? 0, max: [0, 4, 3, 3, 3, 2][n] ?? 0, level: n }]
const thorin = character({ id: 'thorin', name: 'Thorin', owners: ['alice'], mods: { str: 1, dex: 1, con: 2, wis: 3 }, skills: { prc: { ability: 'wis' } }, hp: { value: 50, max: 60, temp: 0 } }, {
  ac: 15,
  spells: Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map(level)),
  items: [
    summonSpell('findFamiliar', 'Find Familiar', 1, { id: 'ffSummon', profiles: FAMILIAR, creatureTypes: ['celestial', 'fey', 'fiend'] }),
    summonSpell('summonBeast', 'Summon Beast', 2, {
      id: 'sbSummon',
      profiles: [profile(P.land, { name: 'Land', uuid: MONSTER('Bestial Spirit') }), profile(P.sea, { name: 'Sea', uuid: MONSTER('Bestial Spirit') }),
        profile(P.air, { name: 'Air', uuid: MONSTER('Bestial Spirit'), level: { min: 3, max: null } })],
    }, { properties: ['concentration'] }),
    // Conjure Animals, by Challenge Rating (spells/3rd-level/conjure-animals.yml).
    summonSpell('conjureAnimals', 'Conjure Animals', 3, {
      id: 'caSummon', summon: { mode: 'cr', prompt: true },
      profiles: [['caCr2', '2', 1], ['caCr1', '1', 2], ['caCrHalf', '0.5', 4], ['caCrQuarter', '0.25', 8]].map(([id, cr, n]) =>
        profile(id.padEnd(16, '0'), { cr, count: `${n} * floor((@item.level - 1) / 2)`, types: ['beast'] })),
    }, { properties: ['concentration'] }),
    // Summon Air Spirit, its one spirit Medium or Large.
    summonSpell('summonAir', 'Summon Air Spirit', 2, {
      id: 'saSummon', profiles: [profile(P.spirit, { name: 'Air Spirit', uuid: MONSTER('Bestial Spirit') })], creatureSizes: ['med', 'lg'],
    }),
    // Find Familiar with dnd5e's own fourteen creatures, listed one under another.
    summonSpell('familiarPack', 'Find Familiar (all fourteen)', 1, {
      id: 'fpSummon', profiles: FOURTEEN.map(name => profile(`fp${name.replace(/\W/g, '')}`.padEnd(16, '0'), { uuid: MONSTER(name) })),
    }),
    // Since v0.58 (ROADMAP item 129): the 2024 Conjure Animals as a table's may stand
    // (spells24/conjure-animals.yml), its Spectral Animals a creature not found anywhere, its
    // Dexterity save after its summon. Changed on purpose (item 174, Q2): the save takes its spell's
    // duration, concentration with it, as a dnd5e activity that doesn't override it does (5.3.3
    // base-activity.mjs:579, spell.mjs:414), so that 8b's held save asks for concentration and the
    // module's not beginning it is read. Changed on purpose (item 181): its 3d8 grows a d8 for each
    // level above the 3rd it's cast at, as the 2024 spell's does (dnd5e's whole scaling, the
    // stand-in's `scaling: 1`), and is labelled as dnd5e labels it on the sheet (`labels.damage`, at
    // the spell's own level), so that 8b's damage on its own has its chip and at the 4th held rolls
    // the 4th's dice.
    (spell => ({ ...spell, activities: [...spell.activities, { id: 'caDexSave0000000', type: 'save', save: ['dex'], dc: 13, affects: 'creature',
      activation: { type: 'action', value: 1 }, duration: { override: false }, damage: [{ number: 3, denomination: 8, types: ['slashing'], scaling: 1 }],
      labels: { damage: [{ formula: '3d8', damageType: 'slashing', label: '3d8 Slashing' }] } }] }))(summonSpell('conjureLost', 'Conjure Animals (2024)', 3, {
      id: 'phbsplConjureAni', profiles: [profile('spectralProfile0', { uuid: 'Compendium.dnd5e.actors24.Actor.phbSpectralAnima' })],
    }, { properties: ['concentration'] })),
    // Pack of Wolves, a feature: two wolves, once a day.
    { id: 'packOfWolves', name: 'Pack of Wolves', type: 'feat', system: { properties: [], uses: { max: 1, spent: 0, recovery: [{ period: 'lr' }] } },
      activities: [{ id: 'pwSummon', type: 'summon', affects: '', activation: { type: 'action', value: 1 }, consumption: [{ type: 'itemUses', value: '1' }],
        profiles: [profile(P.wolves, { count: '2', uuid: MONSTER('Wolf') })] }] },
    // Since v0.59 (item 132): Polymorph, by Challenge Rating up to the level cast at; Shapes of the Pack,
    // the Wolf to the 3rd and the Riding Horse from it; and Shape of the Wolf, into the Wolf alone.
    ...[polymorphItem(), packShapesItem()].map(spell => ({
      ...spell, system: { ...spell.system, prepared: 1, canPrepare: true, duration: { units: 'hour', value: 1 } },
    })),
    oneFormItem(),
  ],
})
thorin.system.details = { ...thorin.system.details, level: 9 }
// actor.mjs's beginConcentrating, as casting a concentration spell begins it: the cards'
// concentration on the item, then Foundry tells every client of the new effect.
// Changed on purpose (item 174, Q2): it takes what it's given, the levels it's cast at above the
// spell's (`flags.dnd5e.scaling`, as dnd5e and the stand-in pass it), and writes them on the effect,
// as dnd5e's does, once `dnd5e.preBeginConcentrating` hasn't refused it (5.3.3 actor.mjs:1039),
// as the module refuses it for a held spell's later part under Midi-QOL.
thorin.beginConcentrating = async (activity, data = {}) => {
  if (Hooks.call('dnd5e.preBeginConcentrating', thorin, activity.item, data, activity) === false) return
  const effect = thorin.concentrateOn(activity.item.name, { id: activity.item.id })
  const scaling = foundry.utils.getProperty(data, 'flags.dnd5e.scaling') ?? data['flags.dnd5e.scaling']
  if (scaling !== undefined) effect.flags.dnd5e.scaling = scaling
  await Hooks.callAll('createActiveEffect', effect, {}, 'gm')
  return effect
}
game.users.get('alice').character = thorin
// The Owl, Find Familiar's, as dnd5e imports it for a summon.
const owl = companion('owl', 'Owl', {
  owners: ['alice'], linked: false, ac: 11,
  npc: {
    flags: { dnd5e: { isAutoImported: true } },
    spec: { mods: { dex: 1, wis: 1 }, prof: 2, skills: { prc: { ability: 'wis' } }, hp: { value: 1, max: 1, temp: 0 } },
    system: { traits: { size: 'tiny' }, details: { cr: 0, type: { value: 'beast', label: 'Beast' }, alignment: 'Unaligned' }, attributes: { movement: { walk: 5, fly: 60, units: 'ft' }, init: { total: 1 } } },
  },
})
const arena = await activeScene('arena')
// The scene dnd5e's summoning reads as the Gamemaster's (summon.mjs's canvas.scene).
globalThis.canvas ??= {}
canvas.scene ??= arena
const thorinToken = await place(arena, thorin, { id: 'tok-thorin', actorLink: true, tell: false })
// Since v0.59 (item 132): Gorrak, an orc no player owns, whom Polymorph transforms, on the arena; what
// dnd5e's transformInto is asked of him, as the module only ever asks it through dnd5e or Midi-QOL.
const gorrak = companion('gorrak', 'Gorrak', { owners: [], linked: true, ac: 13, npc: { spec: { hp: { value: 15, max: 15, temp: 0 } } } })
const gorrakToken = await place(arena, gorrak, { id: 'tok-gorrak', actorLink: true, tell: false })
const transformed = []
gorrak.transformInto = async source => {
  transformed.push(source?.name ?? null)
  return []
}
W.gm.targets = new Set()
await startModule({ campaigns: [{ id: 'camp-ash', title: TITLE, characters: ['thorin'], groups: [], rolls: true, attacks: true, prompts: true, summonPacks: ['pool.beasts'] }], secrets: { 'camp-ash': SECRET } })
await settled()

// ---- What's posted, kept and made ----
const hello = () => postsOf('bridge.hello').at(-1)
const requests = () => Number(sql(`select count(*) from roll_request where "campaignId" = '${A}'`))
const rollRow = id => JSON.parse(sql(`select row_to_json(r)::text from (select id, kind, status, "actorId", payload, result from roll_request where id = '${id}') r`) || 'null')
const rowsSince = count => JSON.parse(sql(`select coalesce(json_agg(r order by r."createdAt")::text, '[]') from (select id, kind, status, "actorId", payload, "createdAt" from roll_request where "campaignId" = '${A}' order by "createdAt" offset ${count}) r`))
const useCard = id => W.messages.contents.find(m => m.flags?.['sending-stone']?.use === id)
/**
 * A card, drawn as the Gamemaster's client draws it, with jsdom's document as the page's, as
 * cookbook-e2e draws one; the module's line drawn on it among dnd5e's hooks.
 */
async function drawn(message) {
  const dom = new JSDOM('')
  const held = { document: globalThis.document, HTMLElement: globalThis.HTMLElement }
  Object.assign(globalThis, { document: dom.window.document, HTMLElement: dom.window.HTMLElement })
  try {
    return await renderCard(message)
  } finally {
    Object.assign(globalThis, held)
  }
}
const linesOf = html => [...html.querySelectorAll('.sending-stone-summon-choice')].map(line => line.textContent)
const slots = () => Object.fromEntries(Object.entries(thorin.system.spells).filter(([, pool]) => pool.max).map(([key, pool]) => [key, pool.value]))
const paced = () => until(() => Number(sql(`select count(*) from roll_request where "campaignId" = '${A}' and "createdAt" > now() - interval '1 minute'`)) < 15, 'room under the rate limit', 70_000)
/** Send what a tap uses or rolls, and wait until the game has made it, or refused it. */
async function sent(tap, what) {
  await paced()
  const before = requests()
  await tap()
  await until(() => requests() > before, `${what} to be sent`, 30_000)
  const request = rowsSince(before)[0]
  await until(() => ['done', 'failed'].includes(rollRow(request.id).status), `${what} to be made`, 30_000)
  return { request, made: rollRow(request.id) }
}

sql(`insert into "character" (id, name, "gameUrl", "campaignTitle", "campaignId", "actorId", "userId", "updatedAt")
  values ('sheet-thorin', 'Thorin', '${GAME}', '${TITLE}', '${A}', 'thorin', 'e2e-user', now())`)
const alice = await browse({ device: { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 }, path: '/characters/sheet-thorin', toasts: false })
await alice.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })

/** The button that casts or uses an item, by its exact name. */
const button = (who, name) => who.page.getByRole('button', { name, exact: true }).first()
const pickerOf = (who, name) => who.page.getByRole('dialog', { name })
/**
 * A row of the picker's chips, by its legend: each chip's accessible name, whether it's chosen, and its text.
 * Changed on purpose (item 123): each row is a radio group.
 */
const chips = (picker, legend) => picker.getByRole('radiogroup', { name: legend, exact: true }).getByRole('radio')
  .evaluateAll(all => all.map(chip => [chip.getAttribute('aria-label'), chip.getAttribute('aria-checked'), chip.textContent.trim()]))
const status = who => who.page.getByRole('region', { name: 'Your rolls' }).getByRole('status')
const trayShows = async (who, text) => {
  await status(who).getByText(text, { exact: false }).first().waitFor({ timeout: 20_000 })
  return (await status(who).textContent()).trim()
}
const switcher = who => who.page.getByRole('tablist', { name: 'Character and companions' })
const tabOf = (who, key) => who.page.locator(`#creature-tab-${key}`)
const panelOf = (who, key) => who.page.locator(`#creature-panel-${key}`)
const describedAs = (who, key) => tabOf(who, key).evaluate(tab => document.getElementById(tab.getAttribute('aria-describedby'))?.textContent ?? null)
const summonRequests = () => Number(sql(`select count(*) from roll_request where "campaignId" = '${A}' and payload::jsonb ? 'summon'`))
const PLAIN = !MIDI && !DND5E6
/** Conjure Animals as part 4 casts it, at the 5th as its Challenge Rating 2: its request's id. */
let conjuredId = null
/** The tray, where what was cast at the table is said. */
const tray = who => who.page.getByRole('region', { name: 'Your rolls' })
/** dnd5e's dialog that a card's Summon button opens, once it's drawn, and the promise of its end. */
async function dialogFrom(card, html) {
  const opened = screen.summonDialogs.length
  const done = clickSummon(card, html)
  await until(() => (screen.summonDialogs.length > opened) && (screen.summonDialogs.at(-1).renders > 0), 'dnd5e\'s summoning dialog', 10_000)
  const dialog = screen.summonDialogs.at(-1)
  return { dialog, done, field: name => [...dialog.form.elements].find(element => element.name === name)?.value ?? null }
}
/**
 * A card as the Gamemaster's Foundry draws it, its line in the module's stylesheet, shot at 390 and
 * 1280 in a page of its own: the line is Foundry's, not the app's, so it has no theme of its own.
 */
async function shootCard(who, name, html) {
  if (!SHOTS) return
  const css = readFileSync(`${MODULE}/styles/sending-stone.css`, 'utf8')
  for (const width of [390, 1280]) {
    const page = await who.view.newPage()
    await page.setViewportSize({ width, height: 400 })
    await page.setContent(`<style>${css} body { font-family: sans-serif; margin: 8px } .chat-message { max-width: 300px; border: 1px solid #999; padding: 4px; list-style: none }</style><ol>${html.outerHTML}</ol>`)
    await page.screenshot({ path: `${SHOTS}/${name}-${width}.png` })
    await page.close()
  }
}

// =================================================================================================
// 1. The hello
// =================================================================================================
part('1. the hello')
{
  const { data } = hello()
  const answer = JSON.parse(hello().body ?? '{}')
  // Changed on purpose (item 130): the app answers summons: 2, its sheets' summonings by Challenge
  // Rating choosable, and module 0.58.0 lists their creatures (`summonCreatures`, after
  // endEnchantment); module 0.57.0 lists none.
  if (CASTS) {
    // Changed on purpose (item 121): from module 0.56.0, moreTargets follows summons, last.
    // Changed on purpose (item 132): from module 0.59.0, transforms, true, follows it, last; and the
    // app answers transforms: 1, whichever module.
    // Changed on purpose (module 0.61.0, item 135): gmCreatures, true, follows transforms, last, in
    // the current module; the older ones a SKEW run names have neither.
    // Changed on purpose (module 0.61.0, item 174): asIsTargets, true, follows gmCreatures, last, in
    // the current module too.
    // Changed on purpose (module 0.61.0, item 175): areaCheck, true, follows asIsTargets, last, in
    // the current module too.
    // Changed on purpose (module 0.64.0, item 203): heldUses, true, follows areaCheck, last, in the
    // current module too.
    // Changed on purpose (item 150): the app answers transforms: 2, whichever module.
    // Changed on purpose (batch 20): and inFoundry: 2 (item 174), featureSlots: 2 (item 144) and
    // heldAt: 1 (item 174, Q2), whichever module.
    // Changed on purpose (module 0.62.0, item 182): and inFoundry: 3, whichever module.
    // Changed on purpose (module 0.63.0, items 191 and 192): and heldAt: 2, whichever module.
    const keys = Object.keys(data.features.rolls)
    const kinds = data.features.rolls.kinds ?? []
    const listed = NEW ? kinds.indexOf('summonCreatures') === kinds.indexOf('endEnchantment') + 1 : !kinds.includes('summonCreatures')
    const last = TRANSFORMS ? ['summons', 'moreTargets', 'transforms', 'gmCreatures', 'asIsTargets', 'areaCheck', 'heldUses'] : ['summons', 'moreTargets']
    check(data.features?.rolls?.summons === true && same(keys.slice(-last.length), last)
      && (!TRANSFORMS || (data.features.rolls.transforms === true && data.features.rolls.gmCreatures === true && data.features.rolls.asIsTargets === true && data.features.rolls.areaCheck === true && data.features.rolls.heldUses === true))
      && listed && answer.features?.summons === 2 && answer.features?.transforms === 2
      && answer.features?.inFoundry === 3 && answer.features?.featureSlots === 2 && answer.features?.heldAt === 2,
      `the hello's rolls end with ${last.join(', ')}, ${NEW ? 'its kinds listing summonCreatures after endEnchantment' : 'module 0.57.0\'s kinds no summonCreatures'}, and the app answers summons: 2, transforms: 2, inFoundry: 3, featureSlots: 2 and heldAt: 2 (${JSON.stringify(keys.slice(-last.length))}; ${['summons', 'transforms', 'inFoundry', 'featureSlots', 'heldAt'].map(key => answer.features?.[key]).join(', ')})`)
  } else {
    check(!('summons' in (data.features?.rolls ?? {})) && answer.features?.summons === 2,
      `module 0.53.0's hello says nothing of summons, the app answering summons: 2 all the same (${answer.features?.summons})`)
  }
}

if (CASTS) {
  // ===============================================================================================
  // 2. Find Familiar cast as an Owl, Fey
  // ===============================================================================================
  part('2. find familiar')
  await alice.tab('Spells')
  const cast = button(alice, 'Cast Find Familiar')
  await cast.waitFor({ timeout: 20_000 })
  const row = cast.locator('xpath=ancestor::li[1]')
  check(!/Used in Foundry/.test(await row.textContent()), 'Find Familiar on the Spells tab has Cast, and isn\'t "Used in Foundry"')
  await cast.click()
  const picker = pickerOf(alice, 'Find Familiar')
  await picker.waitFor({ timeout: 10_000 })
  const line = 'Your Gamemaster places it in Foundry from the card.'
  check(same(await chips(picker, 'Creature'), [['Bat', 'true', 'Bat'], ['Cat', 'false', 'Cat'], ['Owl', 'false', 'Owl']])
    && same((await chips(picker, 'Type')).map(([name, chosen]) => [name, chosen]), [['Celestial', 'true'], ['Fey', 'false'], ['Fiend', 'false']])
    && await picker.getByRole('radiogroup', { name: 'Size', exact: true }).count() === 0
    && await picker.getByText(line, { exact: true }).count() === 1,
    `its picker: Creature Bat, Cat, Owl; Type Celestial, Fey, Fiend; no Size; and "${line}"`)
  await picker.getByRole('radio', { name: 'Owl', exact: true }).click()
  await picker.getByRole('radio', { name: 'Fey', exact: true }).click()
  if (PLAIN) await shootBoth(alice, 'summons-familiar-picker', picker)
  const before = slots()
  const { request, made } = await sent(() => picker.getByRole('button', { name: 'Cast', exact: true }).click(), 'Find Familiar')
  check(request.kind === 'use' && sameJson(request.payload.summon, { profile: P.owl, type: 'fey' }) && same(request.payload.targets, []) && request.payload.slot === 'spell1'
    && !('self' in request.payload) && made.status === 'done',
    `sent as the Owl, Fey, at no one, with a 1st-level slot, and made (${JSON.stringify(request.payload.summon)}, ${made.status})`)
  const said = await trayShows(alice, 'places the creature in Foundry')
  check(/Cast at the table · your Gamemaster places the creature in Foundry/.test(said), `the tray: "${said}"`)
  if (PLAIN) await shootBoth(alice, 'summons-tray', tray(alice))
  await alice.page.getByText('3 of 4 spell slots left').first().waitFor({ timeout: 20_000 })
  check(slots().spell1 === before.spell1 - 1, `a 1st-level slot spent in the game, and the sheet says 3 of 4 left (${slots().spell1})`)
  const owlCard = useCard(request.id)
  const html = await drawn(owlCard)
  check(same(linesOf(html), ['Chosen on Sending Stone: Owl (Fey)']) && !!html.querySelector('[data-action="placeSummons"]'),
    `its card has dnd5e's Summon button and the line "${linesOf(html)[0]}"`)
  if (PLAIN) await shootCard(alice, 'summons-card-line', html)

  // ===============================================================================================
  // 3. The Gamemaster places it
  // ===============================================================================================
  part('3. the gamemaster places it')
  const opened = screen.summonDialogs.length
  const done = clickSummon(owlCard, html)
  await until(() => (screen.summonDialogs.length > opened) && (screen.summonDialogs.at(-1).renders > 0), 'dnd5e\'s summoning dialog', 10_000)
  const dialog = screen.summonDialogs.at(-1)
  const field = name => [...dialog.form.elements].find(element => element.name === name)?.value ?? null
  check(field('summons.profile') === P.owl && field('summons.creatureType') === 'fey',
    `the card's Summon button opens dnd5e's dialog with the Owl and Fey chosen (${field('summons.profile')}, ${field('summons.creatureType')})`)
  await dialog.use()
  await done
  const placedAs = screen.placed.at(-1)
  check(placedAs?.profile === P.owl && placedAs.creatureType === 'fey' && placedAs.item === 'findFamiliar', `dnd5e places the Owl, Fey (${JSON.stringify(placedAs)})`)
  // The token dnd5e's placeSummons would make: the Owl, summoned by Thorin with Find Familiar.
  await summoned(arena, owl, thorin, 'findFamiliar', { id: 'owl1', name: 'Owl', activity: 'ffSummon' })
  const OWL = 'arena-owl1'
  await switcher(alice).waitFor({ timeout: 30_000 })
  await tabOf(alice, OWL).waitFor({ timeout: 30_000 })
  check(await describedAs(alice, OWL) === 'Summoned by Thorin with Find Familiar', `an Owl tab: "${await describedAs(alice, OWL)}"`)
  await tabOf(alice, OWL).click()
  const perception = panelOf(alice, OWL).getByRole('button', { name: /^Perception/ }).first()
  await perception.waitFor({ timeout: 20_000 })
  const rolled = await sent(() => perception.click(), "the Owl's Perception")
  check(rolled.request.kind === 'skill' && rolled.request.actorId === OWL && rolled.made.status === 'done', `its Perception rolled and made (${rolled.made.status})`)
  await tabOf(alice, 'self').click()

  // ===============================================================================================
  // 4. Summon Beast and Conjure Animals
  // ===============================================================================================
  part('4. summon beast and conjure animals')
  await alice.tab('Spells')
  await button(alice, 'Cast Summon Beast').click()
  let beast = pickerOf(alice, 'Summon Beast')
  await beast.waitFor({ timeout: 10_000 })
  const atSecond = (await chips(beast, 'Creature')).map(([name]) => name)
  await beast.getByRole('radio', { name: '3rd Level, 3 slots left', exact: true }).click()
  const atThird = (await chips(beast, 'Creature')).map(([name]) => name)
  check(same(atSecond, ['Land', 'Sea']) && same(atThird, ['Land', 'Sea', 'Air']), `Summon Beast: ${atSecond.join(', ')} at the 2nd; ${atThird.join(', ')} at the 3rd`)
  await beast.getByRole('radio', { name: 'Air', exact: true }).click()
  // The 2nd again, where there's no Air: Land chosen in its place, and Cast still there to press.
  await beast.getByRole('radio', { name: '2nd Level, 3 slots left', exact: true }).click()
  const backAtSecond = (await chips(beast, 'Creature')).map(([name, chosen]) => [name, chosen])
  check(same(backAtSecond, [['Land', 'true'], ['Sea', 'false']]) && await beast.getByRole('button', { name: 'Cast', exact: true }).isEnabled(),
    `Air chosen, then the 2nd: ${JSON.stringify(backAtSecond)}, Cast enabled`)
  if (PLAIN) await shootBoth(alice, 'summons-beast-level-changed', beast)
  await beast.getByRole('radio', { name: '3rd Level, 3 slots left', exact: true }).click()
  await beast.getByRole('radio', { name: 'Air', exact: true }).click()
  const air = await sent(() => beast.getByRole('button', { name: 'Cast', exact: true }).click(), 'Summon Beast')
  check(sameJson(air.request.payload.summon, { profile: P.air }) && air.request.payload.slot === 'spell3' && air.made.status === 'done',
    `cast at the 3rd as the Air spirit (${JSON.stringify(air.request.payload.summon)})`)
  await until(() => [...thorin.concentration.items].some(item => item.id === 'summonBeast'), 'concentration on Summon Beast')
  await alice.tab('Character')
  const conditions = alice.page.getByRole('list', { name: 'Conditions' })
  await conditions.getByRole('button', { name: /Concentrating/ }).filter({ hasText: 'Summon Beast' }).waitFor({ timeout: 20_000 })
  check(true, `concentration begun, and the sheet says so: "${(await conditions.textContent()).trim()}"`)
  await alice.tab('Spells')
  await button(alice, 'Cast Conjure Animals').click()
  const animals = pickerOf(alice, 'Conjure Animals')
  await animals.waitFor({ timeout: 10_000 })
  const cr = n => `Challenge Rating of ${n} or lower`
  // Changed on purpose (item 130): from module 0.58.0, its bands in a row of their own, "How many",
  // and its creature in the Creature row after it, the Gamemaster's to choose until Choose… is
  // pressed; with module 0.57.0, its bands as its Creature row, as before, and no Choose….
  const legends = await animals.locator('legend').allTextContents()
  const chooser = animals.getByRole('button', { name: 'Choose a creature', exact: true })
  check(NEW
    ? legends.indexOf('Creature') === legends.indexOf('How many') + 1 && await chooser.count() === 1
      && await animals.getByRole('group', { name: 'Creature', exact: true }).getByText('Your Gamemaster chooses in Foundry.', { exact: true }).count() === 1
    : legends.includes('Creature') && !legends.includes('How many') && await chooser.count() === 0,
  NEW ? `Conjure Animals' rows: How many, then Creature, "Your Gamemaster chooses in Foundry." and Choose… (${legends.join(', ')})`
    : `with module 0.57.0 Conjure Animals' bands are its Creature row, and there's no Choose… (${legends.join(', ')})`)
  const third = (await chips(animals, BAND)).map(([, , text]) => text)
  await animals.getByRole('radio', { name: '5th Level, 2 slots left', exact: true }).click()
  const fifth = await chips(animals, BAND)
  check(same(third, [`1 × ${cr(2)}`, `2 × ${cr(1)}`, `4 × ${cr('½')}`, `8 × ${cr('¼')}`])
    && same(fifth.map(([, , text]) => text), [`2 × ${cr(2)}`, `4 × ${cr(1)}`, `8 × ${cr('½')}`, `16 × ${cr('¼')}`])
    && fifth[1][0] === `${cr(1)}, 4 of them`,
    `Conjure Animals as dnd5e labels it: "${third[1]}" at the 3rd, "${fifth[1][2]}" at the 5th, told "${fifth[1][0]}"`)
  if (PLAIN) await shootBoth(alice, 'summons-conjure-picker', animals)
  // Cast at the 5th as its Challenge Rating 2, two beasts there: the tray says the Gamemaster
  // places the creatures, and the card names the band.
  await animals.getByRole('radio', { name: `${cr(2)}, 2 of them`, exact: true }).click()
  const conjured = await sent(() => animals.getByRole('button', { name: 'Cast', exact: true }).click(), 'Conjure Animals')
  const conjuredTray = await trayShows(alice, 'places the creatures in Foundry')
  check(sameJson(conjured.request.payload.summon, { profile: P.cr2 }) && conjured.request.payload.slot === 'spell5' && conjured.made.status === 'done'
    && /Cast at the table · your Gamemaster places the creatures in Foundry/.test(conjuredTray),
    `cast at the 5th as its Challenge Rating 2 (${JSON.stringify(conjured.request.payload.summon)}): "${conjuredTray}"`)
  const conjuredCard = await drawn(useCard(conjured.request.id))
  check(same(linesOf(conjuredCard), [`Chosen on Sending Stone: 2 × ${cr(2)}`]), `its card: "${linesOf(conjuredCard)[0]}"`)
  conjuredId = conjured.request.id

  // Summon Air Spirit: its one spirit, Medium or Large.
  await button(alice, 'Cast Summon Air Spirit').click()
  const spirit = pickerOf(alice, 'Summon Air Spirit')
  await spirit.waitFor({ timeout: 10_000 })
  const sizes = (await chips(spirit, 'Size')).map(([name, chosen]) => [name, chosen])
  check(await spirit.getByRole('radiogroup', { name: 'Creature', exact: true }).count() === 0 && await spirit.getByRole('radiogroup', { name: 'Type', exact: true }).count() === 0
    && same(sizes, [['Medium', 'true'], ['Large', 'false']]),
    `Summon Air Spirit's picker: no Creature or Type, Size ${JSON.stringify(sizes)}`)
  await spirit.getByRole('radio', { name: 'Large', exact: true }).click()
  if (PLAIN) await shootBoth(alice, 'summons-size-picker', spirit)
  const large = await sent(() => spirit.getByRole('button', { name: 'Cast', exact: true }).click(), 'Summon Air Spirit')
  check(sameJson(large.request.payload.summon, { profile: P.spirit, size: 'lg' }) && large.made.status === 'done',
    `cast as the Air Spirit, Large (${JSON.stringify(large.request.payload.summon)})`)
  const largeHtml = await drawn(useCard(large.request.id))
  check(same(linesOf(largeHtml), ['Chosen on Sending Stone: Air Spirit (Large)']), `its card: "${linesOf(largeHtml)[0]}"`)
  const largeDialog = await dialogFrom(useCard(large.request.id), largeHtml)
  check(largeDialog.field('summons.creatureSize') === 'lg' && largeDialog.dialog.config.summons.creatureSize === 'lg',
    `its Summon button opens dnd5e's dialog with Large chosen (${largeDialog.field('summons.creatureSize')})`)
  await largeDialog.dialog.use()
  await largeDialog.done

  // ===============================================================================================
  // 5. Pack of Wolves
  // ===============================================================================================
  part('5. pack of wolves')
  await alice.tab('Features')
  const wolves = button(alice, 'Use Pack of Wolves')
  await wolves.waitFor({ timeout: 20_000 })
  const pack = await sent(() => wolves.click(), 'Pack of Wolves')
  check(await alice.page.getByRole('dialog').count() === 0 && sameJson(pack.request.payload.summon, { profile: P.wolves }) && pack.made.status === 'done',
    `used at once, nothing asked, with its one creature (${JSON.stringify(pack.request.payload.summon)})`)
  const packTray = await trayShows(alice, 'places the creatures in Foundry')
  check(/Used at the table · your Gamemaster places the creatures in Foundry/.test(packTray), `the tray: "${packTray}"`)
  check(same(linesOf(await drawn(useCard(pack.request.id))), []), 'its card, which dnd5e asks nothing on, has no line')

  // ===============================================================================================
  // 6. The Gamemaster's seat
  // ===============================================================================================
  part('6. the gamemaster casts it')
  const gm = await browse({ width: 1280, height: 900, path: `/campaigns/${A}/characters/thorin`, toasts: false })
  await gm.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })
  await gm.tab('Spells')
  await button(gm, 'Cast Find Familiar').click()
  const gmPicker = pickerOf(gm, 'Find Familiar')
  await gmPicker.waitFor({ timeout: 10_000 })
  check(await gmPicker.getByText('You place it in Foundry from the card.', { exact: true }).count() === 1, 'at the Gamemaster\'s seat: "You place it in Foundry from the card."')
  const gmCast = await sent(() => gmPicker.getByRole('button', { name: 'Cast', exact: true }).click(), 'Find Familiar from the Gamemaster\'s seat')
  const gmTray = await trayShows(gm, 'place the creature in Foundry')
  check(gmCast.made.status === 'done' && sameJson(gmCast.request.payload.summon, { profile: P.bat, type: 'celestial' }) && /Cast at the table · you place the creature in Foundry/.test(gmTray),
    `cast for Thorin as the Bat, Celestial: "${gmTray}"`)
  await gm.view.close()

  // ===============================================================================================
  // 7. The keyboard and the layout at 390
  // ===============================================================================================
  part('7. keyboard and layout')
  const phone = await browse({ device: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, path: '/characters/sheet-thorin', toasts: false })
  await phone.page.getByRole('navigation', { name: 'Table' }).waitFor({ timeout: 20_000 })
  await phone.character()
  await phone.tab('Spells')
  const phoneCast = button(phone, 'Cast Find Familiar')
  await phoneCast.focus()
  await phone.page.keyboard.press('Enter')
  const phonePicker = pickerOf(phone, 'Find Familiar')
  await phonePicker.waitFor({ timeout: 10_000 })
  await focusInside(phonePicker)
  const inside = await phonePicker.evaluate(el => el.contains(document.activeElement))
  const order = []
  for (let i = 0; i < 16; i++) {
    const at = await phone.page.evaluate(() => document.activeElement?.getAttribute('aria-label') || document.activeElement?.textContent?.trim() || '')
    order.push(at)
    if (at === 'Cast') break
    await phone.page.keyboard.press('Tab')
  }
  // Changed on purpose (item 123): each row of chips is one Tab stop, on its chosen chip, so Tab
  // reaches Bat, the chosen Creature, then Celestial, the chosen Type, then Cast, and no other chip.
  const wanted = ['Bat', 'Celestial', 'Cast']
  const reached = order.filter(name => ['Bat', 'Cat', 'Owl', 'Celestial', 'Fey', 'Fiend', 'Cast'].includes(name))
  check(inside && same(reached, wanted), `focus inside the picker as it opens; Tab reaches Bat, the chosen Creature, then Celestial, the chosen Type, then Cast, one stop a row (${JSON.stringify(order)})`)
  const fits = await phonePicker.evaluate(el => [...el.querySelectorAll('fieldset')].every(set => set.scrollWidth <= set.clientWidth))
  check(fits && await sideways(phone.page) === 0, 'at 390 the chips wrap inside the picker, and nothing scrolls sideways')
  if (PLAIN) await shootBoth(phone, 'summons-familiar-picker', phonePicker)
  // The arrows choose along the row, with focus, wrapping (item 123).
  {
    const creature = name => phonePicker.getByRole('radio', { name, exact: true })
    const focusedOn = () => phone.page.evaluate(() => document.activeElement?.getAttribute('aria-label'))
    const step = async (key, name) => {
      await phone.page.keyboard.press(key)
      return { focus: await focusedOn(), checked: await creature(name).getAttribute('aria-checked') }
    }
    await creature('Bat').focus()
    const right = await step('ArrowRight', 'Cat')
    const left = await step('ArrowLeft', 'Bat')
    const wrapped = await step('ArrowLeft', 'Owl')
    check(same([right, left, wrapped], [{ focus: 'Cat', checked: 'true' }, { focus: 'Bat', checked: 'true' }, { focus: 'Owl', checked: 'true' }]),
      `Right on Bat chooses Cat, focus with it; Left goes back to Bat, and Left again wraps to Owl (${JSON.stringify({ right, left, wrapped })})`)
  }
  await phone.page.keyboard.press('Escape')
  await phonePicker.waitFor({ state: 'hidden', timeout: 10_000 })
  await button(phone, 'Cast Find Familiar (all fourteen)').click()
  const fourteen = pickerOf(phone, 'Find Familiar (all fourteen)')
  await fourteen.waitFor({ timeout: 10_000 })
  const listed = await fourteen.getByRole('radiogroup', { name: 'Creature' }).getByRole('radio').allTextContents()
  check(same(listed.map(text => text.trim()), FOURTEEN) && await sideways(phone.page) === 0,
    `dnd5e's fourteen creatures listed one under another at 390, nothing sideways (${listed.length})`)
  if (PLAIN) await shootBoth(phone, 'summons-fourteen-picker', fourteen)
  await phone.page.keyboard.press('Escape')
  await fourteen.waitFor({ state: 'hidden', timeout: 10_000 })
  // Conjure Animals at the 5th, its longest chip "16 × Challenge Rating of ¼ or lower": each whole.
  await button(phone, 'Cast Conjure Animals').click()
  const phoneAnimals = pickerOf(phone, 'Conjure Animals')
  await phoneAnimals.waitFor({ timeout: 10_000 })
  await phoneAnimals.getByRole('radio', { name: /^5th Level/ }).click()
  const whole = await phoneAnimals.getByRole('radiogroup', { name: BAND, exact: true }).getByRole('radio')
    .evaluateAll(all => all.map(chip => [chip.textContent.trim(), [chip, ...chip.querySelectorAll('*')].every(el => el.scrollWidth <= el.clientWidth + 1)]))
  check(whole.length === 4 && whole.every(([, fits]) => fits) && await sideways(phone.page) === 0,
    `at 390 Conjure Animals' chips at the 5th read whole, nothing sideways (${whole.map(([text]) => text).join('; ')})`)
  if (PLAIN) await shootBoth(phone, 'summons-conjure-picker', phoneAnimals)
  await phone.page.keyboard.press('Escape')
  await phoneAnimals.waitFor({ state: 'hidden', timeout: 10_000 })
  // A cast at 390: the tray's line.
  await button(phone, 'Cast Find Familiar').click()
  const phoneFamiliar = pickerOf(phone, 'Find Familiar')
  await phoneFamiliar.waitFor({ timeout: 10_000 })
  await phoneFamiliar.getByRole('radio', { name: 'Cat', exact: true }).click()
  const castAt390 = await sent(() => phoneFamiliar.getByRole('button', { name: 'Cast', exact: true }).click(), 'Find Familiar at 390')
  const phoneTray = await trayShows(phone, 'places the creature in Foundry')
  // The tray's line wraps inside it: nothing in it reaches past its edge.
  const trayFits = await tray(phone).evaluate(el => el.scrollWidth <= el.clientWidth + 1)
  check(castAt390.made.status === 'done' && /Cast at the table · your Gamemaster places the creature in Foundry/.test(phoneTray) && trayFits && await sideways(phone.page) === 0,
    `at 390 the tray: "${phoneTray}", its line wrapping inside it, nothing sideways`)
  if (PLAIN) await shootBoth(phone, 'summons-tray', tray(phone))
  await phone.view.close()
} else {
  // ===============================================================================================
  // 2. Module 0.53.0
  // ===============================================================================================
  part('2. module 0.53.0')
  await alice.tab('Spells')
  await alice.page.getByRole('tabpanel').getByText('Find Familiar', { exact: true }).first().waitFor({ timeout: 20_000 })
  check(await button(alice, 'Cast Find Familiar').count() === 0, 'with module 0.53.0 Find Familiar has no Cast: it\'s cast in Foundry, as before')
  await alice.tab('Features')
  await alice.page.getByRole('tabpanel').getByText('Pack of Wolves', { exact: true }).first().waitFor({ timeout: 20_000 })
  check(await button(alice, 'Use Pack of Wolves').count() === 0 && summonRequests() === 0, 'nor Pack of Wolves a Use chip; and no request names a summon')
}

// =================================================================================================
// 8. A summoning whose creature isn't in Foundry (v0.58, ROADMAP item 129)
// =================================================================================================
// From module 0.58.0, to an app that reads them, the 2024 Conjure Animals, its Spectral Animals found
// nowhere, has Cast, its row saying, since v0.61 (item 174, Q12), "Gamemaster finishes": cast at the
// 4th, its picker asking only the level and saying the Gamemaster finishes it from the card, a
// 4th-level slot spent, its card posted, nothing placed, the tray saying the Gamemaster finishes it
// from its card in Foundry, and at the Gamemaster's seat that they do, in their own words. Since
// v0.61 (Q2, 8b), its save as Thorin concentrates on it: used at the 4th, spending nothing, and
// (item 181) its damage on its own rolled at the 4th, spending nothing. With module 0.53.0 or 0.57.0
// it's Foundry's, its row saying so, with no Cast.
part('8. a summoning whose creature is lost')
{
  await alice.tab('Spells')
  await alice.page.getByRole('tabpanel').getByText('Conjure Animals (2024)', { exact: true }).first().waitFor({ timeout: 20_000 })
  const lostCast = button(alice, 'Cast Conjure Animals (2024)')
  if (NEW) {
    await lostCast.waitFor({ timeout: 20_000 })
    const row = lostCast.locator('xpath=ancestor::li[1]')
    // Changed on purpose (item 174, Q12): who finishes it, where it said "No creature in Foundry".
    check(/Gamemaster finishes/.test(await row.textContent()) && !/Used in Foundry/.test(await row.textContent()),
      `the 2024 Conjure Animals has Cast, its row saying "Gamemaster finishes" (${(await row.textContent()).replace(/\s+/g, ' ')})`)
    await lostCast.click()
    const picker = pickerOf(alice, 'Conjure Animals (2024)')
    await picker.waitFor({ timeout: 10_000 })
    check(await picker.getByRole('radiogroup', { name: 'Creature', exact: true }).count() === 0 && await picker.getByRole('checkbox').count() === 0,
      'its picker asks only the level: no creature, no one to target')
    // New (item 174, Q12): who finishes it, above its button, where it said who places it.
    const finishes = await picker.getByText('Your Gamemaster finishes it in Foundry from the card.', { exact: true }).count()
    const places = await picker.getByText(/places it in Foundry/).count()
    check(finishes === 1 && places === 0,
      `above its Cast: "Your Gamemaster finishes it in Foundry from the card.", nothing of placing it (${finishes}, ${places})`)
    await picker.getByRole('radio', { name: /^4th Level/ }).click()
    if (PLAIN) await shootBoth(alice, 'summons-lost-picker', picker)
    const before = slots()
    const placedBefore = screen.placed.length
    const { request, made } = await sent(() => picker.getByRole('button', { name: /^Cast/ }).last().click(), 'the 2024 Conjure Animals')
    check(request.kind === 'use' && request.payload.slot === 'spell4' && !('summon' in request.payload) && same(request.payload.targets, [])
      && made.status === 'done' && made.result?.use?.type === 'summon' && slots().spell4 === before.spell4 - 1
      && !!useCard(request.id) && screen.placed.length === placedBefore,
      `cast at the 4th, nothing chosen: a 4th-level slot spent, its card posted, nothing placed (${JSON.stringify(request.payload)}, ${made.status})`)
    // Changed on purpose (item 174, Q12): the Gamemaster finishes it from its card.
    const said = await trayShows(alice, 'finishes it from its card')
    check(/Cast at the table · your Gamemaster finishes it from its card in Foundry/.test(said), `the tray: "${said}"`)
    if (PLAIN) await shootBoth(alice, 'summons-lost-tray', tray(alice))

    // 8b. New (item 174, Q2): its save, as Thorin concentrates on the spell cast at the 4th, is used
    // at the 4th with no slot spent and no concentration begun again, its picker saying "As cast at
    // the 4th level · no slot spent" in place of the slot row. Out of an encounter, with no one to
    // pick and no slot to offer, it would ask nothing (`asks`, use-picker/utils.ts), its chip using
    // it at once: so it's opened in a fight with Gorrak, the page read afresh with it, used at no
    // one, and the fight ended after. With module 0.58.0, its picker's slot row, and a slot spent,
    // given back after.
    part('8b. a held part free')
    const concentrations = () => thorin.effects.filter(effect => effect.statuses?.has('concentrating')).map(effect => effect.id)
    /** The levels Thorin's sheet as last sent holds the 2024 Conjure Animals' save at (`heldAt`). */
    const heldAts = () => {
      const sheet = postsOf('character.updated').filter(post => post.data?.character?.id === 'thorin' && post.data.character.sheet).at(-1)?.data.character.sheet
      const found = []
      JSON.stringify(sheet ?? {}, (key, value) => {
        if (value?.activity?.id === 'caDexSave0000000') found.push(value.heldAt ?? null)
        return value
      })
      return found
    }
    const setSlots = values => thorin.update(Object.fromEntries(Object.entries(values).map(([key, left]) => [`system.spells.${key}.value`, left])))
    const saveChip = alice.page.getByRole('tabpanel').getByRole('button', { name: /^Conjure Animals \(2024\).*saving throw/ }).first()
    /** Its save's chip, its row opened where the chip isn't shown. */
    const showSave = async () => {
      if (!(await saveChip.isVisible())) await alice.page.getByRole('tabpanel').getByRole('button', { name: /^Conjure Animals \(2024\)/, expanded: false }).first().click()
      await saveChip.waitFor({ timeout: 10_000 })
    }
    await showSave()
    const savePicker = alice.page.getByRole('dialog', { name: /^Conjure Animals \(2024\)/ })
    const heldBefore = slots()
    const concentratingBefore = concentrations()
    let held
    const fights = () => sql(`select count(*) from combat where "campaignId" = '${A}'`)
    /** The spell's save kept beneath its name while it's held, its row closed. */
    const keeps = alice.page.getByRole('tabpanel').getByRole('list', { name: 'Conjure Animals (2024): its later rolls', exact: true })
    const heldWords = savePicker.getByText('As cast at the 4th level · no slot spent', { exact: true })
    /**
     * Thorin and Gorrak's fight, begun and told to the app; the page read afresh, so that its first
     * view holds the fight and the sheet with the save held, which its picker is opened from.
     * @returns what ends the fight.
     */
    const beginFight = async () => {
      const heldFight = combat('heldFight')
      const join = (id, actor, token, initiative) => combatant(heldFight, id, actor, { name: actor.name, initiative, token, tokenId: token.id })
      join('cbHeldThorin', thorin, thorinToken, 16)
      join('cbHeldGorrak', gorrak, gorrakToken, 12)
      heldFight.getCombatantsByActor = actor => heldFight.combatants.filter(each => each.actor?.id === actor.id)
      heldFight.started = true
      heldFight.round = 1
      heldFight.turn = 0
      const combatHad = Object.getOwnPropertyDescriptor(game, 'combat')
      Object.defineProperty(game, 'combat', { get: () => game.combats.get('heldFight'), configurable: true })
      await Hooks.callAll('createCombat', heldFight)
      await until(() => fights() === '1', 'the app to hear of the fight', 15_000)
      await alice.page.reload()
      await alice.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })
      await alice.tab('Spells')
      await keeps.waitFor({ timeout: 10_000 }).catch(() => {})
      return async () => {
        game.combats.delete('heldFight')
        await Hooks.callAll('deleteCombat', heldFight)
        if (combatHad) Object.defineProperty(game, 'combat', combatHad)
        else delete game.combat
        await until(() => fights() === '0', 'the fight to end in the app', 15_000)
      }
    }
    let endFight = async () => {}
    if (SKEW058) {
      await saveChip.click()
      await savePicker.waitFor({ timeout: 10_000 })
      const slotRow = await savePicker.getByRole('radiogroup', { name: 'Cast at', exact: true }).count()
      check(heldAts().every(level => level === null) && slotRow === 1,
        `with module 0.58.0 its save is held at no level and its picker has its slot row (${JSON.stringify(heldAts())}, ${slotRow})`)
      held = await sent(() => savePicker.getByRole('button', { name: /^(Use|Cast)\b/ }).last().click(), 'its save')
    } else {
      await until(() => heldAts().includes(4), 'its save held at the 4th', 20_000).catch(() => {})
      endFight = await beginFight()
      // New (item 192): while he concentrates on the spell its row keeps the save beneath its name.
      const closed = await alice.page.getByRole('tabpanel').getByRole('button', { name: /^Conjure Animals \(2024\)/, expanded: false }).count()
      check(closed === 1 && await keeps.getByRole('listitem').count() === 1 && await keeps.getByRole('button', { name: /saving throw/ }).count() === 1,
        `read afresh, the spell's row keeps its save beneath its name, though closed (${closed}, ${JSON.stringify(await keeps.getByRole('listitem').allTextContents())})`)
      if (PLAIN) await shootBoth(alice, 'summons-held-kept', keeps)
      await showSave()
      await saveChip.click()
      await savePicker.waitFor({ timeout: 10_000 })
      const heldSaid = await heldWords.waitFor({ timeout: 15_000 }).then(() => true, () => false)
      const slotRow = await savePicker.getByRole('radiogroup').count()
      const listed = await savePicker.getByRole('checkbox').allTextContents()
      const pickerSaid = heldSaid ? undefined : await savePicker.innerText()
      check(heldAts().includes(4) && heldSaid && slotRow === 0 && listed.length > 0,
        `its save is held at the 4th, as Thorin's sheet says (${JSON.stringify(heldAts())}): in the fight its picker lists ${JSON.stringify(listed)} and says "As cast at the 4th level · no slot spent" in place of the slot row (chip rows ${slotRow}${pickerSaid ? `; ${JSON.stringify(pickerSaid)}` : ''})`)
      if (PLAIN) await shootBoth(alice, 'summons-held-picker', savePicker)
      held = await sent(() => savePicker.getByRole('button', { name: /^(Use|Cast)\b/ }).last().click(), 'its save, held')
    }
    // Its damage, where it follows, made before the next request is read.
    const followUps = () => JSON.parse(sql(`select coalesce(json_agg(status)::text, '[]') from roll_request where "useId" = '${held.request.id}'`))
    await until(() => followUps().length > 0 && followUps().every(state => ['done', 'failed'].includes(state)), 'its damage to follow', 15_000).catch(() => {})
    const spent = Object.values(heldBefore).reduce((sum, left) => sum + left, 0) - Object.values(slots()).reduce((sum, left) => sum + left, 0)
    if (SKEW058) {
      check(held.made.status === 'done' && held.made.result?.use?.type === 'save' && spent === 1,
        `with module 0.58.0 its save is used with a slot spent (${JSON.stringify(heldBefore)} to ${JSON.stringify(slots())}, ${held.made.status})`)
      // Given back, so that the parts after it find his slots as before.
      await setSlots(heldBefore)
    } else {
      check(same(held.request.payload.targets, []) && held.made.status === 'done' && held.made.result?.use?.type === 'save'
        && same(slots(), heldBefore) && same(concentrations(), concentratingBefore),
        `used at no one as a save, no slot spent and no concentration begun again (${JSON.stringify(held.request.payload)}; ${held.made.status}; slots ${JSON.stringify(heldBefore)} to ${JSON.stringify(slots())}; concentrating ${concentratingBefore.join(', ')} to ${concentrations().join(', ')}; damage ${followUps().join(', ') || 'none'})`)
    }
    await endFight()
    // New (item 181): its damage on its own, Thorin still concentrating on the spell cast at the
    // 4th, its 3d8 and a d8 a level above the 3rd. From module 0.61.0 it's rolled at the level held:
    // with "Damage on its own" on, its chip asks nothing (no slot to choose, nothing it spends), and
    // the game rolls the 4th's 4d8, its card naming the 4th, no slot spent, Thorin's concentration
    // the same one. With module 0.58.0, its picker's slot chips, rolled at the one preset with
    // nothing spent. Alice's d8s fixed at sixes; the switch off again after.
    {
      const settings = alice.page.getByRole('dialog', { name: 'Settings' })
      const aloneSwitch = settings.getByRole('switch', { name: 'Damage on its own', exact: true })
      const setAlone = async on => {
        await alice.page.getByRole('button', { name: 'Settings', exact: true }).first().click()
        await aloneSwitch.waitFor({ timeout: 15_000 })
        if ((await aloneSwitch.isChecked()) !== on) await aloneSwitch.locator('xpath=ancestor::label[1]').click()
        await until(async () => (await aloneSwitch.isChecked()) === on, `"Damage on its own" ${on ? 'on' : 'off'}`, 5_000)
        await alice.page.keyboard.press('Escape')
        await settings.waitFor({ state: 'detached' })
      }
      await setAlone(true)
      await showSave()
      const damageChip = alice.page.getByRole('tabpanel').getByRole('button', { name: /^Conjure Animals \(2024\).* damage, .*, goes to the table on its own$/ }).first()
      const chipShown = await damageChip.waitFor({ timeout: 15_000 }).then(() => true, () => false)
      if (!chipShown) {
        const rowButtons = await alice.page.getByRole('tabpanel').getByRole('button', { name: /^Conjure Animals \(2024\)/ })
          .evaluateAll(all => all.map(el => el.getAttribute('aria-label') ?? el.textContent.trim()))
        const plans = []
        JSON.stringify(postsOf('character.updated').filter(post => post.data?.character?.id === 'thorin' && post.data.character.sheet).at(-1)?.data.character.sheet ?? {}, (key, value) => {
          if (value?.activity?.id === 'caDexSave0000000') plans.push({ damage: value.damage, tableDamage: value.tableDamage ?? null, heldAt: value.heldAt ?? null })
          return value
        })
        throw new Error(`no damage chip going on its own: its row's buttons ${JSON.stringify(rowButtons)}; its sheet's ${JSON.stringify(plans).slice(0, 1500)}`)
      }
      const chipName = await damageChip.getAttribute('aria-label')
      // New (item 184): its chip's name holds its damage at the level held, the 4th's 4d8, as the
      // row's damage is from module 0.62.0; with module 0.58.0, the spell's own 3d8.
      const chipDice = SKEW058 ? '3d8' : '4d8'
      check(chipName?.endsWith(` damage, ${chipDice}, goes to the table on its own`),
        SKEW058 ? `with module 0.58.0 its chip's name holds the spell's own 3d8 ("${chipName}")` : `its chip's name holds the 4th's 4d8, its damage at the level held ("${chipName}")`)
      const slotsBefore = slots()
      const concentratingNow = concentrations()
      /** What the picker asked, if it opened: its rows of chips and its switch's words. */
      let asked = null
      await alice.page.evaluate(() => { globalThis.__random ??= Math.random; Math.random = () => (6 - 0.5) / 8 })
      const alone = await sent(async () => {
        await damageChip.click()
        if (!(await savePicker.waitFor({ timeout: 3_000 }).then(() => true, () => false))) return
        const rows = await savePicker.getByRole('radiogroup').evaluateAll(all => all.map(group => [group.getAttribute('aria-label') ?? group.querySelector('legend')?.textContent.trim(),
          [...group.querySelectorAll('[role=radio]')].map(chip => [chip.getAttribute('aria-label') ?? chip.textContent.trim(), chip.getAttribute('aria-checked')])]))
        const spend = savePicker.getByRole('switch')
        asked = { rows, spend: await spend.count() ? (await spend.locator('xpath=ancestor::label[1]').textContent()).trim() : null }
        if (await spend.count() && await spend.isChecked()) await spend.locator('xpath=ancestor::label[1]').click()
        await savePicker.getByRole('button', { name: 'Roll damage' }).click()
      }, 'its damage on its own').finally(() => alice.page.evaluate(() => { if (globalThis.__random) Math.random = globalThis.__random }))
      const card = W.messages.contents.find(message => message.flags?.['sending-stone']?.request === alone.request.id)
      const roll = card?.rolls?.[0]
      const chosen = card?.flags?.['sending-stone']?.chosen
      const said = alone.made.status === 'done' ? await trayShows(alice, 'on its own').catch(() => '') : ''
      const facts = `"${chipName}": ${JSON.stringify(alone.request.payload)}; ${alone.made.status}${alone.made.result?.reason ? ` ${alone.made.result.reason}` : ''}; ${roll?.formula} = ${roll?.total}, "${card?.flavor}", chosen ${JSON.stringify(chosen)}; asked ${JSON.stringify(asked)}; slots ${JSON.stringify(slotsBefore)} to ${JSON.stringify(slots())}; concentrating ${concentratingNow.join(', ')} to ${concentrations().join(', ')}; the tray "${said}"`
      if (SKEW058) {
        const levels = asked?.rows.find(([legend]) => legend === 'At level')?.[1] ?? []
        const preset = Number(/^(\d+)/.exec(levels.find(([, checked]) => checked === 'true')?.[0] ?? '')?.[1] ?? 0)
        check(alone.request.kind === 'itemDamage' && levels.length > 1 && preset >= 3 && alone.request.payload.slot === `spell${preset}` && !('consume' in alone.request.payload)
          && alone.made.status === 'done' && roll?.formula === `${preset}d8` && roll.total === 6 * preset && chosen?.level === preset && / · nothing spent$/.test(card.flavor ?? '')
          && same(slots(), slotsBefore) && said.includes(`At the table: ${6 * preset} · on its own`),
          `with module 0.58.0 its damage on its own offers its slot chips, rolled at the one preset, level ${preset}, with nothing spent (${facts})`)
      } else {
        check(alone.request.kind === 'itemDamage' && asked === null && alone.request.payload.activity === 'caDexSave0000000'
          && !('slot' in alone.request.payload) && !('consume' in alone.request.payload) && sameJson(alone.request.payload.dice, [{ faces: 8, results: [6, 6, 6, 6] }])
          && alone.made.status === 'done' && roll?.formula === '4d8' && roll.total === 24 && chosen?.level === 4 && / · 4th Level · nothing spent$/.test(card.flavor ?? '')
          && same(slots(), slotsBefore) && same(concentrations(), concentratingNow) && same(concentrations(), concentratingBefore)
          && said.includes('At the table: 24 · on its own'),
          `its damage on its own, asking nothing, no slot named: rolled at the 4th held, 4d8 = 24 with sixes, no slot spent, Thorin's concentration the same one (${facts})`)
      }
      await setAlone(false)
    }
    if (PLAIN && !SKEW058) {
      // With every slot spent and "Turn off Cast with no slots left" on, the spell's Cast greys, its
      // held save not: its chip, which is its Go here, stays bright. Then the switch off and the
      // slots back.
      const settings = alice.page.getByRole('dialog', { name: 'Settings' })
      const castOff = settings.getByRole('switch', { name: 'Turn off Cast with no slots left', exact: true })
      const flip = async on => {
        await alice.page.getByRole('button', { name: 'Settings', exact: true }).first().click()
        await castOff.waitFor({ timeout: 15_000 })
        await castOff.locator('xpath=ancestor::label[1]').click()
        await until(async () => (await castOff.isChecked()) === on, `the switch ${on ? 'on' : 'off'}`, 5_000)
        await alice.page.keyboard.press('Escape')
        await settings.waitFor({ state: 'detached' })
      }
      const kept = slots()
      await setSlots(Object.fromEntries(Object.keys(kept).map(key => [key, 0])))
      await flip(true)
      await until(async () => (await lostCast.getAttribute('aria-disabled')) === 'true', "the spell's Cast to grey", 20_000).catch(() => {})
      const castGreyed = await lostCast.getAttribute('aria-disabled')
      const chipLook = await saveChip.getAttribute('aria-disabled')
      const chipTitle = await saveChip.getAttribute('title')
      const lostRow = lostCast.locator('xpath=ancestor::li[1]')
      await shootBoth(alice, 'summons-held-row', lostRow)
      await flip(false)
      await setSlots(kept)
      // Bright again by the switch alone; the slots back once its row no longer says none are left,
      // so that the Gamemaster's seat below reads them.
      const rowNow = async () => (await lostRow.textContent()).replace(/\s+/g, ' ')
      await until(async () => !/No slots left/.test(await rowNow()) && (await lostCast.getAttribute('aria-disabled')) === null, 'the slots back on his sheet', 20_000).catch(() => {})
      const after = await rowNow()
      check(castGreyed === 'true' && chipLook === null && chipTitle !== 'No slots left'
        && await lostCast.getAttribute('aria-disabled') === null && !/No slots left/.test(after),
        `with every slot spent and "Turn off Cast with no slots left" on, the spell's Cast greys, its held save's chip stays bright; switched off and the slots back, its Cast bright again (${JSON.stringify({ castGreyed, chipLook, chipTitle })}; ${after})`)
    }
    if (!SKEW058) {
      // New (v0.64, item 203): in a fight again, its picker opened while it's held, and left open as
      // Thorin's concentration ends in Foundry. It stays as it was, saying that no slot is spent, and
      // Use sends nothing, where it had cast the spell anew, for a slot; the tray says why.
      const endAgain = await beginFight()
      await showSave()
      await saveChip.click()
      await heldWords.waitFor({ timeout: 15_000 })
      // The page has heard once the row behind the picker keeps the save no longer.
      const kept = alice.page.getByRole('list', { name: 'Conjure Animals (2024): its later rolls', exact: true, includeHidden: true })
      const had = { kept: await kept.count(), sent: requests(), slots: slots() }
      for (const id of concentrations()) await thorin.endConcentration(id)
      await until(() => heldAts().every(level => level === null), 'his sheet to hold it no longer', 20_000)
      await kept.waitFor({ state: 'detached', timeout: 20_000 })
      const stays = await heldWords.isVisible()
      if (PLAIN) await shootBoth(alice, 'summons-held-ended', savePicker)
      await savePicker.getByRole('button', { name: /^(Use|Cast)\b/ }).last().click()
      const said = await trayShows(alice, 'that concentration has already ended')
      const closed = await savePicker.count() === 0
      await alice.page.waitForTimeout(1000)
      check(had.kept === 1 && concentrations().length === 0 && stays && closed && requests() === had.sent && same(slots(), had.slots)
        && /Not used at the table: that concentration has already ended$/.test(said),
        `left open as the concentration ends in Foundry, its picker stays, and Use there sends nothing and spends nothing: the tray, "${said}" (${JSON.stringify({ kept: had.kept, stays, closed, sent: [had.sent, requests()], slots: [had.slots, slots()] })})`)
      if (PLAIN) await shootBoth(alice, 'summons-held-ended-tray', tray(alice))
      // New (module 0.64.0, item 203): held again at the 4th, and Use pressed as it has just ended in
      // Foundry, no hook of it run yet, as in the second or so before the page hears. The use says
      // that it counts on the spell being held, and the game turns it down, where it had cast the
      // spell anew, for a slot. Foundry tells of the effect deleted after.
      await thorin.beginConcentrating(thorin.items.get('conjureLost').system.activities.get('phbsplConjureAni'), { 'flags.dnd5e.scaling': 1 })
      await kept.waitFor({ state: 'attached', timeout: 20_000 })
      await showSave()
      await saveChip.click()
      await heldWords.waitFor({ timeout: 15_000 })
      // The roll next after the latest in the tray, which says the same of the one before this.
      const under = () => tray(alice).locator('details li').first().textContent()
      const hadUnder = await under()
      const [ending] = concentrations()
      const [gone] = thorin.effects.splice(thorin.effects.findIndex(({ id }) => id === ending), 1)
      const late = await sent(() => savePicker.getByRole('button', { name: /^(Use|Cast)\b/ }).last().click(), 'its save, its spell just ended')
      const lateSaid = await trayShows(alice, 'that concentration has already ended')
      const nowUnder = await under()
      check(late.request.payload.held === true && late.made.status === 'failed' && late.made.result?.reason === 'concentration'
        && same(slots(), had.slots) && concentrations().length === 0 && !useCard(late.request.id)
        && nowUnder !== hadUnder && /Not used at the table: that concentration has already ended$/.test(lateSaid),
        `pressed as the concentration has just ended, the use says "held" and the game turns it down: no slot spent, nothing concentrated on, no card; the tray, "${lateSaid}", above "${nowUnder}" (${JSON.stringify({ payload: late.request.payload, made: late.made.status, reason: late.made.result?.reason, slots: [had.slots, slots()], concentrating: concentrations().length, under: hadUnder })})`)
      await Hooks.callAll('deleteActiveEffect', gone, {}, 'gm')
      await endAgain()
    }
    // The Gamemaster's seat casts it for Thorin, at its own level: their tray says they finish it.
    // New (item 174, Q12): its row and its picker say so too, in their words.
    const gm = await browse({ width: 1280, height: 900, path: `/campaigns/${A}/characters/thorin`, toasts: false })
    await gm.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })
    await gm.tab('Spells')
    const gmLostCast = button(gm, 'Cast Conjure Animals (2024)')
    await gmLostCast.waitFor({ timeout: 20_000 })
    const gmLostRow = (await gmLostCast.locator('xpath=ancestor::li[1]').textContent()).replace(/\s+/g, ' ')
    await gmLostCast.click()
    const gmPicker = pickerOf(gm, 'Conjure Animals (2024)')
    await gmPicker.waitFor({ timeout: 10_000 })
    const gmFinishes = await gmPicker.getByText('You finish it in Foundry from the card.', { exact: true }).count()
    check(/You finish/.test(gmLostRow) && !/Gamemaster finishes/.test(gmLostRow) && gmFinishes === 1,
      `at the Gamemaster's seat its row says "You finish" and its picker "You finish it in Foundry from the card." (${gmLostRow}; ${gmFinishes})`)
    const gmCast = await sent(() => gmPicker.getByRole('button', { name: /^Cast/ }).last().click(), "the 2024 Conjure Animals from the Gamemaster's seat")
    const gmSaid = await trayShows(gm, 'finish it from its card')
    check(gmCast.made.status === 'done' && /Cast at the table · you finish it from its card in Foundry/.test(gmSaid),
      `at the Gamemaster's seat the tray: "${gmSaid}"`)
    await gm.view.close()
  } else {
    const row = alice.page.getByRole('tabpanel').getByText('Conjure Animals (2024)', { exact: true }).first().locator('xpath=ancestor::li[1]')
    const said = (await row.textContent()).replace(/\s+/g, ' ')
    check(/Used in Foundry/.test(said) && !/No creature in Foundry/.test(said)
      && await row.getByRole('button', { name: /^(Cast|Use) Conjure Animals \(2024\)/ }).count() === 0,
    `with module ${SKEW053 ? '0.53.0' : '0.57.0'} the 2024 Conjure Animals is Foundry's, as before: "Used in Foundry", no Cast (${said})`)
  }
}

// =================================================================================================
// 9. The creature chosen in the app (v0.58, ROADMAP item 130)
// =================================================================================================
// From module 0.58.0, to an app that answers summons: 2, a summoning by Challenge Rating's player
// chooses its creature from the campaign's compendium: Conjure Animals at the 3rd as "2 × Challenge
// Rating of 1 or lower", Choose…, its six Beasts strongest first, searched, the arrows moving the
// check; Choose Wolf; Cast, the tray's "…places 2 × Wolf", the card's line; the card's Summon placing
// the Wolves without dnd5e's compendium browser, Shift-click opening it; the list at 390 and 1280,
// one column, nothing sideways, nothing of it below Choose, Back and Choose keeping focus; the
// Gamemaster's seat choosing none, or from module 0.61.0 (item 135) offering Choose… too: the six
// listed from their seat, the Wolf chosen and cast, the listing kept from the player's table view.
// With module 0.57.0 none is chosen: no Choose…, nothing listed or sent, the browser opened.
/** The creatures a summoning lists, each card's name, in order. */
const cardNames = list => list.getByRole('radiogroup', { name: 'Creatures' }).getByRole('radio')
  .evaluateAll(all => all.map(card => card.querySelector('span')?.textContent ?? ''))
const creatureRequests = () => Number(sql(`select count(*) from roll_request where "campaignId" = '${A}' and (kind = 'summonCreatures' or payload::jsonb->'summon' ? 'creature')`))
const focused = who => who.page.evaluate(() => document.activeElement?.getAttribute('aria-label') || document.activeElement?.textContent?.trim() || '')
if (NEW) {
  part('9. the creature chosen')
  const cr = n => `Challenge Rating of ${n} or lower`
  const P1 = 'caCr1'.padEnd(16, '0')
  await alice.tab('Spells')
  await button(alice, 'Cast Conjure Animals').click()
  const animals = pickerOf(alice, 'Conjure Animals')
  await animals.waitFor({ timeout: 10_000 })
  await animals.getByRole('radio', { name: /^3rd Level/ }).click()
  await animals.getByRole('radio', { name: `${cr(1)}, 2 of them`, exact: true }).click()
  // Choose… by the keyboard: the list in the picker's place, focus on Back, the game asked once.
  const asked = requests()
  await animals.getByRole('button', { name: 'Choose a creature', exact: true }).focus()
  await alice.page.keyboard.press('Enter')
  const list = pickerOf(alice, 'Choose a creature')
  await list.waitFor({ timeout: 10_000 })
  await list.getByText('6 creatures of CR 1 or lower', { exact: true }).waitFor({ timeout: 30_000 })
  const listing = rowsSince(asked).filter(row => row.kind === 'summonCreatures')
  const names = await cardNames(list)
  check(await focused(alice) === 'Back' && listing.length === 1
    && sameJson(listing[0].payload.summonCreatures, { item: 'conjureAnimals', activity: 'caSummon', profile: P1, level: 3 })
    && same(names, ['Brown Bear', 'Dire Wolf', 'Boar', 'Panther', 'Wolf', 'Owl']),
    `Choose… turns the picker to "Choose a creature", focus on Back; the game lists six, strongest first (${names.join(', ')}; ${JSON.stringify(listing[0]?.payload?.summonCreatures)})`)
  const bear = await list.getByRole('radio').first().getAttribute('aria-label')
  // Its speeds aren't said: this world's CONFIG names no movement types (the module's harness pins them).
  check(bear === 'Brown Bear, Large Beast · CR 1, AC 11', `each card says what it is: "${bear}"`)
  if (PLAIN) await shootBoth(alice, 'summons-creature-list', list)
  // Searched, then the arrows: the check moves, and the list stays.
  await list.getByRole('searchbox', { name: 'Search creatures' }).fill('wol')
  await list.getByText('2 of 6 creatures of CR 1 or lower', { exact: true }).waitFor({ timeout: 10_000 })
  const found = await cardNames(list)
  // As Wild Shape's lists: with none checked, the first arrow checks the first card, the next the next.
  const checkedNow = () => list.getByRole('radio').evaluateAll(all => all.map(card => card.getAttribute('aria-checked')))
  await list.getByRole('radio').first().focus()
  await alice.page.keyboard.press('ArrowDown')
  const first = await checkedNow()
  await alice.page.keyboard.press('ArrowDown')
  const second = await checkedNow()
  check(same(found, ['Dire Wolf', 'Wolf']) && same(first, ['true', 'false']) && same(second, ['false', 'true']) && await focused(alice) === 'Wolf, Medium Beast · CR 1/4, AC 13'
    && await list.isVisible() && await list.getByRole('button', { name: 'Choose Wolf', exact: true }).count() === 1,
    `"wol" finds ${found.join(' and ')}; ArrowDown checks the Dire Wolf, again the Wolf, focus with it, the list still open, its button "Choose Wolf"`)
  await list.getByRole('button', { name: 'Choose Wolf', exact: true }).click()
  await animals.waitFor({ timeout: 10_000 })
  const chosenRow = animals.getByRole('group', { name: 'Creature', exact: true })
  const rowSays = (await chosenRow.textContent()).replace(/\s+/g, ' ').trim()
  check(await focused(alice) === 'Change the creature, Wolf' && /Wolf/.test(rowSays) && /Medium Beast · CR 1\/4/.test(rowSays)
    && await animals.getByRole('radio', { name: /^3rd Level/ }).getAttribute('aria-checked') === 'true'
    && await animals.getByRole('radio', { name: `${cr(1)}, 2 of them`, exact: true }).getAttribute('aria-checked') === 'true',
    `Choose Wolf turns back, focus on Change…, the 3rd and its band still chosen: "${rowSays}"`)
  if (PLAIN) await shootBoth(alice, 'summons-creature-chosen', animals)
  // Cast: the creature sent, the tray naming it, the card's line.
  const wolfCast = await sent(() => animals.getByRole('button', { name: 'Cast', exact: true }).click(), 'Conjure Animals as two Wolves')
  check(sameJson(wolfCast.request.payload.summon, { profile: P1, creature: POOL_UUID('Wolf') }) && wolfCast.request.payload.slot === 'spell3' && wolfCast.made.status === 'done',
    `cast at the 3rd with the Wolf chosen (${JSON.stringify(wolfCast.request.payload.summon)}, ${wolfCast.made.status})`)
  const wolfTray = await trayShows(alice, 'places 2 × Wolf in Foundry')
  check(/Cast at the table · your Gamemaster places 2 × Wolf in Foundry/.test(wolfTray), `the tray: "${wolfTray}"`)
  const wolfCard = useCard(wolfCast.request.id)
  const wolfHtml = await drawn(wolfCard)
  const line = wolfHtml.querySelector('.sending-stone-summon-choice')
  const lineSays = line?.firstChild?.textContent ?? ''
  const shift = line?.querySelector('.sending-stone-summon-shift')?.textContent ?? null
  check(lineSays === `Chosen on Sending Stone: Wolf for 2 × ${cr(1)}` && shift === 'Shift-click Summon to pick another.' && wolfCard.flags['sending-stone'].summon.creature?.uuid === POOL_UUID('Wolf'),
    `its card: "${lineSays}", and to the Gamemaster "${shift}"`)
  if (PLAIN) await shootCard(alice, 'summons-card-creature', wolfHtml)
  // The card's Summon: dnd5e's dialog, its band chosen; the Wolves placed, no browser opened.
  const browsed = screen.browsed
  const fetched = screen.fetched.length
  const summon = await dialogFrom(wolfCard, wolfHtml)
  check(summon.field('summons.profile') === P1, `the card's Summon opens dnd5e's dialog with the band chosen (${summon.field('summons.profile')})`)
  await summon.dialog.use()
  await summon.done
  const placedWolves = screen.fetched.at(-1)
  check(screen.browsed === browsed && screen.fetched.length === fetched + 1 && placedWolves?.uuid === POOL_UUID('Wolf') && placedWolves.count === 2,
    `dnd5e places the Wolf the player chose, two of them, no compendium browser opened (${JSON.stringify(placedWolves)}, browsed ${screen.browsed - browsed})`)
  // Shift-click: the browser opens, for the Gamemaster to pick another.
  const opened = screen.summonDialogs.length
  const shifted = clickSummon(wolfCard, wolfHtml, { shiftKey: true })
  await until(() => (screen.summonDialogs.length > opened) && (screen.summonDialogs.at(-1).renders > 0), 'dnd5e\'s summoning dialog', 10_000)
  await screen.summonDialogs.at(-1).use()
  await shifted
  check(screen.browsed === browsed + 1 && screen.fetched.length === fetched + 1, `Shift-click Summon opens dnd5e's compendium browser (browsed ${screen.browsed - browsed})`)

  // The list at 390 and at 1280: one column, nothing sideways, Back and Choose keeping focus.
  const phone = await browse({ device: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, path: '/characters/sheet-thorin', toasts: false })
  await phone.page.getByRole('navigation', { name: 'Table' }).waitFor({ timeout: 20_000 })
  await phone.character()
  for (const who of [phone, alice]) {
    // A touch at 390, a mouse at 1280.
    const press = locator => (who === phone ? locator.tap() : locator.click())
    await who.tab('Spells')
    await press(button(who, 'Cast Conjure Animals'))
    const picker = pickerOf(who, 'Conjure Animals')
    await picker.waitFor({ timeout: 10_000 })
    await press(picker.getByRole('radio', { name: /^5th Level/ }))
    await press(picker.getByRole('radio', { name: `${cr(1)}, 4 of them`, exact: true }))
    await press(picker.getByRole('button', { name: 'Choose a creature', exact: true }))
    const at = pickerOf(who, 'Choose a creature')
    await at.getByText('6 creatures of CR 1 or lower', { exact: true }).waitFor({ timeout: 30_000 })
    const lefts = await at.getByRole('radio').evaluateAll(all => [...new Set(all.map(card => Math.round(card.getBoundingClientRect().left)))])
    const wide = await sideways(who.page)
    const backFirst = await focused(who) === 'Back'
    // Nothing of the list shows below Choose: the strip from its button to the scroll area's edge is
    // the button's own foot wherever the list overflows, as it does at 390.
    const below = await at.getByRole('button', { name: /^Choose(?: |$)/ }).evaluate(choose => {
      let scroller = choose.parentElement
      while (scroller && !/auto|scroll/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement
      const edge = scroller.getBoundingClientRect().top + scroller.clientTop + scroller.clientHeight
      const { left, right, bottom } = choose.getBoundingClientRect()
      let cards = 0
      for (let y = Math.ceil(bottom) + 1; y < edge; y += 2) {
        if ([left + 4, (left + right) / 2, right - 4].some(x => document.elementFromPoint(x, y)?.closest('[role=radiogroup]'))) cards += 1
      }
      return { overflows: scroller.scrollHeight > scroller.clientHeight, strip: Math.round(edge - bottom), cards }
    })
    check(below.cards === 0 && (who !== phone || below.overflows),
      `at ${who.width} nothing of the list shows below Choose, its foot reaching the dialog's edge (${below.strip} px below it, list rows seen there ${below.cards}, the list ${below.overflows ? 'overflowing' : 'whole'})`)
    if (PLAIN) await shootBoth(who, 'summons-creature-list', at)
    const direWolf = at.getByRole('radio', { name: /^Dire Wolf,/ })
    await press(direWolf)
    const taken = await direWolf.getAttribute('aria-checked') === 'true'
      && await at.getByRole('button', { name: 'Choose Dire Wolf', exact: true }).isVisible()
    await press(at.getByRole('button', { name: 'Back', exact: true }))
    await picker.waitFor({ timeout: 10_000 })
    const chooseAgain = await focused(who) === 'Choose a creature'
    check(lefts.length === 1 && wide === 0 && backFirst && taken && chooseAgain,
      `at ${who.width} the list is one column (${lefts.join(', ')}), nothing sideways (${wide}); focus on Back as it opens; the Dire Wolf checked by a ${who === phone ? 'touch' : 'click'}, its button "Choose Dire Wolf"; on Choose… after Back, nothing chosen`)
    await who.page.keyboard.press('Escape')
    await picker.waitFor({ state: 'hidden', timeout: 10_000 })
  }
  await phone.view.close()

  // The Gamemaster's seat: with module 0.58.0, no Creature row to choose from; they choose in
  // Foundry. Changed on purpose (item 135): from module 0.61.0, whose hello says gmCreatures, its
  // Creature row as the player's, in its own words, with Choose…; new (item 135, Q6), the six
  // listed from their seat, the Wolf chosen, its × "Clear", and cast, the listing kept from the
  // player's table view, which shows them the Gamemaster's rolls as Thorin.
  // Parts 4, 8 and 9 spent his 3rd-level slots: his three back, as after a long rest.
  if (!SKEW058) await thorin.update({ 'system.spells.spell3.value': 3 })
  const gm = await browse({ width: 1280, height: 900, path: `/campaigns/${A}/characters/thorin`, toasts: false })
  await gm.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })
  await gm.tab('Spells')
  await button(gm, 'Cast Conjure Animals').click()
  const gmAnimals = pickerOf(gm, 'Conjure Animals')
  await gmAnimals.waitFor({ timeout: 10_000 })
  const gmLegends = await gmAnimals.locator('legend').allTextContents()
  const gmChoose = await gmAnimals.getByRole('button', { name: 'Choose a creature', exact: true }).count()
  if (SKEW058) {
    check(gmChoose === 0 && gmLegends.includes('Creature') && !gmLegends.includes('How many'),
      `with module 0.58.0, at the Gamemaster's seat Conjure Animals' bands are its Creature row, with no Choose… (${gmLegends.join(', ')})`)
  } else {
    const creatureRow = gmAnimals.getByRole('group', { name: 'Creature', exact: true })
    const gmRow = ((await creatureRow.count()) ? await creatureRow.textContent() : '').replace(/\s+/g, ' ').trim()
    check(gmChoose === 1 && /Or leave it to Foundry\./.test(gmRow) && !/Your Gamemaster/.test(gmRow) && gmLegends.includes('How many') && gmLegends.includes('Creature'),
      `at the Gamemaster's seat Conjure Animals' Creature row says "Or leave it to Foundry." with Choose…, its bands How many (${gmLegends.join(', ')}; "${gmRow}")`)
    await gmAnimals.getByRole('radio', { name: '3rd Level, 3 slots left', exact: true }).click({ timeout: 20_000 })
    await gmAnimals.getByRole('radio', { name: `${cr(1)}, 2 of them`, exact: true }).click()
    if (PLAIN) await shootBoth(gm, 'summons-gm-creature', gmAnimals)
    // Choose…: the game asked once, from their seat, as the player's is.
    const gmAsked = requests()
    await gmAnimals.getByRole('button', { name: 'Choose a creature', exact: true }).click()
    const gmList = pickerOf(gm, 'Choose a creature')
    await gmList.getByText('6 creatures of CR 1 or lower', { exact: true }).waitFor({ timeout: 30_000 }).catch(() => {})
    const gmListing = rowsSince(gmAsked).filter(row => row.kind === 'summonCreatures')
    const gmRole = gmListing.length ? sql(`select role from roll_request where id = '${gmListing[0].id}'`) : null
    const gmNames = await cardNames(gmList)
    check(gmListing.length === 1 && gmRole === 'gm'
      && sameJson(gmListing[0].payload.summonCreatures, { item: 'conjureAnimals', activity: 'caSummon', profile: P1, level: 3 })
      && same(gmNames, ['Brown Bear', 'Dire Wolf', 'Boar', 'Panther', 'Wolf', 'Owl']),
      `at the Gamemaster's seat Choose… lists the six, strongest first, the game asked once from their seat (role ${gmRole}; ${gmNames.join(', ')}; ${JSON.stringify(gmListing[0]?.payload?.summonCreatures)})`)
    await gmList.getByRole('radio', { name: /^Wolf,/ }).click()
    await gmList.getByRole('button', { name: 'Choose Wolf', exact: true }).click()
    await gmAnimals.waitFor({ timeout: 10_000 })
    const clear = await gmAnimals.getByRole('button', { name: 'Clear', exact: true }).count()
    const letChoose = await gmAnimals.getByRole('button', { name: 'Let your Gamemaster choose', exact: true }).count()
    check(await focused(gm) === 'Change the creature, Wolf' && clear === 1 && letChoose === 0,
      `Choose Wolf turns back, focus on Change…, its × named "Clear" and none "Let your Gamemaster choose" (Clear ${clear}, Let your Gamemaster choose ${letChoose})`)
    if (PLAIN) await shootBoth(gm, 'summons-gm-chosen', gmAnimals)
    const gmWolves = await sent(() => gmAnimals.getByRole('button', { name: /^Cast/ }).last().click(), "Conjure Animals as two Wolves from the Gamemaster's seat")
    const gmTray = await trayShows(gm, 'place 2 × Wolf in Foundry')
    check(sameJson(gmWolves.request.payload.summon, { profile: P1, creature: POOL_UUID('Wolf') }) && gmWolves.request.payload.slot === 'spell3' && gmWolves.made.status === 'done'
      && /Cast at the table · you place 2 × Wolf in Foundry/.test(gmTray),
      `cast at the 3rd with the Wolf chosen (${JSON.stringify(gmWolves.request.payload.summon)}, ${gmWolves.made.status}); the tray: "${gmTray}"`)
    // The player's table view: the Gamemaster's cast among their rolls as Thorin, the listing not.
    const view = await call(alice.page, '/api/characters/sheet-thorin/table')
    const kinds = (view.json?.gmRolls ?? []).map(roll => roll.kind)
    check(view.status === 200 && !!view.json.gmRolls?.some(roll => roll.id === gmWolves.request.id) && !kinds.includes('summonCreatures'),
      `the player's table view holds the Gamemaster's cast among their rolls as Thorin and no listing of creatures (${kinds.join(', ')})`)
  }
  await gm.view.close()
} else if (SKEW057) {
  part('9. module 0.57.0')
  // Part 4's Conjure Animals, cast at the 5th as its Challenge Rating 2 with no creature chosen: its
  // card's Summon has dnd5e open its compendium browser, as ever.
  const card = useCard(conjuredId)
  const html = await drawn(card)
  const browsed = screen.browsed
  const summon = await dialogFrom(card, html)
  await summon.dialog.use()
  await summon.done
  check(creatureRequests() === 0 && !card.flags['sending-stone'].summon?.creature && screen.browsed === browsed + 1,
    `with module 0.57.0 no request names a creature or lists them, and the card's Summon opens dnd5e's compendium browser (browsed ${screen.browsed - browsed})`)
}

// =================================================================================================
// 10-12. Transformations with a choice cast from the app (v0.59, ROADMAP item 132)
// =================================================================================================
// From module 0.59.0, to an app that answers transforms: 1, Polymorph's player chooses its creature
// from the campaign's compendium, and the Gamemaster transforms them from the card; Shapes of the
// Pack's form is chosen at the level cast at; under Midi-QOL the game transforms them as it's cast.
// From module 0.61.0 (item 135) the Gamemaster's seat lists Polymorph's creatures too, and casts it
// under Midi-QOL. With an older module Polymorph has no Cast; 0.58.0 uses Shapes of the Pack as it is.
const POLY = { item: 'polymorph000000', activity: 'polymorphForm000', profile: 'polymorphCr00000' }
const PACK = { item: 'packShapes00000', activity: 'packShapesForm00', wolf: 'wolfProfile00000', horse: 'horseProfile0000' }
const transformRequests = () => Number(sql(`select count(*) from roll_request where "campaignId" = '${A}' and payload::jsonb ? 'transform'`))
const transformLines = html => [...html.querySelectorAll('.sending-stone-transform-choice')].map(line => [
  line.firstChild?.textContent ?? '', line.querySelector('.sending-stone-transform-shift')?.textContent ?? null,
])
/** The encounter Polymorph is cast in: Thorin and Gorrak, begun, told to the app. */
async function encounter() {
  const fight = combat('fight')
  const join = (id, actor, token, initiative) => combatant(fight, id, actor, { name: actor.name, initiative, token, tokenId: token.id })
  join('cbThorin', thorin, thorinToken, 16)
  join('cbGorrak', gorrak, gorrakToken, 12)
  fight.getCombatantsByActor = actor => fight.combatants.filter(each => each.actor?.id === actor.id)
  fight.started = true
  fight.round = 1
  fight.turn = 0
  Object.defineProperty(game, 'combat', { get: () => game.combats.get('fight'), configurable: true })
  await Hooks.callAll('createCombat', fight)
  await until(() => sql(`select count(*) from combat where "campaignId" = '${A}'`) === '1', 'the app to hear of the fight', 15_000)
}
const AT_GORRAK = [{ combatId: 'fight', combatantId: 'cbGorrak' }]
const BEASTS_4 = ['Giant Elk', 'Brown Bear', 'Dire Wolf', 'Boar', 'Panther', 'Wolf', 'Owl']
const cr4 = 'Challenge Rating of 4 or lower'

if (TRANSFORMS) await encounter()
if (TRANSFORMS && !MIDI) {
  part('10. polymorph')
  await alice.page.reload()
  await alice.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })
  await alice.tab('Spells')
  const cast = button(alice, 'Cast Polymorph')
  await cast.waitFor({ timeout: 20_000 })
  const row = cast.locator('xpath=ancestor::li[1]')
  check(!/Used in Foundry|Gamemaster transforms/.test(await row.textContent()), `Polymorph has Cast, saying nothing of Foundry or the Gamemaster (${(await row.textContent()).replace(/\s+/g, ' ')})`)
  await cast.click()
  const picker = pickerOf(alice, 'Polymorph')
  await picker.waitFor({ timeout: 10_000 })
  const creatureRow = picker.getByRole('group', { name: 'Creature', exact: true })
  const line = 'Your Gamemaster transforms them in Foundry from the card.'
  check(/Your Gamemaster chooses in Foundry\./.test(await creatureRow.textContent()) && await picker.getByRole('button', { name: 'Choose a creature', exact: true }).count() === 1
    && await picker.getByText(line, { exact: true }).count() === 1 && await picker.getByRole('radiogroup', { name: 'Form', exact: true }).count() === 0
    && await picker.getByRole('button', { name: /^Gorrak\b/ }).isEnabled() && await picker.getByRole('button', { name: 'No target', exact: true }).count() === 1,
    `its picker: the Creature row, "Your Gamemaster chooses in Foundry." and Choose…, no Form for its one way, "${line}", Gorrak to tap or No target`)
  // Its Creature row walked by keyboard: Choose… and Choose Wolf pressed with Enter.
  const asked = requests()
  await picker.getByRole('button', { name: 'Choose a creature', exact: true }).focus()
  await alice.page.keyboard.press('Enter')
  const list = pickerOf(alice, 'Choose a creature')
  await list.getByText('7 creatures of CR 4 or lower', { exact: true }).waitFor({ timeout: 30_000 })
  const listing = rowsSince(asked).filter(each => each.kind === 'summonCreatures')
  const names = await cardNames(list)
  check(listing.length === 1 && sameJson(listing[0].payload.summonCreatures, { item: POLY.item, activity: POLY.activity, profile: POLY.profile, level: 4 }) && same(names, BEASTS_4),
    `Choose… lists Polymorph's creatures at the 4th, its seven Beasts strongest first, no Fey and no summon's spirit (${names.join(', ')}; ${JSON.stringify(listing[0]?.payload?.summonCreatures)})`)
  if (PLAIN) await shootBoth(alice, 'transform-creature-list', list)
  await list.getByRole('radio', { name: /^Wolf,/ }).click()
  await list.getByRole('button', { name: 'Choose Wolf', exact: true }).focus()
  await alice.page.keyboard.press('Enter')
  await picker.waitFor({ timeout: 10_000 })
  check(await focused(alice) === 'Change the creature, Wolf' && await picker.getByRole('button', { name: 'Let your Gamemaster choose', exact: true }).count() === 1,
    'Choose Wolf turns back to Polymorph, focus on Change…, the Gamemaster still let choose instead')
  if (PLAIN) await shootBoth(alice, 'transform-picker', picker)
  const browsed = transforming.browsers.length
  const before = slots()
  const { request, made } = await sent(() => picker.getByRole('button', { name: /^Gorrak\b/ }).click(), 'Polymorph at Gorrak')
  const card = useCard(request.id)
  check(request.kind === 'use' && sameJson(request.payload.transform, { profile: POLY.profile, creature: POOL_UUID('Wolf') }) && same(request.payload.targets, AT_GORRAK)
    && request.payload.slot === 'spell4' && made.status === 'done' && made.result?.use?.type === 'transform' && slots().spell4 === before.spell4 - 1
    && transforming.browsers.length === browsed && card?.flags?.dnd5e?.transform?.uuid === POOL_UUID('Wolf') && transformed.length === 0,
    `tapping Gorrak casts it at the 4th with the Wolf chosen: a slot spent, its card flagged with the Wolf, no browser opened, no one transformed (${JSON.stringify(request.payload.transform)}, ${made.status})`)
  const said = await trayShows(alice, 'from the card')
  check(/Cast at the table · your Gamemaster transforms Gorrak into a Wolf from the card/.test(said), `the tray: "${said}"`)
  if (PLAIN) await shootBoth(alice, 'transform-tray', tray(alice))
  const html = await drawn(card)
  const lines = transformLines(html)
  check(same(lines, [[`Chosen on Sending Stone: Wolf for ${cr4}`, 'Shift-click Transform to pick another.']]) && !!html.querySelector('[data-action="transformActor"]'),
    `its card has dnd5e's Transform and the line "${lines[0]?.join(' ')}"`)
  if (PLAIN) await shootCard(alice, 'transform-card-line', html)
  // The Gamemaster's Transform, Gorrak's token controlled: he becomes the Wolf, no browser opened;
  // Shift-click opens it, its Panther taken.
  canvas.tokens ??= {}
  const controlled = canvas.tokens.controlled
  canvas.tokens.controlled = [{ actor: gorrak }]
  try {
    await clickTransform(card, html)
    const plain = [...transformed]
    transforming.browserPick = POOL_UUID('Panther')
    await clickTransform(card, html, { shiftKey: true })
    await until(() => transformed.length > plain.length, 'the Shift-click\'s transformation', 10_000)
    check(same(plain, ['Wolf']) && transformed.at(-1) === 'Panther' && transforming.browsers.length === browsed + 1,
      `the card's Transform makes Gorrak the Wolf with no browser; Shift-click opens it, its Panther taken (${transformed.join(', ')})`)
  } finally {
    transforming.browserPick = null
    canvas.tokens.controlled = controlled
  }

  // The picker at 390 and 1280: nothing sideways, its Creature row and line whole.
  const phone = await browse({ device: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, path: '/characters/sheet-thorin', toasts: false })
  await phone.page.getByRole('navigation', { name: 'Table' }).waitFor({ timeout: 20_000 })
  await phone.character()
  for (const who of [phone, alice]) {
    await who.tab('Spells')
    await (who === phone ? button(who, 'Cast Polymorph').tap() : button(who, 'Cast Polymorph').click())
    const at = pickerOf(who, 'Polymorph')
    await at.waitFor({ timeout: 10_000 })
    const fits = await at.evaluate(el => [...el.querySelectorAll('fieldset')].every(set => set.scrollWidth <= set.clientWidth))
    const wide = await sideways(who.page)
    check(fits && wide === 0 && await at.getByText(line, { exact: true }).isVisible(),
      `at ${who.width} Polymorph's picker fits, nothing sideways (${wide}), its line shown`)
    if (PLAIN) await shootBoth(who, 'transform-picker', at)
    await who.page.keyboard.press('Escape')
    await at.waitFor({ state: 'hidden', timeout: 10_000 })
  }
  await phone.view.close()

  // New (item 135, Q6): from the Gamemaster's seat, Polymorph's Creature row in their words, and
  // Choose… listing the seven, asked from their seat; closed with nothing cast.
  part('10b. polymorph at the gamemaster\'s seat')
  const gm = await browse({ width: 1280, height: 900, path: `/campaigns/${A}/characters/thorin`, toasts: false })
  await gm.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })
  await gm.tab('Spells')
  await button(gm, 'Cast Polymorph').click()
  const gmPoly = pickerOf(gm, 'Polymorph')
  await gmPoly.waitFor({ timeout: 10_000 })
  const gmCreature = gmPoly.getByRole('group', { name: 'Creature', exact: true })
  const gmRow = ((await gmCreature.count()) ? await gmCreature.textContent() : '').replace(/\s+/g, ' ').trim()
  check(/Or leave it to Foundry\./.test(gmRow) && !/Your Gamemaster/.test(gmRow) && await gmPoly.getByRole('button', { name: 'Choose a creature', exact: true }).count() === 1,
    `at the Gamemaster's seat Polymorph's Creature row says "Or leave it to Foundry." with Choose… ("${gmRow}")`)
  const gmAsked = requests()
  const gmTransforms = transformRequests()
  await gmPoly.getByRole('button', { name: 'Choose a creature', exact: true }).click()
  const gmList = pickerOf(gm, 'Choose a creature')
  await gmList.getByText('7 creatures of CR 4 or lower', { exact: true }).waitFor({ timeout: 30_000 }).catch(() => {})
  const gmNames = await cardNames(gmList)
  await gmList.getByRole('button', { name: 'Back', exact: true }).click()
  await gm.page.keyboard.press('Escape')
  await gmPoly.waitFor({ state: 'hidden', timeout: 10_000 })
  const gmListing = rowsSince(gmAsked)
  check(gmListing.length === 1 && gmListing[0].kind === 'summonCreatures'
    && sameJson(gmListing[0].payload.summonCreatures, { item: POLY.item, activity: POLY.activity, profile: POLY.profile, level: 4 })
    && same(gmNames, BEASTS_4) && transformRequests() === gmTransforms,
    `Choose… lists Polymorph's seven Beasts at the 4th, strongest first, and closed nothing's cast: the listing alone asked (${gmNames.join(', ')}; ${JSON.stringify(gmListing.map(row => row.kind))})`)
  await gm.view.close()

  part('11. shapes of the pack')
  // Parts 4 and 9 spent his 3rd-level slots: his three back, as after a long rest.
  await thorin.update({ 'system.spells.spell3.value': 3 })
  await button(alice, 'Cast Shapes of the Pack').click()
  const pack = pickerOf(alice, 'Shapes of the Pack')
  await pack.waitFor({ timeout: 10_000 })
  await pack.getByRole('radio', { name: '3rd Level, 3 slots left', exact: true }).waitFor({ timeout: 20_000 })
  const atSecond = await chips(pack, 'Form')
  await pack.getByRole('radio', { name: /^3rd Level/ }).click()
  const atThird = await chips(pack, 'Form')
  // The arrows choose along the row, focus with them.
  await pack.getByRole('radio', { name: 'Wolf', exact: true }).focus()
  await alice.page.keyboard.press('ArrowRight')
  const moved = [await focused(alice), await pack.getByRole('radio', { name: 'Riding Horse', exact: true }).getAttribute('aria-checked')]
  check(same(atSecond, [['Wolf', 'true', 'Wolf']]) && same(atThird, [['Wolf', 'true', 'Wolf'], ['Riding Horse', 'false', 'Riding Horse']])
    && same(moved, ['Riding Horse', 'true']) && await pack.getByRole('group', { name: 'Creature', exact: true }).count() === 0,
    `its Form: the Wolf alone at the 2nd, the Riding Horse too at the 3rd, Right choosing it with focus; no Creature row (${JSON.stringify({ atSecond, atThird, moved })})`)
  if (PLAIN) await shootBoth(alice, 'transform-pack-picker', pack)
  // Cast above its own level it's ticked for, as the game takes more there (item 121): Cast with none.
  const horse = await sent(() => pack.getByRole('button', { name: 'Cast', exact: true }).click(), 'Shapes of the Pack as the Riding Horse')
  const horseCard = useCard(horse.request.id)
  const horseLines = transformLines(await drawn(horseCard))
  check(sameJson(horse.request.payload.transform, { profile: PACK.horse }) && same(horse.request.payload.targets, []) && horse.request.payload.slot === 'spell3'
    && horse.made.status === 'done' && horseCard?.flags?.dnd5e?.transform?.uuid === SET_HORSE && same(horseLines, [['Chosen on Sending Stone: Riding Horse', null]]),
    `cast at no one at the 3rd as the Riding Horse: its card flagged with it, its line "${horseLines[0]?.[0]}" (${JSON.stringify(horse.request.payload.transform)})`)
  // Changed on purpose (item 150): from module 0.61.0 the sheet says it's into set creatures, so
  // the tray names the one chosen.
  const horseSaid = await trayShows(alice, 'into a Riding Horse')
  check(/Cast at the table · your Gamemaster transforms the targets into a Riding Horse from the card/.test(horseSaid), `the tray: "${horseSaid}"`)
} else if (TRANSFORMS && MIDI) {
  part('12. polymorph under midi-qol')
  await alice.page.reload()
  await alice.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })
  await alice.tab('Spells')
  await button(alice, 'Cast Polymorph').click()
  const picker = pickerOf(alice, 'Polymorph')
  await picker.waitFor({ timeout: 10_000 })
  const creatureRow = picker.getByRole('group', { name: 'Creature', exact: true })
  const line = 'The game transforms them as it’s cast.'
  const gorrakRow = picker.getByRole('button', { name: /^Gorrak\b/ })
  check(/Choose the creature: the game transforms them as it’s cast\./.test(await creatureRow.textContent()) && await picker.getByText(line, { exact: true }).count() === 1
    && await gorrakRow.isDisabled() && await picker.getByRole('button', { name: 'No target', exact: true }).count() === 0,
    `under Midi-QOL its Creature row says the game transforms them as it's cast, "${line}"; Gorrak not to be tapped until it's chosen, and no "No target"`)
  await picker.getByRole('button', { name: 'Choose a creature', exact: true }).click()
  const list = pickerOf(alice, 'Choose a creature')
  await list.getByText('7 creatures of CR 4 or lower', { exact: true }).waitFor({ timeout: 30_000 })
  await list.getByRole('radio', { name: /^Wolf,/ }).click()
  await list.getByRole('button', { name: 'Choose Wolf', exact: true }).click()
  await picker.waitFor({ timeout: 10_000 })
  check(await picker.getByRole('button', { name: 'Let your Gamemaster choose', exact: true }).count() === 0 && await gorrakRow.isEnabled(),
    'the Wolf chosen, it can be changed but not left to the Gamemaster, and Gorrak can be tapped')
  const browsed = transforming.browsers.length
  const { request, made } = await sent(() => gorrakRow.click(), 'Polymorph at Gorrak under Midi-QOL')
  await until(() => transformed.length > 0, 'Midi-QOL to transform Gorrak', 15_000).catch(() => {})
  check(sameJson(request.payload.transform, { profile: POLY.profile, creature: POOL_UUID('Wolf') }) && same(request.payload.targets, AT_GORRAK)
    && made.status === 'done' && same(transformed, ['Wolf']) && transforming.browsers.length === browsed,
    `cast at Gorrak with the Wolf, Midi-QOL transforms him as it's cast, no browser opened (${JSON.stringify(request.payload.transform)}, ${made.status}, ${transformed.join(', ')})`)
  const said = await trayShows(alice, 'transformed into')
  check(/Cast at the table · Gorrak transformed into a Wolf/.test(said), `the tray: "${said}"`)

  // New (item 135): from the Gamemaster's seat, Polymorph has Cast, where it was used in Foundry,
  // its Creature row as the player's, and Choose… listing the seven; closed with nothing cast,
  // Gorrak the Wolf already.
  const gm = await browse({ width: 1280, height: 900, path: `/campaigns/${A}/characters/thorin`, toasts: false })
  await gm.page.getByRole('tablist', { name: 'Character sheet' }).waitFor({ timeout: 20_000 })
  await gm.tab('Spells')
  const gmCast = button(gm, 'Cast Polymorph')
  await gmCast.waitFor({ timeout: 20_000 }).catch(() => {})
  const gmHasCast = await gmCast.count() === 1
  const gmPoly = pickerOf(gm, 'Polymorph')
  if (gmHasCast) {
    await gmCast.click()
    await gmPoly.waitFor({ timeout: 10_000 })
  }
  const gmCreature = gmPoly.getByRole('group', { name: 'Creature', exact: true })
  const gmRow = ((await gmCreature.count()) ? await gmCreature.textContent() : '').replace(/\s+/g, ' ').trim()
  check(gmHasCast && /Choose the creature: the game transforms them as it’s cast\./.test(gmRow) && await gmPoly.getByRole('button', { name: 'Choose a creature', exact: true }).count() === 1,
    `at the Gamemaster's seat Polymorph has Cast, its Creature row saying the game transforms them as it's cast, with Choose… ("${gmRow}")`)
  const gmAsked = requests()
  const gmTransforms = transformRequests()
  await gmPoly.getByRole('button', { name: 'Choose a creature', exact: true }).click()
  const gmList = pickerOf(gm, 'Choose a creature')
  await gmList.getByText('7 creatures of CR 4 or lower', { exact: true }).waitFor({ timeout: 30_000 }).catch(() => {})
  const gmNames = await cardNames(gmList)
  await gmList.getByRole('button', { name: 'Back', exact: true }).click()
  await gm.page.keyboard.press('Escape')
  await gmPoly.waitFor({ state: 'hidden', timeout: 10_000 })
  const gmListing = rowsSince(gmAsked)
  check(gmListing.length === 1 && gmListing[0].kind === 'summonCreatures'
    && sameJson(gmListing[0].payload.summonCreatures, { item: POLY.item, activity: POLY.activity, profile: POLY.profile, level: 4 })
    && same(gmNames, BEASTS_4) && transformRequests() === gmTransforms,
    `Choose… lists Polymorph's seven Beasts at the 4th, strongest first, and closed nothing's cast: the listing alone asked (${gmNames.join(', ')}; ${JSON.stringify(gmListing.map(row => row.kind))})`)
  await gm.view.close()
} else if (!TRANSFORMS) {
  // Modules 0.53.0, 0.57.0 and 0.58.0 cast no transformation with a choice from here: Polymorph has
  // no Cast, and no request names a transformation. Module 0.58.0 uses Shapes of the Pack as it is,
  // into the one creature offered at its own level, the Gamemaster transforming from the card, and
  // has Shape of the Wolf's Use; older ones neither.
  const older = SKEW053 ? '0.53.0' : (SKEW057 ? '0.57.0' : '0.58.0')
  part(`10. module ${older}`)
  await alice.tab('Spells')
  const rowOf = name => alice.page.getByRole('tabpanel').getByText(name, { exact: true }).first().locator('xpath=ancestor::li[1]')
  await rowOf('Polymorph').waitFor({ timeout: 20_000 })
  const poly = (await rowOf('Polymorph').textContent()).replace(/\s+/g, ' ')
  const packSays = (await rowOf('Shapes of the Pack').textContent()).replace(/\s+/g, ' ')
  const packCast = await button(alice, 'Cast Shapes of the Pack').count()
  check(await button(alice, 'Cast Polymorph').count() === 0 && (SKEW058 ? (packCast === 1 && /Gamemaster transforms/.test(packSays)) : packCast === 0)
    && transformRequests() === 0,
    `with module ${older} Polymorph has no Cast; Shapes of the Pack ${SKEW058 ? "0.58.0's, used as it is, the Gamemaster transforming" : 'none either'}; and no request names a transformation (${poly}; ${packSays})`)
  if (SKEW058) {
    await alice.tab('Features')
    const wolfUse = button(alice, 'Use Shape of the Wolf')
    await wolfUse.waitFor({ timeout: 20_000 })
    const wolfSays = (await wolfUse.locator('xpath=ancestor::li[1]').textContent()).replace(/\s+/g, ' ')
    check(/Gamemaster transforms/.test(wolfSays), `Shape of the Wolf has 0.58.0's Use, its row saying the Gamemaster transforms (${wolfSays})`)
  }
}
await alice.view.close()
await finish()
