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

## The pivot (decided after prototype 16)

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

### Next

Decided after prototype 23.1 (design session, [`playtest.md`](playtest.md#design-session-after-prototype-231-the-encounter-prototype)): before the release, test the direction in the bible's [Direction under test](story-bible.md#direction-under-test-after-prototype-231) with **one encounter**, then decide.

| # | Phase | Done when |
|---|---|---|
| 14 | **The verdict, and the small fixes either way.** The owner plays prototype 24 (and, if possible, one human playtest) and decides: rebuild the middle around encounters (phase 15), or keep the current structure. Either way: the 06:31 reveal on the next morning (*"Intake 16 allocation approved · Coordinator 0418"*, with the player's signature; absent after Unapplied); one framing line on Item 03's receipt so the altered record reads as the Service's act, not a misclick; Mbeki's folding chair where his name is first seen; *Auto-allocate* says what it will replace before it does; Haddad's *"Dependants listed: 0"* framed as deliberate; the line *"A place is protection…"* cut from *Departure*; Item 02 cut; from a Gemini sketch of the game, initialling turns each face to an outline at once, each person's own line beside their face when initialled, and the offer naming who accepting displaces ([`stage-2.md`](stage-2.md#phase-14-planned-the-initials-outline-the-face-one-line-beside-each-face), [`opening-sequence.md`](opening-sequence.md#phase-14-planned-the-offer-names-who-it-displaces)); and the fixes already queued (notifications over the header, departure moves landing in the past late or in the morning, Ellery's voicemail portrait, the duplicate *"0419: application started"*, the phone header's *"Departs"*, past tense after the ending, the board swap hint, *Withdraw* on a phone). Wording docs first. | The owner's verdict is recorded in the bible; fixes merged |
| 14b | **People who feel alive (no API, nothing random).** Senders notice silence (one follow-up after 40 s) and hesitate before hard lines; they remember what the player did (Item 03's response time, who wrote first) and mention each other; Ellery reads the shape of a typed reply, never its meaning; small off-stage consequences (Haddad's transport list, *Last seen*); a few lines follow the real clock; K. Mbeki writes once; Okonkwo's next-morning message quotes the player's reply; and two recorded voice notes, M. Haddad and J. Okonkwo. Wording: [`stage-2.md`](stage-2.md#phase-14b-planned-people-who-feel-alive), [`stage-3.md`](stage-3.md#phase-14b-planned-ellery-reads-the-shape-of-a-reply-the-clock-in-their-first-line), [`stage-4.md`](stage-4.md#phase-14-and-14b-planned), [`sound.md`](sound.md#phase-14b-planned-haddad-and-okonkwo-get-a-voice), [`ui.md`](ui.md#phase-14b-planned-chat-that-waits-hesitates-and-speaks). Recordings: [`asset-prompts.md`](asset-prompts.md#8-haddads-and-okonkwos-voice-notes-planned-phase-14b), expected on branch `voice-notes-raw`; if missing, build the rest and list them as waiting. | Merged |
| 15 | **Only if phase 14 says so: rebuild the middle.** *The application never ends* as the spine; the knowable queue visible from Stage 2; the bed board, the timetable and the rest of Stage 3 replaced by about four encounters of different shapes, each an echo of something the player did, with the Ellery encounter kept; one departure move, felt fully. Stage 1, the voicemail (in its late position) and the final allocation kept. Designed with the owner before it is built: likely more than one phase. | Planned with the owner |
| 16 | **Release.** A final review pass and a short playtest kit in `docs/` (it can reuse the blind AI playtest method in `playtest.md`). **Installable on Android** as a home-screen app with its own icon, updating itself from GitHub Pages: no offline cache ([`ui.md`](ui.md#decided-not-built-installing-on-android-release)). Worth one more blind AI review and, if possible, a human playtest first. GitHub Pages is the only place the game is published. | Release merged |

One-line prompt, once the owner has played prototype 24 and recorded the verdict: **"Do phase 14 and merge."** Then: **"Do phase 14b and merge."**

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
