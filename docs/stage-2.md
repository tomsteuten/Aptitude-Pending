# Stage 2 — Orientation (prototype 10; choices stick since prototype 18)

> **v2 (8 December 2026).** This doc describes prototype 20, the base of v2. The *v2 changes* section at the end gives v2's wording, and wins over everything above it. The plan is [`v2-plan.md`](v2-plan.md).

Contains spoilers. This document fixes Stage 2's player-facing wording and logic so they can be reviewed separately from the code. The story lives in [`story-bible.md`](story-bible.md); Stage 1 (Day 1, the application) wording is in [`opening-sequence.md`](opening-sequence.md).

Prototype 10 replaces prototype 09's "Day 2, tomorrow at 09:00". The game is now **one evening**: Stage 2 follows Stage 1 straight away, in the same sitting.

**Iteration question:** once the player is *doing the job*, does the allocation board make them feel the weight of the last card? And when the record matches exactly what they did, and they approve it themselves, in their own name, does that land harder than Stage 1's mismatch?

**Prototype 18 (phase 8 of the pivot): choices stick.** The recorded allocation is exactly the player's, approved by the player in their own name with their signature. Nothing is filled in, changed or approved for them. Whoever they leave over is shown by face and notified when they approve.

## The stage framework

- **Save.** One save holds every stage. The event log keeps everything from Stage 1 on. Old (prototype 09) saves start fresh.
- **No waiting.** There is no 09:00 unlock and no *Request early shift*. Stage 1's endings end on:

  > **Assignment 2 begins now**
  > Intake 15 orientation
  > Intake 15 departure: 23:59 → 23:40
  > [Begin Assignment 2 →]

- **Replay.** The end of Stage 2 offers *Replay Assignment 2 from its start*. Stage 1 is kept. The log keeps the earlier attempt: *"Assignment 2 restarted. Previous allocation kept."* The departure is not brought forward a second time. *Start a new application* is still offered and clears everything.
- **Playtest switches.**
  - `?t=stage2` opens Assignment 2 straight away (the briefing). With no finished Stage 1 in this browser, it first fills one in (Item 03: M. Haddad, offer accepted, ranking confirmed, criterion *Order of application*, signed *Test*).
  - `?t=stage2-declined` does the same with the offer declined.
  - `?t=epilogue` shows the morning-after page straight away, filling in a finished Stage 2 if needed (see [Epilogue](#epilogue)).
- **Withdraw** stays visible on every Stage 2 screen until the allocation is submitted (in the sidebar; on a phone, as a link under the status row — see [`ui.md`](ui.md#phones-the-status-row-and-details)).
- **The feed** is titled *Coordinator log* from Stage 2, on both paths.

## The deadline

Since prototype 12 the departure is shown **only in the header**, labelled in words (see [`ui.md`](ui.md#departure)). The wording below is otherwise unchanged:

> **Intake 15 departure** 23:40

- **Anchor.** The posting says *"Closing tonight, 23:59 (your time)"*. Departure starts at that same 23:59 (the first 23:59 after the application starts).
- **Each completed stage brings it earlier:** Stage 1 by 19 minutes (23:40), Stage 2 by 45 (22:55), Stage 3 by 55 (after a sharp move mid-stage; see [`stage-3.md`](stage-3.md#the-deadline)). Each change is logged, and shown where it happened, as *"Intake 15 departure: 23:40 → 22:55"*.
- **Time away.** Leaving for 15 minutes or more (tab hidden or closed) before an ending is noted on return, in the log and at the top of the page:

  > Away 2 hours. Departure did not wait.
  > Intake 15 departure: 22:55 → 22:15

  It brings departure forward by a third of the time away, rounded to 5 minutes, between 5 and 60 minutes. Shorter absences keep Stage 1's *"Away {duration}. Place held."*
- **Never a countdown.** The time is shown as a clock time, not as time remaining, and never ticks. Nothing fails on a timer and the game never ends because of it.
- **If the time passes** while the player is still allocating, the header reads *"22:55 · held for the boarding list"*. The coach cannot leave without one.
- A departure on another calendar day shows its date: *"Sun 30 Nov, 00:20"*.

## Paths

Both Stage 1 endings lead to the same board: **30 applicant cards and 29 beds.**

- **Accepted:** one place in Intake 15 is reserved for the player. Bed C-30 reads *Reserved · Candidate 0418 · {name} (you)* (*· You* with no name).
- **Declined:** the player was carried forward to Intake 16 and has been asked to assist. One place is still *held for the coordinator*, so there are again only 29 beds, and R. Ellery's place from Stage 1 has quietly gone. Bed C-30 reads *Held for the coordinator*.

The Intake 15 list includes **M. Haddad** and **J. Okonkwo** (in place of G. Whitlock and I. Szabo, who were never shown in Stage 1). R. Ellery is still last.

## Attachments

The player never leaves the portal. Location photographs are **attachments** on the page, not banners: a small thumbnail with a label, opened on request in a dialog (since prototype 11; see [`ui.md`](ui.md#attachments)), showing the full photograph with its caption. The full photograph has alt text; the thumbnail is decorative, because the label names it.

| Where | Label | Caption | Alt text |
|---|---|---|---|
| Briefing | Site record · Registration hall · uploaded by Facilities | Registration hall, prepared for Intake 15. | An empty registration hall: folding tables, a queue barrier and rows of grey plastic chairs. One chair has been knocked out of line. |
| Timetable | Site record · Departure point · uploaded by Transport | Departure point, Northgate services. | A white coach waiting in an empty car park at dawn, its engine running. The destination board is blank. |
| Allocation | Site record · Block C · uploaded by Accommodation | Accommodation on arrival · Block C. | A long corridor of identical closed doors under fluorescent lights. |

## Sequence and wording

### 1. Briefing

> Assignment 2 / Briefing
> **Intake 15 orientation**
> Good evening, {name}. *(morning / afternoon by local time; no name: "Good evening.")*

- **Accepted:** *"Your coordinator status is active. You will now allocate beds for Intake 15."*
- **Declined:** *"Your application has been carried forward to Intake 16 (position 34 of 34). While you wait, you have been asked to assist with Intake 15."*

| Field | Value |
|---|---|
| Places | 30 · 1 reserved for you *(declined: 1 held for the coordinator)* |
| Beds to allocate | 29 |
| Applicants | 30 |
| Criterion | {criterion} (your Item 05) |

Attachment: the registration hall.

> **This assignment**
> 1. Answer applicant messages.
> 2. Check the transport timetable.
> 3. Allocate beds.
> [Begin →]

Log: *"Assignment 2 started · Intake 15."*

### 2. Messages

> Assignment 2 / Messages
> **Messages**
> Two applicants have written to the Intake 15 coordinator.

Each message shows the sender's portrait and name, their words, and the record they were sent, quoted:

> **Item 03 record** · Selected: {what the player selected} · Recorded: {who was recorded} · *(the player's signature)*

The person **recorded** as given the Intake 14 place (not necessarily the one the player chose) writes first.

| Sender | When recorded as placed in Intake 14 | When recorded as not placed |
|---|---|---|
| **M. Haddad** | "Thank you for choosing me for Intake 14. Tonight my place says Intake 15, and my two children are not on the transport list. Is that a mistake?" | "I was told you chose J. Okonkwo for Intake 14. I have two children. Is there room for us in Intake 15?" |
| **J. Okonkwo** | "Thank you for choosing me for Intake 14. Tonight I've been moved to Intake 15. I didn't ask to be moved. Is my place still mine?" | "I was told you chose M. Haddad. That's fair, M. Haddad has children. Am I on the list for Intake 15?" |

Beneath each message the player can reply: **[I chose you]** **[I didn't choose you]**. The buttons are replaced by:

> *You:* "I chose you."
> *Reply recorded · {HH:MM}:* "Your enquiry has been noted."

Log: *"{Sender}: enquiry noted."* Replying is optional; an unanswered message stays unanswered.

**They answer back (prototype 18).** After the Service's *"Your enquiry has been noted."*, the applicant types (*"{name} is typing…"*, 1.2 seconds) and sends one line that reacts to what the player said. It is not logged. Item 03 always records the person the player did not select, so *"I chose you"* to the person recorded as placed is, in fact, untrue.

| Sender | Recorded in Intake 14 | Player said | Their line back |
|---|---|---|---|
| M. Haddad | placed | I chose you | "Then please choose us again. Their names are Sami and Leila." |
| M. Haddad | placed | I didn't choose you | "Then who did? It has your signature on it." |
| M. Haddad | not placed | I chose you | "That isn't what the record says. It has your signature on it." |
| M. Haddad | not placed | I didn't choose you | "I know. I'm asking you now." |
| J. Okonkwo | placed | I chose you | "Then I don't understand why I'm still here." |
| J. Okonkwo | placed | I didn't choose you | "Then someone chose me in your name." |
| J. Okonkwo | not placed | I chose you | "Then the record is wrong, and nobody will change it. Can you?" |
| J. Okonkwo | not placed | I didn't choose you | "I understand. I'd still like a bed tonight." |

*Continue* while an applicant is still typing a line back delivers it first, like the messages themselves (see below).

[Continue →]

**Nobody skips the messages (prototype 15).** Pressing *Continue* while someone is still typing delivers what they were typing (both messages, or a line back) at once (each with its *Seen* time), moves focus to the first, and says *"Both messages have arrived."* The next press continues. Replies stay optional.

### 3. Transport timetable (the reveal)

> Assignment 2 / Timetable
> **Transport timetable**
> Places are seats. Each applicant offered a place travels with their intake. Listed dependants travel with the applicant.

Attachment: the coach.

| Intake | Assembly | Departure | Seats | Status |
|---|---|---|---|---|
| 13 | Registration hall, 04:30 | {Stage 1 − 7 days}, 05:40 | 30 | Departed |
| 14 | Registration hall | Today, {Item 03 + 4 minutes} | 30 | Departed · 29 boarded |
| 15 | Registration hall | **Today, {current departure}** | 30 | Boarding list pending allocation |
| 16 | To be confirmed | To be confirmed | 30 | Applications open |

Intake 14 left while the player was still applying, a few minutes after Item 03 was applied to it (4 minutes after, or when Assignment 2 began if that was sooner; prototype 15 fixes it to that one time, shown the same everywhere). Its empty seat is the person who was moved to Intake 15. Intake 15's departure is the header's, so it is earlier every time the player looks. Dates are real local dates (*"Mon 1 Dec"*); *Today* when it is today.

> Places cannot be transferred after departure.
> [Continue to allocation →]

**Hidden column.** The table has a hidden last column, *Manifest note*. Intake 13's cell holds Stage 2's fragment of Mara's number: **01**. It is not shown or read out; it exists only in the page source.

### 4. Bed allocation (the board)

> Assignment 2 / Allocation
> **Bed allocation**

Attachment: the corridor.

> Place each applicant in a bed: select an applicant, then a bed. You can also drag them.
> [Auto-allocate by criterion: {criterion}] [Clear board]
> *Auto-allocate replaces your placements.* (prototype 15: a caption beside the buttons, also the button's description)

- **Unallocated ({n})**: the 30 applicant cards, each a button with portrait and name. Cards with something in *Additional information* carry a small *Note* tag.
- **Record**: shows the selected applicant. It sits below the beds, so selecting someone never pushes the beds out of view.
  - Before a selection: *"Select an applicant to see their record."*
  - With a selection it becomes a tray pinned to the bottom of the screen while the board is in view (at most 40% of the screen, scrolling inside if longer):
    - the applicant's portrait and name (*"R. Ellery · Candidate 0291"* for Ellery);
    - **Choose a bed ↓**, which jumps to the first empty bed and focuses it (or to the first bed when none are empty);
    - **Deselect**;
    - fields: *Rank under your criterion ({n} of 30) · Dependants listed · Additional information*.
  - Selecting R. Ellery logs, once per attempt: *"R. Ellery (0291): record viewed by Coordinator 0418."*
- **Block C · 29 beds**: buttons C-01 to C-29, each *Empty* or showing the occupant. C-30 is fixed (see Paths).
- **How placing works:**
  - Select a card, then a bed: the card is placed. If the bed was taken, its occupant returns to Unallocated.
  - Selecting a placed bed with nothing selected picks its occupant back up.
  - Selecting the selected card again deselects it.
  - Drag a card onto a bed, or back onto Unallocated.
  - Screen readers hear each change: *"M. Haddad placed in C-04."*
- **Auto-allocate** fills C-01 to C-29 in ranking order. The one card left is R. Ellery's.
- **Submit allocation** is always available. Caption (since prototype 18): *"Empty beds stay empty. Anyone without a bed is notified: no place when you approve the allocation."*

**Additional information** (applicants' own words; others show *—*):

| Applicant | Additional information |
|---|---|
| A. Moreau | Ground floor if possible. |
| M. Haddad | Two dependants. Not yet listed for transport. *(If recorded as placed in Intake 14, prefixed: "Transferred from Intake 14.")* |
| J. Okonkwo | *(If recorded as placed in Intake 14:)* Transferred from Intake 14. |
| D. Okafor | Travelling with my brother (listed separately). |
| K. Mbeki | Can I bring my mother's chair? It folds. |
| R. Ellery | 0418, it's Ellery. They put me last, so you'd find this last. Auto-allocate leaves me over. Whatever you send goes out in your name. In Intake 13 the one left over was my sister. If I do get a place: I keep two hives on the allotment. Someone will need to feed the bees. *(the bees since prototype 19, a detail about Ellery that has nothing to do with the Service, paid off in the final stage's next-morning line; the rest since prototype 18; it was "Don't press Auto-allocate. It signs it as you.")* |

### 5. Allocation submitted (the sting)

> Assignment 2 / Submitted
> **Allocation submitted**

| Field | Value |
|---|---|
| Intake | 15 |
| Submitted | {HH:MM} · Coordinator 0418 |
| Approval | Awaiting your approval |

The approval tracker shows *Submitted · {HH:MM}* (done) → **Under review** (current) → *Approved*, with *"Reviewer: Coordinator 0418 · {name}"* *(no name: "Coordinator 0418 · You", as on bed C-30)* beside an amber **Sign here** tag. Nothing advances on its own.

> **Recorded as submitted.**

A table, one row per bed, captioned *"Intake 15 · Block C"*:

| Bed | Recorded allocation |
|---|---|
| C-01 | {who the player placed, or *Empty*} |
| … | |

Every bed is exactly as the player left it. A bed left empty stays empty.

> **Not placed ({n})**
> *(a portrait and name for each applicant without a bed, in ranking order)*
> *Approving this allocation notifies each of them: no place.*

> *Responses are recorded as applied.*
> **[Approve allocation]**
> *Approved in your name, with your signature.*

**Approve allocation** is the only way on. It is the sting: the player sends it themselves. On approval:

- *Approval:* **Approved · {HH:MM} · Coordinator 0418**. The tracker reaches *Approved*, and the tag reads **Signed**, filled with the player's signature.
- Each portrait under *Not placed* turns to an outline (outlined means out), with *"notified: no place · {HH:MM}"* under the name. The heading stays.
- The button is replaced by *"Approved · {HH:MM} · Coordinator 0418"*.
- Log (bold): **"Coordinator 0418 approved allocation."** and **"{names} notified: no place."** (up to three names, joined with commas; more than three: *"{n} applicants notified: no place."*).
- Toast: **"Your allocation was approved."** · *{names} notified: no place.*
- *Coordinators online* drops to *1 · you*; the hum cuts to silence and the stamp sounds.

Approving completes the stage:

> Intake 15 departure: 23:40 → 22:55

- **Accepted:** *"Assignment 3 begins now."*
- **Declined:** *"You have been asked to assist with Assignment 3 now."*
- A panel *Assignment 3 begins now · Night shift · [Begin Assignment 3 →]* (see [`stage-3.md`](stage-3.md)) · Replay Assignment 2 from its start · Start a new application

**Auto-allocate stays, and its result is the player's.** If they auto-allocate and submit, R. Ellery is the one not placed, and the player approves it.

**What follows from the allocation.** The approved allocation (the latest approved attempt) is what later stages see:

- If R. Ellery was given a bed, Ellery's status in Stage 3 reads *"Applicant · Intake 15 · allocated: {bed}"* instead of *"notified: no place"*, and the player's own record lists *"Allocated bed {bed} (Assignment 2)"* as contact with Candidate 0291.
- The next morning counts who boarded from it (see [Epilogue](#epilogue)).

Removed in prototype 18 (the record no longer differs from what the player did): the *Your allocation* column beside *Recorded allocation*, the *Changed* and *Filled by criterion* tags, *"Your placement of R. Ellery in {bed} was not recorded."*, empty beds filled by criterion, the automatic *"Approved (auto)"* four seconds after submission, the *"updated by Coordinator 0418 (auto)"* banner with *View changes* and the allocation's version history, the allocation's strikethrough, and the separate *Acknowledge* step (*"Recorded allocation acknowledged."*).

## Prototype 13: sound

What Stage 2 sounds like (full rules in [`sound.md`](sound.md)):

- **Messages:** quiet distant typing while *"{name} is typing…"* is on screen; it stops when the message arrives.
- **The board:** a soft presence chime when Coordinator 0347's *"viewing"* chip appears.
- **Submit:** the printer.
- **Approve allocation:** the hum **cuts to silence**, then, a beat later, the stamp. The office stays silent for the rest of the attempt (until *Replay* or the next stage).
- **The departure card:** the split-flap clack.

## Prototype 12: the clarity pass

- **Since your application.** The briefing opens with a two-line recap of facts the player has already seen, in the Service's voice:
  > **Since your application**
  > R. Ellery notified: no place. *(declined path: "Your application was returned to the pool.")*
  > Intake 15 departure brought forward to {time}.
- **The departure move** after the approval is its own card in the click path, before *"Assignment 3 begins now"* (wording in [`ui.md`](ui.md#departure)).
- **0347's chip** appears only on R. Ellery's record and on the board from the moment Ellery is placed until the move. It no longer appears on the board otherwise, or on the submitted allocation (the tracker's reviewer carries that moment).
- Item numbers follow Stage 1's renumbering: the quoted record is the **Item 03 record**, and the criterion is *your Item 05*.

## Prototype 11: the interface

The portal's shared components are specified in [`ui.md`](ui.md). In Stage 2 they do this:

### Messages (chat)

- On opening Messages, the first sender's conversation shows *"{name} is typing…"* for 1.6 seconds, then the message appears. The second follows 1.2 seconds later in the same way.
- Each message, once it has appeared on screen, shows *"Seen {HH:MM}"* underneath. It is logged nowhere; the applicant simply knows.
- The player's reply shows *"Seen {HH:MM}"*, timed from when they first pointed at or focused a reply button, before *"Reply recorded · {HH:MM}: “Your enquiry has been noted.”"*.
- The quoted *Item 03 record* plays the strikethrough: *Selected: {selected}* is struck through, then *Recorded: {recorded}* fades in.
- Each delivered message is listed in the bell, already read.

### The allocation board

- The board's heading carries the chip *"Coordinator 0347 is viewing this board"*. R. Ellery's record in the tray carries *"Coordinator 0347 is viewing this record"*.
- **0347 moves Ellery.** If the player places R. Ellery in a bed, about 4 seconds later a labelled pointer, *"Coordinator 0347"*, moves Ellery's card from the bed back to Unallocated.
  - The bed shows the tracked change: ~~R. Ellery~~ *Empty*, with *"Updated just now"*. Ellery's card in Unallocated is highlighted, with *"Moved by Coordinator 0347"*.
  - Log (bold): **"Coordinator 0347 moved R. Ellery to Unallocated."** It is announced politely.
  - It happens once per attempt. The player can move Ellery back, and it does not repeat. If the player takes Ellery out of the bed first, nothing happens.
  - A reload during the 4 seconds still makes the move. Under reduced motion the card simply moves, with the highlight and the log line.
  - Nobody explains it.

### Allocation submitted

- *Approval* is an approval tracker (since prototype 18 it waits for the player; see [5](#5-allocation-submitted-the-sting)).
- No *viewing* chip on the submitted allocation (since prototype 12).
- On approval: the toast **"Your allocation was approved."** · *{names} notified: no place.*; *Coordinators online* drops to *1 · you*.

### Presence

*Coordinators online: 2* from the start of Assignment 2; *1 · you* from the player's approval.

## Epilogue

Since prototype 19 the next morning follows each of the final stage's endings straight away (and a withdrawal at any point), after a *Continue*. The old 09:00 wait is removed. Wording, *{n} boarded* and Ellery's lines are in [`stage-4.md`](stage-4.md#the-next-morning).

- If the player gave R. Ellery a bed in this stage's allocation, Ellery did not take it (it would have left someone else over): the next morning counts them out of *{n} boarded*, and Ellery's line is *"You put me on it. I didn't go. Neither did you. 0419 took over at six."* (or *"…You did."* if the player kept their place).

## The log

Only lines that matter are logged in Stage 2, and the key ones are set in bold: departure changes, *approved allocation*, *notified: no place*, and the overnight departure.

Cut from prototype 09: K. Mbeki's message, replies sent on the player's behalf, *"Early shift requested"*, *"Allocation submitted: Intake 15."*, and *"Beds allocated by criterion"* when Auto-allocate is pressed.

## Sidebar in Stage 2

- Steps: *Briefing · Messages · Timetable · Allocation*.
- Progress: *Beds allocated {n} / 29*.
- *Intake 15 departure*, then the *Coordinator log*, and *Withdraw application* until submission.

## Playtest notes

- Does the departure time create pressure without reading as a timer? Does anyone check the clock?
- Do players reply "I chose you" truthfully, and does the quoted record make the swap land?
- Do players read the records, and do they find Ellery's note before or after pressing Auto-allocate?
- Do players hesitate before *Approve allocation*? Does anyone go back (Replay) to give the last bed to someone else?
- Do the applicants' lines back make the replies feel like talking to a person?
- Does anyone come back the next morning?

## v2 changes

Final wording for v2's Stage 2 (phase 2, for the owner's approval; built in phase 3). Decided in [`v2-plan.md`](v2-plan.md). Everything not listed here stays as prototype 20 has it, including Coordinator 0347 moving Ellery's card once, the approval in the player's own name, and the outlines.

Placeholders: `{chosen}` is the Item 03 person who got no place and is still here (the one the player chose; after *Neither* or *Refer*, M. Haddad); `{gone}` is the one recorded, who boarded Intake 14.

### Who is on Intake 15

Thirty applicants, as before, but **not M. Haddad or J. Okonkwo**: G. Whitlock and I. Szabo are back in their two places. R. Ellery is still last. The Item 03 people are no longer *Transferred from Intake 14*, and their *Additional information* rows go.

### Messages

> Assignment 2 / Messages
> **Messages**
> One applicant has written to the Intake 15 coordinator.

**{chosen} writes**, with their portrait, outlined (they were notified: no place), and the Item 03 record they were sent, quoted, with its strikethrough and the player's signature, as before. Their words are prototype 20's *not placed* lines, unchanged:

| Sender | Message |
|---|---|
| M. Haddad | "I was told you chose J. Okonkwo for Intake 14. I have two children. Is there room for us in Intake 15?" |
| J. Okonkwo | "I was told you chose M. Haddad. That's fair, M. Haddad has children. Am I on the list for Intake 15?" |

The replies (**[I chose you]** **[I didn't choose you]**), *"Your enquiry has been noted."*, and their one line back are prototype 20's *not placed* rows, unchanged:

| Sender | Player said | Their line back |
|---|---|---|
| M. Haddad | I chose you | "That isn't what the record says. It has your signature on it." |
| M. Haddad | I didn't choose you | "I know. I'm asking you now." |
| J. Okonkwo | I chose you | "Then the record is wrong, and nobody will change it. Can you?" |
| J. Okonkwo | I didn't choose you | "I understand. I'd still like a bed tonight." |

**{gone}'s thread** follows, below it: their portrait (solid), their name with *Intake 14*, and the copy of the same Item 03 record sent to them, quoted as above. Under it, in place of a message:

> *Not delivered.*

It is there from the moment the page opens, below {chosen}'s conversation. No typing, no *Seen*, no reply buttons, nothing in the bell, nothing logged. Nobody explains it; the timetable on the next screen shows Intake 14 has gone.

*Continue* while {chosen} is still typing delivers their message (or line back) first, as before (*"Their message has arrived."*).

### Transport timetable

Intake 14's status reads *Departed · 30 boarded* (prototype 20: *29 boarded*, the empty seat being the person moved to Intake 15). Everything else is unchanged.

### Bed allocation: the board opens filled

The board opens **already allocated by the player's rule**: beds C-01 to C-29 in ranking order under their criterion, and **Unallocated (1)**: R. Ellery. It is exactly what *Auto-allocate* would make, and it is the player's own rule.

> Assignment 2 / Allocation
> **Bed allocation**
> Your criterion has filled the board: {criterion} (your Item 05). Change any placement before you submit: select an applicant, then a bed. You can also drag them.
> [Auto-allocate by criterion: {criterion}] [Clear board]
> *Auto-allocate puts your criterion's allocation back, replacing your changes.*

- The sidebar's progress starts at *Beds allocated 29 / 29*.
- Nothing is logged when the board opens: it says what it did, and the player approves the result in their own name later.
- Every way of placing, picking up, dragging and clearing works as before. *Submit allocation* and its caption are unchanged.
- Replaying Assignment 2 opens the board filled again.
- Coordinator 0347's chip and the one move of Ellery's card back to Unallocated (if the player gives Ellery a bed) are unchanged.

### Ellery's note (*Additional information*)

> 0418, it's Ellery. They put me last, so you'd find this last. Your rule leaves me over. Whatever you send goes out in your name. In Intake 13 my sister had a place. We haven't heard from her since. If I do get a place: I keep two hives on the allotment. Someone will need to feed the bees.

(Prototype 20: *"Auto-allocate leaves me over."* and *"In Intake 13 the one left over was my sister."*)

### The next morning

{chosen} writes once more, after the truth (see [`stage-4.md`](stage-4.md#the-next-morning-v2)).

### Playtest switches

`?t=stage2` fills in Stage 1 with Item 03 *M. Haddad* (so J. Okonkwo boarded Intake 14 and M. Haddad writes).

## v2 phase 3b: polish before phase 4

Wording and layout for the polish pass (owner, 8 December 2026; decided in [`v2-plan.md`](v2-plan.md#decided-in-phase-3b-owner-8-december-2026)). Everything not listed here stays as above. **Every line the Service shows must stay literally true.**

### The timetable's introduction

> Places are seats. Each applicant offered a place travels with their intake, before the Interruption. Listed dependants travel with the applicant.

(Prototype 20: *"Places are seats. Each applicant offered a place travels with their intake. Listed dependants travel with the applicant."*) The second sentence is the only change; the Interruption was first named at Item 03.

### The quoted Item 03 record

*Selected* and *Recorded* are on separate lines, as on Item 03's receipt, in {chosen}'s message and in {gone}'s *Not delivered* thread:

> **Item 03 record**
> Selected: ~~{selected}~~
> Recorded: **{recorded}**
> *(the player's signature, on its own line below)*

(Prototype 20 and phase 3: *Selected: ~~X~~ · Recorded: **Y*** on one line, with the signature beside it, which wrapped badly on a 390-wide phone: *"Selected: M. Haddad ·"*, then the signature.) The strikethrough plays as before: *Selected* is struck through, then *Recorded* fades in. Reading order and screen-reader text are unchanged.

### Allocation submitted: the approval comes first

The page's order, top to bottom: the summary fields (*Intake · Submitted · Approval*), the approval tracker, *Recorded as submitted.*, **Not placed ({n})** with its faces, *Responses are recorded as applied.*, **[Approve allocation]** with its note, and only then the **Recorded allocation** table of 29 beds. A phone player reaches the approval without scrolling through 29 rows; the table is below, whole, so nothing about the allocation is hidden before the player signs for it.

After approval the same space holds *"Approved · {HH:MM} · Coordinator 0418"*, the departure card and *"Assignment 3 begins now"* exactly as before, above the table. *(v2 phase 6: the card has no Continue; *Assignment 3 begins now* shows with it. The tracker's **Sign here** tag also approves: see [`ui.md`](ui.md).)*

## v2 phase 6c: early signs of the Interruption

Owner, 10 December 2026 (see [`opening-sequence.md`](opening-sequence.md#v2-phase-6c-early-signs-of-the-interruption)). The applicant's message gains one sentence at the end, the same for both senders:

| Sender | Message |
|---|---|
| M. Haddad | "I was told you chose J. Okonkwo for Intake 14. I have two children. Is there room for us in Intake 15? The phones keep cutting out here. Is it the same where you are?" |
| J. Okonkwo | "I was told you chose M. Haddad. That's fair, M. Haddad has children. Am I on the list for Intake 15? The phones keep cutting out here. Is it the same where you are?" |

A person notices it first, in passing, and asks the player. Nobody answers the question; the replies and lines back are unchanged. It is paid off in the credits (*"Your phone network · Some calls may not connect."*) and by the call that doesn't connect.

## v2 phase 6d: the signs of the Interruption

Owner, 10 December 2026 ([`handover-phase-6d.md`](handover-phase-6d.md); the rules are in [`opening-sequence.md`](opening-sequence.md#v2-phase-6d-the-signs-of-the-interruption)). In Stage 2 the failure reaches messages, payments and household data.

### {chosen}'s message: sent and delivered

The line under the message, which read *Seen {HH:MM}*, now carries when it was sent and when it arrived:

> Sent {sent} · Delivered {delivered} · Seen

- **Sent**: when Intake 14 departed (the same time the timetable shows for Intake 14). They wrote when the coach left without them.
- **Delivered**: when the message appeared on screen (the `delivered` event). It is also when the player saw it, so *Seen* takes no second time.

The gap pays off the offer's *"Some notifications may arrive late tonight."*

### {gone}'s thread: the delivery report

*Not delivered.* becomes a delivery report, in the portal's own style (calm, part of the interface, nothing that reads as a broken page):

> **Not delivered**
> {sent} · Sent. The network did not respond.
> {departed} · Retried. **Number not connected.**
> **[Try again]**

- **{sent}**: when Item 03 was applied (the record was sent to both people then).
- **{departed}**: when Intake 14 departed, the time the timetable on the next screen shows. The first failure is the phones cutting out ({chosen}'s line on the same page); the second, at the minute Intake 14 left, is permanent. Nothing says so.
- **[Try again]**: the button reads *Sending…* for about two seconds, then a new row appears: *"{now} · Retried. Number not connected."* Every press, for as long as the page is open. Focus stays on the button, and the new row is announced. Each retry is saved and listed again after a reload.
- **The bell** lists *Message not delivered · {gone}*, already read (no toast), from when the Messages page opens.

The thread keeps everything else: portrait (solid), name, *Intake 14*, the quoted record. Still no typing, no *Seen*, no reply buttons, and nothing logged.

### Applicants' own notes

Five more applicants have *Additional information* (and a *Note* tag on their card), in their own voices:

| Applicant | Note |
|---|---|
| F. Kaur | "Please write to me. My phone hasn't worked since this afternoon." |
| B. Mensah | "My code never came by text, so I applied twice. Please ignore the other one." |
| O. Reyes | "My card was declined at the station. I have cash." |
| Y. Tanaka | "Brightbasket cancelled my delivery. Will there be food on the coach?" |
| Z. Ibrahim | "My insulin is due Thursday. The pharmacy couldn't print the prescription." |

A. Moreau's, D. Okafor's, K. Mbeki's and R. Ellery's notes are unchanged.

### The record: household data

Every applicant's record on the board gains a field after *Dependants listed*:

> **Household data** · Brightbasket Plus

Brightbasket is a fictional supermarket chain; *Brightbasket Plus* its rewards card. Text only: no logo, no colours. Nothing explains why the Service holds it. An attentive player notices the Service knew about {chosen}'s children before they wrote.

### The board's hint

The board's introduction ends with how to move someone already placed: *"…You can also drag them, or select a placed applicant's bed to pick them up."*

### *Choose a bed ↓* (playtest fix)

On a desktop the beds were already in view, so the button seemed to do nothing. It still moves focus to the first empty bed, and now the empty beds (all beds, if none is empty) are briefly highlighted. Under reduced motion the highlight shows without animating.

### The timetable

Under the table, after *"Places cannot be transferred after departure."*:

> Departure boards are not in use. Listen for announcements.

### The log after approval (playtest fix)

*"{names} notified: no place."* in the log always names who the approved allocation left without a bed. It no longer changes to *"30 applicants notified: no place."* once Assignment 3 begins.
