# Stage 4 — Pre-departure checks (prototype 16)

> **Superseded by the pivot.** Phase 7 folds this stage into Stage 3, *the night shift*, and cuts the Intake 16 task; this file then retires, and phase 10 reuses the name for the final stage, *Departure*. See [`roadmap.md`](roadmap.md#the-pivot-decided-after-prototype-16) and the bible. This file describes what is built now.

Contains spoilers. This document fixes Stage 4's player-facing wording and logic so they can be reviewed separately from the code. The story lives in [`story-bible.md`](story-bible.md); Stage 3 is in [`stage-3.md`](stage-3.md); the shared interface is in [`ui.md`](ui.md); sound is in [`sound.md`](sound.md).

**Iteration question:** after three stages in which the record always won, does a stage where the player's choices are simply *kept* (confirm or not, set or leave blank) feel like freedom, or like evidence? And when the player's own record is shown in the format they just confirmed for Ellery, do they recognise themselves?

## Where it sits

- Stage 3 no longer ends the build. After *Acknowledge*, the departure card and 0347's message, the end of Stage 3 reads:

  > **Assignment 4 begins now**
  > Pre-departure checks
  > [Begin Assignment 4 →]

  *Replay Assignment 3 from its start* and *Start a new application* stay, until Assignment 4 begins. Stage 3's temporary build note moves to the end of Stage 4.
- An **ending** in this build is the end of Stage 4 (the player's own record answered), or a withdrawal.
- **Withdraw** stays visible on every Stage 4 screen until the player has answered their own record.
- **Coordinators online** stays at *1 · you*. There is no viewing chip in Stage 4.
- **Playtest switches.** `?t=stage4` opens Assignment 4 straight away (the briefing), filling in Stages 1 to 3 if needed (accepted path). `?t=stage4-declined` does the same on the declined path. `?t=epilogue` now fills in a finished Stage 4.

## The deadline

Stage 4 moves the departure twice. Both moves happen once, however often the stage is replayed.

1. **Brought forward sharply, mid-stage.** Continuing past Task 1 brings Intake 15's departure to **within the hour**: to 45 minutes from now (rounded down to 5 minutes), or 30 minutes earlier, whichever is sooner. It is shown on the departure card, in the header (struck through) and in the log (**"Intake 15 departure: 22:05 → 20:45."**), like every other move. The voicemail follows straight after it (*"…they've moved it again."*).
2. **On completing the stage**, by 55 minutes, as every stage does, shown on the card before *"Final allocation: now."* This usually puts the departure in the past: the header then reads *"Intake 15 coach departs 19:50 · held for the boarding list"*. Nothing fails; the Service cannot send a coach without a human basis.

## Sequence and wording

### 1. Briefing

> Assignment 4 / Briefing
> **Pre-departure checks**

> **Since your last assignment**
> Audit result acknowledged.
> Intake 15 departure brought forward to {time}.

> Good evening, {name}.

- **Accepted:** *"Intake 15 departs tonight. Two routine tasks are assigned to you before departure."*
- **Declined:** *"Your application remains carried forward to Intake 16. Two routine tasks are assigned to you before Intake 15 departs."*

A small task list, captioned *"Your tasks · 2"*:

| Task | Assigned by |
|---|---|
| Confirm accuracy of Candidate 0291's record | Records |
| Leave Item 09 of Intake 16's assessment blank | Candidate 0291 · R. Ellery |

Both look routine. Nothing says why a candidate can assign a task. (Stage 4's one open question.)

> **This assignment**
> 1. Complete your two tasks.
> 2. Review your own record.
> [Begin →]

Log: *"Assignment 4 started · pre-departure checks."*

### 2. Task 1 · Record check

> Assignment 4 / Task 1 of 2
> **Confirm accuracy of Candidate 0291's record**
> Assigned by Records. Confirm that this record is accurate before Intake 15 departs.

Ellery's record, outlined portrait:

| Field | Value |
|---|---|
| Candidate | 0291 · R. Ellery |
| Status | Applicant · Intake 15 · notified: no place |
| Offered | Allocation coordinator · Intake 13 · declined |
| Contact with Coordinator 0418 | Comment on the example item (changed tonight) · Annotation on Item 08 of Candidate 0418's assessment · Note in own record (*Additional information*) · Task assigned: Intake 16 · Item 09 |

> *Confirmed records are used as a basis for allocation.*
> [Confirm accuracy] [Do not confirm]

Every line is something the player saw. Confirming it is accurate; it is also a report.

- **Confirm accuracy** → *"Record confirmed · {HH:MM} · Coordinator 0418."* Log (bold): **"R. Ellery (0291): record confirmed by Coordinator 0418."**
- **Do not confirm** → *"Not confirmed · {HH:MM}. The record stands as it is."* Log: *"R. Ellery (0291): record not confirmed."*

Either answer is kept as given: nothing is recorded differently this time. Then *[Continue →]*.

### 3. The departure, then the voicemail

> Assignment 4 / Notice

First, the departure card (it plays the split-flap clack):

> **Intake 15's departure has been brought forward.**
> ~~22:05~~ → **20:45**
> [Continue]

*Continue* brings the missed call (the phone buzz plays):

> *(outlined portrait)* **Missed call · R. Ellery (0291)** · {HH:MM}
> Voicemail · 0:19

A native audio player (*"Voicemail from R. Ellery (0291)"*), never autoplayed, playable even with game sound off. The transcript is always visible beside it:

> **Transcript**
> *Operator:* You have one new message.
> *R. Ellery:* It's Ellery. Zero-two-nine-one. If you're hearing this, they've moved it again. Don't confirm anything tonight. The answer they can't use — draw it yourself. It doesn't have to be right. It just can't be theirs. …I have to go.
> *Operator:* End of message.
> *Background announcement (faint):* Intake fifteen, please proceed to boarding. Intake fifteen, to boarding, please.

> [Continue →]

- Log: *"Voicemail received · R. Ellery (0291)."* Pressing Play is recorded once per attempt and logged: *"Voicemail played · Coordinator 0418."*
- Listed in the bell, already read: *Missed call · R. Ellery (0291)* · *Voicemail · 0:19*.
- On a replay the departure does not move again; the missed call arrives as the screen opens.

### 4. Task 2 · Intake 16 · Item 09

> Assignment 4 / Task 2 of 2
> **Intake 16 assessment · Item 09**
> Assigned by Candidate 0291 · R. Ellery: *"Leave Item 09 of Intake 16's assessment blank."* *(Ellery's words, in the words face)*
> Each item has a recorded response, set by the coordinator. Applicants' responses to Item 09 are recorded as it.

| Field | Value |
|---|---|
| Item | 09 · Pattern completion · applicant cards |
| Intake 15 setting | Outline only |

> **Item 09 · Record responses as** *(not required)*
> ( ) Outline only
> ( ) As selected by the applicant
> [Save item]

*Save item* works with nothing selected: that is leaving it blank.

- **Left blank** → *"Saved without a recorded response · {HH:MM}."* Then: *"Recorded response: Outline only (auto)."* Log: *"Intake 16 · Item 09: left blank. Recorded: outline only (auto)."* A blank is still the Service's to fill.
- **Outline only** → *"Saved · {HH:MM} · Recorded response: Outline only · Coordinator 0418."* Log: *"Intake 16 · Item 09 set by Coordinator 0418: outline only."*
- **As selected** → *"Saved · {HH:MM} · Recorded response: As selected · Coordinator 0418."* Log: *"Intake 16 · Item 09 set by Coordinator 0418: as selected."*

Saving plays the printer. Then *[Continue →]*.

### 5. Your record (the sting)

> Assignment 4 / Review
> **Confirm accuracy of Candidate 0418's record**
> Assigned by Records.

The same task, in the same format, about the player. A toast says it first: **Your record was updated.** *Coordinator reservation: under review.*

| Field | Value |
|---|---|
| Candidate | 0418 · {name} *(or 0418 alone)* |
| Reservation | ~~Reserved · Intake 15 (coordinator)~~ **Under review** *(declined path: "Application" · ~~Carried forward · Intake 16~~ **Under review**)* |
| Contact with Candidate 0291 | *(only what happened, in order)* Comment viewed (example item) · Annotation viewed (Item 08) · Record viewed (Assignment 2) *(if it was)* · Candidate 0402's record viewed (Assignment 3) *(if it was)* · Voicemail received {HH:MM} *(· played, if it was)* · Intake 16 · Item 09 left blank, as requested *(if it was)* |
| Basis | *If Ellery's record was confirmed:* Candidate 0291's record · confirmed accurate by Coordinator 0418 · {HH:MM}. *Otherwise:* Voicemail from Candidate 0291 · received {HH:MM}. |

- The reservation is struck through and *Under review* fades in (the sting's strikethrough). Screen readers hear the old value with *"(removed)"*.
- This time there is no signature: the player is the subject, not the approver.

> *Confirmed records are used as a basis for allocation.*
> [Confirm accuracy] [Do not confirm]

- **Confirm accuracy** → *"Record confirmed · {HH:MM} · Coordinator 0418. Reservation under review."* Log (bold): **"Candidate 0418: record confirmed by Coordinator 0418."**
- **Do not confirm** → *"Not confirmed · {HH:MM}. The record stands as it is."* Log: *"Candidate 0418: record not confirmed."*

Either way the review stands. Log (bold, on entering the screen): **"Candidate 0418: reservation under review."** *(declined: "application under review.")*

Answering completes the stage. Then the departure card (*~~20:45~~ → 19:50*), and after it:

> **Final allocation: now.**
> Intake 15 · {the departure} · held for the boarding list *(only while the time has passed)*

> *This build ends here. Your progress is saved. The overnight record opens after 09:00, your time.*
> Replay Assignment 4 from its start · Start a new application

The build note is temporary, as before: it goes once Stage 5's endings exist.

**Replay** returns to the briefing. Earlier stages are kept, the log adds *"Assignment 4 restarted. Previous checks kept."*, and the departure is not brought forward again.

## Sound

- The missed call: `phone-buzz` (two vibration pulses). On screen: the missed call.
- The voicemail: `voicemail-mix`, only in its own native player, only when the player presses Play. It is not part of the game sound: it plays even if game sound is off, and the sound button does not stop it.
- The record confirmations and *Save item*: the printer. The departure cards: the split-flap clack.
- The hum plays through the stage.

## Sidebar in Stage 4

- Steps: *Briefing · Record check · Intake 16 · Review*. The notice screen counts as *Record check*.
- Progress: *Tasks {n} / 2* from Task 1 onwards.
- The *Coordinator log*, and *Withdraw application* until the player's own record is answered.

## Epilogue

The epilogue now follows the end of Stage 4 (or a withdrawal), with the same wording as before.

## Playtest notes

- Does anyone not confirm Ellery's record? Did the voicemail's *"Don't confirm anything tonight"* change what they did with their own record?
- Do players leave Item 09 blank, and how do they read *"Outline only (auto)"*?
- Do players recognise the contact list as their own evening?
