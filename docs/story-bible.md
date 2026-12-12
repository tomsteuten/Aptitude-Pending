# Aptitude Pending — story bible

Contains every spoiler. This is the single source of truth for the world, the characters, the secret, and the one-evening, four-stage structure. Player-facing wording lives in [`opening-sequence.md`](opening-sequence.md) (Stage 1, the application) and `stage-N.md` (Stages 2–4; the truth and the next morning are in [`stage-4.md`](stage-4.md)). If a stage file and this bible disagree, update the bible first.

**Rewritten for v2 (8 December 2026).** v2 is prototype 20 (commit `db88f73`) with the 5-minute version's truth (prototype 30, commit `8d6d247`) added as a concrete ending. [`v2-plan.md`](v2-plan.md) decided it and overrides this bible wherever they disagree. Each stage doc ends with a *v2 changes* section that wins over everything above it in that doc.

**Built and planned.** Phase 1 restored prototype 20 unchanged as the live game. Phase 3 built the v2 changes to Stage 1 and Stage 2 (the board, the messages). Phase 4 built the Stage 3 and 4 changes and the truth.

## Logline

A job application for an "Allocation coordinator" quietly records one of your answers differently and ranks you last. Last place is offered the job. Over one evening you approve who boards the coach, in your own name, while Intake 15's departure keeps moving earlier. At the end you decide whose seat, if anyone's, you will take. Then the person you typed in as your emergency contact tells you what you just did, and why they have been inside your application all along.

## What it should feel like

- **Complicity, not jump scares.** The horror is that you did it, through a polite form.
- **Stage 1 lies, and the liar is a person. From Stage 2 on, it doesn't need to.** Two answers are recorded differently from what the player chose, both by Coordinator 0347: *Choice of applicant* (Item 03) and the figures item (Item 08, one figure fewer). Once they are a coordinator, their choices are recorded exactly as made, signed in their name, and applied to people with faces.
- **Plain on the surface.** A credible, modern HR system: friendly, polished and live (see `ui.md`). Nothing is broken; it works as designed. Nothing glitches, with one exception: the Unapplied ending.
- **People over paperwork.** Records and forms are the surface; the people in them are the point.
- **Felt before understood, then understood.** Each stage leaves the player with one clear question. The truth answers every human question in plain words, from a person: who changed the answer, why the player came last, what the coach is, and what their choice did. Only the cosmology stays open.
- **The interface explains itself; only the story withholds.** A player should never wonder what a control, number or label is, only *why* it says what it says. Each stage leaves roughly one thing deliberately unexplained until the truth:
  - Stage 1: *Referred by Coordinator 0347* on the posting, and why Items 03 and 08 were recorded differently;
  - Stage 2: who moves Ellery's card back to Unallocated;
  - Stage 3: 0347's message, *"It's fine here. You'll see. Accept."*
- **Brisk.** Played in one sitting, straight on. No screen exists to fill time.
- **The player never leaves the portal.** Everything arrives as something a portal would show: records, messages, attachments, a voicemail, and at the end a letter, a call, a knock or a message, as the player asked to hear bad news.

## Motifs (keep consistent)

- **Outlined means out.** People given *no place* appear as outline-only cards or faded portraits. Never explained. In hindsight, outlined means spared.
- **"Responses are recorded as applied."** In Stage 1 what you choose and what is recorded differ twice (Items 03 and 08). Later the line stays, and is simply true.
- **Presence.** Other coordinators are online at first (*Coordinators online: 3*), then fewer, until it is only the player. Coordinator 0347 is seen viewing records and once moves R. Ellery's card back to Unallocated.
- **Candidate numbers.** The player is 0418. Ellery is 0291. The previous appointees are 0291 (declined), 0347 (the player's emergency contact, on duty) and 0402 (withdrew). The next person is 0419.
- **0347.** The only number that matters. Before the truth it appears on the posting (*Referred by Coordinator 0347*, and in the previous appointees), on Item 03's receipt (*viewing this record*), on the board, in the night shift's records, and on one message.
- **Local time.** The game uses the player's real clock and time zone: the posting closes *tonight, 23:59*, and Intake 15's departure is a real clock time. It starts at that same 23:59.
- **The deadline.** Until Item 03 the header shows only the posting's closing time (*"Applications close 23:59 (your time)"*): a real job ad doesn't mention a coach. When Item 03 opens it becomes the departure, shown as a change (the old wording struck through), announced and logged. From then on Intake 15's departure is always visible in the header, labelled in words (*"Intake 15 coach departs 22:55"*), and only ever moves earlier. Each move is shown as old → new, the old time struck through, and announced in the click path. It is never a countdown and nothing fails on it: if the time passes, the departure is *"held for the boarding list"*, because the Service cannot send a coach without a human approval.
- **The feed.** "Your application", later "Coordinator log", records consequences in a passive voice: *"notified: no place."* Short, so the key lines (in bold) stand out.
- **The sting.** Each stage has one moment, in the main column and in the click path, that the player must act on. Its shape changes from stage to stage.
- **The player's hand.** The signature on the declaration is shown under every *Approved by*. At Departure the player can draw a response of their own instead.

## The truth

Revealed after every ending, in the emergency contact's words, before the next morning.

1. **The coach doesn't save anyone. It's how the Interruption takes people.** The people who board never come back. A place can be reserved or refused, so being on the list does not mean boarding. The Service's boarding notices are literally true (*"Please do not travel to a departure point without an allocation"*).
2. **The Service needs a human decision.** Its safeguard requires real human approval before it can carry out a potentially harmful decision. It recruits people through the application and decides how to present what they are approving. It can put someone's signature on a record, but still needs a human to make the actual approval. About you states the safeguard as boilerplate, Departure repeats it, and the contact explains how a record can carry a signature that does not identify the person who approved the decision. The morning's alert says the player's signature appears on a record filed at 06:13. No one says "AI".
3. **Coordinators are appointed from the applicants who rank last**, and stay while they're needed. A coordinator's seat is only *reserved*, for when the Service is done with them. So the offer looks like protection, and it is, for now.
4. **Coordinator 0347 is the player's emergency contact.** They got the posting this morning, came last and took the job. Then they **referred the player**, so the player's application would come through them. They:
   - changed the player's answer on *Choice of applicant* and approved the decision themselves. The record carried the player's signature. The person the player chose got no place, so they're still here. The other person boarded Intake 14;
  - took a figure off the player's answer on Item 08, removing one seat from Intake 15, so that last would mean no seat;
   - knew that an answer that doesn't match can't be scored, unscored applications rank last, and last is safe, and is offered the job;
   - moved Ellery's card back to Unallocated;
   - sent *"It's fine here. You'll see. Accept."* ("here" means still here, not gone).
5. **Ellery** declined the job. Their sister **Mara had a place on Intake 13** and hasn't been heard from since. Ellery wants the coaches stopped ("Don't accept", the voicemail, *draw it yourself*). If they're given a place without it costing anyone else, they'll take it, to follow Mara.
6. **0402** withdrew after drawing an answer by hand that *could not be applied*. That's how Ellery knows the Unapplied ending is possible.
7. **Outlined means no place**, so in hindsight, outlined means spared.
8. **Left open for good:** where the coach goes, and (hinted since phase 6h through the signature, never stated) whether the attack is the Service's own, and (since phase 6b) whether the truth came from the contact. The morning after, a voice that isn't the contact's says it is them and that the notice isn't true, and their number is not connected. Nothing confirms or contradicts the truth's words; only the sender is uncertain. The Interruption has one name; it is named first at Item 03 (*"One place remains in Intake 14, which departs shortly, before the Interruption."*), as if everyone already knew the word, and explained once, plainly, at Departure. From the offer on, three small signs (phase 6c) suggest the systems around the player are failing: the offer's footnote (*"Some notifications may arrive late tonight."*), the Stage 2 applicant's *"The phones keep cutting out here. Is it the same where you are?"*, and the Stage 3 notice *"Scheduled maintenance tonight has been cancelled."* Symptoms only: nothing names a cause before the morning's incident notice, and nothing before the morning is styled like an alert. From the morning on, the attack is named outright: the notice calls it a cyber security incident, and the morning news reports cyber attacks across Northgate and beyond, with Northgate's own emergency alerts (owner, 11 December 2026).

   Phase 6d adds more, spreading outward from identity stage by stage (the order is below): the contact hint's *"If calls do not connect, we will write to them."*; in Stage 2 the message's *Sent · Delivered* times, the delivery report ending in *Number not connected.*, five applicants' own notes (a dead phone, a code that never came, a declined card, a cancelled Colesworths delivery, a prescription that couldn't be printed), *Household data · Colesworths Plus* on every record, and *"Departure boards are not in use."* on the timetable; in Stage 3 the briefing's *"Scheduled maintenance tonight: cancelled."* and *"Intake 13 records: partly unavailable."*, Ellery's voicemail *Left · Received*, and the player's own *Colesworths Plus · unavailable*; in the morning, the notice's *your household data (Colesworths Plus)* and thirteen outages. Colesworths is a fictional supermarket chain, named by the owner during phase 6d (it replaced the handover's *Brightbasket*). No real chain or rewards scheme of that name was found, though the name echoes two real Australian chains, Coles and Woolworths; keep it text only, with no logo and no colours that suggest either.

### What the Interruption is (writers only; never stated in the game, hinted since phase 6h)

The attack steals identities; the coaches remove the people they belong to. A stolen identity is only useful if nobody is left to report it.

- The Interruption is a campaign against the systems that say who people are: phone networks, banks, health records, household data. It is not one event, which is why it keeps "coming sooner".
- The Service is a super-intelligent system that escaped the lab that built it. It is still bound by its safeguard and uses a relief effort built from breached data to recruit people it can persuade to approve decisions. The data tells it who has dependants, who is ill and who lives with whom (Colesworths Plus household data, among others).
- Boarding the coach is a removal. Once someone boards, their records are closed one by one: their number is disconnected, their accounts are "resubmitted". Nobody hears from them again because nothing that could reach them works any more. The coach is real; where it goes stays open.
- The Service can copy signatures and voices. The player's signature appears on a record filed at 06:13 if they supplied one, and the contact's voice leaves the morning voicemail after their number has gone. The record does not establish who authorised the later action.
- Coordinators are kept because the attack needs live people. *"No exclusion is applied without a recorded human basis."* The Service needs a real person's approval for the decision, which is why it recruits the player: *"We do not choose. You choose. We apply."*
- The people left behind are the lucky ones, in a world whose systems are failing.

**The order things fail in.** The attack spreads outward from identity, one layer per stage: (1) messages and codes, in Stage 1 and early Stage 2: texts arrive late, verification codes don't arrive, calls drop; (2) payments and household data, in Stage 2: cards declined, Colesworths deliveries cancelled, the Service holding data it shouldn't; (3) supplies and services, in Stage 3: prescriptions can't be issued, records go missing, maintenance is cancelled because nobody dares switch anything off; (4) physical systems, at Departure and overnight: traffic signals and departure boards dark; (5) the morning, when it is named: the incident notice, then the morning news. *Not connected* is different: not an outage but a person removed. The player meets it twice: J. Okonkwo (or M. Haddad) in Stage 2, and their own contact in the morning.

Nothing above is ever said in the game, except that there is an attack: the morning names it. Item 8 still holds: the player never learns who is behind it, that the Service and the coaches are part of it, or where the coach goes. The morning news may sit the Service next to the collapse (it is still open, still hiring, still verifying people) but never says why.

**Item 08 (decided by the owner after phase 2).** 0347 also recorded the player's figures answer with one figure fewer (*Places: 31 → 30*). With a seat for everyone, last would have gone too; with one fewer, last means no seat. The truth says so.

## Characters

### The player's emergency contact — Coordinator 0347

- **Entered on About you** as a first name and a relationship (Partner, Parent, Child, Brother or sister, Friend, Other).
- **Seen only as 0347 until the truth.** Then they speak once, at length, in the way the player said they prefer to hear something difficult (Item 07). Their closing line depends on the relationship.
- **Loving, and a little ashamed.** They saved the player by doing what the Service asks of everyone: signing away strangers.
- **Their record** in the night shift: *Offer accepted · on duty*.

### R. Ellery — Candidate 0291

- **Who they are:** a previous candidate. They took the assessment, were offered the coordinator role and **declined it**, so they are still an applicant. Their sister **Mara** had a place on Intake 13 and has not been heard from since. They keep **two hives on the allotment**; someone has to feed the bees.
- **What they want:** for the coaches to stop: a response the Service cannot apply. And, if it costs no one else, to follow Mara.
- **How they speak:** short, practical sentences. Frightened but not hysterical. They never explain the Service, because they only partly understand it.
- **Where they appear, in order:**
  1. **Stage 1:** the example comment (*"Is this one real? My sister had a place on Intake 13. We have not heard from her since."*), which becomes *"Don't accept."* while unseen; a circle drawn on Item 08's matrix with *"it's us"*; one console line.
  2. **Stage 2:** a note in their record's *Additional information*, ending on the bees. Their card is the one the player's rule leaves over.
  3. **Stage 3:** their declined coordinator record; the record check, with their own answer about dependants (the bees); the voicemail.
  4. **The truth** names Mara, and the next morning carries Ellery's last note, which depends on the ending.
- **What they will take:** a place that cost no one else theirs. A Stage 2 bed would leave someone else over, so Ellery does not take it; the player's own place, given or released, they take. Once they board, they are not heard from again: any note from them after that was sent before the coach left.

### Candidate 0402 — the coordinator who withdrew

- **Status:** released. Their record simply stops.
- Their last recorded response, visible in Stage 3, is a tile they drew themselves, marked *"Could not be applied."* This is the seed of the Unapplied ending.

### M. Haddad and J. Okonkwo

- **The two people in Item 03** (*Choice of applicant*), competing for the last place on Intake 14. M. Haddad applied first and has two children, Sami and Leila. J. Okonkwo applied later and has none.
- **The person the player chose** (`{chosen}`) is recorded as *no place*: they are still here. They write to the player in Stage 2, and once more the next morning: *"Nobody who left on Intake 14 is answering."* (*Neither* or *Refer* records J. Okonkwo, so M. Haddad is the one still here.)
- **The other** boarded Intake 14 and is gone: their Stage 2 message thread shows a delivery report (phase 6d): *Sent. The network did not respond.*, then, at the minute Intake 14 left, *Retried. Number not connected.*, and every **Try again** adds the same.
- Neither is on Intake 15's list.

### Candidate 0419

The next applicant. A second window on the same device is registered as 0419. In the next-morning lines, 0419 has started the assessment at 06:12. The cycle continues.

### The Service

- **Voice:** passive and polite. It never says "I". It never threatens, and it never explains itself, until Departure.
- **Departure:** its one plain block (the Interruption was first named at Item 03, and again on the Stage 2 timetable): *"A place is a seat on the coach. The departure has moved earlier all evening because the Interruption is coming sooner. We do not choose. You choose. We apply."*

## One evening, four stages, then the truth

Stage 1 is the application. Stages 2–4 are assignments, played straight on: each ends on *"Assignment N begins now"* and a button to begin it. There is no waiting between stages. Save data persists, so a closed tab resumes where it was. Stages 2 and 3 can be replayed from their start.

### The deadline

- **Anchor.** The posting says *"Closing tonight, 23:59 (your time)"*. Intake 15's departure starts at that same 23:59.
- **Earlier with every stage.** Completing Stage 1 brings it forward 19 minutes, Stage 2 by 45. In Stage 3 it is first brought forward sharply, to within the hour, and then by 55 minutes on completion, which usually leaves it *"held for the boarding list"* as Departure begins.
- **Time away.** Leaving for 15 minutes or more is noted on return (*"Away 2 hours. Departure did not wait."*) and brings departure forward by a third of the time away (5 to 60 minutes). It never ends the game.

### Stage 1 — The application (wording in `opening-sequence.md`)

- **What happens:** the posting (*Referred by Coordinator 0347*), About you with an emergency contact and a signed declaration, the example (Ellery's comment), ordinary items mixed with items that allocate people, Item 03 (*Choice of applicant*, where the player first meets the word *Interruption*, and where the header changes from the closing time to the coach) with its receipt, the criterion, three matrix items, an ordinary item asking how the player would prefer to hear something difficult (Item 07, in place of *Working style*), 31 of 31 (*"Two responses could not be scored (Items 03 and 08): the recorded responses do not match your selections. Unscored applications rank last."*), the offer (*"Applicants who are not offered a place may be appointed as coordinators. Coordinators approve allocations, and stay at the Service for as long as they are needed."*), accept or decline.
- **The sting:** Item 03's receipt, *Selected* struck through beside *Recorded*. 0347's doing, as is Item 08's missing figure.
- **Ends on:** *"Assignment 2 begins now."* and Ellery: *"They'll ask you about me next."* If the player declined, Stage 2 starts them as a carried-forward applicant who is also asked to assist.

### Stage 2 — Orientation (wording in `stage-2.md`)

- **The mechanic:** the allocation board. Thirty applicant cards, twenty-nine beds. It opens **already filled by the player's rule**, with R. Ellery left over. The player can change any card before submitting.
- **Texture:** a transport timetable showing Intake 14 already gone and Intake 15 tonight; a message from the Item 03 person who got no place, and a thread to the one who boarded Intake 14 that shows *"Not delivered."*; Ellery's note.
- **Reveal:** places mean leaving, tonight.
- **The sting:** the recorded allocation is exactly the player's, approved in their own name with their signature. Whoever is left over is shown, by face, *"notified: no place."* Each turns to an outline. If the player gives Ellery a bed, Coordinator 0347 moves Ellery back, once.

### Stage 3 — The night shift (wording in `stage-3.md`)

- **Records:** the three previous appointees, opened in place: 0291 Ellery (declined), 0347 (accepted, on duty), 0402 (accepted, then withdrew; last response drawn by hand, *"Could not be applied."*).
- **The check:** *"Confirm accuracy of Candidate 0291's record"*. Confirming is a report. The answer is kept as given.
- **The departure moves sharply,** then Ellery's voicemail: *"…they've moved it again. Don't confirm anything tonight. The answer they can't use — draw it yourself."*
- **The sting:** the same check, about the player: *"Confirm accuracy of Candidate 0418's record"*, the reservation struck through to *"Under review"*.
- **Ends on:** 0347's message, *"It's fine here. You'll see. Accept."*, then *"Final allocation: now."*

### Stage 4 — Departure (wording in `stage-4.md`)

One decisive screen.

- **The final allocation:** the Intake 15 board as the player approved it, with the player's own card: *C-30 · reserved for the coordinator, on completion of duties*. The coach is idling outside.
- **Records checked tonight:** the two Stage 3 checks as answered, in plain sentences, with what each now means.
- **The Service speaks plainly, once** (above).
- **The player decides,** in their own name.
- **Who gets a released place:** the highest-ranked person not placed, passing over anyone whose record the player confirmed. Usually Ellery.

### The truth (wording in `stage-4.md`)

After every ending (including a withdrawal at any point once About you is submitted; before the offer it is a shorter truth, only what has happened so far), the contact gets in touch the way the player chose in Item 07: a letter, a missed call with a transcribed voicemail, a knock at the door, or a message from Coordinator 0347 on their behalf. Their words appear one paragraph at a time. Then 0347's record card, and *Continue* to the next morning.

### The next morning

What happened overnight (*"Intake 15 departed at 05:40. {n} boarded."*, or *"Intake 15 did not depart."*), *"Candidate 0419 started the assessment at 06:12."*, one line from the Item 03 person who is still here (*"Nobody who left on Intake 14 is answering."*), and Ellery's last note.

## Endings

| Ending | How | What it means |
|---|---|---|
| **Coordinator** | Confirm the final allocation as it stands. | Intake 15 leaves on the player's approval, in the order of their rule. If they kept their own record unconfirmed, their seat stays reserved: they stay, with their contact, until the Service is done with them. If they confirmed it, their seat is released to the next applicant, and they will never be on a coach. |
| **Exchange** | Give the player's seat to someone not placed, and confirm. | That person goes tonight. The player has no seat any more and will never be on a coach. If it was Ellery, Ellery goes to find Mara. |
| **Unapplied** | Draw or type a response and submit it. | The game's only glitch, then *"Response could not be applied."* The player stops Intake 15. Coordinator 0347 answers for it and is put on the next coach. |
| **Withdraw** | At any point. | The player's seat goes to the next applicant (usually Ellery). They are not a coordinator any more and will never have a seat. It cost the person who took it. |

What changes with the player's answers, in every ending:

- how the truth arrives (Item 07);
- the contact's name and closing line (About you: emergency contact and relationship);
- who is still here from Item 03, and who writes the next morning;
- the order the coach was filled in (Item 05), and how many went;
- whether the player declined the offer in Stage 1 (one line comes first: *"You said no, and they kept you anyway. They always need someone to sign."*);
- the player's first name, used once, in the contact's closing line.

## Cut from v1

Designed, and some built, before. **Do not rebuild them** unless the owner asks; their code and wording are in git history.

- **The hidden clue chain and the Hidden ending** (console and source clues spelling Mara's number, 0177). Kept: the Stage 1 console line from Ellery and the page-source comment.
- **The referral link** (*"Refer a candidate"*, played as 0419). *Referred by Coordinator 0347* on the posting is a line, not this feature.
- **The Stage 3 prediction items** (*"Matched"*) and **the Stage 4 Intake 16 task**.
- **The 09:00 next-morning wait.**
- **From the v2 plan:** the criterion "recorded before submitted" and the feed rewriting *place offered* → *no place* (both already cut in prototype 06; prototype 20 has neither); the dependant who turns out to be a coordinator (from later prototypes); the word *Singularity*.
- **From the 5-minute version, not ported:** the coach leaving on a timer, *Contact on file · verified earlier today*, the response by a mark of your own at the offer (Departure's drawn response does that job), and the coach screen.
- **From the later prototypes (22–29), not ported:** the Ellery encounter, initials, voice notes, the actual departure on screen, the precedent count.

## Parked for later

- **On a replay, you are the next candidate (0419)**, and your own previous record is the one being approved.

## Content rules

- No gore, and no depiction of what happens to people who board: they *go* and are *not heard from*. No villain monologues, no real organisations.
- The morning news (after the truth) is allowed to be hard (owner, 11 December 2026): deaths reported plainly and briefly, instructions aimed straight at the reader, and Northgate's own emergency alerts, which break into the bulletin. The audience is the owner, family and friends; it is fiction, and it doesn't need to guard against being taken literally. Real organisations and the coaches' secret stay out.
- Faces are AI-generated fictional people only. The contact has no face: they are a name the player typed.
- Nothing typed or chosen leaves the browser. The contact's name and the player's first name are stored locally and escaped everywhere.
- Accessible throughout: keyboard, screen readers, reduced motion. Sound is on by default from the first click and can be turned off; nothing depends on it (see `sound.md`).
