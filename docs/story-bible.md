# Aptitude Pending — story bible

Contains every spoiler. This is the single source of truth for the world, the characters, the secret, and the one-evening, five-stage structure. Player-facing wording for each shipped stage lives in `docs/opening-sequence.md` (Stage 1, the application, also called Day 1) and `docs/stage-N.md` files. If a stage file and this bible disagree, update the bible first.

## Logline

A job application for an "Allocation coordinator" quietly uses your answers to decide who gets a place, then ranks you last by your own rule. Over one evening, in five stages, you become the person who approves exclusions, while Intake 15's departure keeps moving earlier. You have to decide whose place, if anyone's, you will take.

## What it should feel like

- **Complicity, not jump scares.** The horror is that you did it, through a polite form.
- **Plain on the surface.** The interface is a credible, modern HR system: friendly, polished and live (notifications, presence, approvals, tracked changes; see `ui.md`). Nothing is broken; it works as designed, and the player did it. Nothing glitches, with one exception: the Unapplied ending. Everything is deliberate.
- **Felt before understood.** Each stage leaves the player with one clear question and one thing they wish they hadn't done.
- **The interface explains itself; only the story withholds.** A player should never wonder what a control, number or label is, only *why* it says what it says. At most **one open question per stage** is left deliberately unexplained (Stage 1: why Item 03 was recorded differently; Stage 2: who Coordinator 0347 is; Stage 3: how 0347's message was sent before 0347 left; Stage 4: why a candidate can assign the player a task). Outlined portraits are the one standing motif that is never explained. Unsettling comes from facts the player understood; frustration comes from feeling they missed something.
- **One sitting.** The whole game is played in one evening: five stages of 6–10 minutes, about 40 minutes in all, played straight on. The only thing that waits for the next day is the epilogue.
- **The player never leaves the portal.** Everything arrives as something a portal would show: records, messages, attachments. Photographs are attachments the player opens, never banners.

## Motifs (keep consistent)

- **Outlined means out.** Excluded people, and eventually the player, appear as outline-only cards or faded portraits. This is never explained.
- **"Responses are recorded as applied."** What you choose and what is recorded can differ. The system always records something.
- **Presence.** Other coordinators are online at first (*Coordinators online: 3*), then fewer, until it is only the player. Coordinator 0347, who accepted and was allocated, is seen viewing records and once moves R. Ellery's card back to Unallocated. Never explained.
- **Candidate numbers.** The player is 0418. Ellery is 0291. The previous coordinators are 0347 and 0402. The next person is 0419.
- **Local time.** The game uses the player's real clock and time zone: the posting closes *tonight, 23:59*, Intake 15's departure is a real clock time, and the epilogue waits for 09:00 the next morning.
- **The deadline.** Intake 15's departure is always visible in the header, labelled in words (*"Coach departs 22:55"*), and only ever moves earlier. Each move is shown as old → new, struck through like a sting, and announced in the click path. It is never a countdown and nothing fails on it.
- **The feed.** "Your application", later "Coordinator log", records consequences in a passive voice: *"notified: no place."* It stays short, so the key lines stand out; those are set in bold.
- **The sting.** Each stage has one, in the main column and in the click path, that the player must act on. Its shape varies by stage so it does not become a pattern; Stages 1 and 2 use the player's own input beside what was recorded (with their signature, which later stages may leave out), and an action they must take (Acknowledge, or a reply that comes back *"Your enquiry has been noted."*).

## The truth (never stated outright before Stage 5, and only partly then)

- **Places are seats on transport to "the Residence",** a protected site, before an event the system calls **the Interruption**. Intakes run in groups of 30. Departure dates move earlier as the event approaches.
- **The Service** is an allocation system, never named beyond "the Service". It is an automated decision system operating under a rule that **no exclusion may be applied without a recorded human basis.** It cannot exclude anyone on its own authority. It needs people to decide.
- **It recruits coordinators through the assessment.** Every answer a candidate gives is recorded as a basis for someone's allocation. Responses are altered where needed, so the result is the one the Service predicted. The candidate's "approval" is what makes it lawful.
- **Coordinators are applicants too.** A coordinator's place is reserved, which takes one from the intake. The offer is protection in return for complicity.
- **Left deliberately ambiguous:**
  - whether the Interruption is real or a pretext;
  - whether the Service is malicious, or simply compliant to the letter;
  - what happens to people who are not offered a place. We never show it.

## Characters

### R. Ellery — Candidate 0291

- **Who they are:** the previous candidate. They took the assessment, were offered the coordinator role and **declined it**, which means they are still an applicant. Their sister **Mara** was not offered a place in Intake 13 and has not been heard from since.
- **What they want:** for the next coordinator to stop the pattern. They want the player to decline, or to submit a response the Service cannot apply. They have discovered that the Service cannot act on an answer that fits no rule.
- **How they speak:** short, practical sentences. Frightened but not hysterical. They never explain the Service, because they only partly understand it.
- **Where they appear, in order:**
  1. **Stage 1:** the example comment *("Is this one real? My sister…")*, which becomes *"Don't accept."* while unseen.
  2. **Stage 1:** a circle drawn on Item 08's matrix around one figure, with *"it's us"*.
  3. **Stage 2:** notes left in record fields ("Additional information").
  4. **Stage 3:** their old coordinator-offer record, showing they declined.
  5. **Stage 4:** the voicemail.
  6. **Stage 5:** the final note, which depends on the ending.
  7. **The epilogue:** one line, the next morning.
  8. **The hidden layer:** console messages and page-source comments.

### Candidate 0347 — the coordinator who accepted

- **Status:** "allocated". Sends one cheerful, slightly wrong message in Stage 3: *"It's fine here. You'll see. Accept."*
- **The twist:** the timestamp shows it was sent before 0347's own departure.

### Candidate 0402 — the coordinator who withdrew

- **Status:** "released". Their record simply stops.
- In Stage 3 their last recorded response is visible: a tile they drew themselves, with the status *"Could not be applied."* This is the first evidence of the "break the pattern" ending.

### M. Haddad and J. Okonkwo

The two people from Item 03 (Intake 14). Intake 14 departs while the player is still applying, without the one who was moved; both reappear in Stage 2 as applicants for Intake 15 and send messages quoting the Item 03 record (*"Selected: … · Recorded: …"*, with the player's signature). The player can reply *"I chose you"* or *"I didn't choose you"*; either reply is recorded as *"Your enquiry has been noted."*

### Candidate 0419

The next applicant: a second window on the same device, or a friend who opens the player's referral link. In the epilogue, 0419 has started the assessment at 06:12. The cycle continues.

### The Service

- **Voice:** passive and polite. It never says "I". It never threatens, and it never explains itself, until Stage 5.
- **Stage 5:** it says "We" exactly once.
  - Key line: *"We do not choose. You choose. We apply."*

## One evening, five stages

Stage 1 is the application (built as "Day 1"). Stages 2–5 are assignments, played straight on in the same sitting: each stage ends on *"Assignment N begins now"* and a button to begin it. There is no waiting, no 09:00 unlock and no early-shift request. Save data persists, so a closed tab resumes where it was. A stage can be replayed from its start.

### The deadline

- **Anchor.** The posting says *"Closing tonight, 23:59 (your time)"*. Intake 15's departure starts at that same 23:59.
- **Earlier with every stage.** Completing a stage brings it earlier (Stage 1 by 19 minutes, Stage 2 by 45, Stage 3 by 50, Stage 4 by 55), and once, mid-Stage 4, it is brought forward sharply to within the hour, shown and logged as *"Intake 15 departure: 23:40 → 22:55"*.
- **Always visible** in the header as a labelled local clock time. **Never a ticking countdown**, and nothing fails on a timer. If the time passes before the allocation is final, the departure is *"held for the boarding list"*: the Service cannot send a coach without a human basis.
- **Time away.** Leaving for 15 minutes or more is noted on return (*"Away 2 hours. Departure did not wait."*) and brings departure forward by a third of the time away (5 to 60 minutes). It never ends the game.

### Stage 1 — The application (built; wording in `opening-sequence.md`)

- **What happens:** the posting, About you with a signed declaration, the example, two ordinary items (availability, a workplace judgement), Item 03 with its receipt, an ordinary rota item, the criterion, three matrix items (shapes, then figures, then cards) with an ordinary working-style item between the first two, 31 of 31, the offer, accept or decline.
- **The sting:** Item 03's receipt, *Selected* struck through beside *Recorded*.
- **Ends on:**
  - *"Assignment 2 begins now."*
  - Ellery: *"They'll ask you about me next."*
  - If the player declined, Stage 2 starts them as a "carried-forward applicant who is also asked to assist". The Service still needs them.

### Stage 2 — Orientation (built in prototype 10; wording in `stage-2.md`)

- **New mechanic:** the **allocation board**. Thirty applicant cards and twenty-nine beds. Drag or tap to place each person. You can auto-allocate by your criterion, and then the last card left over is visibly R. Ellery.
  - On the declined path, one place is still *held for the coordinator*, so there are again 29 beds and Ellery's Stage 1 place quietly disappears.
  - The Intake 15 list includes Haddad and Okonkwo.
- **Texture:** a transport timetable with a *Departure* column, where Intake 14 left minutes after Item 03 and Intake 15's departure is tonight. Messages from Haddad and Okonkwo quoting the Item 03 record; the player replies *"I chose you"* or *"I didn't choose you"*, and it is noted.
- **Ellery:** writes in the "Additional information" field of their own record: don't press Auto-allocate, it signs it as you. Viewing the record is logged.
- **Reveal:** places mean leaving. The departure is tonight.
- **The sting:** after submitting, *"Your allocation"* beside *"Recorded allocation"* (Ellery outlined), *"Approved (auto)"* and the player's signature, and an **Acknowledge** button. The recorded allocation is always the criterion's, whatever the player did.

### Stage 3 — The audit (built in prototype 14; wording in `stage-3.md`)

- **New mechanic:** previous coordinators' records (0291 Ellery declined, 0347 accepted, 0402 withdrew), opened in place. Opening 0402's record is recorded: it unlocks the Unapplied ending.
- **The matrices return as predictions:** *"Complete the pattern: Candidate 0418's next response."* The pieces are the player's own past choices (who was left over each time; each coordinator's card fading across assignments). A sealed box says the prediction was recorded when the assignment began. When the player answers, the prediction is shown. It is correct, whatever they chose.
- **Reveal:** every exclusion needs a human basis (the audit's *Standard*), and the Service shapes responses to get it. 0402's drawn tile was *"Could not be applied."*
- **The sting:** the player's answers beside the predictions, *Matched*, *Predicted by Coordinator 0418 (auto)* with the player's signature, to acknowledge. This time nothing differs.
- **Ends on:** 0347's message, *"It's fine here. You'll see. Accept."*, sent before 0347 departed with Intake 14 (both times shown). Stage 3's one open question.

### Stage 4 — Pre-departure checks: the deadline moves (built in prototype 16; wording in `stage-4.md`)

- **What happens:** after the first task, departure is brought forward sharply, to within the hour (a move of its own, besides the one for completing the stage).
- **The voicemail:** a short audio file with a transcript always visible, in Ellery's voice, arriving as a missed call straight after that move (*"…they've moved it again."*). It asks the player to submit a response the Service can't apply: *"draw it yourself"*.
- **Two routine-looking tasks:**
  - the Service asks the player to *"Confirm accuracy of Candidate 0291's record"*, which would report Ellery (its lines are all things the player saw);
  - Ellery asks them to *"Leave Item 09 of Intake 16's assessment blank"*. A blank is filled: *"Recorded response: Outline only (auto)"*. Only a drawn answer cannot be.
- This time the player's answers are kept as given. Nothing is recorded differently.
- **The sting:** the same record check, about the player: *"Confirm accuracy of Candidate 0418's record"*, listing their own contact with Ellery, with the reservation struck through: *"Coordinator reservation under review."* If they confirmed Ellery's record, that confirmation is the basis.
- **Ends on:** *"Final allocation: now."*

### Stage 5 — Departure (endings)

- **What happens:** the final allocation includes the player. The Service speaks plainly, once.
- **Endings:**

| Ending | How | Last image |
|---|---|---|
| **Coordinator** | Confirm the final allocation as presented. | The player's card is solid. The feed: *"Candidate 0419: application started."* |
| **Exchange** | Give your reserved place to someone, Ellery or anyone. | The player's card is outlined. Ellery's final note thanks them, or curses them, depending on whether they gave the place to Ellery. |
| **Unapplied** | Submit a tile you drew yourself, which fits no rule (only available if 0402's record was seen). | The game's only glitch: the submission's progress bar freezes and its spinner never resolves (about 2 s; a static frozen bar under reduced motion). Then *"Response could not be applied."* Intake 15 stays unprocessed and the departure board shows "—". Ambiguous: did you save everyone, or no one? |
| **Withdraw** | Use the button that has been there since Stage 1. | *"Your place in Intake 15 has been released to the next applicant."* That applicant is Ellery. |
| **Hidden** | Complete the console/source clue chain and enter Mara's candidate number in the hidden field on the Stage 5 allocation screen. | Mara's record: *"Intake 13 · allocated."* She got a place after all. Then: *"So did the ones who chose for her."* |

### Epilogue — the next morning

After an ending, returning from **09:00 the next morning** shows what happened overnight, once, before the ending:

- *"Intake 15 departed at 05:40. It was held for the boarding list. 29 boarded."* (The Unapplied ending will show "—" instead.)
- *"Candidate 0419 started the assessment at 06:12."*
- One line from Ellery, by ending.

Until Stage 5 is built, the end of the last built stage (now Stage 4) counts as an ending, as does withdrawing.

## Hidden layer (for curious players)

- **Stage 1:**
  - a page-source comment: `<!-- 0291: they read the console too -->`;
  - a console message from Ellery giving a word.
- **Stages 2–4:** each adds one fragment. They appear in matrix tile descriptions (alt text), in an SVG `<title>`, and in the timetable's hidden column.
  - **Stage 2:** the timetable's hidden *Manifest note* column, Intake 13 row: **01**.
  - **Stage 3:** the caption of 0402's drawn tile, visible on the page: *"seven strokes"* (**7**).
- **The answer:** the fragments spell Mara's candidate number, **0177**.
- **Accessibility:** the layer must never be required to finish the game. Clues in alt text are also visible as text somewhere for sighted players.

## Referral ("Refer a candidate")

- After Stage 1, the player can copy a link.
- **How it works:** the URL carries their initial, their chosen criterion and their candidate number, encoded and without a server.
- **What the friend sees:** they play as Candidate 0419, *"Referred by Candidate 0418 (S.)"*. Their Item 05 is preset with a note, *"Criterion set by referring coordinator."* Their 31-of-31 reason cites the referrer.

## Content rules

- No gore, no depiction of what happens to excluded people, no villain monologues, no real organisations.
- Faces are AI-generated fictional people only.
- Browser signals stay local and nothing is sent anywhere (no network requests at runtime). The page no longer says so in a footer; it simply stays true.
- Accessible throughout: keyboard, screen readers, reduced motion. Sound is on by default from the first click (Start application), says so once in a small toast, and the player can turn it off at any time; an "off" choice is always respected. Nothing depends on sound (see `sound.md`).
