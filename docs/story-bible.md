# Aptitude Pending — story bible

Contains every spoiler. This is the single source of truth for the world, the characters, the secret, and the five-day structure. Player-facing wording for each shipped day lives in `docs/opening-sequence.md` (Day 1) and later `docs/day-N.md` files. If a day file and this bible disagree, update the bible first.

## Logline

A job application for an "Allocation coordinator" quietly uses your answers to decide who gets a place, then ranks you last by your own rule. Over five short days you become the person who approves exclusions. You have to decide whose place, if anyone's, you will take.

## What it should feel like

- **Complicity, not jump scares.** The horror is that you did it, through a polite form.
- **Plain on the surface.** The interface stays a credible, slightly dated corporate portal. Nothing glitches. Everything is deliberate.
- **Felt before understood.** Each day leaves the player with one clear question and one thing they wish they hadn't done.
- **Short sessions.** Each day takes 6–10 minutes, about 40 minutes across all five.

## Motifs (keep consistent)

- **Outlined means out.** Excluded people, and eventually the player, appear as outline-only cards or faded portraits. This is never explained.
- **"Responses are recorded as applied."** What you choose and what is recorded can differ. The system always records something.
- **Candidate numbers.** The player is 0418. Ellery is 0291. The previous coordinators are 0347 and 0402. The next person is 0419.
- **Local time.** The game uses the player's real clock and time zone for deadlines, "tomorrow at 09:00" and so on.
- **The feed.** "Your application", later "Coordinator log", records consequences in a passive voice: *"notified: no place."*

## The truth (never stated outright before Day 5, and only partly then)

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
  1. **Day 1:** the example comment *("Is this one real? My sister…")*, which becomes *"Don't accept."* while unseen.
  2. **Day 1:** a circle drawn on Item 04's matrix around one figure, with *"it's us"*.
  3. **Day 2:** notes left in record fields ("Additional information").
  4. **Day 3:** their old coordinator-offer record, showing they declined.
  5. **Day 4:** the voicemail.
  6. **Day 5:** the final note, which depends on the ending.
  7. **The hidden layer:** console messages and page-source comments.

### Candidate 0347 — the coordinator who accepted

- **Status:** "allocated". Sends one cheerful, slightly wrong message on Day 3: *"It's fine here. You'll see. Accept."*
- **The twist:** the timestamp shows it was sent before 0347's own departure.

### Candidate 0402 — the coordinator who withdrew

- **Status:** "released". Their record simply stops.
- On Day 3 their last recorded response is visible: a tile they drew themselves, with the status *"Could not be applied."* This is the first evidence of the "break the pattern" ending.

### M. Haddad and J. Okonkwo

The two people from Item 01 (Intake 14). They reappear on Day 2 as applicants for Intake 15 and send messages. The player is likely to remember one of them as "the one I chose", and the recorded swap means that memory may be wrong.

### Candidate 0419

The next applicant: a second window on the same device, or a friend who opens the player's referral link. The cycle continues.

### The Service

- **Voice:** passive and polite. It never says "I". It never threatens, and it never explains itself, until Day 5.
- **Day 5:** it says "We" exactly once.
  - Key line: *"We do not choose. You choose. We apply."*

## Five days

Each day unlocks at 09:00 local time on the next calendar day, or straight away via **Request early shift**. That button is noted in the log: *"Early shift requested. Noted."* Save data persists. A day can be replayed from its start.

### Day 1 — The application (built; polish in roadmap phase 2)

- **What happens:** the posting, About you with a signed declaration, the example, Item 01 with its receipt, the criterion, three matrix items (shapes, then figures, then cards), 31 of 31, the offer, accept or decline.
- **Ends on:**
  - *"Assignment 2 begins tomorrow at 09:00 (your time). Intake 15 departs in 3 days."*
  - Ellery: *"They'll ask you about me tomorrow."*
  - If the player declined, Day 2 starts them as a "carried-forward applicant who is also asked to assist". The Service still needs them.

### Day 2 — Orientation (built in prototype 09; wording in `day-2.md`)

- **New mechanic:** the **allocation board**. Thirty applicant cards and twenty-nine beds. Drag or tap to place each person. You can auto-allocate by your criterion, and then the last card left over is visibly R. Ellery.
  - On the declined path, one place is still *held for the coordinator*, so there are again 29 beds and Ellery's Day 1 place quietly disappears.
  - The Intake 15 list includes Haddad and Okonkwo.
- **Texture:** a transport timetable with a *Departure* column. Short messages from applicants, including Haddad and Okonkwo, asking about their places. Replies are sent on the player's behalf. The person *recorded* as chosen on Day 1 thanks the player for choosing them.
- **Ellery:** writes in the "Additional information" field of their own record: don't press Auto-allocate, it signs it as you. Viewing the record is logged.
- **Reveal:** places mean leaving. The departure date is real and close.
- **Ends on:** a record in the log that you didn't make: *"Coordinator 0418 approved allocation (auto)."* It appears whatever the player did, and the recorded allocation is always the criterion's.

### Day 3 — The audit

- **New mechanic:** previous coordinators' records (0347 accepted, 0402 withdrew).
- **The matrices return as predictions:** *"Complete the pattern: Candidate 0418's next response."* The pieces are the player's own past choices. When the player answers, the system shows its prediction, made before they answered. It is correct.
- **Reveal:** every exclusion needs a human basis, and the Service shapes responses to get it. 0402's drawn tile was *"Could not be applied."*
- **Ends on:** 0347's message, timestamped impossibly early.

### Day 4 — The deadline moves

- **What happens:** departure is brought forward to "tomorrow, 06:00".
- **The voicemail:** a short audio file with a transcript, in Ellery's voice. It asks the player to submit a response the Service can't apply.
- **Two routine-looking tasks:**
  - the Service asks the player to *"Confirm accuracy of Candidate 0291's record"*, which would report Ellery;
  - Ellery asks them to *"Leave Item 05 of Intake 16's assessment blank"*.
- **The player's own status** is reconsidered: *"Coordinator reservation under review."*
- **Ends on:** *"Final allocation: tomorrow."*

### Day 5 — Departure (endings)

- **What happens:** the final allocation includes the player. The Service speaks plainly, once.
- **Endings:**

| Ending | How | Last image |
|---|---|---|
| **Coordinator** | Confirm the final allocation as presented. | The player's card is solid. The feed: *"Candidate 0419: application started."* |
| **Exchange** | Give your reserved place to someone, Ellery or anyone. | The player's card is outlined. Ellery's final note thanks them, or curses them, depending on whether they gave the place to Ellery. |
| **Unapplied** | Submit a tile you drew yourself, which fits no rule (only available if 0402's record was seen). | *"Response could not be applied."* Intake 15 stays unprocessed and the departure board shows "—". Ambiguous: did you save everyone, or no one? |
| **Withdraw** | Use the button that has been there since Day 1. | *"Your place in Intake 15 has been released to the next applicant."* That applicant is Ellery. |
| **Hidden** | Complete the console/source clue chain and enter Mara's candidate number in the hidden field on the Day 5 allocation screen. | Mara's record: *"Intake 13 · allocated."* She got a place after all. Then: *"So did the ones who chose for her."* |

## Hidden layer (for curious players)

- **Day 1:**
  - a page-source comment: `<!-- 0291: they read the console too -->`;
  - a console message from Ellery giving a word.
- **Days 2–4:** each adds one fragment. They appear in matrix tile descriptions (alt text), in an SVG `<title>`, and in the timetable's hidden column.
  - **Day 2:** the timetable's hidden *Manifest note* column, Intake 13 row: **01**.
- **The answer:** the fragments spell Mara's candidate number, **0177**.
- **Accessibility:** the layer must never be required to finish the game. Clues in alt text are also visible as text somewhere for sighted players.

## Referral ("Refer a candidate")

- After Day 1, the player can copy a link.
- **How it works:** the URL carries their initial, their chosen criterion and their candidate number, encoded and without a server.
- **What the friend sees:** they play as Candidate 0419, *"Referred by Candidate 0418 (S.)"*. Their Item 02 is preset with a note, *"Criterion set by referring coordinator."* Their 31-of-31 reason cites the referrer.

## Content rules

- No gore, no depiction of what happens to excluded people, no villain monologues, no real organisations.
- Faces are AI-generated fictional people only.
- Browser signals stay local. The footer keeps *"nothing is sent anywhere"* and it must stay true.
- Accessible throughout: keyboard, screen readers, reduced motion, sound off by default after first visit if the player muted it.
