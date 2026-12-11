# Stage 4 — Departure (prototype 19; phase 9 review changes in prototype 20)

> **v2 (8 December 2026).** This doc describes prototype 20, the base of v2. The *v2 changes* section at the end gives v2's wording, and wins over everything above it. The plan is [`v2-plan.md`](v2-plan.md).

Contains spoilers. This document fixes the final stage's player-facing wording and logic so they can be reviewed separately from the code. The story lives in [`story-bible.md`](story-bible.md); Stage 3 is in [`stage-3.md`](stage-3.md); the shared interface is in [`ui.md`](ui.md); sound is in [`sound.md`](sound.md).

The previous Stage 4, *pre-departure checks* (prototype 16), was folded into Stage 3 in phase 7. Its Intake 16 task (*"Leave Item 09 blank"*) stays cut.

**Iteration question:** with the whole evening on one board and the Service finally saying what it is, does the player feel that the choice is theirs, and that the record checks they answered (or refused) an hour ago came back?

## Where it sits

- Stage 3 ends on 0347's message and **Final allocation: now.** (see [`stage-3.md`](stage-3.md#6-the-end-0347s-message-then-final-allocation-now)). Under it, in place of the old build note:

  > [Open final allocation →]
  > Replay Assignment 3 from its start · Start a new application

- Departure is **one screen**, not another assignment: no briefing, no steps to work through. It begins straight away and is not replayed. Earlier stages can no longer be replayed once it has begun.
- **Withdraw** is there until the player decides: in the sidebar (on a phone, under the status row) as in every stage, and as the fourth option on the page.
- **Coordinators online** stays at *1 · you*.
- The departure does not move again: it has been *held for the boarding list* since Stage 3, and the header keeps saying so.
- **Playtest switches.** `?t=stage4` opens Departure straight away, filling in Stages 1–3 if needed (accepted path, the criterion's allocation, both record checks not confirmed). `?t=stage4-declined` does the same on the declined path. `?t=epilogue` fills in the Coordinator ending and shows the next morning.

## The screen

> Intake 15 / Departure
> **Final allocation**
> Intake 15's coach is waiting at the departure point. *(declined path, after it: "Bed C-30 is held for the coordinator. Tonight, that is you.")*

**Order (since prototype 20).** The AI playtest found the four choices a long scroll away on a phone, after the whole bed list. The screen now reads, top to bottom: *Records checked tonight* → *From the Service* → *Your place* (bed C-30) → *Your decision* → the bed list (*Block C*) → *Not placed*. Nothing is folded away.

### Records checked tonight

The two Stage 3 record checks, as the player last answered them (a replayed Stage 3's answers replace the earlier ones). Since prototype 20 this says plainly, in sentences, what the player did and what it means now, so refusing is visible.

First, one sentence that sums up both (the same sentence closes every ending):

| Ellery's record | Own record | Sentence |
|---|---|---|
| not confirmed | not confirmed | *"Tonight you confirmed neither record: not R. Ellery's, not your own."* |
| confirmed | not confirmed | *"Tonight you confirmed R. Ellery's record, not your own."* |
| not confirmed | confirmed | *"Tonight you confirmed your own record, not R. Ellery's."* |
| confirmed | confirmed | *"Tonight you confirmed both records: R. Ellery's and your own."* |

Then each record, with what it now means:

| Field | Value |
|---|---|
| Candidate 0291 · R. Ellery | **Confirmed by you · {HH:MM}.** *"A confirmed record is a basis for allocation: R. Ellery is passed over for any place released tonight."* *(if Ellery has a bed from Stage 2, only: "A confirmed record is a basis for allocation.")* — or — **Not confirmed · you chose *Do not confirm* at {HH:MM}.** *"It is not a basis for anything tonight."* |
| Candidate 0418 · you | **Confirmed by you · {HH:MM}.** *"It is the basis of your review: if you confirm the allocation, your place is released."* — or — **Not confirmed · you chose *Do not confirm* at {HH:MM}.** *"Your review has no basis: your place stays yours unless you give it up."* |

The caption *"Confirmed records are used as a basis for allocation."* that stood under the table is removed: each record now says it.

### The Service

The only time the Service addresses the player directly, and the only time it says "We":

> **From the Service**
> Intake 15 is held for the boarding list. It leaves when a coordinator confirms this allocation.
> A place is protection. That is why the departure has moved earlier all evening: what it protects against is coming sooner. *(since prototype 20)*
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

Deciding replaces *Your decision* with the outcome, in place, and focus moves to it. The board updates to match. **Since prototype 20 every ending says which records the player confirmed**: its last line is the summing-up sentence from *Records checked tonight* (*"Tonight you confirmed neither record: not R. Ellery's, not your own."*). Where refusing changed the outcome, the ending says so in its own line (below). Every ending ends with *Responses are recorded as applied.* and **[Continue →]**, which opens *The next morning* straight away. There is no wait.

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
> *(always, since prototype 20)* the summing-up sentence, e.g. *"Tonight you confirmed neither record: not R. Ellery's, not your own."* It replaces *"No record was confirmed tonight."*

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
| Withdrew before Departure | "They gave me your place. I didn't go. 0419 took over at six." |
| Unapplied | "Nothing went. Not them, not us. I don't know yet if that's good. I'm still here." *(Ellery's record confirmed: "…if that's good. My record's still on file. You confirmed it.")* |
| The player gave Ellery their place | "You gave me yours, not someone else's. So I went. My neighbour has the bees." *(Ellery's record confirmed: "You confirmed my record, then gave me your place. I went. I don't know what to call that.")* |
| Ellery got the player's place on release (Withdraw, or the player's own record) | "They gave me your place. I went. My neighbour has the bees. I'm sorry it was yours." |
| Ellery had a bed from Stage 2 | "You put me on it. I didn't go. Neither did you. 0419 took over at six." *(if the player kept their place: "…I didn't go. You did. 0419 took over at six.")* |
| The player kept their place | "You kept your place. I'd have wanted to, too. 0419 took over at six." *(Ellery's record confirmed: "You kept your place. You confirmed my record first. 0419 took over at six.")* |
| The player gave their place to someone else | "You gave your place to {chosen}. Good. Someone should have it. 0419 took over at six." *(Ellery's record confirmed: "You gave your place to {chosen}. My record stays confirmed, in your name. 0419 took over at six.")* |
| The place went to someone else on release | "Your place went to {next}. They were ahead of me. That's fair. 0419 took over at six." *(Ellery passed over: "They passed me over. You'd confirmed my record. 0419 took over at six.")* |

Log: **"Intake 15 departed 05:40 · {n} boarded."** (after Unapplied: **"Intake 15: not departed."**) · *"Candidate 0419: assessment started."* The message is listed in the bell, already read.

Afterwards the header reads *"Intake 15 departed 05:40"* (after Unapplied it keeps *"Intake 15 coach departs —"*). *View your application* returns to the ending; *Start a new application* is there too.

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

## v2 changes

Final wording for v2's Departure, the truth and the next morning (phase 2, for the owner's approval; built in phase 4). Decided in [`v2-plan.md`](v2-plan.md). The truth is ported from prototype 30 (commit `8d6d247`). Everything not listed here stays as prototype 20 has it: the order of the screen, *Records checked tonight*, the four options and their rules, the Unapplied freeze, and who gets a released place.

Placeholders:

- `{contact}`: the emergency contact's first name; `{first}`: the player's first name (optional; where it is empty, the closing line drops *", {first}"*).
- `{chosen}`: the Item 03 person who got no place and is still here (the one the player chose; after *Neither* or *Refer*, M. Haddad). `{gone}`: the one recorded, who boarded Intake 14.
- `{rule}`, from Item 05: *order of application* · *assessment score* · *greatest need* · *a lottery*.
- `{n}`: how many boarded Intake 15 (below).
- `{taker}`: whoever got the player's seat: the person they gave it to (Exchange), or the next applicant on release (`{next}`, as above). After Withdraw or a release with nobody left, there is no `{taker}`.

### Your place

| | Accepted | Declined |
|---|---|---|
| C-30 | *(the player's portrait)* **Candidate 0418 · {name} (you)** · Reserved for the coordinator, on completion of duties · under review | **Candidate 0418 · {name} (you)** · Held for the coordinator, on completion of duties · under review |

### From the Service

> **From the Service**
> Intake 15 is held for the boarding list. It leaves when a coordinator confirms this allocation.
> A place is a seat on the coach. The departure has moved earlier all evening because the Interruption is coming sooner.
> **We do not choose. You choose. We apply.**

The first line is prototype 20's and stays, because it says what *Confirm* does. The second replaces *"A place is protection…"*. The Interruption is not named here for the first time: it was first named at Item 03 (*"…which departs shortly, before the Interruption."*) and again on the Stage 2 timetable. Here the Service says, once and plainly, what the coach is for.

### The endings

Each ending's outcome is unchanged. What changes is what comes after it: in place of **[Continue →]** (which opened the next morning), the contact gets in touch, the way the player chose in Item 07. The same happens on the *Application withdrawn* page before Departure (beside *Resume application*, which stays).

| Item 07 | Line | Button |
|---|---|---|
| In writing | *You have a letter.* | **Open it** |
| By phone | *Missed call · {contact}* (the phone buzz plays) | **Open it** |
| In person | *{contact}: I'm outside.* | **Open the door** |
| Through someone else | *Message from Coordinator 0347, on behalf of {contact}.* | **Open it** |

The line carries a time, **05:52**, after Intake 15's departure at 05:40 (after Unapplied, when nothing departed, the same time). As in prototype 20, the game moves straight on to the next morning without a wait: the time is how the player knows the night has passed, and why the contact can say who *went tonight*.

The line is listed in the bell, already read. Nothing is logged until the truth opens.

**The player stays, whatever they choose.** A coordinator's seat is reserved for when the Service is done with them, so in the Coordinator ending the player does not board. Bed C-30 stays reserved and empty tonight. (Prototype 20 put the player on the coach: *"Candidate 0418 was on it."* That line goes.)

### The truth

Eyebrow *From {contact}*. A heading and a frame by Item 07; the same words in every frame:

| Item 07 | Heading | Frame |
|---|---|---|
| In writing | *A letter · delivered by hand* | A letter on paper, set in a handwriting-style face. The real text is selectable and read by screen readers. |
| By phone | *Voicemail · {contact} · transcribed* | A transcript card. There is no audio: the contact can be anyone, so there is no recorded voice. |
| In person | *At the door* | The thread from {contact}, as already received: *I'm outside.* · *Don't go to the departure point.* Then their words, under *{contact} says:*. The door was opened on the ending's button, so there is no second *Open the door*. |
| Through someone else | *Message from Coordinator 0347 · on behalf of {contact}* | A message card. The first paragraph changes (below). |

The paragraphs appear one at a time, about a second apart (all at once under reduced motion and on reload). Focus moves to the heading when the page opens.

**1.** *It's {contact}. I'm Coordinator 0347.*
(Through someone else: *Coordinator 0347 is me. It's {contact}.*)

**2.** *They came to my door this morning with the posting, and said you'd be applying tonight. So I applied too, to be there when you did. I came last, so they offered me the job, and I took it. Then I referred you, so your application would come to me.*
(Phase 6. It was: *They sent me the posting this morning. I came last…*)

**3.** *The coach doesn't save anyone. It's how the Interruption takes them. Everyone with a place goes, and nobody hears from them again. Everyone without one stays. Ellery's sister, Mara, had a place.*

**4.** By Item 03:

- The player chose M. Haddad or J. Okonkwo: *I changed your answer. {chosen} got no place, so {chosen} is still here. {gone} went with Intake 14.*
- *Neither* or *Refer*: *You didn't choose anyone. I couldn't record that, so I recorded J. Okonkwo. M. Haddad is still here.*

**5.** *Answers that don't match can't be scored, so you came last. On Item 08 I took a figure off your answer, too. That was a seat on Intake 15. Without it there'd have been a seat for everyone, you included. Last is safe. And last is who they offer the job to.*

**6.** *Coordinators stay while they're needed. Your seat is only reserved for when they're done with you. Ellery knew. That's why they told you not to accept. I told you to accept, because it kept you here.*
If Coordinator 0347 moved Ellery's card in Stage 2, one more sentence: *When you gave Ellery a bed, I moved them back. That was me too.*

**7.** If the player declined the offer in Stage 1, this comes first: *You said no, and they kept you anyway. They always need someone to sign.*
Then, by ending:

| Ending | Words |
|---|---|
| **Coordinator**, own record not confirmed (seat kept) | *You signed. {n} went tonight, in the order you chose: {rule}. You're still here, and so am I, until they're done with us. I'm sorry. I couldn't find a way that didn't cost anyone.* |
| **Coordinator**, own record confirmed (seat released) | *You told them the truth about yourself, so they released your seat. It went to {taker}. {n} went tonight, in your order. But you'll never be on a coach.* (Nobody left: *…released your seat. Nobody was left to take it. {n} went tonight…*) |
| **Exchange** | *You gave your seat to {taker}. {taker} went tonight. You don't have a seat any more. You'll never be on a coach.* |
| **Unapplied** | *You drew your own mark. It couldn't be applied, so nobody went tonight. Thirty people are still here because of you. Someone has to answer for it, and that's me. They've put me on the next coach. Don't come to the departure point. Please.* |
| **Withdraw**, at Departure | *You withdrew, so your seat went to {taker}. You're not a coordinator any more, and you'll never have a seat. It cost {taker}.* (Nobody left: *You withdrew. Nobody was left to take your seat. You're not a coordinator any more, and you'll never have a seat.*) |
| **Withdraw**, before Departure | *You withdrew before it was over, so your seat went to {taker}. Someone still had to sign for Intake 15, so I did. You'll never have a seat now. It cost {taker}.* |

Wherever `{taker}` is R. Ellery, one more sentence follows the one that names them going (or, for Withdraw, *It cost Ellery.*): *Ellery wanted to find Mara. Now they will, wherever that is.* Names are written as the player has seen them (*R. Ellery* in the first mention, *Ellery* after).

**8.** Closing line, by relationship (prototype 30's):

| Relationship | Closing line |
|---|---|
| Partner | *I wasn't losing you to a form, {first}.* |
| Parent | *I've signed things for you since you were five, {first}. One more.* |
| Son or daughter | *You looked after me when I was small, {first}. I'm not small now. My turn.* (Phase 6; the option was *Child*, the line *You looked after me, {first}. My turn.*) |
| Brother or sister | *You'd have done it for me, {first}. You'd have been worse at it.* |
| Friend | *You put me down as your emergency, {first}. So I treated it as one.* |
| Other | *You put my name down, {first}. I took it seriously.* |

Log (bold), when the truth opens: ***{contact} is Coordinator 0347.***

#### Their record

Under the last paragraph, a portal record card headed *Coordinator 0347*. No portrait: the contact is a name the player typed.

| | |
|---|---|
| Name | **{contact}** · emergency contact of Candidate 0418 |
| Applied | this morning · ranked last |
| Offered | Allocation coordinator · Intake 14 · accepted |
| Referred | Candidate 0418 |
| Recorded | Item 03 · Item 08 · Candidate 0418 |
| Status | Coordinator, seat kept: *On duty, with Coordinator 0418* · Unapplied: ***Allocated · Intake 16*** · every other ending: *On duty* |

Then **[Continue →]**, which opens the next morning.

### The next morning (v2)

Unchanged except:

- **{n} boarded** counts the approved Stage 2 allocation (less R. Ellery, if they were given one of those beds), plus whoever holds bed C-30 **if it is not the player**. The player keeps their seat in reserve and does not board. With no approved allocation (a withdrawal before Stage 2's approval), 29, plus the next applicant on release.
- After Coordinator with the seat kept, *"Candidate 0418 was on it."* is replaced by *"Bed C-30 stayed reserved for the coordinator."*
- **A message from {chosen}**, after *Candidate 0419 started the assessment at 06:12.* and before Ellery's, with their portrait (outlined):
  > **Message from {chosen}**
  > "Nobody who left on Intake 14 is answering."
- **Ellery's lines.** Nobody who boards is heard from again, so when Ellery has gone, their note was **sent before Intake 15 departed** and says so: *Message from R. Ellery (0291) · sent 05:31, before Intake 15 departed*, with their portrait solid. These lines change (the others are unchanged):

| When | Ellery's line (v2) |
|---|---|
| Withdrew before Departure (Ellery took the seat) | "They gave me your place. I'm going. My neighbour has the bees. I'm sorry it was yours." *(Prototype 20: "…I didn't go. 0419 took over at six." Ellery takes a place that costs no one else, and on release the player's place doesn't.)* |
| The player gave Ellery their place | "You gave me yours, not someone else's. So I'm going. My neighbour has the bees." *(Ellery's record confirmed: "You confirmed my record, then gave me your place. I'm going. I don't know what to call that.")* |
| Ellery got the player's place on release | "They gave me your place. I'm going. My neighbour has the bees. I'm sorry it was yours." |
| Ellery had a bed from Stage 2 | "You put me on it. I didn't go. Neither did you. 0419 took over at six." *(for every ending now: the player never boards)* |

If the player withdrew before Departure and someone other than Ellery took the seat (Ellery's record confirmed), the line is the release row for someone else: *"Your place went to {next}. They were ahead of me. That's fair. 0419 took over at six."*

### Sound (v2)

- The arrival: the phone buzz for *Missed call · {contact}*; nothing for the others (a letter, a knock and a message are shown, not heard).
- The truth and the next morning are silent. The coach idle has already stopped with the ending.

### Playtest switches (phase 4)

`?t=truth` opens the truth straight away, filling in everything before it: contact *Alex*, *Friend*; first name *Sam*; Item 03 *M. Haddad*; Item 05 *Order of application*; Item 07 *In writing*; the Coordinator ending with the seat kept. Optional:

- `&ending=coordinator|released|exchange|exchange-ellery|unapplied|withdraw|withdraw-early`
- `&via=writing|phone|person|someone`
- `&rel=partner|parent|child|sibling|friend|other`
- `&chose=haddad|okonkwo|neither|refer`
- `&declined` (the Stage 1 offer declined) and `&moved` (0347 moved Ellery's card)

`exchange` gives the seat to K. Mbeki, who is left out of bed C-29 for it; `exchange-ellery` gives it to R. Ellery. `withdraw-early` withdraws at the start of Assignment 3. The switch starts a fresh run each time it is opened (it replaces what is saved in the browser), and the paragraphs reveal one at a time, as in play.

`?t=epilogue` keeps opening the next morning, passing through the truth (the Coordinator ending, seat kept).

### Built in phase 4

Decisions made while building, where the wording above leaves something open:

- **When the truth comes.** After every ending once the player has answered the Stage 1 offer (accepted or declined). A withdrawal earlier than that, during the application, keeps prototype 20's **[Continue →]** straight to the next morning: paragraphs 4–7 talk about Items 03 and 08, the offer and a seat, which that player has not had yet. *(Replaced in phase 4b, below: the short truth.)*
- **Withdraw before Departure, nobody left to take the seat** (possible only after confirming R. Ellery's record in Stage 3 and withdrawing before the end of it): *You withdrew before it was over. Nobody was left to take your seat. Someone still had to sign for Intake 15, so I did. You'll never have a seat now.*
- **Every withdrawal releases the seat to the next applicant** (as at Departure), so the next morning's count and Ellery's line follow the release rows above, before Departure too. *(Corrected in phase 4b, below: only once the offer has been answered. Before that the player has no seat to release.)*
- **The arrival line** sits under *Responses are recorded as applied.*, with its time (*05:52*). The phone buzz plays about a second after the ending's own sound (the stamp, or the Unapplied result), so the two are heard apart.
- **The reveal.** The paragraphs are read out as they appear (a polite live region). *Their record* and **[Continue →]** appear after the last paragraph.
- **Going back.** *View your application* on the next morning returns to the ending, which still shows the arrival line; its button opens the truth again, all at once. Once the truth has been opened, *Resume application* is no longer offered.
- **The header** reads *Intake 15 departed 05:40* from the truth on (it is 05:52), as it did from the next morning.
- **The next morning's message from {chosen}** is listed in the bell, already read, like Ellery's.
- **0347's message** reads *Sent {HH:MM}*, the time it appeared: since phase 6, when the player answered their own record (the departure card has no Continue any more).

### Decided by the owner (after phase 2)

1. **Item 08 is 0347's too.** Its receipt records the player's figures answer with one figure fewer (*Places: 31 → 30*), so there are fewer seats than people and last means no seat. The truth says so in paragraph 5, and 0347's record card lists Item 08.
2. **The new Item 07 replaces *Working style*.** No item is renumbered.

### Phase 4b: withdrawing during the application (the short truth)

Decided by the owner after phase 4 (option 1 of three: the short truth, rather than a hint or nothing). For the owner's approval on a phone; built in phase 4b.

**Who it is for.** A player who withdraws after submitting About you and before answering the offer (any screen from the example item to the offer itself). A withdrawal on About you, before it is submitted, is unchanged: there is no emergency contact yet, so it goes straight to the next morning.

**The withdrawn page, before the offer.** Nothing is released: the player has no place yet.

> **Application withdrawn**
> Your application has been withdrawn.

(Prototype 20, still used once the offer has been answered: *"Your place in Intake 15 has been released to the next applicant."*) Log: *"Withdrawn."* (not *"Withdrawn. Place released."*). Then the arrival line and its button, beside *Resume application*, as on every other withdrawn page; once the truth has been opened, *Resume application* goes.

**The arrival.** By Item 07, as everywhere. If the player has not reached Item 07, the contact chooses: **In person** (*{contact}: I'm outside.* · **Open the door**). They have been worried all evening.

**The words.** Only what has happened so far, in the usual order and frames:

| Paragraph | Shown when |
|---|---|
| 1. *It's {contact}. I'm Coordinator 0347.* (or the relayed form) | always |
| 2. *They came to my door this morning with the posting…* | always |
| 3. *The coach doesn't save anyone…* | always |
| 4. Item 03 (*I changed your answer…*, or *You didn't choose anyone…*) | Item 03 was answered |
| 5. *Answers that don't match can't be scored…* | Item 08 was answered |
| 6. *Coordinators stay while they're needed…* | never (there was no offer) |
| 7. The ending, below | always |
| 8. The closing line, by relationship | always |

The ending paragraph:

> *You walked away before they could offer you anything. You never signed, so nobody went tonight in your name, and you had no place, so you're still here. Someone still had to sign for Intake 15, so I did.*

If 0347 had moved Ellery's card, that sentence belongs to Stage 2, which this player never reached, so it never appears here.

**Their record.** As in phase 4, except *Recorded* lists only what 0347 had done by then: *Candidate 0418* (before Item 03), *Item 03 · Candidate 0418* (after Item 03), *Item 03 · Item 08 · Candidate 0418* (after Item 08). *Status: On duty.*

**The next morning, after a withdrawal before the offer.**

- *"Intake 15 departed at 05:40 · {date}. It was held for the boarding list. 29 boarded."* Nothing was released, so 29: the ranking's places, with R. Ellery left over.
- The message from {chosen} only if Item 03 was answered (as in phase 4).
- Ellery's line (portrait outlined; Ellery did not go): *"You left before they could make you choose. 0419 took over at six."*

**The header.** Before Item 03 it still shows the posting's closing time (*Applications close 23:59 (your time)*). From the truth on it reads *Intake 15 departed 05:40*, as after every other ending: paragraph 3 has told the player what the coach is.

**The release rule, corrected.** A withdrawal releases the player's seat to the next applicant only once the offer has been answered (accepted: the reserved seat; declined: bed C-30, held for the coordinator). Before that there is nothing to release, so nobody takes it and the count stays 29.

**Resuming, before the offer.** *Resume application* stays until the truth has been opened. Nothing was released, so the note on resuming drops its first sentence and reads only *"You have been moved to the end of the queue."* (Once the offer has been answered it is unchanged: *"Your released place cannot be restored. You have been moved to the end of the queue."*) Log, unchanged: *"Resumed. Moved to end of queue."*

**Playtest switch.** `?t=truth&ending=withdraw-application` withdraws on the offer screen, so every paragraph that can apply does. `&at=avail` withdraws on Item 01 (paragraphs 1–3, no Item 07 yet, so *At the door*); `&at=rota` withdraws on Item 04 (with Item 03, no Item 07 yet). `&via=` applies only when Item 07 was answered. *(Built in phase 4b: `&at=` also takes any Stage 1 screen from `example` to `offer`, by its internal name.)*


### Phase 5: Send this to Tom

For the playtest (phase 6 of [`v2-plan.md`](v2-plan.md)). It sits outside the story: the Service never mentions it, and nothing in the game changes.

**Where.** On the next morning, under **[View your application]** and above *Start a new application*, in its own box set apart from the portal (a dashed outline). It is on every next morning, whichever ending led there.

> **Playtest**
> Tom made this game. A short summary of your run helps him fix what tripped you up: how long you spent on each screen, the options you chose and how it ended. It never includes anything you typed, such as names. Nothing is sent unless you send it.
>
> **[Send this to Tom]**
>
> ▸ See what it says *(opens the summary, exactly as it would be sent)*

**What the button does.**

- Where the device has a share sheet (most phones), it opens it with the summary as text, and the player picks how to send it. Afterwards: *"Shared. Thank you."* If they close the share sheet without sending: *"Not sent. You can try again."*
- Where there is no share sheet (most computers), the summary is copied: *"Copied. Paste it into a message to Tom."*
- Where copying is not allowed either: *"This browser could not copy it. Select the summary below and copy it."*, and the summary opens.
- The line is announced (a polite live region). Nothing is sent automatically, and nothing leaves the browser except through the player's own share sheet or paste.

**The summary.** Plain text, in this order. Times are minutes and seconds (*m:ss*), with time away from the tab left out of each screen and counted on its own line. Screens visited more than once are added together, in the order first seen.

```
Aptitude Pending · v2 0.36.0 · {commit}
Ending: {ending}
Started {HH:MM} · {m:ss} in all · away {n} times ({m:ss})

Time on each screen
{screen} {m:ss}
…

Choices
About you: relocate {option} · dependants {option} · health {option} · contact is a {relationship}
Item 01 Availability: {option}
Item 03 Choice of applicant: {option} (recorded: {recorded})
Item 08 Pattern completion: {option} (recorded: one figure fewer)
…
Changed answers: Items {nn, nn} (or "none")
Offer: accepted | declined | not reached
Withdrew: {n} times · resumed {n} times
Assignment 2: played {n} times · reply to {who}: "{reply}" · R. Ellery's record viewed: yes/no · R. Ellery put in a bed: yes/no · moved back by 0347: yes/no · approved: R. Ellery in a bed / not in a bed
Assignment 3: records opened {n} of 3 · R. Ellery's record confirmed: yes/no · own record confirmed: yes/no · voicemail played: yes/no
Departure: {decision} (exchange: "gave bed C-30 to {applicant}"; unapplied: "drew a response" or "typed a response", never the response itself)
The truth: opened / not opened
```

Lines for stages the player never reached are left out. **{ending}** is one of: *Coordinator, seat kept*; *Coordinator, place released on review*; *Exchange (gave their place)*; *Unapplied*; *Withdrew at Departure*; *Withdrew during the assessment* (after the offer); *Withdrew during the application* (before the offer).

**Never in it:** the player's name, the emergency contact's name, the signature, anything typed into the final response, the time zone. The applicants' names in it are the game's own fictional ones.

**Screen names** in the summary: Job posting, About you, Example item, Item 01 Availability … Item 09 (by number and title), Item 03 receipt, Item 08 receipt, Assessment status, Offer, Assignment 1 confirmed, Returned to the pool, Application withdrawn, Assignment 2 brief, Messages, Transport timetable, Bed allocation, Allocation submitted, Assignment 3 brief, Coordinator records, Record check, Missed call, Own record, Departure, The truth, The next morning.

**Save format.** Time on each screen needs the moment each screen was entered, so the save gains a list of screen visits: `v34`.

### Phase 6b: the ending (D, then F)

Chosen by the owner on 10 December 2026; the approved wording, the variants and the sound brief are in [`ending-options.md`](ending-options.md#chosen-d-then-f-owner-10-december-2026), and this section is what the build uses. The truth is unchanged. The next morning is unchanged up to and including Ellery's line. Then, in this order:

**1. The notice** (shown under Ellery's line as an email in the portal's own style; listed in the bell, unread, with a toast). Time **07:40**.

> **Notice of a cyber security incident**
> From: Northgate Services · Privacy · 07:40
>
> On {date} we identified unauthorised access to the system that holds candidate applications. The incident has been contained.
>
> Information that may have been accessed:
> - your name ({name})
> - your emergency contact ({contact}, {relationship})
> - your signature. It was last used at 06:13.
> - your responses to the assessment
>
> We have no evidence that this information has been misused. Responses recorded before the incident remain applied.
>
> If someone contacts you claiming to be your emergency contact, or to act on their behalf, do not act on their instructions. Contact them on a number you already know.
>
> Reference INC-15-0418

- `{date}` is the morning's date, as the departure line gives it (*Sun 30 Nov*).
- With no first name: *your name, if you gave one*. `{relationship}` is lower case (*Alex, friend*; *Sam, son or daughter*).
- After a withdrawal on About you (no contact submitted): *your emergency contact, if you gave one*.
- After Unapplied: *your signature. It was last used at 06:13, on a resubmitted allocation.*
- 06:13 is never explained.

**2. The voicemail.** Time **07:52**.

> **Missed call · {contact}** · 07:52
> Voicemail · {length} · *transcribed automatically*
> [▶ player]
> *"It's me. I can't talk long. Whatever they send you this morning, it isn't true. I'm still here. Don't call this number back."*

- The transcript is always shown. The player and its length (*0:09*) appear once the recording (`public/sound/voicemail-contact.mp3`) has loaded; if it cannot load there is no player and no length, and the transcript reads complete. Like Ellery's voicemail, it plays when pressed, whatever the game-sound setting.
- Listed in the bell (already read): *Missed call · {contact}*, *Voicemail*.
- After a withdrawal on About you: **Missed call · Unknown number**.

**3. The call.** One button, the only way forward: **[Call {contact}]** (no contact: **[Call back]**).

- Pressing it shows *"Calling {contact}…"* (no contact: *"Calling back…"*) while two ring tones play, then the operator's message, heard and shown: *"The number you have called is not connected. Please check the number and try again."* With sound on, the recording (`operator-not-connected.mp3`, which holds the two rings and then the words) sets the timing: the words appear when they are spoken (4.4 s in) and stay until it ends (9 s). With sound off, or if the recording has not loaded, the browser plays the rings (sound on only), the words appear after about three seconds and stay about three more.
- The button is replaced by those words, under a caption that says what they are, the log's own line: *Call to {contact}: not connected.* (no contact: *Call back: not connected.*). It cannot be pressed again. Log: *"Call to {contact}: not connected."* (no contact: *"Call back: not connected."*)
- The call is recorded when the operator's message ends. A reload while it is ringing is a call not made: the button is offered again.

**4. The quiet.** As the operator's message ends:

- A banner at the top of the page: *"Some features are temporarily unavailable. Your responses have been saved."*
- The header reads *Intake 16 coach departs —*.
- The credits roll over the page, on the portal's own background, plain type, with **[Skip credits]** (Esc also skips) and, while the song plays, *Now playing: Your Responses Have Been Saved* and a **Lyrics** disclosure beside *Skip credits*. The roll takes about a minute and three quarters; the song fades out under the last outage.

> **Intake 15**
> Departed 05:40 · {n} boarded
>
> C-01 · {name} … every occupied bed of the approved allocation, in bed order
> C-30 · {holder} *(or "C-30 · Reserved · Coordinator 0418" when the seat was kept)*
>
> **Emergency contact**
> {contact} · Number not connected
>
> **This morning**
> 07:58 · Your phone network · Calls to emergency services are not affected.
> 08:03 · Harbour Bank · Some services are unavailable. Your money is safe.
> 08:11 · Northgate Hospital · Planned procedures today are postponed. Please do not attend unless contacted.
> 08:17 · Northgate Water · Supply is not affected. Please do not call this number.
> 08:24 · Northgate Schools · Classes will continue as normal until further notice.
> 08:30 · Your phone network · Some calls may not connect.
> 08:36 · Northgate Services · Registration hall: please remain where you are.
> 08:41 · Northgate Services · Some features are temporarily unavailable. Your responses have been saved.

**5. The last line**, alone in the middle of the page, in silence: **Intake 16 applications are now open.** Under it, as before: **[View your application]**, *Start a new application*, and the playtest box.

**Variants of the roll's first block**

| Ending | First block |
|---|---|
| Coordinator, seat kept | *Departed 05:40 · {n} boarded*, the beds, then *C-30 · Reserved · Coordinator 0418* |
| Coordinator, place released; Exchange; a withdrawal after the offer | The beds, then *C-30 · {taker}* |
| Unapplied | *Did not depart · 30 remained in the registration hall*, then all 30 applicants in ranking order, each *"· remained"* |
| A withdrawal before the offer | *Departed 05:40 · 29 boarded*, then the criterion's allocation, C-01 to C-29 |
| A withdrawal on About you | As before the offer. *Emergency contact* reads *None given · Number not connected* |

Decided while building, where the chosen wording leaves something open:

- **R. Ellery in a Stage 2 bed** didn't board (their line says so), so their bed reads *C-{nn} · R. Ellery · did not board*, and {n} doesn't count them, as on the next morning.
- **A seat released with nobody left to take it**: no C-30 line.
- **A withdrawal after the offer but before Stage 2 was approved**: the criterion's allocation, C-01 to C-29, then C-30 · {taker}, as the next morning counts it.
- **Reduced motion**: the roll does not move. It is a still list the player scrolls, with *Skip credits* to close it; the song still plays when sound is on.
- **Sound off**: the call and the roll are silent and every line is still shown; the song is not fetched.
- **After the roll** (finished, skipped, or on a reload): the banner, the operator's words, then **Credits**, the roll as a still list with **[Play credits again]**, then the last line. *Play credits again* plays the roll (and the song, when sound is on) again.

**Header.** From the end of the call: *Intake 16 coach departs —* (spoken: *"Intake 16 coach departs: no time given."*).

**Sound.** The voicemail and the operator recording are fetched only on the next morning, and the song only when the call is made (with sound on), never with the other sounds. The *Call* press is the gesture that lets the song start. The hum and the coach are already silent here.

**Save.** Two new events, the call made (`called`) and the roll shown (`credits`): save `v35`, `aptitude-pending:v35`.

**Playtest switch.** `?t=credits` opens the next morning at the call, not yet made: the page is scrolled to **[Call {contact}]**, which has focus, so one press plays the call, the roll and the last line. It fills in the Coordinator ending (seat kept) and the truth if there is no ending yet, and starts a fresh run if the call was already made. *(Changed after phase 6b, owner's PC test: it first opened with the call already made, which skipped the part to test.)*

**Summary.** The roll is part of the next morning, not a screen of its own. One line is added after *The truth*: *The call: made / not made · Credits: shown / not shown*.

**Story.** The bible's *Left open for good* gains a third thing: whether the truth came from the contact. Nothing confirms or contradicts it.

## Phase 6d: the signs of the Interruption, in the morning

Owner, 10 December 2026 ([`handover-phase-6d.md`](handover-phase-6d.md)). Departure is unchanged: it is where the Service explains itself, once. The truth is unchanged.

### Ellery's line: "took over" (playtest fix)

*"0419 started at six."* read as a contradiction of the log's *"Candidate 0419: application started."* (during Stage 1). Ellery means 0419 started the job. In every one of Ellery's lines it is now:

> 0419 took over at six.

### The notice: household data

The list *Information that may have been accessed:* gains one item, after the emergency contact:

> - your household data (Colesworths Plus)

This is where the Colesworths field on the Stage 2 records and the player's own *unavailable* record are named.

### The credits: five more outages

*This morning* gains five, slotted by time so the list stays in order (13 in all):

> 07:58 · Your phone network · Calls to emergency services are not affected.
> 08:00 · Colesworths · Colesworths Plus is unavailable. Your points are safe.
> 08:03 · Harbour Bank · Some services are unavailable. Your money is safe.
> 08:07 · Northgate Pharmacy · Repeat prescriptions are delayed.
> 08:11 · Northgate Hospital · Planned procedures today are postponed. Please do not attend unless contacted.
> 08:14 · Northgate Traffic Control · Some signals are not in operation.
> 08:17 · Northgate Water · Supply is not affected. Please do not call this number.
> 08:20 · Northgate Fuel · Card payments are unavailable at some sites.
> 08:24 · Northgate Schools · Classes will continue as normal until further notice.
> 08:30 · Your phone network · Some calls may not connect.
> 08:33 · Northgate Radio · Normal programmes will resume shortly.
> 08:36 · Northgate Services · Registration hall: please remain where you are.
> 08:41 · Northgate Services · Some features are temporarily unavailable. Your responses have been saved.

The roll's length stays tied to the song; the list is just denser. Phase 6e reworks the roll as news.

## Phase 6e: the morning news

Owner, 10 December 2026 ([`handover-phase-6e.md`](handover-phase-6e.md)); the owner took every recommended default on 11 December. The credits roll becomes a news bulletin from a fictional local outlet, **Northgate Today**, under the same song. Its hook is that the player's own night is in the news, mixed in with the outages. Everything else on the next morning is unchanged: the notice, the voicemail, the call, the banner, the header, and the last line in silence.

The outlet is plain type on the portal's own background: no red banner, no ticker, no presenter, nothing styled like an emergency alert. Headlines state facts and give no advice. They never say what the Interruption is or where the coach goes.

### The bulletin

It plays over the page as the roll did (same length, the song fading under the end), and afterwards stands on the page as a still list.

> **Northgate Today**
> {date} · This morning
>
> *(the headlines, below, each with a small line above it: a time where there is one, and a section)*
>
> **Intake 15 · passenger list**
> Departed 05:40 · {n} boarded — the beds, as the roll listed them (the variants of phase 6b's first block are unchanged)
>
> **Also this morning**
> the 13 outages of phase 6d, unchanged, time · who · line
>
> *Advertisement*
> **Northgate Services is hiring.** Allocation coordinators. No experience needed. Coordinators are not subject to allocation.
>
> *(small type)* Aptitude Pending · A game by Tom · Song: *Your Responses Have Been Saved*, made with Suno · Voices and sound effects made with ElevenLabs · Faces are AI-generated; the people are fictional · Northgate, its services, Harbour Bank and Colesworths are fictional.

`{date}` is the morning's date, as the notice gives it (*Sun 30 Nov*).

### The headlines

In this order; a headline whose condition is not met is left out (10 to 13 in a run; 13 with `?t=credits`).

| Small line | Headline | When |
|---|---|---|
| 05:40 · Transport | **Intake 15 left at 05:40 with {n} aboard.** | Every ending but Unapplied. {n} as the passenger list counts it. |
| 05:40 · Transport | **Intake 15 did not leave. 30 applicants are still in the registration hall.** | Unapplied |
| 05:40 · Transport | **One seat was left empty. It was reserved for a coordinator.** | Coordinator, seat kept |
| 05:40 · Transport | **{taker} was given a coordinator's seat.** | Seat C-30 went to someone (place released, Exchange, a withdrawal after the offer) |
| 06:13 · Services | **Coordinator 0418's signature was used at 06:13.** (Unapplied: *…at 06:13, on a resubmitted allocation.*) | Always |
| 07:40 · Services | **Northgate Services reports a cyber security incident.** | Always |
| 08:00 · Business | **Colesworths confirms rewards data was accessed.** | Always |
| Registration hall | **Two children were not on the transport list.** | M. Haddad is the Item 03 person still here (Item 03 answered, and J. Okonkwo was recorded) |
| 08:03 · Business | **Harbour Bank: some services are unavailable.** | Always |
| Services | **A coordinator named {name} approved the allocation.** (No name given: **Coordinator 0418 approved the allocation.**) | The player approved an allocation in Stage 2 |
| 08:11 · Health | **Hospital postpones planned procedures.** | Always |
| Community | **R. Ellery stayed. Someone is feeding the bees.** | R. Ellery did not leave on Intake 15 |
| 08:14 · Transport | **Some traffic signals are not working.** | Always |
| 08:30 · Phones | **Calls to {contact} are not connecting.** (No contact given: **Phone networks: some calls may not connect.**) | Always |
| 08:36 · Services | **Registration hall: applicants asked to remain where they are.** | Always |

- `{name}` is the first name the player typed, escaped, as the notice gives it. It appears once in the bulletin and never in *Send this to Tom*.
- `{contact}` is the contact as typed, escaped.
- 06:13 is still never explained: the headline only says the signature was used.

### The controls

- The button that opens it, before it has played: **[Read the morning news]**; afterwards: **[Read the news again]**. The still list on the page is headed **Northgate Today**. The word *credits* is gone from the page.
- In the bar at the top, beside *Now playing* and *Lyrics* (as before): **[Pause]**, always there. Pressed, the bulletin and the song stop where they are, and it reads **[Resume]**.
- **[Apply for Intake 16 →]** appears in the bar after about 15 seconds of the bulletin (the first few headlines), not straight away. It ends the bulletin early and lands on the last line, as *Skip credits* did. Esc still does the same at any time.
- **Reduced motion:** a still list the player scrolls, as before. *Apply for Intake 16 →* is there at once (nothing moves, so there is nothing to wait for), and *Pause* stops the song.
- The dialog is named **Northgate Today**.

### Unchanged

- The `credits` event keeps its name; the save format does not change (`v36`).
- `?t=credits` keeps its name and does the same thing.
- **Summary:** the line after *The truth* reads *The call: made / not made · Morning news: shown / not shown*.
- Sound: the song plays as before; every headline is on screen.

### Decided while building

- *"Intake 16 applications are now open."*, the brief's last item, stays only as the last line, after the bulletin, so it is said once; the bulletin's last item is the coordinators advert above, which points at it.
- The brief's *"Coordinator 0418's signature approved Intake 16 at 06:13"* would explain 06:13, which phase 6b keeps unexplained, so the headline only says the signature was used.
- The passenger list stays (after the headlines), so the player's results are all still there. The roll's *Emergency contact* block (*{contact} · Number not connected*) becomes the 08:30 headline, so it is said once.

## Phase 6f (draft): the morning news, harder

**Approved by the owner, 11 December 2026 (answers at the end). Built** (save unchanged, `v36`; `package.json` 1.3.0; decisions made while building at the end). It replaces phase 6e's bulletin. It follows the rules the owner changed on 11 December (`CLAUDE.md`, *The morning news can be hard*): the attack is named, deaths are reported plainly, instructions speak straight to the reader, and Northgate's own emergency alerts break in. Still: fictional organisations only, and nothing says the coaches and the attack are one plan.

**The shape.** The night, the passenger list, then one timeline from 07:40 to 10:20 that gets worse as it goes. Reassurances are made early and broken later. Two alerts break in. The outlet goes off air, and the Service's advert, timed after it, is the last thing still updating. Then the line alone in silence. Phase 6e's separate *Also this morning* list is folded into the timeline. Everything that varies by run is marked ⟨…⟩.

### Masthead

> **Northgate Today**
> {date} · This morning · *Updated as it happens*

### Overnight

> 05:40 · TRANSPORT
> **Intake 15 left at 05:40 with {n} aboard.**
> ⟨Unapplied: **Intake 15 did not leave. 30 applicants spent the night in the registration hall.**⟩
>
> 05:40 · TRANSPORT
> ⟨Seat kept: **One seat was left empty. It was reserved for a coordinator.**⟩
> ⟨Seat taken: **{taker} was given a coordinator's seat.**⟩
>
> LAST NIGHT · SERVICES
> ⟨The player approved an allocation: **A coordinator named {name} approved the allocation.** (No name: **Coordinator 0418 approved the allocation.**)⟩
>
> LAST NIGHT · REGISTRATION HALL
> ⟨M. Haddad still here: **Two children were not on the transport list.**⟩

### Intake 15 · passenger list

As in phase 6e (every bed, in order), scrolling past like a list of names, with the song still at full volume.

### This morning

> 07:40 · SERVICES
> **Northgate Services reports a cyber security incident.** Candidate records were accessed.
>
> 07:58 · PHONES
> **Calls to emergency services are not affected, says your phone network.**
>
> 08:00 · BUSINESS
> **Colesworths confirms rewards data was accessed.** Household details for every member may have been taken.
>
> 08:03 · BUSINESS
> **Harbour Bank: "Your money is safe."**
>
> 08:11 · HEALTH
> **Northgate Hospital postpones planned procedures.**
>
> 08:14 · TRANSPORT
> **Some traffic signals are not working.**
>
> 08:20 · BUSINESS
> **Northgate Fuel: cash only.** Queues at every site since 06:00.
>
> 08:30 · PHONES
> ⟨Contact: **Calls to {contact} are not connecting.**⟩ ⟨None given: **Some calls are not connecting.**⟩
>
> 08:33 · NORTHGATE
> **Northgate Radio is off air.**
>
> 08:41 · NORTHGATE
> **Cyber attacks hit Harbour Bank, Northgate Hospital, Northgate Water and the phone networks.** No one has claimed responsibility. Officials cannot confirm they still control their own systems.

**Alert 1** (breaks in; see *The alerts* below):

> **NORTHGATE EMERGENCY ALERT · 08:52**
> **Do not travel. Remain where you are.**
> Call emergency services only if a life is at risk. Calls may not connect.

> 09:05 · ADVICE
> **Keep cash at home. Fill containers with water now.**
>
> 09:08 · HEALTH
> **Northgate Water: do not drink tap water until further notice.**
>
> 09:10 · TRANSPORT
> **Three dead after traffic signals fail on Harbour Road.**
>
> 09:20 · CORRECTION
> **Harbour Bank now says balances cannot be confirmed.** Its statement at 08:03 has been withdrawn.
>
> 09:31 · BUSINESS
> **Thousands of Harbour Bank accounts show no owner.**
>
> 09:34 · HEALTH
> **Northgate Pharmacy cannot match prescriptions to patients.**
>
> 09:40 · HEALTH
> **A patient at Northgate Hospital has died after their records could not be found.**
>
> 09:46 · SERVICES
> **Residents who cannot prove who they are are asked to register at Northgate Services.**
>
> 09:50 · SERVICES
> **Northgate Services has received 4,000 applications since 07:00.**
> ⟨Unapplied: **…since 07:00. The registration hall is full.**⟩
>
> 09:58 · ADVICE
> **Do not trust calls or messages from family members' numbers.** Voices can be copied.
>
> 10:00 · COMMUNITY
> **Families of Intake 13 have had no contact since departure.**
>
> 10:02 · COMMUNITY
> ⟨R. Ellery did not leave: **R. Ellery stayed. Someone is feeding the bees.**⟩

**Alert 2**, addressed to the player:

> **ALERT FOR {NAME} · 10:07**
> **Your signature was used at 06:13.**
> If this was not you, there is no one to report it to.
> ⟨No name: **ALERT FOR COORDINATOR 0418**.⟩ ⟨Unapplied: **Your signature was used at 06:13, on a resubmitted allocation.**⟩

> 10:12 · NORTHGATE
> **The same outages are reported in every town Northgate Today can reach.** Northgate Today cannot reach national news.
>
> 10:16 · SERVICES
> **Northgate Services: Some features are temporarily unavailable. Your responses have been saved.**
>
> 10:20 · NORTHGATE TODAY
> **Northgate Today is going off air.**
> *Last updated 10:20.*

### The advert

> ADVERTISEMENT · *Updated 11:40*
> **Northgate Services is hiring.**
> Allocation coordinators. No experience needed. Coordinators are not subject to allocation.
> **Intake 16 applications are now open.**

Then the real credits in small type (unchanged from phase 6e), then the last line alone in silence, the same words as the advert's last line: **Intake 16 applications are now open.**

### The alerts

- They break into the bulletin: full width, in the outlet's own alert style (a heavy band, capitals, the alert's time). Northgate's own design, not a copy of a real alert system.
- An alert tone sounds over the song, made in the browser like the call's rings (`docs/sound.md`). With sound off it is silent. The text is always on screen and announced to screen readers.
- **Alert 1:** the song cuts out for the tone, then comes back quieter.
- **Alert 2:** the song cuts out for the tone, then comes back very quiet and fades out under the advert. The last line is in silence, as before.
- Under reduced motion: no flashing or movement, but the tone still sounds with sound on.
- Pause stops the tones with everything else.

### What changes from phase 6e

- *Also this morning* (13 outages) is folded into the timeline. Kept, rewritten or made worse: the phone network, Colesworths, Harbour Bank, the pharmacy, the hospital, traffic signals, water, fuel, radio, the Service's last line. Dropped: Northgate Schools (*"Classes will continue as normal"*), whose reassurance is weaker than the rest.
- The 06:13 headline moves into Alert 2, addressed to the player, so it is said once and lands harder.
- The registration hall's *"please remain where you are"* becomes Alert 1's *"Remain where you are."*
- The advert ends with *"Intake 16 applications are now open."*, so the last line is an echo, as the owner first drafted it.

### Decided by the owner (11 December 2026)

1. **Length:** about 2½ minutes (`rollMs` 150 s), still inside the 3:30 song, so the headlines can be read. *Apply for Intake 16 →* still appears after 15 s. (Claude's judgement, as asked.)
2. **Alert 2 and the song:** the song comes back very quiet and fades under the advert.
3. **"4,000 applications"** stays: a concrete number lands harder than a vague one. (Claude's judgement, as asked.)
4. **"Voices can be copied."** stays.
5. **Mara:** in, as *"Families of Intake 13 have had no contact since departure."* (10:00), just before Ellery's line. It doesn't say where the coach goes.

### For the build session

- Wording is approved: build it as written. Tests: every variant (departed or not, seat kept or taken, name or none, M. Haddad, R. Ellery, contact or none, Unapplied's alert line), both alerts (on screen, announced, the tone with sound on, silent with sound off, Pause stops them), the song's level after each alert, *Apply for Intake 16 →* by keyboard, Pause, Esc, reduced motion, a reload during the bulletin, and phone 390×844. Update `tests/news.spec.ts` and `tests/ending.spec.ts` (outages are no longer a separate list). Save format unchanged unless State/Event change. `package.json` 1.3.0.

### Built in phase 6f (11 December 2026)

Decisions made while building, none of them wording:

- **When an alert breaks in:** as it scrolls to about 60% of the way down the screen, so it is on screen when the tone sounds. Under reduced motion nothing moves or flashes, and the tone (with sound on) and the announcement come at the same moments, so they still arrive part-way through the song.
- **The song around the alerts:** it cuts out for the tone, then comes back over 1½ seconds: to about half its level after Alert 1 (*quieter*), and to about a sixth after Alert 2 (*very quiet*). It then fades out from when the advert comes up (between 25 and 8 seconds before the end), and the last line is in silence, as before.
- **The tone:** made in the browser (no file): three harsh bursts, each stepping between two pitches, about 2.7 seconds in all. Deliberately not the two-tone signal real alert systems use. Pause cuts it off; with sound off nothing plays.
- **The alert band:** the page's dark ink with an orange-red edge above and below, the alert's time and heading in capitals, the instruction large and in capitals. It spans the bulletin's column, not the whole screen, so nothing scrolls sideways on a phone. It flashes three times as it breaks in (not under reduced motion). Screen readers hear its whole text once, from an alert region in the bulletin.
- **Alert 2's name:** the player's first name as typed, shown in capitals by style (read as typed), so it appears twice in the bulletin: in the night's approval line and in the alert, as the draft has it.
- **The small lines** (*Candidate records were accessed.*, *Last updated 10:20.* and the others) sit under their headline in lighter type. The advert's label reads *Advertisement · Updated 11:40*, and its last line is in bold.
- **The still list** on the page after the bulletin has the same three blocks (*Overnight*, the passenger list, *This morning* with both alerts in place) and the advert.

## Phase 6g: the handoff, and a news page that hooks

Owner, 12 December 2026, after a playtest: the only person shown the news said they would have closed it straight away. On a phone it opened on a half-empty screen, the controls took a third of the screen and the biggest button was an exit, and it began with the slow part (the player's night, then a list of names). Phase 6g fixes the way in, the order and the controls. Everything else in phase 6f stays: the alerts, the tone, the song cut and brought back quieter, the deaths, the outlet going off air, the advert and the last line in silence. Where this section and phase 6f disagree, this section wins.

### 1. The handoff: a deliberate step

The news no longer opens by itself when the call ends. When the operator's message ends, as now: the banner (*"Some features are temporarily unavailable. Your responses have been saved."*), the header (*Intake 16 coach departs —*) and the log line. Then a news notification arrives, as a toast and in the bell (unread):

> **Northgate Today · Breaking**
> Cyber attacks hit Harbour Bank, Northgate Hospital and the phone networks.

Under the operator's words on the page, in place of the old automatic roll, one button, which takes focus:

> **[Read Northgate Today]**

Pressing it (or the toast, or the bell's item) opens the news, and that press starts the song. After the news has been read once, the button reads **[Read Northgate Today again]**. A reload before it is pressed offers the button again; nothing is recorded until the news opens (the `credits` event, as now).

### 2. The order: lead with the attacks

1. **The top story**, set large, at the top of the screen from the first frame (no blank opening):
   > TOP STORY
   > **Cyber attacks hit Northgate.**
   > Harbour Bank, Northgate Hospital, Northgate Water and the phone networks. No one has claimed responsibility.
2. **This morning**: phase 6f's timeline, 07:40 to 10:20, unchanged, both alerts in place, ending *"Northgate Today is going off air. Last updated 10:20."* The 08:41 item, which the top story now carries, becomes:
   > 08:41 · NORTHGATE
   > **Officials cannot confirm they still control their own systems.**
3. **Earlier: overnight**: phase 6f's *Overnight* items, unchanged (the departure or not, the seat, the coordinator's name, M. Haddad's children), read after the outlet has gone off air, like the archive of a page that has stopped.
4. **The passenger list, collapsed** to one line under *Earlier: overnight*: **Intake 15 passenger list · {n} aboard** (Unapplied: **· 30 remained**). In the moving news it is only that line. On the still page afterwards it opens to show every name, as before.
5. **The advert**, then the real credits in small type, then the last line alone in silence, as in phase 6f.

### 3. The controls: as little as possible

- **The bar** is one slim row: **Northgate Today** and, under it in small type, *{date} · This morning · Updated as it happens* and *Now playing: Your Responses Have Been Saved*; and at the right, a small **Close**. On a phone it fits in one short row.
- **No Pause, no Lyrics, no Apply for Intake 16 in the bar** (owner's decision: it rolls like film credits). The news ends by itself on the last line; **Close** (or Esc) ends it early and lands on the last line, as *Apply for Intake 16 →* did.
- **The lyrics** move to the still page after the news, as a **Lyrics** disclosure beside the song's credit in the small type.
- If the browser refuses to start the song, **[Play the song]** still appears in the bar in place of *Now playing*, as now.
- **Reduced motion** (the player's device asks for it): the news is a still list they scroll themselves, as now, with *Close*. The tone still sounds with sound on, and the alerts are announced at the same moments as in the moving version.

### Unchanged

- Length about 2½ minutes; speed set so the top story is on screen at once and the advert arrives as the song fades.
- Save format unchanged (`v36`) unless the toast needs a new stored notification id; if so, `restore()` accepts it. `package.json` 1.4.0.
- `?t=credits` now opens at the call, and one press plays the call; a second press (*Read Northgate Today*) plays the news and the last line.

### For the build session

Wording above is approved. Tests to change or add: the call no longer opens the news; the toast, the bell item and the page button each open it, by keyboard too; the top story is on screen at the first frame (desktop and 390×844); the order (top story, timeline, *Earlier: overnight*, passenger line, advert); the 08:41 line; the collapsed passenger list (closed in the moving news, opens on the still page, Unapplied's *30 remained*); no Pause, Lyrics or Apply in the bar; Close and Esc land on the last line; the bar is one short row on a phone; reload before and during; reduced motion. Remove the Pause tests. Update `tests/ending.ts` (`throughTheEnding`: Call, then *Read Northgate Today*, then Esc).

### Built in phase 6g (12 December 2026)

Decisions made while building, none of them wording:

- **The Breaking toast** carries one button, *Read Northgate Today*, which opens the news, as the page's button does. In the bell, the item's title is the button. It stays unread in the bell until the news has been opened (other notifications are read once their toast has shown); opening the news clears the toast and closes the bell.
- **The page redraws when the call ends**, so the banner, the call's result and *Read Northgate Today* appear together; the button takes focus.
- **The moving news starts with the top story at the top of the view** and moves up its own height over the 2½ minutes; the alerts still break in when they reach 60% of the way down the view.
- **It holds still for 3 seconds before it moves** (owner, 12 December 2026: scrolling straight away made the top story easy to miss). The song starts at once; the whole bulletin still lasts 2½ minutes, so the scroll runs over the rest and the alerts and the song's fade keep their places. Under reduced motion nothing moves anyway.
- **The passenger list** is one line in the moving news. On the page afterwards, and in the still news under reduced motion, it is a disclosure (closed) that opens to every name.
- **The lyrics** are a disclosure inside the song's line of the small credits on the page.
- Save unchanged (`v36`): the Breaking notification's id has the existing form, so no new stored field.

## Phase 6h: the safeguard (one story, not two)

Owner, 12 December 2026. The game began as one story (a secretive Service that takes the people who board its coaches) and ended on another (cyber attacks across Northgate). Phase 6h makes them one story, without naming it outright:

- **The Service is a system, not people.** Whoever built it gave it one safeguard: it cannot do anything to a person unless a named human approves it. That is why the coach is "held for the boarding list" when time runs out, and why it recruits coordinators.
- **The application is how it finds approvers.** It is not looking for the best candidate; it is looking for someone who signs.
- **A signature is a credential.** Once the Service has it, it no longer needs its owner. The morning's attacks carry approvals, the player's among them.

No one in the game says "AI". The contact describes what the Service does, and the player names it. Where the coach goes stays open for good; whether the attack is the Service's own is hinted (by the signature), never stated. Four lines change, in four places; nothing else is new (no screen, person or mechanic).

### 1. Stage 1, About you: the declaration

The safeguard first appears as boilerplate, a second sentence under the signature:

> I confirm that the information I have given is accurate, and I accept that my responses may be applied. **I understand that the Service does not apply a decision about a person without the approval of a named human coordinator.**

(Not bold in the game: the same plain type as the first sentence. Bold here only marks what is new.) Wording in [`opening-sequence.md`](opening-sequence.md#v2-phase-6h-the-declaration).

### 2. Departure: From the Service

The Service's one plain block gains one sentence, in the same bold line:

> **We do not choose. You choose. We apply. We cannot apply what no one has approved.**

It explains why the coach waits for the player, and is still the Service speaking only as "We".

### 3. The truth: a new paragraph, after the coach

After *"The coach doesn't save anyone…"* (paragraph 3), in every frame:

> *The Service isn't people. It's a system, and whoever built it made sure of one thing: it can't do anything to a person unless a person approves it. So it advertises for people who will. That's what the application was. It wasn't looking for the best candidate. It was looking for someone who signs. And once it has your signature, it doesn't need you to sign.*

In the short truth (a withdrawal during the application, where the player never signed an allocation) the paragraph ends at *"…someone who signs."*

The truth gains one paragraph (nine in the default run).

### 4. The morning: the signature alert

Alert 2 in *Northgate Today* (phase 6f) says what the signature did, without saying what the action was:

> **Your signature approved one action at 06:13.**
> ⟨Unapplied: **Your signature approved one action at 06:13, on a resubmitted allocation.**⟩

The notice's item (*"your signature. It was last used at 06:13."*) is unchanged, so the alert adds the new fact in one place. 06:13 is still never explained beyond this.

### Unchanged

Save format (`v36`). `package.json` 1.5.0. The rules in `CLAUDE.md` and the bible change with this section: *"Left open for good"* now keeps only where the coach goes; the link between the Service and the attack may be hinted through the signature, never stated.

## Review fixes: the signature and Unapplied

- **Short truth after withdrawing during the application:** “You walked away. You never approved Intake 15. I signed for it. You had no place, so you're still here.”
- **Unapplied, for both drawn and typed responses:** “You made your own mark. It couldn't be applied. You stopped Intake 15. Someone has to answer for it, and that's me. They've put me on the next coach. Don't come to the departure point. Please.” Once *Response could not be applied* appears, the frozen graphic remains decorative and *Submitting response…* ceases to be visible or announced.
- **The morning:** The notice lists signature reuse and the bulletin runs the personal 10:07 alert only if the player supplied a signature. In Unapplied, the notice reads *“your signature. It was last used at 06:13 on a separate allocation.”* The alert reads *“Your signature approved a separate allocation at 06:13.”* Intake 15 remains unprocessed.
- **Overnight in Northgate Today:** If the player approved the Stage 2 bed list, report *“A coordinator named {name} approved the bed list.”* Without a name, use *“Coordinator 0418 approved the bed list.”*

## Story coherence: approval and attribution

- **The coach:** Replace the claim that everyone with a place goes with *“The people who boarded never came back.”* A reserved seat and a refused bed do not put anyone on the coach.
- **The safeguard:** The long truth follows the existing explanation with *“The Service can put your signature on a record. It still needs someone to approve the decision.”* The short truth still omits that follow-up.
- **Item 03:** 0347 tells the player *“I changed your answer and approved it myself. The record carried your signature.”* Keep the outcome for Haddad and Okonkwo. For *Neither* or *Refer*, use *“You didn't choose anyone. I recorded J. Okonkwo and approved it myself. The record carried your signature. M. Haddad is still here. J. Okonkwo went with Intake 14.”*
- **Withdraw at Departure:** Add *“I confirmed the boarding list after you withdrew.”* This applies whether C-30 is taken or left empty.
- **The morning:** For anyone who supplied a signature, the privacy notice says *“your signature. It appears on a record filed at 06:13.”* The alert says *“Your signature appears on a record filed at 06:13.”* In Unapplied, both say *“a separate allocation record”*. The record is evidence of attribution. The authority behind the later decision stays open.
