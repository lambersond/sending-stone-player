import { linksIn, readDescription } from './read-description'

describe('components/description/read-description, linksIn', () => {
  it('reads each link the page acts on, wherever it is in a text, with its own words', () => {
    const body = readDescription(
      `<p>It takes <span class="ss-damage roll" data-n="0" data-formulas="1d6" data-types="fire">1d6 <em>Feuer</em></span>,
         and <span class="ss-secret">nothing</span> else.</p>
       <table><tbody><tr><td>
         <span class="ss-damage roll" data-n="1" data-formulas="4d6" data-types="fire">4d6 Feuer</span>
       </td></tr></tbody></table>`,
    )

    expect(body && linksIn(body)).toMatchObject([
      { link: { n: 0, parts: [{ formula: '1d6' }] }, label: '1d6 Feuer' },
      { link: { n: 1, parts: [{ formula: '4d6' }] }, label: '4d6 Feuer' },
    ])
  })
})
