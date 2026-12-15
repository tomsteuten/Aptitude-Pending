# Test results — town edition

Run on 14 December 2026 in the cloud container (headless Chromium, Playwright). Acceptance criteria are in SPEC.md.

## Suites

| Suite | Result |
|---|---|
| `npm run build` (`tsc --noEmit` + Vite, both pages) | Pass. `dist/town/index.html` + `town-*.js` (≈128 kB, 43 kB gzip). |
| Full suite `npm test` (the original game + the town edition) | **313 passed**, 0 failed, 0 flaky (5.9 min), after the review fixes. |
| `tests/town/` (act1, act2, act3, endings, systems, review) | 46 passed; `shots.spec.ts` (2) runs only with `SHOTS=<folder>`. |

## Acceptance criteria

| AC | Evidence | Status |
|---|---|---|
| AC1 builds, loads, no console errors, own origin only | `systems` › *Only the game's own files are requested…* (request + response + console listeners through Act 1, the phone and the morning). Found and fixed: favicon 404s. | Pass |
| AC2 every ending reachable, each with the truth and the morning | `endings` (8 journeys: kept, released, exchange, unapplied, withdraw at Departure, withdraw during the application, early, deliveries) | Pass |
| AC3 keyboard, tap, Places; walls block | `systems` › arrows/WASD, wall, held key, tap-to-walk, real Places walk | Pass |
| AC4 story canon | `act1` (Item 03 receipt, Item 08, 31 of 31), `act2` (Intake 14, 0347 moves Ellery back once, approval), `act3` (Ellery's record, voicemail, own record *Under review*, 0347's message) | Pass |
| AC5 departure pill from Item 03, old → new, logged | `act1` (23:59 → 23:40, log line), `act2`/`act3` moves; `systems` phone pill after Departure | Pass |
| AC6 reload resumes; corrupt save starts fresh | `act1` reload test, `systems` › reload puts you back where you stood; three kinds of broken save | Pass |
| AC7 truth by delivery (4) and relationship (6), contact escaped | `endings` › letter, call, door, relayed, message, voicemail; six relationship lines; `<i>Jo</i>` escaped | Pass |
| AC8 axe clean, keyboard, reduced motion | `systems` axe on title, town, phone, About you, Places, conversation, truth, morning; `endings` axe on *Northgate Today*. Found and fixed: sound button unnamed before start, Phone name/label mismatch, news heading contrast. Most journeys run with reduced motion; keyboard-only Act 1 in `act1`. | Pass |
| AC9 phone 390×844 | `systems` › no horizontal scroll, HUD buttons ≥ 44 px and on screen, phone app and conversation fit; screenshots below | Pass |
| AC10 frame cost < 8 ms | Measured walking at night (Act 3, darkness + lamps): **1.24 ms** at 1280×800, **0.95 ms** at 390×844 (average JS frame time). Test asserts < 8 ms. | Pass |
| AC11 existing game unaffected | Full suite: all original specs pass | Pass |
| AC12 visual review + independent reviewer | Scripted playthrough at 1280 and 390 (18 screens each) looked at; fixes below. Independent review: 6 major and 7 minor findings, fixed with tests (`review.spec.ts`), re-reviewed; see PROGRESS.md. | Pass |

## Found by looking at the screenshots, and fixed

- The *A job near you* toast stayed over the phone's heading after the phone was opened. Opening the phone now clears it (test added).
- At the allotments (the map's west edge) the player and Ellery stood under the objectives panel. The camera now pans past the edge by the panel's width on desktop (test added; checked that it fails without the fix).
- On a phone, the departure pill was an empty bubble after Departure. It now reads *Departed* (test added).

## How to reproduce

```sh
npm ci --no-audit --no-fund
npm run build
npm test                                   # everything
npx playwright test tests/town/            # the town edition only
SHOTS=/tmp/shots npx playwright test tests/town/shots.spec.ts   # the screenshot playthrough
```

## 15 December 2026 — P1 usability milestone

`npm run build`: pass. Full suite: **320 passed**, two existing on-demand screenshot tests skipped (10.1m). New usability spec: seven passed. Negative controls: date before 04:00, completed-step persistence under `Math.random = () => 0.9`, and walking behind the phone each fail when the relevant fix is temporarily reverted. Source restored before the passing build/full run.

Baseline scripted screenshots: two passed at 1280×800 and 390×844. All 36 captures inspected. Contact sheets: [desktop 1](docs/evidence/before-desk-sheet-1.webp), [2](docs/evidence/before-desk-sheet-2.webp), [3](docs/evidence/before-desk-sheet-3.webp), [phone 1](docs/evidence/before-phone-sheet-1.webp), [2](docs/evidence/before-phone-sheet-2.webp), [3](docs/evidence/before-phone-sheet-3.webp). Live-site navigation failed at both sizes with a blocked CONNECT tunnel; local audit uses latest main source. The original portal's runtime source is unchanged.
