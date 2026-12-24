import { usedBy } from '@/mocks/alone'
import { sheetSpell } from '@/mocks/sending-stone'
import type {
  DamagePreview,
  KnownUseKind,
  SheetActivity,
  SheetSpell,
  SheetSpellSection,
} from '@/types/sending-stone'

/*
 * Spells with more than one activity, as the sheet sends them: the first, which casts each, then
 * its later rolls and other ways to cast it (ROADMAP item 192).
 */

/** An activity used without spending a slot, whether its spell is held or not. */
export const FREE = { consumesSlot: false } as const

/** Damage or healing as the game plans it, such as 2d10 radiant; of a number alone, no dice. */
function planned(
  formula: string,
  type: string,
  healing: boolean,
): DamagePreview {
  const [number, faces] = formula.split('d').map(Number)
  return {
    critical: false,
    plannable: true,
    healing,
    rolls: [{ formula, type, dice: faces ? [{ faces, number }] : [] }],
  }
}

/**
 * Damage, or healing where said, and its dice on its own as the game plans them, those of higher
 * levels by the level.
 */
export function dealing(
  formula: string,
  type: string,
  higher: Record<number, string> = {},
  healing = false,
): Pick<SheetActivity, 'damage' | 'tableDamage'> {
  return {
    damage: [{ formula, type, healing }],
    tableDamage: {
      normal: planned(formula, type, healing),
      critical: null,
      choices: Object.entries(higher).map(([level, dice]) => ({
        level: Number(level),
        normal: planned(dice, type, healing),
        critical: null,
      })),
    },
  }
}

/** One of a spell's activities, of this kind. */
export function activityOf(
  id: string,
  name: string,
  type: KnownUseKind | 'attack',
  fields: Partial<SheetActivity> = {},
): SheetActivity {
  const attack = type === 'attack'
  return {
    id,
    name,
    type,
    activation: null,
    range: null,
    target: null,
    toHit: attack ? 5 : null,
    attackId: attack ? id : null,
    activity: attack ? null : usedBy(id, type),
    save: null,
    damage: [],
    uses: null,
    ...fields,
  }
}

/**
 * A spell of these activities, its row its first's, as the spellbook lists it: damage on its own of
 * each that spends a slot says so.
 */
export function spellOf(
  id: string,
  name: string,
  listed: SheetActivity[],
  fields: Partial<SheetSpell> = {},
): SheetSpell {
  const { level, castFrom } = sheetSpell({ id, name, ...fields })
  const activities = listed.map(activity => {
    const slot = level > 0 && !castFrom && activity.consumesSlot !== false
    return slot && activity.tableDamage
      ? {
          ...activity,
          tableDamage: { ...activity.tableDamage, spends: ['slot' as const] },
        }
      : activity
  })
  const [{ toHit, attackId, activity, save, damage, tableDamage }] = activities
  return sheetSpell({
    id,
    name,
    toHit,
    attackId,
    activity,
    save,
    damage,
    tableDamage,
    ...(activities.length > 1 && { activities }),
    ...fields,
  })
}

/**
 * The 2024 Heroism: 4 temporary hit points at the start of each turn it's held, a number alone,
 * which throws no dice.
 */
export const heroism = spellOf(
  'heroism',
  'Heroism',
  [
    activityOf(
      'hearten',
      'Cast',
      'heal',
      dealing('4', 'Temporary Hit Points', {}, true),
    ),
  ],
  { concentration: true },
)

/** A spellbook of these spells, with four slots of each of these levels, of the first five. */
export function bookOf(
  spells: SheetSpell[],
  levels = [1, 2, 3, 4, 5],
): SheetSpellSection[] {
  const own = spells.filter(({ castFrom }) => !castFrom)
  return [
    {
      id: 'spell0',
      label: 'Cantrips',
      slots: null,
      spells: own.filter(({ level }) => level === 0),
    },
    ...[1, 2, 3, 4, 5].map(level => {
      const max = levels.includes(level) ? 4 : 0
      return {
        id: `spell${level}`,
        label: `Level ${level}`,
        slots: { value: max, max, level },
        spells: own.filter(spell => spell.level === level),
      }
    }),
    {
      id: 'item',
      label: 'Item Spells',
      slots: null,
      spells: spells.filter(({ castFrom }) => castFrom),
    },
  ]
}
