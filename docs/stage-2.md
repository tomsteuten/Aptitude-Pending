# Stage 2 — Orientation (prototype 10; choices stick since prototype 18)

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
- **Withdraw** stays visible on every Stage 2 screen until the allocation is **approved** (in the sidebar; on a phone, as a link under the status row — see [`ui.md`](ui.md#phones-the-status-row-and-details)). Until prototype 22 it went at submission; see [below](#prototype-22-changes-phase-11).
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
| **M. Haddad** | "Thank you for choosing me for Intake 14. My place now says Intake 15, and my two children are not on the transport list. Is that a mistake?" | "Did you choose J. Okonkwo for Intake 14? That's what I was told. I have two children. Is there room for us in Intake 15?" |
| **J. Okonkwo** | "Thank you for choosing me for Intake 14. I've just been moved to Intake 15. I didn't ask to be moved. Is my place still mine?" | "Did you choose M. Haddad? I was told you did. That's fair, M. Haddad has children. Am I on the list for Intake 15?" |

*(Since prototype 22; see [below](#prototype-22-changes-phase-11).)*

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
  - With a selection it becomes a tray pinned to the bottom of the screen while the board is in view (on a desktop at most 40% of the screen, scrolling inside if longer; on a phone, since prototype 22, the whole record, then a one-line bar while placing: see [below](#the-record-on-a-phone-finding-20)):
    - the applicant's portrait and name (*"R. Ellery · Candidate 0291"* for Ellery);
    - **Choose a bed ↓**, which jumps to the first empty bed and focuses it (or to the first bed when none are empty);
    - **Deselect**;
    - fields: *Rank under your criterion ({n} of 30) · Dependants listed · Additional information*.
  - Selecting R. Ellery logs, once per attempt: *"R. Ellery (0291): record viewed by Coordinator 0418."*
- **Block C · 29 beds**: buttons C-01 to C-29, each *Empty* or showing the occupant. C-30 is fixed (see Paths).
- **How placing works** (keyboard flow since prototype 23, see [below](#placing-by-hand-without-long-scrolls)):
  - Select a card, then a bed: the card is placed. If the bed was taken, its occupant returns to Unallocated.
  - Selecting a card moves focus to the first empty bed and brings it into view; after a placement, the next unplaced card comes back into view with focus.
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
> **[Approve allocation]** · *Return to the board*
> *Initial beside each person not placed to approve.* (since prototype 23, while anyone is not yet initialled)
> *Approved in your name, with your signature. You can return to the board until you approve.*

Since prototype 23 each person under *Not placed* has an **Initial here** tag, and *Approve allocation* waits until everyone is initialled (see [below](#initials-beside-each-face-prototype-23-phase-12)).

**Approve allocation** is the only way on; *Return to the board* and Withdraw are the ways back (since prototype 22, see [below](#going-back-and-withdraw-before-approval-blind-ai-review-finding-15)). It is the sting: the player sends it themselves. On approval:

- *Approval:* **Approved · {HH:MM} · Coordinator 0418**. The tracker reaches *Approved*, and the tag reads **Signed**, filled with the player's signature.
- Each portrait under *Not placed* turns to an outline (outlined means out), with *"notified: no place · {HH:MM}"* under the name. The heading stays.
- The button is replaced by *"Approved · {HH:MM} · Coordinator 0418"*.
- Log (bold): **"Coordinator 0418 approved allocation."** and **"{names} notified: no place."** (up to three names, joined with commas; more than three: *"{n} applicants notified: no place."*). Between them, not bold (since prototype 23): *"{names} initialled by Coordinator 0418."*
- Toast: **"Your allocation was approved."** · *{names} notified: no place.*
- *Coordinators online* drops to *1 · you*; the hum cuts to silence and the stamp sounds.

Approving completes the stage:

> Intake 15 departure: 23:40 → 22:55

- **Accepted:** *"Assignment 3 begins now."*
- **Declined:** *"You have been asked to assist with Assignment 3 now."*
- A panel *Assignment 3 begins now · Night shift · [Begin Assignment 3 →]* (*Day shift* between 06:00 and 17:59, since prototype 22) (see [`stage-3.md`](stage-3.md)) · Replay Assignment 2 from its start · Start a new application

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
  > R. Ellery notified: no place. Listed again for your allocation. *(declined path: "R. Ellery offered a place, then listed again for your allocation."; since prototype 22)*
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

- If the player gave R. Ellery a bed in this stage's allocation, Ellery did not take it (it would have left someone else over): the next morning counts them out of *{n} boarded*, and Ellery's line is *"You put me on it. I didn't go. Neither did you. 0419 started at six."* (or *"…You did."* if the player kept their place).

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

## Prototype 21: bed C-30 says why

From the first blind AI playtest (see [`playtest.md`](playtest.md#blind-ai-review-1-after-prototype-20)): clicking C-30 did nothing, with no feedback, so it read as broken. It is the most obvious "clever" move on the board.

- Bed C-30 is now a button, like the other beds, and it can be reached by keyboard. Selecting it never places anyone and leaves any selected card selected.
- It shows one line beneath the board, and screen readers hear it:
  - **Accepted:** *"Bed C-30 is your reserved place. It cannot be allocated from this board."*
  - **Declined:** *"Bed C-30 is held for the coordinator. It cannot be allocated from this board."*
- Nothing is logged.


## Prototype 22 changes (phase 11)

From the design session after prototype 21 (see [`playtest.md`](playtest.md#design-session-after-prototype-21-engagement)).

### Ellery is listed again (finding 06)

A reviewer read *"R. Ellery notified: no place"* at the end of Stage 1, then found Ellery as applicant 30 on the board, and wondered whether their confirmation had done anything. On the declined path the same happens the other way: Stage 1 said Ellery was offered a place. The briefing's recap now says it, in one line, in place of the current first line:

> **Since your application**
> R. Ellery notified: no place. Listed again for your allocation. *(declined path: "R. Ellery offered a place, then listed again for your allocation.")*
> Intake 15 departure brought forward to {time}.

It is a fact the player has half-seen, stated flatly. *"For your allocation"* hints at the secret (the Service needs a coordinator's hand on every exclusion) without naming it. The declined path's *"Your application was returned to the pool."* moves out of the recap: the briefing's body already says the application was carried forward.

### Messages ask what the buttons answer (finding 11)

The two replies, **[I chose you]** **[I didn't choose you]**, stay: answering about the Item 03 record, with the player's signature on it, is the point. But the two messages that open *"I was told…"* end on a different question, so the buttons did not answer them. They now ask the question first:

| Sender | Recorded as | Message (decided) |
|---|---|---|
| M. Haddad | not placed | "Did you choose J. Okonkwo for Intake 14? That's what I was told. I have two children. Is there room for us in Intake 15?" |
| J. Okonkwo | not placed | "Did you choose M. Haddad? I was told you did. That's fair, M. Haddad has children. Am I on the list for Intake 15?" |

Their lines back are unchanged and still fit (*"I know. I'm asking you now."*). The two *"Thank you for choosing me"* messages are answered by the buttons already; only their time words change (below).

### Time words (finding 08)

The two placed messages say *"Tonight…"*, which is wrong for a player in the morning. Decided:

- M. Haddad, placed: "Thank you for choosing me for Intake 14. My place now says Intake 15, and my two children are not on the transport list. Is that a mistake?"
- J. Okonkwo, placed: "Thank you for choosing me for Intake 14. I've just been moved to Intake 15. I didn't ask to be moved. Is my place still mine?"

Okonkwo's *"I'd still like a bed tonight."* stays: the coach leaves tonight at this point. The greeting keeps following the clock, as now.

### Going back, and Withdraw, before approval (blind AI review, finding 15)

On *Allocation submitted* the only control was *Approve allocation*, and Withdraw had gone at submission; a reviewer *"stopped trying on that board"*. Approving stays the sting, but it becomes a choice the player could have withheld:

- Under *Approve allocation*, a secondary link: **Return to the board**. It takes the player back to the board as they left it. The submission is withdrawn quietly (nothing is logged, nothing is notified) and *Submit allocation* works as before. 0347's move does not repeat in the same attempt.
- **Withdraw** stays visible until the allocation is **approved** (it went at submission). It is the refusal; *Approve* is not the only way on.
- The caption under the button becomes: *"Approved in your name, with your signature. You can return to the board until you approve."*

Whatever the player changes, the board has 29 beds for 30 people: someone is always left over. They can choose who, never whether.

### The record on a phone (finding 20)

The record tray took about 45% of a phone screen while the player chose a bed, and Ellery's note sat in a cramped scrolling box. Reading and placing are separated:

- **Selecting a card** shows the whole record, not capped at 40% and with no inner scroll, so a note can be read in full.
- **Choose a bed ↓** shrinks it to a one-line bar pinned to the bottom: *"Placing R. Ellery · [Show record] · [Deselect]"*. *Show record* expands it again.
- Desktop is unchanged.

## Initials beside each face (prototype 23, phase 12)

*Built in prototype 23.* The design session's main new interaction. The signature pad is the moment players remember; the Stage 2 approval, the stage's sting, was a plain button press after which the **Sign here** tag filled itself. Now, before approving, the player initials beside the face of each person they are leaving over, as a real e-signature form asks for initials beside each clause.

**Where:** *Allocation submitted*, in the **Not placed ({n})** list. Each row: the portrait, the name, and an amber **Initial here** tag, a native button named *"Initial here: {name}"*.

**The first time: drawn by hand.** The first *Initial here* opens a small pad directly under that person's row, like the declaration's pad but smaller:

> *(pad)* Draw your initials · Clear · Type instead
> *(typed: a text field, "Your initials", up to 4 letters)* · Draw instead
> [Adopt and initial] *(disabled until something is drawn or typed)*

- *Adopt and initial* closes the pad and puts the initials beside the face: the tag reads **Initialled** with the initials (an image labelled *"Your initials"*, or the typed letters in the signature's typed style) and *{HH:MM}*.
- **After that, a click.** Every other *Initial here* stamps the same initials at once. The adopted initials are kept for the rest of the game (a *Replay* asks again only for the click).
- Screen readers hear *"Initialled beside {name}."*. On a phone the pad is full width under the row.
- **As built:** the pad is the declaration's pad (same strokes and limits), drawn smaller. Focus moves to the pad's *Type instead* when it opens, so a keyboard player can type their initials; after each initial, focus moves to the next *Initial here*, or to *Approve allocation* once everyone is initialled. Typed initials are kept as typed (up to 4 characters), shown in the signature's typed style.

**Approving needs them.** *Approve allocation* is disabled until everyone under *Not placed* is initialled, described by: *"Initial beside each person not placed to approve."* The tracker's **Sign here** still fills with the player's signature on approval, as now: initials beside each face, signature on the whole.

- Leaving more people over costs one click each. That is the intended weight; nothing caps it.
- *Return to the board* discards the initials of that submission (they belonged to it); the adopted initials stay.
- On approval each portrait turns to an outline as now, and the initials stay beside it.

**Log:** on approval, with the existing lines: *"{names} initialled by Coordinator 0418."* (up to three names, then *"{n} applicants…"*; not bold). Nothing is logged before approval.

**It comes back:**

- **Stage 3, the player's own record:** *Contact with Candidate 0291* adds *"Initialled: no place (Assignment 2)"*, in order, if Ellery was among those initialled in the approved allocation ([`stage-3.md`](stage-3.md#prototype-23-changes-phase-12)).
- **Departure:** the *Not placed* list shows the initials beside each outlined face: *"Initialled by you · {HH:MM}"* ([`stage-4.md`](stage-4.md#prototype-23-changes-phase-12)).

- **Playtest switches** that fill in Stage 2 (`?t=stage3`, `?t=stage4`, `?t=epilogue`) adopt typed initials *T* and initial everyone left over.

**Rules:** it reuses the signature pad and the *Sign here* tag; no new kind of component. No sound. Drawn initials are stored like the signature (strokes), typed ones as text, escaped. The save format changes (adopted initials; who was initialled, when): bump `saveVersion` and `storageKey`. Tests: drawing and typing, keyboard only, Approve disabled until all are initialled, reload in the middle, a phone check, and the two places they come back.

## Muse playtest after prototype 22

From the [Muse playtest](playtest.md#muse-playtest-after-prototype-22). Built in prototype 23.

### Placing by hand without long scrolls

Placing people one by one on the board meant scrolling up to the applicant list and down to the beds for every person. Now:

- **Picking a card** in *Unallocated* moves focus to the first empty bed and brings it into view, as *Choose a bed ↓* already did on a phone. On a phone the record becomes the one-line bar (*"Placing {name} · Show record · Deselect"*), as after *Choose a bed ↓*; *Show record* opens it in full. (Until now a phone showed the whole record first; reading it is now one tap away instead of in the way.) On a desktop the record tray shows as before.
- **After a placement**, if anyone is still unplaced, the next unplaced card (the next in ranking order after the one just placed, or the first) comes back into view and takes focus. So a keyboard player can place everyone with Enter, Enter, Enter.
- A person picked up from a bed and put in another bed keeps focus on that bed: it is a move, not a new placement.
- When Coordinator 0347's move redraws the board, focus stays where it was.
- **On a desktop (1100 px wide or more)** *Unallocated* and *Block C* sit side by side, each in its own column that scrolls on its own, so a placement needs no page scrolling. The record tray stays pinned to the bottom of the screen, a little lower than before so the columns fit above it.
- Unchanged: 30 cards, 29 beds, *Auto-allocate*, *Clear board*, drag-and-drop, and what screen readers hear.

## Phase 14 (planned): the initials outline the face; one line beside each face

*Built in prototype 25.* From a Gemini sketch of the game, reviewed after prototype 24 (see [`playtest.md`](playtest.md#after-prototype-24-geminis-sketch-and-people-who-feel-alive)). Both change *Allocation submitted* only.

**Initialling outlines the face, at once.** Today each portrait in *Not placed* turns to an outline on approval. From phase 14 it turns the moment the player initials beside it: the player's own hand does the outlining, one face at a time. The fade takes about a second (instant under reduced motion). Screen readers hear *"Initialled beside {name}. Outlined."* *Return to the board* restores the portraits with the initials, as before. Approval changes nothing more on the faces.

**One human line beside each face.** Under each name in *Not placed*, the person's own *Additional information*, in their words, in the words face, exactly as on the board's record (for example K. Mbeki: *"Can I bring my mother's chair? It folds."*; R. Ellery: their note, shortened to its last sentence, *"Someone will need to feed the bees."*). People whose *Additional information* is *"—"* show nothing. It is the Muse report's "story recap", placed where it weighs most: beside the face the player is about to initial. The same line comes with them to *Departure*'s *Not placed* list.

**Built in prototype 25**, as above. The line sits under the name, before the *notified: no place* time once approved. Haddad's line is her whole note (two short sentences, and *"Transferred from Intake 14."* before them if she was recorded as placed in Intake 14); every other line is shown whole except Ellery's, which is shortened to its last sentence. The fade is the portrait's own outline drawing fading in over the photo; screen readers hear *"Initialled beside {name}. Outlined."*

## Phase 14 (prototype 25): the board

### Auto-allocate says what it will replace

If the player has placed anyone by hand where the criterion would not, *Auto-allocate* first asks, in the page, in the tools row's place:

> Auto-allocate replaces your {n} placement(s).
> **[Replace them]** [Cancel]

- {n} counts the beds whose occupant differs from the criterion's allocation (a person the player put exactly where the criterion would is not replaced). With nothing to replace, *Auto-allocate* acts at once, as before.
- Opening it moves focus to the question. *Cancel*, or Esc, puts the tools row back with focus on *Auto-allocate*. *Replace them* allocates as before, and focus returns to *Auto-allocate*.
- Nothing is logged by asking.

### Haddad's dependants read as the Service's record

The board's record showed *Dependants listed: 0* beside Haddad's own *"Two dependants. Not yet listed for transport."*, and players read the 0 as a bug. It now says both, as the record would:

> Dependants listed · **0 · two not yet listed**

Only Haddad's record has this. Her note is unchanged.

### Placing on an occupied bed says what happened

A player who picked someone and pressed an occupied bed saw the occupant appear back in *Unallocated*, focused, as if picked up, with no word about it. Now:

- **Someone picked up from a bed and put on an occupied bed swaps with its occupant**: the occupant takes the bed the first person came from. Dragging from bed to bed does the same. Screen readers hear *"{A} placed in C-05. {B} moved to C-02."*
- **Someone from *Unallocated* put on an occupied bed takes it**, and the occupant goes back to *Unallocated*, as before. Their card there now says so in words: a tag *"Returned from C-05"* (like *Moved by Coordinator 0347*), until they are placed again or the page changes. Screen readers hear *"{A} placed in C-05. {B} returned to Unallocated."*, as before.
- Nothing else changes: picking a card, Enter, Enter, Enter, *Clear board*, drag-and-drop to *Unallocated*.

## Phase 14b (planned): people who feel alive

Decided with the owner after prototype 24 (see [`playtest.md`](playtest.md#after-prototype-24-geminis-sketch-and-people-who-feel-alive)). **No API, nothing sent anywhere, nothing random:** every variation comes from what the player did, or from their real clock. All new lines are recorded when they appear, so a reload shows them as they were.

### Silence is noticed

On *Messages*, if a message has been on screen for **40 seconds** without a reply, while the page is visible and the player is still on *Messages*, its sender sends one follow-up. Once per sender per attempt; never after the player has replied; nothing fails, and *Continue* is unaffected.

| Sender | Follow-up |
|---|---|
| M. Haddad | *"Sorry to write again. I just need to know if we're on it."* (text) |
| J. Okonkwo | a **voice note**, 0:03 or so, with its transcript: *"Are you still there? … It's alright. I'll wait."* (see [Voice notes](#voice-notes)) |

**Typing that stops and starts.** Before a line back to *"I didn't choose you"*, the sender's *"{name} is typing…"* shows for about a second, stops for about a second, then starts again before the line arrives. Nowhere else, so it reads as hesitation, not a pattern. Dots still under reduced motion.

### They remember, and they know each other

- **The second sender mentions the first.** Whoever writes second adds one sentence at the end: M. Haddad *"I think J. Okonkwo wrote to you too."*; J. Okonkwo *"M. Haddad's written to you as well, I think."*
- **They know how long the player took.** The sender recorded as *not placed* adds one sentence, from the player's Item 03 response time (already recorded): under 5 seconds, *"Item 03 says you decided in {n} seconds."*; over 20 seconds, *"Item 03 says you took {n} seconds to decide."*; otherwise nothing. Nothing explains how they can see it.
- **The clock.** The first message of the evening opens with *"Sorry to write so late."* between 00:00 and 04:59, *"Sorry to write so early."* between 05:00 and 08:59, local time; otherwise nothing.
- **Haddad's names on every path.** Since her voice note names Sami and Leila on every path, her line back *"Then please choose us again. Their names are Sami and Leila."* becomes *"Then please choose us again. All three of us."*
- **K. Mbeki writes once,** only if the player initialled beside Mbeki in the approved allocation: under Mbeki's outlined face, a minute after approval or when the player next looks at the list, *"Message from K. Mbeki · {HH:MM}: “I can leave the chair.”"* Not logged. It never says what happens next.

### Things happen off-stage, because of the player

- **Haddad's transport list.** If the player told M. Haddad *"I chose you"* and placed M. Haddad in the approved allocation, the log adds at the start of Assignment 3: *"M. Haddad: transport list updated · Sami, Leila added."* Otherwise nothing. Never anything about people without a place.
- **Online, then last seen.** In *Messages*, each sender's name shows *Online* while their conversation is open, and *Last seen {HH:MM}* once the player has moved on. Nothing more.

### Voice notes

Two short recordings, the second and third people (after Ellery and 0347) whose voices are heard. Rules as for 0347's voice note ([`sound.md`](sound.md#more-voice-sparingly-built-in-prototype-23)): a native audio player, never autoplayed, plays only on Play, playable with game sound off, `preload="metadata"`, transcript always visible, the caption *"Plays at your device's volume, even with game sound off."*, Play recorded silently.

| Who | Where | Transcript | File |
|---|---|---|---|
| M. Haddad | Attached to her first message, on every path | *"It's Haddad. My children are Sami and Leila. They're seven and four. Please check the list."* | `public/sound/voice-haddad.mp3` |
| J. Okonkwo | His silence follow-up (above) | *"Are you still there? … It's alright. I'll wait."* | `public/sound/voice-okonkwo.mp3` |

Recordings: [`asset-prompts.md`](asset-prompts.md#8-haddads-and-okonkwos-voice-notes-planned-phase-14b). If they are not in the repository when phase 14b is built, build everything else, show the transcripts without a player, and list the voice notes as waiting on assets.

## Phase 14b implementation notes (prototype 27)

The wording and rules above apply. Visible, unanswered time is accumulated per sender and saved; hidden-tab and closed-tab time does not count. Follow-ups are recorded once, with a typing indicator just before arrival. Replies to **I didn't choose you** type for one second, pause one second, then type once more before arriving. Continue can deliver pending lines immediately and always remains available. A completed exchange shows **Last seen {HH:MM}**. The next view of a completed allocation also preserves the senders' last-seen times.

Recordings are not yet accessible: branch voice-notes-raw is absent. The owner's supplied generation transcript names Lucy (voice ID k3aBLZ4CYlclaAsNbEhg) and Ollie (eOI2ur2q3RYLvOJKFn3s), with Haddad take 2 and Okonkwo take 3 preferred. Generation IDs alone do not provide downloadable audio. Until actual files arrive, show the exact transcripts without audio controls; do not synthesise replacements.

## Prototype 28

The Service supplies a proposed list in filing order, with C-30 held separately. The screen identifies the player's requested criterion and the basis actually used. Review the person without a place, preview a named exchange, then apply or undo it. The full manual board remains available. Haddad can see a dispute attached to Item 03. Approval uses the mark from the declaration beside each person left out.
