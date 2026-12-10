# Handover: phase 6d, the signs of the Interruption (10 December 2026)

> **Built.** During the build the owner renamed the supermarket *Brightbasket* to **Colesworths** (*Colesworths Plus*). The brief below keeps the original name; the stage docs and the game use Colesworths.

For the session that builds phase 6d. Start it with: *"Do phase 6d of docs/v2-plan.md and merge."* Read this file first, then `CLAUDE.md`, `docs/v2-plan.md` and `docs/story-bible.md`. Everything below was agreed with the owner in the phase 6c session; nothing here needs another question. Phase 6e (the morning news) comes after this one and has its own brief: [`handover-phase-6e.md`](handover-phase-6e.md). Don't start it here.

## Where things stand

- 1.0.1 is live (save `v35`). Phase 6b built the ending: the incident notice, the contact's voicemail, the call that doesn't connect, the credits roll under the song, *"Intake 16 applications are now open."* Phase 6c added three early signs of the Interruption: the offer's footnote, the phones line in the Stage 2 message, and a Stage 3 toast (*"Scheduled maintenance tonight has been cancelled."*). Wording for 6c: the *v2 phase 6c* sections at the end of `opening-sequence.md`, `stage-2.md` and `stage-3.md`.
- Two AI playtests came in after 6c (summary: [`playtest-reviews/2026-12-10-ai-playtests.md`](playtest-reviews/2026-12-10-ai-playtests.md)). Muse played the live game; four of its findings are fixed here. ChatGPT reviewed prototype 28, not the live game, so most of its interface points don't apply.
- The owner's aims for 6d: the signs should be **more obvious, and more of them**, so the morning's incident notice lands as something the player half saw coming; the game should feel timely (real-world cyber attacks, people talking about preparing) while the Interruption keeps its mystery; and J. Okonkwo's *"Not delivered."* must read as a technical failure, not as a missing script.

## Rules for every sign (unchanged from 6c)

- Symptoms only. Nothing names a cause before the morning's incident notice: no *attack*, *cyber*, *hack* or *breach* before it.
- Fictional organisations only (hard rule). Nothing styled like a real emergency alert. No advice to the player: a person doing something (*"I have cash."*) is a fact about them, not a tip.
- Every line the Service shows stays literally true, under the canon below.
- No new screens. Signs go through channels the game already has: people's messages, applicants' own notes, record fields, Service notices, timestamps, the timetable, the briefing and the credits.
- Most of it is optional reading (notes on the board, record fields). The ones every player meets: the phones line, Okonkwo's delivery report, Haddad's late delivery, the Stage 3 briefing, the morning.

## 1. The canon (add to the bible; never shown to the player)

Add this to `docs/story-bible.md` in the wording commit, as a private note for writers (a new subsection near *Left open for good*, which stays as it is: the player never learns who is behind it or where the coach goes):

> **What the Interruption is (writers only; never stated in the game).** The attack steals identities; the coaches remove the people they belong to. A stolen identity is only useful if nobody is left to report it.
>
> - The Interruption is a campaign against the systems that say who people are: phone networks, banks, health records, household data. It is not one event, which is why it keeps "coming sooner".
> - The Service is the campaign dressed as a relief effort, built from breached data. That is how it knows who has dependants, who is ill and who lives with whom (Brightbasket Plus household data, among others).
> - A seat on the coach is a removal. Once someone boards, their records are closed one by one: their number is disconnected, their accounts are "resubmitted". Nobody hears from them again because nothing that could reach them works any more. The coach is real; where it goes stays open.
> - Signatures and voices are credentials, and they keep working without their owner: the player's signature approves Intake 16 at 06:13; the contact's voice leaves the morning voicemail after their number has gone; 0347 keeps acting.
> - Coordinators are kept because the attack needs live people. *"No exclusion is applied without a recorded human basis."* The Service needs a real person's signature to pass its own checks, which is why it recruits the player: *"We do not choose. You choose. We apply."*
> - The people left behind are the lucky ones, in a world whose systems are failing.
>
> **The order things fail in.** The attack spreads outward from identity, one layer per stage: (1) messages and codes, in Stage 1 and early Stage 2: texts arrive late, verification codes don't arrive, calls drop; (2) payments and household data, in Stage 2: cards declined, Brightbasket deliveries cancelled, the Service holding data it shouldn't; (3) supplies and services, in Stage 3: prescriptions can't be issued, records go missing, maintenance is cancelled because nobody dares switch anything off; (4) physical systems, at Departure and overnight: traffic signals and departure boards dark; (5) the morning, when it is named: the incident notice, then the credits. *Not connected* is different: not an outage but a person removed. The player meets it twice: J. Okonkwo (or M. Haddad) in Stage 2, and their own contact in the morning.

## 2. Brightbasket (the supermarket)

A fictional supermarket chain, **Brightbasket**, with a rewards card, **Brightbasket Plus**. Before shipping, check the name isn't a real chain or rewards scheme (a web search, if the session has one; otherwise flag it to the owner in the report). Text only: no logo, no colours that suggest a real chain.

1. **Stage 2, unexplained.** Every applicant's record on the allocation board (the record panel: *Rank under your criterion*, *Dependants listed*, *Additional information*) gains a field after *Dependants listed*: **Household data** · *Brightbasket Plus*. The player notices the Service knew about Haddad's children before Haddad wrote. Nothing explains it.
2. **Stage 3, the player's own record** (the *Review your own record* step): the same field reads **Household data** · *Brightbasket Plus · unavailable*.
3. **The morning, named.** The incident notice's list (*"Information that may have been accessed:"*) gains *your household data (Brightbasket Plus)*. The credits gain an outage line (section 5).

## 3. J. Okonkwo's (or M. Haddad's) delivery report

Today `goneThread()` in `src/stages/stage2.ts` shows the quoted Item 03 record and *"Not delivered."* (`messagePage.notDelivered`). Replace that line with a delivery report in the portal's own style (designed, calm, part of the interface; nothing that reads as a broken page):

> **Not delivered**
> {sent} · Sent. The network did not respond.
> {departed} · Retried. **Number not connected.**
> **[Try again]**

- `{sent}`: when Item 03 was applied (the record was sent to both people then). `{departed}`: Intake 14's departure, `intake14DepartedAt()` in `src/state.ts`: the same time the timetable on the next screen shows for Intake 14. The first failure is the phones cutting out (Haddad's line on the same page); the second, at the minute Intake 14 left, is permanent. Nothing says so; an attentive player connects the two times.
- **[Try again]**: *Sending…* for about two seconds, then a new row, *"{now} · Retried. Number not connected."* Every press, for as long as the page is open. Focus stays on the button; the new row is announced. Each retry is saved as an event (a new event type) and listed after a reload, so **the save goes to `v36`** (hard rule 2: bump `saveVersion` and `storageKey`, validate the new event in `restore()`, update every test's key).
- **The bell** lists *Message not delivered · {gone}*, already read (no toast), from when the Messages page opens.
- The thread keeps everything else: portrait (solid), name, *Intake 14*, the quoted record. Still nothing logged.
- Write the wording into `stage-2.md` first. Update the *v2 changes* description of the thread there (*"No typing, no Seen, no reply buttons, nothing in the bell, nothing logged."*).

## 4. More signs, by stage

All draft wording below is agreed. Put it in the stage docs (a *v2 phase 6d* section at the end of each) before the code.

**Stage 1 (`opening-sequence.md`)**
- About you, the emergency contact's hint (`emergency.hint`) becomes: *"Who should we contact if we cannot reach you? They must be 18 or over. If calls do not connect, we will write to them."*
- The offer's footnote (6c) is unchanged.

**Stage 2 (`stage-2.md`)**
- **Haddad's or Okonkwo's message** shows when it was sent and when it arrived: *Sent {HH:MM} · Delivered {HH:MM}*. Delivered: the `delivered` event's time. Sent: when Intake 14 departed (they wrote when the coach left without them). The gap pays off the offer's *"Some notifications may arrive late tonight."* Put it with the existing *Seen* line; don't add a second timestamp row if one line can carry both.
- **The delivery report** (section 3).
- **Applicants' own notes** (`additionalInfo()` in `src/content.ts`, in their own voices). Add:
  - F. Kaur: *"Please write to me. My phone hasn't worked since this afternoon."*
  - B. Mensah: *"My code never came by text, so I applied twice. Please ignore the other one."*
  - O. Reyes: *"My card was declined at the station. I have cash."*
  - Y. Tanaka: *"Brightbasket cancelled my delivery. Will there be food on the coach?"*
  - Z. Ibrahim: *"My insulin is due Thursday. The pharmacy couldn't print the prescription."*
  Check that none of the five is in the bible's way (e.g. Mbeki, Ellery and Okafor's notes stay as they are).
- **The Brightbasket field** (section 2.1).
- **The timetable** (`timetable` in `src/content.ts`): under the registration hall line, *"Departure boards are not in use. Listen for announcements."*

**Stage 3 (`stage-3.md`)**
- **The maintenance notice moves onto the briefing.** Remove the 6c toast and its bell entry (`mt-` in `src/ui/notify.ts`). Instead, the briefing's *Since your last assignment* list (`recap` and `briefPage()`) ends with two items: *"Scheduled maintenance tonight: cancelled."* and *"Intake 13 records: partly unavailable."* The second sits beside 0402's *"last response could not be applied"* and Ellery's sister, and explains neither. Update the 6c tests that look for the toast.
- **The player's own record:** *Household data · Brightbasket Plus · unavailable* (section 2.2).
- **Ellery's voicemail** shows when it was left and when it arrived: *"Left {HH:MM} · Received {HH:MM}"*. Received: the `voicemail` event's time. Left: a fixed time before it (42 minutes reads well) or the Stage 3 start, whichever is later; decide and note it. Don't change the audio or its transcript.

**Departure (`stage-4.md`):** unchanged. It is where the Service explains itself, once.

**The morning (`stage-4.md`, phase 6b section)**
- The notice's list gains *your household data (Brightbasket Plus)* (section 2.3).
- The credits' outages (`finale.roll.outages`, now 8) gain five, slotted by time between the existing ones so the list stays in time order (times are yours to choose, between 07:58 and 08:41):
  - Brightbasket · *"Brightbasket Plus is unavailable. Your points are safe."*
  - Northgate Pharmacy · *"Repeat prescriptions are delayed."*
  - Northgate Traffic Control · *"Some signals are not in operation."*
  - Northgate Fuel · *"Card payments are unavailable at some sites."*
  - Northgate Radio · *"Normal programmes will resume shortly."*
  The roll's length stays tied to the song (`rollMs`); the list just gets denser. Check it still reads at 390 wide and under reduced motion (the still list). Phase 6e will rework the roll as news; keep this change simple.

## 5. Four fixes from the AI playtests (Muse, live game)

1. **The log says "30 applicants notified: no place" in Stage 3.** A real bug: `leftOverNames()` in `src/stages/stage2.ts` reads `submitted(s)`, which only finds the *current* stage's submission, so once Stage 3 begins the Stage 2 approval's log line counts all 30. Make the log line use the submission that the `approved` event approved (the bell's version in `src/ui/notify.ts` already does this right: it tracks `beds` from the `submitted` events). Add a test that the line is the same in Stage 2, in Stage 3 and after a reload.
2. **"Choose a bed" seems to do nothing.** The `to-beds` action focuses and scrolls to the first empty bed, but on a desktop the beds are already in view and a scripted focus shows no ring after a mouse click. Make the beds respond visibly (for example a brief highlight on the empty beds, or on all of them if none is empty, honouring reduced motion), and keep the focus move. No new control.
3. **Item 09's options all read "Card A".** By design every option card carries the same letter; only shade and dots differ. Beside the *Option A–F* labels it reads like a bug. Change the text description in `src/matrix.ts` (`case 'card'`) so the letter doesn't look like a label (for example *"Mid card, 2 dots, marked A"*), and check how the letter is drawn on the tile itself. Update `opening-sequence.md` if it quotes the description.
4. **"0419 started at six" contradicts the log** (*"Candidate 0419: application started."* during Stage 1). Ellery means 0419 started the job. Change *"0419 started at six."* to *"0419 took over at six."* in every one of Ellery's lines (`src/content.ts`, about lines 391–399) and in `stage-4.md`.

Also **measure** Items 06, 08 and 09 at 1280×720: if question, pattern and options don't fit without scrolling, say so in the report with screenshots. Don't redesign them in this phase.

Not fixed, on purpose: a single-swap undo on the board (a placed person can already be picked up by clicking their bed; if anything, say so in the board's hint text), and the first-start sound notice covering the header for 6 seconds (by design, tested in `tests/ui.spec.ts`).

## 6. Build, test, ship

- **Wording first:** one docs-only commit with the bible canon, sections 2–5's wording in the stage docs, `ui.md` if the delivery report or the bed highlight is a new interface pattern, and the existing *6d* entries in `v2-plan.md` and `roadmap.md` updated to built (Done). Then the code.
- **Save `v36`.** `package.json` and `package-lock.json` **1.1.0**.
- **Tests** (`tests/`): the delivery report (both senders, the two rows and their times, *Try again* adding a row by keyboard, kept after a reload, phone 390×844), Haddad's sent/delivered times, the five applicant notes and the Brightbasket field (one or two key strings, not every note), the timetable line, the Stage 3 briefing items (and no maintenance toast), the player's own record field, Ellery's voicemail times, the notice's new list item, the new outages in the roll, and the four fixes. Use `page.clock`. Tests in `tests/ending.spec.ts` and `tests/stage3.spec.ts` that count outages or look for the 6c toast will need updating.
- **Before merging:** build, the full suite, and a scripted screenshot playthrough at 1280 and 390 (Stage 2 messages and board, Stage 3 briefing and own record, the morning). Look at them.
- **The report** (as `CLAUDE.md` asks): what changed, in plain words; anything cut and why; validation; links to check on the phone (`?t=stage2`, `?t=stage3`, `?t=credits`); whether *Brightbasket* was checked; and the next prompt: *"Do phase 6e of docs/v2-plan.md and merge."*
