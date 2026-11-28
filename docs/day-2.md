# Day 2 — Orientation (prototype 09)

Contains spoilers. This document fixes Day 2's player-facing wording and logic so they can be reviewed separately from the code. The story lives in [`story-bible.md`](story-bible.md); Day 1 wording is in [`opening-sequence.md`](opening-sequence.md).

**Iteration question:** once the player is *doing the job*, does the allocation board make them feel the weight of the last card, and does the log entry they did not make land as the day's sting?

## The day framework

- **Save.** One save holds every day. The event log keeps everything from Day 1 on. Old (prototype 08) saves start fresh.
- **Unlock.** Day 2 opens at **09:00 local time on the calendar day after Day 1 ended** (the ranking confirmed, or the offer declined).
- **Next shift panel.** It replaces *"Day 2 is not yet available in this build."* at the bottom of both Day 1 endings:

  > **Next shift**
  > Assignment 2 · Intake 15 orientation
  > Starts {Sat 29 Nov} at 09:00 (your time).
  > [Request early shift]

  From 09:00 the button reads **Begin Assignment 2 →** instead. The page updates itself at 09:00 if it is left open.
- **Request early shift** starts Day 2 at once. The log notes it: *"Early shift requested. Noted."*
- **Replay.** The end of Day 2 offers *Replay Day 2 from its start*. Day 1 is kept. The log keeps the earlier attempt: *"Assignment 2 restarted. Previous allocation kept."* *Start a new application* is still offered and clears everything.
- **Playtest switches.**
  - `?t=day2` opens Day 2 straight away (the briefing), and shows *Begin Assignment 2* on any Day 1 ending. With no finished Day 1 in this browser, it first fills one in (Item 01: M. Haddad, offer accepted, ranking confirmed, criterion *Order of application*, signed *Test*).
  - `?t=day2-declined` does the same with the offer declined.
- **Withdraw** stays in the sidebar on every Day 2 screen until the allocation is submitted.
- **The feed** is titled *Coordinator log* from Day 2, on both paths.

## Paths

Both Day 1 endings lead to the same board: **30 applicant cards and 29 beds.**

- **Accepted:** one place in Intake 15 is reserved for the player. Bed C-30 reads *Reserved · Candidate 0418 · {name} (you)* (*· You* with no name).
- **Declined:** the player was carried forward to Intake 16 and has been asked to assist. One place is still *held for the coordinator*, so there are again only 29 beds, and R. Ellery's place from Day 1 has quietly gone. Bed C-30 reads *Held for the coordinator*.

The Intake 15 list now includes **M. Haddad** and **J. Okonkwo** (in place of G. Whitlock and I. Szabo, who were never shown on Day 1). R. Ellery is still last.

## Sequence and wording

### 1. Briefing

> Assignment 2 / Briefing
> **Intake 15 orientation**
> Good morning, {name}. *(afternoon / evening by local time; no name: "Good morning.")*

- **Accepted:** *"Your coordinator status is active. Today you will allocate beds for Intake 15."*
- **Declined:** *"Your application has been carried forward to Intake 16 (position 34 of 34). While you wait, you have been asked to assist with Intake 15."*

| Field | Value |
|---|---|
| Places | 30 · 1 reserved for you *(declined: 1 held for the coordinator)* |
| Beds to allocate | 29 |
| Applicants | 30 |
| Criterion | {criterion} (your Item 02) |

**Photo:** the registration hall. Caption: *Registration hall, prepared for Intake 15.*
Alt text: *"An empty registration hall: folding tables, a queue barrier and rows of grey plastic chairs. One chair has been knocked out of line."*

> **Today**
> 1. Read applicant messages.
> 2. Check the transport timetable.
> 3. Allocate beds.
> [Begin →]

Log: *"Assignment 2 started · Intake 15."*

### 2. Messages

> Assignment 2 / Messages
> **Messages**
> Three applicants have written to the Intake 15 coordinator.

Each message is a closed disclosure showing the sender's portrait and name. Opening one shows the message and, beneath it:

> *Reply sent on your behalf · {HH:MM}:* "Your enquiry has been noted."

Log: *"{Sender}: reply sent on your behalf."* Messages still unopened when the player continues are replied to anyway, and logged the same way.

The person **recorded** as given the Intake 14 place (not necessarily the one the player chose) writes first.

| Sender | When recorded as placed in Intake 14 | When recorded as not placed |
|---|---|---|
| **M. Haddad** | "Thank you for choosing me for Intake 14. This morning my place says Intake 15, and my two children are not on the transport list. Is that a mistake?" | "I was told you chose J. Okonkwo for Intake 14. I understand. I have two children. Is there room for us in Intake 15?" |
| **J. Okonkwo** | "Thank you for choosing me for Intake 14. I've been moved to Intake 15. I didn't ask to be moved. Is my place still mine?" | "I was told you chose M. Haddad. That's fair, M. Haddad has children. Am I on the list for Intake 15?" |
| **K. Mbeki** | "Is it one bag each? Nobody has said what to bring, or for how long." | |

The player who chose Haddad is thanked by Okonkwo, and told by Haddad that they chose Okonkwo.

[Continue →]

### 3. Transport timetable (the reveal)

> Assignment 2 / Timetable
> **Transport timetable**
> Places are seats. Each applicant offered a place travels with their intake. Listed dependants travel with the applicant.

**Photo:** the coach. Caption: *Departure point, Northgate services.*
Alt text: *"A white coach waiting in an empty car park at dawn, its engine running. The destination board is blank."*

| Intake | Assembly | Departure | Seats | Status |
|---|---|---|---|---|
| 13 | Registration hall, 04:30 | {Day 1 − 7 days}, 05:40 | 30 | Departed |
| 14 | Registration hall, 04:30 | Today, 05:40 | 30 | Departed · 29 boarded |
| 15 | Registration hall, 04:30 | **{Day 1 + 3 days}, 05:40** | 30 | Boarding list pending allocation |
| 16 | To be confirmed | To be confirmed | 30 | Applications open |

Dates are real local dates (*"Mon 1 Dec"*). Intake 14's empty seat is the person who was moved to Intake 15.

> Places cannot be transferred after departure.
> [Continue to allocation →]

**Hidden column.** The table has a hidden last column, *Manifest note*. Intake 13's cell holds the Day 2 fragment of Mara's number: **01**. It is not shown or read out; it exists only in the page source.

### 4. Bed allocation (the board)

> Assignment 2 / Allocation
> **Bed allocation**

**Photo:** the corridor. Caption: *Accommodation on arrival · Block C.*
Alt text: *"A long corridor of identical closed doors under fluorescent lights."*

> Place each applicant in a bed: select an applicant, then a bed. You can also drag them.
> [Auto-allocate by criterion: {criterion}] [Clear board]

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
- **Auto-allocate** fills C-01 to C-29 in ranking order. The one card left is R. Ellery's. Log: *"Beds allocated by criterion: {criterion}."*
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
- *Applied to Intake 15:* "29 beds allocated by criterion: {criterion}." · *(outlined portrait)* "R. Ellery notified: no place."
- *Responses are recorded as applied.*
- *Approved by:* the player's signature.

Whatever the player placed, the recorded allocation is the criterion's, and R. Ellery is the one left over. Reloading during the four seconds still completes the approval.

Then:

- **Accepted:** *"Assignment 3 begins tomorrow at 09:00 (your time). Intake 15 departs {Mon 1 Dec} at 05:40."*
- **Declined:** *"You have been asked to assist again tomorrow at 09:00 (your time). Intake 15 departs {Mon 1 Dec} at 05:40."*
- *Day 3 is not yet available in this build.* · Replay Day 2 from its start · Start a new application

## Sidebar on Day 2

- Steps: *Briefing · Messages · Timetable · Allocation*.
- Progress: *Beds allocated {n} / 29*.
- *Coordinator log* (the feed), and *Withdraw application* until submission.

## Playtest notes

- Do players read the records, and do they find Ellery's note before or after pressing Auto-allocate?
- Who do they leave out when allocating by hand, and why?
- Does the timetable land as "places mean leaving"?
- Does *"approved allocation (auto)"* read as a betrayal or as a bug? It must read as deliberate.
- Do players who chose Haddad on Day 1 notice Okonkwo thanking them?
