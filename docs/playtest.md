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

The owner's notes from one human playtester. **Nothing below is built yet.** *(After prototype 21 the offer line, 0347's voice note and the boarding announcement were decided; see [the design session](#design-session-after-prototype-21-engagement).)* Each item says where the proposal lives, so a later phase can build it or decide against it. Phase 11's final review pass should consider them first (see the [roadmap](roadmap.md#next)).

**What worked**

- The game felt **eerie**, and that **drove their curiosity**.
- **Ellery's voicemail** was the moment they liked most.

**Findings and proposals**

| Finding | Proposal (not built) | Where |
|---|---|---|
| Confused that they ranked **31 of 31** and were still **offered the coordinator role**. The offer never links the ranking to the offer, so it reads as a mistake rather than a design. | Add one line to the offer: *"Candidates ranked last are offered this position."* It makes the link deliberate and unsettling without explaining why (the Service recruits the people its own rule would leave out). | [`opening-sequence.md`](opening-sequence.md#prototype-22-the-offer) |
| Nitpicked that the job title, *Allocation coordinator*, has no capital C. | **Keep sentence case** for now. It is the portal's house style (*"Final allocation"*, *"Bed allocation"*), common in UK job adverts. Revisit only if another tester flags it. | — |
| *(Owner's idea, prompted by the voicemail)* More voice and sound effects. | **Add voice sparingly:** the voicemail works because it is the only human voice in the game. Proposed: (1) 0347's Stage 3 message as a short voice note; (2) the boarding announcement, faint, at *Departure*. Held back: the Service never speaks aloud; no voice for Haddad and Okonkwo; Ellery's next-morning line by voice only if players ask for more after (1) and (2). | [`sound.md`](sound.md#more-voice-sparingly-built-in-prototype-23) |

**Found while checking the offer.** It reads *"We can offer you the position of Allocation coordinator."*, but the bible says the Service says "We" exactly once, at *Departure*. Proposed, with the line above: *"The position of Allocation coordinator is offered to you."* (see [`opening-sequence.md`](opening-sequence.md#prototype-22-the-offer)).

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

All decided in the [design session after prototype 21](#design-session-after-prototype-21-engagement); none built yet.

- **08 — playing in the morning.** Keep the real clock; time words true at any hour; *Night shift* / *Day shift* by the clock; the departure card says when a move lands in the past. Prototype 22.
- **11 — Haddad's reply buttons.** Keep the buttons; the two *"I was told…"* messages ask the question the buttons answer. Prototype 22.
- **06 — Ellery back on the board.** *"R. Ellery notified: no place. Listed again for your allocation."* Prototype 22.
- **19 — the sound toast hides the departure.** A line on About you instead. Prototype 22.
- **14 — replays look identical.** Parked: the replay-as-next-candidate idea is for a later version; the first playthrough comes first.
- **12 — declining changes almost nothing.** Ellery says so: *"You said no. So did I. They'll ask you about me anyway."* Prototype 22.
- **20 — the phone record panel.** Read in full, then a one-line bar while placing. Prototype 22.
- **16 — the voicemail after Ellery's record check.** No change: it is the stage's regret, and still comes before the player's own check.

### Working as designed (no change; watch in later playtests)

- **01 — the frozen spinner.** The Unapplied ending's designed glitch; the spinner does stop once the result shows. Reading it as a stalled request is the intended effect.
- **04 — 0347 acting after departing.** Deliberately unexplained; the reviewer guessed *"ghost in the machine"*.
- **09 — "3 figures".** Felt before understood. If it should connect, the 31-of-31 screen could refer back to *"Places: 31 → 30"*.
- **15 — Approve only.** Approving the allocation in your own name is the Stage 2 sting; Withdraw is the refusal. *Decided after prototype 21:* *Return to the board* on the submitted allocation, and Withdraw until approval (prototype 22).
- **17 — no unread badge on the bell.** Deliberate since prototype 12: stings are read once seen.
- **13 — the ordinary items read as filler.** Added on purpose in the clarity pass, but this is the first sign they may be padding (*Brisk, not long*). Flagged, not cut. *After prototype 21:* Item 07's answer is quoted back at *Departure* (prototype 23), so one ordinary item pays off; Item 02 is the first to consider cutting if playtests still find them a chore.
- **Unanswered questions** (what happens to people with no place, the sister, 0347, 0402, 0419) are ambiguity the bible keeps on purpose. The console line (10) was the exception, now fixed.

## Design session after prototype 21 (engagement)

A design-only session with the owner (no code changed), after playing the whole game twice: desktop at 20:40 (accepted; *Neither* on Item 03; Ellery swapped into a bed, moved back by 0347; both records refused; a drawn response) and phone at 10:00 (declined; Lottery; both records confirmed; the place given to Ellery).

**The brief.** More moments where the player feels they are taking part, with the realism of the signature pad, without making the game longer or less unsettling.

**What playing it showed.** The moments that work all have the player's hand or answers in them: their signature under *Approved by* on a choice they did not make; *"Undisclosed health is ranked last"*; Haddad quoting the signature back. The weak ones are where the player presses a button and the system does the rest. The clearest case was the Stage 2 sting: an amber **Sign here** tag waits, the player presses a plain *Approve allocation*, and the tag fills itself. And the approval screen offered no other control: no Withdraw, no way back.

**The test for any new interaction** (now in `CLAUDE.md` and the bible): a real portal would do it; it is recorded; it comes back later; it is fully accessible; roughly one per stage; and it puts the player's hand, or a person's trace, next to a face.

### Decided

| Decision | Prototype | Cost to the player |
|---|---|---|
| **Initials beside each face** before the Stage 2 approval: drawn by hand the first time, then adopted with a click; they come back on the player's own Stage 3 record and at *Departure*. | 23 | 5–10 s once, at the sting; one click per extra person left over |
| **Item 07 quoted back** by the Service at *Departure*. | 23 | One sentence |
| **Ellery's hives photo**, uploaded by Ellery, on the Stage 3 record check. | 23 (needs the image) | Optional click |
| **The missed call vibrates** a phone (sound on; not iPhones). | 23 | None |
| **0347's message as a voice note.** | 23 (needs the recording) | Optional |
| **Boarding has been called** at *Departure* (sound, and the lead line). | 23 | Three words |
| **The offer** links to ranking last, and loses its "We". | 22 | One sentence |
| The eight open questions from blind AI review 1, and finding 15 (above). | 22 | A few words each |

Altogether about 20 seconds on a 10–12 minute first playthrough. Nothing is cut to pay for it.

**Principle changed:** *People over machinery* became *People and hands over machinery* in `CLAUDE.md` and the bible, with the test above.

### Parked for a later version

Described in the bible's [Parked for later](story-bible.md#parked-for-later) and the roadmap's *Later*. Do not build without the owner asking.

- **On a replay, you are the next candidate (0419)**, and your previous record joins the three in Stage 3. The best answer found to *"replays look identical"* (finding 14): it uses the player's own record, not randomness. Parked by the owner: make the first playthrough enjoyable before the second. The owner wants to come back to it.
- **Each criterion with its own order of strangers.** Only matters on a replay; parked with it.
- **"☐ I am a person. (A human basis is required.)"** at *Departure*, the previous session's top pick. Dropped for v1, kept as a consideration. Against it: it sits under *"We do not choose. You choose. We apply."* and says the same thing again, so the key line is explained instead of landing; the "I'm not a robot" box is the web's most joked-about control, so at the climax it reads as a wink when the game works by dread; it is a gate in front of the decision; and it never comes back. The initials now carry the same idea (a human basis, made by hand) without naming it. If it is ever tried, it fits better under Stage 2's *Approve allocation*.
- **"Download your record"** (print or save a one-page signed record). Not participation; clumsy on a phone; needs a new screen. The replay idea would do the same job inside the story.

### Rejected, with reasons (do not propose again without new evidence)

- **A chatbot or assistant.** The Service never says "I"; a chat voice would make it a character.
- **Session-timeout warnings, a cookie banner, real browser notifications, an "add the departure to your calendar" file.** Each either reads as a bug or as a real site's nag, or reaches outside the portal (notifications, calendar), which the game never does.
- **A captcha at the start.** Padding before anything has happened.
- **Keeping the story in a fake evening clock.** It would contradict the log's real timestamps and time away, and lose the sense of being watched; wording that is true at any hour fixes the morning instead.
- **Moving the voicemail before Ellery's record check.** It would make the warning leading and remove the stage's regret.
- **A random shuffle for Lottery.** Nothing in the game is random; a fixed order per criterion is parked instead.
- **Free-text replies to Haddad and Okonkwo.** Their lines back could not react to them, and the two buttons force the stance that matters (what you chose against what was recorded).
- **Stamped initials (one click from the signature).** Considered for the Stage 2 initials; the owner chose drawn by hand, which is the realism players remember.

### To watch after prototype 23

- Does initialling beside a face make anyone hesitate, go back to the board, or withdraw? Does anyone notice their initials again at *Departure*?
- Does the Item 07 line land as their own answer used against them, or as the Service lecturing?
- Do morning players still find the clock confusing?
- Does anyone open Ellery's photo, and does it change whether they confirm Ellery's record?
- Is 0347's voice note mentioned the way Ellery's voicemail was?

## Muse playtest after prototype 22

The owner passed on three fixes from a playtest of prototype 22 (the "Muse playtest"). The playtest's own text is not stored in the repository, so this note records the fixes as asked for, not the findings in the playtester's words. Built in prototype 23, alongside phase 12.

| # | Fix | Where |
|---|---|---|
| 1 | *Start a new application* confirms inside the page, not with the browser's `confirm()` box: a panel in the link's place, *"Start a new application? This clears everything saved in this browser."*, with **Clear and start again** and **Cancel** (Esc also cancels, and focus returns to the link). | [`ui.md`](ui.md#start-a-new-application-confirms-on-the-page) |
| 2 | Placing people by hand on the Stage 2 board no longer needs long scrolls: picking a card jumps to the first empty bed; after a placement the next unplaced card comes back with focus (Enter, Enter, Enter); on a desktop (1100 px and wider) the list and the beds sit side by side in their own columns. Board size, *Auto-allocate* and drag-and-drop unchanged. | [`stage-2.md`](stage-2.md#placing-by-hand-without-long-scrolls) |
| 3 | Under the voicemail player and 0347's voice note: *"Plays at your device's volume, even with game sound off."* | [`sound.md`](sound.md#the-voicemail-stage-3-built-in-prototype-16), [`ui.md`](ui.md#voicemail-stage-3) |

**Not done here, on purpose:** any explanation of the altered records (Items 03 and 08, the flattened replies, 0347's undo of Ellery's placement). The owner has left that to a later phase.

**To watch:** whether players now place people by hand rather than pressing *Auto-allocate*, and whether that changes who they leave over.

## Design session after prototype 23.1 (the encounter prototype)

A design-only session with the owner on 3–4 December 2026, after prototype 23.1. No code changed. Two inputs:

- **A blind design review** by Claude Code: the whole game played twice before reading any docs (desktop 1280 at 20:40: accepted, truthful replies, Ellery swapped into a bed, both records refused, place given to K. Mbeki; phone 390 at 23:30: declined, both replies untrue, auto-allocated, both records confirmed, a drawn response). Saved in [`playtest-reviews/2026-12-03-blind-design-review.md`](playtest-reviews/2026-12-03-blind-design-review.md).
- **A design report from Muse** with three constrained persona playtests (the Skimmer, the Distracted Phone Player, the Feelings-First Player), proposing a pivot. Summarised in [`playtest-reviews/2026-12-04-muse-design-report.md`](playtest-reviews/2026-12-04-muse-design-report.md).

**What the owner reports from human players:** the realistic opening questions, the signature, Ellery's voicemail and the mystery are loved; the game is a bit plain, sometimes confusing, disjointed; it "doesn't land".

**What both reviews found.** Every high point is a person and a consequence (Item 03's receipt with the player's signature; Haddad's and Okonkwo's replies; Ellery's message and voicemail; the final allocation). Every low point is a list, a pattern or a timetable (the ordinary and pattern items, the timetable, the 30-name board, the repeated departure notices, and, in the blind review, Stage 3's two confirm forms). The player changes role three times with no question carried through. In Stage 3, *Do not confirm* twice protected Ellery and kept the player's place at no cost: the stage's choice had no price. Ellery, the heart of the game, is never live.

### Decided

| Decision | Where |
|---|---|
| **Prototype one encounter first**, in the real game, before deciding on any rebuild: the Ellery encounter in Stage 3. | Phase 13; [`stage-3.md`](stage-3.md#prototype-24-phase-13-the-ellery-encounter) |
| **The application never ends** as the direction under test: coordinators are applicants still being processed. The job title stays as Stage 1's lie. | Bible, [Direction under test](story-bible.md#direction-under-test-after-prototype-231) |
| **The queue is knowable.** Positions change only when someone is placed, passed over or released, and each change says who did it. (The Muse report proposed a queue that moves with no explanation; rejected below.) | Bible; phase 13's boarding list |
| **No free refusal.** *Do not confirm* is removed: the encounter offers *Confirm accuracy* or *Submit correction*, and each costs someone. | Phase 13 |
| **Ellery reacts to what the player does, not to what they write**: a real reply box, one message, never parsed. Ellery's lines react to sending, erasing a draft, and striking then restoring a line. | Phase 13 |
| **The 06:31 reveal** (*"Intake 16 allocation approved · Coordinator 0418"*, with the player's signature) after every ending except Unapplied, Withdraw included. | Phase 14 |
| The Muse report's small fixes (Item 03 framing line, Mbeki's chair, Auto-allocate warning, Haddad's dependants), and cutting the protection line at *Departure* and Item 02. | Phase 14 |

### Not taken from the Muse report, with reasons

- **A queue that moves with no explanation** ("14th becomes 3rd"). It contradicts the owner's preference for a knowable truth and the principle that the interface explains itself; a number that moves often for no findable reason becomes noise, as the departure notices did (the report's own pattern 4); and it invites score-chasing. The knowable queue keeps *"is this saving me or destroying me?"* in the story (what a place is worth), not in a hidden rule.
- **Act 3: assembling the player's own file from evidence kept during the shift.** An inventory of documents at the climax: the paperwork players find dull. The final allocation already scores highest; keep its shape.
- **A *"What your answers did"* report as a replay hook.** A document that explains everything afterwards (the *stakes arrive retrospectively* problem the report itself diagnoses), and it pushes towards the multiple playthroughs the owner has parked. The 06:31 line does the closing job in one line.
- **Showing refusal as an explicit choice in Act 1.** It would give the ending away. Seeding the drawn answer earlier (0402, Ellery's red pen) is kept as a consideration for phase 15.
- **Four or five encounters of the same shape.** Kept as an idea, but each must be a different shape, or it becomes the formula removed after prototype 16.

### To watch after prototype 24

- Does anyone hesitate, restore a line or withdraw when 0347's chip appears?
- Do players write to Ellery? Does *"You started. Then you put it back. I saw."* land as being seen by a person, or as surveillance by the game?
- Does the boarding list make it plain that correcting costs the player their place at *Departure*, without anyone explaining it?
- Is Stage 3 now shorter or longer than before? Does it feel like the game's most personal moment, or like a new form?
- With *Do not confirm* gone, which do players choose, and do they feel the choice was theirs?

## After prototype 24: Gemini's sketch, and people who feel alive

Two more decisions with the owner after prototype 24 went live. No code changed.

**Gemini's React sketch.** The owner shared a single-file React version of the game that Gemini had written, improvising as it went. It is a simplified retelling, not a better game, and it breaks fixed rules (it loads React, Babel and Tailwind from CDNs at runtime, which the no-network rule forbids; its signature canvas has no text equivalent; its options are buttons, not radios). **Converting the game to React was considered and not recommended:** a full rewrite for no player-facing gain, against `CLAUDE.md`'s "no framework", and the problems are design, not code. Three of its ideas were taken, for phase 14:

- initialling turns each face to an outline at once (the player's own hand does the outlining);
- each person's own line beside their face when initialled (Mbeki's chair; the Muse report's "story recaps", where they weigh most);
- the offer names who accepting displaces, before the player chooses (the cost known at the moment of choice).

Not taken: an 8-bed board (the 30 seats are the world; phase 15 would replace the board anyway); fixed departure times (a fake clock was rejected after prototype 21); a closing *"What the Portal Observed About You"* report (a document at the end, like the rejected *"What your answers did"*); a typed objection instead of the drawing (it loses the hand); a stage-jump menu (the `?t=` switches exist); 0347 and 0402 lines that explain or add lore; different reply options for Haddad (the current ones are decided and land); Ellery's example comment reacting to a changed answer (the comment already changes once, to *"Don't accept."*).

**People who feel alive, without an API.** The owner asked whether the people could feel more real and varied without an API key, browser voices or a large code change. Decided, for phase 14b: senders notice silence and hesitate; they remember what the player did and mention each other; Ellery reacts to the shape of a typed reply, never its meaning; small off-stage consequences; a few lines follow the real clock; and two short recorded voice notes (Haddad and Okonkwo). Rejected: **a language model running in the browser** (hundreds of megabytes of model files, a fast graphics chip most phones lack, and no control over tone) and **random line picks** (nothing in the game is random; variation the player caused feels more alive than chance). The earlier *Held back* line in `sound.md` (*"Haddad and Okonkwo do not reply by voice"*) is reversed: each gets one line, the same on every path, so its reason no longer applies.

## Owner's phone test of prototype 24

The owner played prototype 24 on an Android phone, the first play of the Ellery encounter (the test of the [direction under test](story-bible.md#direction-under-test-after-prototype-231)):

> "it doesn't really work on phone. too much vertical screen to cover what is going on, i didn't notice ellery's comments. i don't get what striking the text even means."

**Measured at 390 × 844:** the encounter was about 2,400 px tall, nearly three screens; Ellery's first message started about 1,290 px down, below the whole record and the three *Strike* buttons; the buttons came before anything said what striking does.

**What it means.** It is a verdict on the layout and the wording, not yet on the direction: the player never had Ellery and the choice on screen together. So:

- **The verdict is pending a re-test** after phase 14's layout fix (prototype 25: Ellery's conversation first, the lines they mean directly under it, *Remove from record* with a sentence saying what it does, the cost beside the button; [`stage-3.md`](stage-3.md#phase-14-the-encounter-on-a-phone-prototype-25)).
- **Phase 15 (rebuilding the middle around encounters) stays conditional on that re-test.**

**To watch in the re-test:** whether Ellery's first lines are read before the buttons are pressed; whether *Remove from record* and its sentence make the choice plain; whether the cost sentence beside the button changes which button is pressed; whether 0347's chip is noticed now that it sits by the lines.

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

## The overhaul (December 2026)

**What the owner reported:** most human testers found the game intriguing for a few minutes, then felt let down and bored. The owner proposed a rebuild: an unknown disaster called the Singularity, the Service, decisions that land on others, and approval that may or may not be good; and leaning a little into horror conventions.

**How it was reviewed.** Two Claude sessions argued it out (one conservative, one critical of the first), then a fresh-eyes agent with no history of the project played the live build (prototype 28) and answered in three rounds: its own diagnosis, then the owner's idea, then the two earlier opinions. Its full answers were relayed to the owner.

**The diagnosis everyone ended up agreeing on:**
1. The best reveal (Item 03) came at minute four; everything after repeated it, and the mysteries players liked never paid off.
2. Later choices were blind: thirty strangers, rule chains, final options that converged, a hidden rule (Haddad's children and the *"I chose you"* reply).
3. The game kept acting for the player (Item 08, 0347 undoing a placement): every override drained the guilt.
4. Nothing escalated; the restraint rules left nothing that rises.
5. The player changed role three times with no question carried through.
6. Leftovers read as bugs: *"brought forward to 23:59"* when it was already 23:59; references to scenes the player never saw; items numbered 01/03/05/08 shown as "4 items".

**Decided:**
- Overhaul the structure, not the world. The premise was never what failed.
- **The player's own person**, harvested as an ordinary emergency contact and relabelled at the offer. Their seat depends on what the player signs.
- **Answers the Service cannot apply** as the middle's engine, each working once and costing the player's person.
- **Answer the human question, keep the cosmology open**: the precedent count; the Singularity as the applicants' word; 0347 is Mara Ellery.
- **Ordinary first** (the owner's call after playing the prototype): Stage 1 reads as a real application until Item 03, and every ordinary answer comes back.
- **A real clock** that can leave without the player.
- Genre conventions used: things changing while unseen, found notes, isolation, a pattern set and broken, one hesitation quoted back, the player's name used once, a twist that recasts Item 03. Not used: jump scares, fake crashes, glitch text, villain speeches, messages in the player's name they didn't write, a readiness bar.

**Not taken, with reasons:**
- *"The Singularity"* as the Service's own word: it gives the twist away (players read "the Service is an AI" at once). It stays the applicants' word.
- Impossible timestamps and messages the player didn't write: they read as bugs, or as overrides that drain complicity.
- A full rebuild of the world: the world, Stage 1 and the shell were the parts players liked.

**A throwaway prototype** of the new middle and ending was built and played by the owner, then kept in [`docs/prototype/`](prototype/) for reference.

### Testing the overhaul with people

Give it to 4–5 people who have not played, on their phones, sound on. Explain nothing. Watch, or ask them to talk aloud. Note:

1. The minute they first skim or go quiet.
2. Whether Stage 1 felt like a real application, and when they first felt something was wrong.
3. Whether they can say afterwards what each of their choices did.
4. Whether they name a person unprompted (their own person, Haddad, Ellery, Mara).
5. Whether they ask *"what if I'd…"*.
6. **The riskiest assumption:** whether finding answers the Service cannot apply feels like a desperate human act or like a logic puzzle with people as tokens.
7. Whether the clock felt like pressure or punishment, and whether anyone was left behind.

## The 5-minute version (December 2026)

After prototype 29, the owner (doing AI playtests only) found the game made no sense to an average human: AI personas understood things the owner didn't, and Muse confused the two Ellerys. The design conversation concluded the game was too dense for its length, and that the ending was "a nothing burger". Decided: cut to about five minutes, keep the real-employment-test opening with two pattern items (including the figures item, with one figure struck), and end on one explanation in plain words that recasts everything: the coach is how the Interruption takes people, and Coordinator 0347 is the player's own emergency contact. Wording in [`opening-sequence.md`](opening-sequence.md) and [`stage-2.md`](stage-2.md).

**Better feedback from now on.** Human playtests first: three friends on a video call, watched silently, then three questions (*what happened? who was 0347? when did it first feel wrong?*). For AI testers, a comprehension test rather than a review: play at about five seconds a screen, reading only headings, buttons and bold text; after each screen write *"I think this is… / I'd click…"*; at the end, summarise the story in two sentences and list the names remembered. No feature suggestions.

## Three friends play v2 (phase 6, December 2026)

Three friends played the live v2 (0.36.0). Reported to the owner, without specifics:

- **Some screens needed several confirmations to get past one screen.** The clearest case in the build: the end of each stage took three presses (the stage's own action, *Continue* on the departure card, *Begin*).
- **A yellow Sign here tag later in the game, with no way to use it.** The Stage 2 approval tracker's tag, which was a label; the button was further down.
- **The ending felt unsatisfying.**
- **The emergency-contact twist felt off for some**, especially when they had entered a young child or someone else who could not plausibly have applied for the job.
- Favourite part: Ellery's voicemail.

What was done about each, and why: [`v2-plan.md`](v2-plan.md#decided-in-phase-6-owner-10-december-2026). The ending options: [`ending-options.md`](ending-options.md).
