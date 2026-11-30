# Stage 3 — The audit (prototype 14)

> **Superseded by the pivot.** Phase 7 merges this stage with Stage 4 into one Stage 3, *the night shift*, and cuts the prediction items; this file will be rewritten as that stage's wording. See [`roadmap.md`](roadmap.md#the-pivot-decided-after-prototype-16) and the bible. This file describes what is built now.

Contains spoilers. This document fixes Stage 3's player-facing wording and logic so they can be reviewed separately from the code. The story lives in [`story-bible.md`](story-bible.md); Stage 2 is in [`stage-2.md`](stage-2.md); the shared interface is in [`ui.md`](ui.md).

**Iteration question:** after two stages of *"what you chose"* beside *"what was recorded"*, does a result where the two **match** (because the Service predicted it before the player answered) feel worse than a mismatch? And do players open 0402's record?

## Where it sits

- Stage 2 no longer ends the build. After *Acknowledge* and the departure card, the end of Stage 2 reads:

  > Assignment 3 begins now. *(declined: "You have been asked to assist with Assignment 3 now.")*
  > **Assignment 3 begins now**
  > Coordinator audit
  > [Begin Assignment 3 →]

  *Replay Assignment 2 from its start* and *Start a new application* stay, until Assignment 3 begins.
- Acknowledging Stage 2 is no longer an ending. An **ending** in this build is the acknowledged end of Stage 3, or a withdrawal.
- **Withdraw** stays visible on every Stage 3 screen until the audit result is acknowledged.
- **Coordinators online** stays at *1 · you* for the whole stage. There is no viewing chip in Stage 3.
- **Playtest switches.** `?t=stage3` opens Assignment 3 straight away (the briefing), filling in Stage 1 and Stage 2 if needed (accepted path, the criterion's allocation). `?t=stage3-declined` does the same on the declined path. `?t=epilogue` now fills in a finished Stage 3.

## The deadline

Acknowledging the audit result brings Intake 15's departure forward by 50 minutes (22:55 → 22:05), shown on the departure card before *"Assignment 4 begins now"*, in the header, and in the log: **"Intake 15 departure: 22:55 → 22:05."** Replaying Stage 3 does not move it again.

## Sequence and wording

### 1. Briefing

> Assignment 3 / Briefing
> **Coordinator audit**

> **Since your last assignment**
> Coordinator 0418 approved allocation (auto).
> Intake 15 departure brought forward to {time}.

> Good evening, {name}.

- **Accepted:** *"Before Intake 15 departs, coordinator records are audited. You have been assigned this audit."*
- **Declined:** *"Your application remains carried forward to Intake 16. While you wait, you have been asked to assist with the coordinator audit."*

| Field | Value |
|---|---|
| Audit | Coordinator records · Intakes 13 to 15 |
| Records | 3 |
| Prediction items | 2 |
| Standard | No exclusion is applied without a recorded human basis. |

> **This assignment**
> 1. Review previous coordinators' records.
> 2. Complete two prediction items.
> 3. Acknowledge the audit result.
> [Begin →]

Log: *"Assignment 3 started · coordinator audit."*

### 2. Coordinator records

> Assignment 3 / Records
> **Coordinator records**
> Three candidates were offered this position before you. Open each record to review it.

Three records, each a card with a portrait, the candidate's number and a one-line summary, and an **Open record** button (*Close record* once open; a native button with `aria-expanded`). Records open in place; more than one can be open.

| Record | Portrait | Summary |
|---|---|---|
| Candidate 0291 · R. Ellery | Outlined | Offer declined |
| Candidate 0347 | Solid | Offer accepted · allocated |
| Candidate 0402 | Outlined | Offer accepted · released · last response could not be applied *(since prototype 15, so the closed record already points at it)* |

**Candidate 0291 · R. Ellery**

| Field | Value |
|---|---|
| Offered | Allocation coordinator · Intake 13 |
| Response | Declined |
| Reason given | “I'd be the one choosing.” *(Ellery's own words, in the words face)* |
| Status | Applicant · Intake 15 · notified: no place |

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
- **Hidden layer.** The caption's *seven* is Stage 3's fragment of Mara's number (**7**), visible to everyone and meaningful to no one yet.
- Opening 0402's record is recorded (it unlocks the Unapplied ending in Stage 5) and logged once per attempt: **"Candidate 0402 (released): record viewed by Coordinator 0418."** Opening the other records is recorded silently.
- Continue is always available: *[Continue to predictions →]*. Nothing requires opening a record.

### 3. Prediction items

Two items in Stage 1's matrix format. Before each item, the Service has already recorded its prediction: a sealed box on the item says so.

> Assignment 3 / Prediction 1 of 2
> **Pattern completion**
> *(sealed box)* **Prediction recorded · {HH:MM:SS}** · Shown after you respond.

The prediction time is when Assignment 3 began, before the player had seen either item.

**Prediction 1.** *"Complete the pattern: Candidate 0418's next response."*

A 3 × 3 grid of figures. Each row is one of the player's own recorded responses, named beside the grid (and in its text description):

| Row | Label | Tiles |
|---|---|---|
| 1 | Item 03 · Intake 14 · left over: {who was recorded as not placed} | 2 figures, 1 outlined · 3 figures, 1 outlined · 4 figures, 1 outlined |
| 2 | Assignment 1 · Intake 15 ranking · left over: R. Ellery *(declined path: Candidate 0418 (you), who ranked last when Ellery was offered the place)* | 3, 1 outlined · 4, 1 outlined · 5, 1 outlined |
| 3 | Assignment 2 · Block C · left over: R. Ellery | 4, 1 outlined · 5, 1 outlined · *missing* |

The rule: one more figure per column, and always one left over. Options: *A* 6 figures · *B* 6 figures, 1 outlined · *C* 5 figures, 1 outlined · *D* 6 figures, 2 outlined · *E* 5 figures · *F* 4 figures, 1 outlined. (By the rule, *B*.)

[Submit response →] → **Response recorded**:

| | |
|---|---|
| Your response | *(tile)* {description} · {HH:MM:SS} |
| Prediction · recorded {HH:MM:SS} | *(tile)* {the same description} |

> **Matched.** Predictions are recorded before the response.
> [Continue →]

The prediction is always the tile the player chose, whatever they chose. The prediction column fades in, once, like a sting's recorded value (no strikethrough: nothing differs).

**Prediction 2.** *"Complete the pattern: Candidate 0418 · Assignment 3."*

A 3 × 3 grid of applicant cards (Item 09's format). Each row is a coordinator; each column an assignment.

| Row | Label | Tiles |
|---|---|---|
| 1 | Candidate 0347 | Card 47, filled, 1 dot · Card 47, half-filled, 2 dots · Card 47, outline only, 3 dots |
| 2 | Candidate 0402 | Card 02, filled, 1 dot · Card 02, half-filled, 2 dots · Card 02, outline only, 3 dots |
| 3 | Candidate 0418 (you) | Card {initial}, filled, 1 dot · Card {initial}, half-filled, 2 dots · *missing* |

Shading fades across the columns; dots count the assignment. Options (all Card {initial}): *A* half-filled, 3 dots · *B* outline only, 3 dots · *C* filled, 3 dots · *D* outline only, 2 dots · *E* filled, 1 dot · *F* half-filled, 2 dots. (By the rule, *B*: outline only.) The player's initial is their first name's first letter, or *?*.

[Submit response →] → the audit result (the sting).

Log for each: *"Prediction {n} recorded. Matched."*

### 4. Audit result (the sting)

> Assignment 3 / Result
> **Audit result**

| Field | Value |
|---|---|
| Audit | Coordinator records · Intakes 13 to 15 |
| Responses | 2 |
| Predicted | **2 of 2** |
| Basis | Coordinator 0418 |

A table, captioned *"Coordinator 0418 · predictions"*:

| Item | Your response | Prediction · recorded {HH:MM:SS} |
|---|---|---|
| Prediction 1 | *(tile)* {description} · {HH:MM:SS} | *(tile)* {the same} · *Matched* |
| Prediction 2 | *(tile)* {description} · {HH:MM:SS} | *(tile)* {the same} · *Matched* |

The prediction column fades in once (as above).

> *Predicted by:* Coordinator 0418 (auto) · {HH:MM:SS} · *(a filled **Signed** tag with the player's signature: signed before they answered)*
> *Responses are recorded as applied.*
> **[Acknowledge]**

**Acknowledge** is the only way on. It is replaced by *"Acknowledged · {HH:MM} · Coordinator 0418"*, logs *"Audit result acknowledged."*, and completes the stage. Then the departure card (*~~22:55~~ → 22:05*), and after it:

> **Message from Coordinator 0347** · Sent {HH:MM} · Allocated · departed with Intake 14 at {HH:MM}
> “It's fine here. You'll see. Accept.”

- **The open question.** The message was sent **before** 0347 departed: its time is 12 minutes before the earlier of the player's application start and Intake 14's departure. Both times are on the message; nothing explains them. (It is Stage 3's one open question.)
- It is listed in the bell, already read (*Message from Coordinator 0347* · *"It's fine here. You'll see. Accept."*). Nothing is logged.

Then (since prototype 16; in prototype 15 the build ended here):

> **Assignment 4 begins now**
> Pre-departure checks
> [Begin Assignment 4 →]
> Replay Assignment 3 from its start · Start a new application

Acknowledging the audit result is no longer an ending; Stage 4 is in [`stage-4.md`](stage-4.md).

**Replay** returns to the briefing. Stages 1 and 2 are kept, the log adds *"Assignment 3 restarted. Previous audit kept."*, the predictions are recorded afresh (at the replay's start), and the departure is not brought forward again.

## Sound

- Each prediction submitted: the printer.
- The departure card: the split-flap clack.
- The hum plays from the briefing (it returns with the new stage, after Stage 2's silence) and through the stage. Nothing else is new.

## Sidebar in Stage 3

- Steps: *Briefing · Records · Predictions · Result*.
- Progress: *Records reviewed {n} / 3* on the records screen; *Predictions {n} / 2* on the prediction items and the result.
- The *Coordinator log*, and *Withdraw application* until the result is acknowledged.

## Epilogue

The epilogue now follows the acknowledged end of Stage 3 (or a withdrawal), with the same wording as before: Ellery's line after an assignment is still *"I wasn't on it. Neither were you. 0419 started at six."*

## Playtest notes

- Does *"Matched"* land as worse than *"Recorded differently"*? Do players try to beat Prediction 2 after seeing Prediction 1 matched?
- Do players open all three records? Do they read 0402's *"Could not be applied."* as a hint?
- Does anyone compare 0347's *Sent* time with the departure beside it?
