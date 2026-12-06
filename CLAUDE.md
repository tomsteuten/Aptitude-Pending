# CLAUDE.md

Standing instructions for Claude working in this repository. Read `docs/roadmap.md` and `docs/story-bible.md` before starting any phase.

## How to read these instructions

There are two kinds of instruction here, and they are meant to be read differently.

- **Hard rules** are constraints. Follow them exactly, every time.
- **Design principles** describe what the game should feel like. Use judgement: apply them where they help the player, and say in the report where you made a trade-off. They are not targets to enforce mechanically. Do not write tests, budgets or counters to police them, and do not remove or shorten content just to satisfy one.

Numbers in the docs (minutes, counts, durations) are examples or current values unless a hard rule says otherwise.

**Report, don't silently cut.** If you remove, shorten, merge or leave out anything the player would notice (a screen, a line, a behaviour, a test), list it in the final report with the reason. When an instruction seems to require something odd, ask or flag it rather than following it literally.

## The project

Aptitude Pending is a short, browser-only narrative game: a job application that turns on the player. It is played in one sitting, about 15 minutes: Stage 1 (the application), Stage 2 (the night: three one-person assignments) and Stage 3 (Departure, the endings and the next morning), played straight on. The player's emergency contact becomes the person whose seat depends on what they sign. Intake 15's departure, a real local clock time that only moves earlier, carries the pressure, and it can leave without the player. It is built with TypeScript and Vite, with no framework and no backend, and progress is saved in localStorage. It deploys to GitHub Pages at https://tomsteuten.github.io/Aptitude-Pending/.

**The overhaul (decided December 2026).** The bible, the stage docs and these rules describe the overhauled three-stage game. Until the roadmap's phase 17 is merged, the code still builds the previous four-stage game (tag `v0.28-classic`); phase 17 replaces it. A throwaway prototype of the new middle and ending is in `docs/prototype/` for reference.

## How the owner works with you

- The owner drives work with one-line prompts such as **"Do phase N and merge."** Treat that as authorisation to build, test, open a PR, and **merge it into `main`** once build and tests pass. That merge is what deploys.
- Minimise interruptions. If decisions really need the owner, batch them into **one** question set at the start. Otherwise make sensible choices and list them in the final report.
- The final report: what changed (player-facing, in plain words); anything removed, cut short or left out, and why; validation results; anything to check on the phone; and the next phase's one-line prompt.

## Commands

```sh
npm ci --no-audit --no-fund
npm run dev          # http://127.0.0.1:5173/Aptitude-Pending/
npm run build        # tsc --noEmit && vite build
npm test             # Playwright (Chromium)
```

Playwright uses `CHROMIUM_PATH`, `/usr/bin/chromium` or `/opt/pw-browsers/chromium`. Never run `playwright install` in the cloud container.

## Code map

- `src/content.ts`: all player-facing wording, people, matrix specifications. No logic beyond small pure helpers.
- `src/state.ts`: progression rules, the event log (the single factual history), the save format and `restore()` validation.
- `src/matrix.ts`: SVG tiles drawn from rules, with text descriptions.
- `src/stages/stageN.ts`: each stage's screens behind the shared `Stage` interface in `src/stages/types.ts`. `stage1.ts` is the application, `stage2.ts` the night, `stage3.ts` Departure; `epilogue.ts` is the next-morning page.
- `src/main.ts`: rendering and input, the header (departure, bell), and the sidebar (steps, online count, log; on a phone, the status row and Details). It re-renders the page on navigation and updates regions in place otherwise.
- `src/ui/`: the portal's shared interface components (wording in `docs/ui.md`): `notify.ts` (bell and toasts), `presence.ts` (coordinators online, 0347's chip and pointer), `tracker.ts` (approval tracker, Sign here tags), `departure.ts` (header departure board), `changes.ts` (tracked changes, version history), `strike.ts` (the sting strikethrough), `dialog.ts` (attachments).
- `src/sound.ts`: the sound files (`public/sound/`), loaded only once sound is playing; the player's on/off choice.
- `src/style.css`: a credible, modern HR system, built on design tokens (CSS custom properties) at the top of the file.
- `tests/assessment.spec.ts`, `tests/stage2.spec.ts`, `tests/stage3.spec.ts`: player journeys by stage (after phase 17; `stage4.spec.ts` belongs to the previous game). `tests/ui.spec.ts`: the interface components, and axe checks. `tests/sound.spec.ts`: sound.
- `docs/`: the story bible, the roadmap, per-stage wording (`opening-sequence.md` for Stage 1, `stage-2.md`, `stage-3.md`), the shared interface (`ui.md`), sound (`sound.md`), asset prompts, and `prototype/` (reference only, never shipped).

Each stage has its own `src/stages/stageN.ts` and `docs/stage-N.md`. Keep `content.ts` and `state.ts` as the shared core.

## Hard rules

1. **Wording first.** For any change to player-facing wording or story, update the relevant `docs/` file and commit it separately, before the implementation commit, so wording can be reviewed on its own. Keep docs consistent with `docs/story-bible.md`.
2. **Save format.** Any change to the shape of `State` or `Event` bumps `saveVersion` and `storageKey`, and `restore()` validates every field. Old saves start fresh.
3. **Tests.**
   - Every new player-visible behaviour gets a Playwright test, including keyboard use and reload recovery for new screens, and a phone check (390×844) for new layouts.
   - Tests check behaviour and the key strings (stings, the departure, endings, log lines that matter), not every sentence, so wording can change without rewriting the suite.
   - Use `page.clock` for anything that depends on time.
   - Build and the full suite pass before merging.
   - Before merging, run a scripted playthrough that takes screenshots at desktop 1280 and phone 390, and look at them.
4. **Accessibility.** Native controls, visible focus, text equivalents for every graphic (matrix tiles, portraits, signature), no information carried by sound alone, and respect `prefers-reduced-motion`.
5. **Privacy.** No network requests at runtime beyond the game's own files. Browser signals (time, time zone, visibility, pointer, typed input) stay in the browser. Escape all player-entered text.
6. **Assets.** Raw images in `assets/raw/` (not shipped). Processed images in `public/` as compressed WebP, under 40 KB each where possible, always with alt text. Faces are AI-generated fictional people only.
7. **Commits and PRs.** Clear messages. Raise `package.json` `version` (minor) for each prototype. Never commit secrets. Never force-push `main`.
8. **Deploys.**
   - Only the **"Deploy to GitHub Pages"** workflow (`.github/workflows/pages.yml`) deploys; Pages' source must be **GitHub Actions**. If a "pages build and deployment" run appears, the Pages source has been switched back to "Deploy from a branch". Tell the owner, because that run publishes raw source and blanks the site.
   - Keep `vite.config.ts` `base: '/Aptitude-Pending/'`.
   - The cloud session cannot dispatch or re-run workflows; a merge to `main` triggers the deploy.
9. **Scope.** Do not rebuild anything listed in the bible's *Cut from v1* section, or start the roadmap's *Later* items, unless the owner asks.

## Design principles

Use judgement with these (see "How to read these instructions"). The bible and `docs/ui.md` say more.

- **Brisk, not long.** No screen exists to fill time; nothing should feel like a chore. If something feels like padding, flag it in the report rather than quietly cutting it.
- **Ordinary first, and every ordinary answer comes back.** Stage 1 reads as a real job application until Item 03. Each ordinary question is used later, in the player's own words; a question used for nothing is padding.
- **Stage 1 lies once; after that, nothing is overridden.** Item 03 is the only response recorded differently from the player's choice. After it, a response is recorded exactly as made, signed in the player's name, or it cannot be applied at all. Prefer consequences the player caused over things done to them.
- **Every choice costs someone, and the cost is written beside the button.** No option protects everyone. Uncertainty belongs in the story (is the Interruption real?), never in what a button does.
- **People and hands over machinery.** When a moment needs more weight, give it to a person (a message, a reply, a face, something they made) or to the player's own hand (their signature, their initials, their drawing), not to a new interface component. A new interaction earns its place only if a real portal would do it, it is recorded, it comes back later, and it is fully accessible; roughly one per stage.
- **The interface explains itself; only the story withholds.** Every control, number and label says what it is in words. Leave roughly one thing per stage deliberately unexplained (the precedent count is shown from Item 03 and explained only by 0402's notes). Outlined portraits are the one standing unexplained motif. The human questions are answered by the end (what approval does, what "no place" means); the cosmology is not.
- **One new thing per screen, and point at it.** Each piece of information appears in one place. Noticing notes ("You took 31 seconds…") are used sparingly.
- **Structure and time.**
  - Stages follow each other straight away ("Assignment N begins now"). No timed unlocks.
  - Until the offer, the header shows the posting's closing time in words ("Applications close 23:59 (your time)"). From the offer on it shows Intake 15's departure ("Intake 15 coach departs 22:55"), never a bare clock time or a countdown. It only moves earlier: show old → new (old struck through), announce it in the click path, and log it ("Intake 15 departure: 23:40 → 22:55").
  - **The departure is real.** If it passes after the player accepts, the coach leaves and the game goes to the Left behind ending. That is the only thing in the game that happens on a timer. Every playtest switch for Stages 2–3 also has a way to shorten or skip the clock.
  - Each stage has one sting the player must act on, in the main column and the click path. Vary its shape from stage to stage.
  - Photos are attachments, opened on request. The player never leaves the portal.
- **Tone.** Plain, deliberate and polite. Nothing that reads as a bug, ever; no glitches, no jump scares, no villain speeches. The Service never says "I", and says "We" once. Outlined means out. Lean on genre where it serves people: things that change while unseen, found notes, isolation that grows, a twist that recasts an earlier answer.
- **Sound.** On by default from the player's first click (Start application), nothing loaded before it. The sound button turns it off, and an "off" choice is remembered and respected. Every sound has an on-screen equivalent (see `docs/sound.md`).

## Playtest switches

- `?t=stage2` opens Stage 2 straight away, filling in Stage 1 (accepted). `?t=stage3` opens Departure, filling in every earlier stage. Keep one such switch per stage. `&fast` with any of them sets the departure a few minutes away, to reach Left behind quickly.
- `?t=epilogue` shows the next-morning page straight away, filling in an ending if needed.
- Endings offer "Start a new application".
- Anything that waits on the clock gets a switch, so the owner never has to wait.
