# Brief: phase 6e, the morning news (10 December 2026)

A brief for the owner to mark up, and then for the session that builds it. **Build phase 6d first** ([`handover-phase-6d.md`](handover-phase-6d.md)): 6e's headlines use what 6d adds (Colesworths, the pharmacy, the phones), and both phases change the same files. Start the build with: *"Do phase 6e of docs/v2-plan.md and merge."* Before building, check this file for the owner's answers to the open questions below. Any question still unanswered gets the recommended default, listed in the report.

## The problem

The credits roll (phase 6b, `src/stages/epilogue.ts`, wording in `finale.roll` in `src/content.ts`) is the player's results: who boarded, who stayed, the reserved seat, the contact *"Number not connected"*, and the outages *"This morning"*. It plays under the song written for the game, *Your Responses Have Been Saved*. The owner's worry: **people always skip credits**, without realising that this is their own evening's results, with a song made for it. *"Credits"* tells them there's nothing for them here, and *Skip credits* invites them to leave.

The owner wants something that **hooks the player in**, such as fictional disaster news headlines. It needn't count as a credits scene; it can be an informative end to the game.

## The idea: "Northgate this morning"

The roll becomes a **news bulletin** from a fictional local outlet, under the same song. Its hook is that **the player's own decisions are in the news**, mixed in with the outages: the night they just played, reported back to them as other people saw it.

Draft headlines (every one must be true of this run; numbers and names come from the same facts the roll uses now: `finale.roll.departed(n)`, `notDeparted`, the contact, the reserved seat, the outages):

- *"Intake 15 left at 05:40 with {n} aboard"* (or, if it didn't depart: *"Intake 15 did not leave. 30 still in the registration hall."*)
- *"Colesworths confirms rewards data was accessed"*
- *"Two children were not on the transport list"* (only if M. Haddad's children were left off)
- *"Phone networks: some calls may not connect"*
- *"A coordinator named {name} approved the allocation"* (the player's typed name, escaped; see question 3)
- *"R. Ellery stayed. Someone is feeding the bees."* (only if Ellery didn't board)
- *"Hospital postpones planned procedures"*
- *"Coordinator 0418's signature approved Intake 16 at 06:13"*
- The last item reads like an advert, not news: **"Intake 16 applications are now open."**
- After it, the real credits in small type: the song, the people who made the game.

The word *cyber* is allowed here: it's the morning, after the incident notice.

## The skip button

Don't relabel it *New game*: that would skip the last line and the player's record, which are the real ending.

1. **Stop calling it credits.** The bulletin has a name (the outlet's), not *Credits*. *Play credits* → *Read the morning news*; *Play credits again* → *Read the news again*.
2. **The early exit is a choice in the story: "Apply for Intake 16 →".** It ends the bulletin early and lands on the last line, as *Skip credits* does now. It appears after the first few headlines, not straight away.
3. **A small Pause control, always there.** Anything that moves for more than 5 seconds needs a way to stop it (accessibility), which is the job *Skip credits* does today. Esc still stops the bulletin. Under reduced motion it's a still list, as now.

## Rules

*Partly superseded (owner, 11 December 2026): advice aimed at the reader, deaths reported plainly, naming the cyber attacks, and Northgate's own emergency alerts are now allowed in the morning news. See [`stage-4.md`](stage-4.md#phase-6f-draft-the-morning-news-harder). Still standing: fictional organisations only, not styled like a real broadcaster, and never saying what the coaches are for or where they go.*

- **The outlet is fictional** and not styled like any real broadcaster: no red banner, no ticker that copies a real channel, no real presenter names. **Nothing styled like an emergency alert.**
- **Headlines state facts; no advice** (no *"stock up"*, no *"keep cash at home"*).
- Fictional organisations only: Northgate's own services, Harbour Bank, Colesworths, and the made-up phone network (*"Your phone network"*).
- The canon from 6d holds (the attack steals identities; the coaches remove the people they belong to). The bulletin reports symptoms and the player's results. It **never says** what the Interruption is or where the coach goes.
- Sound: the song plays as now. Every headline is on screen, so nothing is carried by sound alone.
- Keep `?t=credits` (rename it only if you keep the old name working too).

## Open questions for the owner (recommended defaults in bold)

1. **The outlet's name.** **"Northgate Today"**, or one of your own. Check it isn't a real outlet.
2. **How many headlines?** **About 12**, including the outages, so each can be read at the song's pace. The full outage list from 6d can sit under them as *"Also this morning"*.
3. **Should the player's typed name appear in a headline?** **Yes, once** (*"A coordinator named {name}…"*), escaped, and never in *Send this to Tom*.
4. **Can a headline be shared?** **Not in 6e.** *Send this to Tom* stays a playtest tool. A shareable "my headline" is a later idea.
5. **Pictures?** **No.** Text only. A news-photo style would push it towards a real broadcaster's look.

## For the build session

- Wording first: the bulletin's wording, with every variant by ending, in `stage-4.md` (a *phase 6e* section after phase 6b's), plus `sound.md` if the song's handling changes, then the code.
- The save format probably doesn't change: the bulletin is drawn from facts already saved, and the `credits` event can keep its name. If it does change, bump it (hard rule 2).
- Tests: every headline variant that depends on the run (departed or not, Haddad's children, Ellery, no contact given), *Apply for Intake 16* by keyboard, Pause, Esc, reduced motion, a reload during the bulletin, and phone 390×844. Update `tests/ending.ts` (`throughTheEnding`) if the controls' names change.
- `package.json` **1.2.0**.
