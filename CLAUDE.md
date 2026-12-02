# CLAUDE.md

Standing instructions for Claude working in this repository. Read `docs/roadmap.md` and `docs/story-bible.md` before starting any phase.

## How to read these instructions

There are two kinds of instruction here, and they are meant to be read differently.

- **Hard rules** are constraints. Follow them exactly, every time.
- **Design principles** describe what the game should feel like. Use judgement: apply them where they help the player, and say in the report where you made a trade-off. They are not targets to enforce mechanically. Do not write tests, budgets or counters to police them, and do not remove or shorten content just to satisfy one.

Numbers in the docs (minutes, counts, durations) are examples or current values unless a hard rule says otherwise.

**Report, don't silently cut.** If you remove, shorten, merge or leave out anything the player would notice (a screen, a line, a behaviour, a test), list it in the final report with the reason. When an instruction seems to require something odd, ask or flag it rather than following it literally.

## The project

Aptitude Pending is a short, browser-only narrative game: a job application that turns on the player. It is played in one sitting: Stage 1 (the application, "Day 1"), then Stages 2–4, played straight on. Intake 15's departure, a real local clock time that moves earlier as the evening goes on, carries the pressure. It is built with TypeScript and Vite, with no framework and no backend, and progress is saved in localStorage. It deploys to GitHub Pages at https://tomsteuten.github.io/Aptitude-Pending/.

The game is mid-pivot (see the roadmap): all four stages are built. Stage 3, the night shift, merged the old Stages 3 and 4; Stage 4, *Departure*, is the final screen and its four endings, each followed straight away by the next morning.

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
- `src/stages/stageN.ts`: each stage's screens behind the shared `Stage` interface in `src/stages/types.ts`. `stage1.ts` is the application; `epilogue.ts` is the next-morning page.
- `src/main.ts`: rendering and input, the header (departure, bell), and the sidebar (steps, online count, log; on a phone, the status row and Details). It re-renders the page on navigation and updates regions in place otherwise.
- `src/ui/`: the portal's shared interface components (wording in `docs/ui.md`): `notify.ts` (bell and toasts), `presence.ts` (coordinators online, 0347's chip and pointer), `tracker.ts` (approval tracker, Sign here tags), `departure.ts` (header departure board), `changes.ts` (tracked changes, version history), `strike.ts` (the sting strikethrough), `dialog.ts` (attachments).
- `src/sound.ts`: the sound files (`public/sound/`), loaded only once sound is playing; the player's on/off choice.
- `src/style.css`: a credible, modern HR system, built on design tokens (CSS custom properties) at the top of the file.
- `tests/assessment.spec.ts`, `tests/stage2.spec.ts`, `tests/stage3.spec.ts`, `tests/stage4.spec.ts`: player journeys by stage. `tests/ui.spec.ts`: the interface components, and axe checks. `tests/sound.spec.ts`: sound.
- `docs/`: the story bible, the roadmap, per-stage wording (`opening-sequence.md` for Stage 1, `stage-N.md` for later stages), the shared interface (`ui.md`), sound (`sound.md`), and asset prompts.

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
- **Stage 1 lies; later stages don't need to.** After the application, the player's choices are recorded as made, in their own name. Prefer consequences the player caused over overrides done to them.
- **People and hands over machinery.** When a moment needs more weight, give it to a person (a message, a reply, a face, something they made) or to the player's own hand (their signature, their initials, their drawing), not to a new interface component. A new interaction earns its place only if a real portal would do it, it is recorded, it comes back later, and it is fully accessible; roughly one per stage.
- **The interface explains itself; only the story withholds.** Every control, number and label says what it is in words. Leave roughly one thing per stage deliberately unexplained. Outlined portraits are the one standing unexplained motif.
- **One new thing per screen, and point at it.** Each piece of information appears in one place. Noticing notes ("You took 31 seconds…") are used sparingly.
- **Structure and time.**
  - Stages follow each other straight away ("Assignment N begins now"). No timed unlocks, and nothing fails on a timer.
  - Intake 15's departure is always in the header, labelled in words ("Intake 15 coach departs 22:55"), never a bare clock time or a countdown. When it moves, show old → new (old struck through), announce it in the click path, and log it ("Intake 15 departure: 23:40 → 22:55").
  - Each stage has one sting the player must act on, in the main column and the click path. Vary its shape from stage to stage.
  - Photos are attachments, opened on request. The player never leaves the portal.
- **Tone.** Plain, deliberate and polite. Nothing that reads as a bug (the Unapplied ending's freeze is the single exception), no villain speeches. The Service never says "I". Outlined means out.
- **Sound.** On by default from the player's first click (Start application), nothing loaded before it. The sound button turns it off, and an "off" choice is remembered and respected. Every sound has an on-screen equivalent (see `docs/sound.md`).

## Playtest switches

- `?t=stage2` / `?t=stage2-declined` open Stage 2 straight away, filling in Stage 1 (accepted or declined) if needed. `?t=stage3` / `?t=stage3-declined` do the same for Stage 3, filling in every earlier stage. `?t=stage4` / `?t=stage4-declined` open the final stage, *Departure*. Keep one such switch per stage.
- `?t=epilogue` shows the next-morning page straight away, filling in an ending if needed.
- Endings offer "Start a new application".
- Anything that waits on the clock gets a switch, so the owner never has to wait.
