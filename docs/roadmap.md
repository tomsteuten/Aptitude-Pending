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
- **People over machinery.** New effort goes to the people (Ellery, Haddad, Okonkwo, the applicants), not to new interface components. The existing interface is frozen unless a phase needs a change.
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

### Next

| # | Phase | Done when |
|---|---|---|
| 7 | **The night shift.** Merge the built Stages 3 and 4 into one Stage 3. Keep: the three coordinator records (0402's drawn tile, *"Could not be applied."*), the check of Ellery's record (kept as given), the sharp departure move and the voicemail, the player's own record under review (the sting), 0347's message, *"Final allocation: now."* Cut: the prediction items, the Intake 16 task. Rewrite `stage-3.md` as the single source for the merged stage; retire `stage-4.md`. | The merged stage is playable end to end and tested; `?t=stage3` opens it |
| 8 | **Choices stick in Stage 2.** The recorded allocation is the player's allocation as submitted, approved in their own name with their signature, not *"(auto)"*. Whoever they leave over is notified, by name and face. Auto-allocate stays, and its result is theirs. Haddad's and Okonkwo's replies get one line back that reacts to what the player said. Update `stage-2.md` first. | Stage 2's sting shows the player's own allocation, exactly; tested |
| 9 | **Review round.** Play Stages 1–3 end to end: human playtesters if any are available, otherwise AI reviewers given the live site. Collect where players skim, get confused or stop caring. Fix the clear problems; list the rest for the owner. | A short findings note in `docs/playtest.md`; fixes merged |
| 10 | **Departure: the final stage and endings.** One screen: the final allocation, with the player's own card on the board. The Service speaks plainly, once. Four endings (Coordinator, Exchange, Unapplied, Withdraw), each followed straight away by *"The next morning"*. The Unapplied ending carries the game's only glitch. Sound: `coach-idle-loop` rises with the player's steps. Write `stage-4.md` first. | Every ending reachable and tested; the old 09:00 wait removed |
| 11 | **Release.** A final review pass, a short playtest kit in `docs/`, and a zip for itch.io attached to a release. | Release published |

### Later, only if v1 lands

Not planned work. Do not start these without the owner asking.

- **More short pieces in the same world:** another ordinary form that turns on the player (a tenancy application, a triage intake, an admissions appeal), with the same Service and tone. This is the likeliest way to grow, rather than making this game longer.
- The referral link and the hidden clue chain, if players ask for more.

## Assets

All assets for v1 exist: portraits, three location photos, and the sound pack including `phone-buzz`, `voicemail-mix` and `coach-idle-loop` (credits in `assets/raw/sound/CREDITS.txt`). Prompts used are in [`asset-prompts.md`](asset-prompts.md).

## Which AI for what

| Task | Use |
|---|---|
| Story, systems, code, tests, merges | Claude Code (Opus). Higher effort for phases 7 and 10. |
| Copy tweaks, small fixes | Claude Code (Sonnet), or `/fast` |
| Outside critique of a build | Another model given the live site: *"Play this and be harsh. Where did you skim, get confused, or stop caring?"* |
| Whether it's fun | People, as soon as any are available |
