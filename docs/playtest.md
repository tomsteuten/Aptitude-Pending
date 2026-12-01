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
- **Save each review in `docs/playtest-reviews/`** (one file per review, dated), so findings can be quoted, not only summarised. The two reviews behind prototype 20 were not saved, which is why this note lists findings rather than quotations.
