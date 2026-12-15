# Independent release review — 15 December 2026

A fresh agent received only the local production URL, `SPEC.md` and a read-only rule. It did not write implementation code or consult the existing tests, progress or history. Browser scripts and evidence were created under `/tmp/northgate-review/`. The production build stayed frozen for each review round.

## Findings and re-checks

| Severity | Reproduction / consequence | Resolution | Re-check |
|---|---|---|---|
| Major | Act 2 → Centre terminal → select Ellery → give C-01 → sign immediately. Outcome named Moreau as excluded; 1.8s later 0347 moved Ellery back, changing the signed list and contradicting the receipt/record. [Evidence](evidence/review-quick-sign-race.webp) | Freeze editing/signing while intervention is pending; finish it once on reload; disallow post-approval intervention. The player's second Ellery placement still sticks. | Desktop and phone fast sign, pending reload, second placement and signed-list stability passed. [Fixed](evidence/review-final-race-desktop.webp) |
| Minor | About you / final allocation on 390×844: Close, Clear, Type instead and typed-signature controls were 36px high. [Evidence](evidence/review-small-targets-phone.webp) | Phone panel buttons and attachment summaries have 44px minimum targets. | About you and final allocation controls measured 44px; scroll width remains 390. [Fixed](evidence/review-final-targets-phone.webp) |
| Minor | Controls initially focuses its heading; first Tab skipped past Close to the underlying Skip to controls link. Enter could focus the obscured objectives. [Evidence](evidence/review-fixed-controls-focus-escape.webp) | Trap Tab from programmatically focused non-interactive content as well as from first/last controls. Strengthened tests check every Tab. | First Tab/Shift+Tab stay on Close at both sizes; Enter closes Controls; Escape restores opener focus. [Desktop](evidence/review-final-controls-desktop.webp), [phone](evidence/review-final-controls-phone.webp) |

## Additional capture audit and re-review

The author's 50-capture uninterrupted audit found a further Minor: a departure card could cover record/final-allocation headings, then linger into the morning on a fast path. [Desktop capture](evidence/review-departure-overlays-desk.webp), [phone capture](evidence/review-departure-overlays-phone.webp). Cards now sit below town objectives on a phone, hide while any reading panel is open, and clear once an ending is reached. Header and Coordinator log retain every move.

The independent reviewer re-checked desktop and 390px phone: no overlap with objectives or panel headings; header and Log remain readable; a quick phone withdrawal through truth and morning (772ms after a fresh transition) leaves no stale card. Desktop confirmation and morning also clear it. Previous allocation, focus and 44px-target fixes still pass. [Transition](evidence/review-departure-transition-phone.webp), [panel](evidence/review-departure-final-panel-phone.webp), [morning](evidence/review-departure-cleared-morning-phone.webp).

The final fresh-context review reported **no outstanding Blocker, Major or Minor** among confirmed findings.

## Coverage and limits

The reviewer played the desktop application through coordinator-kept ending, In person truth, morning notice, voicemail, call and news; keyboard movement and navigation; normal and reduced-motion Places walking. Phone review covered real touch traversal, Controls, Where am I?, the application and final allocation, all-act screenshots via switches, mute and horizontal fit. The full desktop journey produced no page errors or cross-origin requests. Labels and portraits were legible in inspected views.

It did not establish every ending/truth variant, axe, frame costs, corrupted-save handling, a full collision sweep, actual audio quality, emotional impact, fun or pacing. Automated suites cover the functional variants separately; human playtests remain necessary for those experiential judgements. This review is not a claim of human playtesting or live-site browser verification.
