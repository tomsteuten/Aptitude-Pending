# Two AI playtests after 1.0.1 (10 December 2026)

Contains spoilers. Short summaries of two AI playtests passed on by the owner, with what was checked against the code. What came of them is in [`../handover-phase-6d.md`](../handover-phase-6d.md) (section 5) and [`../handover-phase-6e.md`](../handover-phase-6e.md).

## ChatGPT: reviewed prototype 28, not the live game

It says it reviewed *"the Prototype 28 code"* and that *"228 Playwright tests passed"*. The live game is v2, built on prototype 20. Several things it describes don't exist in the live code: an *Apply this change* button, allocation drop-downs, Sami and Leila, 0347's account *"still signing things"*. Its interface points (the current allocation after 0347 intervenes, a visible transport decision for Haddad's children, bed C-30 on the declined route, 24 px drop-downs) are about prototype 28.

What still applies to the story:

- **"The cyber thread works as tampering with records and signatures."** It read the changed Item 03 response and the player's signature reused the next morning as the clearest trail. Taken into the 6d canon: signatures and voices are credentials that keep working without their owner.
- **It suggested a timestamped action by 0347's account on the Stage 3 review**, so every player sees the same evidence. Not taken: in v2, 0347 is a person who stayed (*"on duty"*), not an account someone else took over, so this would change the truth.

## Muse: played the live game

One first-time run, about 7 minutes, on the live game. No quit moments; the allocation board was the one *"moral pause"*. It recalled Sam, Ellery, Haddad, Okonkwo and 0402 afterwards. It got two things wrong: the contact did not *"turn out to be Coordinator 0347"* (one of the ways the truth can arrive is *"Message from Coordinator 0347, on behalf of {contact}"*), and the ranking was not *"because of good health and no dependants"* (the text says two responses could not be scored). Both suggest those two passages get skimmed.

Its fixes, checked against the code:

| # | Finding | Checked | Outcome |
|---|---|---|---|
| 1 | *Choose a bed* does nothing | It focuses and scrolls to the first empty bed; on a desktop nothing visibly happens | Fix in 6d |
| 2 | Item 09's options all labelled *"Card A"* | By design (same letter on every option), but it clashes with *Option A–F* | Fix in 6d |
| 3 | *"30 applicants notified: no place"* when only 2 weren't placed | A real bug: the log line recounts against the current stage's submission once Stage 3 begins | Fix in 6d |
| 3 | *"0419 started"* at two different times | Two meanings of *started*: the application (log) and the job (Ellery) | Fix in 6d: *"took over at six"* |
| 4 | Items 06, 08, 09 don't fit one desktop screen | Not yet measured | Measure in 6d |
| 5 | No single-swap undo | A placed person can already be picked up from their bed | Not fixed; no new mechanics |
| 6 | The sound notice covers the header buttons on arrival | By design for 6 seconds, and tested | Not fixed |

Neither reviewer mentioned the three 6c signs. ChatGPT never saw them, and Muse's run may have come before 1.0.1 was deployed. So there is no evidence yet either way on whether players notice them.

As `CLAUDE.md` says, only people judge fun and pacing. AI playtests are used here for bugs and contradictions.
