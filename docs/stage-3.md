# Stage 3 — The night shift (prototype 17)

Contains spoilers. This document fixes Stage 3's player-facing wording and logic so they can be reviewed separately from the code. The story lives in [`story-bible.md`](story-bible.md); Stage 2 is in [`stage-2.md`](stage-2.md); the shared interface is in [`ui.md`](ui.md); sound is in [`sound.md`](sound.md).

Phase 7 of the pivot merged the built Stage 3 (the audit, prototypes 14–15) and Stage 4 (pre-departure checks, prototype 16) into this one stage. The prediction items and the Intake 16 task are cut (see the bible's [Cut from v1](story-bible.md#cut-from-v1)); everything else here was built before and is kept.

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
- Asset: `public/locations/hives.webp`, cropped by `scripts/process-locations.py` from `assets/raw/locations/hives.png` to **4:3** (800 × 600), not the site records' 2:1 banner: it is a person's own photo, shaped like one taken on a phone. Under 40 KB; prompt in [`asset-prompts.md`](asset-prompts.md#6-ellerys-hives-decided-prototype-23).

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
