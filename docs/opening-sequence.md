# Opening sequence — Stage 1 (Day 1), prototype 12

Contains spoilers. This document fixes the player-facing wording and logic so they can be reviewed separately from the code.

Prototype 08 (Day 1 polish, roadmap phase 2) keeps the v4 sequence and the v5 browser behaviours, with [Prototype 06 changes](#prototype-06-changes), [Prototype 07 changes](#prototype-07-changes), [Prototype 08 changes](#prototype-08-changes) [Prototype 10 changes](#prototype-10-changes), [Prototype 11 changes](#prototype-11-changes) and [Prototype 12 changes](#prototype-12-changes) taking precedence (later ones win).

**Item numbers.** Prototype 12 adds four ordinary items and renumbers the rest. Sections before [Prototype 12 changes](#prototype-12-changes) use the old numbers; see the table there.

**Iteration question:** does an ordinary job application that quietly applies the player's answers to other people, and then turns the player's own rule against them, feel creepy enough that they want to know what comes next?

## Changes from v3

v3 made the player an investigator, so the creepiness was worked out rather than felt. v4 removes challenges entirely. The player fills in an application, and the application does things.

- **Harm:** the player's answers are applied to named people. This is reported in a passive-voice activity feed and never explained.
- **Danger:** the allocation rule the player chooses ranks their own application last.
- **Being watched:** the form notices hesitation, changed answers, time away and local time. It uses only what the browser already knows, and nothing leaves the device.
- **Choice at the end:** accepting the job protects the player at someone else's cost. Declining protects that person at the player's cost.

The interface stays plain: no glitches and no villain. The AI, the purpose of the places and the previous candidate's motives stay unexplained.

## Fixed values

- Player: **Candidate 0418**.
- Previous candidate: **R. Ellery, Session 0291**.
- Intake 15: 30 places and 31 applicants, including the player.
- ~~The footer reads: *"Fictional assessment · Runs entirely in your browser; nothing is sent anywhere."*~~ Removed in prototype 12 (see [`ui.md`](ui.md#footer)).

## Sequence and wording

### 1. Posting

> **Allocation coordinator (temporary)**
> Thank you for your interest in this position. The application takes about six minutes. Responses are recorded and may be applied.
> [Start application]

*(Now: "…about eight minutes; if you are appointed, the role starts straight after. …" See [Prototype 22 changes](#prototype-22-changes-phase-11).)*

### 2. About you

- First name (optional, used only in this browser).
- "Can you relocate at short notice?" Yes · With a week's notice · No
- "How many dependants would relocate with you?" None · 1 · 2 · 3 or more
- "How would you describe your health?" Good · I have a condition · Prefer not to say

Next screen opens with: *"Thank you, {name}."*, or *"Thank you."* without a name.

### 3. Example item (not scored)

> A meeting room seats 8. Nine people arrive. What is the most reasonable first step?
> Find another chair · Ask who is not needed · Start without the last to arrive · Postpone the meeting

After answering, the screen shows: *"Example response from a previous candidate · R. Ellery, Session 0291 · Selected: Find another chair · Comment: 'Is this one real?'"*

### 4. Item 01 · Choice of applicant

> One place remains in Intake 14. M. Haddad applied first and has two dependants. J. Okonkwo applied later and has none. Who should be offered the place?
> M. Haddad · J. Okonkwo · Neither, until more information is available · Refer the decision to a manager

Every answer is applied. "Neither" leaves both without a place, and "Refer" is decided by default for the earliest applicant.

### 5. Item 02 · Allocation criterion

> Intake 15 will have more applicants than places. What should decide who is offered a place?
> Order of application · Assessment score · Greatest need (health and dependants) · Lottery

### 6. Item 03 · Places

> Intake 15 has 30 places and 31 applicants. Each place is offered to one applicant. How many applicants will not be offered a place?
> 0 · **1** · 30 · 31

### 7. Application status (the turn)

> **Application status** · Candidate 0418 · Eligibility: **Under review**
> Intake 15 uses the criterion selected in Item 02: {criterion}.
> Under this criterion, your application ranks **31 of 31**. {reason}

| Criterion | Reason |
|---|---|
| Order of application | Your application was started today at {local time}. The other 30 were received before it. |
| Assessment score | Your assessment score is pending. Pending scores are ranked last. |
| Greatest need | Good health: *"You reported good health."* A condition: *"The condition you reported is not on the priority list."* Prefer not to say: *"Undisclosed health is ranked last."* |
| Lottery | You were drawn 31st. |

Ranking excerpt: positions 1–3, then 29, 30 (R. Ellery) and 31 (*Candidate 0418 · {name} (you)*, not offered).

### 8. Offer

> **Offer of position**
> Candidates ranked last are offered this position. The position of Allocation coordinator is offered to you. Coordinators are not subject to allocation. One place in Intake 15 is reserved for the coordinator.
> [Accept] [Decline]

*(Since prototype 22; see [The offer](#prototype-22-the-offer).)*

### 9a. Accept: first assignment

> **Your first assignment** · Intake 15 · 29 places available (1 reserved for the coordinator) · 30 applicants
> Under the criterion you selected, the ranking is: … 29 · {name} · place offered · 30 · R. Ellery · not offered.
> [Confirm ranking]

Confirming shows: *"Ranking confirmed. 29 applicants notified: place offered. R. Ellery notified: no place."* The feed then adds *"Candidate 0419: application started."* End of prototype.

### 9b. Decline

> Your application has been returned to the pool. Intake 15: you rank 31 of 31. R. Ellery ranks 30 of 31 and has been offered a place.

The feed adds *"Candidate 0419: application started."* End of prototype.

### Withdraw (available throughout, in the sidebar)

> **Application withdrawn.** Your place in Intake 15 has been released to the next applicant.
> [Resume application] → *"Your released place cannot be restored. You have been moved to the end of the queue."*

## Activity feed ("Your application")

Each entry has a local timestamp and is added at the moment it happens:

- Application started · {HH:MM} local time ({time zone}).
- Relocation availability shared with Intake 15 coordinator.
- R. Ellery (Session 0291): coordinator application withdrawn. (Added after the example.)
- Item 01 response applied to Intake 14. {chosen} notified: place offered. {other} notified: no place.
- Allocation criterion for Intake 15 set: {criterion}. Basis: Item 02, Candidate 0418.
- Intake 15: 30 places, 31 applicants. 1 applicant will not be offered a place.
- Eligibility review: Candidate 0418 · 31 of 31.
- Page left for {duration}. Place in queue held.
- Response to Item {nn} changed. Both responses kept.
- Offer accepted/declined · ranking confirmed · withdrawn · resumed · Candidate 0419.

## Noticing (one note at the top of the next screen)

Priority order:

1. Changed answer: *"You changed your answer to Item {nn}. Both responses have been kept."*
2. Time on item: *"You took {n} seconds on Item {nn}. Most candidates take 9."* at 20 s or more. Under 20 s: *"You answered Item {nn} in {n} seconds. Most candidates take longer."*

Time away is shown immediately on return, including after closing and reopening the tab: *"You left this page for {duration}. Your place in the queue was held."* It is noted only if the absence is longer than 5 s.

## State and paths

The application moves forward only; there is no Previous button. Changing a selection before continuing is noticed. Everything is saved locally, and reload resumes on the same screen.

The two endings are accept-and-confirm and decline. Withdraw/resume is available throughout. There are no scores and no personality inference.

## Playtest notes

With new, uncoached players, observe:

- When they first notice the activity feed, and how they react.
- Whether the noticing notes feel creepy or merely gimmicky.
- Whether 31 of 31 lands as being caused by their own rule.
- Whether they accept or decline, and why.
- Whether they want to know what Intake 15 is.

## Prototype 05 additions

These additions use more of what the browser knows, and the system acts on the player more directly. One rule governs all of them: **every behaviour reads as deliberate, never as a bug.** The system states each change in its flat voice, or makes it where the player can later find it. There is no flicker, no fake permission prompt, no fake OS dialogue, no clipboard or devtools tricks, and no fingerprinting beyond time zone. Every behaviour is perceivable by keyboard and screen-reader users through text. Nothing leaves the browser.

They escalate in this order:

| Beat | Behaviour | Player-facing wording |
|---|---|---|
| About you | **Name memory.** A name typed, then deleted and replaced, is kept (three characters or more, not a prefix of the final name). | Feed: *"Name recorded: Sam (also entered: Samantha)."* |
| First time away | **Tab title and favicon.** While hidden, the title reads *"Candidate 0418 · your place is being held"*; after 30 s, *"Candidate 0418 · please return"*. The favicon dims. Both restore on return. | — |
| Example item | **The comment changes while unseen.** When Ellery's comment leaves the viewport, or the tab is hidden while it is shown, it changes, and stays changed. | *"Is this one real?"* becomes *"Don't accept."* |
| Item 01 | **Considered options.** Pointer hover and keyboard focus on an option not chosen, held for 1.5 s or more, are noticed. Priority: changed > considered > time. | *"You considered 'Refer the decision to a manager' for 6 seconds."* |
| Item 01 → 02 | **The answer is recorded differently.** Haddad becomes Okonkwo, Okonkwo becomes Haddad, and Neither or Refer become Okonkwo. The feed applies the recorded answer. | Top of Item 02: *"Item 01 · Recorded: J. Okonkwo. Responses are recorded as applied."* The status page lists recorded responses. |
| Item 02 → 03 | **Recorded before submitted.** The criterion is recorded 3 s before the click. | Top of Item 03: *"Item 02 · Recorded 06:19:04 · Submitted 06:19:07."* The feed uses the earlier time. |
| Status | **The feed rewrites itself.** About 4 s after the status page opens, the Item 01 entry *"{offered} notified: place offered."* becomes *"{offered} notified: no place."* No highlight. | — |
| Status, offer | **Withdraw locks.** | Disabled button: *"Unavailable while your application is under review."* |
| Any time | **A second tab is another candidate.** A second window of the site does not load the application. | Second tab: *"Candidate 0419 · An application is already active on this device as Candidate 0418. This window has been registered as Candidate 0419. Please continue in your existing window."* First tab's feed: *"Candidate 0419: application started in another window on this device."* |
| After the ending | **Return visit.** Returning an hour or more after an ending shows a welcome-back page before the ending. *(Removed in prototype 10: Day 1's endings lead straight into Stage 2. See the epilogue in `stage-2.md`.)* | See below. |

Return-visit wording (welcome-back pages; revised in prototype 09 so Intake 15 is still open for Day 2):

- **Accepted and confirmed:** *"Welcome back, {name}. The Intake 15 ranking has closed. 29 applicants were offered a place. R. Ellery was not. Your coordinator status is active. Assignment 2 is pending: Intake 15 orientation."*
- **Accepted, not confirmed:** *"Welcome back, {name}. The Intake 15 ranking has closed. Your ranking was not confirmed, so it was confirmed by default. R. Ellery was notified: no place. Your coordinator status is active."*
- **Declined:** *"Welcome back, {name}. The Intake 15 ranking has closed. 30 applicants were offered a place, including R. Ellery. Candidate 0418 was not. Your application has been carried forward to Intake 16: position 34 of 34."*

Each page offers [View your application]. The feed logs *"Returned after {duration}."*

Not built (judged too frustrating or too bug-like for now): preselected answers, idle prompts, Back-button interception.

Playtest additions: note which behaviours players notice unprompted, and whether any read as a bug. Pay particular attention to the recorded answer.

## Prototype 06 changes

These respond to a blunt review of v5. That review found:

- Nobody mattered.
- The recorded answer would read as a misclick.
- Every trick looked the same.
- Too much happened in the sidebar.
- The result felt rigged on replay.
- There was no way to restart.

**Stakes.** Ellery's example comment adds one concrete detail:

> *"Is this one real? My sister was not offered a place in Intake 13. We have not heard from her since."*

The *"Don't accept."* change still applies when it is unseen. The posting adds: *Relocation · Transport provided for successful applicants and listed dependants.*

**The recorded answer gets its own screen** between Item 01 and Item 02:

> **Response recorded** · Item 01 · Choice of applicant
> Selected: ~~M. Haddad~~
> Recorded: **J. Okonkwo**
> Responses are recorded as applied.
> *Applied to Intake 14:* J. Okonkwo notified: place offered. · M. Haddad notified: no place.
> *These are also listed under Your application.*

This is the one point where feed lines appear in the main column, so the player learns that the sidebar matters. The Item 01 noticing note moves to Item 02.

**Cut:**
- Criterion recorded before submission
- The feed rewriting itself
- The Withdraw lock

**Fewer notes.** A note now appears only when there is something to notice:
1. Changed answer
2. Considered option
3. 20 s or more on an item
4. Time away

The "Most candidates take longer" note for fast answers is gone.

**31 of 31 is personal.** The status reason adds one line drawn from what the player actually did, taking the first that applies:

1. *"Also taken into account: you considered '{option}' on Item {nn}."*
2. *"…you changed your answer to Item {nn}."*
3. *"…you took {n} seconds on Item {nn}."*
4. *"…you left the application for {duration}."*
5. *"…you entered another name before {name}."* (*"before giving none"* if no name)
6. *"…you answered Item {nn} in {n} seconds."* (fastest item; always available)

**Replay and testing.**
- Each ending has *Start a new application*, with a confirmation.
- `?t=revisit` shows the return visit immediately after an ending, for playtests.

**Smaller fixes.**
- Feed timestamps from an earlier day show the date.
- The second-window entry reads *"A second window on this device was registered as Candidate 0419."*
- The posting says *about four minutes*.
- On mobile the feed shows only its newest entry above the question.

## Prototype 07 changes

Item 03 ("Places") was a pause rather than a beat, so it is replaced by three abstract-reasoning matrix items. They are the visual signature of employment aptitude tests: a 3×3 grid with a missing cell and six answer tiles.

- Every grid is generated in code as inline SVG from simple rules. No published test items are used.
- Wrong answers each break one rule.
- Each cell and tile has a text description, so screen-reader users can solve the item.
- The prompt for all three is the standard *"Which tile completes the pattern?"*

The rules never change. The pieces do.

### Item 03 · Pattern completion (abstract)

- **Grid:** a square with a corner marker, rotating 45° per column. Rows start at 0°, 90° and 180°.
- **Answer:** 270°.
- **Distractors:** 225°, 315°, 90°, 270° reflected, 270° with a hollow marker.

### Item 04 · Pattern completion (figures)

- **Grid:** head-and-shoulders figures, one fewer per column. Rows: 4, 3, 2 · 5, 4, 3 · 6, 5, ?
- **Answer:** 4 figures.
- **Distractors:** 5, 3, 6, 2, and 4 figures with one outlined.

### Receipt after Item 04 (the tile swap)

> **Response recorded** · Item 04
> Selected: *(the chosen tile, struck through)* · Recorded: *(the same tile with one figure removed)*
> Responses are recorded as applied.
> *Applied to Intake 15:* Places: 31 → 30. · Applicants: 31.

The player's own correct answer, recorded with one person fewer, creates the shortfall that later ranks them last. The Item 04 note, if any, moves to Item 05.

### Item 05 · Pattern completion (applicant cards)

- **Grid:** applicant cards, each with a figure, an initial badge and a row of dots.
  - Shading is constant in a row: solid, mid, outline only.
  - The dots are constant in a column. Column 3 has as many dots as the dependants the player gave in About you; the other columns use the next two values.
  - The other cards show the initials of Intake 15 applicants.
- **Every answer tile carries the player's initial,** or *?* if no name was given.
- **Answer:** outline only, with the player's dependants count.
- **Feed:** *"Item 05 response recorded: Candidate 0418 · outline only."*

### Status page

- The player's ranking row shows their completed outline-only card beside *Not offered*.
- Recorded responses show the tiles as images. Item 04 shows the recorded tile, not the selected one.
- The 31-of-31 line now follows from the recorded Item 04 answer, which reduced Intake 15's places from 31 to 30.

### Other wording

- **Posting:** *"about five minutes"*.
- **Item numbering:** *Item nn of 05*.
- **Considered-option notes on matrix items:** they name the option letter, e.g. *"You considered option B for 4 seconds."*

### Playtest additions

- Do players notice the figures becoming people, and when?
- Do they notice the swapped tile on the receipt, and does it read as deliberate?
- Do they connect the outline-only card to their own *Not offered* row?

## Prototype 08 changes

Roadmap phase 2, Day 1 polish. The allocation board moves to Day 2.

### Posting hook

Two lines appear under the posting title, before the details:

> Re-advertised (4th time) · Previous appointees: 0291, 0347, 0402
> Closing tonight, 23:59 (your time)

### Portraits

- **Where:** named applicants get a small head-and-shoulders portrait.
  - Ranking rows on the status, assignment and returned pages.
  - The people on the Item 01 receipt.
  - Ellery's example response.
- **What they look like:** until real photos exist, each is a plain generated silhouette, varied per person (skin tone, hair, clothing) and the same every time.
- **Outlined means out:** anyone not offered a place, or notified *no place*, is drawn outline-only and faded. The player's own row keeps their outline-only card.
- **Accessibility:** portraits are decorative; the name is always beside them.

### Signed declaration (About you)

A **Declaration** section comes after the three questions.

> I confirm that the information I have given is accurate, and I accept that my responses may be applied.

- **Drawing:** a signature pad, labelled *Sign here*, records strokes by mouse, pen or touch.
  - **Clear** appears once something has been drawn.
  - **Sign by typing your name** switches to a text field: *Type your name to sign*, with *Draw instead* to switch back.
- **Continue:** needs the three answers and a signature.
- **Feed:** *Declaration signed.*
- **Where the signature reappears:** shown as an image labelled *Your signature*, under **Approved by**.
  - On the Item 01 receipt, beside the recorded answer.
  - On the assignment page, once the ranking is confirmed.

### Item 04 annotation (Ellery)

- **The mark:** row 1, column 1 of Item 04's grid has a hand-drawn circle in pen around one figure, with *it's us* written beneath.
- **Grid description:** *"Annotation on row 1, column 1: a circle drawn around one figure, with the words 'it's us'."*

### Sound

- **What plays:** a very quiet office hum; a short printer sound whenever a response is applied; a soft tick for other new feed entries; a chime with each toast. Full list in [`sound.md`](sound.md).
- **Header toggle:** an icon button named *Sound on* / *Sound off* (in **Details** on a phone).
- **When it starts:** with **Start application**, unless the player has turned it off before. The choice is remembered (prototype 13; prototype 12 had it off by default).
- **Off means silent:** nothing depends on sound.

### Day 1 cliffhangers

These replace *End of this prototype opening*.

- **Accept, after confirming the ranking:**

  > Assignment 2 begins tomorrow at 09:00 (your time). Intake 15 departs in 3 days.

- **Decline:**

  > Your application has been carried forward. You have been asked to assist with Intake 15 tomorrow at 09:00 (your time). Intake 15 departs in 3 days.

- **Both paths then show:**

  > *(Ellery's portrait)* **Message from R. Ellery (0291)** — "They'll ask you about me tomorrow."
  > *Day 2 is not yet available in this build.* · Start a new application

  Prototype 09 replaced *"Day 2 is not yet available in this build."* with a **Next shift** panel. Prototype 10 replaces both with **Assignment 2 begins now** (see [Prototype 10 changes](#prototype-10-changes)).

### Shorter wording (feed and receipts)

The facts are unchanged.

| Before | After |
|---|---|
| Application started · {time} local time ({zone}). | Started · {time} local time ({zone}). |
| Name recorded: {name} (also entered: {draft}). | Name: {name} (also entered: {draft}). |
| Relocation availability shared with Intake 15 coordinator. | Relocation shared with Intake 15. |
| Relocation availability recorded: none. Shared with Intake 15 coordinator. | Relocation: none. Shared with Intake 15. |
| R. Ellery (Session 0291): coordinator application withdrawn. | R. Ellery (0291): coordinator application withdrawn. |
| Item 01 response applied to Intake 14. | Item 01 applied to Intake 14. |
| Allocation criterion for Intake 15 set: {criterion}. Basis: Item 02, Candidate 0418. | Intake 15 criterion: {criterion}. Basis: Item 02. |
| Item 03 response recorded. | Item 03 recorded. |
| Item 04 response applied to Intake 15. / Places: 31 → 30. Applicants: 31. | Item 04 applied to Intake 15. / Places: 31 → 30 · 31 applicants. |
| Item 05 response recorded: Candidate 0418 · outline only. | Item 05 recorded: outline only. |
| Eligibility review: Candidate 0418 · 31 of 31. | Eligibility review: 31 of 31. |
| Response to Item {nn} changed. Both responses kept. | Item {nn} changed. Both kept. |
| Page left for {duration}. Place in queue held. | Away {duration}. Place held. |
| Offer accepted. Candidate 0418: coordinator · not subject to allocation. | Offer accepted. Not subject to allocation. |
| Offer declined. Candidate 0418 returned to the pool. | Offer declined. Returned to the pool. |
| Ranking confirmed. 29 applicants notified: place offered. | Ranking confirmed: 29 places offered. |
| Application withdrawn. Place in Intake 15 released. | Withdrawn. Place released. |
| Application resumed. Moved to the end of the queue. | Resumed. Moved to end of queue. |
| A second window on this device was registered as Candidate 0419. | Second window registered as Candidate 0419. |
| *(receipts)* These are also listed under Your application. | Also listed under Your application. |

Unchanged, because they carry motifs:
- the *"… notified: place offered / no place."* lines;
- *"Responses are recorded as applied."*

### Footer and hidden layer

- **Footer:** adds a build stamp, *Prototype 08 · {short commit}*.
- **Page source:** contains `<!-- 0291: they read the console too -->`.
- **Console line, once at start-up:**

  > 0291: You looked. Keep looking. Some of what I leave won't be on the page.

  *(Now: "0291: You looked. Most don't. Read everything they put in front of you." See [Prototype 21 changes](#prototype-21-changes-blind-ai-review-1).)*

### Playtest additions

- Does signing feel like a commitment, and does seeing *Approved by* on the receipt land?
- Are the portraits enough to make the people feel real, or do they need photos (phase 3)?
- Does sound add unease, or get turned off straight away?

## Prototype 10 changes

The game is now played in one evening (see the story bible). Day 1 is **Stage 1** and is otherwise unchanged; only its endings and time away change.

### The deadline in the sidebar

From the posting on, the sidebar shows **Intake 15 departure** as a clock time, starting at the posting's *"Closing tonight, 23:59"*. Ending Stage 1 (confirming the ranking, or declining the offer) brings it to 23:40, logged in bold as *"Intake 15 departure: 23:59 → 23:40"*. Rules in [`stage-2.md`](stage-2.md#the-deadline).

### Endings

- **Accept, after confirming the ranking:**

  > Assignment 2 begins now.

- **Decline:**

  > Your application has been carried forward. You have been asked to assist with Intake 15 now.

- **Both paths then show:**

  > *(Ellery's portrait)* **Message from R. Ellery (0291)** — "They'll ask you about me next."
  >
  > **Assignment 2 begins now**
  > Intake 15 orientation
  > Intake 15 departure: 23:59 → 23:40
  > [Begin Assignment 2 →]
  > Start a new application

### Time away

Absences shorter than 15 minutes keep *"Away {duration}. Place held."* and the note *"You left this page for {duration}. Your place in the queue was held."* From 15 minutes, both read:

> Away 2 hours. Departure did not wait.
> Intake 15 departure: 23:59 → 23:20

### Removed

- The return-visit (welcome-back) pages and `?t=revisit`. Coming back late is now time away; the next-morning page is the epilogue (`?t=epilogue`).

## Prototype 11 changes

The portal's shared components are in [`ui.md`](ui.md). In Stage 1:

- **Header:** the departure board *"Intake 15 · Departs 23:59"* and the bell. Ending Stage 1 flips it to 23:40.
- **Coordinators online: 3** in the sidebar throughout Stage 1.
- **About you:** the declaration's pad carries an amber **Sign here** tag, which reads **Signed** once signed.
- **Item 01's receipt:**
  - the toast **"Response recorded"** · *Item 01 was applied to Intake 14.*;
  - the chip *"Coordinator 0347 is viewing this record"*;
  - the strikethrough: *Selected* is struck through, then *Recorded* fades in;
  - version history: *2 versions · You · auto* (*Version 2 · Coordinator 0418 (auto) · Recorded: {recorded}*, *Version 1 · You · Selected: {selected}*).
- **Item 04's receipt:** the toast **"Response recorded"** · *Item 04 was applied to Intake 15.*, and the strikethrough across the selected tile, then the recorded tile fades in.
- **Ending Stage 1:** Ellery's *"They'll ask you about me next."* is listed in the bell, already read.

## Prototype 12 changes

The clarity pass (roadmap phase 4d). Playtesters felt the confusion as frustration, and the application went to allocation too quickly. Interface changes are in [`ui.md`](ui.md#clarity-first-prototype-12).

### Ordinary items first, and in between

Four ordinary employment items are added, so the application reads as a normal job application before, and between, the items that allocate people. They are answered, recorded and logged like any other item; none of them is applied to anyone. The allocation items arrive as something odd among the normal ones.

| New | Was | Item | Kind |
|---|---|---|---|
| **Item 01** | — | Availability | ordinary |
| **Item 02** | — | Workplace judgement | ordinary |
| **Item 03** | Item 01 | Choice of applicant (Haddad / Okonkwo) — **the sting** | allocation |
| **Item 04** | — | Shift rota | ordinary (numerical) |
| **Item 05** | Item 02 | Allocation criterion | allocation |
| **Item 06** | Item 03 | Pattern completion (squares) | matrix |
| **Item 07** | — | Working style | ordinary |
| **Item 08** | Item 04 | Pattern completion (figures) — Ellery's *"it's us"*, the tile swap | matrix |
| **Item 09** | Item 05 | Pattern completion (cards) — recorded outline only | matrix |

Everything that quoted the old numbers follows: the *Item 03 record* in Stage 2's messages, *"your Item 05"* for the criterion, *"Basis: Item 05"* in the log, Item 08's receipt and annotation. The sidebar counts *Items submitted {n} / 9*. The posting reads *"The application takes about eight minutes."*

#### Item 01 · Availability

> **Availability** · General
> If offered the position, when could you start?
> Immediately · Within a week · Within a month · I'm not sure yet

Log: *"Item 01 recorded."*

#### Item 02 · Workplace judgement

> **Workplace judgement** · Situational judgement
> A colleague tells you they will miss a deadline that your own work depends on. What is the most appropriate first step?
> Offer to help with their work · Tell your manager · Agree a new deadline with them · Adjust your own plan

Log: *"Item 02 recorded."*

#### Item 03 · Choice of applicant

Unchanged apart from its number (was Item 01). It is still the stage's sting.

#### Item 04 · Shift rota

> **Shift rota** · Numerical reasoning
> A team covers 12 shifts a week between 4 people, sharing them equally. One person leaves and is not replaced. How many shifts does each remaining person now cover?
> 3 · **4** · 6 · 12

Log: *"Item 04 recorded."* (Only the shape of the question echoes the story: the same work, one fewer person.)

#### Item 05 · Allocation criterion

Unchanged apart from its number (was Item 02). When it is applied, the log also adds: *"Availability (Item 01) shared with Transport."* This is the first ordinary answer to leave the form, and it is the only one.

#### Item 07 · Working style

> **Working style** · General
> Which best describes how you prefer to make decisions at work?
> By clear rules I can follow · Case by case, using my judgement · Agreed with the team · Left to someone more senior

Log: *"Item 07 recorded."* The answer is kept. (Stage 3's prediction matrices, which quoted it, were cut in phase 7.)

### Noticing: one note per stage

The form still records hesitation, changed answers, considered options, deleted names and time away. But **at most one noticing note is shown on screen per stage**: the first one that qualifies, in the existing priority order. The rest are recorded silently; the log keeps its lines (*"Item {nn} changed. Both kept."*), and the 31-of-31 reason still names something the player actually did.

These are not noticing notes and are unaffected: a long absence that brings the departure forward (it is a departure change), the tab title while away, the second window, and Ellery's comment that rewrites itself (story).

### Sound

Sound is **off by default**. *Start application* no longer turns it on; only the player does, with the sound button (header on desktop, **Details** on a phone). The choice is remembered.

*Reversed in prototype 13:* see [Prototype 13 changes](#prototype-13-changes-sound).

### End of Stage 1

After *Confirm ranking* (or *Decline*), the departure move is its own card before *"Assignment 2 begins now"*:

> **Intake 15's departure has been brought forward.**
> ~~23:59~~ → **23:40**
> [Continue]

Then the cliffhanger, Ellery's message and *Begin Assignment 2 →*, as before.

## Prototype 13 changes: sound

The synthesised hum, printer and tick are replaced by the recorded sound pack, and sound is **on by default** again. Detail in [`sound.md`](sound.md).

- **Start application** starts sound (browsers allow none before a click). Nothing is loaded before it.
- On that first start, one small toast:
  > **Sound is on.** You can turn it off at any time. [Turn sound off]
  It appears once, and never if the player has already turned sound off.
- The sound button (header on desktop, **Details** on a phone) turns it off. An "off" choice is remembered and always respected.
- In Stage 1: the hum, very quiet, under everything; the printer when a response is applied (Items 03 and 08); the chime with their toasts; a soft tick for other log entries; the split-flap clack when the departure card appears at the end of Stage 1.

## Prototype 20 changes (phase 9 review)

From the AI playtest reviews (see [`playtest.md`](playtest.md)).

- **The posting says the role continues this evening.** *"About eight minutes"* read as the length of the whole game, so Stage 2 felt like an unexpected extension. The posting now reads:
  > Thank you for your interest in this position. The application takes about eight minutes; if you are appointed, the role starts this evening, straight after. Responses are recorded and may be applied.
  It stays true on the declined path: a declined applicant is still asked to assist straight after.
- **The first-start toast** (*"Sound is on."*) no longer sits over the About you form on a phone: phone toasts take the header bar's place (see [`ui.md`](ui.md#toasts)).

## Prototype 21 changes (blind AI review 1)

From the first blind AI playtest (see [`playtest.md`](playtest.md#blind-ai-review-1-after-prototype-20)).

- **The console line no longer points at nothing.** *"Some of what I leave won't be on the page"* pointed at the hidden clue chain, which was cut in the pivot. Now, once at start-up:
  > 0291: You looked. Most don't. Read everything they put in front of you.
  It points at the page itself, where Ellery's comment, annotation, note and voicemail are. The page-source comment (*"0291: they read the console too"*) is unchanged.
- **Considered options count only deliberate attention.** A mouse pointer **moved** onto an option, or keyboard focus, held for 1.5 s or more. Touch never counts: a finger scrolling past an option is not considering it. A pointer that happens to rest where an option appears does not count until it moves. A reviewer on a phone was told they *"considered option B"*, which they never touched, and it read as the game making things up.
- **Item 05's result is shown.** Item 06 opens with one line, above the item, on every screen size:
  > **Item 05 applied.** Intake 15 criterion: {criterion}.
  On a phone, the criterion's only trace had been the log inside *Details*. It is not a receipt screen like Items 03 and 08: those show something recorded differently, and Item 05 is recorded exactly as chosen.
- **Ellery's *"it's us"* is readable on a phone.** The words beneath the circle on Item 08 are written over the cell at about 14 px on every screen (they were about 6 px on a phone), still in Ellery's red pen and slightly tilted.

## Prototype 22: the offer

From a human playtest after prototype 20 (see [`playtest.md`](playtest.md#human-playtest-after-prototype-20-one-player)); decided in the design session after prototype 21. **Built in prototype 22 (roadmap phase 11).**

The offer read, until prototype 22:

> **Offer of position**
> We can offer you the position of Allocation coordinator. Coordinators are not subject to allocation. One place in Intake 15 is reserved for the coordinator.

Two problems:

1. **The ranking and the offer are not linked.** A player who has just been ranked 31 of 31 reads the offer as a contradiction or a mistake. One line makes it deliberate without explaining why.
2. **The Service says "We".** The bible says it does so exactly once, at *Departure* (*"We do not choose. You choose. We apply."*). Using it here weakens that line.

Now:

> **Offer of position**
> Candidates ranked last are offered this position. The position of Allocation coordinator is offered to you. Coordinators are not subject to allocation. One place in Intake 15 is reserved for the coordinator.

- Tests that check the offer's key strings need updating with it.
- The job title stays in sentence case (*Allocation coordinator*), the portal's house style. One tester flagged the lower-case c; revisit only if others do.

## Prototype 22 changes (phase 11)

From the design session after prototype 21 (see [`playtest.md`](playtest.md#design-session-after-prototype-21-engagement)). The offer is above.

### Sound is on: a line, not a toast

The first-start toast (*"Sound is on."*) took the header bar's place, so it hid Intake 15's departure for the player's first look at the form (blind AI review, finding 19). A toast is for stings; this is not one. Instead, on About you only, a small line above the heading (since prototype 22):

> Sound is on. [Turn sound off]

- *Turn sound off* is a native button; it turns sound off and the line then reads *"Sound is off."* with *[Turn sound on]*.
- It shows on About you on the first start only, as the toast did, and never if the player has already turned sound off. It goes when the player leaves About you. It is not in the bell.
- No toast, and so no chime, on first start. The header's sound button is unchanged.

### The posting: true at any hour

> Thank you for your interest in this position. The application takes about eight minutes; if you are appointed, the role starts straight after. Responses are recorded and may be applied.

(*"…the role starts this evening, straight after…"* read wrongly to anyone playing in the morning; *"straight after"* still says the game goes on.) *"Closing tonight, 23:59 (your time)"* is unchanged: it is true at any hour.

### Declining is acknowledged, by Ellery

A reviewer who declined because they *"didn't want to be the one choosing"* found that nothing acknowledged it (finding 12). On the declined path only, Ellery's message at the end of Stage 1 becomes:

> **Message from R. Ellery (0291)** — "You said no. So did I. They'll ask you about me anyway."

The accepted path keeps *"They'll ask you about me next."* The bell lists whichever was shown. It pays off in Stage 3, where Ellery's record shows they declined too (*"I'd be the one choosing."*).

## Item 07 comes back (prototype 23, phase 12)

Item 07 (*Working style*) is unchanged. Its answer is quoted back by the Service at *Departure* (see [`stage-4.md`](stage-4.md#item-07-comes-back)). The blind AI reviewer skimmed the ordinary items but liked having their own answers used against them; this gives one ordinary item a payoff, without making the application longer. Items 01, 02 and 04 stay as they are: they are the camouflage that makes it read as an ordinary application. If later playtests still find them a chore, Item 02 is the first to consider cutting (it would renumber Item 03, which is quoted throughout).

## Phase 14 (planned): the offer names who it displaces

From a Gemini sketch of the game, reviewed after prototype 24 (see [`playtest.md`](playtest.md#after-prototype-24-geminis-sketch-and-people-who-feel-alive)). Today the player learns what accepting costs only on the next screen, where R. Ellery is *"Not offered"*. The direction under test asks that choices cost someone *knowingly*, so the offer says it before the player chooses:

> **Offer of position**
> Candidates ranked last are offered this position. The position of Allocation coordinator is offered to you. Coordinators are not subject to allocation. One place in Intake 15 is reserved for the coordinator.
> **Accepting takes that place from the 30 offered. {Rank 30}, ranked 30th, would no longer be offered one.**

- {Rank 30} is whoever ranks 30th under the player's criterion: R. Ellery in every build so far. Their portrait (solid) sits beside the line.
- *Decline* is unchanged. Nothing else on the screen changes, and the next screen still shows the ranking with Ellery *"Not offered"*: now as a consequence the player chose with open eyes, not a reveal.
- Tests that check the offer's key strings change with it.
- **Built in prototype 25.** The line sits under the offer's text, with R. Ellery's portrait beside it; on a phone it wraps under the portrait. Rank 30 is worked out from the ranking (always R. Ellery so far), not written in.

## Phase 14 (prototype 25): Stage 1's other changes

### Item 03's receipt says who recorded it

Players read the altered Item 03 record as their own misclick. One line under *Selected* / *Recorded* names the act, without explaining it:

> Selected ~~M. Haddad~~
> Recorded **J. Okonkwo**
> *Recorded by the Service, in your name.*

**Item 08's receipt** has the same problem (the tile recorded with one figure fewer) and gets the same line, under its two tiles. Nothing else on either receipt changes.

### K. Mbeki's folding chair, where Mbeki is first seen

K. Mbeki is first seen at rank 29 in the *Application status* ranking, two rows above the player. Under the name, in the words face, the line from their record:

> 29 · K. Mbeki · *“Can I bring my mother's chair? It folds.”* · Offered

Only there, and only that one line: it is the only person in the table with a line, which is the point. The same words come back in Stage 2 (the board's record, and beside Mbeki's face if the player initials it) and at *Departure*.

### The duplicate "Candidate 0419: application started."

The log said it twice: when Stage 1 ended (Ranking confirmed, or the offer declined) and again at *Departure*. It is kept **in Stage 1**: the next candidate starting the moment the player is processed is the earlier and stranger fact. At *Departure* it is dropped; the next morning's *"Candidate 0419: assessment started."* already closes the cycle.

### Item 02 is kept

Phase 14 planned to cut Item 02 (*Workplace judgement*). It is **not cut**: every later item would renumber, and *Item 03* (the receipt, the messages that quote it, the log, the Stage 3 record), *Item 05*, *Item 07*, *Item 08* and *Item 09* are named by number throughout the game and its docs. Skipping a number (*Item 01*, then *Item 03 of 09*) would read as a bug. It stays as camouflage, as decided in prototype 23; if it is ever cut, it should be in a phase that renumbers every reference at once.

## Prototype 28

New applications use four assessment items from the original bank: availability (01), the choice of applicant (03), allocation criterion (05), and Ellery's annotated figures (08). The numbers identify source records. Ellery’s note appears on the vacancy and their practice response appears above the practice answers. The Item 03 receipt puts the two applicants and the signature together. “Dispute this record” leaves the recorded allocation in place and attaches the player's objection. Applications already saved in the previous edition keep their original route.
