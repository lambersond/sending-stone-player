import {
  madeAlone,
  makesNumbersAlone,
  mayGoAlone,
  numberGoes,
} from './alone-choices'
import { dealing } from '@/mocks/later-rolls'
import type { TableDamagePlan } from '@/types/sending-stone'

const [four, dice] = ['4', '2d6'].map(
  formula => dealing(formula, 'Fire').tableDamage!,
)

describe('utils/alone-choices', () => {
  // Item 202: by the module's version, as no flag of its hello says it.
  it.each([
    ['0.63.0', true],
    ['1.0.0', true],
    ['0.62.9', false],
    [undefined, false],
  ])('has module %s make a number alone on its own: %s', (version, makes) => {
    const said = version ? { id: 'sending-stone', version } : undefined
    expect(makesNumbersAlone(said)).toBe(makes)
  })

  // A module run from a checkout says it's 0.1.0, whatever it makes: only the sheet tells then.
  it('takes a number alone where the campaign says so, or its held spell’s entry does', () => {
    const held = { id: 'effect', name: 'A spell', item: 'spell' }
    expect(numberGoes(true)).toBe(true)
    expect(numberGoes(false, { ...held, spendsSlot: [] })).toBe(true)
    expect(numberGoes(false, held)).toBe(false)
    expect(numberGoes(false)).toBe(false)
  })

  it.each<[string, boolean, TableDamagePlan, boolean]>([
    ['dice, where it refuses a number alone', true, dice, false],
    ['a number alone, where it takes one', true, four, true],
    ['no number alone, where it refuses one', false, four, false],
    [
      'nothing it can’t say the dice of',
      false,
      { ...four, normal: { ...four.normal, plannable: false } },
      true,
    ],
  ])('says the game makes %s, on its own', (_, made, { normal }, numbers) => {
    expect(madeAlone(normal, numbers)).toBe(made)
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
      expect(mayGoAlone(four, false)).toBe(false)
      expect(mayGoAlone({ ...four, ...fields }, false)).toBe(true)
      expect(mayGoAlone(four, true)).toBe(true)
    },
  )
})
