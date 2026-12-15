# Aptitude Pending: Northgate 1.11

Play: https://tomsteuten.github.io/Aptitude-Pending/town/ . The original portal remains at https://tomsteuten.github.io/Aptitude-Pending/ . Both are built and deployed together; the original runtime source is unchanged.

Release pull request: [#66](https://github.com/tomsteuten/Aptitude-Pending/pull/66). Deployment outcome and the exact workflow run are recorded on that PR.

## Player changes

- More detailed coach, house entrances, shop canopies, skylights and wet roads; restrained drizzle and idle turns, with still scenes under reduced motion.
- Labels wrap within the viewport and avoid people and the HUD. The phone camera allows space above the town so people near the north edge remain visible.
- Repeatable Controls (?) explains Places (M), Phone (P), interactions and Where am I?. First-time navigation guidance can be dismissed and remembers that choice.
- Town text consistently uses seats. Fresh applications after midnight use the upcoming evening's closing time. Completed walking steps save reliably; opening a form stops a walk.
- Residents retain their record note and have an additional optional domestic line. No existing story or endings were cut.
- Local footsteps and latch cues, stereo bees and coach ambience; mute works even with storage blocked. Native recordings and the news song mute when sound is off or the tab is hidden. News keeps an accessible Sound control.
- Departure notices stay clear of objectives and reading panels, then clear at endings; their history remains in the header and Coordinator log.
- 0347's intervention cannot change a signed board: it completes before approval, survives reload once, and leaves the player's second Ellery placement intact. Phone actions have 44px targets; dialog focus stays inside from its initial heading.

## Verify locally

The configured environment already provides Chromium; do not install another browser here.

```sh
npm ci --cache /workspace/.npm-cache --no-audit --no-fund
npm run build
npm test
SHOTS=/tmp/northgate-shots npx playwright test tests/town/shots.spec.ts tests/town/journey.spec.ts
npm run preview -- --port 4173 --strictPort
```

Production path: `http://127.0.0.1:4173/Aptitude-Pending/town/`. The uninterrupted journey spec covers a complete evening through truth and morning news by desktop keyboard and phone touch. Screenshot journeys also cover every act using the documented playtest switches. See [test evidence](../TEST_RESULTS.md), [specification](../SPEC.md), and [asset provenance](town-assets.md).

## Deploy and recover

1. Keep `vite.config.ts` base `/Aptitude-Pending/` and repository Settings → Pages → Build and deployment → GitHub Actions.
2. Build and run the full suite, including the original portal. Run the screenshot journeys and inspect the results.
3. Open a PR to `main` and merge normally after verification. Never force-push `main`.
4. The merge triggers **Deploy to GitHub Pages** (`.github/workflows/pages.yml`), which builds both entry points and publishes `dist/`. Confirm that run succeeds for the exact merge SHA before calling deployment complete.
5. If **pages build and deployment** appears, report it: it indicates branch-based publication and can publish raw TypeScript, blanking the site. Restore GitHub Actions as Pages source before another verified merge.
6. To undo a release, revert its merge through a normal PR, verify both games, and merge the revert. Preserve the same Vite base and workflow.

Useful checks: `gh run list --repo tomsteuten/Aptitude-Pending --limit 5` and `gh api repos/tomsteuten/Aptitude-Pending/pages --jq .build_type` (should be `workflow`). Workflow success is deployment evidence. When the session network allows `tomsteuten.github.io`, also check the live site in a browser: `npx playwright test -c playwright.live.config.ts tests/town/journey.spec.ts --trace off` runs any spec against GitHub Pages through `scripts/live-proxy.mjs` (specs that read development-only hooks such as `window.__sound` fail there by design). Older sessions blocked that host with CONNECT 403 and used local production builds instead.

## What remains deliberately out

Walkable interiors, restoring Item 09, arbitrary empty-seat/drag allocation, new voice recordings and broad NPC walking schedules were deferred because they require substantial story, encounter or asset work beyond this polish pass. Movement remains on an interpolated grid; the board remains swaps. The original portal gets no new discovery link in order to keep its runtime unchanged. Its town counterpart already links back to it.

The evidence is Chromium desktop/phone emulation and independent headless review. Safari, real-device audio, screen-reader use and human judgements about fun/pacing remain unverified. The wider narrative has not been shortened to satisfy automated tests.
