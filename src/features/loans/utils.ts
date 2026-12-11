import { LINK_STATUS } from './constants'
import { askedWords } from '@/utils/ask-words'
import type { AlsoLink, LinkNews } from '@/types/loans'

// A guest's "Also playing" strip (item 107, P1): what its links say of their news, in their status
// lines, to a screen reader by their names, and once, politely, as it comes; and what's said as a
// link goes.

type AskNews = Extract<LinkNews, { kind: 'ask' }>

/** What the game asks of a link's character, in the companion ask notice's words. */
const askedOf = ({ label, dice }: AskNews) =>
  askedWords({ label: label ?? '', dice })

/** A sentence's first letter in lower case, for words that follow a comma. */
const lowerFirst = (words: string) =>
  words.charAt(0).toLowerCase() + words.slice(1)

/**
 * One piece of a link's news, as its status line says it: "Thorin’s turn", or "Asked for a
 * Dexterity saving throw", "Asked for the dice of Longsword".
 * @param name - The link's character's name.
 */
export function newsWords(name: string, news: LinkNews): string {
  return news.kind === 'turn' ? `${name}’s turn` : `Asked for ${askedOf(news)}`
}

/**
 * A link's status line: its news, in the order the view gives it, the asks first, by a middle dot,
 * as "Asked for a Dexterity saving throw · Thorin’s turn"; with none, whose it is, "Your
 * character" or "Lent to you".
 */
export function statusLine(link: AlsoLink): string {
  if (link.news.length === 0) return LINK_STATUS[link.status]
  return link.news.map(news => newsWords(link.name, news)).join(' · ')
}

/**
 * A link's accessible name: its character's name, then its status line's parts, each after a
 * comma, in lower case but for a name, as "Thorin, asked for a Dexterity saving throw, Thorin’s
 * turn", or "Vex, your character".
 */
export function linkLabel(link: AlsoLink): string {
  const parts =
    link.news.length === 0
      ? [lowerFirst(LINK_STATUS[link.status])]
      : link.news.map(news =>
          news.kind === 'turn'
            ? newsWords(link.name, news)
            : lowerFirst(newsWords(link.name, news)),
        )
  return [link.name, ...parts].join(', ')
}

/**
 * What's said once as a piece of news comes: "Thorin’s turn.", "Thorin is asked for a Dexterity
 * saving throw."
 * @param name - The link's character's name.
 */
export function newsSaid(name: string, news: LinkNews): string {
  return news.kind === 'turn'
    ? `${name}’s turn.`
    : `${name} is asked for ${askedOf(news)}.`
}

/** What's said as a link goes, its loan ended: "Thorin was taken back." */
export function endedSaid(name: string): string {
  return `${name} was taken back.`
}

/** A piece of a link's news, as a key that's the same while it lasts. */
const heardAs = (link: AlsoLink, news: LinkNews) =>
  JSON.stringify([
    link.characterId,
    news.kind,
    news.kind === 'ask' ? [news.label ?? '', news.dice === true] : [],
  ])

/**
 * A strip's links and their news, as a key that changes only as a link or a piece of its news
 * comes or goes: not as the view is read again with the same.
 */
export function newsKey(links: AlsoLink[]): string {
  return JSON.stringify(
    links.map(link => [
      link.characterId,
      link.news.map(news => heardAs(link, news)),
    ]),
  )
}

/**
 * What's said as a strip's links change: each piece of news that's new since, in the order the
 * view gives it, the asks first, then each link gone; nothing as news goes, or for what was there
 * before.
 * @param before - The links as they were.
 * @param now - The links as they are.
 */
export function newlySaid(before: AlsoLink[], now: AlsoLink[]): string {
  const heard = new Set(
    before.flatMap(link => link.news.map(news => heardAs(link, news))),
  )
  const fresh = now.flatMap(link =>
    link.news
      .filter(news => !heard.has(heardAs(link, news)))
      .map(news => newsSaid(link.name, news)),
  )
  const still = new Set(now.map(({ characterId }) => characterId))
  const gone = before
    .filter(({ characterId }) => !still.has(characterId))
    .map(({ name }) => endedSaid(name))
  return [...fresh, ...gone].join(' ')
}
