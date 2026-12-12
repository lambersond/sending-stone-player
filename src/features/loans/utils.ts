import { GIVE_BACK, LINK_STATUS, TAKE_BACK } from './constants'
import { askedWords } from '@/utils/ask-words'
import type { AlsoLink, LinkNews, LoanEnd } from '@/types/loans'

// A character its campaign's Gamemaster lends to another of its players (item 107): what a guest's
// "Also playing" strip (P1) says of its links' news, in their status lines, to a screen reader by
// their names, and once, politely, as it comes, and as a link goes; what the lent page's cog says
// and Give back asks; what the page says once its character was taken back (P8); and what its
// player is told of it lent out (P5, P6), and Take back asks.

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

/**
 * What a lent character's cog says of it, at the guest's page for it, and its button: "Thorin is
 * lent to you." and "Give back Thorin".
 */
export function lentCogWords(name: string) {
  return { line: `${name} is lent to you.`, label: `${GIVE_BACK} ${name}` }
}

/** What Give back asks first, Cancel focused: its title, its words and its confirm's. */
export function giveBackWords(name: string) {
  return {
    title: `Give back ${name}?`,
    body: `You stop playing ${name}. Your Gamemaster can lend ${name} to you again.`,
    confirm: GIVE_BACK,
  }
}

/**
 * What the guest's page for a character says once it was taken back (P8): its heading, who took it
 * back and what became of the guest's rolls, and the way back to the guest's own character.
 */
export function takenBackWords({ name, byGm, back }: LoanEnd) {
  const who = byGm ? 'Your Gamemaster' : `${name}’s player`
  return {
    heading: `${name} was taken back`,
    body: `${who} took ${name} back, so you no longer play ${name}. Rolls you sent that hadn’t reached the game yet were dropped.`,
    back: `Back to ${back.name}`,
  }
}

/**
 * What the absent player is told of their character while it's lent, on its page, in its cog and
 * under its row in their characters list (P5, P6): who plays it, by their character, as players see
 * each other, and that their Gamemaster lent it. No case for a name in "s": "Bras’s player".
 * @param guest - The name of the character it's held through.
 * @param name - The character's name.
 */
export function lentOutWords(guest: string, name: string): string {
  return `${guest}’s player is playing ${name} for you, lent by your Gamemaster.`
}

/**
 * What the absent player's cog says of their character lent out, and its button: the line, and
 * "Take back Thorin".
 * @param guest - The name of the character it's held through.
 */
export function lentOutCogWords(guest: string, name: string) {
  return { line: lentOutWords(guest, name), label: `${TAKE_BACK} ${name}` }
}

/**
 * What Take back asks first, Cancel focused: its title, its words and its confirm's. The rolls are
 * those that haven't reached the game yet, as one the game has fetched is made all the same.
 * @param guest - The name of the character it's held through.
 */
export function takeBackWords(guest: string, name: string) {
  return {
    title: `${TAKE_BACK} ${name}?`,
    body: `${guest}’s player stops playing ${name}. Rolls they’ve sent that haven’t reached your Gamemaster’s game yet are dropped.`,
    confirm: TAKE_BACK,
  }
}
