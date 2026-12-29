# The small ones (items 217, 215, 216, 210, 163, 212 and 218)

Part of [batch 25](README.md). Code is cited as path:line, in the app (at 02ab76a), or in the module
(fvtt-sending-stone, at 706724f) where it says so. All that's built here but 210 and 163 is the
app's alone, and sends the game nothing new: the same with any module, Midi-QOL and dnd5e.

**What's worth building.** 218's note kept twice, as it alone leaves something wrong behind (about
80 lines, tests aside); then, only because each is small, 217 (20), 215 (35) and 216's five (65).

**The tries.** All of the app's part was built as a throwaway and run on 2026-12-27. Types and lint
are clean, and so is Jest once the tests named here are changed. Of the browser suites nearest to
it, companions, links and uses pass. Notes and partynotes did with another rule for 218: run them
again, with notesoffline, notesorder and activities, which weren't run.

## 217. Two quick taps on a creature's picture choose the one beside it

**Is it seen on a phone?** Yes, but by few. Where the row over the sheet has no room for names, only
the creature chosen shows its own. Tap another, and the first shrinks from its name to its picture,
so what comes after slides left, by 145 px for a name of 17 letters. Of four in the row, tapped in
the middle, 1 of 12 pairs went wrong at 390 px (from the character to the first companion: it gave
the second), and 3 of 11 at 320 px. With one companion it can't happen.

**The change** is in `src/features/sheet/components/row-roll/use-no-second-tap.ts` alone, which
takes no second tap in one spot for half a second where what was tapped has moved. `footOf` (:24)
becomes `hasMoved(on, box)`, by 1 px or more, across as well as down, and `[role=tab]` joins the
selector at :74. Its one caller, the character's pane (`use-row-rolls.ts:39`), is there, hidden,
while a companion's is shown. A tab that stays where it was changes nothing. One test in
`use-no-second-tap.test.ts`: a tab moved 145 px along, and a tap on another in its spot, which isn't
taken. No e2e check: no suite has a name long enough. Seen: 0 of 12 and 0 of 11 go wrong, and the
character tapped right after a companion is still chosen.

Changed on 2026-12-28 to match the build: the sheet's own tabs are guarded alike: on a phone each
gives up its name as the next is chosen, so the one after it slides along. The `toasts` suite tapped
them faster than a player can, so it now waits between two taps in one spot (`e2e/player-pace.mjs`).

## 215. Other buttons whose words are hard to read

At least 4.5 to 1 is wanted. On the light theme's card and page, then the dark's:

| Button                       | In `src/features/sheet/components/action-chips/`                     | At rest                        | Under the pointer              | Its look                                                     |
| ---------------------------- | -------------------------------------------------------------------- | ------------------------------ | ------------------------------ | ------------------------------------------------------------ |
| Cast and Use, a check's, End | `plain-use-chip.tsx:59`, `check-chip.tsx:112`, `enchant-chip.tsx:62` | 5.72, 5.32, 5.11, 5.66         | 4.96, 4.64, **4.36**, 4.86     | `use`: `bg-primary/10 text-primary-text`, its ring `primary` |
| An attack's bonus            | `attack-chip.tsx:25`                                                 | **4.16**, **3.88**, 6.08, 6.82 | **3.56**, **3.34**, 4.90, 5.48 | `attack`: `bg-attack/15 text-attack-text`, its ring `attack` |
| Damage, healing (batch 24)   | `damage-chip.tsx:53`, and two `damage-button.tsx` elsewhere          | 4.66 and up                    | the same                       | as it is                                                     |

**One rule for all: the tint stays as it is, and a ring says the pointer is on it.** In
`src/features/rolling/constants.ts:70`, `DAMAGE_TINTS` and `DAMAGE_HOVERS` become `ROLL_TINTS` and
`ROLL_HOVERS`, and gain `use` and `attack`, which the four buttons take. `attack-text` is the
stylesheet's own, darker in the light theme: the bonus is then 5.47 and up, at rest too, which is
all a phone shows. A description's links, 11 and up, stay. Where they can't be pressed, Cast, Use
and a check's button have `cursor-not-allowed opacity-50` in place of the ring, and End isn't drawn.
An attack's and a damage button, grayed by `RollButton`
(`src/features/rolling/components/roll-button/roll-button.tsx:70`), keep the ring in a gone
companion's locked pane, as damage does today. Leave that: only a mouse shows it.

**Tests.** `src/app/globals.test.ts:236`, which works contrasts out, reads all four (today's classes
fail it, at 4.16 and 4.36). `actions-tab.test.tsx:327` expects `text-attack-text`. Seen as drawn,
light then dark: the bonus 5.89 and 6.14, Use 5.70 and 5.14, the same under the pointer.

Changed on 2026-12-28 to match the build: the four buttons themselves have tests besides the
colors': each keeps its tint and is ringed under the pointer, and Cast, Use and a check's button
have no ring where they can't be pressed.

## 216. What batch 24 left besides

- **a. Enter held on the dice tray's Roll** rolls at each repeat: 8 rolls in ten presses' time. The
  guard of three other buttons (as `src/features/rolling/components/roll-menu/choice-menu.tsx:95`),
  an `onKeyDown` that stops a repeated Enter, goes on it too (`dice-tray/dice-tray.tsx:122`): then 1
  roll. The tray's plus and minus go on repeating. One test in `dice-tray.test.tsx`.
- **b. "Ask the table" once the game takes no asks** says "Not posted to the table", but not why.
  `sendAsk` (`src/features/rolling/hooks/use-table-rolls.ts:772`) refuses it as `sendUse` does a use
  (:391), with `untaken('ask', …)`, which says why: the game isn't taking rolls now, can't be asked
  yet, or isn't sent rolls from this device. The check before it goes from
  `src/features/sheet/components/character-pane/link-actions.ts:65`. One test in
  `use-table-rolls.test.tsx`, three ways, taken from :3007's.
- **c. Sorcerous Burst's 1d8 in its text.** Its number is `1d8x4=8`, an 8 throwing another, so the
  text's bare 1d8 isn't taken for the same dice: pressed, it rolls one d8 of no kind, and a hit's
  damage stays owed. In `src/features/sheet/components/description-link/row-link.ts:175`, a text's
  bare die counts among its number's, whatever is done to those: `tallyOf` counts each size bare as
  well, and `diceMatch` reads that for "less", never for "same". So only a cantrip's or a feature's
  press changes; a weapon's 2d6 beside its `2d6r<=2` is as it was. It then does as every cantrip's
  dice do: rolls what a hit owes, asking its kind; else asks whether to cast or roll the dice alone.
  Never by a name: homebrew's that explode, reroll or are kept highest are met alike (tried), though
  of dnd5e's own, in either release, only this spell needs it. One row in `row-link.test.ts`.
- **d. "Cast with maximum damage" while its damage is owed** rolls what's owed and casts nothing.
  It's to say "Roll maximum damage" then, and "Modify damage…". `viewOf`
  (`src/features/sheet/components/action-entry/utils.ts:107`) gives a `verb`, none while the
  action's damage is owed; `action-chips.tsx:67`, `actions-tab.tsx:563` and :741 hand that on in
  place of `verbOf`; and `damage-chip.tsx:31` loses its default, "Use". It goes on top of item 202
  ([held-and-numbers.md](held-and-numbers.md)), which changes the same line (:132):
  `const { activity } = action` goes, 202's
  `const numbers = numberGoes(!!rolling?.numbersAlone, held?.get(action.id))` stays, and then comes
  `const { asksKind, verb } = owedOf(action, rolling)`, a small function beside it, as `viewOf` is
  at 14 of the 15 the linter allows. The stand-in of 202's new cases in `action-entry/utils.test.ts`
  needs `asksKind: () => false` and `owes: () => false`, and one expectation changes,
  `owed-kinds.integration.test.tsx:340`. In Help (`src/features/help/constants.ts:103`), "such as
  Cast with maximum damage" gains ", unless its damage is still yours to roll".
- **e. A second main landmark** on three pages that say a sheet isn't open here: `<main>` becomes
  `<div>` in the `not-found.tsx` of `src/app/campaigns/[id]/characters/[actor]/`,
  `src/app/campaigns/[id]/party/[group]/` and `src/app/characters/[id]/party/[group]/`, as the
  layout has the page's own (`src/app/layout.tsx:47`). Seen: 2 before, 1 after. No test. They stay
  three, as they differ in words, picture and link.

Changed on 2026-12-28 to match the build: d goes further. `viewOf` gives what's owed to the row's
damage as well (`owed` on `DamageTarget`, `action-entry/types.ts`), so that its number's menu and
dialog are made of the dice that the game says are owed: cast with a higher slot, they're more than
the row's own, which "Modify damage…" would have shown. The menu's heading names them too, after a
critical hit as well, as the tray's own does (`damageMenuChoices`, there). And where "Turn off Cast
with no slots left" grays a row by the slot that its own cast took, its number rolls what's owed
first, and so do the dice in its text; it rolled the damage on its own, what was owed left in the
tray (`damageTarget`, `action-entry/utils.ts`; older than the batch). A concentration spell's
number, let go before its damage is rolled, stays lit until it is (`viewOf`, there). And damage
refused because the game can't find it any more is owed no longer, where each press of the number
went to it again (`damageUnmade`, `src/features/rolling/utils/roll-states.ts`).

## 210 and 163. The module's words

With the module's part of this batch. Nothing else in its README.md or PROTOCOL.md is untrue since
v0.64.0-rc. 163's check in `companions` passes with the module's rule for it, `midiAverages` (module
`scripts/later-dice.mjs:653`), made to answer no, where `uses` and `later-dice` with `MIDI=1` fail:
they hold that rule, and the message now says so. No count changes.

| Where, in the module                                                 | Its words then                                                                                                                                                                                                                                                                                                          |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| README.md:1488, and its last sentence (:1494), so that the two agree | **While nobody is in the app, your Foundry asks it less.** A quarter of an hour after the last page of a campaign in the app closes or goes to the background, yours or a player's (with an app before v0.64.0, a minute or two), Sending Stone asks it every 20 seconds … With an app before v0.50.0, nothing changes. |
| PROTOCOL.md:3389                                                     | (the Sending Stone app: no page of the campaign's, a player's or the Gamemaster's, has asked for a character's table, a party sheet, a companion or a player's notes for a quarter of an hour, or, before its v0.64.0, for a minute or two)                                                                             |
| `test/fvtt/companions.mjs:1106`, what "Midi's averaged damage" says  | an attack whose damage Midi-QOL has rolled itself, at its average, leaves none due: Brakka's with its setting at npc, Thorin's at character; at none, Brakka's is due (what the module makes of that setting itself, uses and later-dice hold)                                                                          |

## 212. Two Foundry tabs open as the same Gamemaster

Not built, and off ROADMAP.md: the owner's Gamemaster account can't be logged in to a second time.
Should it come up in a second tab of one browser, a small mend will do: that tab asks over the
browser's own channel whether another is open, and tells the Gamemaster to close one. On a second
computer, the two have to agree which one speaks, over Foundry's channel, which the module doesn't
use today. That touches `isBridge` and `checkBridge` (module `scripts/bridge-role.mjs:15`,
`scripts/bridge.mjs:180`) and the heartbeat, and needs the first harness with two clients.

## 218. A new note kept twice

**Today.** A player saves a new note, and their signal goes once the app has it. No answer comes;
the page reads the journal again to see whether the note is there (`create`,
`src/features/notes/hooks/use-notes.ts:414`), and that fails too. The editor says so, and Save again
keeps a second one, as the server names each note itself (`src/db/notes.ts:437`).

**Seen instead.** The same words first, "Sending Stone couldn’t be reached. Your text is still
here.", then one note, saying what was typed last. Changed since, by the Gamemaster or on the
player's own other device: "It changed while you were editing…", as for any other note.

**The change.** The page gives each new note its id. The server refuses a second note of one id, and
never changes one by a POST. The page, which knows what it sent, settles it.

| Where                                                                                                                                                                                              | What                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NoteInput` (`src/types/notes.ts:196`), `noteInputSchema` (`src/schemas/notes.ts:31`)                                                                                                              | The POST's body gains an optional `id`, 16 letters and digits: `id: z.string().regex(NOTE_ID).optional()`, handed on for a chapter too                                                                                                                                                                                                                                                                                                                                                               |
| `newNote`, `newChapter` (`src/features/notes/components/journal-modal/journal-modal.tsx:264`), `NoteDraft` (`src/features/notes/types.ts:26`), `inputOf` (`src/features/notes/utils/editor.ts:30`) | The draft begins with `id: newNoteId()` (`src/utils/note-id.ts:19`, which works in a page), keeps it while it's open, and sends it with every Save                                                                                                                                                                                                                                                                                                                                                   |
| `createNote` (`src/db/notes.ts:417`)                                                                                                                                                               | It takes a `NoteInput`, and the note's id is `input.id ?? newNoteId()`. First, right after `readBook`, `if (input.id && (held.notes.has(input.id) \|\| held.writes.has(input.id)))`, it returns `{ ok: false, status: 409, reason: 'changed' }`. It has one caller, the route that all of a journal's addresses share                                                                                                                                                                                |
| `madeFrom` (`src/features/notes/utils/answers.ts:83`)                                                                                                                                              | Finds a note by its id, where it says just what was sent, the ends of both bodies trimmed; `idsOf` goes                                                                                                                                                                                                                                                                                                                                                                                              |
| `src/schemas/notes.ts:12`, `src/db/notes.ts:413`, `src/lib/routes/notes-routes.ts:212`                                                                                                             | Three comments that say the id never comes from the page, reworded                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| New tests                                                                                                                                                                                          | `src/db/notes.test.ts`: refused, with nothing written, where the id is there, waiting or in Foundry; made under it where it isn't. `use-notes.test.ts`, each after a Save whose answer is lost: a line more; two such Saves, then a third; a line added on another device since, refused and nothing lost; a text that ends in a space, trimmed by Foundry; a chapter whose title is typed on. `note-editor.test.tsx`: answer and book both lost, a line more, Save: both POSTs have one id          |
| Changed tests                                                                                                                                                                                      | The stand-in `src/mocks/notes-server.ts` keeps the id it's sent, and answers 409 for one it has; five expected bodies have an id (three in `note-editor.test.tsx`, one each in `chapter-form.test.tsx` and `game-table.notes.integration.test.tsx`); `notes-routes.test.ts:402` and `src/schemas/notes.test.ts:80` refuse only an id of another name or shape; what `use-notes.test.ts:85` sends, and its case at :492; two snapshots of `refusals.golden.test.ts`. No e2e check: both ends are held |

After no answer, or that 409, the journal has been read again (`use-notes.ts:408`). Where the note
says what's sent now, it's kept. Where it says what an earlier Save sent, it's changed as any other
is, from its own stamp, so today's rules for a change decide. Otherwise the refusal stands, and the
text stays. Where that read fails as well, one more Save settles it. Until then, after a 409, the
editor says "It changed…", though nobody else changed it (read, not tried). In `use-notes.ts`:

```
// Beside `books`: what each new note was sent as, by its id, until one is answered.
const sentAs = new Map<string, NoteInput[]>()
const LEFT_OPEN = new Set(['network', 'changed'])
// `create`, below `change`, on which it now depends:
const { id = '', role, title, body, chapterId } = input
const sent = [input, ...(sentAs.get(id) ?? [])]
sentAs.set(id, sent)
let answer = await write('', 'POST', input)
if (!answer.ok && LEFT_OPEN.has(answer.reason)) {
  const { view } = books.get(api) ?? {}
  const made = sent.map(each => madeFrom(view, each)).find(Boolean)
  if (made && madeFrom(view, input)) {
    answer = { ok: true, stamp: made.stamp }
  } else if (made) {
    const entry = role === 'entry' && { body, chapterId }
    answer = await change(id, { title, ...entry, stamp: made.stamp })
  }
}
if (!answer.ok) return answer
sentAs.delete(id)
return { ...answer, id: answer.id ?? id }
```

No change of the database. Its key `@@unique([bookId, noteId])` (`prisma/schema.prisma:802`) lets in
one of two Saves at one moment, but isn't enough alone: its row goes an hour after the game has made
the note (`MADE_KEPT_FOR`, `src/db/note-sync.ts:41`). The module has always taken the id from the
app, and makes one page of it however often it's told (module `scripts/command-notes.mjs:161`). Who
writes still comes from the seat alone. A page from before sends no id: as today. If the app is put
back, a new page's new note is refused, 400, its text kept, until the page is loaded again.

Changed on 2026-12-28 to match the build: where the journal can't be read again after that 409
either, the editor says "Sending Stone couldn’t be reached. Your text is still here.", as one more
Save settles it; so `create` asks whether what it reads is up to date (`upToDate`), which the code
above hasn't. And the server takes a change or a delete from the stamp of the change that made the
note, where Foundry still says just what that wrote (`sawAsIs`, `src/utils/notes/view.ts`): the game
making the note meanwhile isn't someone changing it. That was so before the batch too, for any note
edited right after it was saved.

**Why the server doesn't settle it.** That was built too: a POST of an id that's there changed the
note, wherever its last change was the writer's own. It goes by the writer's name, and by a stamp it
has just read, so it can wipe out newer words that the page never saw. Both were run in a browser,
with the real module in the suites' stand-in Foundry. A first Save has had no answer, and then:

| What happens                                                 | As above                                                        | The server settles it                                               |
| ------------------------------------------------------------ | --------------------------------------------------------------- | ------------------------------------------------------------------- |
| a line more is typed and saved                               | one note, with the line                                         | the same                                                            |
| a line is added on the player's laptop, then the phone saves | "It changed while you were editing…"; the laptop's line is kept | the editor closes as if all was well; **the laptop's line is gone** |
| the first Save is heard only after the second                | 409; the newer text is kept                                     | 201; **the older text is back**                                     |
| the text ends in a space, and Foundry trims it               | kept                                                            | "It changed…", though nobody else changed it                        |

On Postgres the second and third came out the same. All the third needs is a gateway's time-out: the
page reads any 5xx as no answer (`src/features/notes/utils/answers.ts:53`), while the server may
still be at work. Today the same moments leave a second note, and lose nothing.

**Found beside it**, older, and not built. A player's own note that ends in a space, as a phone's
keyboard often leaves it, may say "Last changed by Gamemaster in Foundry": the module marks a page
by the text as sent (module `scripts/command-notes.mjs:377`, :419), and takes one that differs for
changed in Foundry (module `scripts/journals.mjs:946`). It isn't proved: it takes a Foundry that
trims what it keeps, which the stand-in doesn't. If the table shows it, sending the body trimmed, as
the title is (`inputOf`, `changeOf`), should mend it: ROADMAP.md's check 21 looks for it, and its
item 222 has it. And an edit's Save whose answer is lost, pressed again, is refused with "It
changed…" over their own words. It stays: ROADMAP.md's item 221.

## Left out: the rest of 218

None is worth its lines, and they can leave ROADMAP.md with that said:

- **Buttons off while what they sent is on its way**, about twenty. Tab goes on to the next one (in
  Chromium 141, no other tried): nobody begins again at the top, though the roadmap says so.
- **Two quick taps on a description's dice, its damage owed:** one roll too many, nothing spent.
- **A menu of kinds in the corner of the screen** needs its row to leave the sheet while a right
  click's menu is open on it. It can still be read and pressed.
- **Enter held** on a note's Cancel, or in its title: an editor opened again, or blank lines.
- **A journal's header a line taller**, with a phone's words alone made larger: for a moment.

## Words for CHANGELOG.md and ROADMAP.md

In CHANGELOG.md's v0.64.0-rc, under Fixes but for the last; an entry that gains a sentence gains its
item too. ROADMAP.md loses 163, 210 and 215 to 218; 212 has left it already.

| Item       | Where                  | Words                                                                                                                                                                                                                                                                |
| ---------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 218        | new                    | **A new note is kept once.** Where the answer to its first Save was lost, as on weak Wi-Fi, Save pressed again kept a second one. With any module. (app, item 218)                                                                                                   |
| 217        | new                    | **Two quick taps on a creature's picture choose that creature.** The first made room for its name, and the second could land on the one beside it. With any module. (app, item 217)                                                                                  |
| 215        | in item 205's (:138)   | The same goes for Cast, Use, a check's button, an enchantment's End and an attack's bonus; and the bonus is darker in the light theme, where it was hard to read at rest too.                                                                                        |
| 216a       | in item 201's (:126)   | The dice tray's Roll rolls once too, where it rolled again at each repeat.                                                                                                                                                                                           |
| 216b       | in item 205's (:97)    | "Ask the table", chosen so, now says why it wasn't posted.                                                                                                                                                                                                           |
| 216c, 216d | in item 204's (:67)    | The 1d8 in the text of the 2024 Sorcerous Burst is rolled so too, though its number throws another d8 at each 8. While a spell's or a feature's damage is owed, its number's menu says Roll maximum damage, where it said Cast with maximum damage and cast nothing. |
| 216e       | new                    | **A page that says a sheet isn't open here has one main part.** A screen reader found two on three such pages. With any module. (app, item 216)                                                                                                                      |
| 163, 210   | new, under Maintenance | **The module's words are true again.** Its README.md and PROTOCOL.md say that the app is asked less a quarter of an hour after its last page closes, and a check of `companions` says what it holds. (module, items 163 and 210)                                     |

## Order, and what to try at the table

217, 216c, 215, 216a, b and e are built beside the batch's other parts, none of which uses what 215
renames; 216d on top of 202; 210's and 163's words with the module's part. 218's note goes last, in
a commit of its own: it changes how players' words are kept, so it's the first to take back. If the
week runs short it's the first to leave, as one note too many can be deleted; then 216c.

On the first evening: where the signal comes and goes, a player saves a new note, types on, and
saves until it says Saved: one note in Foundry's journal. And a note that ends in a space: who does
the app say changed it last? It should be the player. The others need no step of their own.
