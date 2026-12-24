import { madeAlone, mayGoAlone } from './alone-choices'
import { dealing } from '@/mocks/later-rolls'
import type {
  SheetConcentrationEffect,
  TableDamagePlan,
} from '@/types/sending-stone'

const [four, dice] = ['4', '2d6'].map(
  formula => dealing(formula, 'Fire').tableDamage!,
)

/** What the sheet says of a spell held: from module 0.63.0, which later parts spend a slot. */
const held = (spendsSlot?: string[]): SheetConcentrationEffect => ({
  id: 'effect',
  name: 'A spell',
  item: 'spell',
  spendsSlot,
})

describe('utils/alone-choices', () => {
  it.each<
    [string, boolean, TableDamagePlan, SheetConcentrationEffect | undefined]
  >([
    ['dice, held or not', true, dice, undefined],
    [
      'a number alone of a spell held, from module 0.63.0',
      true,
      four,
      held([]),
    ],
    ['no number alone of one held at an older module', false, four, held()],
    ['no number alone of anything not held', false, four, undefined],
    [
      'nothing it can’t say the dice of',
      false,
      { ...four, normal: { ...four.normal, plannable: false } },
      held([]),
    ],
  ])('says the game makes %s, on its own', (_, made, { normal }, effect) => {
    expect(madeAlone(normal, effect)).toBe(made)
  })

  it.each<[string, Partial<TableDamagePlan>]>([
    ['as a critical hit’s', { critical: dice.normal }],
    [
      'with other ammunition',
      { choices: [{ ...dice, ammunition: 'arrowsFire' }] },
    ],
  ])(
    'lets a number alone go on its own where it throws dice %s',
    (_, fields) => {
      expect(mayGoAlone(four)).toBe(false)
      expect(mayGoAlone({ ...four, ...fields })).toBe(true)
    },
  )
})
