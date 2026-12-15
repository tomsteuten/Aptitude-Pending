# Aptitude Pending: Northgate — specification

The town edition of *Aptitude Pending*. A new, full game version of the same story, played by walking a small 2D town over one evening. It lives beside the existing game (which is unchanged) at **`/Aptitude-Pending/town/`**.

Player-facing wording: [`docs/town.md`](docs/town.md). Canon: [`docs/story-bible.md`](docs/story-bible.md) (the truth, the characters and the endings are the same; only how the player meets them changes).

## 1. Research: patterns and comparable games

| Game | What it does that we use | What we avoid |
|---|---|---|
| *Papers, Please* (2013) | Complicity through paperwork; one desk, rules that tighten, faces attached to every document; the family at home as the cost. | Timer pressure that fails the player. Our departure moves earlier but nothing fails on it (bible rule). |
| *Beholder* (2016) | A small building of neighbours you are paid to report. Reporting is a menu action; the cost is a face you have met. | Grinding and resource meters. |
| *Night in the Woods* (2017) | A small town walked night by night; the same people in the same places, changed a little each time; talk is optional but rewarded. | Length. Our town is about 3 minutes across. |
| *Kentucky Route Zero* (2013–20) | Plain, polite institutional text over a quiet, lit landscape; light pools in darkness; dread from what is ordinary. | Abstraction that hides what the controls do. |
| *Orwell* (2016) | The interface itself is the story; your "selection" of facts is what is used against people. | A full desktop simulator: the portal here is one phone. |
| *Pentiment*, *Oxenfree* | Endings that report your choices back through people the next day. | Branch sprawl: four endings, as in the bible. |
| Pokémon-style top-down towns | Instantly readable: roads, doors, signs, people standing in sensible places; tap/arrow movement. | Random encounters, inventory. |

Patterns adopted:

1. **The desk goes out of doors.** The application and assignments still happen in the Service's portal, now an app on the player's phone (so *the player never leaves the portal* still holds), but every decision is about someone who lives a few streets away and can be visited first.
2. **Same town, changed each act.** The lighting, who is outside, which windows are lit and what the notices say change at each stage. The morning shows the result: some houses are dark because their people boarded.
3. **Objectives in words, with a way there.** A short *This assignment* list, each item with *Walk there*. Never a mystery about what to do next; only about *why*.
4. **Two ways to move, one way to read.** Keyboard (arrows/WASD + E), tap-to-walk (pathfinding), and the *Places* list. The scene is also described in text, live, for screen readers.

## 2. Creative direction

- **Look.** Pure top-down, crisp pixel rendering (16 px tiles, scaled 2–3×), a muted municipal palette: wet asphalt, sodium streetlights, brick and slate roofs, pale municipal signage. Night is drawn as darkness with real light pools from streetlamps and windows. Each act has its own light: dusk (amber), night (blue-black), late night (some lamps out), pre-dawn (grey-blue), morning (flat grey daylight).
- **Interface.** The Service's portal on the phone keeps the original's credible, modern HR look (white cards, Inter, blue accents). The HUD over the town is quiet: the departure pill, the objective, *Places*, *Phone*, *Sound*.
- **People.** The existing AI-generated portraits appear in every conversation. *Outlined means out*: a person notified *no place* is shown with the outlined portrait.
- **Sound.** The game's recorded pack (coach idle, phone buzz, stamp, departure flap, Ellery's voicemail, the contact's voicemail, the operator, the song) plus synthesized town air and bees near the hives. Every sound has an on-screen equivalent.
- **Tone.** As the bible: plain, deliberate, polite. No villain speeches. The Service never says "I". Nobody says "AI". One glitch: the Unapplied ending.
- **Coordinator 0347** is a figure in a dark coat who is always across the street and is gone before you reach them. Their label says *Coordinator 0347 · on duty*. In the truth, if the player chose *In person*, they are finally at your door.

## 3. Structure (one evening, four acts, the truth, the morning)

| Act | Time of day | Where | What the player does | The sting |
|---|---|---|---|---|
| Title | — | — | Start (sound starts on this click). | — |
| 1 · The application | Dusk | Your flat, Wren Street, the launderette, the allotment gate | Read the posting (*Referred by Coordinator 0347*), About you (name, emergency contact 18+, relationship, dependants, signature), the example (Ellery's comment, which changes), Items 01–08 on the phone. Item 03: Haddad and Okonkwo live here; you may talk to both first. | Item 03's receipt: *Selected* ~~X~~ · *Recorded* Y. Then the recorded person walks to the Services and boards Intake 14. Item 08 recorded with one figure fewer. Ranked last; offered the job. |
| 2 · Orientation | Night | Allocation Centre, Market Square, Wren Street, the allotment, the Services | Meet the Item 03 person who stayed (in person); try the gone person's door/number (*Number not connected*); read the timetable at the Services; meet applicants with notes; allocate 29 seats among 30 at the Centre terminal; Ellery left over by your rule. | Approve in your name: the one left over is shown by face, *notified: no place*, and turns to an outline. If you placed Ellery, 0347 moves them back, once. |
| 3 · The night shift | Late night | 0402's empty house, Ellery's hives, the Centre, the phone box | Open the three previous coordinators' records (two of them in places); confirm or don't confirm Ellery's record; the phone box rings: Ellery's voicemail; then your own record check. | *Confirm accuracy of Candidate 0418's record*: your reservation struck through to *Under review*. Then 0347's message. |
| 4 · Departure | Pre-dawn | Northgate Services, coach idling | The final allocation: confirm, give your seat, draw a response, or withdraw. | The ending. |
| The truth | — | Home | The contact gets in touch the way you chose at Item 07: a letter in your letterbox, a call, a knock (they are at your door), or a message from 0347 on their behalf. One paragraph at a time. | — |
| The morning | Grey daylight | The town | The incident notice; boarded people's houses dark; the Item 03 person who stayed; Ellery's note at the hives; the contact's voicemail (not their voice); the call that does not connect; *Northgate Today* rolls under the song. | — |

Withdraw is possible from the phone at any point after About you, as in the original (short truth before the offer is answered).

## 4. Systems

- **World:** a 60 × 42 tile map built from rectangles (roads, pavements, plaza, car park, allotments, canal, trees), 30-odd buildings with doors, signs and windows. Collision on buildings, trees, water, fences and parked coach.
- **Movement:** 4-direction grid-aligned movement with smooth interpolation, 6 tiles/s; tap/click to walk (A* on the tile grid); *Places* walk-to (instant under reduced motion).
- **Interaction:** whatever is within reach and faced is offered (*E: Talk to M. Haddad*; on a phone an on-screen button). Clicking a person or door walks there and interacts.
- **Actors:** the player; named NPCs whose position and lines depend on act and state; scripted walks (the Intake 14 passenger, 0347 leaving); the coach.
- **Phone (the portal):** tabs *Application/Assignment*, *Messages*, *Log*. Opens over the town on desktop (right side) and full screen on a phone.
- **Departure pill:** from Item 03, *Intake 15 coach departs HH:MM* in the header, anchored to 23:59 local, moving earlier (19 min after Act 1, 45 after Act 2, sharply in Act 3, 55 at its end; then *held for the boarding list*). Each move shows old ~~time~~ → new, announced and logged.
- **Save:** localStorage `aptitude-pending-town-v1`, versioned; `restore()` validates every field; old or broken saves start fresh. Position, act, answers, flags, log.
- **Rendering:** canvas 2D. The static map is pre-rendered once per act into an offscreen canvas; actors, light and effects drawn per frame. Respects `devicePixelRatio`.
- **Accessibility:** native buttons and inputs for everything except walking; visible focus; `aria-live` for nearby interactions and announcements; a text description of the surroundings (*Where am I?*); reduced motion: no camera easing, instant walk-to, no glitch animation, still news list.
- **Privacy:** no network requests beyond the game's own files; all player text escaped.
- **Playtest switches:** `?t=act2`, `?t=act3`, `?t=act4` (optionally `&declined`), `?t=truth` (with `&ending=coordinator|released|exchange|unapplied|withdraw|early` and `&news=0..3`), `?t=morning`. `?fresh` clears the save.

## 5. Acceptance criteria (measurable)

| # | Criterion | How it is checked |
|---|---|---|
| AC1 | The town edition builds (`tsc` + Vite) and loads at `/Aptitude-Pending/town/` with no console errors and no requests outside the game's own origin. | Playwright: console + request listeners. |
| AC2 | Every ending (Coordinator kept, Coordinator released, Exchange, Unapplied, Withdraw at Departure, Withdraw during the application) can be reached, and each shows the truth and the morning. | Playwright playthroughs. |
| AC3 | Movement works by keyboard (arrows/WASD), by tap/click (pathfinding) and by *Places*; walls block movement. | Playwright: position before/after; blocked step. |
| AC4 | Story canon holds: Item 03 recorded differently (receipt); Item 08 one fewer; ranked last with the reason; the recorded person boards Intake 14 and the other stays; 0347 moves Ellery back once; Ellery's record check; voicemail with transcript; own record check *Under review*; 0347's message. | Playwright asserts key strings. |
| AC5 | The departure pill is in the header from Item 03, labelled in words, and each move shows old → new and is logged. | Playwright. |
| AC6 | Reload at any point resumes at the same act, place and answers; a corrupted save starts fresh without errors. | Playwright. |
| AC7 | The truth varies by Item 07 (4 deliveries) and relationship (6 closing lines) and uses the contact's name, escaped. | Playwright (unit-level via `?t=truth`). |
| AC8 | Accessibility: axe finds no serious or critical violations on the title, the phone, a conversation and the truth; every control is reachable and operable by keyboard; reduced motion respected. | Playwright + axe. |
| AC9 | Phone (390 × 844): no horizontal scroll, the HUD and touch controls are visible and at least 44 px, the phone app is readable. | Playwright + screenshots. |
| AC10 | Frame cost: average frame under 8 ms on the CI desktop profile (headless Chromium). | Measured in a test, recorded in TEST_RESULTS.md. |
| AC11 | The existing game and its full test suite are unaffected. | `npm test`. |
| AC12 | Visual review: screenshots of every act at 1280 and 390 looked at, and an independent reviewer's findings fixed or listed. | TEST_RESULTS.md, PROGRESS.md. |

## 6. Out of scope (for this version)

- *Send this to Tom* summary, time-away moves, the second-window 0419 notice, the hidden console clue chain (cut from v1 anyway).
- New voice recordings: the original's recordings are reused.
- Interiors as walkable maps: doors open panels (a photo and the relevant screen), not rooms.

## 7. Release polish direction — 15 December 2026

Research refinement (design analysis of the comparables above, not a claim of fresh hands-on sessions): Papers, Please makes the affected person visible beside the approval; Northgate should keep record notes and faces close to its decisions. Night in the Woods makes revisiting a street legible through small changes; add optional domestic details and restrained ambient motion rather than extra mandatory objectives. Kentucky Route Zero separates quiet landscape from institutional typography; preserve that separation through detailed silhouettes, wet roads and warm entrances. Oxenfree keeps interaction guidance recoverable; expose navigation help after the title too. These patterns guide craft; automated checks cannot establish emotional impact or pacing.

Essential: consistent seat terminology, coherent fresh-start dates, repeatable keyboard/touch guidance, deterministic movement saves and stationary reading, silhouette-safe viewport-contained labels, distinct original building and coach pixel art, restrained weather with reduced motion, local footsteps/doors/spatial ambience with mute/visibility support, optional resident context, and independent review. Preserve AC1–AC12 and all existing story content.

Nice-to-have/deferred: walkable interiors, restoring Item 09, arbitrary empty-seat/drag allocation, new voice recordings. These require larger encounter and story redesign; existing door panels and swap board remain. No player-facing content is removed in this polish pass.

| # | Criterion | Evidence |
|---|---|---|
| AC13 | Controls opens by keyboard and tap, traps focus, closes with Escape; navigation guidance survives reload dismissal and fits 390×844. | Polish journeys + axe + screenshots. |
| AC14 | Town orientation, final allocation, exchange, outcome, truth and news consistently say seats; original portal stays unchanged. Fresh starts before 04:00 use today's upcoming 23:59. | Town-only wording adapter tests; `page.clock`; original regression suite. |
| AC15 | Walking stops when a reading surface opens; the last reached tile survives reload without relying on random saving. | Keyboard/tap and reload regression tests, checked to fail without fix. |
| AC16 | Labels stay inside the viewport and clear people/HUD at both sizes; pixel art and rain respect reduced motion; frame cost remains <8 ms. | Extended screenshot playthrough, visual review, frame measurement. |
| AC17 | Footsteps and doors generate local audio only after start, mute/hidden state silences audio and media; coach/bees attenuate and pan with position. | Browser audio instrumentation and own-origin check. |
| AC18 | Optional residents retain their key record note and gain a second human line; conversation supports keyboard and phone. | Resident journey, reload and screenshot checks. |
