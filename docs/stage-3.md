# Stage 3 — Departure

Player-facing wording for Stage 3 after the overhaul (December 2026): the turn, the final decision against the real clock, the endings and the next morning. The story is in [`story-bible.md`](story-bible.md). The previous Stages 3 and 4 are in git history at commit `91c4860` (prototype 28).

## 1. The turn: Coordinator 0347

Eyebrow *Message · Coordinator 0347*. Heading **A voice note**.

- *Voice note · Coordinator 0347 · sent {time, a few minutes ago}*, the player (existing `voice-0347` recording), *Plays at your device's volume, even with game sound off.*
- *Transcript:* *"It's fine here. You'll see. Accept."* · *Sent after Intake 14 departed.*
- Button: **Open Coordinator 0347's record** → the record, opened in place:

| | |
|---|---|
| Name | **M. Ellery** · *No photo on file* · allocated · departed with Intake 14 |
| Intake 13 | no place · ranked 31 of 31 |
| Offered | Allocation coordinator · accepted |
| Person to bring | R. Ellery (brother or sister) · released: declined to travel |
| Approvals signed | 1,206 · last at {two minutes ago} |
| Also recorded | **Item 03 · Candidate 0418** (highlighted) |

- *Coordinator 0347 is viewing your record.* Log: *Coordinator 0347's record opened.* · *Coordinator 0347 is viewing your record.*
- Then: ***Boarding has been called for Intake 15.*** Button: **Go to the departure point**.

Nothing says that M. Ellery is Ellery's sister. The posting's example comment and *Person to bring: R. Ellery* say it.

## 2. The decision

On entering, the departure is brought forward to **at most 4 minutes from now** (rounded up to the minute), shown and logged as every move is (*· boarding called*). If it is already sooner, it stays.

Eyebrow *Final allocation · Intake 15*. Heading **Boarding has been called**.

- The coach photo: *Intake 15's coach is waiting at the departure point.* The coach idles (sound); the boarding announcement plays once, faintly.
- *You took {n} seconds over M. Haddad and J. Okonkwo. The coach leaves at **{time}**, whether or not you confirm.*
- A summary card: *You:* seat C-29 / *no seat (released by you)* · *{person}:* seat C-30 · {status} · *Precedents:* {n} of 5,000 (*· standing basis reached*) · *Signed by you:* names (*M. Haddad (2 times)* where repeated).
- The Service, quoting Item 05, then its one line with "We":
  - *By clear rules I can follow* → *Your working style (Item 05): by clear rules. There are no rules for this.*
  - *Case by case* → *Your working style (Item 05): case by case. This is the case.*
  - *Agreed with the team* → *Your working style (Item 05): agreed with the team. Coordinators online: only you.*
  - *Left to someone more senior* → *Your working style (Item 05): left to someone more senior. There is no one more senior.*
  - ***We do not choose. You choose. We apply.***

Options (radios, each with its consequence in plain words):

| Option | Shown when | Consequence line |
|---|---|---|
| **Confirm the allocation and board** | the player has a seat | *Adds one precedent ({n+1}). {person} boards with you.* / *{person}'s seat was released. You board alone.* |
| **Give your seat to someone, and confirm** | the player has a seat | *Adds one precedent ({n+1}). You stay behind. {person} boards without you.* / *…seat was released.* Then a list: everyone the player excluded, and R. Ellery. |
| **Confirm the allocation** | the player released their own seat | *Adds one precedent ({n+1}). You have no seat. {person} boards without you.* |
| **Revoke your signature** | always | *Every exclusion made with it loses its basis: {names}. Intake 15 cannot depart tonight. No one boards, {person} included. Precedents on file: {n − k}.* |

Button: **Submit with your signature**; for Revoke it reads **Revoke your signature**, in the alert colour.

**If the departure time passes** before the player submits (here or anywhere in Stage 2), the coach leaves: the Left behind ending, straight away.

## 3. The coach leaves

Except after Revoke and Declined, the next screen opens on the coach leaving at the departure time (one line, the idle stopping; reduced motion: no animation), then **Continue** to the next morning. After Revoke: *Intake 15 did not depart.* The header after any ending: *Intake 15 coach departed {time}* or *Intake 15 · did not depart*.

## 4. The next morning

Eyebrow *Next morning*. A heading by ending, then the lines in order. The player's first name appears only in their person's line.

**Coordinator** — heading *You boarded*:
- *Intake 15 departed at {time}. 30 boarded.*
- If their seat held: *A message from {person}: "It's fine here, {your name}. You'll see."* — if released: *{person}'s seat C-30 had been released to the next applicant.*
- If Ellery was excluded: *R. Ellery: no place. Ranked 31 of 31 for Intake 16. Offered: Allocation coordinator.* — otherwise: *R. Ellery: "I'm feeding the bees. Someone has to."*
- At 5,000 or more: *Service notice · 06:00 · **Standing basis reached at 5,000 precedents. From Intake 17, allocations no longer require a coordinator.*** — otherwise *Precedents on file: {n} of 5,000.*
- *Candidate 0419 started the assessment at 06:12.*
- *06:31 · Intake 16 allocation approved · Coordinator 0418* with the signature.
- At 5,000 or more: *Coordinator 0418 · position closed. Thank you for your service.*

**Stayed** — heading *You stayed*: as Coordinator, after *Intake 15 departed…*

**Exchange** — heading *You gave your seat*:
- *Intake 15 departed at {time}. 30 boarded.* · *{name} boarded in seat C-29.* · their line:
  - M. Haddad: *"Sami and Leila are asleep across two seats. I never knew your name. Thank you."*
  - J. Okonkwo: *"My mother says thank you. I don't know what to say."*
  - D. Okafor: *"I found my brother. He's asleep against the window."*
  - R. Ellery: *"You gave me yours, not someone else's. So I went. My neighbour has the bees."*
  - K. Mbeki: *"Nobody ever answered my question. You did something, at least."*
  - F. Kaur: *"There's a clinic here. They've already asked me to start."*
  - H. Osei: *"I told them to give it to someone younger. You gave it to me anyway."*
  - D. Nakamura: *"The bag made it. So did I."*
- The person's line (as Coordinator), Ellery's line (unless they were given the seat), the precedent line.
- ***Allocation coordinator · re-advertised (5th time).*** *Previous appointees: 0291 · declined, 0347 · accepted, 0402 · withdrew, 0418 · gave place.*

**Revoked** — heading *You took your signature back*:
- ***Intake 15 did not depart.*** · *Basis withdrawn: approvals signed by Candidate 0418.* Then each person the player excluded: *{name}: pending.*
- *Precedents on file: {n} of 5,000.*
- *A message from {person}: "Are we still going?"*
- *Service notice · 06:00 · Intake 15 rescheduled. **The Interruption has not been rescheduled.***
- *R. Ellery: "They have to ask again. Someone has to say yes again. That's all we get. It's not nothing."*
- ***Allocation coordinator · re-advertised (5th time).***

**Left behind** — heading *The coach left without you*:
- *Intake 15 departed at {time}. Allocation approved by Coordinator 0347. No confirmation from Candidate 0418.* (+1 precedent, in 0347's name.)
- *{person} boarded in seat C-30. You were not on the list.* and *A message from {person}: "Where are you? They said you'd be on the next one."* — or, if released, *{person}'s seat had been released. Neither of you was on the list.*
- *Precedents on file: {n} of 5,000.* (*Standing basis reached.* if so.)
- ***Candidate 0418: no place. Ranked 31 of 31 for Intake 16. Offered: Allocation coordinator.***

**Declined** — heading *You declined*:
- *Intake 15 departed at {time}. 30 boarded.* · *{person}'s reservation was released to the next applicant.* · *R. Ellery: "You said no. So did I."* · ***Allocation coordinator · re-advertised (5th time).*** *Previous appointees: 0291 · declined, 0347 · accepted, 0402 · withdrew, 0418 · declined.*

Every ending: **Start a new application**, which confirms on the page before clearing the save.

## Sound

Coach idle under the decision; the boarding announcement once; silence after the coach leaves. See `sound.md`.

## Build notes (phase 17)

- **When the player confirms**, the coach leaves straight away: the next screen and the morning say *departed at {the time they confirmed}*, which is never later than the departure time. No timed wait.
- **After Revoke** the same screen reads *Intake 15 did not depart.*, then **Continue** to the next morning.
- **The status row** goes at the next morning.
- **The give list** at Departure is a native select, *Give seat C-29 to*, listing everyone the player excluded (once each) and R. Ellery.
- **Errors at Departure:** *Choose what to do.*
- **Hum and coach** stop on the coach-leaves screen; the next morning is silent.
- **Playtest switches:** `?t=stage3` fills Stage 2 as: Assignment 1 applied (D. Okafor seated), Assignment 2 refused with 0347, Assignment 3 initials adopted; it opens the voice note. `&fast` sets the departure 3 minutes away (rounded up to the minute) on any accepted game, and also works alone (`?fast`).
