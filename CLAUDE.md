# CLAUDE.md

Standing instructions for Claude working in this repository. Read `docs/roadmap.md` and `docs/story-bible.md` before starting any phase.

## The project

Aptitude Pending is a browser-only narrative game, a job application that turns on the player. It is played in **one evening**: Stage 1 (the application, "Day 1") and then Stages 2–5, played straight on in the same sitting. There is no next-day unlock; Intake 15's departure, a real local clock time that moves earlier with each stage, carries the pressure. Only the epilogue waits for the next morning. It is built with TypeScript and Vite, with no framework and no backend, and progress is saved in localStorage. It deploys to GitHub Pages at https://tomsteuten.github.io/Aptitude-Pending/.

## How the owner works with you

- The owner drives work with one-line prompts such as **"Do phase N and merge."** Treat that as authorisation to build, test, open a PR, and **merge it into `main`** once build and tests pass. That merge is what deploys.
- Minimise interruptions. If decisions really need the owner, batch them into **one** question set at the start. Otherwise make sensible choices and list them in the final report.
- The final report: what changed (player-facing, in plain words), validation results, anything to check on the phone, and the next phase's one-line prompt.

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
- `src/ui/`: the portal's shared interface components (wording in `docs/ui.md`): `notify.ts` (bell and toasts), `presence.ts` (coordinators online, 0347's chip and pointer), `tracker.ts` (approval tracker, Sign here tags, skeletons), `departure.ts` (header departure board), `changes.ts` (tracked changes, banner, version history), `strike.ts` (the sting strikethrough), `dialog.ts` (attachments and "View changes").
- `src/style.css`: a credible, modern HR system, built on design tokens (CSS custom properties) at the top of the file.
- `tests/assessment.spec.ts`, `tests/stage2.spec.ts`: player journeys. `tests/ui.spec.ts`: the interface components, and axe checks on each stage's main screens.
- `src/sound.ts`: the sound files (`public/sound/`), loaded only once sound is playing; the player's on/off choice.
- `tests/stage3.spec.ts`, `tests/stage4.spec.ts`: Stage 3 and Stage 4 journeys.
- `docs/`: the story bible, the roadmap, per-stage wording (`opening-sequence.md` for Stage 1, `stage-N.md` for later stages), the shared interface (`ui.md`), sound (`sound.md`), and asset prompts.

Each new stage gets its own `src/stages/stageN.ts` and `docs/stage-N.md`. Keep `content.ts` and `state.ts` as the shared core.

## Rules

1. **Wording first.** For any change to player-facing wording or story, update the relevant `docs/` file and commit it separately before the implementation commit, so wording can be reviewed on its own. Keep docs consistent with `docs/story-bible.md`.
2. **Save format.** Any change to the shape of `State` or `Event` bumps `saveVersion` and `storageKey`, and `restore()` validates every field. Old saves start fresh.
3. **Tests for every behaviour, then a scripted playthrough.**
   - Every new player-visible behaviour gets a Playwright test. Cover keyboard use and reload recovery for new screens, and add a mobile check (390×844) for new layouts.
   - Tests check behaviour and the key strings (stings, the departure, endings, log lines that matter), not every sentence, so wording can change without rewriting the suite.
   - Use `page.clock` for anything that depends on time.
   - Before merging, run a scripted playthrough that takes screenshots, and look at them (desktop 1280 and mobile 390).
4. **Accessibility.** Native controls, visible focus, text equivalents for every graphic (matrix tiles, portraits, signature), no information carried by sound alone, and respect `prefers-reduced-motion`.
5. **Structure and time** (see the bible):
   - Stages follow each other straight away ("Assignment N begins now"). No timed unlocks.
   - Intake 15's departure is always visible in the header, labelled in words ("Intake 15 coach departs 22:55"), never as a bare clock time. Completing a stage moves it earlier: shown as old → new (old struck through), announced in the click path before the next stage, and logged as "Intake 15 departure: 23:40 → 22:55". It is never a ticking countdown, and nothing fails on a timer.
   - Each stage has one sting, in the main column and in the click path, that the player must act on. Its shape varies by stage so it does not become a formula; the player's signature is optional.
   - Photos are attachments ("Site record · uploaded by …"), opened on request. The player never leaves the portal.
6. **Clarity** (see the bible and `docs/ui.md`):
   - The interface explains itself; only the story withholds. Every control, number and label says what it is in words.
   - At most one deliberately open question per stage. Outlined portraits are the one standing unexplained motif.
   - One new thing per screen, and point at it. Each piece of information appears in one place.
   - At most one noticing note on screen per stage; the rest are recorded silently.
   - Sound is on by default and starts at the player's first click (Start application); nothing is loaded before it. The sound button turns it off, and an "off" choice is remembered and always respected. Every sound has an on-screen equivalent (see `docs/sound.md`).
7. **Tone** (see the bible):
   - Plain, deliberate and polite. Nothing that reads as a bug, no glitch effects, no villain speeches.
   - The Service never says "I".
   - Outlined means out.
8. **Privacy.**
   - No network requests at runtime.
   - Browser signals (time, time zone, visibility, pointer, typed input) stay in the browser. Nothing is sent anywhere; the page no longer needs to say so (the footer was removed in prototype 12).
   - Escape all player-entered text.
9. **Assets.**
   - Raw images go in `assets/raw/` (not shipped).
   - Processed images go in `public/` as compressed WebP, under 40 KB each where possible, and always with alt text.
   - Faces must be AI-generated fictional people.
10. **Commits and PRs.**
   - Clear messages.
   - Raise `package.json` `version` (minor) for each prototype.
   - Never commit secrets.
   - Never force-push `main`.
11. **Deploys.**
   - Only the **"Deploy to GitHub Pages"** workflow (`.github/workflows/pages.yml`) deploys; Pages' source must be **GitHub Actions**. If a "pages build and deployment" run appears, the Pages source has been switched back to "Deploy from a branch". Tell the owner, because that run publishes raw source and blanks the site.
   - Keep `vite.config.ts` `base: '/Aptitude-Pending/'`.
   - The cloud session cannot dispatch or re-run workflows; a merge to `main` triggers the deploy.

## Playtest switches

- `?t=stage2` / `?t=stage2-declined` open Stage 2 straight away, filling in Stage 1 (accepted or declined) if needed. `?t=stage3` / `?t=stage3-declined` open Stage 3, filling in Stages 1 and 2. `?t=stage4` / `?t=stage4-declined` open Stage 4, filling in Stages 1 to 3. Each new stage adds `?t=stageN`, which fills in every earlier stage.
- `?t=epilogue` shows the next-morning epilogue straight away, filling in an ending if needed.
- Endings offer "Start a new application".
- Anything that waits on the clock gets a switch, so the owner never has to wait.
