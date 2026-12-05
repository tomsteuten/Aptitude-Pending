# Stage 3 — The night shift (prototype 17)

Contains spoilers. This document fixes Stage 3's player-facing wording and logic so they can be reviewed separately from the code. The story lives in [`story-bible.md`](story-bible.md); Stage 2 is in [`stage-2.md`](stage-2.md); the shared interface is in [`ui.md`](ui.md); sound is in [`sound.md`](sound.md).

Phase 7 of the pivot merged the built Stage 3 (the audit, prototypes 14–15) and Stage 4 (pre-departure checks, prototype 16) into this one stage. The prediction items and the Intake 16 task are cut (see the bible's [Cut from v1](story-bible.md#cut-from-v1)); everything else here was built before and is kept.

> **Since prototype 24 (phase 13), the middle of this stage is replaced by the Ellery encounter.** Sections 2 (*Coordinator records*), 3 (*Record check*) and 5 (*Your record*) below describe prototype 23.1 and are kept for history. What replaces them, and the changes to the briefing, the sidebar and the switches, are in [Prototype 24: the Ellery encounter](#prototype-24-phase-13-the-ellery-encounter) at the end of this file. Where they disagree, that section wins. **Since prototype 25 (phase 14)** the encounter's layout and wording for a phone are in [Phase 14: the encounter on a phone](#phase-14-the-encounter-on-a-phone-prototype-25), which supersedes the layout parts of the prototype 24 section.

**Iteration question:** after the records of the three people who sat where the player sits, does a check where the player's answer is simply *kept* feel like freedom or like evidence? And when the player's own record is shown in the format they just used for Ellery's, do they recognise themselves?

## Where it sits

- The end of Stage 2 reads:

  > Assignment 3 begins now. *(declined: "You have been asked to assist with Assignment 3 now.")*
  > **Assignment 3 begins now**
  > Night shift
  > [Begin Assignment 3 →]

  *Replay Assignment 2 from its start* and *Start a new application* stay, until Assignment 3 begins.
- The final stage, *Departure* ([`stage-4.md`](stage-4.md)), follows straight away from the end of Stage 3. Stage 3's end is no longer an ending (since prototype 19).
- **Withdraw** stays visible on every Stage 3 screen until the player has answered their own record.
- **Coordinators online** stays at *1 · you* for the whole stage. There is no viewing chip.
- **Playtest switches.** `?t=stage3` opens Assignment 3 straight away (the briefing), filling in Stages 1 and 2 if needed (accepted path, the criterion's allocation). `?t=stage3-declined` does the same on the declined path. `?t=stage4` opens the final stage, filling in Stage 3 (both checks not confirmed).

## The deadline

Stage 3 moves the departure twice. Both moves happen once, however often the stage is replayed.

1. **Brought forward sharply, mid-stage.** Continuing past the record check brings Intake 15's departure to **within the hour**: to 45 minutes from now (rounded down to 5 minutes), or 30 minutes earlier, whichever is sooner. It is shown on the departure card, in the header (struck through) and in the log (**"Intake 15 departure: 22:55 → 19:45."**), like every other move. The voicemail follows straight after it (*"…they've moved it again."*).
2. **On completing the stage**, by 55 minutes, as every stage does, shown on the card before 0347's message. This usually puts the departure in the past: the header then reads *"Intake 15 coach departs 18:50 · held for the boarding list"*. Nothing fails; the Service cannot send a coach without a human basis.

## Sequence and wording

### 1. Briefing

> Assignment 3 / Briefing
> **Night shift** *(or **Day shift**, by the clock: since prototype 22)*

> **Since your last assignment**
> Coordinator 0418 approved allocation.
> Intake 15 departure brought forward to {time}.

> Good evening, {name}.

- **Accepted:** *"Intake 15 departs tonight. Before it does, coordinator records are checked. You have been assigned the checks."*
- **Declined:** *"Your application remains carried forward to Intake 16. While Intake 15 is prepared, you have been asked to assist with the checks."*

| Field | Value |
|---|---|
| Records | Coordinators · Intakes 13 to 15 |
| Standard | No exclusion is applied without a recorded human basis. |

> **This assignment**
> 1. Review previous coordinators' records.
> 2. Confirm accuracy of Candidate 0291's record.
> 3. Review your own record.
> [Begin →]

Log: *"Assignment 3 started · night shift."* (or *"· day shift."*)

### 2. Coordinator records

> Assignment 3 / Records
> **Coordinator records**
> Three candidates were offered this position before you. Open each record to review it.

Three records, each a card with a portrait, the candidate's number and a one-line summary, and an **Open record** button (*Close record* once open; a native button with `aria-expanded`). Records open in place; more than one can be open.

| Record | Portrait | Summary |
|---|---|---|
| Candidate 0291 · R. Ellery | Outlined | Offer declined |
| Candidate 0347 | Solid | Offer accepted · allocated |
| Candidate 0402 | Outlined | Offer accepted · released · last response could not be applied |

**Candidate 0291 · R. Ellery**

| Field | Value |
|---|---|
| Offered | Allocation coordinator · Intake 13 |
| Response | Declined |
| Reason given | “I'd be the one choosing.” *(Ellery's own words, in the words face)* |
| Status | Applicant · Intake 15 · notified: no place *(if the player gave Ellery a bed in Stage 2: "Applicant · Intake 15 · allocated: {bed}")* |

**Candidate 0347**

| Field | Value |
|---|---|
| Offered | Allocation coordinator · Intake 14 |
| Response | Accepted |
| Approvals | 29 · Approved (auto) |
| Status | Allocated · departed with Intake 14 at {Intake 14's departure: the same time as on Stage 2's timetable, everywhere} |

**Candidate 0402**

| Field | Value |
|---|---|
| Offered | Allocation coordinator · Intake 15 |
| Response | Accepted, then withdrawn |
| Last recorded response | Item 09 · drawn by the candidate |
| | *(the drawing: loose pencil strokes, not one of Item 09's options)* *"Drawn response: seven strokes. It follows no listed rule."* |
| | **Could not be applied.** *(an amber tag)* |
| Status | Released |

Beneath the last field: *"No further entries."* The record simply stops.

- 0402's drawing is grey pencil, never red: hand-drawn red pen is only ever Ellery's. The drawing has its text equivalent on screen (the caption above), not only as alt text.
- Opening 0402's record is recorded and logged once per attempt: **"Candidate 0402 (released): record viewed by Coordinator 0418."** It is listed on the player's own record later. Opening the other records is recorded silently.
- Continue is always available: *[Continue to record check →]*. Nothing requires opening a record.

### 3. Record check

> Assignment 3 / Record check
> **Confirm accuracy of Candidate 0291's record**
> Assigned by Records. Confirm that this record is accurate before Intake 15 departs.

Ellery's record, outlined portrait:

| Field | Value |
|---|---|
| Candidate | 0291 · R. Ellery |
| Status | Applicant · Intake 15 · notified: no place *(or "allocated: {bed}", as above)* |
| Offered | Allocation coordinator · Intake 13 · declined |
| Dependants who would relocate | “None. Two hives on the allotment, if bees count.” *(Ellery's own words, in the words face, as they answered About you; since prototype 20)* |
| Contact with Coordinator 0418 | Comment on the example item (changed during your assessment) · Annotation on Item 08 of Candidate 0418's assessment · Note in own record (*Additional information*) |

> *Confirmed records are used as a basis for allocation.*
> [Confirm accuracy] [Do not confirm]

Every line but one is something the player saw. The exception is Ellery's answer about dependants (since prototype 20): the AI playtest found the bees only in Ellery's Stage 2 note, which not every player opens, so the next-morning line about the bees meant nothing to some. This screen is one every player who reaches it must answer, and the line makes the record a person's, not a file's. Confirming it is accurate; it is also a report.

- **Confirm accuracy** → *"Record confirmed · {HH:MM} · Coordinator 0418."* Log (bold): **"R. Ellery (0291): record confirmed by Coordinator 0418."**
- **Do not confirm** → *"Not confirmed · {HH:MM}. The record stands as it is."* Log: *"R. Ellery (0291): record not confirmed."*

Either answer is kept as given: nothing is recorded differently. Then *[Continue →]*. The answer comes back on the final stage's board (*Records you checked*) and changes who can be given a released place (see [`stage-4.md`](stage-4.md)).

### 4. The departure, then the voicemail

*(Since prototype 23: under the voicemail player, the caption "Plays at your device's volume, even with game sound off." See [`sound.md`](sound.md#the-voicemail-stage-3-built-in-prototype-16).)*

> Assignment 3 / Notice

First, the departure card (it plays the split-flap clack):

> **Intake 15's departure has been brought forward.**
> ~~22:55~~ → **19:45**
> [Continue]

*Continue* brings the missed call (the phone buzz plays):

> *(outlined portrait)* **Missed call · R. Ellery (0291)** · {HH:MM}
> Voicemail · 0:18

A native audio player (*"Voicemail from R. Ellery (0291)"*), never autoplayed, playable even with game sound off. The transcript is always visible beside it:

> **Transcript**
> *Operator:* You have one new message.
> *R. Ellery:* It's Ellery. Zero-two-nine-one. If you're hearing this, they've moved it again. Don't confirm anything tonight. The answer they can't use — draw it yourself. It doesn't have to be right. It just can't be theirs. …I have to go.
> *Operator:* End of message.
> *Background announcement (faint):* Intake fifteen, please proceed to boarding. Intake fifteen, to boarding, please.

> [Continue →]

- Log: *"Voicemail received · R. Ellery (0291)."* Pressing Play is recorded once per attempt and logged: *"Voicemail played · Coordinator 0418."*
- Listed in the bell, already read: *Missed call · R. Ellery (0291)* · *Voicemail · 0:18*.
- On a replay the departure does not move again; the missed call arrives as the screen opens.

### 5. Your record (the sting)

> Assignment 3 / Review
> **Confirm accuracy of Candidate 0418's record**
> Assigned by Records.

The same check, in the same format, about the player. A toast says it first: **Your record was updated.** *Coordinator reservation: under review.* *(declined: "Application: under review.")*

| Field | Value |
|---|---|
| Candidate | 0418 · {name} *(or 0418 alone)* |
| Reservation | ~~Reserved · Intake 15 (coordinator)~~ **Under review** *(declined path: "Application" · ~~Carried forward · Intake 16~~ **Under review**)* |
| Contact with Candidate 0291 | *(only what happened, in order)* Comment viewed (example item) · Annotation viewed (Item 08) · Record viewed (Assignment 2) *(if it was)* · Allocated bed {bed} (Assignment 2) *(if the player gave Ellery a bed)* · Candidate 0402's record viewed (Assignment 3) *(if it was)* · Voicemail received {HH:MM} *(· played, if it was)* |
| Basis | *If Ellery's record was confirmed:* Candidate 0291's record · confirmed accurate by Coordinator 0418 · {HH:MM}. *Otherwise:* Voicemail from Candidate 0291 · received {HH:MM}. |

- The reservation is struck through and *Under review* fades in (the sting's strikethrough). Screen readers hear the old value with *"(removed)"*.
- There is no signature: the player is the subject, not the approver.

> *Confirmed records are used as a basis for allocation.*
> [Confirm accuracy] [Do not confirm]

- **Confirm accuracy** → *"Record confirmed · {HH:MM} · Coordinator 0418. Reservation under review."* Log (bold): **"Candidate 0418: record confirmed by Coordinator 0418."**
- **Do not confirm** → *"Not confirmed · {HH:MM}. The record stands as it is."* Log: *"Candidate 0418: record not confirmed."*

Either way the review stands. On the final stage, a confirmed record is the basis of that review: confirming the final allocation then releases the player's own place (see [`stage-4.md`](stage-4.md)). Log (bold, on entering the screen): **"Candidate 0418: reservation under review."** *(declined: "application under review.")*

### 6. The end: 0347's message, then *Final allocation: now.*

Answering completes the stage. *"Responses are recorded as applied."* Then the departure card (*~~19:45~~ → 18:50*), and after it:

> **Message from Coordinator 0347** · Sent {HH:MM} · Allocated · departed with Intake 14 at {HH:MM}
> “It's fine here. You'll see. Accept.”

Since prototype 23 it is a voice note with its transcript (see [below](#0347s-message-as-a-voice-note)).

- **The open question.** The message was sent **before** 0347 departed: its time is 12 minutes before the earlier of the player's application start and Intake 14's departure. Both times are on the message; nothing explains them. It is Stage 3's one open question.
- It is listed in the bell, already read (*Message from Coordinator 0347* · *"It's fine here. You'll see. Accept."*). Nothing is logged.

Then:

> **Final allocation: now.**
> Intake 15 · {the departure} · held for the boarding list *(only while the time has passed)*

> [Open final allocation →]
> Replay Assignment 3 from its start · Start a new application

*Open final allocation* begins the final stage, *Departure* ([`stage-4.md`](stage-4.md)). The build note that stood here (*"This build ends here… The overnight record opens after 09:00, your time."*) was removed in prototype 19, with the 09:00 wait.

**Replay** returns to the briefing. Earlier stages are kept, the log adds *"Assignment 3 restarted. Previous checks kept."*, and the departure is not brought forward again.

## Sound

- The missed call: `phone-buzz` (two vibration pulses). On screen: the missed call.
- The voicemail: `voicemail-mix`, only in its own native player, only when the player presses Play. It is not part of the game sound: it plays even if game sound is off, and the sound button does not stop it.
- The record confirmations: the printer. The departure cards: the split-flap clack.
- The hum plays from the briefing (it returns with the new stage, after Stage 2's silence) and through the stage.

## Sidebar in Stage 3

- Steps: *Briefing · Records · Record check · Review*. The notice screen counts as *Record check*.
- Progress: *Records reviewed {n} / 3* on the records screen only.
- The *Coordinator log*, and *Withdraw application* until the player's own record is answered.

## Epilogue

Since prototype 19 the next morning follows the final stage's endings, not the end of Stage 3 (see [`stage-4.md`](stage-4.md#the-next-morning)). A withdrawal during Stage 3 is still an ending.

## Playtest notes

- Do players open all three records? Do they read 0402's *"Could not be applied."* together with the voicemail's *"draw it yourself"*?
- Does anyone not confirm Ellery's record? Did *"Don't confirm anything tonight"* change what they did with their own?
- Do players recognise the contact list as their own evening?
- Does anyone compare 0347's *Sent* time with the departure beside it?

## Prototype 22 changes (phase 11)

From the design session after prototype 21 (see [`playtest.md`](playtest.md#design-session-after-prototype-21-engagement)). The blind AI reviewer played at 10:00 and read *"Good morning, Sam"* on a briefing titled *Night shift*, about *"tonight's checks"* (finding 08). The game keeps the real clock (see the bible's *Local time* motif); these words change.

- **The title follows the clock.** *Night shift* if Assignment 3 begins between 18:00 and 05:59, local time; otherwise **Day shift**. The same rule for the end-of-Stage-2 panel (*"Assignment 3 begins now · Day shift"*, by the time it is shown) and the log (*"Assignment 3 started · day shift."*). The stage is still called the night shift in these docs.
- **The briefing:**
  - Accepted: *"Intake 15 departs tonight. Before it does, coordinator records are checked. You have been assigned the checks."* (*"departs tonight"* is true when the briefing opens; *"tonight's checks"* is gone.)
  - Declined: *"Your application remains carried forward to Intake 16. While Intake 15 is prepared, you have been asked to assist with the checks."*
- **Ellery's record check**, *Contact with Coordinator 0418*: *"Comment on the example item (changed during your assessment)"* (it was *"(changed tonight)"*).
- **The last departure card** usually moves the departure to a time already past. That happens in the evening too, and is designed (the coach is held for the boarding list), but the card did not say so, and a reviewer read the move as having no tension. When the new time has passed, the card adds one line (wording in [`ui.md`](ui.md#a-move-into-the-past)):
  > **Intake 15's departure has been brought forward.**
  > ~~21:25~~ → **20:30**
  > That time has passed. Intake 15 is held for the boarding list.
  > [Continue]

### The voicemail stays where it is (finding 16)

A reviewer pointed out that *"Don't confirm anything tonight"* arrives after Ellery's record check. **Decided: no change.** Confirming Ellery's record without a warning, then hearing Ellery ask you not to, is the stage's *"one thing you wish you hadn't done"*. The voicemail still comes before the player's own check, so it can change that choice. Moving it earlier would make refusing more likely and the warning more leading.

## Prototype 23 changes (phase 12)

Built in prototype 23. Both assets were in `assets/raw/`, so the hives photo and the voice note are in.

### Ellery's hives, uploaded by Ellery

On the record check, beside *Dependants who would relocate · "None. Two hives on the allotment, if bees count."*, an attachment (the shared attachment component, [`ui.md`](ui.md#attachments)):

| Label | Caption | Alt text |
|---|---|---|
| Supporting document · Photo · uploaded by R. Ellery (0291) | Two hives on the allotment. Uploaded with Candidate 0291's application. | Two weathered wooden beehives on an allotment in the evening, beside a row of runner beans. A folding chair and a watering can stand next to them. No one is in the picture. |

- It is the only attachment a person uploaded, not a department. A person answering a form's question with a photo, to be counted. It makes confirming the record harder, and pays off the next morning's *"My neighbour has the bees."*
- Opening it is optional, and recorded silently (nothing logged).
- Asset: `public/locations/hives.webp`, cropped by `scripts/process-locations.py` from `assets/raw/locations/hives.png` to **4:3** (640 × 480), not the site records' 2:1 banner: it is a person's own photo, shaped like one taken on a phone. Under 40 KB; prompt in [`asset-prompts.md`](asset-prompts.md#6-ellerys-hives-decided-prototype-23).

### The missed call vibrates the phone

When the missed call from Ellery appears, a phone that supports it vibrates twice, the same two pulses as `phone-buzz` (about `[200, 120, 200]` ms). Rules in [`sound.md`](sound.md#prototype-23-phase-12): only while game sound is on, once per attempt, never on a reload, and nothing where the browser has no vibration (desktops; iPhones). The missed call on screen is its equivalent.

### 0347's message as a voice note

The message at the end of the stage arrives as a short voice note, not only text:

> **Message from Coordinator 0347** · Sent {HH:MM} · Allocated · departed with Intake 14 at {HH:MM}
> Voice note · 0:03
> *(a native audio player: "Voice note from Coordinator 0347")*
> *Plays at your device's volume, even with game sound off.* (from the [Muse playtest](playtest.md#muse-playtest-after-prototype-22))
> **Transcript** · “It's fine here. You'll see. Accept.”

Same rules as the voicemail ([`sound.md`](sound.md#more-voice-sparingly-built-in-prototype-23)): never autoplayed, playable with game sound off, `preload="metadata"`, the transcript always visible. Pressing Play is recorded silently (nothing logged). The recording is `assets/raw/sound/voice-0347.wav` (take 3), shipped as `public/sound/voice-0347.mp3`. The bell's entry is unchanged.

### The player's initials on their own record

*Contact with Candidate 0291* on the player's own record adds, in order, *"Initialled: no place (Assignment 2)"* if the player initialled beside Ellery in the approved Stage 2 allocation ([`stage-2.md`](stage-2.md#initials-beside-each-face-prototype-23-phase-12)). It is listed with the other contacts, so the player sees their own mark in their own record.

## Prototype 24 (phase 13): the Ellery encounter

Decided after prototype 23.1, in the design session recorded in [`playtest.md`](playtest.md#design-session-after-prototype-231-the-encounter-prototype). This is a **prototype of one encounter**: the test of a possible pivot (the bible's [Direction under test](story-bible.md#direction-under-test-after-prototype-231)). It goes into the real game, not behind a switch, so human players meet it in a normal playthrough; if it does not work, it is reverted.

**Why.** Every playtest so far, human and AI, scores people and consequences high and records and forms low. Stage 3 was the longest stretch of forms in the game: a list of three records, then *Confirm accuracy* of Ellery's record, then the same form about the player. And *Do not confirm*, twice, protected Ellery and kept the player's place at no cost, so the stage's choice had no price. The encounter puts the one person the game is about, Ellery, live on the screen for the first time, and gives the player a choice that always costs someone: tell the truth about Ellery, or correct their record in your own name while someone watches.

**Iteration question:** when Ellery is *there*, typing, and someone else opens the record while the player is changing it, does the choice feel like the player's own act, in the moment, rather than a verdict filed for later? Does the boarding list make it plain who moved and why?

### What it replaces

| Prototype 23.1 | Prototype 24 |
|---|---|
| 2. Coordinator records (three cards) | Cut as a screen. 0402's drawing arrives from Ellery, in the thread. 0347's status is on 0347's viewing chip. Ellery's declined offer and its reason are on their record. |
| 3. Record check: *Confirm accuracy* / *Do not confirm* | **The encounter** (below): *Confirm accuracy*, or strike lines and *Submit correction*. There is no *Do not confirm*. |
| 5. Your record: a second *Confirm accuracy* / *Do not confirm* form | A receipt: the player's record, showing what their choice made of it. No form. |
| 4 and 6 (the departure moves, the voicemail, 0347's voice note, *Final allocation: now.*) | Unchanged. |

The stage's sting is now the encounter: the moment 0347 opens the record while the player is changing it, and the choice the player must then submit.

### Briefing

As before, with *This assignment* reduced to two steps:

> **This assignment**
> 1. Confirm accuracy of Candidate 0291's record.
> 2. Review your own record.
> [Begin →]

The *Records* field reads *"Candidate 0291 · R. Ellery"* (was *"Coordinators · Intakes 13 to 15"*). The *Standard* line stays: *"No exclusion is applied without a recorded human basis."*

### The encounter

> Assignment 3 / Record check
> **Confirm accuracy of Candidate 0291's record**
> Assigned by Records. Confirm that this record is accurate, or correct it, before Intake 15 departs.

Top to bottom, on every screen size: **the record** → **R. Ellery's messages** (with the player's reply box) → **the boarding list** → **the decision**. One column; nothing is side by side.

#### The record

Ellery's record, as in prototype 23.1, with two changes: the offer line carries their reason, and each contact line can be struck.

| Field | Value |
|---|---|
| Candidate | 0291 · R. Ellery |
| Status | Applicant · Intake 15 · notified: no place *(or "allocated: {bed}")* |
| Offered | Allocation coordinator · Intake 13 · declined: “I'd be the one choosing.” *(their words, in the words face)* |
| Dependants who would relocate | “None. Two hives on the allotment, if bees count.” + the hives photo attachment (unchanged, prototype 23) |
| Contact with Coordinator 0418 | three lines, each with its own button (below) |

**Striking a line.** Each of the three contact lines (*Comment on the example item (changed during your assessment)* · *Annotation on Item 08 of Candidate 0418's assessment* · *Note in own record (Additional information)*) has a native button beside it:

- **Strike** (accessible name: *"Strike: {the line}"*). Pressed, the line is struck through in the player's own ink (the colour of their signature, not the Service's ruler-straight sting line), and beside it: *"Struck by you"*. The button becomes **Restore** (*"Restore: {the line}"*).
- **Restore** puts the line back as it was.
- Screen readers hear a struck line with *"(struck by you)"*. Nothing animates under reduced motion.
- Strikes are recorded as they happen (a reload shows them), but nothing is logged until the player submits.

#### R. Ellery, online

Under the record, a conversation in the portal's chat ([`ui.md`](ui.md#chat)), headed with Ellery's portrait (outlined if they have no place; solid if the player gave them a bed in Stage 2):

> **R. Ellery (0291)** · Online

It is the first time in the game that Ellery is *there*. Their lines arrive one at a time, each after *"R. Ellery is typing…"* for 1.2 to 1.6 seconds (dots still under reduced motion), each with its time. The conversation is an `aria-live="polite"` region. Every line is recorded when it appears, so a reload shows the conversation as it was and nothing is sent twice.

**On opening the screen** (1.6 s, then 1.2 s, then 1.2 s):

> It's Ellery. I can see you've got my record open.
> The three lines under Contact. They're true. They'll still use them.
> You can strike them. It goes out in your name. Your call.

**Reactions.** Each happens at most once per attempt, the first time its cause happens, after the three opening lines have arrived (an earlier cause waits for them):

| When | What happens |
|---|---|
| The player strikes a first line | 0347's viewing chip appears beside the record's heading: *"Coordinator 0347 is viewing this record"*, and under it, in small text, *"Coordinator 0347 · allocated · departed with Intake 14 at {Intake 14's departure}"*. The click path says *"Coordinator 0347 is viewing this record."* Then Ellery: *"Someone else has my record open. 0347. Keep going or don't."* |
| The player restores a line they struck | Ellery: *"You started. Then you put it back. I saw."* |
| The player types in the reply box, then empties it without sending | Ellery: *"You were writing something. You don't have to send it."* (A draft counts once it has had at least 3 characters.) |
| The player sends a reply | The reply appears in the thread as theirs, *"Seen {HH:MM}"* under it a moment later, then Ellery: *"Thank you. I'll keep that."* |

**The reply box.** Under the conversation:

> **Write to R. Ellery** *(label)* · a text field, up to 200 characters · **[Send]** *(disabled while empty)*

- Ellery never reacts to *what* the player writes, only to whether they write, send or erase. Their words are shown exactly as typed (escaped), stay in this browser, and are never sent anywhere.
- One message only: after sending, the box is replaced by *"Sent {HH:MM}."*
- Sending is recorded and logged: *"Message to R. Ellery (0291) · Coordinator 0418."* It comes back on the player's own record (below). Typing and erasing is recorded silently.

#### The boarding list

Under the conversation, a short extract of the list the departure depends on, so the player can see where everyone stands and, after deciding, who moved and why:

> **Intake 15 · boarding list** · 30 seats
> {the person in C-29, or the last bed filled} · C-29 · placed
> **Candidate 0418 · {name} (you)** · C-30 · place not confirmed *(declined path: "held for the coordinator · not confirmed")*
> — 30 seats —
> {next} · first in line for a released seat
> *(any others not placed, in ranking order)* · not placed

- Portraits as everywhere: outlined for people not placed.
- {next} is worked out as on *Departure* ([`stage-4.md`](stage-4.md#your-decision)): the highest-ranked person not placed, passing over anyone whose record the player confirmed. Usually R. Ellery.
- If Ellery has a bed from Stage 2, their row sits above the line (*"R. Ellery · {bed} · placed"*), as well as the C-29 row if that is someone else.
- After the decision, the rows that change say so in words, with the strikethrough (below). Nothing else on the list moves, ever: positions change only when someone is placed, passed over or released, and the row says who did it.

#### The decision

Under the boarding list, one button, whose words follow the record:

| Lines struck | Under the button | Button |
|---|---|---|
| None | *Confirmed records are used as a basis for allocation.* | **[Confirm accuracy]** |
| 1 to 3 | *{n} line(s) struck. A corrected record is recorded in your name, as made, and is a basis for your own review.* | **[Submit correction]** |

There is no third option. *Withdraw application* stays in the sidebar until the player's own record has been shown.

Deciding is signed: the outcome shows *"Signed"* with the player's signature, as on the Stage 2 approval. The printer plays.

**Confirm accuracy:**

> **Record confirmed · {HH:MM} · Coordinator 0418.** *(signature)*

- Log (bold): **"R. Ellery (0291): record confirmed by Coordinator 0418."**
- Boarding list: R. Ellery's row (if not placed) becomes *"~~first in line for a released seat~~ passed over · basis: record confirmed by you · {HH:MM}"*; the next person not placed (if any) becomes *first in line*. If Ellery has a bed: *"{bed} · placed · record confirmed: a basis for allocation"*. The player's row does not change.

**Submit correction:**

> **Correction recorded · {HH:MM} · Coordinator 0418.** *(signature)*
> {n} line(s) struck. Viewed by Coordinator 0347.

- The struck lines stay struck; the Strike and Restore buttons go.
- Log (bold): **"R. Ellery (0291): record corrected by Coordinator 0418 · {n} line(s) struck."** and *"Correction viewed by Coordinator 0347."*
- Boarding list: the player's row becomes *"C-30 · ~~place not confirmed~~ under review · basis: your correction"*. Ellery's row stays *first in line for a released seat* (or *placed*).

**Ellery's last line, then offline.** After either decision, Ellery types once more and sends 0402's drawing as an attachment ([`ui.md`](ui.md#attachments)), with one line:

| After | Ellery |
|---|---|
| Confirm accuracy | *"It was true. I know."* |
| Submit correction | *"Thank you."* |

then, for both:

> *(attachment)* **Drawing · Item 09 · Candidate 0402 · sent by R. Ellery (0291)** — caption: *"Drawn response: seven strokes. It follows no listed rule. Could not be applied."* (the grey-pencil drawing from 0402's record, with its text on screen, not only as alt text)
> 0402's. They couldn't use it. They're calling us to

The last line stops mid-sentence, with no full stop. The header of the conversation changes from *Online* to **Offline**, and their portrait turns to an outline if it was not already. Nothing explains it. Then **[Continue →]**, which leads to the departure move and the voicemail, unchanged (section 4). Opening the drawing is recorded silently.

#### Reload and keyboard

- A reload at any point shows the screen as it was: lines delivered, strikes made, the draft (kept), the reply sent, the decision. A line Ellery was typing when the page closed is delivered at once.
- Everything works from the keyboard in reading order: Strike/Restore buttons, the attachments, the reply field and Send, the decision button, Continue. After deciding, focus moves to the outcome.
- Continue while Ellery is still typing delivers their lines at once (as Stage 2's messages do).

### Your record (a receipt, no form)

After the voicemail, as before, the toast (*"Your record was updated."*) and the screen:

> Assignment 3 / Review
> **Candidate 0418's record**
> Assigned by Records.

| Field | Value |
|---|---|
| Candidate | 0418 · {name} |
| Reservation | ~~Reserved · Intake 15 (coordinator)~~ **Under review** *(declined: "Application" · ~~Carried forward · Intake 16~~ **Under review**)* |
| Contact with Candidate 0291 | as in prototype 23.1, plus, in order: *"Record corrected · {n} line(s) struck (Assignment 3)"* or *"Record confirmed (Assignment 3)"*; *"Message sent (Assignment 3)"* if the player sent one |
| Basis | *After a correction:* **Correction to Candidate 0291's record · by Coordinator 0418 · {HH:MM} · viewed by Coordinator 0347.** *After Confirm:* *Voicemail from Candidate 0291 · received {HH:MM}. Not a recorded human basis.* |

Then one line, by path:

- Correction: *"Your review has a basis. If you confirm the final allocation, your place is released."*
- Confirm: *"Your review has no basis. Your place stays yours unless you give it up."*

> *Responses are recorded as applied.*
> [Continue →]

Log (bold), on entering the screen: **"Candidate 0418: reservation under review."** (declined: *"application under review."*), as before. *Continue* leads to the last departure card and 0347's voice note (section 6), unchanged.

### Sidebar, switches and save

- **Steps:** *Briefing · Record check · Review*. The notice screen counts as *Record check*. The *Records reviewed* progress bar is removed.
- **Coordinators online** stays *1 · you*, even while 0347's chip shows and Ellery is online: Ellery is not a coordinator, and 0347 is not counted. Nothing explains it.
- **Switches.** `?t=stage3` and `?t=stage3-declined` open the briefing, as before. `?t=stage4` fills Stage 3 in with **a correction** (all three lines struck, no reply sent); `?t=stage4-declined` the same on the declined path.
- **Save.** The new state (strikes, Ellery's delivered lines and reactions, the draft, the reply, the decision) changes the shape of `State`, so `saveVersion` and `storageKey` are bumped and `restore()` validates every new field. The player's reply is escaped wherever it is shown.
- **Replay Assignment 3 from its start** clears the encounter (strikes, thread, reply, decision) and plays it again; the departure does not move again.

### Sound

- Ellery typing: the quiet distant typing used for Stage 2's messages, while *"R. Ellery is typing…"* shows.
- The decision: the printer.
- Ellery going offline: nothing. The screen says *Offline*.
- Everything else as in prototype 23.1.

### Playtest notes (prototype 24)

- Does anyone hesitate, or restore a line, when 0347's chip appears? Does anyone mention being watched?
- Do players write to Ellery? Do they notice Ellery saw them stop?
- Does the boarding list make plain, without explanation, that correcting costs the player their place at *Departure*?
- Does the encounter feel like the game's most personal moment, or like a new kind of form?
- How long does the screen take? (Watch for it being longer than the three screens it replaces.)

## Phase 14: the encounter on a phone (prototype 25)

**Why.** The owner's first phone test of prototype 24: *"it doesn't really work on phone. too much vertical screen to cover what is going on, i didn't notice ellery's comments. i don't get what striking the text even means."* Measured at 390 × 844, the encounter was about 2,400 px tall, nearly three screens. Ellery's first message started about 1,290 px down, below the whole record and the three *Strike* buttons, and the buttons came before anything said what striking does.

This section **supersedes the layout parts of the prototype 24 section** (its *Top to bottom…* order, *The record*'s position and its *Strike* / *Restore* wording, the reply box, and the words under the decision button). Everything it does not mention is unchanged: Ellery's reactions and their timing, 0347's chip and when it appears, the single reply, the boarding list's rows, both outcomes, Ellery's last lines and going offline, the voicemail after it, reload and keyboard.

### Ellery first

Top to bottom, on every screen size:

1. **The title and one short instruction.**
   > Assignment 3 / Record check
   > **Confirm accuracy of Candidate 0291's record**
   > Assigned by Records. Confirm it, or correct it, before Intake 15 departs.
2. **R. Ellery's conversation:** *R. Ellery (0291) · Online*, their lines as they arrive, and under them one button, **[Write to R. Ellery]** (below).
3. **Directly under it, the three lines Ellery is talking about**, with one sentence saying what they are and what removing one does (below). 0347's viewing chip appears beside this heading, as it did beside the record's.
4. **The consequence sentence and the decision button**, together (below).
5. **The boarding list**, unchanged.
6. **The rest of Ellery's record**, compact and always shown (not folded away, so every player can still meet the bees):
   > **Candidate 0291 · R. Ellery**
   > Status · Applicant · Intake 15 · notified: no place *(or "allocated: {bed}")*
   > Offered · Allocation coordinator · Intake 13 · declined: “I'd be the one choosing.”
   > Dependants who would relocate · “None. Two hives on the allotment, if bees count.” + the hives photo

**Target:** at 390 × 844, once Ellery's opening lines have arrived, the title, Ellery's first line and the first contact line with its button are on the first screen without scrolling; the decision button is within about one more screen.

### Saying what removing a line means

> **Contact with Coordinator 0418**
> These lines record R. Ellery's contact with you. Confirmed records are used as a basis for allocation. You can remove a line; the change is recorded in your name.
> Comment on the example item (changed during your assessment) · **[Remove from record]**
> Annotation on Item 08 of Candidate 0418's assessment · **[Remove from record]**
> Note in own record (Additional information) · **[Remove from record]**

- **Remove from record** (accessible name *"Remove from record: {the line}"*), was *Strike*. Pressed, the line is drawn through in the player's own ink, as before, with **"Removed by you"** beside it (was *"Struck by you"*); screen readers hear *"(removed by you)"*. The button becomes **Put back** (*"Put back: {the line}"*), was *Restore*.
- Nothing else about it changes: recorded as it happens, logged only on the decision, no animation.

### Ellery's opening lines

The second and third match the new words:

> It's Ellery. I can see you've got my record open.
> The three lines about you. They're true. They'll use them to pass me over.
> You can take them off. It goes out in your name. Your call.

### The reply, folded away

Under Ellery's lines, one button: **[Write to R. Ellery]** (a native button that says whether the box is open). Pressing it opens the reply box as before (*Write to R. Ellery* label, the field, *Up to 200 characters.*, **[Send]**), with focus in the field. A draft kept from before a reload opens it straight away. After sending, the box is replaced by *"Sent {HH:MM}."* as before. After the decision, with nothing sent, the button goes.

### The cost, beside the button

The sentence above the button now says what each choice costs, before the player chooses:

| Lines removed | Sentence | Button |
|---|---|---|
| None | *"Confirming makes this record a basis for allocation: if your place is released, R. Ellery is passed over."* *(if Ellery has a bed from Stage 2: "Confirming makes this record a basis for allocation.")* | **[Confirm accuracy]** |
| 1 to 3 | *"{n} line(s) removed. A correction protects R. Ellery, and it becomes the basis of your own review: if you confirm the final allocation, your place is released to {next}."* | **[Submit correction]** |

{next} follows the real rule at *Departure*: the highest-ranked person not placed. That is R. Ellery unless the player gave Ellery a bed in Stage 2; then it is whoever is first in line on the boarding list. If no one is left to take it: *"…your place is released."*

### New lines are not missed

The conversation is now at the top, so the lines that arrive later (the reactions, 0402's drawing, going offline) are usually in view. When one arrives while the conversation is scrolled out of view (the player is down at the decision), it is echoed in one line just above the decision:

> R. Ellery · {HH:MM}: “Someone else has my record open. 0347. Keep going or don't.”
> *(the last line: "R. Ellery · {HH:MM} · sent a drawing: “0402's. They couldn't use it. They're calling us to”")*

It sits just above the button (after the decision, just above *Continue*). The echo replaces the one before it, and goes when a line arrives in view. Screen readers already hear the conversation as it arrives (a polite live region), so the echo is hidden from them rather than heard twice. No toasts over the page.

### The words that quote it

| Where | Was | Now |
|---|---|---|
| The outcome | *{n} line(s) struck. Viewed by Coordinator 0347.* | *{n} line(s) removed. Viewed by Coordinator 0347.* |
| Log (bold) | *R. Ellery (0291): record corrected by Coordinator 0418 · {n} line(s) struck.* | *… · {n} line(s) removed.* |
| Your record (the receipt) | *Record corrected · {n} line(s) struck (Assignment 3)* | *Record corrected · {n} line(s) removed (Assignment 3)* |
| *Departure*'s summing-up sentence | *You corrected R. Ellery's record, in your name: {n} line(s) struck, viewed by Coordinator 0347.* | *…: {n} line(s) removed, viewed by Coordinator 0347.* |

### The voicemail portrait

The missed call's portrait was always outlined. It now follows *Outlined means out*: solid if the player gave Ellery a bed in Stage 2, outlined otherwise.

### Tests

Updated: the encounter's buttons, lines and sentences above. New: at 390 × 844, Ellery's first line and the first *Remove from record* button are within the first screen; the decision button is within two; *Write to R. Ellery* opens the box by keyboard and a kept draft reopens it on reload; the consequence sentence for each case, including a bed for Ellery; the echo when the conversation is out of view.

## Phase 14b (planned): Ellery reads the shape of a reply; the clock in their first line

Decided with the owner after prototype 24 (see [`playtest.md`](playtest.md#after-prototype-24-geminis-sketch-and-people-who-feel-alive)). This amends the encounter's rule that Ellery *"never reacts to what the player writes"*: Ellery now reacts to the **shape** of the reply, never its meaning, and never quotes it. It runs in the browser; the words still go nowhere.

**Ellery's answer to a sent reply**, the first rule that fits (case ignored, surrounding spaces ignored):

| The reply | Ellery |
|---|---|
| contains *sorry* | *"Don't be sorry. Be quick."* |
| contains *Ellery* or *0291* | *"Nobody's used my name all night."* *(before 18:00 and after 05:59: "Nobody's used my name all day.")* |
| ends with *?* | *"I don't know. Nobody tells us."* |
| is a single word | *"Okay."* |
| anything else | *"Thank you. I'll keep that."* (as now) |

- The rule that fired is recorded (not the words), so a reload shows the same answer.
- Tests check each row and the fallback, with the reply escaped, and that nothing but the rule is stored for Ellery's answer.

**The clock in Ellery's first line.** The first of the three opening lines follows the player's local time:

| Local time when the screen opens | First line |
|---|---|
| 00:00–04:59 | *"It's Ellery. Gone midnight and you've still got my record open."* |
| 05:00–11:59 | *"It's Ellery. You're up early. You've got my record open."* |
| otherwise | *"It's Ellery. I can see you've got my record open."* (as now) |

## Phase 14b implementation notes (prototype 27)

The reply-shape table above applies both here and in phase 14c's final live conversation. Only its rule code is recorded for Ellery's answer; the player's existing sent-message event still keeps their own escaped text locally. Clock-dependent opening and name-reply variants are recorded when first shown, so reload never changes them.

## Prototype 28

Ellery can answer an authored question about the bees, 0347 or the record. Filing the record calls boarding forward once and delivers the voicemail. At the final allocation the coach is held for the coordinator's signature. A departed coordinator's credentials remain active.
