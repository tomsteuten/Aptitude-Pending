# Playtest findings — phase 9 (prototype 19 → 20)

Contains spoilers. Roadmap phase 9 is the review round. For this round the owner chose to use **two AI playtest reviews** of prototype 19 (the whole game, Stage 1 to the next morning, on the live site) instead of running a new round. This note summarises what they found and what was done about it.

**Source.** The reviews' full text is not stored in the repository. This note was written from the findings the owner passed on with the phase 9 prompt, so it records findings, not quotations. If the reviews are kept somewhere, link them here.

## What the reviews found

Grouped by where in the game the problem sits. "Fix" is what prototype 20 does about it.

### Reading the screen on a phone

| Finding | Fix |
|---|---|
| Toasts on a phone sat over the main column, covering text and controls. The first-start toast (*"Sound is on."*) sat over the About you form the player had just been asked to fill in. | A toast now takes the header bar's place at the top of the screen, one at a time, and never sits over the page. The screenshot check showed the desktop corner toast also sat over the About you form at 1280, so this applies on every screen size. ([`ui.md`](ui.md#toasts)) |
| Toasts outlived the page they belonged to. | Toasts are cleared when the page changes. The bell keeps them, as before. |
| The voicemail player showed no length until Play, so it looked empty or broken. | The player loads the recording's length up front (`preload="metadata"`); the recording itself still loads on Play. The missed-call label now reads *0:18*, to match the length the player shows. ([`sound.md`](sound.md#the-voicemail-stage-3-built-in-prototype-16)) |

### Expectations

| Finding | Fix |
|---|---|
| The posting's *"about eight minutes"* read as the length of the whole game, so Stage 2 felt like an unexpected extension rather than the job beginning. | The posting adds that the role starts this evening, straight after the application. ([`opening-sequence.md`](opening-sequence.md#prototype-20-changes-phase-9-review)) |

### The final stage, *Departure*

| Finding | Fix |
|---|---|
| On a phone the four choices came after the whole 29-bed list, so the decision was a long scroll away. | The choices come first, straight after the player's own place; the bed list follows them. ([`stage-4.md`](stage-4.md#the-screen)) |
| Refusing in Stage 3 (*Do not confirm*) did not visibly matter. The *Records checked tonight* table said *Not confirmed*, but not what that meant, and the endings did not mention it. | *Records checked tonight* now says in a sentence what the player did with each record and what it means now. Every ending says which records the player confirmed, and where refusing changed the outcome, says so (*"Your place is kept: you did not confirm your own record, so your review had no basis."*). |
| The Service's plain moment explained the mechanism (*"We do not choose. You choose. We apply."*) but not why a place matters, or why the departure kept moving. | The Service adds one line: a place is protection, and the departure has moved earlier all evening because what it protects against is coming sooner. Still no "I", still "We" only in the key line. |

### People

| Finding | Fix |
|---|---|
| Ellery's bees were only in their Stage 2 note, which a player who never opened Ellery's record does not see, so the next-morning line about the bees landed for some players and meant nothing to others. | Ellery's record in the Stage 3 check, which every player who reaches it must answer, gains one line in Ellery's own words: *Dependants who would relocate* · *"None. Two hives on the allotment, if bees count."* ([`stage-3.md`](stage-3.md#3-record-check)) |

## Not done, or left for the owner

Listed in the phase report too.

- **The bed list is not folded away.** The choices now come before it, which answers the finding; folding it as well would hide the evening's board from everyone, so it stays open, after the decision.
- **A toast briefly covers the header** (the departure, the bell, the sound button) for its few seconds. That is the cost of never covering the page; the toast has its own close button.
- **The player's own Stage 3 record does not gain a matching *Dependants* line.** It would mirror Ellery's nicely, but it is a new line on the sting screen; worth considering only if players miss the parallel.

## To watch in the next human playtest

- On a phone, does anyone notice the header briefly giving way to a toast, or miss what it said?
- Does the posting's *"the role starts this evening"* change whether Stage 2 feels like the job or like a surprise?
- At *Departure*, do players who chose *Do not confirm* in Stage 3 now see that it protected someone?
- Does the bees line in the Stage 3 check make confirming Ellery's record harder?

## Human playtest after prototype 20 (one player)

The owner's notes from one human playtester. **Nothing below is built yet.** Each item says where the proposal lives, so a later phase can build it or decide against it. Phase 11's final review pass should consider them first (see the [roadmap](roadmap.md#next)).

**What worked**

- The game felt **eerie**, and that **drove their curiosity**.
- **Ellery's voicemail** was the moment they liked most.

**Findings and proposals**

| Finding | Proposal (not built) | Where |
|---|---|---|
| Confused that they ranked **31 of 31** and were still **offered the coordinator role**. The offer never links the ranking to the offer, so it reads as a mistake rather than a design. | Add one line to the offer: *"Candidates ranked last are offered this position."* It makes the link deliberate and unsettling without explaining why (the Service recruits the people its own rule would leave out). | [`opening-sequence.md`](opening-sequence.md#proposed-not-built-the-offer) |
| Nitpicked that the job title, *Allocation coordinator*, has no capital C. | **Keep sentence case** for now. It is the portal's house style (*"Final allocation"*, *"Bed allocation"*), common in UK job adverts. Revisit only if another tester flags it. | — |
| *(Owner's idea, prompted by the voicemail)* More voice and sound effects. | **Add voice sparingly:** the voicemail works because it is the only human voice in the game. Proposed: (1) 0347's Stage 3 message as a short voice note; (2) the boarding announcement, faint, at *Departure*. Held back: the Service never speaks aloud; no voice for Haddad and Okonkwo; Ellery's next-morning line by voice only if players ask for more after (1) and (2). | [`sound.md`](sound.md#proposed-not-built-more-voice-sparingly) |

**Found while checking the offer.** It reads *"We can offer you the position of Allocation coordinator."*, but the bible says the Service says "We" exactly once, at *Departure*. Proposed, with the line above: *"The position of Allocation coordinator is offered to you."* (see [`opening-sequence.md`](opening-sequence.md#proposed-not-built-the-offer)).

**To watch next time:** whether players still question being offered the role after ranking last, and whether 0347's voice note is mentioned the way the voicemail was.

## Blind AI review 1 after prototype 20

The first blind AI playtest (method below). Its full text is saved in [`playtest-reviews/2026-12-01-blind-ai-1.md`](playtest-reviews/2026-12-01-blind-ai-1.md): 21 findings, two runs (desktop and phone), what it never found out, and what worked. Numbers below are the review's.

**What worked, so it is not cut:** the Item 03 strikethrough with the player's own signature; the player's answers used against them (*"Undisclosed health is ranked last"*); the tipped chair in the registration-hall photo; Haddad's and Okonkwo's answers back; endings that speak to what the player did.

### Fixed in prototype 21

| # | Finding | Fix |
|---|---|---|
| 03 | The log rewrote itself: after approval it read *"L. Brennan, R. Ellery notified: no place."*, then once Stage 3 began the same entry read *"30 applicants notified: no place."* | A bug: the log line was worked out from the current stage's allocation, which is empty once Stage 3 begins. It now uses the allocation that was approved, and never changes. |
| 02 | *"You considered option A"* when the cursor only rested there; on a phone, an option the player never tapped. | Only deliberate attention counts: a mouse pointer moved onto an option, or keyboard focus. Touch never counts, nor a resting pointer that has not moved. ([`opening-sequence.md`](opening-sequence.md#prototype-21-changes-blind-ai-review-1)) |
| 10 | The console line (*"Some of what I leave won't be on the page."*) pointed at the hidden clue chain, which was cut. | Reworded so it promises nothing that is not there. |
| 05 | Ellery *"passed over for any place released tonight"*, yet selectable under *Give your place*. | The line now says what it means: passed over only if your place is released; you can still give it to them yourself. ([`stage-4.md`](stage-4.md#records-checked-tonight)) |
| 07 | Bed C-30 ignored clicks, with no feedback. | C-30 is a button that says why it cannot be allocated from the board. ([`stage-2.md`](stage-2.md#prototype-21-bed-c-30-says-why)) |
| 18 | Item 05, the rule that later ranks the player last, showed no result; on a phone it was only inside *Details*. | Item 06 opens with one line: *"Item 05 applied. Intake 15 criterion: {criterion}."* (not a receipt screen: nothing differs, so a screen would add a click and no information). |
| 21 | *"it's us"* on Item 08 was about 6 px tall on a phone (and about 9 px on a desktop). | The words are drawn as text over the cell at a readable size on every screen. |

### Open: design questions for the owner

Not built. Each needs a decision before it is worth building.

- **08 — playing in the morning.** The fiction assumes an evening (*"Night shift"*, *"tonight"*, closing 23:59). At 10:00 the player read *"Good morning"* on a night-shift briefing, and saw the departure move to a time already past. Options: time-of-day wording, or keep the story in the evening whatever the real clock says.
- **11 — Haddad's reply buttons.** *"I chose you / I didn't choose you"* fit Okonkwo's message, not Haddad's question (*"Is there room for us in Intake 15?"*).
- **06 — Ellery back on the board.** *"Notified: no place"* at the end of Stage 1, then applicant 30 on the Stage 2 board.
- **19 — the sound toast hides the departure** at the very start (the phase 9 trade-off). Proposal: a small in-page line at the top of About you instead (*"Sound is on · Turn sound off"*), covering nothing.
- **14 — replays look identical.** Lottery gives exactly the same order as Greatest need. Item 03 always being overridden is the design; Lottery could at least shuffle the middle of the table (Ellery 30th and the player 31st kept).
- **12 — declining changes almost nothing.** One line acknowledging the refusal.
- **20 — the phone record panel** covers about half the bed board.
- **16 — the voicemail arrives after Ellery's record check.** Only half right: it still comes before the player's own check, so it can change that choice. Moving it earlier would make refusing more likely, and the warning more leading.

### Working as designed (no change; watch in later playtests)

- **01 — the frozen spinner.** The Unapplied ending's designed glitch; the spinner does stop once the result shows. Reading it as a stalled request is the intended effect.
- **04 — 0347 acting after departing.** Deliberately unexplained; the reviewer guessed *"ghost in the machine"*.
- **09 — "3 figures".** Felt before understood. If it should connect, the 31-of-31 screen could refer back to *"Places: 31 → 30"*.
- **15 — Approve only.** Approving the allocation in your own name is the Stage 2 sting; Withdraw is the refusal. Consider saying so near the button.
- **17 — no unread badge on the bell.** Deliberate since prototype 12: stings are read once seen.
- **13 — the ordinary items read as filler.** Added on purpose in the clarity pass, but this is the first sign they may be padding (*Brisk, not long*). Flagged, not cut.
- **Unanswered questions** (what happens to people with no place, the sister, 0347, 0402, 0419) are ambiguity the bible keeps on purpose. The console line (10) was the exception, now fixed.

## Running a blind AI playtest

For AI reviews with no knowledge of the game, as used after prototype 20:

- Start a **new Claude Code cloud session with no repository attached**, on the personal environment **"Playtest reviewer"**. Its network allows only `tomsteuten.github.io` and package registries. With no repository, nothing loads `CLAUDE.md`, the story bible or the README, all of which carry spoilers. Do not open the session on this repository.
- Turn off connectors (such as Google Drive) for that session if anything about the game might be in them.
- Use this prompt unchanged. Avoid words that tell the reviewer what to look for (horror, complicity, "it turns on you"):

  > Here is a short browser game: https://tomsteuten.github.io/Aptitude-Pending/
  >
  > Play it once from start to finish, in one sitting, as a first-time player would. Make the choices you would actually make. Then play it again at phone size (390×844), making different choices where you can.
  >
  > Don't look up the game, its repository or anything written about it. Use only what the page itself shows you.
  >
  > Then be harsh. Where did you skim, get confused, or stop caring? What did you think was a bug? What did you want to know that you never found out? For each point, name the screen, say what you had just done, and include a screenshot.

- Run two or three sessions: each finds different paths and endings.
- **Save each review in `docs/playtest-reviews/`** (one file per review, dated), so findings can be quoted, not only summarised. The two reviews behind prototype 20 were not saved, which is why the first section lists findings rather than quotations. Screenshots stay in the reviewer's own page; link it from the saved review.
