# Roadmap

How Aptitude Pending gets from where it is now to a finished, short v1. The story lives in [`story-bible.md`](story-bible.md). Working rules live in [`../CLAUDE.md`](../CLAUDE.md).

## How to drive it

Each phase is one prompt:

> **"Do phase N and merge."**

Claude reads this file, the story bible and `CLAUDE.md`, then:

1. updates the stage's wording doc and commits it on its own;
2. builds the phase;
3. tests it, including a scripted playthrough with screenshots;
4. opens a PR and merges it;
5. reports what changed, and **lists anything it removed, cut short or left out**, with the reason.

Questions come all at once, at the start, and only when a decision really belongs to the owner.

## v2 (decided 8 December 2026)

v2 is **prototype 20** (commit `db88f73`) with **the 5-minute version's truth** (prototype 30) added as a concrete ending: the player's emergency contact explains everything in plain words. The plan, its rules and the draft truth are in [`v2-plan.md`](v2-plan.md), which overrides this roadmap, the bible and the stage docs wherever they disagree. **The finish line:** three friends play it on their phones and tap *Send this to Tom*; fix only what tripped them up; then it's 1.0. No new stages, characters or mechanics before 1.0.

| # | Phase | Result |
|---|---|---|
| 1 | **Restore prototype 20 as `main`**, bring the docs in line, Skip (`?dev`) in the live game. No player-facing change beyond prototype 20. Save `v31`, `package.json` 0.31.0. | Done |
| 2 | **Wording.** The final text for every v2 change, in a *v2 changes* section at the end of each stage doc, the truth with all its variants in `stage-4.md`. The owner reads it on a phone and approves it before phase 3. | Approved, with Item 08 made 0347's and Item 07 replacing *Working style* |
| 3 | **Build Stage 1 and the board changes.** Save `v32`, `package.json` 0.32.0. | Done |
| 3b | **Polish before phase 4** (owner, 8 December 2026). Clarity: Item 03 names the Interruption (*"…which departs shortly, before the Interruption."*), the timetable says *"…before the Interruption"*, the status reads *"Two responses could not be scored (Items 03 and 08)…"*, the offer says what coordinators do. Interface: the header shows the closing time until Item 03, then the coach (old wording struck through, announced, logged); on a phone *Withdraw application* is in Details; *Not placed* and *Approve allocation* come before the 29-row bed table; Item 03's receipt reads *Version history: 2 versions* and *Recorded in your name*; the quoted Item 03 record puts *Selected* and *Recorded* on separate lines; the footer reads *v2 · {commit}*. Save format unchanged (`v32`), `package.json` 0.33.0. Details in [`v2-plan.md`](v2-plan.md#decided-in-phase-3b-owner-8-december-2026). | Done |
| 4 | **Build the Stage 3 and 4 changes and the truth.** Save `v33`, `package.json` 0.34.0. Decisions made while building: [`stage-4.md`](stage-4.md#built-in-phase-4). | Done |
| 4b | **The short truth for a withdrawal during the application** (owner, after phase 4). Withdrawing after About you and before the offer: the contact still gets in touch with only the paragraphs that apply, plus *"You walked away before they could offer you anything…"*; nothing is released, so the next morning counts 29 and Ellery says *"You left before they could make you choose."* Wording: [`stage-4.md`](stage-4.md#phase-4b-withdrawing-during-the-application-the-short-truth). `package.json` 0.35.0. | Done |
| 5 | **Send this to Tom:** after the next morning, a button that opens the phone's share sheet with a short run summary (never typed text), falling back to copying it. Nothing is sent automatically. On the next morning, in a dashed *Playtest* box, with *See what it says* showing the summary exactly as sent. Wording: [`stage-4.md`](stage-4.md#phase-5-send-this-to-tom). Save `v34`, `package.json` 0.36.0. | Done |
| 6 | **Three friends play it**, then fix only what tripped them up. Leaving a stage takes one press (the departure card has no Continue); the Stage 2 *Sign here* tag approves; About you asks for an adult contact (*Son or daughter*), and the truth says how the contact came to apply. `package.json` 0.37.0. Details: [`v2-plan.md`](v2-plan.md#decided-in-phase-6-owner-10-december-2026). | Done |
| 6b | **The ending**: *D, then F* ([`ending-options.md`](ending-options.md#chosen-d-then-f-owner-10-december-2026)): the data incident notice, the voicemail, the call that doesn't connect, then the outages as a credits roll under an original song. Save `v35`, `package.json` 1.0.0. Wording: [`stage-4.md`](stage-4.md#phase-6b-the-ending-d-then-f). | Done |
| 6c | **Early signs of the Interruption**: the offer's footnote (*"Some notifications may arrive late tonight. Your responses have been saved."*), the Stage 2 applicant adds *"The phones keep cutting out here. Is it the same where you are?"*, and *"Scheduled maintenance tonight has been cancelled."* when Assignment 3 begins. Symptoms only. Save format unchanged (`v35`), `package.json` 1.0.1. | Done |
| 6d | **The signs of the Interruption**: more signs, spreading outward from identity; the Stage 2 delivery report (*Number not connected*, **Try again**); Colesworths Plus household data; the maintenance notice on the Stage 3 briefing; four AI playtest fixes. Save `v36`, `package.json` 1.1.0. Handover: [`handover-phase-6d.md`](handover-phase-6d.md). | Done |
| 6e | **The morning news**: the credits roll as a fictional local news bulletin with the player's results among the headlines; *Apply for Intake 16 →* in place of *Skip credits*; Pause. `package.json` 1.2.0. Brief: [`handover-phase-6e.md`](handover-phase-6e.md). | Done |
| 6f | **The morning news, harder**: one timeline from 07:40 to 10:20 that gets worse, the cyber attacks named, deaths reported plainly, instructions to the reader, two Northgate alerts that break in over the song, the outlet going off air while the Service keeps hiring; about 2½ minutes. `package.json` 1.3.0. Wording: [`stage-4.md`](stage-4.md#phase-6f-draft-the-morning-news-harder). | Done |

One-line prompts: *"Do phase N of docs/v2-plan.md and merge."*

## The 5-minute version (decided December 2026)

*Superseded by v2 above; kept for the reasoning. Its truth is ported into v2.*

Prototype 29 (the three-stage overhaul) was still too dense for its length: the owner and the AI playtesters lost track of names, numbers and rules, and the ending explained nothing. So the game is cut to about five minutes, with an explanation at the end:

- **Stage 1:** a real-feeling application with two pattern items. The figures item strikes one figure and removes a place. The lie is Item 04, recorded by Coordinator 0347.
- **Stage 2:** the offer and one response by hand (accept with your signature, sign with a mark of your own, or decline) against the real clock. Then the truth.
- **The truth:** the coach is how the Interruption takes people, and Coordinator 0347 is the player's emergency contact, who rigged the application so the player would come last and be safe. It is told in the medium the player chose in Item 02, and closes with a line that depends on the relationship.
- **Cut:** the night, the precedent count, Ellery, 0402, the Intake 15 people, the status row, voice notes.
- Prototype 29 is commit **`782b917`**.

## The overhaul (decided December 2026)

*Superseded by the 5-minute version above; kept for the reasoning.*

Human players kept finding the game intriguing for a few minutes, then plain and disjointed. A design session with the owner and a fresh-eyes review by an agent that played the live build agreed why: the best reveal (Item 03) came at minute four and the rest repeated it; later choices were blind (strangers, rule chains, endings that converged); the game kept overriding the player; nothing escalated; and the player changed role three times with no question carried through. Recorded in [`playtest.md`](playtest.md#the-overhaul-december-2026).

So, replacing the pivot below where they differ:

- **Three stages:** the application (a real-feeling job application until Item 03), the night (three one-person assignments), Departure.
- **One question carried from the first form:** the player's emergency contact becomes the person whose seat depends on what they sign.
- **A second engine:** answers the Service cannot apply, each working once, each costing the player's person.
- **The truth decided:** the precedent count (5,000), the Singularity as the applicants' word, Coordinator 0347 is Mara Ellery.
- **A real clock** that can leave without the player.
- **Kept:** the portal, the shell (header, presence, sound, signature, departure board), the posting, Item 03's receipt, Haddad, Okonkwo, Ellery, the bees, the voicemail, 0347's voice note.
- The previous game is commit **`91c4860`** (prototype 28, the merge of PR #33). Browse or download it at https://github.com/tomsteuten/Aptitude-Pending/tree/91c4860 (Code → Download ZIP); to restore or play it locally, check out that commit. It is not tagged: the cloud session cannot create tags and the Android app cannot either.

## The pivot (decided after prototype 16)

*Superseded in part by the overhaul above; kept for the reasoning.*

An honest review of prototypes 14–16 found three problems:

- **The stages had become a formula.** Every stage was briefing → form → a record with one field changed → acknowledge → departure card. By the third, players skim.
- **The theme is complicity, but Stages 2–4 removed it.** The Service overrode, auto-approved or predicted everything, so the player was a victim, not an accomplice. Helplessness reads as tedium, not dread.
- **Too much portal, not enough people.** Most effort went into interface machinery and hidden layers that few players would see.

So, for v1:

- **Brisk, not long.** No screen exists to fill time. This is a judgement, not a measured limit: no timing tests, word budgets or cuts made to hit a number. If something feels like padding, say so in the report rather than removing it silently.
- **Four stages, not five.** The built Stages 3 (the audit) and 4 (pre-departure checks) merge into one stage, **the night shift**. The final stage, **Departure**, is one decisive screen, not another assignment.
- **Stage 1 lies to you. From Stage 2 on, it doesn't need to.** After the application, the player's choices are recorded exactly as made, with their own name on them. That is the complicity.
- **People over machinery.** New effort goes to the people (Ellery, Haddad, Okonkwo, the applicants), not to new interface components. The existing interface is frozen unless a phase needs a change. *(Widened after prototype 21 to "people and hands over machinery": the player's own hand, their signature, initials and drawing, earns weight too. See `CLAUDE.md`.)*
- **Cut from v1:** the hidden clue chain and the Hidden ending, the referral link, the Stage 3 prediction items, the Stage 4 Intake 16 task, and the real 09:00 wait for the epilogue. They are described in the bible's [Cut from v1](story-bible.md#cut-from-v1) section so they are not rebuilt by accident. Their code stays in git history.

## Phases

### Done

| # | Phase | Result |
|---|---|---|
| 0–1 | Roadmap, story bible, `CLAUDE.md`, image prompts; owner review | Approved |
| 2 | Day 1 polish | PR #4 |
| 3 | Assets: portraits, location photos, sound pack and voicemail | PR #12 |
| 4–4e | Stage framework and Stage 2; one-evening structure; interface pass; clarity pass; sound | Prototypes 09–13 |
| 5–5b | Stage 3, the audit; review polish | Prototypes 14–15 |
| 6 | Stage 4, pre-departure checks: the sharp departure move, the voicemail, the player's own record | Prototype 16 |
| 7 | The night shift: the built Stages 3 and 4 merged into one Stage 3; prediction items and the Intake 16 task cut | Prototype 17 |
| 8 | Choices stick in Stage 2: the player's allocation recorded exactly and approved by them; the people left over shown and notified; Haddad and Okonkwo answer back | Prototype 18 |
| 10 | Departure: the final stage, four endings, the next morning straight away; Ellery's bees; the record checks come back | Prototype 19 |
| 9 | Review round, from two AI playtest reviews (findings in [`playtest.md`](playtest.md)): phone toasts, choices before the bed list, refusing made visible, the posting, the Service's line on protection, the bees for every player, the voicemail's length | Prototype 20 |
| 9b | Fixes from the first blind AI review ([`playtest.md`](playtest.md#blind-ai-review-1-after-prototype-20)): the log no longer rewrites itself, considered options count only deliberate attention, the console line, *passed over* explained, bed C-30 says why, Item 05's result shown, *"it's us"* readable | Prototype 21 |
| 11 | Open questions, from the design session after prototype 21: the offer links the ranking to the position, without "We"; the sound line on About you; Ellery acknowledges a declined offer; Ellery listed again; the messages ask what the buttons answer; *Return to the board* and Withdraw until approval; the phone record panel; time words true at any hour (*Night shift* / *Day shift*), and the departure card says when a move lands in the past. Details in each doc's *Prototype 22 changes* section | Prototype 22 |
| 12 | The player's hand: initials beside each face before the Stage 2 approval, back on the player's own Stage 3 record and at *Departure*; Item 07 quoted back by the Service; boarding has been called; the missed call vibrates the phone; Ellery's hives photo; 0347's message as a voice note. With three fixes from the Muse playtest of prototype 22 ([`playtest.md`](playtest.md#muse-playtest-after-prototype-22)): Start a new application confirms on the page, placing by hand without long scrolls, the device-volume caption | Prototype 23 |
| 13 | The Ellery encounter: Stage 3's records list and two confirm forms replaced by one live encounter with R. Ellery (confirm, or correct the record in the player's name while 0347 watches; no *Do not confirm*), a knowable boarding list, and the player's own record as a receipt; *Departure* reworded for the two outcomes | Prototype 24 |
| 14 | The encounter on a phone, after the owner's first phone test of prototype 24 (Ellery's conversation first, *Remove from record* said in words, the cost beside the button; [`stage-3.md`](stage-3.md#phase-14-the-encounter-on-a-phone-prototype-25)); the 06:31 reveal on the next morning; Item 03's (and Item 08's) receipt says *"Recorded by the Service, in your name."*; Mbeki's chair in the Stage 1 ranking; *Auto-allocate* asks before replacing; Haddad's dependants; the protection line cut from *Departure*; from Gemini's sketch, initialling outlines the face at once, each person's own line beside their face, and the offer names who accepting displaces; and the queued fixes (toasts no longer hide the departure, departure moves stay ahead when playing late, Ellery's voicemail portrait, the duplicate *"0419: application started"*, *"Intake 15 departs"* on a phone, true after the ending, swapping on the board, *Withdraw* on a phone). **Item 02 kept**: cutting it would renumber Items 03–09, which are named throughout ([`opening-sequence.md`](opening-sequence.md#item-02-is-kept)). **The verdict is still to come**: pending the owner's re-test on a phone ([`playtest.md`](playtest.md#owners-phone-test-of-prototype-24)) | Prototype 25 |

| 14c | **The ending.** Actual departure on screen, boarding face by face, Ellery live one last time, the morning signature, and the final vacancy posting; no application/morning loop. Four decisions and their rules unchanged. | Prototype 26 |
| 14b | **People who feel alive (no API, nothing random).** Senders notice silence (one follow-up after 40 s) and hesitate before hard lines; they remember what the player did (Item 03's response time, who wrote first) and mention each other; Ellery reads the shape of a typed reply, never its meaning; small off-stage consequences (Haddad's transport list, *Last seen*); a few lines follow the real clock; K. Mbeki writes once; Okonkwo's next-morning message quotes the player's reply; and two recorded voice notes, M. Haddad and J. Okonkwo. Wording: [`stage-2.md`](stage-2.md#phase-14b-planned-people-who-feel-alive), [`stage-3.md`](stage-3.md#phase-14b-planned-ellery-reads-the-shape-of-a-reply-the-clock-in-their-first-line), [`stage-4.md`](stage-4.md#phase-14-and-14b-planned), [`sound.md`](sound.md#phase-14b-planned-haddad-and-okonkwo-get-a-voice), [`ui.md`](ui.md#phase-14b-planned-chat-that-waits-hesitates-and-speaks). Recordings: [`asset-prompts.md`](asset-prompts.md#8-haddads-and-okonkwos-voice-notes-planned-phase-14b), expected on branch `voice-notes-raw`; if missing, build the rest and list them as waiting. | Prototype 27 · voice recordings waiting |

| 14d | Fix pass on the allocation stage (prototype 28) | PR #33 |

### The 5-minute version (done; superseded by v2)

| # | Phase | Done when |
|---|---|---|
| 20 | **Wording for the 5-minute version.** The bible, `opening-sequence.md` and `stage-2.md` rewritten; `stage-3.md` removed; `CLAUDE.md`, `ui.md`, `sound.md` updated. Docs only. | Committed |
| 21 | **Build the 5-minute version.** Rebuild Stage 1 (with the pattern items, from `src/matrix.ts` at commit `91c4860`) and Stage 2 (the offer, the response, the coach, the truth, the end) on the existing shell; remove the night, Departure, the epilogue and their tests; bump `saveVersion` and `storageKey`; Playwright journeys for every ending, every Item 02 medium, the clock running out (`page.clock`), keyboard use, reload recovery and the phone layout; screenshots at 1280 and 390; `package.json` 0.30.0. One PR, merged when build and the full suite pass. | Prototype 30 merged |
| 22 | **Polish after the owner's phone test**, then human playtests (three friends, watched silently, then asked to explain the ending in two sentences). | Owner happy |

### The overhaul (done; superseded)

| # | Phase | Done when |
|---|---|---|
| 16 | **Overhaul wording and rules.** The bible, `opening-sequence.md`, `stage-2.md`, `stage-3.md`, `CLAUDE.md`, `ui.md` and `sound.md` rewritten for the three-stage game; `stage-4.md` and the overhaul plan folded in; the prototype moved to `docs/prototype/`. Docs only: no player-facing change. | Merged |
| 17 | **Build the overhaul.** Rebuild Stages 1–3 and the epilogue to the docs on the existing shell; bump `saveVersion` and `storageKey`; remove the previous game's stage code and tests; Playwright journeys for every ending, the clock running out (`page.clock`), keyboard use, reload recovery and the phone layout; screenshots at 1280 and 390; `package.json` 0.29.0. One PR, merged when build and the full suite pass. | Prototype 29 merged |
| 18 | **Polish after the owner's phone test of prototype 29.** Layout, sound timing, wording, axe checks; the departure timings tuned. | Owner happy |
| 19 | **Release.** As the previous phase 16 below. Worth 4–5 human playtests on phones first (the checklist in [`playtest.md`](playtest.md#the-overhaul-december-2026)). | Release merged |

### Previously next (superseded by the overhaul)

Decided after prototype 23.1 (design session, [`playtest.md`](playtest.md#design-session-after-prototype-231-the-encounter-prototype)): before the release, test the direction in the bible's [Direction under test](story-bible.md#direction-under-test-after-prototype-231) with **one encounter**, then decide.

| # | Phase | Done when |
|---|---|---|
| 15 | **Only if the owner's re-test of the encounter says so: rebuild the middle.** *The application never ends* as the spine; the knowable queue visible from Stage 2; the bed board, the timetable and the rest of Stage 3 replaced by about four encounters of different shapes, each an echo of something the player did, with the Ellery encounter kept; one departure move, felt fully. Stage 1, the voicemail (in its late position) and the final allocation kept. Designed with the owner before it is built: likely more than one phase. | Planned with the owner |
| 16 | **Release.** A final review pass and a short playtest kit in `docs/` (it can reuse the blind AI playtest method in `playtest.md`). **Installable on Android** as a home-screen app with its own icon, updating itself from GitHub Pages: no offline cache ([`ui.md`](ui.md#decided-not-built-installing-on-android-release)). Worth one more blind AI review and, if possible, a human playtest first. GitHub Pages is the only place the game is published. | Release merged |

Phases 14c (prototype 26) and 14b (prototype 27) are implemented. The two voice recordings are waiting on accessible assets. The verdict on the direction under test is still to come: the owner re-tests the encounter in prototype 25 on a phone, and phase 15 stays conditional on that re-test.

### Later, only if v1 lands

Not planned work. Do not start these without the owner asking.

- **More short pieces in the same world:** another ordinary form that turns on the player (a tenancy application, a triage intake, an admissions appeal), with the same Service and tone. This is the likeliest way to grow, rather than making this game longer.
- The referral link and the hidden clue chain, if players ask for more.
- **Parked after prototype 21** (described in the bible's [Parked for later](story-bible.md#parked-for-later)): on a replay, the player is the next candidate (0419) and meets their own previous record in Stage 3; each criterion with its own order; *"☐ I am a person"*; *"Download your record"*. The first is the one the owner most wants to come back to, once the first playthrough is right.

## Assets

All assets for v1 exist: portraits, three location photos, and the sound pack including `phone-buzz`, `voicemail-mix` and `coach-idle-loop` (credits in `assets/raw/sound/CREDITS.txt`). Prompts used are in [`asset-prompts.md`](asset-prompts.md).

## Which AI for what

| Task | Use |
|---|---|
| Story, systems, code, tests, merges | Claude Code (Opus). Higher effort for phases 7 and 10. |
| Copy tweaks, small fixes | Claude Code (Sonnet), or `/fast` |
| Outside critique of a build | Another model given the live site: *"Play this and be harsh. Where did you skim, get confused, or stop caring?"* |
| Whether it's fun | People, as soon as any are available |
