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
| After the Unapplied ending (prototype 19) | Intake 15 coach departs **—** | Departs **—** |

- A departure on another calendar day shows its date (*"Sun 30 Nov, 00:20"*).
- **A move is shown as a change.** The old time is struck through and the new one fades in, like a sting (straight line, about 500 ms, then the fade; instant under reduced motion). The struck old time and *"brought forward"* stay until the next stage begins, so a player who looks up later still sees that it moved.
- **A move is announced in the click path.** At the end of each stage, before *"Assignment N begins now"*, a card:

  > **Intake 15's departure has been brought forward.**
  > ~~23:40~~ → **22:55**

  *(v2 phase 6: the card no longer has its own **[Continue]**. It appears with what happens next and the stage's *Begin* button, so leaving a stage takes one press. Only the mid-Stage 3 card keeps a button, which opens the voicemail.)*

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

- A sting arrives as a toast. **Since prototype 20 it takes the header bar's place** at the top of the screen, on every screen size, for as long as it stays; then the header returns. It never sits over the page. The AI playtest found phone toasts covering the main column's text and controls, and the first-start toast sitting over the About you form; the old corner toast (bottom right) did the same on a 1280 desktop, over the right of the main column. One toast shows at a time (the newest); the bell keeps the rest. While it shows, it covers the header's departure, bell and sound button; it has its own close button, and the first-start toast its own *Turn sound off*.
- It stays about 6 seconds, pauses while it is hovered or focused, and has a close button (*"Dismiss notification"*).
- **Toasts are cleared when the page changes** (since prototype 20): a toast belongs to the page it arrived on. The bell keeps them.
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
| Stage 2 message delivered | Message from {chosen} *(v2: only the Item 03 person still here writes; the other's thread is a delivery report, phase 6d)* | Intake 15 applicant | No (delivered while open; listed read) |
| Stage 2 approved (by the player) | Your allocation was approved. | {names} notified: no place. | Yes |
| Stage 3 voicemail arrives | Missed call · R. Ellery (0291) | Voicemail · 0:18 | No (shown on the page; listed read) |
| Stage 3 review (the player's own record) | Your record was updated. | Coordinator reservation: under review. *(declined: "Application: under review.")* | Yes |
| Stage 3 ends (after its last departure card) | Message from Coordinator 0347 | It's fine here. You'll see. Accept. | No (shown on the page; listed read) |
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

A row of three steps (in this build: the Stage 2 allocation). Since prototype 18 it waits for the player: the reviewer is the player, and nothing advances on its own.

> **Approval**
> Submitted · {HH:MM} → Under review → Approved
> Reviewer: Coordinator 0418 · {name} *(Sign here, then Signed with the player's signature)*

- *Submitted* is done on submission; *Under review* is the current step until the player presses **Approve allocation**; then *Approved*. The current step is marked in text (*"Current step"*, for screen readers) as well as colour.
- The reviewer reads *"Coordinator 0418 · {name}"* (*"· You"* with no name) beside an amber **Sign here** tag, which becomes a filled **Signed** tag with the player's signature on approval.
- *(v2 phase 6.)* The **Sign here** tag is a button (read as *"Sign here to approve the allocation"*): pressing it approves the allocation, exactly as **Approve allocation** does. Both stay.
- A reload shows the same step: approval is a recorded event.

## Tracked changes

When the system changes something the player made or saw:

- the old value is struck through and the new value is highlighted; the highlight fades over about 3 seconds;
- the changed item carries a badge: *"Updated just now"* (after a minute, *"Updated {HH:MM}"*).

Screen readers hear the old value with *"(removed)"* and the badge text.

*(The banner "This record was updated by {who}. View changes" and its dialog were used only on the Stage 2 allocation, and were removed in prototype 18, when the record stopped differing from what the player did.)*

### Version history

> 3 versions · You · 0347 · auto

A disclosure that lists the versions, newest first: *"Version {n} · {who} · {what} · {HH:MM}"*. The player's own number on a version they did not make is the point; it is never explained.

| Record | Versions |
|---|---|
| Item 03's receipt | 2 versions · You · auto: *Version 2 · Coordinator 0418 (auto) · Recorded: {recorded}* / *Version 1 · You · Selected: {selected}* |

## Strikethrough (stings only)

Used on Item 03's receipt, Item 08's tile receipt, the messages that quote the Item 03 record, and the player's reservation in Stage 3 (*~~Reserved~~ Under review*).

1. It starts when the element is on screen, after a 500 ms pause.
2. A straight, even line is drawn across the old value over about 500 ms.
3. Then the recorded value fades in.

It plays once per sting; a reload or a return shows the finished state. Under reduced motion it is instant. `<del>`/`<ins>` and the hidden *"(not recorded)"* stay. The Service's lines are ruler-straight; hand-drawn red pen is only ever Ellery's.

## Chat

- Before an applicant's message appears, the conversation shows *"{name} is typing…"* for 1–2 seconds (v2: one applicant writes, after 1.6 s; prototype 20 had Haddad 1.6 s, then Okonkwo 1.2 s after the first appears). The dots are still under reduced motion.
- When a message appears on screen it is read, and the applicant sees that: *"Seen {HH:MM}"* under it.
- The player's reply shows *"Seen {HH:MM}"* timed from when they first pointed at or focused a reply button: seen before they had finished. Then, as before, *"Reply recorded · {HH:MM}: “Your enquiry has been noted.”"*
- After the Service's *"Your enquiry has been noted."*, the applicant types for 1.2 seconds and sends one line back (see [`stage-2.md`](stage-2.md#2-messages)).
- Typing indicators are for people only. The Service never types.

## Signing

Small amber **Sign here** tags mark where a signature is required (the declaration on About you). Once signed, the tag reads **Signed**.

In Stage 2 the approval tracker's **Sign here** tag waits for the player; approving fills it with their signature.

## Voicemail (Stage 3)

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

## The one glitch

Only the **Unapplied** ending (the final stage, *Departure*: the player submits a response they drew themselves; built in prototype 19, wording in [`stage-4.md`](stage-4.md#unapplied-submit-response-the-games-only-glitch)) may look broken, once:

- its submission shows a progress bar that stops partway and a spinner that never resolves, for about 2 seconds;
- then *"Response could not be applied."* beneath the frozen bar;
- under reduced motion, a static frozen bar and a still spinner.

No other glitch, flicker, jitter or distortion anywhere.

## v2 phase 3b: polish before phase 4

The interface changes from the polish pass (owner, 8 December 2026; decided in [`v2-plan.md`](v2-plan.md#decided-in-phase-3b-owner-8-december-2026)). Where they disagree with the sections above, these win.

### The header before the coach is named

The departure pill is the same component, with a plainer face until Item 03. A real job ad doesn't mention a coach.

| State | Desktop | Phone |
|---|---|---|
| The posting through Item 02 | Applications close **23:59** (your time) | Closes **23:59** |
| The closing time has passed, before Item 03 | Applications closed **23:59** (your time) | Closed **23:59** |
| Item 03 on screen (just named) | ~~Applications close 23:59 (your time)~~ Intake 15 coach departs **23:59** | ~~Closes~~ Departs **23:59** |
| After Item 03 is answered | Intake 15 coach departs **23:59** | Departs **23:59** |

- On a phone only the word is struck (*~~Closes~~ Departs 23:59*): the time is the same either side, and the whole struck wording pushed the bell off a 390-wide screen.
- Until Item 03 the pill carries no coach icon (a small clock instead), because the coach has not been mentioned.
- **The change is shown like a move.** The old wording is struck through and the new one fades in, played once if the player is watching, finished on a reload; instant under reduced motion. The struck wording stays while Item 03 is on screen, then goes, so a later glance sees the plain departure.
- **Announced:** screen readers hear *"Intake 15 coach departs 23:59, shown until now as applications close 23:59 (your time)."* (the pill), and the live region announces the log line below when Item 03 opens.
- **Logged**, in bold, as part of the Item 02 entry when Item 03 opens: *"Intake 15 coach departs 23:59."*
- The times are the same 23:59, so every line is true. The departure also starts at the posting's closing time, so *close* and *departs* never disagree.

### Phone: Withdraw application is in Details

On a phone the small *Withdraw application* link no longer sits under the status row of every screen. It is the last item inside **Details**, below the sound button. The desktop sidebar keeps its button at the foot. It is still never hidden from someone who looks (Details is one tap), and at Departure it is still one of the four choices on the page itself.

This replaces *"Withdraw application stays visible as a small link under the status row"* above.

### Version history

> Version history: 2 versions

A disclosure that lists the versions, newest first: *"Version {n} · {label} · {value} · {HH:MM}"*. The player's own number on a version they did not make is no longer shown; the label says what it is.

| Record | Versions |
|---|---|
| Item 03's receipt | **Version history: 2 versions**: *Version 2 · Recorded in your name · {recorded} · {HH:MM}* / *Version 1 · Selected by you · {selected} · {HH:MM}* |

(Before: *2 versions · You · auto*, *Version 2 · Coordinator 0418 (auto) · Recorded: {recorded}*.) The truth says 0347 changed it; until then *Recorded in your name* is the Service's plain description.

### Footer

> v2 · {commit}

(Before: *Prototype 20 · {commit}*.)

### The quoted Item 03 record

*Selected* and *Recorded* sit on separate lines, with the signature on its own line below, in every message that quotes the record. Detail in [`stage-2.md`](stage-2.md#v2-phase-3b-polish-before-phase-4).

## v2 phase 6d

### Delivery report (Stage 2, {gone}'s thread)

A message that could not be delivered is shown as a delivery report, not as an error: a bold *Not delivered* heading, then one row per attempt, each *{HH:MM} · {what happened}*, with the final state in bold (*Number not connected.*). One secondary button, **Try again**. Pressing it turns its label to *Sending…* for about two seconds (it cannot be pressed again meanwhile), then adds a row and announces it; focus stays on the button. Rows are saved. Listed in the bell as *Message not delivered · {gone}*, already read, with no toast. Nothing is logged. Wording: [`stage-2.md`](stage-2.md#v2-phase-6d-the-signs-of-the-interruption).

### The beds answer *Choose a bed ↓*

*Choose a bed ↓* moves focus to the first empty bed, and briefly outlines the empty beds (every bed, if none is empty) so the press is visible even when the beds are already in view. Under reduced motion the outline appears and goes without animating.

### Notifications

The Stage 3 *Service notice* toast (6c) is removed; the maintenance line is on the Stage 3 briefing instead.
