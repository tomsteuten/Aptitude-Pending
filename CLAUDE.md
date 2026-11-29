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
- `src/main.ts`: rendering and input, and the sidebar (steps, Intake 15 departure, log). It re-renders the page on navigation and updates regions in place otherwise.
- `src/ui/`: the portal's shared interface components (wording in `docs/ui.md`): `notify.ts` (bell and toasts), `presence.ts` (coordinators online, 0347's chip and pointer), `tracker.ts` (approval tracker, Sign here tags, skeletons), `departure.ts` (header departure board), `changes.ts` (tracked changes, banner, version history), `strike.ts` (the sting strikethrough), `dialog.ts` (attachments and "View changes").
- `src/style.css`: plain corporate-portal styling.
- `tests/assessment.spec.ts`, `tests/stage2.spec.ts`: player journeys. `tests/ui.spec.ts`: the interface components, and axe checks on each stage's main screens.
- `docs/`: the story bible, the roadmap, per-stage wording (`opening-sequence.md` for Stage 1, `stage-N.md` for later stages), the shared interface (`ui.md`), and asset prompts.

Each new stage gets its own `src/stages/stageN.ts` and `docs/stage-N.md`. Keep `content.ts` and `state.ts` as the shared core.

## Rules

1. **Wording first.** For any change to player-facing wording or story, update the relevant `docs/` file and commit it separately before the implementation commit, so wording can be reviewed on its own. Keep docs consistent with `docs/story-bible.md`.
2. **Save format.** Any change to the shape of `State` or `Event` bumps `saveVersion` and `storageKey`, and `restore()` validates every field. Old saves start fresh.
3. **Tests for every behaviour, then a scripted playthrough.**
   - Every new player-visible behaviour gets a Playwright test. Cover keyboard use and reload recovery for new screens, and add a mobile check (390×844) for new layouts.
   - Use `page.clock` for anything that depends on time.
   - Before merging, run a scripted playthrough that takes screenshots, and look at them (desktop 1280 and mobile 390).
4. **Accessibility.** Native controls, visible focus, text equivalents for every graphic (matrix tiles, portraits, signature), no information carried by sound alone, and respect `prefers-reduced-motion`.
5. **Structure and time** (see the bible):
   - Stages follow each other straight away ("Assignment N begins now"). No timed unlocks.
   - Intake 15's departure is always in the sidebar as a clock time. Completing a stage moves it earlier (logged as "Intake 15 departure: 23:40 → 22:55"). It is never a ticking countdown, and nothing fails on a timer.
   - Each stage has one sting in the main column, in the click path: the player's input beside what was recorded, with their signature, and an action they must take.
   - Photos are attachments ("Site record · uploaded by …"), opened on request. The player never leaves the portal.
6. **Tone** (see the bible):
   - Plain, deliberate and polite. Nothing that reads as a bug, no glitch effects, no villain speeches.
   - The Service never says "I".
   - Outlined means out.
7. **Privacy.**
   - No network requests at runtime.
   - Browser signals (time, time zone, visibility, pointer, typed input) stay in the browser, and the footer's "nothing is sent anywhere" must stay true.
   - Escape all player-entered text.
8. **Assets.**
   - Raw images go in `assets/raw/` (not shipped).
   - Processed images go in `public/` as compressed WebP, under 40 KB each where possible, and always with alt text.
   - Faces must be AI-generated fictional people.
9. **Commits and PRs.**
   - Clear messages.
   - Raise `package.json` `version` (minor) for each prototype.
   - Never commit secrets.
   - Never force-push `main`.
10. **Deploys.**
   - Only the **"Deploy to GitHub Pages"** workflow (`.github/workflows/pages.yml`) deploys; Pages' source must be **GitHub Actions**. If a "pages build and deployment" run appears, the Pages source has been switched back to "Deploy from a branch". Tell the owner, because that run publishes raw source and blanks the site.
   - Keep `vite.config.ts` `base: '/Aptitude-Pending/'`.
   - The cloud session cannot dispatch or re-run workflows; a merge to `main` triggers the deploy.

## Playtest switches

- `?t=stage2` / `?t=stage2-declined` open Stage 2 straight away, filling in Stage 1 (accepted or declined) if needed. Each new stage adds `?t=stageN`, which fills in every earlier stage.
- `?t=epilogue` shows the next-morning epilogue straight away, filling in an ending if needed.
- Endings offer "Start a new application".
- Anything that waits on the clock gets a switch, so the owner never has to wait.
