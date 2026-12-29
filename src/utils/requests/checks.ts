import {
  featureSlotPools,
  slotBackOf,
  slotPools,
  outOfSlots,
} from '@/utils/action-groups'
import {
  alonePlan,
  alonePicks,
  madeAlone,
  numberGoes,
} from '@/utils/alone-choices'
import { castIndex, castOf, castAtLevel } from '@/utils/casts'
import { formulaDice } from '@/utils/formulas'
import { waitsForInitiative } from '@/utils/initiative'
import { checkDamageDice } from '@/utils/requests/check-damage'
import {
  checkTypeOf,
  checkLinked,
  checkEnchant,
  checkSummon,
  checkTransform,
  checkAloneChoices,
  throws,
} from '@/utils/requests/check-linked'
import { isDying, sameCounter } from '@/utils/requests/status'
import { sheetActions } from '@/utils/sheet-actions'
import { counterOf, shownCounters } from '@/utils/sheet-counters'
import { allItems } from '@/utils/sheet-texts'
import { mostTargets, takesMore } from '@/utils/uses'
import { isShaped } from '@/utils/wild-shape'
import type { RollRequestInput, AttackTarget, RollKind } from '@/types/roll'
import type {
  CharacterSheet,
  CombatSnapshot,
  FoundLink,
  SheetAction,
  SheetEnchantment,
  SheetSlotBack,
  SheetSlotSpend,
  SheetUse,
  SheetUses,
  SheetUseTargets,
  SlotPool,
  CastIndex,
} from '@/types/sending-stone'
import type { RollRefusal } from '@/utils/requests/types'

/**
 * Can the character make this roll, as its sheet and the encounter stand? A skill, ability or
 * tool must be on its sheet, but for a tool check a description calls for, which dnd5e makes with
 * any tool; it must be dying to roll a death saving throw; it must be in the combat, without
 * initiative yet, to roll initiative; and it must have a hit die of the size it spends left, or of
 * hit dice spent at once, as many of each size as it spends. What a link in a description asks for
 * must be what that link is, in a description on its sheet; and a check an activity asks for, one
 * of the ways that activity may be made, as `checkActivityRoll` says.
 * @param links - For a roll from a link in a description, the links the game acts on in that
 *   description, as held here; none where it isn't held.
 * @param features - What else the campaign's game does with its players' rolls, as its hello
 *   said, such as `signedDice`; none, as a module before 0.21.0, unless said.
 * @returns Why not, or nothing when it can.
 */
export function checkRoll(
  input: RollRequestInput,
  sheet: CharacterSheet | undefined,
  combats: CombatSnapshot[],
  actorId: string,
  links?: ReadonlyMap<number, FoundLink>,
  features: readonly string[] = [],
): RollRefusal | undefined {
  if (input.item !== undefined && checkTypeOf(input.kind)) {
    return checkActivityRoll(input, sheet)
  }
  const check = Object.hasOwn(CHECKS, input.kind)
    ? CHECKS[input.kind]
    : undefined
  return check?.(input, sheet, links, features, combats, actorId)
}

/**
 * Each kind's check, by its group. It's given what `checkRoll` is, the links and features first,
 * in `checkLinked`'s order, then the encounter: a function named here takes them so, and an arrow
 * picks out what its check reads. A kind with none needs nothing of the sheet or the encounter
 * here: damage is checked against its attack or use, by `checkDamage`, and the rest by their own
 * creators.
 */
const CHECKS: Partial<
  Record<
    RollKind,
    (
      input: RollRequestInput,
      sheet: CharacterSheet | undefined,
      links: ReadonlyMap<number, FoundLink> | undefined,
      features: readonly string[],
      combats: CombatSnapshot[],
      actorId: string,
    ) => RollRefusal | undefined
  >
> = {
  // What the sheet has, or a link in a description calls for.
  skill: (input, sheet, links, features) =>
    known(sheet?.skills.some(({ id }) => id === input.key) === true) ??
    linked(input, sheet, links, features),
  ability: checkAbility,
  save: checkAbility,
  tool: checkTool,
  // What only a link in a description asks for: a saving throw or check of the table's, or damage
  // or a roll of its own it throws.
  ask: checkLinked,
  textDamage: checkLinked,
  textRoll: checkLinked,
  // The encounter.
  death: (_input, sheet) => (isDying(sheet) ? undefined : 'not-dying'),
  initiative: (input, _sheet, _links, _features, combats, actorId) =>
    checkInitiative(input, combats, actorId),
  // What the sheet's actions, favorites, spells, features or items are used through.
  attack: (input, sheet, _links, features, combats) =>
    sheet ? checkAttack(input, sheet, combats, features) : 'unknown',
  use: (input, sheet, _links, features, combats, actorId) =>
    sheet ? checkUse(input, sheet, combats, actorId, features) : 'unknown',
  formula: (input, sheet) => (sheet ? checkFormula(input, sheet) : 'unknown'),
  itemDamage: (input, sheet, _links, features) =>
    checkItemDamage(input, sheet, features),
  recharge: checkRecharge,
  // Hit dice.
  hitDie: checkHitDie,
  hitDice: checkHitDice,
  // What the character ends, prepares, spends or is inspired by.
  endEnchantment: checkEnding,
  endConcentration: checkConcentration,
  prepare: checkPrepare,
  spend: checkSpend,
  restore: checkRestore,
  inspiration: checkInspiration,
  spellSlot: checkSpellSlot,
  // What a summoning by Challenge Rating may summon, listed.
  summonCreatures: checkSummonCreatures,
}

/** What a link in a description asks for, where the roll is from one; nothing where it isn't. */
function linked(
  input: RollRequestInput,
  sheet: CharacterSheet | undefined,
  links: ReadonlyMap<number, FoundLink> | undefined,
  features: readonly string[],
): RollRefusal | undefined {
  return input.text === undefined
    ? undefined
    : checkLinked(input, sheet, links, features)
}

/** An ability check or a saving throw: the ability on the sheet, or as its link calls for it. */
function checkAbility(
  input: RollRequestInput,
  sheet: CharacterSheet | undefined,
  links: ReadonlyMap<number, FoundLink> | undefined,
  features: readonly string[],
): RollRefusal | undefined {
  return (
    known(sheet?.abilities.some(({ id }) => id === input.key) === true) ??
    linked(input, sheet, links, features)
  )
}

/** A tool check: a tool the sheet lists, or a description's, made with the tool or without it. */
function checkTool(
  input: RollRequestInput,
  sheet: CharacterSheet | undefined,
  links: ReadonlyMap<number, FoundLink> | undefined,
  features: readonly string[],
): RollRefusal | undefined {
  // A description's tool check is made as dnd5e makes one, with the tool or without it.
  if (input.text !== undefined) {
    return checkLinked(input, sheet, links, features)
  }
  // The sheet lists tools among its tools, from module 0.18.0, and its favorites.
  return known(
    (sheet?.tools ?? []).some(({ id }) => id === input.key) ||
      (sheet?.favorites ?? []).some(
        ({ type, id }) => type === 'tool' && id === input.key,
      ),
  )
}

/**
 * Initiative: as `waitsForInitiative` has it, an encounter chosen for its scene, with the seat's
 * own combatant in it without initiative yet. One no scene has chosen, as one begun and then
 * switched away from, the seat isn't in, as the game says; one in it with initiative has rolled.
 */
function checkInitiative(
  input: RollRequestInput,
  combats: CombatSnapshot[],
  actorId: string,
): RollRefusal | undefined {
  const combat = combats.find(({ id }) => id === input.combatId)
  const seats = (each: CombatSnapshot['combatants'][number]) =>
    isSeatCombatant(each, actorId)
  if (waitsForInitiative(combat, seats)) return undefined
  return combat?.active && combat.combatants.some(each => seats(each))
    ? 'already-rolled'
    : 'not-in-combat'
}

/** A concentration ended: one the character keeps. */
function checkConcentration(
  input: RollRequestInput,
  sheet: CharacterSheet | undefined,
): RollRefusal | undefined {
  const effect = input.concentration?.effect
  const kept = (sheet?.concentration?.effects ?? []).some(
    ({ id }) => id === effect,
  )
  return kept ? undefined : 'concentration'
}

/** Heroic Inspiration: used with it, or gained without it. */
function checkInspiration(
  input: RollRequestInput,
  sheet: CharacterSheet | undefined,
): RollRefusal | undefined {
  if (input.inspiration === 'use') {
    return sheet?.inspiration === true ? undefined : 'not-inspired'
  }
  return sheet?.inspiration === false ? undefined : 'inspired'
}

/**
 * Can this spell be prepared or unprepared from here, from module 0.42.1, as the sheet last showed
 * it: not while the character is transformed, whose sheet is then its form's; one the sheet lists,
 * at 0 or 1. Already so passes: the game says so.
 */
function checkPrepare(
  input: RollRequestInput,
  sheet: CharacterSheet | undefined,
): RollRefusal | undefined {
  // Read as the pane reads it, not by `isShaped`, so that preparing needs nothing of the spell
  // slots' own check: either can be taken out alone.
  if (sheet?.form) return 'shaped'
  const id = input.prepare?.id
  const spell = (sheet?.spells ?? [])
    .flatMap(({ spells }) => spells)
    .find(each => each.id === id)
  if (!spell) return 'gone'
  return spell.prepared === 0 || spell.prepared === 1 ? undefined : 'prepare'
}

/**
 * Can these charges be spent directly, from module 0.29.0: are they of a counter the sheet shows,
 * as a row's, an activity's or a favorite's uses, that it says the player may spend so, with as
 * many left? The game reads the counter again as it stands, and spends it so.
 */
function checkSpend(
  input: RollRequestInput,
  sheet: CharacterSheet | undefined,
): RollRefusal | undefined {
  const { counter, count = 0 } = input
  const shown = sheet && counterOf(sheet, counter)?.uses
  if (!shown) return 'uses'
  return count <= shown.value ? undefined : 'short'
}

/**
 * Can charges spent be restored, from module 0.58.0: of a counter the sheet shows that may be spent
 * from here (`uses`), only while its uses left are still the count the page showed (`changed`), and
 * never past the most there are (`full`), as the game refuses them.
 */
function checkRestore(
  input: RollRequestInput,
  sheet: CharacterSheet | undefined,
): RollRefusal | undefined {
  const { counter, count = 0, from } = input
  const shown = sheet && counterOf(sheet, counter)?.uses
  if (!shown) return 'uses'
  if (shown.value !== from) return 'changed'
  return shown.value + count > shown.max ? 'full' : undefined
}

/**
 * Can one of the character's spell slots be spent or restored, from module 0.42.1, as the sheet
 * last showed them: not while the character is transformed, whose sheet is then its form's; a pool
 * of its spellbook's with slots; still at the count the page showed, so that a slot spent in
 * Foundry meanwhile is never spent again, nor a cast there undone, by a page that hadn't heard of
 * it; and one left to spend, or one used to restore. A pool above its maximum, as dnd5e's temporary
 * slots leave it, can be spent, never restored. The game reads the pool again as it stands, and
 * checks the same.
 */
function checkSpellSlot(
  input: RollRequestInput,
  sheet: CharacterSheet | undefined,
): RollRefusal | undefined {
  const { spellSlot } = input
  if (isShaped(sheet)) return 'shaped'
  const slots =
    spellSlot &&
    (sheet?.spells ?? []).find(({ id }) => id === spellSlot.id)?.slots
  if (!spellSlot || !slots || !(slots.max > 0)) return 'slot'
  if (slots.value !== spellSlot.from) return 'changed'
  if (spellSlot.op === 'spend') return slots.value > 0 ? undefined : 'slots'
  return slots.value < slots.max ? undefined : 'full'
}

/**
 * Can the character make this attack: is it one of its actions, favorites, spells, features or
 * inventory items, identified, with a spell slot left for a spell, in the attack mode and with the
 * ammunition chosen, if they're the weapon's, at a combatant its player can see, or for an area
 * attack, at no more combatants than it takes at the level it's cast at, or from module 0.56.0
 * more where the game takes them, all of them ones its player can see? Whatever else it spends,
 * such as its uses, the game checks as it would spend it.
 * @param features - What else the campaign's game does with its players' rolls.
 */
function checkAttack(
  input: RollRequestInput,
  sheet: CharacterSheet,
  combats: CombatSnapshot[],
  features: readonly string[],
): RollRefusal | undefined {
  const action = sheetActions(sheet).find(
    ({ id, attackId }) =>
      id === input.item && !!attackId && attackId === input.activity,
  )
  if (!action || !action.identified) return 'unknown'
  // A third d20 only where dnd5e gives the attack Elven Accuracy, as its sheet says.
  if (input.dice[0]?.results.length === 3 && action.elvenAccuracy !== true) {
    return 'dice'
  }
  const casts = castIndex(sheet)
  const slot = checkSlot(input, action, sheet, casts)
  if (slot) return slot
  const { attackMode, ammunition } = input
  if (
    attackMode &&
    !action.attackModes?.some(({ value }) => value === attackMode)
  ) {
    return 'mode'
  }
  if (ammunition) {
    const fired = action.ammunition?.find(({ id }) => id === ammunition)
    if (!fired || fired.quantity <= 0) return 'ammo'
  }
  // An area attack is made at those in its area, as many as it takes at the level it's cast at,
  // or from module 0.56.0 more where the game takes them.
  if (input.targets !== undefined) {
    const area = action.attackArea
    if (!area) return 'target'
    const { base, level } = levelsOf(input, action, sheet, casts)
    const more = takesMore(area, features.includes('moreTargets'))
    if (tooMany(input.targets.length, mostTargets(area, base, level), more)) {
      return 'target'
    }
    return checkTargets(input.targets, combats)
  }
  return checkTargets(input.target ? [input.target] : [], combats)
}

/**
 * Can the character use this spell or feature: is it what one of its actions, favorites, spells,
 * features or inventory items is used through, identified, with a spell slot left for a spell, at
 * no more combatants than it takes at the level it's cast at, or from module 0.56.0 more where the
 * game takes them, all of them combatants its player can see? An enchant activity is used at no
 * one, its user neither, as `checkEnchant` says, and a summon activity, from module 0.54.0, as
 * `checkSummon` says; a transformation with a choice, from module 0.59.0, as `checkTransform` says,
 * at whom it takes. One made at its user too, from module 0.22.0, is only where the game makes
 * it so, of one with targets beyond its user, whose own combatant isn't among them too, and counts
 * as one of them. One used as it is, from module 0.58.0, as `checkAsIs` says, and from module
 * 0.61.0 at whom it takes where the game takes the player's targets on it (`asIsTargets`).
 * Whatever else it spends, such as its uses, the game checks as it would spend it.
 * @param actorId - The character's actor, whose combatant is its user.
 * @param features - What else the campaign's game does with its players' rolls.
 */
function checkUse(
  input: RollRequestInput,
  sheet: CharacterSheet,
  combats: CombatSnapshot[],
  actorId: string,
  features: readonly string[],
): RollRefusal | undefined {
  const action = sheetActions(sheet).find(
    ({ id, activity }) => id === input.item && activity?.id === input.activity,
  )
  if (!action?.activity || !action.identified) return 'unknown'
  const use = action.activity
  const casts = castIndex(sheet)
  const slot = checkSlot(input, action, sheet, casts)
  if (slot) return slot
  // Whom it's made at, at the level it's cast at.
  const whom = () =>
    checkWhom(
      input,
      action,
      use.targets,
      levelsOf(input, action, sheet, casts),
      combats,
      actorId,
      features,
    )
  // From module 0.58.0 one used as it is chooses nothing and is used at no one, its user neither;
  // from module 0.61.0 at the player's targets, and its user, where the game takes them.
  if (use.inFoundry) {
    return checkAsIs(input, features.includes('asIsTargets')) ?? whom()
  }
  if (namesOtherChoice(input, action.activity)) return 'unknown'
  if (action.activity.type === 'enchant') {
    // It's used at no one, its user neither, as the game refuses.
    if (input.self) return 'target'
    return checkEnchant(input, action, sheet, casts)
  }
  if (action.activity.type === 'summon') {
    return checkSummon(input, action, sheet, casts)
  }
  // From module 0.59.0 a transformation with a choice in a way it offers there, at whom it takes.
  if (action.activity.transform) {
    const transformed = checkTransform(input, action, sheet, casts)
    if (transformed) return transformed
  }
  return whom()
}

/**
 * Is a use made at whom it takes: at no more combatants than it takes at the level it's cast at, or
 * from module 0.56.0 more where the game takes them, all of them combatants its player can see;
 * and at its user too, from module 0.22.0, only where the game makes it so, of one with targets
 * beyond its user, whose own combatant isn't among them too, counted as one of them.
 * @param whom - Whom its use is made at, as the sheet says.
 * @param levels - Its spell's own level, and the level it's cast at, as `levelsOf` says.
 */
function checkWhom(
  input: RollRequestInput,
  action: SheetAction,
  whom: SheetUseTargets,
  { base, level }: ReturnType<typeof levelsOf>,
  combats: CombatSnapshot[],
  actorId: string,
  features: readonly string[],
): RollRefusal | undefined {
  const targets = input.targets ?? []
  const self = input.self === true
  if (self && checkSelf(targets, action, combats, actorId, features)) {
    return 'target'
  }
  const picked = targets.length + (self ? 1 : 0)
  const more = takesMore(whom, features.includes('moreTargets'))
  if (tooMany(picked, mostTargets(whom, base, level), more)) return 'target'
  return checkTargets(targets, combats)
}

/**
 * Does a use name a choice its activity doesn't make: an enchantment, of anything but an enchant
 * activity; from module 0.54.0 a creature summoned, of anything but a summon activity; and from
 * module 0.59.0 a transformation, of anything but one with a choice?
 */
function namesOtherChoice(input: RollRequestInput, use: SheetUse): boolean {
  return (
    (input.enchant !== undefined && use.type !== 'enchant') ||
    (input.summon !== undefined && use.type !== 'summon') ||
    (input.transform !== undefined && !use.transform)
  )
}

/**
 * Can the creatures a summoning by Challenge Rating may summon be listed, from module 0.58.0: one
 * of the character's own actions, identified, whose summoning, or from module 0.59.0 whose
 * transformation, its sheet marks `choosable` (`unknown` else), and one of its profiles, offered at
 * the level asked, where it's asked at one (`creature` else).
 */
function checkSummonCreatures(
  input: RollRequestInput,
  sheet: CharacterSheet | undefined,
): RollRefusal | undefined {
  const asked = input.summonCreatures
  if (!asked || !sheet) return 'unknown'
  const action = sheetActions(sheet).find(
    ({ id, activity }) => id === asked.item && activity?.id === asked.activity,
  )
  const use = action?.identified ? action.activity : undefined
  const choosing = [use?.summon, use?.transform].find(block => block?.choosable)
  if (!choosing) return 'unknown'
  const profile = choosing.profiles.find(({ id }) => id === asked.profile)
  if (!profile) return 'creature'
  const { level } = asked
  const offered =
    level === null ||
    ((profile.min === null || level >= profile.min) &&
      (profile.max === null || level <= profile.max))
  return offered ? undefined : 'creature'
}

/**
 * Can a use made as it is be, from module 0.58.0, its card finished in Foundry: with no creature,
 * enchantment or, from module 0.59.0, transformation chosen, as nothing it chooses (`unknown`), and
 * at no one, its user neither (`target`), as the game refuses; but from module 0.61.0, where the
 * game takes the player's targets on it (`takesPicks`), at whom it takes, as `checkWhom` says.
 * @param takesPicks - Whether the game takes the player's targets on it (`asIsTargets`).
 */
function checkAsIs(
  input: RollRequestInput,
  takesPicks: boolean,
): RollRefusal | undefined {
  if (
    input.summon !== undefined ||
    input.enchant !== undefined ||
    input.transform !== undefined
  ) {
    return 'unknown'
  }
  const picked = input.self || (input.targets ?? []).length > 0
  return picked && !takesPicks ? 'target' : undefined
}

/**
 * Are these too many targets for a use, or an area attack, that takes this many: more than it
 * takes, but where the game takes more (`more`, from module 0.56.0), of one that takes any at all,
 * one used on its user alone taking none whatever it's sent.
 */
function tooMany(picked: number, most: number, more: boolean): boolean {
  return picked > most && (most === 0 || !more)
}

/**
 * Can't a use be made at its user too, besides these targets: where the game doesn't make one so,
 * as before module 0.22.0; where it's one used on its user alone, which needs no asking; or where
 * the character's own combatant is among its targets already?
 */
function checkSelf(
  targets: AttackTarget[],
  action: SheetAction,
  combats: CombatSnapshot[],
  actorId: string,
  features: readonly string[],
): boolean {
  if (!features.includes('selfTargets') || action.activity?.targets.self) {
    return true
  }
  return targets.some(target => {
    const combatant = combats
      .find(({ id }) => id === target.combatId)
      ?.combatants.find(({ id }) => id === target.combatantId)
    return !!combatant && isSeatCombatant(combatant, actorId)
  })
}

/**
 * Can this action's damage or healing go on its own, from module 0.36.0: is it one of the sheet's
 * actions, favorites, spells, features or inventory items, by its item and its attack's or use's
 * activity, whose damage the game would roll on its own; as a critical hit's only where the game
 * makes one of it; and are its dice those the game said it throws, changed as the player chose,
 * each kind chosen one it offers? None for a number alone, and only where the game makes one
 * (`numberGoes`). Not once only: it follows no attack or use. From module 0.41.0,
 * its choices only where the game sends them for the row and takes them (`slot`, `mode`, `ammo`,
 * `consume`): the slot where the spell has a pool to cast it with and isn't held, one of its pools,
 * with one left where it spends one (`slots`), as from module 0.61.0 a held spell's later part
 * needs none, rolled at the level held; the attack mode one of the weapon's; the ammunition one of
 * its, with some left where it's spent; spending only where its use spends anything; and its dice
 * those of the plan its choices pick.
 * @param features - What else the campaign's game does with its players' rolls, as its hello said:
 *   its choices only with `aloneChoices`; a number alone of anything with `numbersAlone`.
 */
function checkItemDamage(
  input: RollRequestInput,
  sheet: CharacterSheet | undefined,
  features: readonly string[],
): RollRefusal | undefined {
  if (!sheet) return 'gone'
  const action = sheetActions(sheet).find(
    ({ id, attackId, activity }) =>
      id === input.item &&
      (attackId === input.activity || activity?.id === input.activity),
  )
  if (!action) return 'gone'
  const plan = action.tableDamage
  if (!plan) return 'no-damage'
  // The sheet may still hold the choices of a game that no longer takes them, a module rolled back
  // from 0.41.0, until that game sends it again: then it's the row's own plan, as the page rolls.
  const choices =
    plan.choices === undefined || !features.includes('aloneChoices')
      ? checkUnchosen(input)
      : checkAloneChoices(input, action, sheet, plan.spends ?? [])
  if (choices) return choices
  const picked = alonePlan(plan, alonePicks(action, sheet.spells, input))
  const preview = input.critical ? picked.critical : picked.normal
  if (!preview) return 'critical'
  const held = sheet.concentration?.effects.find(
    ({ item }) => item === action.id,
  )
  const numbers = numberGoes(features.includes('numbersAlone'), held)
  return madeAlone(preview, numbers) ? checkDamageDice(input, preview) : 'dice'
}

/**
 * Damage on its own of a row the game sends no choices for, as before module 0.41.0, or past its
 * most, or to a game that takes none: rolled at its own level, in its first mode, with no
 * ammunition, spending nothing; so it names none.
 */
function checkUnchosen(input: RollRequestInput): RollRefusal | undefined {
  if (input.slot !== undefined) return 'slot'
  if (input.attackMode !== undefined) return 'mode'
  if (input.ammunition !== undefined) return 'ammo'
  if (input.consume !== undefined) return 'consume'
  return undefined
}

/**
 * Can these uses be recharged, from module 0.36.0: are they a counter the sheet shows, an item's
 * own or one of its activities', as named, that recharges, with some of them spent, as dnd5e rolls
 * a recharge only then? Its one d6 the request's schema checked.
 */
function checkRecharge(
  input: RollRequestInput,
  sheet: CharacterSheet | undefined,
): RollRefusal | undefined {
  if (!sheet || !input.item) return 'gone'
  const counter = {
    item: input.item,
    ...(input.activity && { activity: input.activity }),
  }
  const uses = sheetUses(sheet).find(
    shown => sameCounter(shown.counter, counter) && !!shown.recharge,
  )
  if (!uses) return 'gone'
  return uses.value >= uses.max ? 'charged' : undefined
}

/**
 * Can the character end this enchantment: is it on one of its inventory items, spells, features or
 * actions' items, as the sheet lists the enchantments on them, and one the player may end?
 */
function checkEnding(
  input: RollRequestInput,
  sheet: CharacterSheet | undefined,
): RollRefusal | undefined {
  const { enchantment } = input
  if (!sheet || !enchantment) return 'enchantment'
  const enchanted: { id: string; enchantments?: SheetEnchantment[] }[] = [
    ...allItems(sheet),
    ...sheet.spells.flatMap(section => section.spells),
    ...sheet.features.flatMap(section => section.features),
    ...sheet.actions.flatMap(section => section.actions),
  ]
  const endable = enchanted.some(
    ({ id, enchantments }) =>
      id === enchantment.item &&
      !!enchantments?.some(
        ({ id: effect, endable }) => effect === enchantment.effect && endable,
      ),
  )
  return endable ? undefined : 'enchantment'
}

/**
 * The level a spell is cast at, and the level more targets are counted from, cast higher: its
 * own, or for a spell an item casts, the level it's cast at by default.
 */
function levelsOf(
  input: RollRequestInput,
  action: SheetAction,
  sheet: CharacterSheet,
  casts: CastIndex,
): { base: number | null; level: number | null } {
  return {
    base: castOf(action, casts)?.level ?? action.level,
    level: castAtLevel(action, sheet.spells, input.slot, casts),
  }
}

/**
 * Can a spell be cast with the slot chosen: one of the spell's pools, with one left? With none
 * chosen, has it any slot, or use of its own, left? A slot chosen for a spell cast without slots,
 * such as an innate one, is the game's to leave out. One of its activities used without spending a
 * slot, such as Spirit Guardians' save each turn, may be used at any of its pools' levels. A spell
 * an item casts, and each of its activities, is cast at one of the levels the item offers, from
 * module 0.20.0, and never with a slot otherwise; whether the item has the charges for it is the
 * game's to check, as it spends them. An activity of anything but a spell that spends one, from
 * module 0.59.0, as `checkFeatureSlot` says, and one that gives one back, from module 0.61.0, as
 * `checkSlotBack` says; one from an older module, which names none, as before. One pressed as a
 * held spell's later part, for no slot, can't be cast once it would spend one (`heldNoLonger`).
 */
function checkSlot(
  input: RollRequestInput,
  action: SheetAction,
  sheet: CharacterSheet,
  casts: CastIndex,
): RollRefusal | undefined {
  if (heldNoLonger(input, action)) return 'concentration'
  const cast = castOf(action, casts)
  if (cast && input.slot) {
    const { slot } = input
    const offered =
      /^spell[1-9]$/.test(slot) &&
      !!cast.levels?.some(({ level }) => `spell${level}` === slot)
    return offered ? undefined : 'slot'
  }
  const spend = action.type === 'spell' ? undefined : action.activity?.spellSlot
  if (spend) {
    return checkFeatureSlot(
      input.slot,
      spend,
      featureSlotPools(action, sheet.spells) ?? [],
    )
  }
  const back = slotBackOf(action)
  if (back) return checkSlotBack(input.slot, back)
  const pools = slotPools(action, sheet.spells)
  if (!input.slot) return outOfSlots(action, pools) ? 'slots' : undefined
  if (!pools) return undefined
  const pool = pools.find(({ id }) => id === input.slot)
  // An activity used without spending a slot is used at its level, whether any is left or not.
  const spends = action.consumesSlot !== false
  return pool && (pool.value > 0 || !spends) ? undefined : 'slot'
}

/**
 * Does the sheet say by now that what was pressed as a held spell's later part, for no slot, spends
 * one, as its spell is held no longer (ROADMAP item 203)? It isn't made then, as it would cast the
 * spell anew. The app has that sheet a moment before the page; from module 0.64.0 the game looks
 * again itself, as the roll's turn comes.
 */
function heldNoLonger(input: RollRequestInput, action: SheetAction): boolean {
  return input.held === true && action.consumesSlot !== false
}

/**
 * Can an activity of anything but a spell that spends a spell slot be used with the slot chosen,
 * from module 0.59.0 (item 131): one of the pools it may spend, with as many left as it spends
 * (`slot` else)? With none chosen, the game spends its own level's: are as many left there
 * (`slots` else)?
 */
function checkFeatureSlot(
  slot: string | null | undefined,
  spend: SheetSlotSpend,
  pools: SlotPool[],
): RollRefusal | undefined {
  const enough = (pool?: SlotPool) => !!pool && pool.value >= spend.amount
  if (!slot) {
    return enough(pools.find(({ level }) => level === spend.level))
      ? undefined
      : 'slots'
  }
  return enough(pools.find(({ id }) => id === slot)) ? undefined : 'slot'
}

/**
 * Can an activity of anything but a spell give a spell slot back at the level chosen, from module
 * 0.61.0 (item 144): one of the levels it may give one back at, a full one too, as one may be
 * chosen (`slot` else)? With none chosen, the game gives one back at its own level. Whether what it
 * costs there is left is the game's to check, as it spends it.
 */
function checkSlotBack(
  slot: string | null | undefined,
  slotBack: SheetSlotBack,
): RollRefusal | undefined {
  if (!slot) return undefined
  return slotBack.levels.some(level => `spell${level}` === slot)
    ? undefined
    : 'slot'
}

/**
 * Has the character a class with hit dice of this size, with one of them left? How many are left
 * of a class whose sheet doesn't say is the game's to check.
 */
function checkHitDie(
  input: RollRequestInput,
  sheet: CharacterSheet | undefined,
): RollRefusal | undefined {
  const sized = (sheet?.classes ?? []).flatMap(({ hitDice }) =>
    hitDice && hitDice.die === input.denomination ? [hitDice] : [],
  )
  if (sized.length === 0) return 'unknown'
  return sized.some(({ value }) => value === null || value > 0)
    ? undefined
    : 'no-hit-dice'
}

/**
 * Has the character, for each size of hit die spent at once, classes with hit dice of that size,
 * with as many of them left as are spent, all together? How many are left of a class whose sheet
 * doesn't say is the game's to check, for that size; and whether the character is at full hit
 * points, which the game checks as it spends them.
 */
function checkHitDice(
  input: RollRequestInput,
  sheet: CharacterSheet | undefined,
): RollRefusal | undefined {
  for (const { denomination, count } of input.hitDice ?? []) {
    const sized = (sheet?.classes ?? []).flatMap(({ hitDice }) =>
      hitDice && hitDice.die === denomination ? [hitDice] : [],
    )
    if (sized.length === 0) return 'unknown'
    if (sized.some(({ value }) => value === null)) continue
    const left = sized.reduce((all, { value }) => all + (value ?? 0), 0)
    if (left < count) return 'no-hit-dice'
  }
  return undefined
}

/**
 * Is this the formula of one of the character's actions, favorites, spells, features or inventory
 * items, identified, that the game may use, and are its dice those the formula throws, in order?
 */
function checkFormula(
  input: RollRequestInput,
  sheet: CharacterSheet,
): RollRefusal | undefined {
  const action = sheetActions(sheet).find(
    ({ id, activity, rollFormula }) =>
      id === input.item && activity?.id === input.activity && !!rollFormula,
  )
  if (!action?.rollFormula || !action.identified) return 'unknown'
  const thrown = formulaDice(action.rollFormula.formula)
  if (!thrown) return 'unknown'
  return throws(input, thrown) ? undefined : 'dice'
}

/**
 * Is this a check an activity asks for that the character makes itself: the activity of one of its
 * actions, favorites, spells, features or inventory items, identified, whose check is its own to
 * make, rolled one of the ways that check may be made, by its kind and its skill's, tool's or
 * ability's key? The sheet's own skills and tools aren't looked at: dnd5e makes a tool's check with
 * the tool or without it, and the game reads the check again from the activity.
 */
function checkActivityRoll(
  input: RollRequestInput,
  sheet: CharacterSheet | undefined,
): RollRefusal | undefined {
  if (!sheet) return 'unknown'
  const type = checkTypeOf(input.kind)
  const offered = sheetActions(sheet).some(
    ({ id, activity, check, identified }) =>
      id === input.item &&
      activity?.id === input.activity &&
      identified &&
      check?.own === true &&
      check.checks.some(
        option =>
          option.type === type && (option.key ?? option.ability) === input.key,
      ),
  )
  return offered ? undefined : 'unknown'
}

/** Are these combatants of a combat their player can see, as picked? */
function checkTargets(
  targets: AttackTarget[],
  combats: CombatSnapshot[],
): RollRefusal | undefined {
  for (const target of targets) {
    const combatant = combats
      .find(({ id }) => id === target.combatId)
      ?.combatants.find(({ id }) => id === target.combatantId)
    if (!combatant || combatant.hidden === true) return 'target'
  }
  return undefined
}

/** Nothing, for what the sheet has; or that it doesn't. */
function known(found: boolean): RollRefusal | undefined {
  return found ? undefined : 'unknown'
}

/**
 * Is this combatant the seat's own: its character, or from module 0.36.0 the companion the seat is
 * at, which the module marks by its key?
 */
export function isSeatCombatant(
  combatant: Pick<
    CombatSnapshot['combatants'][number],
    'character' | 'companion'
  >,
  actorId: string,
): boolean {
  return combatant.character === actorId || combatant.companion === actorId
}

/**
 * Every count of uses the sheet shows: its features', items', spells' and actions', each of their
 * activities', and its favorites', a resource's among them, as `shownCounters` reads them.
 */
function sheetUses(sheet: CharacterSheet): SheetUses[] {
  return shownCounters(sheet).map(shown => shown.uses)
}
