# Aptitude Pending

A browser-only narrative prototype: a job application that quietly applies the applicant's answers to other people and then turns their own rule against them. No plot, antagonist, or explanation is fixed. No external AI, backend, timer, score, or personality inference.

## Develop

Requires Node.js 22.12+ (validated with 24.22.3) and npm. From this checkout:

```sh
npm ci --cache /workspace/.npm-cache --no-audit --no-fund
npm run dev -- --port 5173 --strictPort
```

The development server binds to all interfaces. The `/workspace` cache avoids a read-only home directory in the cloud environment; elsewhere, use a writable npm cache. Keep the server in an active terminal. Live processes must be restarted in new cloud sessions.

## Validate

```sh
npm run build
npm test
```

Playwright starts the Vite server when required. Tests use `CHROMIUM_PATH` if provided, otherwise `/usr/bin/chromium` or `/opt/pw-browsers/chromium` when present. On other machines, install Playwright's Chromium with `npx playwright install chromium`; this needs access to Playwright's browser download hosts. The cloud machine already has Chromium, so no browser download is required.

The regression suite covers migrated applications and the accept and decline endings, every allocation criterion ranking the player last, the four ordinary items and the 01–09 numbering, the recorded Item 03 answer and its receipt screen, the matrix items (text descriptions, the Item 08 tile swap and annotation, Item 09's cards built from the player's answers), the posting hook, the drawn and typed signature and its reappearance, outlined portraits, the sound toggle, sound (prototype 13: on by default from Start application, no sound file requested before that click or after turning it off, the remembered off choice, the one-time first-start toast, loops pausing while the tab is hidden, and the Stage 2 typing, chime, stamp and departure-card sounds), the Day 1 cliffhangers, the build stamp and console line, the 31-of-31 reason naming the player's behaviour, the form noticing changed answers, considered options, time taken and time away (including after the tab is reopened), name memory, the self-rewriting comment, tab title and favicon, a second window, restarting from an ending, dated feed entries, the one-evening stage framework (Stage 2 straight after Stage 1, the Intake 15 departure moving earlier, long time away, the next-morning epilogue with `page.clock`, `?t=stage2`, `?t=epilogue`, replay, save validation) and Stage 2 (briefing, attachments, messages quoting the Item 03 record and the player's replies, the timetable, the allocation board by tap, drag and keyboard, auto-allocation, Ellery's record, the delayed auto-approval beside the player's own allocation and Acknowledge, the declined path, and mobile fit), the interface (prototype 11: bell and toasts with saved read state, coordinators online, Coordinator 0347's viewing chip and card move, the approval tracker, tracked changes, banner and version history, the sting strikethrough, chat typing and Seen receipts, Sign here tags, attachment dialogs, reduced motion, and axe checks with `@axe-core/playwright` on each stage's main screens), the clarity pass (prototype 12: the labelled header departure pill and its struck-through move, the departure card before each next stage, the Since your application recap, one noticing note per stage, sound off by default, notifications read once seen, 0347's chip only at its moments, and the phone status row with Details), withdraw and resume, the first name being treated as text, keyboard completion, mobile layout, old or malformed saves, and unavailable storage. Screenshots are generated in ignored `test-results/`. Validation is Chromium-only; no claim of a full screen-reader or cross-browser audit.

## Playtest (contains spoilers)

The beats, exact wording and logic are in [`docs/opening-sequence.md`](docs/opening-sequence.md). In short: an ordinary application for an "Allocation coordinator" role. An activity feed reports, in passive voice, that the player's answers were applied to named people. The allocation rule the player picks in Item 05 ranks their own application 31 of 31. Four ordinary employment items sit before and between the others. Three abstract-reasoning matrix items follow the same rules while their pieces turn from shapes into people into applicant cards; Item 08 is recorded with one figure fewer, removing the place the player later lacks, and Item 09's missing card is the player. The offer protects them ("Coordinators are not subject to allocation") at the cost of R. Ellery's place; declining spares Ellery and leaves the player last. The form notices hesitation, changed answers, considered options, deleted names, local time and time away. Later prototypes add behaviour that acts on the player: Item 03 is recorded differently from what they chose (shown on its own screen), the reason they rank last names something they actually did, a previous candidate's comment rewrites itself while unseen, the tab title changes while they are away, a second window becomes Candidate 0419, and returning later shows what happened. All of it uses only what the browser already knows; nothing is sent anywhere.

**v2 (December 2026)** is prototype 20 (the application, orientation and the board, the night shift, Departure and its four endings, the next morning), with an ending that explains everything, from the person the player entered as their emergency contact. The plan, which overrides older docs where they disagree, is [`docs/v2-plan.md`](docs/v2-plan.md). Phase 1 restored prototype 20 unchanged as the live game.

Saves are local to the browser and origin under `aptitude-pending:v31`; older saves start fresh. With storage disabled, the tab remains playable but cannot retain progress after reload.

## Northgate: the town edition (`/town/`)

A second, full version of the game set in a small 2D town at night: you walk Northgate, talk to the people your answers affect, and use the same portal on your phone. Same story, same four endings, the same truth from your emergency contact. It is a separate page of the same build, so it deploys with the original.

- Play: https://tomsteuten.github.io/Aptitude-Pending/town/ (after a merge to `main`); locally `npm run dev`, then http://127.0.0.1:5173/Aptitude-Pending/town/
- Controls: arrows or WASD to walk, tap/click to walk somewhere, E or Enter to talk or use, P the phone, M places. *Where am I?* says where you are in words.
- Spec, plan, progress and results: [`SPEC.md`](SPEC.md), [`PLAN.md`](PLAN.md), [`PROGRESS.md`](PROGRESS.md), [`TEST_RESULTS.md`](TEST_RESULTS.md). Wording: [`docs/town.md`](docs/town.md). Code: `town/src/`; tests: `tests/town/`.
- Playtest switches: `?fresh`, `?t=act2|act3|act4|truth|morning`, with `&news=0-3`, `&rel=0-5`, `&chose=`, `&declined`, `&ending=`, `&ellery=confirmed`, `&own=confirmed`, `&name=`, `&contact=`.
- Saves: `aptitude-pending-town-v1` in localStorage, separate from the original's.

## Don't sign anything: the chat game (`/chat/`)

A separate, shorter game (about 10–12 minutes) in the same world. While you fill in the portal's application, the person you named as your emergency contact messages you, and the two checks pull against each other: the portal confirms you are a person, the contact can't confirm you are you.

- Play: https://tomsteuten.github.io/Aptitude-Pending/chat/ ; locally `npm run dev`, then http://127.0.0.1:5173/Aptitude-Pending/chat/
- Script and decisions: [`docs/chat/script.md`](docs/chat/script.md). Code: `chat/src/` (`script.ts` is the story, `engine.ts` the runner, `text.ts` the free-typing replies); tests: `tests/chat/`.
- Switches: `?fast` (the contact types instantly; `?slow` undoes it), `?t=part2`, `?t=part3`, `?t=end`.
- Its own save (`dont-sign:v1`); the original portal and the town are untouched.

## Structure

- `docs/story-bible.md`: the world, characters, secret and five-day plan (spoilers).
- `docs/roadmap.md`: phases from prototype to finished game; drive each with "Do phase N and merge."
- `docs/asset-prompts.md`: image and voice prompts for ChatGPT and ElevenLabs.
- `docs/opening-sequence.md`: Day 1 player-facing sequence, wording and logic.
- `CLAUDE.md`: standing working rules for Claude.
- `src/content.ts`: narrative content — posting, questions, people, activity and offer wording.
- `src/state.ts`: progression rules, event history, noticing, versioned saved state.
- `src/matrix.ts`: matrix tiles drawn as inline SVG from rules, with text descriptions and Ellery's annotation.
- `src/portrait.ts`: generated applicant silhouettes (outlined when excluded); swaps in `public/applicants/<slug>.webp` once photos exist.
- `src/signature.ts`: the signed declaration (drawn strokes or typed name) and its rendering.
- `src/sound.ts`: the recorded sound pack (`public/sound/`), on by default from Start application and loaded only while playing; the player's on/off choice is remembered (see `docs/sound.md`).
- `scripts/slice-faces.py`: slices the AI-generated portrait contact sheets in `assets/raw/` into `public/applicants/` (photo plus outline drawing per person); the cast list lives in the script.
- `src/main.ts`: accessible DOM rendering and input handling.
- `src/style.css`: responsive assessment presentation.
- `tests/assessment.spec.ts`: browser-level player journeys.

## Inspiration and scope

The supplied `raven_assessment_review.pdf` describes 23 photographed questions and two assistant-answer revisions after user challenges. It explicitly states that recorded answers were not independently verified. Its practice/item organisation and the distinction between a recorded assertion and a verified conclusion inform this prototype. The document is not used as an answer key; its photographed question content and personal material are not shipped in this repository. The first inspected practice screenshot appears to be a practice website, so it is not treated as proof of the real assessment platform's design.

All playable questions here are original, simple numerical/verbal items. The narrative opening is replaced per prototype; the current one is prototype 12 (one evening in stages, in a credible, modern HR system, after a clarity pass; Stage 2 wording in [`docs/stage-2.md`](docs/stage-2.md), the interface in [`docs/ui.md`](docs/ui.md)). The Inter typeface is bundled from `@fontsource-variable/inter`; nothing is fetched from another site. Published or copied matrix items, personality scales, additional modules, timing, scoring, and narrative explanations remain outside this deliberately small slice.

## Playtest switches

- **Old prototypes side by side:** https://tomsteuten.github.io/Aptitude-Pending/versions/ lists prototypes 05–30, each at `/pNN/` with its own save, built unchanged by `scripts/build-prototypes.sh`. Add `?dev` to any of them, or to the live game, for a *Skip ▸* button that answers the current screen and moves on (`?nodev` turns it off for the tab).

Each ending has *Start a new application*.

- `?t=stage2`, `?t=stage3` and `?t=stage4` open that stage at once (accepted path), filling in the earlier stages first if this browser has none; add `-declined` (`?t=stage2-declined`) for the declined path.
- `?t=epilogue` shows the next morning at once, filling in an ending first if needed.
- The ends of Stages 2 and 3 offer *Replay Assignment N from its start*, which keeps the earlier stages.

## Playtest checks

Prototype 28 has browser checks for the opening, Item 03 dispute, exchanges, tab takeover, and all four endings. The playtest notes below describe earlier builds. Automated tests do not answer the iteration question. Watch new players without coaching. Note when they first notice the activity feed, whether the noticing notes feel creepy or gimmicky, whether 31 of 31 lands as caused by their own rule, whether they accept or decline and why, and whether they want to know what Intake 15 is. For the matrices, note whether players notice the figures becoming people, whether the swapped Item 04 tile reads as deliberate, and whether they connect the outline-only card to their own Not offered row. For prototype 05, note which browser behaviours they notice unprompted and whether any read as a bug, especially the recorded Item 01 answer.

## GitHub Pages

The Vite base is `/Aptitude-Pending/`. In the repository's **Settings → Pages → Build and deployment**, select **GitHub Actions** as the source. The `Deploy to GitHub Pages` workflow builds on pushes to `main` and publishes only `dist/`. It can also be run manually from Actions after changing the Pages source. Do not publish the repository root as a static site: its index references TypeScript source that must be compiled first.

The deployed site is https://tomsteuten.github.io/Aptitude-Pending/. For a local production check, run `npm run build`, then `npm run preview -- --port 4173 --strictPort` and open the `/Aptitude-Pending/` path. If the repository is renamed, update `base` in `vite.config.ts`.


## Northgate town edition

[Play Northgate](https://tomsteuten.github.io/Aptitude-Pending/town/) · [Release and deployment notes](docs/town-release.md) · [Specification](SPEC.md) · [Test evidence](TEST_RESULTS.md). The town is a separate `/town/` entry point and save; the original portal's runtime remains unchanged.
