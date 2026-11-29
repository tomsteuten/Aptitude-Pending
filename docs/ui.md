# The portal's interface (prototype 11)

Contains spoilers. This document fixes the wording and rules of the portal's interface, the parts every stage shares: notifications, presence, approvals, the departure board, tracked changes, strikethroughs, chat, signing and attachments. Stage-specific uses are in [`opening-sequence.md`](opening-sequence.md) (Stage 1) and [`stage-2.md`](stage-2.md). The story is in [`story-bible.md`](story-bible.md).

**The aim.** The portal is a credible, modern HR system, the kind people use at work: friendly, polished, live. Nothing is broken. The system works as designed, and the player did it. The interface makes the quiet changes noticeable; it never makes them loud.

**Never:** neon, 3D, parallax, particles, flicker, jitter, distortion, or anything that could read as a bug. The one exception is the Unapplied ending's frozen submission (see [The one glitch](#the-one-glitch)).

## Rules for every component

- **Driven by the event log.** Nothing is random. Every change comes from a recorded event, and timed changes are derived from event timestamps, so a reload shows the same result.
- **Text for everything.** Every graphic and every animated change has a text equivalent. Nothing is carried by motion, colour or sound alone.
- **Polite live regions** announce toasts, presence changes and moves.
- **Reduced motion.** Under `prefers-reduced-motion` every animation is replaced by its end state (highlights stay, motion goes).
- **The Service never says "I"** and never types. Only people type.

## Look

- **Typeface:** Inter (variable), shipped with the game. Georgia stays only where it marks a person's own words: comments, messages, *Additional information*.
- **Palette:** the green brand mark, refined; soft-bordered cards with light shadows; amber only for things that need the player (Sign here, changed values).
- Controls are at least 44 px tall. It works at 390 × 844 with no sideways scroll.

## Header

> **ap** APTITUDE PENDING · Candidate portal · Candidate 0418 · *(departure board)* · *(bell)* · Sound: off

On a phone the header keeps the brand mark, the departure time, the bell and the sound toggle.

### Departure board

| State | Desktop | Phone |
|---|---|---|
| Before departure | Intake 15 · Departs **22:55** | **22:55** |
| Time passed, allocation not final | Intake 15 · Departs **22:55** · held | **22:55** · held |
| After the epilogue | Intake 15 · Departed **05:40** | **05:40** |

A departure on another calendar day shows its date, as in the sidebar (*"Sun 30 Nov, 00:20"*). The phone layout keeps the full wording for screen readers.

When the departure moves earlier while the player is watching, each changed digit flips over (split-flap, about 300 ms per digit, left to right) and the board is highlighted briefly. Under reduced motion the time changes at once, with the highlight only. The sidebar keeps its own *Intake 15 departure* line and the log keeps *"Intake 15 departure: 23:40 → 22:55"*.

## Notifications

### Bell

- A bell in the header with the unread count: button name *"Notifications, 2 unread"* (*"Notifications"* when none are unread). The count is a small badge; the number is also in the button's name.
- Opening it shows a panel titled **Notifications**, newest first. Each item: title, one line, and the time. Unread items are marked *Unread* (text, not only a dot).
- Opening the panel marks everything read. Esc or the bell closes it; focus returns to the bell.
- Empty: *"No notifications yet."*

### Toasts

- A sting arrives as a toast in the corner (bottom right; full width above the bottom edge on a phone).
- It stays about 6 seconds, pauses while it is hovered or focused, and has a close button (*"Dismiss notification"*). Closing it marks it read; letting it time out leaves it unread in the bell.
- Each toast is announced through a polite live region: *"{title}. {line}"*.
- Toasts appear only when the event happens. A reload never replays them, but the bell keeps them, with their read state.

### What notifies

Only stings and direct messages. Everything else stays in the sidebar log.

| Event | Title | Line | Toast |
|---|---|---|---|
| Item 01 applied | Response recorded | Item 01 was applied to Intake 14. | Yes |
| Item 04 applied | Response recorded | Item 04 was applied to Intake 15. | Yes |
| Stage 1 ends | Message from R. Ellery (0291) | They'll ask you about me next. | No (shown on the page; listed read) |
| Stage 2 message delivered | Message from {M. Haddad / J. Okonkwo} | Intake 15 applicant | No (delivered while open; listed read) |
| Stage 2 approved | Your allocation was approved. | Intake 15 · Approved (auto) · Coordinator 0418 | Yes |
| Epilogue | Message from R. Ellery (0291) | {Ellery's epilogue line} | No (shown on the page; listed read) |

## The log

The sidebar's log stays the full history. It shows the latest six entries; older ones are behind *"Show {n} earlier entries"* (a native disclosure). Key lines (departure changes, *notified: no place*, *approved allocation (auto)*, *moved R. Ellery to Unallocated*) are bold with a marker in the margin. On a phone it shows the latest entry.

## Presence

### Coordinators online

A small line in the sidebar, under the departure:

> ● Coordinators online: 3

| When | Count |
|---|---|
| Stage 1 | 3 |
| From the start of Assignment 2 | 2 |
| From the approval of the Stage 2 allocation | 1 · you |

A change while the player is watching is announced: *"Coordinators online: 2."* Nobody explains who left.

### Viewing

A Google-Docs-style chip: a round avatar marked *47* and the words, beside the record's heading.

| Where | Words |
|---|---|
| Item 01's receipt (Stage 1) | Coordinator 0347 is viewing this record |
| The allocation board | Coordinator 0347 is viewing this board |
| R. Ellery's record in the board's tray | Coordinator 0347 is viewing this record |
| The submitted allocation, until it is approved | Coordinator 0347 is viewing this allocation |

0347 is the coordinator who accepted and has since been allocated. Never explain the chip. It goes when the online count drops to 1.

## Approval tracker

A row of three steps, used wherever something is approved without the player approving it (in this build: the Stage 2 allocation).

> **Approval**
> Submitted · {HH:MM} → Under review → Approved
> Reviewer: Coordinator 0418 (auto) *(Signed tag with the player's signature)*

- *Submitted* is done on submission. *Under review* follows 1.5 seconds later, *Approved* 4 seconds after submission, on its own. The current step is marked in text (*"Current step"*, for screen readers) as well as colour.
- Before approval the reviewer reads *"Reviewer: assigning…"*. After it: *"Coordinator 0418 (auto)"* (the player's own number) beside a filled **Signed** tag with the player's signature.
- While it waits, the result area shows skeleton rows (hidden from screen readers, which hear *"Awaiting approval."*).
- A reload at any moment shows the step the timestamps call for.

## Tracked changes

When the system changes something the player made or saw:

- the old value is struck through and the new value is highlighted; the highlight fades over about 3 seconds;
- the changed item carries a badge: *"Updated just now"* (after a minute, *"Updated {HH:MM}"*).

Screen readers hear the old value with *"(removed)"* and the badge text.

### Banner on the player's own records

> This record was updated by {who}. **View changes**

*View changes* opens a dialog, **Changes to your record**, with the before and after of each changed value and the version history. Close with *Close* or Esc.

### Version history

> 3 versions · You · 0347 · auto

A disclosure that lists the versions, newest first: *"Version {n} · {who} · {what} · {HH:MM}"*. The player's own number on a version they did not make is the point; it is never explained.

| Record | Versions |
|---|---|
| Item 01's receipt | 2 versions · You · auto: *Version 2 · Coordinator 0418 (auto) · Recorded: {recorded}* / *Version 1 · You · Selected: {selected}* |
| Stage 2 allocation | 3 versions · You · 0347 · auto: *Version 3 · Coordinator 0418 (auto) · Approved* / *Version 2 · Coordinator 0347 · Reviewed* / *Version 1 · You · Submitted* |

## Strikethrough (stings only)

Used on Item 01's receipt, Item 04's tile receipt, the Stage 2 *"Your allocation"* beside *"Recorded allocation"*, and the messages that quote the Item 01 record.

1. It starts when the element is on screen, after a 500 ms pause.
2. A straight, even line is drawn across the old value over about 500 ms.
3. Then the recorded value fades in.

It plays once per sting; a reload or a return shows the finished state. Under reduced motion it is instant. `<del>`/`<ins>` and the hidden *"(not recorded)"* stay. The Service's lines are ruler-straight; hand-drawn red pen is only ever Ellery's.

## Chat

- Before an applicant's message appears, the conversation shows *"{name} is typing…"* for 1–2 seconds (Haddad 1.6 s, then Okonkwo 1.2 s after the first appears). The dots are still under reduced motion.
- When a message appears on screen it is read, and the applicant sees that: *"Seen {HH:MM}"* under it.
- The player's reply shows *"Seen {HH:MM}"* timed from when they first pointed at or focused a reply button: seen before they had finished. Then, as before, *"Reply recorded · {HH:MM}: “Your enquiry has been noted.”"*
- Typing indicators are for people only. The Service never types.

## Signing

Small amber **Sign here** tags mark where a signature is required (the declaration on About you). Once signed, the tag reads **Signed**.

In Stage 2 the approval tracker shows a tag that is already filled with the player's signature, where they never signed.

## Attachments

Site photographs are attachments: a thumbnail button labelled, for example, *"Site record · Registration hall · uploaded by Facilities"*. It opens a dialog (native `<dialog>`, focus kept inside, Esc closes) with the photograph, its caption and its alt text, and a *Close* button. Focus returns to the thumbnail.

| Where | Label |
|---|---|
| Briefing | Site record · Registration hall · uploaded by Facilities |
| Timetable | Site record · Departure point · uploaded by Transport |
| Allocation | Site record · Block C · uploaded by Accommodation |

## Empty states and loading

- Bell: *"No notifications yet."*
- Unallocated, when everyone has a bed: *"Everyone has a bed."*
- The record tray before a selection: *"Select an applicant to see their record."*
- Skeleton placeholders only where content loads: the Stage 2 result while the approval is pending.

## The one glitch

Only the **Unapplied** ending (Stage 5: the player submits a tile they drew themselves) may look broken, once:

- its submission shows a progress bar that freezes and a spinner that never resolves, for about 2 seconds;
- then *"Response could not be applied."*;
- under reduced motion, a static frozen bar.

That ending is not built yet; this is written into the bible and the roadmap for Phase 7. No other glitch, flicker, jitter or distortion anywhere.
