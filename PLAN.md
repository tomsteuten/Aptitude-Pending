# Aptitude Pending: Northgate — plan

Milestones for the town edition. Each ends with build + tests green and a commit. Status lives in PROGRESS.md.

| # | Milestone | Done when |
|---|---|---|
| M0 | Spec, plan, wording (`SPEC.md`, `docs/town.md`) | Committed before any code (hard rule 1). |
| M1 | Engine: multi-page Vite entry, map, renderer with lighting, player movement (keys, tap, A*), camera, collisions, HUD shell, save/restore | Walk around the town on desktop and phone; reload keeps position; tests for movement and save. |
| M2 | Act 1: phone app (posting, About you, signature, example, Items 01–08 with matrices, receipt, ranking, offer), Haddad/Okonkwo, Intake 14 walk and coach, departure pill | Act 1 playable end to end with keyboard; tests. |
| M3 | Act 2: Centre, briefing, timetable, applicants, gone person's door, the board with 0347's move, approval sting | Tests. |
| M4 | Act 3: records in places, Ellery's check, phone box voicemail, own record sting, 0347's message | Tests. |
| M5 | Act 4 + truth + morning: departure panel, four endings, glitch, the truth by delivery, morning town, call, news roll | All endings reachable; tests. |
| M6 | Sound, accessibility (axe, reduced motion, Where am I?), phone layout | axe clean; 390×844 screenshots. |
| M7 | Visual polish pass from screenshots; independent review; fixes; re-review | Reviewer findings addressed or listed. |
| M8 | Final: full suite (old + new), TEST_RESULTS.md, deploy notes, push | Pushed to the session branch. |


## Release polish milestones

- [x] P0: baseline screenshot audit, specify essential/deferred work; commit wording separately before code.
- [x] P1: guidance, town terminology, clock handling, resident context, reliable movement saves and reading pauses. Build/full suite green, then commit.
- [x] P2: original pixel art, label placement, reduced-motion-aware weather and ambient life, footsteps/doors/spatial sound. Build/full suite green, visual QA and measured frame cost, then commit.
- [x] P3: fresh read-only review, fix and re-check findings, final evidence, minor version bump, PR/merge/deployment verification. No claim of human fun/pacing validation.

P3 complete: PR #66 merged as `c0b1660`; **Deploy to GitHub Pages** succeeded for that exact SHA, and both games were then checked on the live site (see PROGRESS.md, 2026-12-15 live verification).
