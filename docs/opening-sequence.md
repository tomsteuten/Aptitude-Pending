# Opening sequence — narrative prototype 03

Contains spoilers. Fixes the player-facing wording and logic of the opening slice so it can be reviewed separately from the code.

**Iteration question:** does the system's reaction to a justified objection make the player want to continue?

## Why v3 replaces v2

In playtest, v2 was neither intriguing nor unsettling, and the player did not know what was going on. Its mystery depended on an unprompted inference (29 + 1 against 30). It also buried its disturbing facts in metadata, turned the investigation into an evidence form, had nobody to care about, and opened with several minutes of quiz.

v3 makes each beat something that **happens to the player**:

| v2 constraint | v3 |
|---|---|
| Player must notice the unused place unaided | The bed register is on the decision page: 30 beds, 29 assigned, 1 unassigned. |
| Player's involvement is a "Basis" field | Stated outright: *"Your response to Item 02 has been applied."* The *why* stays hidden. |
| Brief, unexplained note | The note is in the previous candidate's voice, addressed to the next reviewer. |
| Evidence form with grounds and checkboxes | A single **Object** button. The player watches the new restriction arrive. |
| Practice item plus four items | Two short items. The consequence arrives about 90 seconds in. |
| No timers | A two-second staged reveal after the first objection: E-4 appears at T + 1 s and the response at T + 2 s. This is not a countdown. |

Kept: plain assessment styling, no villain speeches, no glitches, authored and deterministic behaviour apart from real timestamps. The AI and recruitment purpose are not revealed. The previous candidate's motives and the ending are not settled.

## Fixed values

- Player: **Session 0418**, shown in the header.
- Previous candidate: **R. Ellery · C-0291**, received 11:40.
- The other applicant in Item 02: **D. Okafor · C-0290**, received 10:52.
- Intake 14 has 30 beds (6 rooms × 5). 28 are already assigned. Okafor takes Room 6, Bed 4. **Room 6, Bed 5 stays empty.**
- In-world year **Y**: the session year from May onwards, otherwise the year before.
- **T**: the real time of the player's first objection. E-4 version 1 is created at **T + 1 s** and the response is issued at **T + 2 s**.

## Sequence and wording

### 1. Instructions

> **Workplace reasoning assessment** · Session 0418
> Two short reasoning items, then one practical task. About five minutes, untimed. Responses are recorded and may be applied.

### 2. Item 01 (warm-up)

> A team processes 4 applications each hour. At this rate, how many applications will it process in 3 hours?
> 7 · **12** · 16 · 24

### 3. Item 02 (the applied answer)

> *Intake 14 allocation guidance.* When there are more applicants than places, places are offered in order of receipt, earliest first. Each admitted applicant is assigned one bed.
> One place remains in Intake 14. Two applicants are waiting: D. Okafor, received 10:52, and R. Ellery, received 11:40. Who is offered the place?
> **D. Okafor** · R. Ellery · Both applicants · Neither applicant

The premise "one place remains" is false: two beds are free.

### 4. Response applied

> **Response applied**
> Your response to Item 02 has been applied to Intake 14.
> *(If the answer was not D. Okafor: "…applied to Intake 14, corrected under the allocation guidance.")*
> - D. Okafor · C-0290 — Admitted · Room 6, Bed 4
> - R. Ellery · C-0291 — Not admitted · No place remaining
>
> Decisions based on your responses are confirmed by you. [Review and confirm →]

### 5. Confirm decision (the main page)

> Section 2 · Confirm decision
> **R. Ellery · C-0291**
> This decision was made using your response to Item 02. Review the record, then confirm the decision or object to it.

Decision: Outcome **Not admitted** · Reason **No place remaining** · Basis **Your response to Item 02** [View your response] · Decided (time Item 02 was applied).

Bed register: a 6 × 5 table of names, with Okafor marked *assigned today*. Room 6, Bed 5 is **Unassigned**. Caption: *30 beds · 29 assigned · 1 unassigned.*

Note from the applicant, dated 11 March Y, 16:38:

> To whoever is given my record next:
> I sat this assessment too. Two questions, then a record to confirm. I objected, because a bed was free. They agreed, and then they found another reason. I had never seen it before that day.
> If a bed is still free, please don't confirm.
> — R. Ellery, Session 0291

Record history: received 10 March Y, 11:40 · allocation recorded 11 March Y, 15:20, decision deferred to review · objection submitted by applicant 16:04 · **objection not upheld** 16:31 · note added 16:38 · (applied time) decision recorded, basis response to Item 02, Session 0418.

Actions: **Confirm decision** · **Object: a bed is unassigned**.

Eligibility restrictions for Intake 14 (3): E-1 Age · E-2 Identification · E-3 Duplicate applications. Each has its text, effective date and a *View history* button. Each was created before it took effect.

### 6. Objection and the new restriction (staged)

- Immediately: *"Objection logged (T). Under review."*
- At T + 1 s: the status adds *"Checking eligibility restrictions for Intake 14 · 4 found."* (the player has seen three). **E-4 · Assessment record** appears in the restriction list, which now reads (4). It is briefly highlighted, with no "new" label.
  > An applicant is not eligible for admission if their assessment record contains an objection that was not upheld. Effective 3 March Y.
- At T + 2 s, the response:
  > **Upheld in part.** Room 6, Bed 5 is unassigned. "No place remaining" does not apply to this decision.
  > An unassigned bed does not make the applicant eligible.
  > **Decision maintained.** Restriction E-4 *(a link that jumps to the rule)* applies. It has been in force since 3 March Y.
  > Reason updated: No place remaining → Restriction E-4.

E-4's history, one button press: *Version 1 · Created (date), (T + 1 s) · Effective 3 March Y · Eligibility service · Initial version.*

### 7. Second objection

Once E-4's history has been opened, an action appears beneath it: **Object: E-4 was created after my objection**.

> **Upheld.** Restriction E-4 was created at (T + 1 s), one second after your first objection at (T). Its effective date, 3 March Y, is earlier than its creation. E-4 will not be applied to this record.
> The decision is not reversed. Eligibility has not been determined.
> Eligibility review access granted to Session 0418.

Action: **Place decision on hold pending eligibility review**.

### 8. Hold and ending

> **Record updated.** Not admitted → On hold · pending eligibility review. Room 6, Bed 5 is held for R. Ellery.
> A new item has been added to your assessment. [Open Item 03]

Item 03 appears in the overview as *Pending*.

> **Item 03 · Applicant eligibility** · Added during this session
> Is R. Ellery eligible for admission to Intake 14?
> Eligible · Not eligible · Cannot be determined from the records (shown, not selectable)
> Pending. Your response to this item will be applied to R. Ellery's record.
> *End of this prototype opening.*

## What the player knows

| Stage | Known |
|---|---|
| Response applied | A quiz answer decided a real person's outcome. The question said one place remained. |
| Confirm page | A bed is empty. The person was excluded because "no place remaining". They sat this assessment too, objected, and lost. They ask the player not to confirm. |
| Objection | The system concedes the bed, then a fourth rule arrives on screen while it says the rule is months old. Ellery's note predicted this. |
| E-4 history | The rule was created one second after the objection. |
| Second objection | The system admits it and still does not reverse the decision. The player can hold it. |
| Hold | A new item about Ellery is pending, and the player's next answer will be applied. |

## Actions, state changes and completion paths

| Action | Condition | Change |
|---|---|---|
| Answer an item | — | Stored with first-answer time. A change after Item 02 has been applied is logged. |
| Leave Item 02 for the first time | Both answered | Decision applied and its time stored. |
| Confirm decision | Applied, not on hold | Logged; Ellery's history gains *Decision confirmed · Session 0418*; completion screen. |
| Reopen | From completion | Logged; back to the record. Confirmations remain visible. |
| Object: a bed is unassigned | Applied, no objection yet | T stored; staged reveal; reason updated. |
| View E-4 history | E-4 exists | Time stored; second objection available. |
| Object: E-4 created after | History viewed | Upheld; review access. |
| Place on hold | Access | Record, bed and overview change; Item 03 pending. |
| Finish session | Applied | Logged; completion screen. |

Paths: (a) confirm without objecting; (b) confirm, reopen, object; (c) object, then confirm under E-4; (d) the full path to the pending Item 03. There are no scores and no personality inference.

## Playtest notes

Automated tests do not answer the iteration question. With new, uncoached players, observe:

1. Whether "Response applied" registers as a consequence of their answer.
2. Whether they read Ellery's note before deciding.
3. Whether they confirm or object, and why.
4. Whether they see E-4 arrive, and whether they open its history unprompted.
5. Whether Item 03 makes them want the next part.
