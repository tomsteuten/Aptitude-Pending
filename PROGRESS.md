# Progress — town edition

## 2026-12-15 — 1.11.0 live verification (P3 closed)

PR #66 merged as `c0b1660`. **Deploy to GitHub Pages** ran for that exact SHA and succeeded; no *pages build and deployment* run appeared. This session's network allows the Pages host, so the live site was checked in a browser for the first time:

- `/` and `/town/` at 1280×800 and 390×844: HTTP 200, no console or page errors, no requests outside `tomsteuten.github.io`, no horizontal scroll.
- `tests/town/journey.spec.ts` against the live site: **2 passed** (full evening to morning by keyboard at 1280, by touch at 390). Screenshots inspected; the phone board's grey portrait squares were images still loading at capture time (all 64 portraits return 200).
- `tests/assessment.spec.ts` + `tests/truth.spec.ts` against the live site: **60 passed, 2 failed by design** (both read `window.__sound`, which exists only in the dev build).
- Added `playwright.live.config.ts` and `scripts/live-proxy.mjs` so this check can be repeated (test tooling only; no runtime change).

Still unverified: Safari/iPhone, real-device audio, screen readers, and anything about fun or pacing.

## 2026-12-15 — release candidate 1.11.0 (verified)

Build passed. Final configured two-worker suite: **334 passed, 2 existing SHOTS-gated specs skipped (12.5m)**. The separate screenshot/uninterrupted journey run passed **all 4 checks (55.8s)**. All 50 release captures inspected at 1280×800 and 390×844; before/after WebP evidence and run history are in `TEST_RESULTS.md`. No runtime changes after these passing runs. Latest logs: `/tmp/northgate-final-full.log` and `/tmp/northgate-final-shots.log`.

The previous 332-pass candidate exposed a departure-card overlap and a stale morning card during visual inspection. Fixed with two notice tests and immediate ending-clear assertions in both complete journeys; each of the panel, position and ending fixes failed when temporarily removed. The revised candidate was rebuilt and the full suite repeated. A three-worker attempt hit unchanged original/town 30-second test limits; configured two-worker verification passed with unchanged assertions/timeouts. P0–P2 complete; P3 review/evidence/version complete, PR/merge/deployment pending.

Art/audio: original detailed coach, facades/entrances/canopies/skylights, wet roads, reduced-motion-aware drizzle and idle turns, wrapped viewport-contained labels reserving people/HUD space, north-edge phone camera space, local foley/stereo ambience, native-media/hidden-tab mute, news sound control and storage-blocked in-tab mute. Assets documented in `docs/town-assets.md`. Measured JS frame cost after visual changes: 2.45 ms desktop, 1.75 ms phone (under 8 ms).

Independent review used a fresh agent given only production URL, SPEC and read-only rule. Found one Major (quick sign changes an approved board), one Minor (36px phone controls), then another Minor on re-check (first Tab escaped Controls from its heading). All fixed, tested, and confirmed fixed in final fresh-context re-check; no outstanding Blocker/Major/Minor reported. Evidence under `docs/evidence/review-*`. The intervention completes before signing, resolves once on reload, and the second Ellery placement remains the player's decision. All new regressions were verified to fail when fixes were temporarily removed; tests were strengthened to check each Tab, not just the final focus position.

Live Pages host remains blocked with CONNECT 403. GitHub Pages configuration is GitHub Actions (`workflow`); latest observed deploys all used the correct workflow. Release branch pushed and [PR #66](https://github.com/tomsteuten/Aptitude-Pending/pull/66) opened; GitGuardian passed and GitHub reports the PR mergeable. Normal merge and exact-SHA deployment verification follow. Planned deferred scope and phone validation limitations are explicit in `docs/town-release.md`.


Newest first. Read SPEC.md and PLAN.md first.

## 2026-12-14
- M7 re-review: every finding confirmed fixed except one regression, now fixed: Escape pressed with focus outside a dialog re-sent itself until the stack overflowed (page errors; the test now also checks for page errors and fails without the fix). Two overlaps the fixes introduced are also fixed: with the phone open, the departure card sits between the sidebar and the phone and toasts sit below it. Phone toast buttons are 44 px.
- M7: independent review (a separate reviewer played Acts 1–4, the endings, the truth and the morning at 1280 and 390). No blockers. Fixed, each with a test in `tests/town/review.spec.ts` (three checked to fail without their fix):
  - Coordinator 0347 took the door prompt at the Centre and 17 Allotment Lane, and pressing it did nothing. 0347 is no longer something to talk to, and leaves away from you.
  - Act 4 didn't point at the final action. The task now reads *Open the final allocation at the departure point*, and on arrival the prompt offers it first.
  - On desktop the phone covered the departure pill (Item 03's change happened out of sight) and the "brought forward" card. Panels now open below the header; the card centres on the visible town.
  - Stale toasts: Act 1 toasts lingered into Act 2, the phone box kept ringing after it was answered, toasts covered the phone's tabs, the Places list and (later found) the news. Toasts from an earlier act clear; answering the phone box clears its toast; toasts sit beside the phone on desktop, above the HUD buttons on a phone, below Places, and never over the news or the truth.
  - Tab during *Northgate Today* skipped to the end and left a blank screen. Tabbing into the bulletin now hands it to the reader where it stands.
  - The contact at your door was labelled *Coordinator 0347* before the truth. Now only their name.
  - Dialogs now hold focus (Tab wraps) and Escape reaches them from anywhere; About you errors are focused and scrolled into view; endings no longer repeat their headline; the Item 03 receipt keeps name and time on one line; phone objective buttons are 44 px; *Go home* ticks once you are home.
  - Also found while fixing: *Where am I?* said "You are on outside your flat". Places now read naturally (*on*, *in*, *at*).
  - Not changed: "beds" beside "seats" (the original game's wording in `src/content.ts`, shared with the live game); name labels sometimes over sprites (labels avoid each other, not sprites); the task list is in both the sidebar and the phone (by design: the phone is the portal's record); a `?t=` switch left in the URL re-applies on reload (playtest only); playing in the early morning makes the times read oddly (the original game behaves the same way).
- M6: systems tests (`tests/town/systems.spec.ts`): keyboard and WASD walking, walls, tapping to walk, real Places walks, broken saves, reload, phone 390×844 layout and target sizes, axe on title/town/phone/About you/places/conversation/truth/morning/news, Where am I?, frame cost, own-origin network and a clean console.
  - Fixes found by those tests: a quick key tap made mid-step was lost (now queued); the sound button had no name before the game started; the Phone button's name didn't match its label once messages were unread; the news section headings were below contrast; the town page had no favicon (two 404s in the console).
- M3–M5: Acts 2–4, the four endings (plus withdrawals), the truth by Item 07's delivery and the morning (notice, voicemail, call, *Northgate Today*). Journey tests in `act2`, `act3` and `endings` specs. Fixed: the written response was escaped twice on the outcome screen; conversations opened behind the phone.
- M1–M2: the town (60×42 tiles), movement, lighting, the phone portal and Act 1 end to end.
- M0: spec, plan and wording written.


## 2026-12-15 — polish baseline

Working branch: `codex/town-polish`, based on `8b597e1`. Local screenshot journeys: 2 passed (28s), 36 screenshots inspected, including all acts via playtest switches. Evidence: `artifacts/before/`. This is not an uninterrupted full-game run. Live navigation at both viewports failed with `ERR_TUNNEL_CONNECTION_FAILED`; host allowlist change did not complete. Workspace temporarily disconnected (502), then recovered with branch and artifacts intact.

Audit: long labels clip the phone viewport and sit over other sprites; coach has a flat strip-like silhouette; roofs repeat without distinctive entrances; town uses bed wording beside seats; fresh starts before 04:00 anchor the past day; useful navigation controls are explained only at title. NPCs provide little optional context, footsteps/door sounds absent, ambient sound has no stereo position. Static art is plain, not a functional blocker. Walkable interiors, Item 09 and a more complex board are explicitly deferred in SPEC. Neither automated nor agent review establishes fun or pacing.

### P1 verified

Town-only seat wording (including truth/news; player names preserved), upcoming evening date before 04:00, repeatable Controls (?) and first-time navigation hint, seven optional resident lines, deterministic completed-step saves and stopped movement while reading. Seven new browser tests pass; date, random-save and walking-behind-phone regressions each failed with its fix temporarily removed, then passed restored. Two existing town ending expectations changed from bed to seat to match approved wording, without weakening their checks. State shape unchanged; flags remain validated booleans.

Build passed. Full suite: **320 passed, 2 on-demand screenshot tests skipped**, 10.1 minutes. The two screenshot journeys were run separately at baseline and passed. Baseline evidence committed under `docs/evidence/`. GitHub Pages configuration verified `build_type: workflow`; recent deployments all use `Deploy to GitHub Pages`, with no branch-based pages deployment observed.
