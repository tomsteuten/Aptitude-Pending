# Aptitude Pending

A provisional, browser-only disputed-record mystery prototype. No plot, antagonist, or explanation is fixed. No external AI, backend, timer, score, or personality inference.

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

Playwright starts the Vite server when required. Tests use `/usr/bin/chromium` when present, or `CHROMIUM_PATH` if provided. On other machines, install Playwright's Chromium with `npx playwright install chromium`; this needs access to Playwright's browser download hosts. The cloud machine already has Chromium, so no browser download is required.

The tests cover acceptance, revisiting, evidence rejection, unlocking comparison, the second finding, keyboard operation, persistence, invalid saves, unavailable storage, and mobile layout. Screenshots are generated in ignored `test-results/`. Validation is Chromium-only; no claim of a full screen-reader or cross-browser audit.

## Playtest (contains spoilers)

Complete the practice and three items. At review, either accept the summary or revisit Item 01. Its staffing table totals 18 + 12 = 30, while R-01 says 34. Challenge using exactly the two staffing entries. This unlocks a comparison tool. Compare R-02 with Item 02: approval at 12:15 requires next-working-day dispatch, contradicting the recorded same-day claim. Attach the contradiction and complete with findings. Acceptance remains a valid completion path and review can be reopened.

Answers need not be correct to investigate: evidence, rather than the player's answer or a hidden score, establishes each challenge. Saved data stays in localStorage under `aptitude-pending:v1`, per browser and origin. Start a new session on the completion screen to reset it; confirmation protects existing progress. Reload preserves selections, the current screen, findings, and unlocked capability. With storage disabled, the tab remains playable but cannot retain progress after reload.

## Structure

- `src/content.ts`: original questions, source records, evidence labels.
- `src/state.ts`: progression, evidence validation, versioned saved state.
- `src/main.ts`: accessible DOM rendering and input handling.
- `src/style.css`: responsive assessment presentation.
- `tests/assessment.spec.ts`: browser-level player journeys.

## Inspiration and scope

The supplied `raven_assessment_review.pdf` describes 23 photographed questions and two assistant-answer revisions after user challenges. It explicitly states that recorded answers were not independently verified. Its practice/item organisation and the distinction between a recorded assertion and a verified conclusion inform this prototype. The document is not used as an answer key; its photographed question content and personal material are not shipped in this repository. The first inspected practice screenshot appears to be a practice website, so it is not treated as proof of the real assessment platform's design.

All playable questions here are original, simple numerical/verbal items. Raven-style matrices, personality scales, additional modules, timing, scoring, and narrative explanations remain outside this deliberately small slice.

## Next playtest

Watch a new player without coaching. Can they identify the staffing discrepancy, cite both entries, distinguish their response from a source summary, and use comparison on a second record? Note whether they interpret the discrepancy as an intentional investigation or a broken app. Tune evidence wording and pacing before adding lore or new modules.

## GitHub Pages

The Vite base is `/Aptitude-Pending/`. In the repository's **Settings → Pages → Build and deployment**, select **GitHub Actions** as the source. The `Deploy to GitHub Pages` workflow builds on pushes to `main` and publishes only `dist/`. It can also be run manually from Actions after changing the Pages source. Do not publish the repository root as a static site: its index references TypeScript source that must be compiled first.

The deployed site is https://tomsteuten.github.io/Aptitude-Pending/. For a local production check, run `npm run build`, then `npm run preview -- --port 4173 --strictPort` and open the `/Aptitude-Pending/` path. If the repository is renamed, update `base` in `vite.config.ts`.
