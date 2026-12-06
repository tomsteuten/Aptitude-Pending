# Aptitude Pending — story bible

Contains every spoiler. This is the single source of truth for the world, the characters, the secret and the structure. Player-facing wording lives in [`opening-sequence.md`](opening-sequence.md) (Stage 1, the application) and [`stage-2.md`](stage-2.md) (Stage 2, the offer and the truth). If a stage file and this bible disagree, update the bible first.

**Rewritten for the 5-minute version (December 2026, prototype 30).** The three-stage overhaul (prototype 29, commit `782b917`) was still too dense. Playtesters and the owner lost track of the names, numbers and rules, and the ending explained nothing. So the game is now about five minutes long: a real-feeling application, one offer, one choice by hand, and an explanation at the end that recasts everything the player saw. The night, the precedent count, 0402 and the departure-board people are cut. R. Ellery stays, in two places: the example item's comment and the voicemail at the offer. The four-stage game is commit `91c4860` (prototype 28).

## Logline

A short online job application, with a couple of pattern questions, quietly records one of your answers differently and ranks you last. Last place is offered the job: Allocation coordinator, approving who boards the coach before something called the Interruption. You answer with your signature, a mark of your own, or a no. A previous candidate's voicemail tells you to draw your own mark; Coordinator 0347 tells you to accept. Then the person you typed in as your emergency contact explains what you just did, and why they have been inside your application all along.

## What it should feel like

- **A real employment test, then a wrong one.** It opens with the posting, About you, an example item and an honest pattern question. The first wrongness is the figures item, at about minute two: a figure is struck from the answer the player chose. The lie is Item 04.
- **Every ordinary answer comes back.** Each is used later, in the player's own words (table in `opening-sequence.md`):
  - the emergency contact is the person who explains everything;
  - how the player gives bad news is how the truth is given to them;
  - their allocation rule is the order the coach is filled in.
- **Stage 1 lies once.** Item 04 is recorded differently from the player's choice. Nothing else is overridden: the player's final response is applied exactly as made, or cannot be applied at all.
- **Every choice costs someone, and the cost is written beside it.** Every cost line is literally true. They read one way before the truth and the other way after it. That is the game.
- **One explanation, in plain words, from a person.** The ending answers every human question the player had: who changed the answer, why they came last, what the coach is, and what their choice did. Only the cosmology stays open.
- **Plain on the surface.** A credible, modern HR system (see `ui.md`). Nothing glitches, ever. No jump scares, no villain speeches.
- **Brisk.** About five minutes. No screen exists to fill time.
- **The player never leaves the portal.**

## Motifs (keep consistent)

- **Outlined means out.** A person struck or given *no place* is shown outlined. Never explained. In hindsight, outlined means spared.
- **"Responses are recorded as applied."** Said after every item.
- **Two voices.** R. Ellery (0291) says *don't*: the example item's comment, then the voicemail. Coordinator 0347 says *accept*: *Recorded by Coordinator 0347* on Item 04, then the message at the offer. Both numbers are in the posting's list of previous appointees. Both are partly right.
- **The player's hand.** The signature on the declaration is shown under every *Approved by*. At the end, the player chooses between that signature and a mark of their own.
- **The deadline:**
  - Until the assessment, the header shows the posting's closing time (*"Applications close 23:59 (your time)"*).
  - At the assessment it becomes *"Intake 15 coach departs 23:59"*, the same time.
  - At the offer it is brought forward once, shown old → new with the old struck through, and announced and logged.
  - It is real: if the time passes before the player responds, the coach leaves.
- **Local time.** The game uses the player's real clock and time zone.

## The truth

Revealed at the end, in the contact's words.

- **The coach does not escape the Interruption. It is how the Interruption takes people.** Everyone given a place goes, and is not heard from again. Everyone left out stays. Ellery's comment said it on the second screen: *"My sister was offered a place on Intake 13. We have not heard from her since."* The Service's polite notices are all true: *"Please do not travel to a departure point without an allocation"* (it cannot take you without one).
- **The Service cannot choose.** It may only take people on a recorded human approval: a coordinator's signature. It fills each intake in the order of a rule a person gave it.
- **Coordinators are recruited from those ranked last, and they stay:** *"Coordinators stay at the Service for as long as they are needed, and are not allocated to an intake."* Staying is safety. The cost is signing.
- **Coordinator 0347 is the player's emergency contact.** The Service sent them the same posting earlier today. They came last, took the job, and found the player's application among the ones they record. Then they:
  - recorded Item 04 differently, so that the person the player chose got *no place*, and is safe;
  - knew that an answer that does not match cannot be scored, and that unscored applications go last, and last is safe;
  - sent *"It's fine here. You'll see. Accept."* at the offer.
- **The figures item removed one place from Intake 15** (31 → 30). With 31 applicants and 30 places, the 31st has no place: the player. Their own answer spared them.
- **Left open:** what the Interruption is, and where the coach goes.

## Characters

### The player's emergency contact — Coordinator 0347

- **Entered on About you** as a first name and a relationship. Shown again at the offer as *Contact on file · verified earlier today* (a tracked change).
- **Seen only as 0347 until the end.** Then they speak once, at length, in the way the player said they prefer bad news to be given (Item 02). Their closing line depends on the relationship.
- **Loving, and a little ashamed.** They saved the player by doing the same thing the Service asks of everyone: signing away strangers.

### R. Ellery — Candidate 0291

- **Who they are:** a previous appointee. Ranked last for Intake 14, offered the coordinator job, declined. Their sister was offered a place on Intake 13 and has not been heard from. They keep trying to stop the coaches.
- **What they know:** that the coach takes people, and that a mark which is not your signature cannot be applied. Not who 0347 is, and not what a drawn mark will cost.
- **How they speak:** short, practical sentences. Frightened, not hysterical.
- **Where they appear:** the example item's comment, which becomes *"Don't accept."* while unseen; the voicemail at the offer (the existing recording, `voicemail-mix`); one line at the end.
- The owner refers to Ellery as *she*. On screen Ellery is *R. Ellery* and no pronoun is needed.

### M. Haddad and J. Okonkwo

- **The two people in Item 04**, competing for the last place on Intake 14. M. Haddad applied first and has two children, Sami (7) and Leila (4). J. Okonkwo applied later and lives with their mother, who is waiting for a place on Intake 15.
- **The person the player chose** is recorded as *no place*, which spares them. They write once, at the end. (*Neither* records J. Okonkwo, so M. Haddad is spared.)

### The Service

- Passive and polite. It never says "I", never threatens, and never explains itself. It says "We" once, at the offer: *"We do not choose. You choose. We apply."* It has no voice.

## Structure: one sitting, two stages

### Stage 1 — The application (wording in `opening-sequence.md`)

1. Posting.
2. About you: first name, emergency contact, declaration and signature.
3. Example item, with R. Ellery's comment.
4. Item 01: a pattern question, honest.
5. Item 02: how you give bad news.
6. Item 03: figures. One is struck: *Intake 15: places 31 → 30*.
7. **Item 04, live data:** the lie, *Recorded by Coordinator 0347*.
8. Item 05: allocation criterion.
9. Assessment: ranked 31 of 31, the Service notice naming the Interruption, and the header switching to the departure.

- **The sting:** Item 04's receipt: *Selected* struck through beside *Recorded*, *Recorded by Coordinator 0347*, and *Approved by* the player's signature.

### Stage 2 — The offer and the truth (wording in `stage-2.md`)

1. The offer.
2. 0347's message (*accept*), then Ellery's voicemail (*draw it yourself*).
3. The response, by hand, against the clock.
4. The coach leaves, or does not.
5. The truth, from the contact.
6. Their record, the spared person's message, Ellery's line, and the last line.

- **The sting:** the truth itself: the player's contact's name under *Coordinator 0347*.

## Endings

| Ending | How | What it means |
|---|---|---|
| **You stayed** | Accept, with your signature on file. | Intake 15 leaves on your approval, in the order of your rule. You stay, safe, with your contact. At 06:12, Candidate 0419's application arrives, awaiting your approval. |
| **Nobody went tonight** | Draw a mark of your own. | It cannot be applied, so Intake 15 cannot leave and thirty people stay. Coordinator 0347 answers for it and is allocated to Intake 16. Your contact goes on the next coach in your place. |
| **You declined** | Decline. | You were ranked last, so you were never going. Your contact keeps signing, alone. The job is re-advertised. |
| **The coach left** | The departure time passes. | Coordinator 0347 approved Intake 15 for you. Their name is on it, not yours. |

What changes with the player's answers, in every ending:

- how the truth arrives (Item 02);
- the contact's closing line (the relationship);
- who writes at the end (Item 04);
- the order the coach was filled in (Item 05);
- the player's first name, used once, in the contact's closing line.

## Cut

Do not rebuild unless the owner asks. Prototype 29 is commit `782b917`; prototype 28 is commit `91c4860`.

- The night: the three assignments, the status row, seats C-28 to C-30, and the person-you-would-bring tracked change.
- Ellery's live conversation and record, Mara Ellery (0347 is now the player's contact), Candidate 0402 and their notes, the bees, the precedent count and *standing basis*, and the Singularity.
- D. Okafor, K. Mbeki, F. Kaur, H. Osei and D. Nakamura.
- Answers the Service cannot apply as a repeated engine (one remains: the drawn mark), the *Updated* badges, and coordinators online.
- Dispute this record, and the items for availability, relocation, health and working style.
- 0347's audio voice note: the contact can be anyone, so they have no recorded voice. (Ellery's voicemail stays.)
- Everything in the earlier *Cut* lists.

## Parked for later

- **On a replay, you are the next candidate (0419)**, and your own previous record is the one being approved.

## Content rules

- No gore, and no depiction of what happens to people who board: they *go* and are *not heard from*. No villain monologues, no real organisations.
- Faces are AI-generated fictional people only. The contact has no face: they are a name the player typed.
- Nothing typed or chosen leaves the browser. The contact's name and the player's first name are stored locally and escaped everywhere.
- Accessible throughout: keyboard, screen readers, reduced motion. Sound is on from the first click and can be turned off; nothing depends on it.
