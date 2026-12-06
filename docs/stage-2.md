# Stage 2 — The offer and the truth

Player-facing wording for Stage 2 in the 5-minute version (December 2026, prototype 30): the offer, the response by hand, the coach, the truth and the end. The story is in [`story-bible.md`](story-bible.md). Prototype 29's night and Departure are commit `782b917`.

Placeholders:

- `{contact}`: the emergency contact's first name.
- `{rel}`: their relationship, in lower case (*Other* shows nothing).
- `{first}`: the player's first name.
- `{chosen}`: the person the player chose in Item 04 (*Neither*: M. Haddad).
- `{recorded}`: the person recorded.
- `{rule}`: the Item 05 answer, in lower case.
- `{dep}`: the departure time.

## 1. The offer

On entering, the departure is brought forward to **5 minutes from now**, rounded up to the minute. It is shown and logged as every move is: *Intake 15 departure: 23:59 → 21:35 · offer made*. The old time is struck through in the header, and the move is announced and goes in the bell.

Eyebrow *Offer · Ref. AC-15*. Heading **Offer · Allocation coordinator**.

- *The position of Allocation coordinator is offered to you. Start: now.*
- *Coordinators approve allocations in their own name. Coordinators stay at the Service for as long as they are needed, and are not allocated to an intake.*
- The About you record, shown as a **tracked change**: ~~Emergency contact~~ → **Contact on file**: *{contact}, {rel} · verified earlier today*.
- The coach photo, as an attachment opened on request: *Intake 15's coach is waiting at the departure point.* (*coach.webp*)
- *Intake 15: 31 applicants · 30 places (Item 03). It departs at **{dep}** on a coordinator's approval.*

**0347's message** arrives about a second after the page opens: a message card with a typing indicator (instant under reduced motion and on reload), the message chime, and a bell entry.

> **Coordinator 0347** · *sent just now*
> *It's fine here. You'll see. Accept.*

**Ellery's voicemail** arrives about three seconds later: the phone buzz, *Missed call · R. Ellery (Candidate 0291) · from the example item*, Ellery's face, and the voicemail player (the existing `voicemail-mix` recording; *Plays at your device's volume, even with game sound off.*), with its transcript always visible:

> **Operator:** You have one new message.
> **R. Ellery:** It's Ellery. Zero-two-nine-one. If you're hearing this, they've moved it again. Don't confirm anything tonight. The answer they can't use — draw it yourself. It doesn't have to be right. It just can't be theirs. …I have to go.
> **Operator:** End of message.
> **Background announcement (faint):** Intake fifteen, please proceed to boarding. Intake fifteen, to boarding, please.

The missed call goes in the bell. The response card below does not wait for either message: the clock is running.

Then the Service, once, in its own line: ***We do not choose. You choose. We apply.***

### Your response

A card headed **Your response**, with three radios. Each has its consequence written beside it, in plain words:

| Option | Consequence line |
|---|---|
| **Accept, with your signature on file** (the signature shown) | *Intake 15 departs on your approval, at {dep}: 30 places, filled in the order of your rule (Item 05: {rule}). Applicant 31 is notified: no place.* |
| **Sign with a mark of your own** | *A mark that does not match your signature cannot be applied. Intake 15 cannot depart without an approval. Coordinator 0347, who recorded your application, will answer for it.* |
| **Decline** | *Your application closes. You remain ranked 31 of 31, with no place on Intake 15.* |

- Choosing *Sign with a mark of your own* opens a small pad under it: *Draw your mark*, with *Clear* and *Or type a mark instead*. A mark is required: *Draw or type a mark.* A typed mark that is the same as the typed signature is not accepted: *That is your signature. Draw or type a different mark.*
- The button follows the option: **Approve with your signature** · **Submit your mark** · **Decline the offer** (in the alert colour). With nothing chosen: *Choose how to respond.*
- Log, by option:
  - ***Intake 15 approved by Coordinator 0418.***
  - ***Mark does not match the signature on file. Response could not be applied.***
  - ***Position declined.***

**If the departure time passes** before the player submits, the coach leaves without their response, and the game goes to the *coach left* screen with the **The coach left** ending. That is the only thing on a timer.

## 2. The coach

One short screen. The coach idle stops, and nothing animates under reduced motion.

- **You stayed:** ***Intake 15 departed at {time}.*** (the time they approved; no wait).
- **You declined:** ***Intake 15 departs at {dep}, on Coordinator 0347's approval.*** (no wait; the screen states it).
- **The coach left:** ***Intake 15 departed at {dep}. Approved by Coordinator 0347, for Candidate 0418.***
- **Nobody went tonight:** ***Intake 15 did not depart.*** *No valid approval.*
- Then a line, by Item 02: *You have a letter.* / *Missed call · {contact}.* / *{contact}: I'm outside.* / *Message from Coordinator 0347, on behalf of {contact}.*
- Button: **Open it** (*Open the door* for in person).

The header after this: *Intake 15 coach departed {time}* or *Intake 15 · did not depart*.

## 3. The truth

Eyebrow *From {contact}*. The same words in every medium; only the frame changes, by Item 02:

- **In writing:** a letter on paper, set in a handwriting-style face. The real text is selectable and read by screen readers. *Delivered by hand.*
- **By phone:** *Voicemail · {contact} · transcribed*, as a transcript card. There is no audio: the contact can be anyone, so there is no recorded voice.
- **In person:** a message thread from `{contact}`: *I'm outside.* · *Don't go to the departure point.* Then **Open the door**, and their words as speech, under *{contact} says:*.
- **Through someone else:** *Message from Coordinator 0347 · on behalf of {contact}*. The first line changes to *Coordinator 0347 is me. It's {contact}.*

The words, in order (each paragraph appears in turn about a second apart; at once under reduced motion and on reload):

1. *It's {contact}. I'm Coordinator 0347.*
2. *They sent me the same posting this afternoon. I came last too. I took the job.*
3. *The coach doesn't save anyone. It's how the Interruption takes them. Everyone with a place goes, and nobody hears from them again. Everyone without one stays.*
4. Item 04:
   - chose a person: *I changed your answer on Item 04. {chosen} got no place, so {chosen} is still here. And an answer that doesn't match can't be scored, so you came last. Last is safe.*
   - chose *Neither*: *You chose neither. I couldn't record neither, so I recorded J. Okonkwo, and M. Haddad is still here. And an answer that doesn't match can't be scored, so you came last. Last is safe.*
5. *The figure you crossed out on Item 03 was a place on Intake 15. That place was yours.*
6. By ending:
   - **You stayed:** *You signed. So you stay, with me. Thirty went tonight, in the order you chose: {rule}. That part is yours now, and mine. I'm sorry. I couldn't find a way that didn't cost anyone.*
   - **Nobody went tonight:** *You drew your own mark. It couldn't be applied, so nobody went tonight. Thirty people are still here because of you. Someone has to answer for it, and that's me. They've put me on the next coach. Don't come to the departure point. Please.*
   - **You declined:** *You said no. You came last, so you were never going anywhere. I'll keep signing. Someone has to, and I'd rather it was me than you.*
   - **The coach left:** *You didn't answer, so they asked me. Thirty went. My name's on it, not yours.*
7. Closing line, by relationship:
   - Partner: *I wasn't losing you to a form, {first}.*
   - Parent: *I've signed things for you since you were five, {first}. One more.*
   - Child: *You looked after me, {first}. My turn.*
   - Brother or sister: *You'd have done it for me, {first}. You'd have been worse at it.*
   - Friend: *You put me down as your emergency, {first}. So I treated it as one.*
   - Other: *You put my name down, {first}. I took it seriously.*

Log: ***{contact} is Coordinator 0347.***

## 4. The end

Under the truth, on the same page, with a heading by ending: **You stayed** · **Nobody went tonight** · **You declined** · **The coach left**.

**Their record**, as a portal record card headed *Coordinator 0347*:

| | |
|---|---|
| Name | **{contact}** · emergency contact of Candidate 0418 |
| Applied | earlier today · ranked 31 of 31 |
| Offered | Allocation coordinator · accepted |
| Recorded | Item 04 · Candidate 0418 |
| Status | You stayed: *on duty, with Coordinator 0418* · Nobody went tonight: ***allocated · Intake 16*** · You declined: *on duty* · The coach left: *approved Intake 15 for Candidate 0418* |

**A message from {chosen}**, with their face (not outlined):

- M. Haddad: *"They told me I had no place. I was angry with you for an hour. Sami and Leila are asleep on the sofa. Nobody who left on Intake 14 is answering."*
- J. Okonkwo: *"They said I had no place. My mother and I are still here. Nobody who left on Intake 14 is answering."*
- M. Haddad, after *Neither*: *"You didn't choose me. You didn't choose anyone. Sami and Leila are asleep. Nobody who left on Intake 14 is answering."*

**A message from R. Ellery**, with their face:

- You stayed: *"You confirmed. I'll try the next one."*
- Nobody went tonight: *"Thirty people. Thank you. I'm sorry about who it cost."*
- You declined: *"You said no. So did I. My sister took her place on 13."*
- The coach left: *"They didn't need you to say yes. Only someone."*

**The last line**, by ending:

- **You stayed:** *06:12 · Candidate 0419 started the assessment. Item 04 · awaiting approval: Coordinator 0418*, with the player's signature, faint, as if waiting to be applied.
- **Nobody went tonight:** *Intake 15 · rescheduled. Allocation coordinator · re-advertised (5th time).*
- **You declined:** *Allocation coordinator · re-advertised (5th time). Coordinators on duty: 0347.*
- **The coach left:** *Intake 16 · departs tomorrow. Coordinators on duty: 0347.*

Then **Start a new application**, which confirms on the page before clearing the save.

## Sound

- The coach idle runs under the offer, and the station announcement plays once, faintly, as the offer opens.
- The message chime plays for 0347's message, the phone buzz and Ellery's voicemail at the offer (the voicemail at device volume, by its player), the stamp on *Approve with your signature*, and the phone buzz again for the *By phone* missed call.
- The idle and the hum stop on the coach screen. The truth and the end are silent.

See `sound.md`.

## Playtest switches

- `?t=offer` opens the offer straight away, filling in Stage 1 with: first name *Sam*, contact *Alex, friend*, Item 01 correct, Item 02 *In writing*, Item 03 correct, Item 04 *M. Haddad* (so J. Okonkwo is recorded), Item 05 *Order of application*, and a typed signature.
- `?t=end` shows the truth and the end straight away, with the same answers and the *You stayed* ending. Optional parameters:
  - `&ending=stayed|mark|declined|left`
  - `&via=person|writing|phone|someone`
  - `&rel=partner|parent|child|sibling|friend|other`
  - `&chose=haddad|okonkwo|neither`
- `&fast` (with `?t=offer`, or alone on a game at the offer) sets the departure 1 minute away, to reach *The coach left* quickly.
