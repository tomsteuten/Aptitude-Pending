# Stage 2 — Orientation (prototype 10)

Contains spoilers. This document fixes Stage 2's player-facing wording and logic so they can be reviewed separately from the code. The story lives in [`story-bible.md`](story-bible.md); Stage 1 (Day 1, the application) wording is in [`opening-sequence.md`](opening-sequence.md).

Prototype 10 replaces prototype 09's "Day 2, tomorrow at 09:00". The game is now **one evening**: Stage 2 follows Stage 1 straight away, in the same sitting.

**Iteration question:** once the player is *doing the job*, does the allocation board make them feel the weight of the last card, and does seeing their own allocation beside the recorded one, signed with their name, land as the stage's sting?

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

[Continue →]

**Nobody skips the messages (prototype 15).** Pressing *Continue* while someone is still typing delivers both messages at once (each with its *Seen* time), moves focus to the first, and says *"Both messages have arrived."* The next press continues. Replies stay optional.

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
- **Submit allocation** is always available. Caption: *"Empty beds are filled by criterion when the allocation is submitted."*

**Additional information** (applicants' own words; others show *—*):

| Applicant | Additional information |
|---|---|
| A. Moreau | Ground floor if possible. |
| M. Haddad | Two dependants. Not yet listed for transport. *(If recorded as placed in Intake 14, prefixed: "Transferred from Intake 14.")* |
| J. Okonkwo | *(If recorded as placed in Intake 14:)* Transferred from Intake 14. |
| D. Okafor | Travelling with my brother (listed separately). |
| K. Mbeki | Can I bring my mother's chair? It folds. |
| R. Ellery | 0418, it's Ellery. They put me last, so you'd find this last. Don't press Auto-allocate. It signs it as you. In Intake 13 the one left over was my sister. |

### 5. Allocation submitted (the sting)

> Assignment 2 / Submitted
> **Allocation submitted**

| Field | Value |
|---|---|
| Intake | 15 |
| Submitted | {HH:MM} · Coordinator 0418 |
| Approval | Pending |

Four seconds later, without highlight, the log adds **"Coordinator 0418 approved allocation (auto)."** and the page updates:

- *Approval:* **Approved (auto) · Coordinator 0418**
- A side-by-side table, one row per bed, captioned *"Intake 15 · Block C"*:

  | Bed | Your allocation | Recorded allocation |
  |---|---|---|
  | C-01 | {who the player placed, or *Empty*} | {the criterion's} |
  | … | | |
  | Not placed | {the player's leftovers, or —} | *(outlined portrait)* R. Ellery |

  Since prototype 15 the table says who changed what:

  - A bed the player filled that was recorded differently: their choice struck through, and *"Changed"* (in text, not only colour).
  - A bed the player left empty: *Empty* (not struck through), and *"Filled by criterion"*.

  The line above the table leads with the specific overruling, then counts:

  - If the player placed R. Ellery: **"Your placement of R. Ellery in {bed} was not recorded."**
  - *"{n} of your other placements recorded differently."* (left out when none)
  - *"{e} empty beds filled by criterion."* (left out when none)
  - *"Recorded as submitted."* when nothing differs.
- *Responses are recorded as applied.*
- *Approved by:* the player's signature.
- **[Acknowledge]**

Whatever the player placed, the recorded allocation is the criterion's, and R. Ellery is the one left over. Reloading during the four seconds still completes the approval.

**Acknowledge** is the only way on. It is replaced by *"Acknowledged · {HH:MM} · Coordinator 0418"*, logs *"Recorded allocation acknowledged."*, and completes the stage:

> Intake 15 departure: 23:40 → 22:55

- **Accepted:** *"Assignment 3 begins now."*
- **Declined:** *"You have been asked to assist with Assignment 3 now."*
- Since prototype 17: a panel *Assignment 3 begins now · Night shift · [Begin Assignment 3 →]* (see [`stage-3.md`](stage-3.md)) · Replay Assignment 2 from its start · Start a new application

## Prototype 13: sound

What Stage 2 sounds like (full rules in [`sound.md`](sound.md)):

- **Messages:** quiet distant typing while *"{name} is typing…"* is on screen; it stops when the message arrives.
- **The board:** a soft presence chime when Coordinator 0347's *"viewing"* chip appears.
- **Submit:** the printer.
- **Approved (auto):** the hum **cuts to silence**, then, a beat later, the stamp. The office stays silent for the rest of the attempt (until *Replay* or the next stage).
- **The departure card:** the split-flap clack.

## Prototype 12: the clarity pass

- **Since your application.** The briefing opens with a two-line recap of facts the player has already seen, in the Service's voice:
  > **Since your application**
  > R. Ellery notified: no place. *(declined path: "Your application was returned to the pool.")*
  > Intake 15 departure brought forward to {time}.
- **The departure move** after *Acknowledge* is its own card in the click path, before *"Assignment 3 begins now"* (wording in [`ui.md`](ui.md#departure)).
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

- *Approval* becomes an approval tracker: *Submitted · {HH:MM}* → *Under review* (1.5 seconds) → *Approved* (4 seconds), with *"Reviewer: Coordinator 0418 (auto)"* beside a **Signed** tag already filled with the player's signature.
- While pending: *"Coordinator 0347 is viewing this allocation"* and skeleton rows where the result will be.
- On approval: the toast **"Your allocation was approved."** · *Intake 15 · Approved (auto) · Coordinator 0418*; *Coordinators online* drops to *1 · you*; the chip goes.
- If any bed differs, a banner: *"This record was updated by Coordinator 0418 (auto). View changes"*. The dialog lists each changed bed (~~yours~~ → recorded) and the version history: *3 versions · You · 0347 · auto*.
- *Your allocation* beside *Recorded allocation* plays the strikethrough: the beds that differ are struck through in *Your allocation*, then the recorded column fades in.

### Presence

*Coordinators online: 2* from the start of Assignment 2; *1 · you* from the approval.

## Epilogue

> Phase 8 (the pivot) changes this stage's sting: the recorded allocation becomes the player's own, approved in their name. See the bible.

An **ending** in this build is the acknowledged end of the last built stage (Stage 3 since prototype 14), or a withdrawal. (Stage 5's endings replace the first when they are built.)

Returning **from 09:00 on the morning after** (the first 05:40 after the ending, then 09:00 that day) shows what happened overnight, once, before the ending:

> Candidate 0418 / Overnight
> **Overnight**
> Intake 15 departed at 05:40 · {Sun 30 Nov}. It was held for the boarding list. 29 boarded.
> Candidate 0419 started the assessment at 06:12.
> *(Ellery's portrait)* **Message from R. Ellery (0291)**
>   - after the last built stage: "I wasn't on it. Neither were you. 0419 started at six."
>   - after withdrawing: "They gave me your place. I didn't go. 0419 started at six."
> [View your application]

Log: **"Intake 15 departed 05:40 · 29 boarded."** · *"Candidate 0419: assessment started."*

Afterwards the header reads *"Intake 15 departed 05:40"*, and a withdrawn application can no longer be resumed.

## The log

Only lines that matter are logged in Stage 2, and the key ones are set in bold: departure changes, *approved allocation (auto)*, *notified: no place*, and the overnight departure.

Cut from prototype 09: K. Mbeki's message, replies sent on the player's behalf, *"Early shift requested"*, *"Allocation submitted: Intake 15."*, and *"Beds allocated by criterion"* when Auto-allocate is pressed.

## Sidebar in Stage 2

- Steps: *Briefing · Messages · Timetable · Allocation*.
- Progress: *Beds allocated {n} / 29*.
- *Intake 15 departure*, then the *Coordinator log*, and *Withdraw application* until submission.

## Playtest notes

- Does the departure time create pressure without reading as a timer? Does anyone check the clock?
- Do players reply "I chose you" truthfully, and does the quoted record make the swap land?
- Do players read the records, and do they find Ellery's note before or after pressing Auto-allocate?
- Does the side-by-side table read as a betrayal or as a bug? It must read as deliberate.
- Does anyone come back the next morning?
