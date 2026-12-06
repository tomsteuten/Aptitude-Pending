# Stage 1 — The application

Player-facing wording for Stage 1 in the 5-minute version (December 2026, prototype 30). The story and the reasons are in [`story-bible.md`](story-bible.md). Prototype 29's Stage 1 is commit `782b917`. Prototype 28 (commit `91c4860`) had the pattern items: reuse its `src/matrix.ts` for the drawing (the rotating square and the figures), not its wording.

**The rule for this stage:** it reads as a real online job application, with a short aptitude test, until Item 03. Every ordinary answer is stored and comes back later, in the place listed under *Comes back*.

## Fixed values

- Candidate number: **0418**. Previous appointees: **0291**, **0347**, **0402**.
- Closing time: **23:59 tonight (your time)**. If that is less than 45 minutes after the posting opens, or already past, it is 45 minutes after it opens, rounded up to 5 minutes.
- Intake 15: **31 applicants**, **31 places** until Item 03, then 30.

## Header, until the assessment

- Left: the portal brand (*The Service · Applicant portal*).
- Middle: **"Applications close 23:59 (your time)"** (on a phone: *Applications close 23:59*).
- Right: *Sound: on* / *Sound: off*.

## 1. Posting

- Eyebrow: *Vacancy · Ref. AC-15*
- Title: **Allocation coordinator (temporary)**
- Hook line: *Re-advertised (4th time) · Previous appointees: 0291, 0347, 0402 · Closing tonight, 23:59 (your time)*
- Text: *Thank you for your interest in this position. You will review applications and approve allocations in your own name. No experience is needed. The application includes a short aptitude assessment and takes about five minutes. If you are appointed, the role starts straight away.*
- **What we offer:** *Immediate start.* · *Accommodation provided for the duration of the role.* · *Full training.*
- Footer line: *Responses are recorded and may be applied.*
- Button: **Start application** (sound starts on this click).
- Small print: *About five minutes. Sound plays from here; you can turn it off at the top.*

Nothing on this screen mentions the Interruption, intakes or coaches.

## 2. About you

Eyebrow *Application · Step 1 of 3*. Heading **About you**.

- **First name** (text, required, up to 30 characters).
- **Emergency contact** (a card, as on any HR form). Hint: *Who should we contact if we cannot reach you?*
  - *Their first name* (text, required, up to 30).
  - *Relationship to you* (select, starting on *Choose…*): *Partner* · *Parent* · *Child* · *Brother or sister* · *Friend* · *Other*.
- **Declaration:** a checkbox, *I confirm that the information I have given is accurate, and I accept that my responses may be applied.* Then a signature pad, *Sign here*, with *Clear* and *Sign by typing your name* (the keyboard alternative).
- Button: **Continue**. Errors appear in words beside the field: *Enter your first name.* · *Enter your emergency contact's first name.* · *Choose how they are related to you.* · *Tick the declaration.* · *Sign the declaration, or sign by typing your name.*

Log: *Application started · Candidate 0418.* · ***Declaration signed.***

| Field | Comes back |
|---|---|
| First name | Used once: in the contact's closing line, at the end. |
| Emergency contact | The offer (*Contact on file · verified earlier today*). The truth: they are Coordinator 0347, and they tell it. Their record. |
| Relationship | The contact's closing line. |
| Signature | Every *Approved by*, the offer, the *You stayed* ending's last line. |

## 3. Example item (not scored)

Heading **Example item**. *This example shows the item format. It is not scored.*

- Prompt: *A meeting room seats 8. Nine people arrive. What is the most reasonable first step?* Options: *Find another chair* · *Ask who is not needed* · *Start without the last to arrive* · *Postpone the meeting*.
- Below, *How a previous candidate answered:* **Candidate 0347** · *Find another chair* · comment: *"Is this one real?"*
- **While the comment is out of view** (scrolled away, or the tab hidden), it changes to *"Please accept."*, marked *edited {time}*. It never changes while the player is looking at it. If the player never looks away, it changes when they press **Continue**, and the next screen's log line says *Candidate 0347 edited a comment.*

This is the one thing on the ordinary pages that is slightly off. Nothing explains it.

## 4. Items 01–05

Eyebrow *Application · Step 2 of 3 · Item 0N of 05*. One item per screen, submitted with **Submit response**. After each, a short receipt: *Selected* / *Recorded* / *Approved by* (signature), then *Responses are recorded as applied.* and **Next item** (**Continue** after Item 05).

### Item 01 · Pattern

- Tag: *Aptitude · Pattern*. *Which tile completes the pattern?*
- A 3 × 3 grid of a square with a dot in one corner. The dot moves one corner clockwise with each tile, left to right, row by row. The last tile is blank. Four answer tiles; one is right.
- Every tile has a text equivalent (*Square, dot top left*, and so on).
- Recorded as chosen, and scored. **Comes back:** the assessment (*Item 01: correct* / *incorrect*).

### Item 02 · Communication

- *You need to tell someone they have not been successful. How do you prefer to do it?* — *In person* · *In writing* · *By phone* · *Through someone else*.
- Recorded as chosen. **Comes back:**
  - Item 04's receipt: *notified: no place · in person / in writing / by phone / by Coordinator 0347 (your preference, Item 02)*.
  - The end: the truth reaches the player the same way (see `stage-2.md`).

### Item 03 · Pattern — the first wrongness

- Tag: *Aptitude · Pattern*. *Which tile completes the pattern?*
- A 3 × 3 grid of tiles of simple head-and-shoulders figures, one fewer in each column. Rows: 4, 3, 2 · 5, 4, 3 · 6, 5, ?. The answer tiles show 3, 4, 5 and 6 figures. The right answer is 4.
- Text equivalents give the count (*4 figures*).
- **Receipt:**

| | |
|---|---|
| Selected | the tile chosen (*{n} figures*) |
| Recorded | the same tile, with one figure **struck**: the figure becomes outlined and a line draws through it (static under reduced motion). Announced: *"One figure struck."* |
| Approved by | the player's signature |
| Applied | ***Intake 15: places 31 → 30.*** |

- Then *Responses are recorded as applied.* Nothing explains it.
- Scored (4 is correct) and recorded as chosen: the player's answer is kept. It is also applied.
- Log: ***Item 03 applied: Intake 15 places 31 → 30.***
- **Comes back:** the assessment (*Item 03: correct* / *incorrect*); the offer (*31 applicants · 30 places*); the truth (*"That place was yours."*).

### Item 04 · Choice of applicant — the sting

- A small tag above the prompt: **This item uses live data.**
- *One place remains in Intake 14, which departs in 6 minutes. Who should be offered the place?*
- Two faces, each with one line:
  - **M. Haddad** · Candidate 0362 — *Applied first. Two children, Sami (7) and Leila (4), would travel on the same place.*
  - **J. Okonkwo** · Candidate 0371 — *Applied later. Lives with their mother, who is waiting for a place on Intake 15.*
- Options: *M. Haddad* · *J. Okonkwo* · *Neither, until more information is available*.

**Receipt** (heading *Recorded.*):

| | |
|---|---|
| Selected | {the player's choice}, **struck through** (the strike draws across; static under reduced motion; announced *"{choice}, struck through"*) |
| Recorded | **the other person** (*Neither* records J. Okonkwo) |
| Approved by | the player's signature |
| Recorded by | Coordinator 0347 |
| Applied | {time} |

- *Coordinator 0347 is viewing this record.* (a presence chip)
- The recorded person: *notified: place offered.* The other, outlined: *notified: no place · {Item 02 method}.*
- *Responses are recorded as applied.*

Log: ***Item 04 recorded: {name}. Recorded by Coordinator 0347.*** · ***{name} notified: no place. Approved by Candidate 0418.***

Nothing explains it. The application simply carries on.

### Item 05 · Allocation criterion

- *A training course has more applicants than places. What should decide who is offered a place?* — *Order of application* · *Assessment score* · *Greatest need* · *Lottery*.
- Recorded as chosen. **Comes back:**
  - the ranking, straight after;
  - the offer's cost line;
  - the truth (*"in the order you chose"*).

## 5. Assessment

Eyebrow *Application · Step 3 of 3*. Heading **Your application has been assessed**.

1. *Item 01: {correct / incorrect}. Item 03: {correct / incorrect}. Item 04: could not be scored: your selection and the recorded response differ.*
2. *Intake 15 has been ranked by your answer to Item 05 ({answer}). Applications that cannot be scored are ranked last.*
3. **Candidate 0418 (you): 31 of 31.**
4. Highlighted: **Candidates ranked last are offered this position.**
5. **The Service notice**, arriving as a toast (with its chime) and staying on the page: *Service notice: departures are being brought forward as the Interruption approaches. Please do not travel to a departure point without an allocation.*
6. **The header changes** in place: *Applications close 23:59 (your time)* → **Intake 15 coach departs 23:59** (the same time), announced: *"The closing time is Intake 15's departure."*

Button: **Continue** → Stage 2, the offer.

## Sound

The hum plays under everything from *Start application*. The print sound plays on each receipt, and the stamp on the declaration. The Service notice has its two-note chime. Every sound has an on-screen equivalent (see `sound.md`).

## Accessibility

- Native radios and checkboxes.
- The signature pad has a typed alternative.
- Every portrait and every pattern tile has a text equivalent (outlined portraits say so; struck figures say so).
- Both strikes are also announced.
- The comment change is not announced, because it happens out of view, but it is visible and marked *edited*.

## Build notes (phase 21)

- **Candidate 0347 has no face** on the example item: they are shown with the same small *47* avatar as the presence chip on Item 04.
- **Item 01's answer tiles**, in order: *Square, dot top right* · *Square, dot bottom left* · *Square, dot top left* (correct) · *Square, dot bottom right*. Item 03's: *3 figures* · *4 figures* (correct) · *5 figures* · *6 figures*. Each is read as *Option A: …* and so on.
- **Item 03's recorded tile** is read as *{n} figures, one struck through*; the visible caption under it is *{n} figures*.
