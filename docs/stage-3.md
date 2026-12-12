# Stage 3 — The night shift (prototype 17)

> **v2 (8 December 2026).** This doc describes prototype 20, the base of v2. The *v2 changes* section at the end gives v2's wording, and wins over everything above it. The plan is [`v2-plan.md`](v2-plan.md).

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
> **Night shift**

> **Since your last assignment**
> Coordinator 0418 approved allocation.
> Intake 15 departure brought forward to {time}.

> Good evening, {name}.

- **Accepted:** *"Intake 15 departs tonight. Before it does, coordinator records are checked. You have been assigned tonight's checks."*
- **Declined:** *"Your application remains carried forward to Intake 16. While Intake 15 is prepared, you have been asked to assist with tonight's checks."*

| Field | Value |
|---|---|
| Records | Coordinators · Intakes 13 to 15 |
| Standard | No exclusion is applied without a recorded human basis. |

> **This assignment**
> 1. Review previous coordinators' records.
> 2. Confirm accuracy of Candidate 0291's record.
> 3. Review your own record.
> [Begin →]

Log: *"Assignment 3 started · night shift."*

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
| Contact with Coordinator 0418 | Comment on the example item (changed tonight) · Annotation on Item 08 of Candidate 0418's assessment · Note in own record (*Additional information*) |

> *Confirmed records are used as a basis for allocation.*
> [Confirm accuracy] [Do not confirm]

Every line but one is something the player saw. The exception is Ellery's answer about dependants (since prototype 20): the AI playtest found the bees only in Ellery's Stage 2 note, which not every player opens, so the next-morning line about the bees meant nothing to some. This screen is one every player who reaches it must answer, and the line makes the record a person's, not a file's. Confirming it is accurate; it is also a report.

- **Confirm accuracy** → *"Record confirmed · {HH:MM} · Coordinator 0418."* Log (bold): **"R. Ellery (0291): record confirmed by Coordinator 0418."**
- **Do not confirm** → *"Not confirmed · {HH:MM}. The record stands as it is."* Log: *"R. Ellery (0291): record not confirmed."*

Either answer is kept as given: nothing is recorded differently. Then *[Continue →]*. The answer comes back on the final stage's board (*Records checked tonight*) and changes who can be given a released place (see [`stage-4.md`](stage-4.md)).

### 4. The departure, then the voicemail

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

Answering completes the stage. *"Responses are recorded as applied."* Then the departure card (*~~19:45~~ → 18:50*), and after it *(v2 phase 6: at once; the card has no Continue)*:

> **Message from Coordinator 0347** · Sent {HH:MM} · Allocated · departed with Intake 14 at {HH:MM}
> “It's fine here. You'll see. Accept.”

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

## v2 changes

Final wording for v2's Stage 3 (phase 2, for the owner's approval; built in phase 4). Decided in [`v2-plan.md`](v2-plan.md). Everything else stays as prototype 20 has it: the records, 0402's drawn response, both record checks, the sharp departure move and Ellery's voicemail.

### Coordinator records: Candidate 0347

| Record | Portrait | Summary |
|---|---|---|
| Candidate 0347 | Solid | Offer accepted · on duty |

| Field | Value |
|---|---|
| Offered | Allocation coordinator · Intake 14 |
| Response | Accepted |
| Approvals | Intake 14 · 30 boarded |
| Status | On duty |

(Prototype 20: *Offer accepted · allocated*; *Approvals: 29 · Approved (auto)*; *Status: Allocated · departed with Intake 14 at {time}*. The Service cannot approve anything on its own, and 0347 never left.)

The other two records are unchanged.

### 0347's message

> **Message from Coordinator 0347** · Received {HH:MM}
> “It's fine here. You'll see. Accept.”

`{HH:MM}` is the time it arrives. Labelling it *Received* leaves open when it was sent, which allows the advice to arrive after the player has answered the offer. The stage's open question is the message itself: who 0347 is, and where *here* is. The bell also lists it.

### Ellery's record check

Unchanged. Ellery's status still reads *Applicant · Intake 15 · notified: no place* (or *allocated: {bed}*).

## v2 phase 6c: early signs of the Interruption

Owner, 10 December 2026 (see [`opening-sequence.md`](opening-sequence.md#v2-phase-6c-early-signs-of-the-interruption)). When Assignment 3 begins (the first time, not on a replay), a toast arrives with the notice chime when sound is on, and stays in the bell:

> **Service notice** Scheduled maintenance tonight has been cancelled.

It shows on the briefing and is read once shown, like the other Service notices. A playtest switch that opens Stage 3 lists it already read. Nothing on the page refers to it. Read back from the morning notice, it is the night the systems were left running.

## v2 phase 6d: the signs of the Interruption

Owner, 10 December 2026 ([`handover-phase-6d.md`](handover-phase-6d.md)). In Stage 3 the failure reaches supplies, services and records.

### The briefing: the maintenance notice moves onto it

The 6c toast (*Service notice · Scheduled maintenance tonight has been cancelled.*) and its bell entry are removed. Instead, the briefing's **Since your last assignment** list ends with two items:

> - Coordinator 0418 approved allocation.
> - Intake 15 departure brought forward to {HH:MM}.
> - Scheduled maintenance tonight: cancelled.
> - Intake 13 records: partly unavailable.

The last sits beside 0402's *"last response could not be applied"* and Ellery's sister in Intake 13, and explains neither.

### Ellery's voicemail: left and received

The missed call's caption shows when the message was left and when it arrived:

> Left {HH:MM} · Received {HH:MM} · Voicemail · 0:18

- **Received**: when the voicemail arrived (the `voicemail` event).
- **Left**: 42 minutes before it arrived, or when this Assignment 3 began, whichever is later. (Decided in the build: in most runs Stage 3 is shorter than 42 minutes, so *Left* is the moment the night shift began: Ellery called as soon as the player came on.)

The audio and the transcript are unchanged.

### The player's own record: household data

After the reservation (or application) line:

> **Household data** · Colesworths Plus · unavailable
