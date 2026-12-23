/**
 * Who a table page is for (#156): a character's player, or its campaign's Gamemaster at the
 * character's sheet, rolling as it.
 */
export type SeatRole = 'player' | 'gm'

/**
 * Each table-page string that names the Gamemaster, as the character's player reads it, and as the
 * Gamemaster reads it at the character's sheet, where the game is their own: "your game", "you
 * aren't viewing", "Your game asks". The player's are as they always were, to the character.
 */
export type SeatWords = {
  /** The game rolls are made in, in a sentence. */
  game: string
  /** Who isn't viewing a target's level or scene. */
  notViewing: string
  /** Whose targets defend themselves, as Midi-QOL's active defence has them. */
  targets: string
  /** Who can apply an enchantment from its card. */
  applies: string
  /** Who puts an enchantment for someone else's item on from its card. */
  putsOn: string
  /** Who places what a summoning summons in Foundry, from module 0.54.0. */
  places: string
  /**
   * Who finishes a use from its card in Foundry, in a sentence, from module 0.58.0 a summoning
   * whose creature isn't in Foundry, and from module 0.61.0 any spell the app can't use itself:
   * "your Gamemaster finishes", "you finish".
   */
  finishes: string
  /** The same, as an action's row notes it: "Gamemaster finishes", "You finish". */
  finishNote: string
  /** Who transforms from a transformation's card in Foundry, from module 0.58.0. */
  transformsFromCard: string
  /**
   * Who transforms those a transformation with a choice is cast at, from module 0.59.0, from its
   * card in Foundry: "your Gamemaster transforms", "you transform".
   */
  transforms: string
  /**
   * Who can check in Foundry who an area catches, from module 0.61.0: "your Gamemaster can check",
   * "you can check".
   */
  canCheck: string
  /** Said of a roll the game made blind. */
  hidden: string
  /** The heading over the saves the game asks for. */
  asks: string
  /** A tab's mark, read aloud, that the game asks for a roll. */
  asksForRoll: string
  /** The tray, while no roll is sent to the game. */
  notSent: string
  /** Who was told of a sheet too large to send. */
  told: string
  /** A sheet that hasn't arrived. */
  noSheet: string
  /** A character no longer in its campaign. */
  addBack: string
  /** The combat tracker with no combat, but for an encounter begun that isn't the tracker's. */
  noCombat: string
  /**
   * The combat tracker with no combat under way, while the seat's character, or a companion of it,
   * waits to roll initiative into the Gamemaster's tracker's encounter before Begin Combat (v0.45).
   */
  rollInitiative: string
  /** The game, live. */
  connected: string
  /** The game, not heard from lately. */
  unheard: string
}
