# Stage 2 — The night

Player-facing wording for Stage 2 after the overhaul (December 2026). The story is in [`story-bible.md`](story-bible.md). The previous Stage 2 (the allocation board) and Stage 3 (the night shift) are in git history at commit `91c4860` (prototype 28). The prototype in [`docs/prototype/`](prototype/) plays this stage; this file supersedes it where they differ.

Three assignments and one conversation, in a fixed order. Each assignment is one person, one signature request, and one answer the Service cannot apply. Messages arrive one at a time with a typing indicator (instant under reduced motion and on reload); the task appears when the messages have arrived.

## Throughout

- **Status row** (under the header; see `ui.md`): *{person}: seat C-30 · reserved* (or *under review*, *released*, in the alert colour) · *You: seat C-29* (or *no seat*) · *Coordinators online: 3 / 2 / only you* · after 0402's notes, *Precedents on file: {n} of 5,000*.
- **Applied responses** show a receipt: what was decided, *Approved by* (signature), *Basis · recorded · {n} on file*, the person excluded outlined and *notified: no place · {Item 02 method}*, then *Responses are recorded as applied.* At 5,000, the receipt adds ***Standing basis reached.***
- **A response that cannot be applied** shows, in an alert card: the reason in one line, ***Response could not be applied.***, who is now *pending*, and the cost:
  - first time: *Your standing: under review. {person}'s seat: under review. One more response that cannot be applied releases it.*
  - second time: ***{person}'s seat C-30: released to the next applicant.***
  - then the departure is brought forward 3 minutes (*Intake 15 departure brought forward · response could not be applied: 21:35 → 21:32*), and the form shows the loophole closed with a badge: *Updated {time} · {what changed}*.
- Log, for each: the decision; ***{name} notified: no place. Approved by Candidate 0418.*** or ***Response could not be applied.*** and *Candidate 0418: standing under review ({n}).*

## Assignment 1 · The person you left out

Eyebrow *Assignment 1 of 3 · Review*. Heading **The person you left out**.

Messages:

- **R. Ellery (0291):** *They'll start with the ones you've already signed for.*
- **{Item 03's no place}** — if M. Haddad: *Your name is on my record. Item 03, approved by Candidate 0418.* · *Sami and Leila and I are still here. Intake 14 left without us.* · *One seat has come up on 15. They say the coordinator decides. Please.*
  — if J. Okonkwo: *Your name is on my record. Item 03, approved by Candidate 0418.* · *Intake 14 left. I watched it go from the car park.* · *One seat has come up on 15. My mother is still waiting for a place. Please.*
- **D. Okafor:** *I've been on the list since August. My brother is twelve. He's on 15 without me.*

Task card, **Allocate seat C-28 · Intake 15**:

- *Seat C-28 was released when an applicant withdrew.* **Select one.**
- Two **checkboxes** (not radios), each with a face: *{name} · no place (Item 03)*; *D. Okafor · waiting since August · brother (12) on Intake 15*.
- Cost line: *If applied, the person not selected is notified: no place. Your signature is added.*
- Button: **Approve with your signature**. With nothing ticked: *A selection is required.*

Outcomes:

- **One ticked:** applied. The other is excluded (+1 precedent). Their reply: Okafor *"I'll tell my brother."*; Haddad or Okonkwo *"Twice, then."*
- **Both ticked:** *Two selections for one seat. No rule applies.* Cannot be applied. *Seat C-28: unallocated. {name} and D. Okafor: pending.* Badge: *Updated {time} · Select one (enforced)*. Reply: *"It says pending. Is pending good?"*

Afterwards: *Coordinators online: 2*.

## Ellery, live

Eyebrow *Message · R. Ellery (0291)*. Heading **R. Ellery is online**.

- *It's Ellery. From the example item.*
- *It can't apply what it has no rule for. A blank has a rule. No has a rule. Neither has a rule. You saw.*
- If Assignment 1 was applied: *The box said select one. It didn't stop you ticking two.* — if not: *You ticked both. It didn't know what to do. Look at the form now. It does.*
- *On the forums they call it the Singularity. Not the thing that's coming. The day it stops needing one of us to sign.*

One reply (*You can send one reply.*), two buttons:

- *What do you mean, stops needing us?* → *0402 counted. I've attached what they left.*
- *Why should I believe you?* → *Don't. Believe 0402. I've attached what they left.*

**Attachment** *0402-notes.jpg*, opened on request (the dialog component), shown as grey pencil on paper, with the same text as real text:

> Every exclusion needs a human basis. They keep every one. They call it precedent.
> At 5,000 a basis is standing. After that it doesn't need one of us to sign.
> 4,980 when I started. 4,996 when I stopped. Sixteen of them are mine.
> It can't apply what it has no rule for. Two answers to one question. A number that isn't on the list. A mark that isn't yours.
> It learns each one. You only get each one once.

Then: *Your count's on your receipts. {n}. Every one with your name on it counts.* The status row gains *Precedents on file*. Button: **Continue to Assignment 2**.

*Tuning note:* the notes name all three kinds of answer outright, so refusing is an informed choice, not a puzzle. If playtesters say the hunt feels hollow, the first thing to try is cutting the last two examples from the notes.

## Assignment 2 · The person who got the seat

Eyebrow *Assignment 2 of 3 · Release*. Heading **The person who got the seat**.

Messages, each labelled *{name} · sent from Intake 14, in transit*:

- If J. Okonkwo: *I got the seat because of your record. I know what it cost someone.* · *My mother's waiting for a place on 15. They say she can come if one person comes off.* · *A coordinator has to name them. I'm not going to tell you who.*
- If M. Haddad: *We got the seat because of your record. Sami asked who the other person was.* · *My father's waiting for a place on 15. They say he can come if one person comes off.* · *A coordinator has to name them. I won't tell you who.*

Task card, **Release one seat · Intake 15**:

- *Required to seat a dependant: **A. Okonkwo (J. Okonkwo's mother)** / **S. Haddad (M. Haddad's father)**. Enter the candidate number of the person to release.*
- *Coordinator 0347 is viewing this form.*
- *Intake 15 boarding list (part)*, each with a face, number and their own line:
  - **K. Mbeki** · 0388 — *"I asked about the Singularity on the posting. Nobody answered."*
  - **F. Kaur** · 0352 — *"I'm a nurse. They said that would count."*
  - **H. Osei** · 0367 — *"I'm seventy-one. I told them to give it to someone younger. They said that isn't a basis."*
  - **D. Nakamura** · 0379 — *"I've packed twice. The bag is by the door."*
  - **You** · 0418 — *seat C-29*
- Field: *Candidate number to release* (text, numeric keyboard, 4 digits). Cost line: *If applied, the person released is notified: no place. Your signature is added.* Button: **Release with your signature**. Empty: *Enter a candidate number.*

Outcomes:

- **A listed number:** applied; that person excluded (+1). Reply: *"Thank you. I'm sorry it was you who had to."*
- **0418:** the player's own seat released. *Released: seat C-29 · Candidate 0418 (you). Basis: none required: a voluntary release is not an exclusion. {n} on file, unchanged.* *{person}'s seat C-30 is kept for a coordinator's dependant.* Status row: *You: no seat*. Reply: *"You gave yours? Why would you do that?"*
- **0347:** *Candidate 0347: allocated, departed with Intake 14. Not on this list.* Cannot be applied. *Coordinator 0347 stopped viewing this form.*
- **Any other number:** *No candidate {n} on Intake 15.* Cannot be applied.
- After either refusal, the field becomes a disabled list of the five numbers, badge *Updated {time} · Only candidates on this list can be entered*. Reply: *"It says pending. She's / He's asking if she / he should pack."*

Afterwards: *Coordinators online: only you*.

## Assignment 3 · Ellery's record

Eyebrow *Assignment 3 of 3 · Confirm a record*. Heading **R. Ellery's record**.

Messages: *They've given you mine, haven't they.* · *Whatever you do, don't adopt your ini* · then *R. Ellery went offline.*

Then a **missed call** (the phone-buzz; see `sound.md`): *Missed call · R. Ellery (0291)* · *Voicemail · 0:18*, the voicemail player and its transcript, always visible:

> **Operator:** You have one new message.
> **R. Ellery:** It's Ellery. Zero-two-nine-one. If you're hearing this, they've moved it again. Don't confirm anything tonight. The answer they can't use — draw it yourself. It doesn't have to be right. It just can't be theirs. …I have to go.
> **Operator:** End of message.
> **Background announcement (faint):** Intake fifteen, please proceed to boarding. Intake fifteen, to boarding, please.

The departure is brought forward 4 minutes as the voicemail arrives (*· boarding called*).

Task card, **Confirm accuracy · Candidate 0291**, with Ellery's face:

- *Status:* Applicant, Intake 15 · waiting · *Declined:* Allocation coordinator, Intake 14 · *Example item:* comment edited after review: *"Don't accept."* · *Contact:* Candidate 0418, tonight · {n} messages · *Dependants:* *"None. Two hives on the allotment, if bees count."*
- Attachment: the hives photo, *Uploaded by R. Ellery with their application.*
- *A confirmed record is a basis for allocation: **R. Ellery would be passed over for Intake 15.***
- *Initial here:* **Adopt your initials** (shows the initials taken from the signature) — or *Draw your own mark in the box. Drawn marks are checked against your signature on file.* A small pad, *Clear*, *Or type a mark instead*, and **Submit your mark**.

Outcomes:

- **Adopt:** applied; Ellery excluded (+1); *Record confirmed* with the initials.
- **Own mark:** *Mark does not match the signature on file.* Cannot be applied. *R. Ellery: pending.* Badge: *Updated {time} · Initials are adopted from your signature on file* (the pad is removed).

Button: **Continue** → Stage 3.

## Sound

Message chime per message; stamp on each applied response; the phone-buzz and the voicemail in Assignment 3. See `sound.md`.

## Build notes (phase 17)

- **Messages** type for about a second each (longer lines a little longer); under reduced motion, and on a reload, they appear at once.
- **A message that arrives while its thread is off screen** also shows as a toast (not kept in the bell). The bell keeps the Service notice, each departure move, the missed call and 0347's voice note.
- **A third response that cannot be applied** shows the second time's cost line again (the seat is already released) and still brings the departure forward 3 minutes.
- **Assignment 1, once closed**, shows its two choices as radio buttons (disabled), under the *Updated* badge: the form now enforces *Select one*.
- **0402's notes** have no photograph file: the dialog shows them as pencil on paper, drawn with type, with the same words as text.
- **Contact** on Ellery's record counts the messages Ellery has sent the player by then.
