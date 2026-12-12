# Aptitude Pending v2: the plan

Decided with the owner on 8 December 2026. **This file overrides the bible, the stage docs and CLAUDE.md wherever they disagree.** Phase 1 brings those docs in line with it.

## In one paragraph

v2 is **prototype 20** (commit `db88f73`: the application, orientation and the board, the night shift with Ellery's voicemail, the departure and four endings, then the next morning), with **the 5-minute version's truth** (prototype 30) added as a concrete ending. Your emergency contact explains everything in plain words. Nothing new is invented beyond what's listed here.

## The finish line

Three friends play it on their phones and tap *Send this to Tom*. You fix only what tripped them up. Then it's 1.0. No new stages, characters or mechanics before 1.0.

## Rules for every session

- AI checks only for bugs, broken flow and readability on a phone. It never judges whether something is fun, boring or well paced: only people do that.
- Wording first (CLAUDE.md hard rule 1): docs are committed before code.
- Every phase ends merged to `main` and deployed, with the links to check on a phone.

## The truth (what was going on the whole time)

1. **The coach doesn't save anyone. It's how the Interruption takes people.** The people who board never come back. A place can be reserved or refused. The Service's boarding notices are literally true (*"Please do not travel to a departure point without an allocation"*).
2. **The Service needs a human decision.** It recruits people to approve decisions it cannot carry out alone. It controls how the decision is presented and whose signature appears on the record. 0347 actually approved the Intake 14 decision behind Item 03.
3. **Coordinators are appointed from the applicants who rank last**, and stay while they're needed. A coordinator's seat is only *reserved*, for when the Service is done with them. So the offer looks like protection, and it is, for now.
4. **Coordinator 0347 is the player's emergency contact.** They got the posting this morning, came last and took the job. Then they **referred the player**, so the player's application would come through them. They:
   - changed the player's answer on *Choice of applicant*. The person the player chose got no place, so they're still here. The other person boarded Intake 14;
   - knew that an answer that doesn't match can't be scored, unscored applications rank last, and last is safe, and is offered the job;
   - moved Ellery's card back to Unallocated (the p20 presence motif, now explained);
   - sent *"It's fine here. You'll see. Accept."* ("here" means still here, not gone).
5. **Ellery** declined the job. Their sister **Mara had a place on Intake 13** and hasn't been heard from since. Ellery wants the coaches stopped ("Don't accept", the voicemail, *draw it yourself*). If they're given a place without it costing anyone else, they'll take it, to follow Mara.
6. **0402** withdrew after drawing an answer by hand that *could not be applied*. That's how Ellery knows the Unapplied ending is possible.
7. **Outlined means no place**, so in hindsight, outlined means spared.
8. **Left open:** what the Interruption is, and where the coach goes.

## Changes to prototype 20

**Stage 1, the application**
- The posting adds one line: *Referred by Coordinator 0347*. It is never explained before the truth.
- About you adds *Emergency contact* (first name) and *Relationship* (Partner, Parent, Child, Brother or sister, Friend, Other), as in prototype 30.
- One new ordinary item, from prototype 30: *"If you had to be told something difficult, how would you prefer to hear it?"* (In writing · By phone · In person · Through someone else). It decides how the truth arrives.
- *Choice of applicant* keeps its receipt (Selected ~~X~~ · Recorded Y). This is the one lie, and it's 0347's.
- **Cut:** the criterion "recorded before submitted" and the feed rewriting *place offered* → *no place*. The ending can't explain them, and they muddy the one lie.
- The 31 of 31 reason becomes *"Two responses could not be scored (Items 03 and 08): the recorded responses do not match your selections. Unscored applications rank last."* (Decided in phase 3b; phase 2 had *"One response could not be scored."*)
- The offer adds: *"Applicants who are not offered a place may be appointed as coordinators. Coordinators approve allocations, and stay at the Service for as long as they are needed."* That answers "why me, if I came last?" and says what a coordinator does. (Phase 3b; phase 2 had *"Coordinators are appointed from applicants who were not offered a place."*)
- **The Interruption is first named at Item 03**, whose first sentence reads *"One place remains in Intake 14, which departs shortly, before the Interruption."* (Phase 3b.) The posting and About you stay an ordinary job application, and the header shows the posting's closing time until Item 03 opens; see *Decided in phase 3b* below.
- Ellery's comment: *"Is this one real? My sister had a place on Intake 13. We have not heard from her since."* It still changes to *"Don't accept."* while the player isn't looking.

**Stage 2, the board**
- **Auto-allocated by default:** the board opens already filled by the player's rule (Ellery left over). The player can change any card before approving. The approval and the outlines happen as before.
- Only the Choice of applicant person who got **no place** writes to the player. The one who boarded Intake 14 is gone: their message thread shows *"Not delivered."*

**Stage 3, the night shift**
- 0347's record: *accepted · on duty*, no longer *allocated, departed with Intake 14*. The message's odd timestamp goes.
- Everything else stays, including the voicemail and both record checks.

**Stage 4, the departure**
- The player's card: *C-30 · reserved for the coordinator, on completion of duties*.
- The Service's one plain block: *"A place is a seat on the coach. The departure has moved earlier all evening because the Interruption is coming sooner. We do not choose. You choose. We apply."* (The Interruption was first named at Item 03; here the Service explains what the coach is for.)
- Keep all four endings (Coordinator, Exchange, Unapplied, Withdraw) and their rules.

**The truth, new, after every ending and before the next morning**
- It's ported from prototype 30: the frame depends on how the player chose to hear bad news, the paragraphs reveal one at a time, the closing line depends on the relationship, then 0347's record card. Draft wording below. Phase 2 writes the final text into `docs/stage-4.md`.
- The next morning stays. The no-place person from Choice of applicant adds one line: *"Nobody who left on Intake 14 is answering."*

**Also cut:** the dependant who turns out to be a coordinator (from later prototypes), and the word *Singularity*. The Interruption has one name.

## Draft truth wording

1. *It's {contact}. I'm Coordinator 0347.*
2. *They sent me the posting this morning. I came last, so they offered me the job, and I took it. Then I referred you, so your application would come to me.*
3. *The coach doesn't save anyone. It's how the Interruption takes them. Everyone with a place goes, and nobody hears from them again. Everyone without one stays. Mara Ellery had a place.*
4. *I changed your answer. {chosen} got no place, so {chosen} is still here. {other} went with Intake 14.* (Neither or Refer: *You didn't choose anyone. I couldn't record that, so I recorded {recorded}. {other} is still here.*)
5. *Answers that don't match can't be scored, so you came last. Last is safe. And last is who they offer the job to.*
6. *Coordinators stay while they're needed. Your seat is only reserved for when they're done with you. Ellery knew. That's why they told you not to accept. I told you to accept, because it kept you here.*
7. By ending:
   - **Coordinator:** *You signed. {n} went tonight, in the order you chose: {rule}. You're still here, and so am I, until they're done with us. I'm sorry. I couldn't find a way that didn't cost anyone.*
   - **Coordinator, own record confirmed:** *You told them the truth about yourself, so they released your seat. {n} went tonight, in your order. But you'll never be on a coach.*
   - **Exchange:** *You gave your seat to {taker}. {taker} went tonight.* (Ellery: *Ellery wanted to find Mara. Now they will, wherever that is.*) *You don't have a seat any more. You'll never be on a coach.*
   - **Unapplied:** *You drew your own mark. It couldn't be applied, so nobody went tonight. Thirty people are still here because of you. Someone has to answer for it, and that's me. They've put me on the next coach. Don't come to the departure point. Please.*
   - **Withdraw:** *You withdrew, so your seat went to {taker}. You're not a coordinator any more, and you'll never have a seat. It cost {taker}.*
   - If the player declined the offer in Stage 1, one line comes first: *You said no, and they kept you anyway. They always need someone to sign.*
8. Closing line by relationship, as in prototype 30 (e.g. Friend: *"You put me down as your emergency, {first}. So I treated it as one."*).

## Decided after phase 2 (owner, 8 December 2026)

- **Item 08 is 0347's too.** Its receipt (one figure fewer, *Places: 31 → 30*) stays, and the truth explains it in one sentence: *"On Item 08 I took a figure off your answer, too. That was a seat on Intake 15. Without it there'd have been a seat for everyone, you included."* So Stage 1 records two answers differently, both 0347's; "the one lie" above now means 0347's one hand in the application.
- **The new ordinary item replaces Item 07, *Working style*.** No item is renumbered.
- The phase 2 wording in the stage docs is approved for phase 3.

## Decided in phase 3b (owner, 8 December 2026)

A polish pass before phase 4. Every line the Service shows must stay literally true.

- **The Interruption is first named at Item 03** (*"One place remains in Intake 14, which departs shortly, before the Interruption."*), not at Departure. Item 03 does not say *"this afternoon"*: the game runs on the player's real clock. The posting and About you are left as they are, so the game opens as an ordinary job application.
- **The Stage 2 timetable** says *"Places are seats. Each applicant offered a place travels with their intake, before the Interruption."*
- **The header shows the posting's closing time until Item 03** (*"Applications close 23:59 (your time)"*, on a phone *"Closes 23:59"*), not the coach: a real job ad doesn't mention a coach. When Item 03 opens it becomes *"Intake 15 coach departs 23:59"*, shown as a change (the old wording struck through), announced and logged. Until then a long absence does not move a departure the player has not been told about.
- **The 31 of 31 reason, and the offer's coordinator sentences**, as above under *Changes to prototype 20*; the truth's paragraph 5 now opens *"Answers that don't match can't be scored, so you came last."*
- **Clarity and interface fixes**, in [`ui.md`](ui.md#v2-phase-3b-polish-before-phase-4), [`stage-2.md`](stage-2.md#v2-phase-3b-polish-before-phase-4) and [`opening-sequence.md`](opening-sequence.md#v2-phase-3b-polish-before-phase-4): on a phone *Withdraw application* lives in Details; the submitted allocation puts *Not placed* and *Approve allocation* above the 29-row bed table; Item 03's receipt reads *Version history: 2 versions* and *Recorded in your name*; the quoted Item 03 record puts *Selected* and *Recorded* on separate lines; the footer reads *v2 · {commit}*.

## Decided in phase 6 (owner, 10 December 2026)

Three friends played v2 (0.36.0). What tripped them up, and what the owner decided:

- **"Some screens needed several confirmations to get past."** No specifics were given. The clearest case: the end of each stage asked for three presses on one screen (*Confirm ranking* / *Approve allocation* / *Do not confirm*, then **Continue** on the departure card, then **Begin Assignment N →**). Decided: **the departure card loses its Continue.** Completing the stage shows the card (old time struck through → new time, announced, logged, with its clack) and what happens next straight away, with *Begin* under it. At the end of Stage 3, 0347's message arrives with the card, timed when the player answered their own record. The mid-Stage 3 card keeps its button, because that button opens the voicemail.
- **"A yellow Sign here tag later on, with nothing to sign."** The Stage 2 approval tracker's amber **Sign here** tag was a label, and *Approve allocation* was further down. Decided: **the tag is the approval.** It becomes a button (*Sign here*, read as *"Sign here to approve the allocation"*); pressing it does what *Approve allocation* does, and then it reads **Signed**, with the signature. *Approve allocation* stays where it is. (The same weakness was noted in [`playtest.md`](playtest.md): the player pressed a plain button and the tag filled itself.)
- **"The emergency-contact twist felt off"**, especially for players who had entered a young child. Decided: keep the twist, ask for an adult and soften the reveal:
  - About you's hint becomes *"Who should we contact if we cannot reach you? They must be 18 or over."*, and the relationship option *Child* becomes *Son or daughter*.
  - The truth's paragraph 2 says how the contact came to apply: *"They came to my door this morning with the posting, and said you'd be applying tonight. So I applied too, to be there when you did. I came last, so they offered me the job, and I took it. Then I referred you, so your application would come to me."*
  - The *Son or daughter* closing line says they are grown: *"You looked after me when I was small, {first}. I'm not small now. My turn."*
- **"The ending felt unsatisfying."** Decided: draft several options, with voice (Ellery's voicemail is the players' favourite part), and images and interface changes where they fit. Options in [`ending-options.md`](ending-options.md). Nothing is built until the owner picks one (phase 6b).

Save format unchanged (`v34`); `package.json` 0.37.0. 1.0 follows phase 6b.

## Phases

1. **Restore prototype 20 as `main`, and bring the docs in line.** Take the game code and docs from `db88f73`. Keep `public/versions/`, `public/p*/`, `public/dev-skip.js` and `scripts/`. Bump the save version. Update CLAUDE.md, the bible and the stage docs to match this plan. Add Skip (`?dev`) to the live game. No player-facing changes beyond prototype 20.
2. **Wording.** Write the final text for every change above into the stage docs, including the full truth text with all its variants. The owner reads it on a phone and approves it before phase 3.
3. **Build Stage 1 and the board changes.**
3b. **Polish before phase 4** (above). Save format unchanged (`v32`), `package.json` 0.33.0.
4. **Build the Stage 3 and 4 changes and the truth.** Save `v33`, `package.json` 0.34.0.
4b. **The short truth for a withdrawal during the application** (owner, after phase 4): the contact still gets in touch, with only the paragraphs that have happened, one new ending paragraph and the closing line; the withdrawn page and the next morning stop talking about a place the player never had. Wording in [`stage-4.md`](stage-4.md#phase-4b-withdrawing-during-the-application-the-short-truth). Save format unchanged unless the build needs it; `package.json` 0.35.0.
5. **Send this to Tom:** after the next morning, a button that opens the phone's share sheet with a short run summary (time on each screen, the choices made, the ending, never typed text such as names), falling back to copying it. Nothing is sent automatically. Wording in [`stage-4.md`](stage-4.md#phase-5-send-this-to-tom). Save `v34`, `package.json` 0.36.0.
6. **Three friends play it**, then fix only what tripped them up (above). `package.json` 0.37.0.
6b. **The ending** (owner, after phase 6): build *D, then F* from [`ending-options.md`](ending-options.md#chosen-d-then-f-owner-10-december-2026): the data incident notice, a voicemail in a voice that isn't the contact's, a call that doesn't connect, then the outages rolling as credits under an original song. The song is in the repository; the two voice clips may follow later (the build must work without them). Start with [`handover-phase-6b.md`](handover-phase-6b.md). Save `v35`. Then it's 1.0. **Built** (save `v35`, `package.json` 1.0.0); wording and the decisions made while building in [`stage-4.md`](stage-4.md#phase-6b-the-ending-d-then-f). The two voice clips arrived while it was being built and are used as delivered ([`asset-prompts.md`](asset-prompts.md#ending-voice-clips-phase-6b)); the ending still reads complete if they fail to load.
6c. **Early signs of the Interruption** (owner, 10 December 2026): three symptoms, never a cause, so the morning's incident notice lands as something the player half saw coming. The offer's footnote, one sentence in the Stage 2 applicant's message, and a Service notice when Assignment 3 begins. Departure, the truth and the morning are unchanged. No *attack* or *cyber* before the morning notice, fictional providers only, nothing styled like a real alert, no advice. Wording in [`opening-sequence.md`](opening-sequence.md#v2-phase-6c-early-signs-of-the-interruption), [`stage-2.md`](stage-2.md#v2-phase-6c-early-signs-of-the-interruption) and [`stage-3.md`](stage-3.md#v2-phase-6c-early-signs-of-the-interruption). Save format unchanged (`v35`); `package.json` 1.0.1.
6d. **The signs of the Interruption** (owner, 10 December 2026): more signs, and more obvious ones, spreading outward from identity stage by stage; J. Okonkwo's (or M. Haddad's) *"Not delivered."* becomes a delivery report ending in *"Number not connected."* with **[Try again]**; a fictional supermarket's rewards data (*Colesworths Plus*) as the Service's source; the maintenance notice moves onto the Stage 3 briefing; four fixes from the AI playtests. Adds the writers-only canon of what the Interruption is to the bible. **Start with [`handover-phase-6d.md`](handover-phase-6d.md)**, which holds every agreed line. Save `v36`, `package.json` 1.1.0. **Built** (10 December 2026): wording in the *v2 phase 6d* sections of [`opening-sequence.md`](opening-sequence.md#v2-phase-6d-the-signs-of-the-interruption), [`stage-2.md`](stage-2.md#v2-phase-6d-the-signs-of-the-interruption), [`stage-3.md`](stage-3.md#v2-phase-6d-the-signs-of-the-interruption) and [`stage-4.md`](stage-4.md#phase-6d-the-signs-of-the-interruption-in-the-morning); the canon in the bible.
6e. **The morning news** (owner, 10 December 2026, after 6d): the credits roll becomes a fictional local news bulletin under the same song, with the player's own results among the headlines; *Skip credits* becomes *Apply for Intake 16 →*, plus a Pause control. A brief with open questions for the owner: [`handover-phase-6e.md`](handover-phase-6e.md). `package.json` 1.2.0. **Built** (save unchanged, `v36`; `package.json` 1.2.0); the owner took every recommended default; wording and the decisions made while building in [`stage-4.md`](stage-4.md#phase-6e-the-morning-news).
6f. **The morning news, harder** (owner, 11 December 2026): the bulletin becomes one timeline that gets worse as it goes, with the cyber attacks named, deaths reported plainly, instructions to the reader, two Northgate emergency alerts that break in and cut across the song, and the outlet going off air while the Service keeps hiring. The rules changed first (`CLAUDE.md`, *The morning news can be hard*). Wording, approved by the owner: [`stage-4.md`](stage-4.md#phase-6f-draft-the-morning-news-harder). **Built** (save unchanged, `v36`; `package.json` 1.3.0); the decisions made while building are at the end of that section.
6g. **The handoff, and a news page that hooks** (owner, 12 December 2026, after a playtest): the call no longer opens the news; a *Northgate Today · Breaking* notification and a *Read Northgate Today* button do. The news leads with the attacks (a top story), the player's night moves below the timeline as *Earlier: overnight*, the passenger list collapses to one line, and the bar shrinks to the title, *Now playing* and a small *Close*: no Pause, Lyrics or Apply (it rolls like film credits). Wording: [`stage-4.md`](stage-4.md#phase-6g-the-handoff-and-a-news-page-that-hooks). `package.json` 1.4.0. **Built** (12 December 2026; save unchanged, `v36`); the decisions made while building are at the end of that section.
6h. **The safeguard: one story, not two** (owner, 12 December 2026): the Service is a system that cannot act on a person without a named human's approval, so the application recruits people who will approve; and a signature works without its owner. Four lines: the declaration, Departure's *"We cannot apply what no one has approved."*, a new paragraph in the truth, and the signature alert (*"approved one action at 06:13"*). Nobody says "AI"; the link to the attack is hinted, never stated. Wording: [`stage-4.md`](stage-4.md#phase-6h-the-safeguard-one-story-not-two). `package.json` 1.5.0.

**Approval and attribution review**, v1.9.0. The truth distinguishes the person who approved a decision from the signature on the record. The 06:13 wording reports what was filed, and 0347 explains who approved the boarding list on the Departure withdrawal path. [Stage 4 wording](stage-4.md#story-coherence-approval-and-attribution) and [Stage 3 message timing](stage-3.md#0347s-message).

One-line prompts: *"Do phase N of docs/v2-plan.md and merge."*
