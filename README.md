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

Playwright starts the Vite server when required. Tests use `CHROMIUM_PATH` if provided, otherwise `/usr/bin/chromium` or `/opt/pw-browsers/chromium` when present. On other machines, install Playwright's Chromium with `npx playwright install chromium`; this needs access to Playwright's browser download hosts. The cloud machine already has Chromium, so no browser download is required.

The tests cover the acceptance path (including reopening review and investigating afterwards), the full investigation path, neutral feedback for unsupported challenges, restriction chronology (including a session that starts before the in-world effective date), the unlocked hold action and its record change, persistent history, reload recovery in each new state, keyboard operation, rejection feedback position at 390×844 and 1280×800, mobile item navigation, old/malformed saves and unavailable storage. Screenshots are generated in ignored `test-results/`. Validation is Chromium-only; no claim of a full screen-reader or cross-browser audit.

## Playtest (contains spoilers)

The opening sequence, exact wording and evidence logic are in [`docs/opening-sequence.md`](docs/opening-sequence.md). In short: four items (Item 02 establishes 30 places), then a review showing 29 admitted and 1 not admitted. Record C-0291 cites the player's Item 03 response as its basis and carries the previous candidate's note. A capacity challenge (accommodation schedule plus allocation summary or bed register) is upheld only as to capacity; the system then cites Restriction E-4. E-4's version history shows it was created one second after the challenge, with an effective date months earlier. Challenging with those three entries grants eligibility review access; placing the exclusion on hold adds a pending Item 05. Confirming the records without investigating is a valid completion path; review can be reopened.

Saved data stays in localStorage under `aptitude-pending:v2`, per browser and origin; older saves restore to a fresh session. Start a new session on the completion screen to reset it. With storage disabled, the tab remains playable but cannot retain progress after reload.

## Structure

- `docs/opening-sequence.md`: player-facing sequence, wording and evidence logic.
- `src/content.ts`: narrative content — questions, records, sources, restrictions, wording.
- `src/state.ts`: progression rules, evidence requirements, chronology, versioned saved state.
- `src/main.ts`: accessible DOM rendering and input handling.
- `src/style.css`: responsive assessment presentation.
- `tests/assessment.spec.ts`: browser-level player journeys.

## Inspiration and scope

The supplied `raven_assessment_review.pdf` describes 23 photographed questions and two assistant-answer revisions after user challenges. It explicitly states that recorded answers were not independently verified. Its practice/item organisation and the distinction between a recorded assertion and a verified conclusion inform this prototype. The document is not used as an answer key; its photographed question content and personal material are not shipped in this repository. The first inspected practice screenshot appears to be a practice website, so it is not treated as proof of the real assessment platform's design.

All playable questions here are original, simple numerical/verbal items. The narrative opening is replaced per prototype; this one replaces the earlier 30/34 staffing content. Raven-style matrices, personality scales, additional modules, timing, scoring, and narrative explanations remain outside this deliberately small slice.

## Next playtest

Automated tests do not answer the iteration question: does a new player notice, care and voluntarily continue? Watch new players without coaching. Measure separately whether they notice 29 + 1 against a capacity of 30 without help, because every later beat depends on it. Then note whether they read C-0291's note, suspect E-4, open its history, and treat the pending Item 05 as a reason to come back.

## GitHub Pages

The Vite base is `/Aptitude-Pending/`. In the repository's **Settings → Pages → Build and deployment**, select **GitHub Actions** as the source. The `Deploy to GitHub Pages` workflow builds on pushes to `main` and publishes only `dist/`. It can also be run manually from Actions after changing the Pages source. Do not publish the repository root as a static site: its index references TypeScript source that must be compiled first.

The deployed site is https://tomsteuten.github.io/Aptitude-Pending/. For a local production check, run `npm run build`, then `npm run preview -- --port 4173 --strictPort` and open the `/Aptitude-Pending/` path. If the repository is renamed, update `base` in `vite.config.ts`.
