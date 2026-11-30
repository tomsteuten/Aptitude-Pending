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

## Clarity first (prototype 12)

Playtesters felt the game's confusion as frustration ("I must have missed something") rather than unease. So:

- **The interface explains itself; only the story withholds.** Every control, number and label says what it is in words. At most one open question per stage is deliberately left unexplained (see the bible).
- **One new thing per screen, and point at it.** A change the player should notice is announced in the click path, not only in the chrome.
- **Less on screen at once.** Each piece of information appears in one place.

## Header

> **ap** APTITUDE PENDING · Candidate 0418 · *(departure)* · *(bell)* · *(sound)*

- The departure is shown **only here** (not in the sidebar). The log keeps its history.
- Sound is an icon button (*"Sound off"* / *"Sound on"* as its name). It is **on by default** from *Start application* (prototype 13); the button turns it off, and an "off" choice is remembered and always respected. On first start one toast says so: *"Sound is on. You can turn it off at any time."*, with a *Turn sound off* button inside it. What plays, and when: [`sound.md`](sound.md).
- On a phone the header keeps the brand mark, the departure and the bell; the sound button moves into **Details**.

### Departure

A labelled pill with a small coach icon. No clock-style digit tiles: it must never read as the current time.

| State | Desktop | Phone |
|---|---|---|
| Before departure | Intake 15 coach departs **22:55** | Departs **22:55** |
| Just brought forward (until the next stage begins) | Intake 15 coach departs ~~23:40~~ **22:55** · brought forward | Departs ~~23:40~~ **22:55** |
| Time passed, allocation not final | Intake 15 coach departs **22:55** · held for the boarding list *(with the struck old time while just brought forward)* | Departs **22:55** · held *(no struck old time, so it fits)* |
| After the epilogue | Intake 15 departed **05:40** | Departed **05:40** |

- A departure on another calendar day shows its date (*"Sun 30 Nov, 00:20"*).
- **A move is shown as a change.** The old time is struck through and the new one fades in, like a sting (straight line, about 500 ms, then the fade; instant under reduced motion). The struck old time and *"brought forward"* stay until the next stage begins, so a player who looks up later still sees that it moved.
- **A move is announced in the click path.** At the end of each stage, before *"Assignment N begins now"*, a card the player continues past:

  > **Intake 15's departure has been brought forward.**
  > ~~23:40~~ → **22:55**
  > [Continue]

  A move after time away is shown in the note at the top of the page on return (*"Away 2 hours. Departure did not wait. Intake 15 departure: 22:55 → 22:15."*), and in the header as above.
- The log keeps *"Intake 15 departure: 23:40 → 22:55"* (bold).
- Screen readers hear the whole pill: *"Intake 15 coach departs 22:55, brought forward from 23:40."*

### Since your last assignment

Each stage's briefing (from Stage 2) opens with a recap of at most two facts the player has already seen, so nobody feels they missed something:

> **Since your application**
> R. Ellery notified: no place.
> Intake 15 departure brought forward to 23:40.

Later stages use **Since your last assignment**.

## Phones: the status row and Details

On a phone the sidebar's stack (steps, progress, online count, log, sound) is replaced by one status row above the page:

> Assignment 2 · Allocation · 12 / 29 [Details]

- **Details** is a native disclosure button. It opens the steps, *Coordinators online*, the log (latest entries, with *"Show {n} earlier entries"*), and the sound button.
- **Withdraw application stays visible** as a small link under the status row on every screen where it is available. It is one of the endings, so it is never hidden.
- The desktop sidebar is unchanged apart from losing the departure line.

## Footer

The footer is removed: no *"Fictional assessment · Runs entirely in your browser; nothing is sent anywhere"*, no save line. What remains is a small build stamp at the very bottom (*"Prototype 12 · {commit}"*), for playtest reports. If browser storage is unavailable, the page says so where it matters: *"Browser storage unavailable · keep this tab open"*, at the top of the page. Nothing is sent anywhere, and that stays true; the page simply no longer says it.

## Notifications

### Bell

- A bell in the header with the unread count: button name *"Notifications, 2 unread"* (*"Notifications"* when none are unread). The count is a small badge; the number is also in the button's name.
- Opening it shows a panel titled **Notifications**, newest first. Each item: title, one line, and the time. Unread items are marked *Unread* (text, not only a dot).
- **A notification is read once the player has seen what it refers to:** a sting's toast is read as soon as its page has been shown; opening the panel marks everything read. The count only ever means "something you have not seen". (Playtest switches that fill in earlier stages leave nothing unread.)
- Esc or the bell closes the panel; focus returns to the bell.
- Empty: *"No notifications yet."*

### Toasts

- A sting arrives as a toast in the corner (bottom right; full width above the bottom edge on a phone).
- It stays about 6 seconds, pauses while it is hovered or focused, and has a close button (*"Dismiss notification"*).
- Each toast is announced through a polite live region: *"{title}. {line}"*.
- Toasts appear only when the event happens. A reload never replays them; the bell keeps them.
- A toast plays the *notice* chime when sound is on (see [`sound.md`](sound.md)). The first-start sound toast is the only toast not kept in the bell.

### What notifies

Only stings and direct messages. Everything else stays in the log.

| Event | Title | Line | Toast |
|---|---|---|---|
| Item 03 applied | Response recorded | Item 03 was applied to Intake 14. | Yes |
| Item 08 applied | Response recorded | Item 08 was applied to Intake 15. | Yes |
| Stage 1 ends | Message from R. Ellery (0291) | They'll ask you about me next. | No (shown on the page; listed read) |
| Stage 2 message delivered | Message from {M. Haddad / J. Okonkwo} | Intake 15 applicant | No (delivered while open; listed read) |
| Stage 2 approved | Your allocation was approved. | Intake 15 · Approved (auto) · Coordinator 0418 | Yes |
| Stage 3 ends (after the departure card) | Message from Coordinator 0347 | It's fine here. You'll see. Accept. | No (shown on the page; listed read) |
| Stage 4 voicemail arrives | Missed call · R. Ellery (0291) | Voicemail · 0:19 | No (shown on the page; listed read) |
| Stage 4 review | Your record was updated. | Coordinator reservation: under review. *(declined: "Application: under review.")* | Yes |
| Epilogue | Message from R. Ellery (0291) | {Ellery's epilogue line} | No (shown on the page; listed read) |

## The log

The log stays the full history. On desktop it is in the sidebar and shows the latest six entries; older ones are behind *"Show {n} earlier entries"* (a native disclosure). On a phone it is inside **Details**. Key lines (departure changes, *notified: no place*, *approved allocation (auto)*, *moved R. Ellery to Unallocated*) are bold with a marker in the margin.

## Presence

### Coordinators online

A small line in the sidebar (on a phone, inside **Details**):

> ● Coordinators online: 3

| When | Count |
|---|---|
| Stage 1 | 3 |
| From the start of Assignment 2 | 2 |
| From the approval of the Stage 2 allocation, and through Stages 3 and 4 | 1 · you |

A change while the player is watching is announced: *"Coordinators online: 2."* Nobody explains who left.

### Viewing

A Google-Docs-style chip: a round avatar marked *47* and the words, beside the record's heading. It appears **only at its meaningful moments**, so it never becomes wallpaper:

| Where | Words |
|---|---|
| Item 03's receipt (Stage 1) | Coordinator 0347 is viewing this record |
| R. Ellery's record in the board's tray | Coordinator 0347 is viewing this record |
| The allocation board, from the moment R. Ellery is placed in a bed until 0347's move | Coordinator 0347 is viewing this board |

0347 is the coordinator who accepted and has since been allocated. The chip is Stage 2's one open question; it is never explained. It goes when the online count drops to 1.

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
| Item 03's receipt | 2 versions · You · auto: *Version 2 · Coordinator 0418 (auto) · Recorded: {recorded}* / *Version 1 · You · Selected: {selected}* |
| Stage 2 allocation | 3 versions · You · 0347 · auto: *Version 3 · Coordinator 0418 (auto) · Approved* / *Version 2 · Coordinator 0347 · Reviewed* / *Version 1 · You · Submitted* |

## Strikethrough (stings only)

Used on Item 03's receipt, Item 08's tile receipt, the Stage 2 *"Your allocation"* beside *"Recorded allocation"*, the messages that quote the Item 03 record, and the player's reservation in Stage 4 (*~~Reserved~~ Under review*). Stage 3's predictions use the same timing with nothing struck through: the prediction simply fades in beside the player's response, because it matches.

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

In Stage 2 the approval tracker shows a tag that is already filled with the player's signature, where they never signed. In Stage 3 the same filled tag sits beside *"Predicted by Coordinator 0418 (auto)"*, timed before the player answered.

## Voicemail (Stage 4)

A missed call, then a native audio player (`<audio controls>`, no autoplay, nothing fetched until Play) with the transcript always visible beside it, speakers named in words and the faint announcement labelled as background. It is playable whatever the game-sound setting; the sound button governs only the portal's ambient and interface sounds. Nothing requires listening.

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

Only the **Unapplied** ending (the final stage, *Departure*: the player submits a response they drew themselves) may look broken, once:

- its submission shows a progress bar that freezes and a spinner that never resolves, for about 2 seconds;
- then *"Response could not be applied."*;
- under reduced motion, a static frozen bar.

That ending is not built yet; it is planned for roadmap phase 10. No other glitch, flicker, jitter or distortion anywhere.
