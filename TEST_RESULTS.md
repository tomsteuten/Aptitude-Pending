# Test results — Northgate 1.11.0

Verified 15 December 2026 in Cloud, Chromium, at desktop 1280×800 and phone 390×844. Production build includes both `/` and `/town/` with the unchanged Vite base `/Aptitude-Pending/`.

## Release gates

| Check | Result |
|---|---|
| `npm run build` | PASS. Town JavaScript approximately 139.7 kB / 47.1 kB gzip; no added dependencies or runtime raster/audio downloads. |
| Final full suite | PASS: **334 passed**, two existing SHOTS-gated specs run separately (12.5m). |
| Scripted visual journeys | PASS: **four capture/journey checks** (55.8s); 50 screenshots. |
| Independent review / re-check | One Major and two Minor from independent review, plus a Minor departure-card finding from the author’s capture audit; all fixed and confirmed fixed in fresh production contexts. No outstanding confirmed Blocker/Major/Minor. [Report](docs/town-review.md). |
| Frame cost (average measured JavaScript frame time) | **2.45 ms** desktop, **1.75 ms** phone, below 8 ms. This is not a GPU frame-time or real-device FPS claim. |
| Original portal | All original tests retained; runtime source, public assets, root HTML and Vite configuration unchanged. The package/build version advances to 1.11.0. |
| Pages configuration | GitHub API reports `build_type: workflow`. Only the correct Deploy to GitHub Pages workflow observed. Exact-SHA deployment outcome is recorded on [PR #66](https://github.com/tomsteuten/Aptitude-Pending/pull/66). |

## Acceptance coverage

- AC1–AC12: existing ending journeys (including both withdrawals), truth delivery/relationship variants, canon, departure moves, movement/collisions, corruption/reload, accessibility, phone fit, privacy/console and frame-cost checks retained. Original regressions all run alongside the town. The independent review and visual evidence supplement automated assertions.
- AC13: Controls opens by keyboard/touch; every Tab/Shift+Tab stays inside from the initial heading; Escape returns focus. Navigation-hint dismissal survives reload. Axe checks and 390×844 coverage included.
- AC14: town-only seat wording across orientation/decisions/outcomes/truth/news, with player names preserved; pre-04:00 starts use that day's upcoming 23:59, verified with `page.clock`.
- AC15: every completed keyboard step persists even when the previous random-save branch never fires. Opening the phone stops a real Places walk, which stays stopped after closing and reloading.
- AC16: viewport-contained labels clear people and HUD; phone camera prevents the north-edge HUD overlap. Reduced motion produces an unchanged waiting scene; normal drizzle animates. Original coach/facade art is cached, and frame cost remains under target.
- AC17: local foley nodes, distance/stereo ambience, mute/storage/visibility handling, native voicemail mute and news sound control verified. Visibility signalling is simulated deterministically for the audio assertion; headless browsers are not listening tests.
- AC18: optional resident conversation keeps the key record note and adds a domestic line; tested with phone layout and keyboard-accessible controls.
- Additional review regressions: pending 0347 intervention disables signing, finishes once through reload, lets a second Ellery placement stick, and cannot mutate the signed list later. All phone panel action targets meet 44px. See `intervention.spec.ts`, `polish.spec.ts`, `atmosphere.spec.ts`, and uninterrupted `journey.spec.ts`.

## Before / after visual evidence

All 36 baseline captures and all 50 release captures were inspected. Full PNG captures remain in ignored `artifacts/before/` and `artifacts/after/`; WebP contact sheets and representative images below are committed.

| View | Before | After |
|---|---|---|
| Home | [Desktop](docs/evidence/before-desk-02-home-evening.webp) | [Desktop](docs/evidence/after-desk-02-home-evening.webp) |
| Coach / departure | [Desktop](docs/evidence/before-desk-13-departure.webp) | [Desktop](docs/evidence/after-desk-14-departure.webp) |
| People and labels | [Phone](docs/evidence/before-phone-05-haddad-street.webp) | [Phone](docs/evidence/after-phone-06-haddad-street.webp) |

Baseline contact sheets: desktop [1](docs/evidence/before-desk-sheet-1.webp), [2](docs/evidence/before-desk-sheet-2.webp), [3](docs/evidence/before-desk-sheet-3.webp); phone [1](docs/evidence/before-phone-sheet-1.webp), [2](docs/evidence/before-phone-sheet-2.webp), [3](docs/evidence/before-phone-sheet-3.webp).

Release contact sheets: desktop [1](docs/evidence/after-desk-sheet-1.webp), [2](docs/evidence/after-desk-sheet-2.webp), [3](docs/evidence/after-desk-sheet-3.webp), [4](docs/evidence/after-desk-sheet-4.webp); phone [1](docs/evidence/after-phone-sheet-1.webp), [2](docs/evidence/after-phone-sheet-2.webp), [3](docs/evidence/after-phone-sheet-3.webp), [4](docs/evidence/after-phone-sheet-4.webp); uninterrupted journeys [desktop](docs/evidence/after-journey-desk-sheet-1.webp), [phone](docs/evidence/after-journey-phone-sheet-1.webp).

The uninterrupted journeys complete the actual application, Acts 2–4, truth, reload and next morning by desktop keyboard and phone touch, without resetting to later-act switches. They use reduced-motion walk-to destinations to keep the scripted journey quick; normal keyboard/touch walking is verified separately. The screenshot-only spec additionally covers every act through the documented playtest switches.

## Negative controls and honest run history

Assertions were checked with fixes temporarily reverted for: pre-04:00 date, deterministic step saves, continued walking behind the phone, camera/HUD overlap, toast occlusion of sheets, viewport labels (412.75px right edge on a 390px screen without fix), in-tab mute with blocked storage, native-recording mute, first-Tab focus trap, 44px phone actions and pending-intervention approval availability. Each failed for the expected behavioural assertion. Sources were restored before passing runs. Departure cards were separately checked without panel hiding, below-HUD positioning and ending cleanup: all assertions failed for the expected overlaps or stale-card state. The seat adapter was also reverted only in one isolated browser's module response; its Seats assertion failed while the rest of the game still loaded. It did not mutate the source used by other runs.

P1 build/full suite: 320 passed (10.1m), with the two existing on-demand screenshot tests run separately (2 passed). One intermediate screenshot run lost its shared test-owned server and failed with CONNECTION_REFUSED; it was repeated on a persistent independent server. An intermediate targeted run was invalidated by an HMR source update; its stable re-run passed all 14 checks. The first release-wide run was deliberately stopped when independent re-review found the first-Tab gap; the fix and stronger test were then verified and the full suite restarted. A three-worker run hit the unchanged 30-second limits in the original Stage 3 axe test and town application journey; it was stopped and the suite restarted at its configured two workers, with no changes to assertions or timeouts. The independent review browser was closed before that run. A subsequent complete run passed 332 tests and four capture/journey checks. Inspection of its 50 captures revealed a temporary departure card covering forms and lingering into morning on a fast path. Those fixes gained two notice tests and immediate ending-clear assertions; the build and full suite were repeated for the revised candidate. No tests were weakened, skipped or removed to create a pass. The only routine skips are the existing screenshot specs that require SHOTS; their separate successful run is recorded above.

## Reproduce and deploy

```sh
npm run build
npm test
SHOTS=/tmp/northgate-shots npx playwright test tests/town/shots.spec.ts tests/town/journey.spec.ts
```

Chromium is already provided here; no Playwright browser installation was run. [Deployment and recovery instructions](docs/town-release.md), [asset sources/licences](docs/town-assets.md), [independent findings and fixes](docs/town-review.md).

Live-site browser navigation at both sizes was attempted and blocked by the Cloud CONNECT policy (403 / ERR_TUNNEL_CONNECTION_FAILED). Local testing uses the latest checked-out source and production build. Deployment-workflow success must not be described as a live browser check. Chromium emulation does not verify Safari, physical phones, screen-reader use, audible sound quality or human fun/pacing.
