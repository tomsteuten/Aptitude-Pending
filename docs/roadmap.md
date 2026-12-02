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

### Next

Decided in a design session after prototype 21 (player engagement; record in [`playtest.md`](playtest.md#design-session-after-prototype-21-engagement)). Each item is marked *Decided, not built* in the docs, with its prototype.

| # | Phase | Done when |
|---|---|---|
| 11 | **Open questions** (prototype 22). The offer: *"Candidates ranked last are offered this position."* and no "We" ([`opening-sequence.md`](opening-sequence.md#decided-not-built-the-offer)). Sound is on: a line on About you, not a toast. Ellery's line acknowledging a declined offer. *"Listed again for your allocation."* in the Stage 2 recap. Haddad's and Okonkwo's *"I was told…"* messages ask what the buttons answer. *Return to the board* and Withdraw until approval. The phone record panel: read in full, then a one-line bar while placing. Time words true at any hour, *Night shift* / *Day shift* by the clock, and the departure card saying when a move lands in the past. Details: [`opening-sequence.md`](opening-sequence.md#decided-not-built-prototype-22-changes-phase-11), [`stage-2.md`](stage-2.md#decided-not-built-prototype-22-changes-phase-11), [`stage-3.md`](stage-3.md#decided-not-built-prototype-22-changes-phase-11), [`stage-4.md`](stage-4.md#decided-not-built-prototype-22-changes-phase-11), [`ui.md`](ui.md#decided-not-built-prototype-22-changes). | Prototype 22 merged |
| 12 | **The player's hand** (prototype 23). Initials beside each face before the Stage 2 approval, drawn by hand the first time, coming back on the player's own Stage 3 record and at *Departure*. Item 07 quoted back by the Service at *Departure*. Boarding has been called (the announcement, and the lead line). The missed call vibrates the phone. **If the assets are in `assets/raw/`:** Ellery's hives photo on the Stage 3 record check, and 0347's message as a voice note; otherwise skip each and say so in the report. Details: [`stage-2.md`](stage-2.md#decided-not-built-initials-beside-each-face-prototype-23-phase-12), [`stage-3.md`](stage-3.md#decided-not-built-prototype-23-changes-phase-12), [`stage-4.md`](stage-4.md#decided-not-built-prototype-23-changes-phase-12), [`sound.md`](sound.md#decided-not-built-prototype-23), prompts in [`asset-prompts.md`](asset-prompts.md#6-ellerys-hives-decided-prototype-23). | Prototype 23 merged |
| 13 | **Release.** A final review pass and a short playtest kit in `docs/` (it can reuse the blind AI playtest method in `playtest.md`). **Installable on Android** as a home-screen app with its own icon, updating itself from GitHub Pages: no offline cache ([`ui.md`](ui.md#decided-not-built-installing-on-android-release)). Worth one more blind AI review and, if possible, a human playtest first (what to watch: [`playtest.md`](playtest.md#to-watch-after-prototype-23)). GitHub Pages is the only place the game is published. | Release merged |

One-line prompts: **"Do phase 11 and merge."** · **"Do phase 12 and merge."** · **"Do phase 13 and merge."**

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
