# The portal's interface (prototype 11)

## The 5-minute version (prototype 30) — read this first

**Where this section and anything below disagree, this section wins.** The game is now two stages (see [`story-bible.md`](story-bible.md)).

- **Header:** brand · *Applications close 23:59 (your time)* → at the assessment *Intake 15 coach departs 23:59* → at the offer one move, old → new (old struck through), announced and logged. Alert outline under 5 minutes. After the coach screen: *Intake 15 coach departed {time}* / *Intake 15 · did not depart*. Phone label as before.
- **Removed:** the status row, coordinators online, the *Updated* badge, the alert card's repeated use, the voice-note player, *Dispute this record*.
- **Kept:** the bell (from the assessment: the Service notice, the departure move, 0347's message, the missed call), toasts, *Your record* (the log), presence (0347's chip on Item 04 only), tracked changes (the offer: ~~Emergency contact~~ → **Contact on file**), the strike (Item 03's figure and Item 04's choice), the dialog (the coach photo), signing (the declaration, the offer's signature and the mark pad), chat (0347's message at the offer; the *In person* thread at the end), the voicemail player and transcript (Ellery, at the offer).
- **New, small:** the pattern tiles (inline SVG, each with a text equivalent); the letter frame and the transcript card for the truth (real text, never an image); the record card for Coordinator 0347.

## The overhaul (December 2026)

*Superseded by the section above where they differ.*

The overhauled game (see [`story-bible.md`](story-bible.md)) keeps the portal's look and most components. **Where this section and the older sections below disagree, this section wins.** Older sections describing the allocation board, the approval tracker, the record checks, Withdraw, *held for the boarding list*, departure moves that stay ahead, time away or the glitch describe the previous game (commit `91c4860`, prototype 28).

**Header.**
- Until the offer: brand · **"Applications close 23:59 (your time)"** · sound. No bell, no presence.
- At the assessment the middle changes in place to **"Intake 15 coach departs 23:59"** (the same time), announced in the click path. From the offer on it is the departure board, labelled in words, old → new on every move (old struck through for about 90 seconds), logged.
- When fewer than 5 minutes remain, the departure pill takes the alert outline. Never a countdown, never seconds.
- On a phone (≤ 430 px) the label shortens to **"Coach departs 21:35"**; it never wraps the header onto two rows.
- After an ending: *"Intake 15 coach departed 21:35"* or *"Intake 15 · did not depart"*.

**Status row** (new; from the offer on; under the header on every width, replacing the phone-only status row): *{person}: seat C-30 · reserved / under review / released* (the last two in the alert colour) · *You: seat C-29 / no seat* · *Coordinators online: 3 / 2 / only you* · after 0402's notes, *Precedents on file: {n} of 5,000*. It wraps; it never scrolls sideways.

**Kept and used:**
- *Chat* for every message thread, with the typing indicator (instant under reduced motion and on reload) and one notification chime per message.
- *Presence*: the coordinators-online count (now in the status row) and 0347's chip on Item 03's receipt, Assignment 2's form and the player's record.
- *Tracked changes*: the offer's ~~Emergency contact~~ → **Person you would bring**.
- *Strike*: Item 03's receipt only.
- *Dialog* (attachments): 0402's notes, the hives photo.
- *Signing*: the declaration; *Adopt your initials* and the mark pad in Assignment 3; *Submit with your signature* at Departure.
- *Voicemail* player and transcript (Assignment 3) and the 0347 voice note (Stage 3).
- *Notifications*: the bell appears with the offer; toasts for the Service notice, each departure move and each message when the thread is off screen. A toast never covers the header.
- *The log*, renamed *Your record*: a short list, key lines in bold.

**New, small:**
- **Updated badge.** When the Service closes a loophole, the form's heading gains a pill: *Updated 21:41 · Select one (enforced)*. Amber, words only.
- **Alert card** for *Response could not be applied.*, with the cost in the alert colour.
- **Receipt** reused for every applied response (*Approved by*, *Basis · recorded · {n} on file*).

**Removed:** the allocation board and its drag/tap placing; the approval tracker and *Sign here* tags on beds; *Return to the board*; *Remove from record*; Withdraw; the one glitch (the frozen progress bar); *since your last assignment*.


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
- Sound is an icon button (*"Sound off"* / *"Sound on"* as its name). It is **on by default** from *Start application* (prototype 13); the button turns it off, and an "off" choice is remembered and always respected. On first start a line at the top of About you says so: *"Sound is on. [Turn sound off]"* (since prototype 22; until then a toast, which covered the departure; see [below](#prototype-22-changes)). What plays, and when: [`sound.md`](sound.md).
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
> R. Ellery notified: no place. Listed again for your allocation. *(the second sentence decided, not built: prototype 22)*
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
| Stage 1 ends | Message from R. Ellery (0291) | They'll ask you about me next. *(declined: "You said no. So did I. They'll ask you about me anyway.")* | No (shown on the page; listed read) |
| Stage 2 message delivered | Message from {M. Haddad / J. Okonkwo} | Intake 15 applicant | No (delivered while open; listed read) |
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

- Before an applicant's message appears, the conversation shows *"{name} is typing…"* for 1–2 seconds (Haddad 1.6 s, then Okonkwo 1.2 s after the first appears). The dots are still under reduced motion.
- When a message appears on screen it is read, and the applicant sees that: *"Seen {HH:MM}"* under it.
- The player's reply shows *"Seen {HH:MM}"* timed from when they first pointed at or focused a reply button: seen before they had finished. Then, as before, *"Reply recorded · {HH:MM}: “Your enquiry has been noted.”"*
- After the Service's *"Your enquiry has been noted."*, the applicant types for 1.2 seconds and sends one line back (see [`stage-2.md`](stage-2.md#2-messages)).
- Typing indicators are for people only. The Service never types.

## Signing

Small amber **Sign here** tags mark where a signature is required (the declaration on About you). Once signed, the tag reads **Signed**.

In Stage 2 the approval tracker's **Sign here** tag waits for the player; approving fills it with their signature.

*Since prototype 23:* **Initial here** tags beside each person not placed in Stage 2. The first opens a small pad under that row (draw, or type up to 4 letters), adopted with *Adopt and initial*; each later one stamps the same initials with a click. Wording and rules in [`stage-2.md`](stage-2.md#initials-beside-each-face-prototype-23-phase-12). It reuses the signature pad and the tag; it is not a new kind of component.

## Voicemail (Stage 3)

A missed call, then a native audio player (`<audio controls>`, no autoplay, nothing fetched until Play) with the transcript always visible beside it, speakers named in words and the faint announcement labelled as background. It is playable whatever the game-sound setting; the sound button governs only the portal's ambient and interface sounds. Nothing requires listening.

Under the player, a caption (since prototype 23, from the Muse playtest; see [below](#muse-playtest-after-prototype-22)):

> Plays at your device's volume, even with game sound off.

The same caption sits under 0347's voice note at the end of Stage 3.

## Attachments

Site photographs are attachments: a thumbnail button labelled, for example, *"Site record · Registration hall · uploaded by Facilities"*. It opens a dialog (native `<dialog>`, focus kept inside, Esc closes) with the photograph, its caption and its alt text, and a *Close* button. Focus returns to the thumbnail.

| Where | Label |
|---|---|
| Briefing | Site record · Registration hall · uploaded by Facilities |
| Timetable | Site record · Departure point · uploaded by Transport |
| Allocation | Site record · Block C · uploaded by Accommodation |
| Stage 3 record check *(since prototype 23)* | Supporting document · Photo · uploaded by R. Ellery (0291) |

The hives photo is the only attachment uploaded by a person, not a department; see [`stage-3.md`](stage-3.md#ellerys-hives-uploaded-by-ellery).

## Empty states and loading

- Bell: *"No notifications yet."*
- Unallocated, when everyone has a bed: *"Everyone has a bed."*
- The record tray before a selection: *"Select an applicant to see their record."*

## Prototype 22 changes

From the design session after prototype 21 (see [`playtest.md`](playtest.md#design-session-after-prototype-21-engagement)).

### Sound is on: a line, not a toast

The first-start toast is replaced by a line at the top of About you (wording in [`opening-sequence.md`](opening-sequence.md#sound-is-on-a-line-not-a-toast)). It covers nothing: the toast took the header bar's place, hiding Intake 15's departure for the player's first look at the form. Toasts are now only for stings and messages, as the *What notifies* table says; the first-start toast row of the rules above no longer applies.

### A move into the past

When a departure move lands on a time that has already passed (usually the last move of Stage 3; it can also follow time away), the departure card adds one line under the times:

> **Intake 15's departure has been brought forward.**
> ~~21:25~~ → **20:30**
> That time has passed. Intake 15 is held for the boarding list.
> [Continue]

Screen readers hear it with the card. The header already says *held for the boarding list*; the card now says it where the player is looking. A note after time away that lands in the past adds the same sentence.

## Muse playtest after prototype 22

Fixes from the Muse playtest (findings in [`playtest.md`](playtest.md#muse-playtest-after-prototype-22)).

### Start a new application confirms on the page

*Start a new application* (on every ending, and at the end of Stages 2 and 3) used the browser's own `confirm()` box, the one place the game stepped outside the portal. It now confirms inside the page. Pressing it replaces the link, in the same place, with a small panel:

> Start a new application? This clears everything saved in this browser.
> **[Clear and start again]** [Cancel]

- *Clear and start again* (primary) does what the reset did: it clears this browser's save and shows the posting. The sound choice is kept, as before.
- *Cancel*, or Esc, closes the panel and puts focus back on *Start a new application*.
- Opening it moves focus to the question, so a screen reader hears it and a second Enter does not clear anything.
- Nothing is logged: the panel is not part of the application.

## Prototype 24 changes (phase 13)

For the Ellery encounter in Stage 3 ([`stage-3.md`](stage-3.md#prototype-24-phase-13-the-ellery-encounter)). No new kind of component: each is an existing one used in a new place.

- **Viewing.** One more row: *Stage 3, Ellery's record, from the player's first strike* · *Coordinator 0347 is viewing this record*, with a second line in small text: *"Coordinator 0347 · allocated · departed with Intake 14 at {HH:MM}"*. It is the only place the chip carries 0347's status. The online count stays *1 · you*.
- **Chat.** Ellery uses the same conversation as Haddad and Okonkwo (typing indicator, *Seen*, times), with two differences: a header line *"R. Ellery (0291) · Online"* that becomes *Offline* when they leave, and a free-text reply (*Write to R. Ellery*, up to 200 characters, one message). Ellery reacts only to whether the player writes, sends or erases, never to the words. The words stay in the browser and are escaped. There is still no Service in the chat: the Service never types.
- **Attachments.** One more row: *Stage 3, in Ellery's messages* · *Drawing · Item 09 · Candidate 0402 · sent by R. Ellery (0291)*. The second attachment uploaded by a person, not a department.
- **Strike (the player's).** On Ellery's record the player can strike a line with a native **Strike** button (then **Restore**). The line is drawn in the player's own ink (the signature's colour), not the Service's ruler-straight sting line, with *"Struck by you"* beside it. Screen readers hear *"(struck by you)"*. It is not the sting strikethrough: it does not animate.
- **Boarding list.** A short extract of Intake 15's list (the line at 30 seats, the player's row, who is first in line for a released seat). Rows change only when someone is placed, passed over or released, and each change says so in words, using the sting strikethrough for the old value.

## Phase 14 (prototype 25)

Fixes queued after prototype 24, and the encounter on a phone ([`stage-3.md`](stage-3.md#phase-14-the-encounter-on-a-phone-prototype-25)).

### A toast no longer hides the departure

A toast took the header bar's place, hiding *"Intake 15 coach departs …"* (and the bell) while it showed. Now **a toast is a second row of the header**, under the departure, the bell and the sound button. The header grows by the toast while it shows and shrinks back when it goes; it still never sits over the page, one shows at a time, and everything else about toasts (about 6 seconds, paused while hovered or focused, *Dismiss notification*, cleared when the page changes, kept in the bell, announced politely) is unchanged. This replaces *"While it shows, it covers the header's departure, bell and sound button"* above.

### The departure on a phone is labelled in words

The phone's pill read *"Departs 22:55"*, the one place the departure was not labelled. It now reads **"Intake 15 departs 22:55"** (*"Intake 15 departed 05:40"*, *"Intake 15 departs 22:55 · held"*). To make room, the brand's name is hidden on narrow screens (the **ap** mark stays), and the pill may wrap onto two lines when a date is shown. Screen readers hear the full wording, as before.

| State | Desktop | Phone |
|---|---|---|
| Before departure | Intake 15 coach departs **22:55** | Intake 15 departs **22:55** |
| Just brought forward | Intake 15 coach departs ~~23:40~~ **22:55** · brought forward | Intake 15 departs ~~23:40~~ **22:55** |
| Time passed | Intake 15 coach departs **22:55** · held for the boarding list | Intake 15 departs **22:55** · held |
| After Coordinator or Exchange, before the next morning | Intake 15 coach **boarding** | Intake 15 **boarding** |
| After the next morning | Intake 15 departed **05:40** | Intake 15 departed **05:40** |
| After Unapplied | Intake 15 coach departs **—** | Intake 15 departs **—** |

*Boarding* is new: once the player has confirmed the final allocation, *held for the boarding list* is no longer true ([`stage-4.md`](stage-4.md#true-after-the-ending)).

### Departure moves stay ahead until the last one

Started late (say 23:30), the first moves landed in the past: Stage 2's move to 22:55 had passed before it was made, and every card said *"That time has passed."* Two rules, both still only moving the departure earlier and still shown old → new:

- **A late start leaves room.** The departure starts at the posting's 23:59, or, if that is less than 2 hours after the application starts, 2 hours after the start (rounded up to 5 minutes). The posting still says *"Closing tonight, 23:59 (your time)"*.
- **A move lands at least 10 minutes ahead.** Until Stage 3's last move (on completing the stage), a move (a stage's, Stage 3's sharp one, or one after time away) never lands less than 10 minutes from now (rounded up to 5 minutes), as long as that is still earlier than the departure it replaces. If the departure is already that close, it moves 5 minutes earlier. Stage 3's last move is unchanged: it usually lands in the past, and the departure is held for the boarding list.

A player who is very slow, or away a long time, can still see the departure pass before the last move: nothing fails, it is held, and the card says so.

### Withdraw on a phone

*Withdraw application* sat prominently under the status row on every screen. It moves to the **end of the page** (a small link under everything else) and into **Details**, where the desktop sidebar has it. It is still on every screen where it is available; at *Departure* it is also the fourth option, so the end-of-page link is left out there. This replaces *Withdraw application stays visible as a small link under the status row* above.

### Asking before replacing

*Auto-allocate*'s question (*"Auto-allocate replaces your {n} placements."* · *Replace them* · *Cancel*) confirms in the page, like *Start a new application*: in the control's place, focus on the question, Esc cancels and puts focus back ([`stage-2.md`](stage-2.md#phase-14-prototype-25-the-board)).

### The player's strike is "Remove from record"

The player's own strike on Ellery's record (prototype 24, above) is renamed: **Remove from record** / **Put back**, with *"Removed by you"* beside a removed line. One sentence above the lines says what removing does. The component is unchanged.

### The next morning's 06:31 line

The epilogue's last line uses the approval's *Approved by* and the player's signature, as on Stage 2's approval ([`stage-4.md`](stage-4.md#the-0631-line-the-reveal)). No new component.

## Decided, not built: installing on Android (Release)

The owner plays on an Android phone; Chrome should offer **Install app**, giving the game its own home-screen icon and a full-screen window, always on the latest version.

- **A web app manifest** (`public/manifest.webmanifest`, linked from `index.html`): name *Aptitude Pending*, short name *Aptitude*, `start_url` and `scope` `/Aptitude-Pending/`, `display: standalone`, `theme_color` `#193f37` (as now) and a `background_color` matching the page.
- **Icons:** the header's green **ap** brand mark, as PNGs at 192 and 512 px, plus a maskable 512 px version with safe-zone padding, and an `apple-touch-icon`. Made in code from the mark, not generated art.
- **No service worker, no offline cache.** The installed app loads from GitHub Pages each time it opens, so every merge to `main` reaches it (within Pages' few minutes of caching). An offline cache would make updates arrive a launch late and need update handling; the game is played in one sitting, online.
- Saves are shared with the site in Chrome (same origin). Nothing is fetched beyond the game's own files. The tab title while away (*"please return"*) is not visible in a standalone window; nothing else changes.
- Test: the manifest is linked and valid (name, icons at both sizes, scope), and the icons exist. Check on the owner's phone that *Install app* appears.

## The one glitch

Only the **Unapplied** ending (the final stage, *Departure*: the player submits a response they drew themselves; built in prototype 19, wording in [`stage-4.md`](stage-4.md#unapplied-submit-response-the-games-only-glitch)) may look broken, once:

- its submission shows a progress bar that stops partway and a spinner that never resolves, for about 2 seconds;
- then *"Response could not be applied."* beneath the frozen bar;
- under reduced motion, a static frozen bar and a still spinner.

No other glitch, flicker, jitter or distortion anywhere.

## Phase 14b (planned): chat that waits, hesitates and speaks

For Stage 2's messages ([`stage-2.md`](stage-2.md#phase-14b-planned-people-who-feel-alive)). No new kind of component.

- **A follow-up after silence:** one per sender, after 40 seconds unanswered while the page is visible. It arrives like any message (typing indicator, then the line), and it never blocks *Continue*.
- **Typing that stops and starts:** only before a line back to *"I didn't choose you"*.
- **Online / Last seen:** a small line beside each sender's name in *Messages*.
- **Voice notes in a conversation:** the voicemail's player, inside the message, with the transcript always visible and the device-volume caption. Never autoplayed.

## Phase 14c and 14b (prototypes 26–27)

The departure list is a keyboard-focusable scrolling region, with saved boarding progress and Show all. Reduced motion completes boarding immediately. The header shows the actual decision time as departed. The closing sequence moves forward only: final live conversation, morning sequence, vacancy posting. No View your application loop remains. New chat variations follow the Phase 14b rules above and retain text equivalents, native controls and local-only data.
