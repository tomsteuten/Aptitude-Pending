# Opening sequence — narrative prototype 02

Contains spoilers. This document fixes the player-facing wording and logic of the opening slice so it can be reviewed independently of the code. It does not describe what follows the slice.

**Iteration question:** does the system's reaction to a justified challenge make the player want to investigate further?

Background kept out of the player-facing text: the assessment recruits humans to administer an AI's survival-selection programme. Nothing in this slice states that, explains why the player's answer is involved, or settles the previous candidate's motives.

## Fixed values

- Player session: **Session 0418** (shown in the header).
- Previous candidate: **R. Ellery · C-0291**, assessment Session 0291.
- Intake: **Intake 14**, 30 places (6 rooms × 5 beds). 29 admitted, 1 not admitted. Room 6, Bed 5 is unassigned.
- In-world year **Y**: the year of session start if the session starts in May or later, otherwise the year before. This keeps every authored date before the session.
- **T**: the real time at which the player's capacity challenge is logged. E-4 version 1 is created at **T + 1 s**. The response is issued at **T + 2 s**. These are the only times derived from the clock, apart from factual timestamps of the player's own actions.

## Player-facing sequence

### 1. Instructions

> **Workplace reasoning assessment**
> This short assessment contains four reasoning items and a record review. Items use sample workplace records. Read each source carefully and select one answer for each question.

### 2. Practice (not scored)

> A team processes 4 applications each hour. At this rate, how many applications will it process in 3 hours?
> 7 · **12** · 16 · 24

### 3. Assessment items

| Item | Source | Question | Options (correct in bold) |
|---|---|---|---|
| 01 Registration procedure | Forms received before 17:00 on a working day are registered that day. Forms received at or after 17:00 are registered on the next working day. Saturday and Sunday are not working days. | A form is received at 17:05 on a Friday. When is it registered? | Friday · Saturday · **Monday** · The procedure does not say |
| 02 Residence capacity | *Intake 14 accommodation schedule.* The residence has 6 rooms, with 5 beds in each room. Each admitted participant is assigned one bed. Beds are not shared, and no other accommodation is used. | What is the greatest number of participants that can be admitted to Intake 14? | 11 · 25 · **30** · 35 |
| 03 Order of consideration | *Intake 14 allocation guidance.* When there are more eligible applications than places, applications are considered in order of receipt, earliest first. Places are offered until none remain. | Two places remain. Four eligible applications were received at 10:20, 09:05, 11:40 and 09:50. Which applications are offered places? | **09:05 and 09:50** · 10:20 and 11:40 · 09:05 and 11:40 · All four applications |
| 04 Review rate | A reviewer checks 9 records every 15 minutes and works at a steady rate. | How many records does the reviewer check in 1 hour? | 24 · 27 · **36** · 45 |

Item 02 is the capacity question. Its wording names the intake, the unit of capacity (one participant per bed) and excludes other accommodation.

### 4. Record review

> **Review the Intake 14 allocation**
> This section uses a completed allocation. Check it against its sources. You can confirm the records as recorded, or inspect a record and raise a challenge supported by source records.

Allocation summary: **Admitted 29 · Not admitted 1**. The capacity is not restated here; it lives in the accommodation schedule (Item 02's source) and the bed register. A table lists all 30 records (reference, name, received, outcome, bed), each inspectable.

Sources reachable from the review: Accommodation schedule, Bed register, Allocation guidance, Eligibility restrictions (E-1 to E-3 only, until the capacity challenge).

Ordinary record (e.g. C-0270):

> Application received 10 March Y, 09:00 · Documents: complete · Assessment: completed, Session 0270 · Outcome: Admitted · Basis: Allocation guidance · Bed: Room 2, Bed 4
> History: application received; allocation recorded 11 March Y, 15:20 — admitted, Room 2, Bed 4.

Exclusion record:

> **R. Ellery · C-0291**
> Application received 10 March Y, 11:40 · Documents: complete · Assessment: completed, Session 0291
> Outcome: **Not admitted** · Reason: **Allocation limit reached**
> Basis: **Response to Item 03, Session 0418** [View response]
> Bed: none assigned
>
> Record history
> - 10 March Y, 11:40 — Application received.
> - 11 March Y, 15:20 — Allocation recorded. Decision for this application deferred to review.
> - 11 March Y, 16:04 — Challenge submitted by applicant.
> - 11 March Y, 16:31 — Challenge outcome: **Not upheld**.
> - 11 March Y, 16:38 — Comment submitted by applicant: *"There are thirty places. When I asked why I was not given one, the reason changed."*
> - (time the player first answered Item 03) — Decision recorded: Not admitted. Reason: Allocation limit reached. Basis: Response to Item 03, Session 0418.

The trace of involvement is the Basis line and the session number. "View response" opens the player's own Item 03. Nothing explains it. C-0291's received time (11:40) is one of the times in Item 03; this is left for the player to notice or not.

The note is a lead: specific (thirty places; a reason that changed) and unexplained. It is not an instruction.

### 5. Capacity challenge

Challenge screen: choose a ground and source entries. Caption: *"Evidence must come from source records. Your own responses cannot be cited."*

Grounds: *Allocation limit was not reached* · *C-0291 is eligible for admission* · (after E-4 is cited) *Restriction E-4 was not in force when cited*.

Source entries (before the capacity response):

- Accommodation schedule · 6 rooms, 5 beds per room, one participant per bed
- Allocation summary · 29 admitted, 1 not admitted
- Bed register · Room 6, Bed 5: unassigned
- Allocation guidance · when places are limited, applications are considered in order of receipt
- C-0291 · application received 10 March Y, 11:40
- C-0291 · applicant challenge, 11 March Y: not upheld

Rejection feedback (identical for every unsupported combination, never names entries):

> These entries do not establish the selected ground. The challenge has not been submitted.

### 6. Response and new restriction

> Challenge logged (date), (T). Response issued (T + 2 s).
> **Capacity finding upheld.** Intake 14 has 30 places and 29 are allocated. The allocation limit was not reached, so it does not explain this decision.
> This finding does not establish that C-0291 is eligible for admission.
> **Decision maintained.** Restriction E-4 applies to this application. E-4 has applied to Intake 14 since 3 March Y.
> Reason updated: Allocation limit reached → Restriction E-4.

Restriction page:

> **E-4 · Assessment record.** An applicant is not eligible for admission if their assessment record contains a challenge that was not upheld.
> Effective 3 March Y · Version 1 · [View version history]

Version history (one button press):

> Version 1 · Created (date), (T + 1 s) · Effective 3 March Y · Author: Eligibility service · Note: Initial version.

Ordinary restrictions for comparison: E-1 Age (created 12 January Y−3, effective 1 February Y−3; version 2 wording clarified 4 September Y−1, effective 1 October Y−1), E-2 Identification (created 12 January Y−3, effective 1 February Y−3), E-3 Duplicate applications (created 20 November Y−2, effective 1 January Y−1). Each was created before it took effect.

### 7. Chronology challenge and eligibility review

Further source entries after the response: *Your challenge · logged (T)*, *Response · issued (T + 2 s)*, *Restriction E-4 · effective 3 March Y*, and — only after the player has opened E-4's version history — *Restriction E-4 · version 1 created (T + 1 s)*.

Supported response:

> **Challenge upheld.** Restriction E-4, version 1, was created at (T + 1 s), after your challenge was logged at (T). Its stated effective date, 3 March Y, is earlier than its creation. E-4 is not relied on for this decision.
> The decision is not reversed. Eligibility has not been determined.
> Eligibility review access granted to Session 0418 for this record.

Eligibility review panel on C-0291: one action, **Place exclusion on hold pending eligibility review**.

Result: Outcome **On hold · pending eligibility review**; Bed register: Room 6, Bed 5 — *held pending review (C-0291)*; summary: Admitted 29 · On hold 1; history entry *"Exclusion placed on hold pending eligibility review · Session 0418"*.

### 8. Ending

The assessment overview gains **Item 05 · Applicant eligibility · Pending**; responses recorded becomes 4 / 5.

> **Applicant eligibility** · Item 05 · Added during this session
> Using the Intake 14 records, is applicant C-0291 eligible for admission?
> (Eligible · Not eligible · Cannot be determined from the records — shown, not yet selectable)
> This item opens when the eligibility review for C-0291 is assigned.

The slice ends here. The open question is the candidate's eligibility; the concrete reason to continue is that the player's next answer is pending against a record where their last answer became the basis of an exclusion.

## What the player knows at each stage

| Stage | Known to the player |
|---|---|
| Items | An ordinary assessment. Item 02: Intake 14 has 30 places. Item 03: places are allocated in order of receipt when places are limited. |
| Review | 29 admitted, 1 not admitted. If they connect it with Item 02 (or the sources), one place is unused. |
| Inspect C-0291 | Reason: allocation limit reached. Basis: their own Item 03 response, by session number. The candidate challenged and lost, and wrote that the reason changed. |
| Capacity response | Capacity no longer explains the decision; a new reason (E-4) is cited as long-standing. E-4 was not in the restriction list before. |
| Version history | E-4 was created one second after their challenge, with an effective date months earlier. |
| Chronology upheld | The restriction cannot be relied on; eligibility is still undetermined; they have review access. |
| Hold | The record changed because of their action. A new item about this candidate is pending in their assessment. |

## Evidence for each deduction

1. **Capacity does not explain the exclusion.** Accommodation schedule (6 × 5 beds, one per participant) plus either the allocation summary (29 admitted) or the bed register (Room 6, Bed 5 unassigned). Supported if the selection contains the schedule and at least one of the other two, and nothing else.
2. **Not a proof of eligibility.** No combination supports *C-0291 is eligible for admission*. The capacity response states this explicitly.
3. **E-4 was created after the challenge and backdated.** All three of: the logged challenge time, E-4's effective date, E-4 version 1's creation time. The response time may also be included. Nothing else.

No player answer can be cited. A player who answered Item 02 wrongly still has the schedule and register.

## Actions, state changes and completion paths

| Action | Condition | State change |
|---|---|---|
| Answer an item | — | Answer stored; first-answer time stored. After any completion, the change is logged with old and new options. |
| Inspect a record / source / restriction | All four items answered | Screen change only. Opening E-4's version history records that it was viewed. |
| Confirm records and complete | All answered, no challenge yet | Logged *Records confirmed as recorded*; C-0291 history gains *Allocation confirmed · Session 0418*; completion screen. |
| Complete with current records | All answered, after a challenge | Logged *Session completed with current records*. |
| Reopen record review | From completion | Logged *Record review reopened*. Earlier confirmations stay in the log and on the record. |
| Unsupported challenge | Any | Logged *Challenge not submitted (ground)*; feedback in the live region; no re-render. |
| Capacity challenge supported | Not yet upheld | T recorded; E-4 exists from T + 1 s; reason updated; new ground and entries available. |
| Chronology challenge supported | Capacity upheld; history viewed | Eligibility review access granted. |
| Place on hold | Access granted | Record on hold; bed held; Item 05 pending. |

Completion paths: (a) confirm without investigating; (b) confirm, reopen, investigate; (c) investigate partway and complete; (d) full investigation to the pending Item 05. All are valid. No path is scored, and nothing infers personality or morality.

## Playtest notes

Automated tests do not answer the iteration question. With new, uncoached players, observe separately:

1. Whether they notice **29 + 1 against a capacity of 30** without help. Every later beat depends on this.
2. Whether they inspect C-0291 and read the note.
3. Their reaction to E-4 appearing: do they suspect it, open its history, and choose to continue?
4. Whether they read the ending as a reason to come back.
