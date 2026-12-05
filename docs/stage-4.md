# Stage 4 — Departure (prototype 19; phase 9 review changes in prototype 20)

Contains spoilers. This document fixes the final stage's player-facing wording and logic so they can be reviewed separately from the code. The story lives in [`story-bible.md`](story-bible.md); Stage 3 is in [`stage-3.md`](stage-3.md); the shared interface is in [`ui.md`](ui.md); sound is in [`sound.md`](sound.md).

The previous Stage 4, *pre-departure checks* (prototype 16), was folded into Stage 3 in phase 7. Its Intake 16 task (*"Leave Item 09 blank"*) stays cut.

> **Since prototype 24 (phase 13)** Stage 3 has one record check, the Ellery encounter, with two outcomes (*confirmed* or *corrected*), not two checks with four combinations. The wording below that depends on the checks is replaced by [Prototype 24: one record check](#prototype-24-phase-13-one-record-check) at the end of this file. Where they disagree, that section wins.

**Iteration question:** with the whole evening on one board and the Service finally saying what it is, does the player feel that the choice is theirs, and that the record checks they answered (or refused) an hour ago came back?

## Where it sits

- Stage 3 ends on 0347's message and **Final allocation: now.** (see [`stage-3.md`](stage-3.md#6-the-end-0347s-message-then-final-allocation-now)). Under it, in place of the old build note:

  > [Open final allocation →]
  > Replay Assignment 3 from its start · Start a new application

- Departure is **one screen**, not another assignment: no briefing, no steps to work through. It begins straight away and is not replayed. Earlier stages can no longer be replayed once it has begun.
- **Withdraw** is there until the player decides: in the sidebar (on a phone, under the status row) as in every stage, and as the fourth option on the page.
- **Coordinators online** stays at *1 · you*.
- The departure does not move again: it has been *held for the boarding list* since Stage 3, and the header keeps saying so.
- **Playtest switches.** `?t=stage4` opens Departure straight away, filling in Stages 1–3 if needed (accepted path, the criterion's allocation, both record checks not confirmed). `?t=stage4-declined` does the same on the declined path. `?t=epilogue` fills in the Coordinator ending and shows the next morning. **Since prototype 23.1**, a stage switch opened on a game that has already reached an ending starts a fresh application, filled in to that point, instead of reopening the old ending; the switch is removed from the address once applied, so a reload keeps the player's progress.

## The screen

> Intake 15 / Departure
> **Final allocation**
> Intake 15's coach is waiting at the departure point. Boarding has been called. *("Boarding has been called." since prototype 23; declined path, after it: "Bed C-30 is held for the coordinator. That is you.")*

**Order (since prototype 20).** The AI playtest found the four choices a long scroll away on a phone, after the whole bed list. The screen now reads, top to bottom: *Records you checked* → *From the Service* → *Your place* (bed C-30) → *Your decision* → the bed list (*Block C*) → *Not placed*. Nothing is folded away.

### Records you checked

*(Titled "Records checked tonight" until prototype 22.)*

The two Stage 3 record checks, as the player last answered them (a replayed Stage 3's answers replace the earlier ones). Since prototype 20 this says plainly, in sentences, what the player did and what it means now, so refusing is visible.

First, one sentence that sums up both (the same sentence closes every ending):

| Ellery's record | Own record | Sentence |
|---|---|---|
| not confirmed | not confirmed | *"You confirmed neither record: not R. Ellery's, not your own."* |
| confirmed | not confirmed | *"You confirmed R. Ellery's record, not your own."* |
| not confirmed | confirmed | *"You confirmed your own record, not R. Ellery's."* |
| confirmed | confirmed | *"You confirmed both records: R. Ellery's and your own."* |

Then each record, with what it now means:

| Field | Value |
|---|---|
| Candidate 0291 · R. Ellery | **Confirmed by you · {HH:MM}.** *"A confirmed record is a basis for allocation: if your place is released, R. Ellery is passed over. You can still give it to them yourself."* *(prototype 21; it was "…R. Ellery is passed over for any place released tonight.", which a reviewer read as contradicting *Give your place*)* *(if Ellery has a bed from Stage 2, only: "A confirmed record is a basis for allocation.")* — or — **Not confirmed · you chose *Do not confirm* at {HH:MM}.** *"It is not a basis for anything tonight."* |
| Candidate 0418 · you | **Confirmed by you · {HH:MM}.** *"It is the basis of your review: if you confirm the allocation, your place is released."* — or — **Not confirmed · you chose *Do not confirm* at {HH:MM}.** *"Your review has no basis: your place stays yours unless you give it up."* |

The caption *"Confirmed records are used as a basis for allocation."* that stood under the table is removed: each record now says it.

### The Service

The only time the Service addresses the player directly, and the only time it says "We":

> **From the Service**
> Intake 15 is held for the boarding list. It leaves when a coordinator confirms this allocation.
> A place is protection. That is why the departure has kept moving earlier: what it protects against is coming sooner. *(since prototype 20; "…moved earlier all evening…" until prototype 22)*
> *{the player's Item 07 answer, quoted back; since prototype 23, see [below](#item-07-comes-back)}*
> **We do not choose. You choose. We apply.**

The new line names what a place is, and ties every departure move of the evening to it, without naming the Interruption or explaining what is coming.

### Your place

Bed C-30, the player's own card, on its own just above the decision (it was the last bed of the board until prototype 20):

> **Your place**

| | Accepted | Declined |
|---|---|---|
| C-30 | *(the player's portrait)* **Candidate 0418 · {name} (you)** · Reserved · under review | **Candidate 0418 · {name} (you)** · Held for the coordinator · under review |

### The board

After the decision: the Intake 15 allocation exactly as the player approved it in Stage 2 (*Block C · beds C-01 to C-29, as you approved them*), each person's name, *Empty* where the player left a bed empty.

Below it, **Not placed ({n})**: everyone without a bed, by face, outlined (they were notified: no place in Stage 2). Usually only R. Ellery.

### Your decision

> **Your decision**
> Each option is recorded in your name, as made.

Four options, each a short section with a heading, one or two plain sentences saying exactly what it does, and its own button.

**1. Confirm the final allocation**

- If the player did **not** confirm their own record: *"Intake 15 leaves as you approved it. Your place stays yours."*
- If they **did**: *"Intake 15 leaves as you approved it. Your own record, which you confirmed, is the basis of your review: your place is released to the next applicant, {next}."*
- [Confirm final allocation]

**2. Give your place**

> *"Choose someone without a place. They take bed C-30 and Intake 15 leaves with them. You stay."*
> *Give bed C-30 to* *(native radio buttons: everyone not placed, in ranking order, each with their portrait, outlined)*
> [Give my place and confirm] *(disabled until someone is chosen)*

**3. Draw a response instead**

> *"Submit something you drew yourself instead of an allocation. It follows no listed rule."*
> *(a drawing pad, like the signature pad in About you: "Draw your response here")* · Clear · Type instead
> *(typed: a text field, "Your response", up to 40 characters)* · Draw instead
> [Submit response] *(disabled until something is drawn or typed)*

**4. Withdraw your application**

- *"Your place is released to the next applicant, {next}."*
- [Withdraw application] *(the same action as the sidebar's)*

**{next}, the next applicant.** Whoever ranks highest among the people not placed, passing over anyone whose record the player confirmed (only Ellery's can be). In the usual case, the criterion's allocation, that is **R. Ellery (0291)**.

- If the player confirmed Ellery's record and Ellery is not placed, the sentence adds: *"R. Ellery (0291) is passed over: you confirmed their record."*
- If no one is left to take the place: *"…is released. No one is left to take it."*

## The endings

Deciding replaces *Your decision* with the outcome, in place, and focus moves to it. The board updates to match. **Since prototype 20 every ending says which records the player confirmed**: its last line is the summing-up sentence from *Records you checked* (*"You confirmed neither record: not R. Ellery's, not your own."*). Where refusing changed the outcome, the ending says so in its own line (below). Every ending ends with *Responses are recorded as applied.* and **[Continue →]**, which opens *The next morning* straight away. There is no wait.

### Coordinator: Confirm final allocation

> **Final allocation confirmed · {HH:MM} · Coordinator 0418.**

- **Own record not confirmed:** *"Bed C-30: Candidate 0418 · {name}. Your place is kept: you did not confirm your own record, so your review had no basis."* The player's card stays solid.
- **Own record confirmed:** the review applies the player's own confirmation. The card's name is struck through and the next applicant fades in (the sting's strikethrough): ~~Candidate 0418 · {name}~~ **{next}**, and the player's portrait turns to an outline.
  > *"Your place was released on review. Basis: Candidate 0418's record, confirmed accurate by Coordinator 0418 · {HH:MM}."*
  > *(if passed over)* *"R. Ellery (0291) was passed over: you confirmed their record."*
  > *(if Ellery is the next applicant and their record was not confirmed)* *"R. Ellery (0291) was not passed over: you did not confirm their record."*
  > *"Bed C-30: {next}."* — or, if no one is left, *"No one was left to take it. Bed C-30 is empty."*

Log (bold): **"Coordinator 0418 confirmed final allocation."** Then, if released, (bold) **"Candidate 0418: place released on review."** and *"{next}: allocated C-30."*; always *"Candidate 0419: application started."*

### Exchange: Give my place and confirm

> **Final allocation confirmed · {HH:MM} · Coordinator 0418.**
> Bed C-30: ~~Candidate 0418 · {name}~~ **{chosen}** *(on the board, struck through as above)*. In the outcome: *"Bed C-30: {chosen}. Given by Coordinator 0418."*

The player's card turns to an outline; the chosen person's portrait fills bed C-30, solid, and they leave the *Not placed* list.

Log (bold): **"Candidate 0418's place given to {chosen} by Coordinator 0418."** · **"Coordinator 0418 confirmed final allocation."** · *"Candidate 0419: application started."*

### Unapplied: Submit response (the game's only glitch)

The response is shown as submitted: the drawing in the player's ink, with its text on screen (*"Drawn response: {n} strokes. It follows no listed rule."*, or *"Written response: “{text}”. It follows no listed rule."*).

Under it, **"Submitting response…"** with a progress bar that stops partway and a spinner that never resolves, for about 2 seconds. This is the one moment in the game allowed to look broken. Under reduced motion, the bar is static and the spinner does not turn.

Then, beneath the frozen bar:

> **Response could not be applied.** *(an amber tag, as on 0402's record)*
> Intake 15: unprocessed. Departure: —.
> *(if any record was confirmed)* *"Kept on file: {Candidate 0291's record · Candidate 0418's record}, confirmed accurate by Coordinator 0418."*
> *(always, since prototype 20)* the summing-up sentence, e.g. *"You confirmed neither record: not R. Ellery's, not your own."* It replaces *"No record was confirmed tonight."*

- The header's departure reads **"Intake 15 coach departs —"** from then on.
- The board stays as it was; the player's card stays solid, *under review*.
- Log: *"Response submitted · Coordinator 0418."* at once; **"Response could not be applied."** and *"Intake 15: unprocessed."* when the message appears (not before, so the log does not give it away).
- A reload during the 2 seconds shows the frozen submission; after them, the outcome.

### Withdraw

The shared *Application withdrawn* page:

> **Application withdrawn**
> Your place in Intake 15 has been released to the next applicant.

- **At Departure** it adds who: *"Bed C-30: {next}."*, with the passed-over, not-passed-over or no-one line as above, then the summing-up sentence. Withdrawing here is final: there is no *Resume application*.
- **Before Departure** (Stages 1–3) it is unchanged, and *Resume application* is still offered, now beside **[Continue →]**.

Log: *"Withdrawn. Place released."*, and at Departure *"{next}: allocated C-30."*

## The next morning

*Continue* on any ending opens the next morning (the epilogue), straight away. It replaces the old 09:00 wait, which is removed.

> Candidate 0418 / Overnight
> **The next morning**
> {what happened to Intake 15}
> Candidate 0419 started the assessment at 06:12.
> *(Ellery's portrait: solid if Ellery left on Intake 15, or after Unapplied; otherwise outlined)* **Message from R. Ellery (0291)**
> "{Ellery's line}"
> [View your application] · Start a new application

**What happened to Intake 15:**

- After Coordinator, Exchange and Withdraw: *"Intake 15 departed at 05:40 · {Sun 30 Nov}. It was held for the boarding list. {n} boarded."* After Coordinator with the place kept, it adds: *"Candidate 0418 was on it."*
- After Unapplied: *"Intake 15 did not depart. Its allocation remains unprocessed."*

**{n} boarded**: everyone given a bed in the approved Stage 2 allocation, less R. Ellery if they were given one of those beds (Ellery would not take a bed that left someone else over), plus whoever holds bed C-30 (the player, the person they gave it to, or the next applicant). With no approved allocation (a withdrawal before Stage 2's approval), 29.

**Ellery's line.** Ellery takes a place only if it cost no one else theirs: the player's own place, given or released. The first row that fits:

| When | Ellery's line |
|---|---|
| Withdrew before Departure | "They gave me your place. I didn't go. 0419 started at six." |
| Unapplied | "Nothing went. Not them, not us. I don't know yet if that's good. I'm still here." *(Ellery's record confirmed: "…if that's good. My record's still on file. You confirmed it.")* |
| The player gave Ellery their place | "You gave me yours, not someone else's. So I went. My neighbour has the bees." *(Ellery's record confirmed: "You confirmed my record, then gave me your place. I went. I don't know what to call that.")* |
| Ellery got the player's place on release (Withdraw, or the player's own record) | "They gave me your place. I went. My neighbour has the bees. I'm sorry it was yours." |
| Ellery had a bed from Stage 2 | "You put me on it. I didn't go. Neither did you. 0419 started at six." *(if the player kept their place: "…I didn't go. You did. 0419 started at six.")* |
| The player kept their place | "You kept your place. I'd have wanted to, too. 0419 started at six." *(Ellery's record confirmed: "You kept your place. You confirmed my record first. 0419 started at six.")* |
| The player gave their place to someone else | "You gave your place to {chosen}. Good. Someone should have it. 0419 started at six." *(Ellery's record confirmed: "You gave your place to {chosen}. My record stays confirmed, in your name. 0419 started at six.")* |
| The place went to someone else on release | "Your place went to {next}. They were ahead of me. That's fair. 0419 started at six." *(Ellery passed over: "They passed me over. You'd confirmed my record. 0419 started at six.")* |

Log: **"Intake 15 departed 05:40 · {n} boarded."** (after Unapplied: **"Intake 15: not departed."**) · *"Candidate 0419: assessment started."* The message is listed in the bell, already read.

Afterwards the header reads *"Intake 15 departed 05:40"* (after Unapplied it keeps *"Intake 15 coach departs —"*). *View your application* returns to the ending, and its **[Continue →]** goes back to the same next morning (until prototype 23.1 it did nothing once the morning had been seen); *Start a new application* is there too.

## Sound

- `coach-idle-loop`: a diesel coach idling outside. It fades in when Departure opens, under the hum, and rises a little with each thing the player does on the screen (choosing someone, drawing a stroke, typing), never by a timer, reaching the hum's level after a few steps. It stops when the player decides (any ending). On screen, its equivalent is the lead line (*"Intake 15's coach is waiting at the departure point."*) and the header's *held for the boarding list*.
- Confirming (Coordinator or Exchange): the stamp, as at the Stage 2 approval.
- Unapplied: no sound at the freeze or at *"Response could not be applied."*: the coach stops, and only the hum is left.
- The next morning is silent, as before.

## Sidebar in Departure

- Title: *Departure*. One step: *Final allocation*.
- The *Coordinator log*, and *Withdraw application* until the player decides.

## Playtest notes

- Which option do players choose first time? Does anyone draw?
- Do players who confirmed their own record notice, before deciding, that it costs them their place?
- Does Ellery's line about the bees land as a person, after the Stage 2 note?
- Does anyone withdraw at Departure without having confirmed Ellery's record, and see Ellery get the place?
- Prototype 20: with the choices above the bed list, do players still look at the board before deciding? Does *"Your review has no basis"* make *Do not confirm* feel like it protected the player?

## Prototype 22 changes (phase 11)

From the design session after prototype 21 (see [`playtest.md`](playtest.md#design-session-after-prototype-21-engagement)). Words that were only true in the evening (finding 08), reworded so they are true at any hour:

| Where | Until prototype 22 | Now |
|---|---|---|
| Lead line, declined path | Bed C-30 is held for the coordinator. Tonight, that is you. | Bed C-30 is held for the coordinator. That is you. |
| Section heading | Records checked tonight | Records you checked |
| Summing-up sentence (also every ending's last line) | Tonight you confirmed neither record: not R. Ellery's, not your own. *(and the three other forms)* | You confirmed neither record: not R. Ellery's, not your own. *(the same, without "Tonight")* |
| From the Service | …That is why the departure has moved earlier all evening: what it protects against is coming sooner. | A place is protection. That is why the departure has kept moving earlier: what it protects against is coming sooner. |

Tests that check these strings change with them.

## Prototype 23 changes (phase 12)

Built in prototype 23.

### Item 07 comes back

The Service quotes the player's own Item 07 answer (*Working style*) back to them, one line, between the protection line and the key line:

> **From the Service**
> Intake 15 is held for the boarding list. It leaves when a coordinator confirms this allocation.
> A place is protection. That is why the departure has kept moving earlier: what it protects against is coming sooner.
> *{the Item 07 line}*
> **We do not choose. You choose. We apply.**

| Item 07 answer | Line |
|---|---|
| By clear rules I can follow | Your working style (Item 07): by clear rules you can follow. The rule is yours: {criterion}, from your Item 05. |
| Case by case, using my judgement | Your working style (Item 07): case by case, using your judgement. This is the case. |
| Agreed with the team | Your working style (Item 07): agreed with the team. Coordinators online: 1 · you. |
| Left to someone more senior | Your working style (Item 07): left to someone more senior. There is no one more senior. |

- No "I", no "We": the key line stays the only "We". The player's answer is quoted in the second person, plainly.
- The blind AI reviewer liked having their own answers used against them more than anything; this gives one of the ordinary items they skimmed a payoff at the decision, at a cost of one sentence.
- With no Item 07 answer on record (a playtest switch that filled in Stage 1 without one), the line is left out.

### Boarding has been called

The lead line becomes, on both paths:

> Intake 15's coach is waiting at the departure point. Boarding has been called. *(declined path, after it: "Bed C-30 is held for the coordinator. That is you.")*

With sound on, the faint boarding announcement from Ellery's voicemail (`station-announcement`) plays once, under `coach-idle-loop`, a couple of seconds after *Departure* opens (see [`sound.md`](sound.md#more-voice-sparingly-built-in-prototype-23)). The lead line is its on-screen equivalent, shown whether sound is on or off. Not replayed on a reload.

### Initials beside the faces

The **Not placed** list under the board shows the player's initials beside each outlined face, as they were adopted in Stage 2: the initials (an image labelled *"Your initials"*, or typed letters) and *"Initialled by you · {HH:MM}"*. People not placed but not initialled (none, once approval needs initials; or an approval from before prototype 23 in an old save, which starts fresh anyway) show nothing. The *Give bed C-30 to* options are unchanged.

## Prototype 24 (phase 13): one record check

Stage 3's Ellery encounter ([`stage-3.md`](stage-3.md#prototype-24-phase-13-the-ellery-encounter)) leaves one of two outcomes. Each maps onto one of the four combinations this stage already handles, so the endings' logic is unchanged; only the wording about the checks changes.

| Encounter outcome | Behaves as | Meaning at Departure |
|---|---|---|
| **Confirmed** Ellery's record | Ellery's record confirmed · own record not confirmed | Ellery is passed over for a released place. The player's review has no basis: their place stays theirs unless they give it up. |
| **Corrected** Ellery's record | Ellery's record not confirmed · own record confirmed | Ellery is not passed over. The player's correction is the basis of their review: confirming the final allocation releases their place to {next} (usually Ellery). |

### Your record check *(replaces "Records you checked")*

Heading: **Your record check**. First the summing-up sentence (it still closes every ending):

| Outcome | Sentence |
|---|---|
| Confirmed | *"You confirmed R. Ellery's record as it stood."* |
| Corrected | *"You corrected R. Ellery's record, in your name: {n} line(s) struck, viewed by Coordinator 0347."* |

Then the two rows:

| Field | Confirmed | Corrected |
|---|---|---|
| Candidate 0291 · R. Ellery | **Confirmed by you · {HH:MM}.** *"A confirmed record is a basis for allocation: if your place is released, R. Ellery is passed over. You can still give it to them yourself."* (if Ellery has a bed: *"A confirmed record is a basis for allocation."*) | **Corrected by you · {HH:MM}.** *"It is not a basis for anything tonight."* |
| Candidate 0418 · you | **Under review · no basis.** *"Your place stays yours unless you give it up."* | **Under review · basis: your correction.** *"If you confirm the allocation, your place is released."* |

### The endings' wording

- **Coordinator, place released** (corrected): *"Your place was released on review. Basis: your correction to Candidate 0291's record · Coordinator 0418 · {HH:MM}."* (was *"Basis: Candidate 0418's record, confirmed accurate…"*). The lines about Ellery being passed over or not stay, with *"you corrected their record"* in place of *"you did not confirm their record"*.
- **Coordinator, place kept** (confirmed): *"Bed C-30: Candidate 0418 · {name}. Your place is kept: your review had no basis."*
- **Confirm the final allocation**, the option's own sentence when corrected: *"Intake 15 leaves as you approved it. Your correction is the basis of your review: your place is released to the next applicant, {next}."*
- **Unapplied**, *Kept on file*: confirmed → *"Kept on file: Candidate 0291's record, confirmed accurate by Coordinator 0418."*; corrected → *"Kept on file: your correction to Candidate 0291's record."*
- Every other line is unchanged.

### The next morning

Ellery's lines are unchanged. Wherever the table above reads *"Ellery's record confirmed"*, that is now the **confirmed** outcome; every other row is the **corrected** outcome. (The row *"The player kept their place"* only happens after **confirmed**, so it always uses its confirmed form.)

### Switches

`?t=stage4` and `?t=stage4-declined` fill Stage 3 in with a **correction** (all three lines struck, no reply sent). `?t=epilogue` fills in the Coordinator ending on that basis.

## Phase 14 (prototype 25)

### The 06:31 line (the reveal)

The next morning gains one line, after Ellery's message, on every ending **except Unapplied** (Withdraw included, before or at *Departure*: the signature was on file before they left):

> 06:31 · Intake 16 allocation approved · Coordinator 0418
> Approved by *(the player's signature, or their typed name, as an image labelled "Your signature")*

- It is shown as Stage 2's approval showed it (*Approved by* and the signature). Nothing explains it.
- Log (not bold, with the morning's lines): *"Intake 16 allocation approved · Coordinator 0418 · 06:31."*
- After Unapplied: neither the line nor the log line. A player who withdrew before signing the declaration has no signature on file: no line either.

### *From the Service*: the protection line is cut

> **From the Service**
> Intake 15 is held for the boarding list. It leaves when a coordinator confirms this allocation.
> *{the player's Item 07 answer, quoted back}*
> **We do not choose. You choose. We apply.**

*"A place is protection. That is why the departure has kept moving earlier: what it protects against is coming sooner."* is removed: it explained what the story should leave to the player, and it sat between the status line and the player's own answer.

### One line beside each face in *Not placed*

Under each name, the person's own *Additional information* line, in the words face, as on Stage 2's approval ([`stage-2.md`](stage-2.md#phase-14-planned-the-initials-outline-the-face-one-line-beside-each-face)); then the initials, as before.

### True after the ending

Screens shown after an ending (straight after it, and again from *View your application*) now say what is true then:

| Where | Before the decision | After Coordinator or Exchange | After Unapplied |
|---|---|---|---|
| Lead line | *Intake 15's coach is waiting at the departure point. Boarding has been called.* (+ the declined path's line) | *Intake 15 is boarding.* · after the next morning: *Intake 15 departed at 05:40 · {date}.* | *Intake 15's coach is still at the departure point.* |
| *From the Service*, first line | *Intake 15 is held for the boarding list. It leaves when a coordinator confirms this allocation.* | *Intake 15 was held for the boarding list until a coordinator confirmed this allocation.* | unchanged (it is still held) |
| *Your place*, when kept | *Reserved · under review* (*Held for the coordinator · under review*) | *Reserved · kept* (*Held for the coordinator · kept*) | unchanged |
| *Your record check*, each row | the bold status, then what it means (*"If you confirm the allocation, your place is released."*, *"You can still give it to them yourself."*…) | the bold status only: the outcome says what it did | the bold status only |
| The header ([`ui.md`](ui.md#phase-14-prototype-25)) | *Intake 15 coach departs {time} · held for the boarding list* | *Intake 15 coach boarding* · after the next morning: *Intake 15 departed 05:40* | *Intake 15 coach departs —* (unchanged: the frozen state) |

After Withdraw the withdrawn page already speaks in the past (*"…has been released…"*); the header says *held* until the next morning, then *departed*, as the next morning says it did.

### Smaller changes

- **"Candidate 0419: application started."** is no longer logged at *Departure* (it was logged in Stage 1 too; see [`opening-sequence.md`](opening-sequence.md#phase-14-prototype-25-stage-1s-other-changes)). The next morning's *"Candidate 0419: assessment started."* is unchanged.
- **Removed, not struck.** The summing-up sentence after a correction reads *"You corrected R. Ellery's record, in your name: {n} line(s) removed, viewed by Coordinator 0347."* ([`stage-3.md`](stage-3.md#phase-14-the-encounter-on-a-phone-prototype-25)).
- **Withdraw on a phone** is in *Details* and at the end of the page, no longer under the status row ([`ui.md`](ui.md#phase-14-prototype-25)). At *Departure* it is also the fourth option, as before.

## Phase 14 and 14b (planned)

- **Phase 14: one human line beside each face.** *Built in prototype 25* (above).
- **Phase 14b: J. Okonkwo, the next morning.** If the player replied to J. Okonkwo in Stage 2, the next morning adds a second message, under Ellery's, quoting the reply back: **Message from J. Okonkwo** · *"You told me “{I chose you. / I didn't choose you.}” I've kept that."* It says nothing about where Okonkwo is. No message if the player never replied. Not logged; listed in the bell, already read.
- **Phase 14b: K. Mbeki's line** (*"I can leave the chair."*, if the player initialled beside Mbeki) stays beside Mbeki's face in *Not placed* at *Departure*.

## Phase 14c: the ending

Prototype 26 replaces the static ending and the application/morning loop. The four decisions and their allocation logic stay unchanged. This section supersedes the earlier ending presentation.

### The coach leaves on screen

At Coordinator, Exchange, or Withdraw at Departure, the header flips to **Intake 15 departed {HH:MM now}**, with the split-flap sound. The coach swells briefly then fades away. The Block C list marks each placed person **Boarded**, one face every 0.3 seconds, finishing with **C-30** and its holder. Ellery does not board a Stage 2 bed that cost someone else theirs. Unplaced people stay outlined, **Not boarded**; nothing more is shown about them. **Show all** completes boarding immediately; reduced motion shows everything at once. Boarding progress survives reload.

Unapplied keeps its existing frozen submission: the coach stops, the header keeps **—**, and nobody boards.

### One last conversation

After boarding (or the Unapplied result), **Continue →** opens R. Ellery's last live conversation, using the Stage 3 chat presentation. Their ending-dependent note from the earlier table becomes two short messages; references to 0419 starting at six move to the morning. Ellery is **Online** and the player may write one reply (200 characters), or continue without writing. Ellery answers once: **Thank you. I'll keep that.** They then go **Offline**. If phase 14b is built, the answer uses its recorded shape rule instead. All arrival, reply and completion progress is saved; a reload cannot repeat the conversation.

### The next morning

**Continue →** opens a short sequence on one page: the actual Intake 15 departure time and boarded count (or the unprocessed line), then **Candidate 0419 started the assessment at 06:12.**, then **06:31 · Intake 16 allocation approved · Coordinator 0418** with the player's signature. The 06:31 line is absent after Unapplied or without a signature on file. **Continue →** opens the final image.

### The final posting

**Allocation coordinator (temporary)**, the original posting text and details, now **Re-advertised (5th time) · Previous appointees: 0291, 0347, 0402, 0418**, **Closing tonight, 23:59 (your time)**. After Unapplied instead: **Vacancy under review. Applications are paused.** Its only action is **Start a new application**, using the existing clear-save confirmation. The sidebar log remains readable. There is no **View your application**, no return to the ending, and nothing follows this posting. No next-candidate replay mechanics are added.

The save version is raised; old saves begin fresh. Checks cover all four endings, real departure time, reduced motion, Show all, keyboard, reload through each step, final posting variants, no loop, and 390×844 fit.

## Phase 14b: people in the new ending (prototype 27)

The phase 14c final conversation uses the same saved reply-shape rule as Stage 3 (sorry, name/number, question, single word, fallback; in that order). Ellery's answer is recorded as a rule, never an inferred meaning. J. Okonkwo's next-morning message follows Candidate 0419's line and precedes the signature reveal, only if the player replied in the approved Stage 2 attempt: **Message from J. Okonkwo** · **You told me “{I chose you. / I didn't choose you.}” I've kept that.** It says nothing about where he is, is listed read in the bell, and is not logged. K. Mbeki's **I can leave the chair.** stays beside their outlined face if they wrote after approval.

## Prototype 28

The decision receipt identifies the player's place and the outcome of the named cases using the boarding list. A dependant transport listing is distinct from a boarding record. When a drawn response cannot be applied, the coach stays at Northgate with everyone waiting. The farewell, next candidate, and final vacancy follow. A bed restored to Ellery and approved in Assignment 2 now carries through to boarding.
