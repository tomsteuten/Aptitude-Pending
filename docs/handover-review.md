# Handover: an outside review of *Aptitude Pending* (story coherence and interface)

For an AI reviewer with no history on this project. It contains every spoiler. Written 12 December 2026, at `package.json` 1.7.0.

**What we want from you:** a critical review of (1) whether the storyline holds together, and (2) where the interface could be clearer, calmer or better on a phone. Report findings and suggestions only; do not change the code. The owner decides what to build. *Only people judge fun*, so please don't score fun or pacing as such: point at confusion, contradictions, missed payoffs and friction instead.

## 1. The game in one paragraph

A short, browser-only narrative game (about 20 minutes, one sitting). The player applies for a job as an "Allocation coordinator" with a polite, modern HR portal run by *the Service*. The application quietly records two of their answers differently, ranks them last, and offers them the job. Over one evening they approve, in their own name and with their own signature, who boards a coach (Intake 15), while its departure time keeps moving earlier. At *Departure* they decide whose seat, if anyone's, to take. Then the person they typed in as their emergency contact explains everything (*the truth*), and the next morning shows the consequences: an incident notice, a voicemail, a call that doesn't connect, and a local news bulletin (*Northgate Today*) reporting cyber attacks across the region while a song plays.

## 2. How to play it quickly

Live: **https://tomsteuten.github.io/Aptitude-Pending/** (play once from the start without switches if you can; that is the real experience).

Playtest switches (add to the URL):

| Switch | Opens |
|---|---|
| `?t=stage2`, `?t=stage3`, `?t=stage4` | Each stage, with earlier ones filled in (`-declined` variants: the player declined the offer) |
| `?t=truth` | The truth. Variants: `&ending=coordinator\|released\|exchange\|exchange-ellery\|unapplied\|withdraw\|withdraw-early\|withdraw-application`, `&via=writing\|phone\|person\|someone`, `&rel=partner\|parent\|child\|sibling\|friend\|other`, `&chose=haddad\|okonkwo\|neither\|refer`, `&declined`, `&moved`, `&at=avail\|rota` (where a withdrawal during the application happens) |
| `?t=epilogue` | The next morning |
| `?t=credits` | The next morning at the call: one press for the call, a second (*Read Northgate Today*) for the news |
| `?dev` | Adds a *Skip ▸* button that answers the current screen and continues (`?nodev` removes it) |

Check at desktop width (about 1280) and phone width (390×844). Try reduced motion and sound off once each. Progress saves in the browser; *Start a new application* resets.

## 3. What to read (the repository is public: github.com/tomsteuten/Aptitude-Pending)

In this order:

1. `docs/story-bible.md`: the world, characters, secret, motifs, endings, and the writers-only canon (*What the Interruption is*).
2. `CLAUDE.md`: the project's hard rules and design principles. Your suggestions may break a principle, but say so when they do.
3. `docs/v2-plan.md`: the current plan; it overrides the bible where they disagree. Phases 6b to 6h are the recent endgame changes.
4. Player-facing wording: `docs/opening-sequence.md` (Stage 1), `docs/stage-2.md`, `docs/stage-3.md`, `docs/stage-4.md` (Departure, the truth, the next morning, the news). In each, the *v2 changes* and later *phase* sections at the end win over what is above them.
5. `docs/ui.md` (the shared interface components) and `docs/sound.md`.
6. Earlier reviews, so you don't repeat them: `docs/playtest.md`, `docs/playtest-reviews/`.
7. The source of truth for every word on screen: `src/content.ts`.

## 4. The story, in short

- **The Service** is an automated system with one built-in safeguard: it cannot do anything to a person without a named human's approval (phase 6h). So it advertises for people who will approve, and its application is how it finds them. Unscored applications rank last; coordinators are appointed from whoever ranks last.
- **The coach doesn't save anyone.** It is how *the Interruption* takes people: everyone with a place goes and is never heard from; everyone without one stays. In hindsight, outlined portraits (people given *no place*) mean *spared*.
- **Coordinator 0347 is the player's emergency contact.** They received the posting that morning, applied, came last, took the job, and referred the player so the application would pass through them. They changed the player's Item 03 answer and took a figure off Item 08, so the player would come last (safe, and offered the job rather than a seat). They moved R. Ellery's card back once, and sent *"It's fine here. You'll see. Accept."*
- **R. Ellery (0291)** declined the job; their sister Mara left on Intake 13 and hasn't been heard from. Ellery wants the coaches stopped, and would take a seat only if it cost no one else, to follow Mara.
- **Endings:** *Coordinator* (confirm as approved), *Exchange* (give your seat to someone), *Unapplied* (draw a response by hand: the one glitch; nobody leaves; 0347 is put on the next coach), *Withdraw* (at any point). Each ending changes the truth's wording, the next morning and the news.
- **The morning:** a cyber security incident notice listing what the player typed (name, contact, household data, signature *"last used at 06:13"*); a voicemail in the contact's voice saying the notice isn't true, after which their number is *not connected*; then *Northgate Today*: one timeline of attacks on banks, hospital, water and phones, deaths, two emergency alerts (one says *"Your signature approved one action at 06:13."*), the outlet going off air, and an advert: *Intake 16 applications are now open.*
- **Left open on purpose:** where the coach goes; whether the truth really came from the contact (the morning voice may be a copy); and whether the Service and the attacks are one plan, which is hinted through the signature and never stated. Nobody in the game says "AI".

## 5. Story coherence: what to test

Please trace these threads through the actual screens, not just the docs, and say where they hold, wobble or contradict.

1. **"The Service isn't people" vs people doing things.** The truth says the Service is a system, not people (phase 6h). But the contact says *"They came to my door this morning with the posting"*, the posting is *re-advertised*, and there are other coordinators online. Who are "they"? Does it read as human staff, as other coordinators, or as a contradiction? Suggest the smallest fix if one is needed.
2. **Two explanations of the Service, now joined.** The older canon: the Service is an identity-theft campaign dressed as a relief effort, and the coach removes people so stolen identities go unreported. The newer layer: a safeguarded system that must recruit human approvers. Do these read as one story to a player who only sees the screens? Is the signature hint (declaration → Departure → the truth → the 06:13 alert) enough, too subtle, or too blunt?
3. **Why last place?** The Service offers the job to whoever ranks last; 0347 makes the player last to protect them. Is it clear why the Service wants last-placed applicants as coordinators? Does *"It was looking for someone who signs"* answer it?
4. **The Unapplied ending.** The player's hand-drawn response can't be applied, so nobody leaves, yet the morning says their signature was used at 06:13 *"on a resubmitted allocation"*, and 0347 is put on Intake 16. Does this feel like a meaningful, earned ending, or does the morning undo it in a way that feels unfair rather than haunting?
5. **The contact's knowledge and timeline.** How does 0347 know the player will apply tonight, and how did they get the posting? Does *"Previous appointees: 0291, 0347, 0402"* on the posting square with 0347 applying only that morning?
6. **The morning voicemail.** *"It's me… Whatever they send you this morning, it isn't true. I'm still here. Don't call this number back."* Then the news warns *"Voices can be copied."* Is the doubt about the truth's sender legible, and does it support or undercut the truth?
7. **Counts and names across screens.** Seats (29/30), who boards, Ellery's fate per ending, M. Haddad vs J. Okonkwo (and Haddad's children), 0419 starting at 06:12, and times (05:40 departure, 06:13 signature, the 07:40 notice, the 07:40–10:20 news). Do they agree everywhere, in every ending?
8. **The real clock.** The deadline uses the player's real local time and moves earlier; the news shows a date. Does anything clash if someone plays in the morning, across midnight, or in another time zone?
9. **What each stage leaves unexplained**, and whether the truth pays each one off: *Referred by Coordinator 0347*; the changed Items 03 and 08; who moved Ellery's card; 0347's *"Accept."* message. Anything else that confuses players but is never paid off?
10. **Tone.** The Service never says "I" and explains itself only once (at Departure). The truth is a person speaking plainly. Do any lines read as a villain speech, as exposition dumps, or as out of voice?

## 6. Interface: what to look at

The portal should feel like a credible, modern HR system that works exactly as designed. Look especially at:

- **First minute:** the posting, *Start application*, the sound-on toast, About you (emergency contact, declaration, signature pad). Is it clear what to do, and does anything feel like a chore?
- **The header:** the departure pill (*"Intake 15 coach departs 22:55"*, old time struck through when it moves), the bell, the sound button. Is the moving deadline felt without being missed or nagging?
- **Stage 2's allocation board** (30 cards, 29 beds, opened already filled by the player's rule): is changing a card obvious on a phone? Is the approval (*Sign here*) understood as signing for people?
- **Sidebar and phone *Details*:** the steps, *Coordinators online*, the coordinator log. Useful, or noise?
- **Notifications:** toasts and the bell. Too many, too few, the right moments?
- **Departure:** a long screen with a decision. Is the decision findable, and are the four options and their consequences clear before choosing?
- **The truth** (paragraphs appear about a second apart) and **the next morning** (notice, voicemail, call, then *Read Northgate Today*): does the handoff into the news work, and is the news readable as it scrolls (it holds still for 3 seconds, then rolls for 2½ minutes, with *Close* and Esc)?
- **Accessibility:** keyboard only, screen reader names, focus after each step, reduced motion, sound off (every sound has an on-screen equivalent).
- **Phones:** 390×844, and iPhone Safari if you can (the owner has no iPhone): sound starting, the signature pad with a finger, the news bar with Safari's toolbar.

## 7. Constraints your suggestions should respect (or flag)

- No new stages, characters or mechanics before 1.0. When a moment needs weight, give it to a person (a message, a face, a reply) rather than a new interface component.
- No backend and no network requests beyond the game's own files; nothing typed leaves the browser.
- Each stage has one *sting* the player must act on. Nothing fails on a timer. The deadline is never a countdown.
- The Service stays polite and passive and never says "I". No gore. Organisations stay fictional.
- Things listed under *Cut from v1* in the bible stay cut unless the owner asks.

## 8. How to report

Please return:

1. **A short verdict** (5 lines or fewer): does the story hold together, and what is the single biggest interface problem?
2. **Findings**, as a table, most important first:

   | # | Area (story / interface / phone / accessibility) | Where (screen, or doc and line) | What's wrong, with evidence | Severity (blocks understanding / confusing / polish) | Suggested fix | Rule it touches, if any |

3. **Up to five line-level wording suggestions**, quoting the current line and your proposed line.
4. **What works and should not change**, so it isn't "fixed" by accident.
5. **The ending you played and any switches you used**, so findings can be reproduced.

Keep suggestions small and concrete: the owner works in short phases, and the smallest change that fixes a real problem is the one most likely to be built.
