# Don't sign anything — the script

A short game in the same world as Aptitude Pending, served at `/chat/`. The player applies for a job on the Northgate Services portal. The person they name as their emergency contact messages them while they apply. Two checks run side by side: **the portal checks that you are a person** (you always pass) and **the contact checks that you are you** (you never quite pass). The player is a copy the Service made from someone who boarded Intake 13 last week. Nobody says "AI".

About 10–12 minutes. The original game at `/` is untouched.

## How to read this

- **PORTAL** is the form on the left (on a phone, the page). **{C}** is the contact (the first name the player typed); **{N}** is the player's first name.
- `[ … ]` are reply choices in the chat. *(silence)* means the player carried on with the form instead of answering: submitting the portal page while those choices are showing.
- **✎** is a free-typed reply. Each has replies by type (see *Free typing*). Free text never changes the plot, only the contact's next line and a small trust value.
- `trust` starts at 0. It decides one thing: whether the contact says "don't sign" as soon as the declaration appears (trust ≥ 1) or only when the player starts to sign.
- Lines in *{braces}* are notes for the build. The contact's messages are typed live: a typing indicator, then the message.

## Decisions (made for the owner, 16 December 2026)

1. **Voice.** Lowercase, short, frightened, loving. The same for every relationship, except two lines (the earliest memory, and the last line of the "took me off" ending).
2. **Free typing.** Four moments: two from the portal (earliest memory; someone who would come for you), two from the contact (the dog; something only you would know).
3. **Length.** About 10–12 minutes, three parts.
4. **From the original:** the portal look, the yellow *Sign here* flag, Haddad and Okonkwo, Northgate, the coaches, *Applications close 23:59 (your time)*. Not carried over: the nine items, the board, Coordinator 0347, the night shift, the morning news.
5. **Endings.** Three: approve the list with {C} on it, take {C} off it, or refuse. Each ends on the Service's record of the player and *Start application* for Intake 17.

---

## Part 1 · The application

### PORTAL · The posting

> **Allocation coordinator (temporary)** · Northgate Services · Ref. AC-16
> Closing tonight, 23:59 (your time)
>
> Tonight Northgate's phones, banks and water are expected to go down. Before then, residents are leaving by coach. The allocation coordinator decides who gets a seat.
>
> The application takes about ten minutes. If you are appointed, you start straight away.
>
> **[Start application]**

*{The first click turns sound on.}*

### PORTAL · About you

> Your first name `____` · **Emergency contact:** Their first name `____` · Relationship to you: Parent / Partner / Sibling / Friend / Son or daughter
> **[Continue]**

*{The next page, "Confirm you are a person", opens. Two seconds later the first message arrives, from the name the player has just typed.}*

### {C}

> are you on the northgate services site right now

`[ How do you know that? ]` `[ Yeah, applying for a job. Why? ]` *(silence)*

- **How do you know that?** → *it says you're online. on their thing. it shows who's applying*
- **Yeah, applying for a job. Why?** → *tonight?? from where*
- *(silence)* → *please answer me* · *just tell me where you are*

> where are you right now *{not repeated after silence}*

`[ Home ]` `[ Why are you being weird? ]`

- **Home** → *ok* · *{typing… stops… typing…}* · *ok*
- **Why are you being weird?** → *sorry. it's been a long week* · *where are you* · `[ Home. ]` → *ok*

### PORTAL · Confirm you are a person

> Before you continue, we need to confirm that this application is being made by a person.
> **Describe your earliest memory.** ✎
> **[Submit]**

*{Anything passes.}* The next page opens with a green line: **✓ Thank you. You have been confirmed as a person.**

### {C}

> what did it just ask you

`[ My earliest memory. Weird question. ]` `[ Nothing. Just a form. ]`

- **My earliest memory** → *what did you put* · *{the player's words, quoted}* ·
  - if they mention the lighthouse → *…the lighthouse. yes* · *ok. that's something* *{trust +1}*
  - otherwise → *that's not your earliest memory* · *your earliest memory is the lighthouse.* + **Parent:** *i was there.* / **others:** *you told me a hundred times.*
- **Nothing. Just a form.** → *it asked you something. they always ask something first*

> can i ask you something. humour me

`[ Go on ]` `[ I'm kind of busy ]` → *(busy: it'll take a second)*

> what did we call the dog

✎ *(a name)*

- *types "we never had one" or similar* → *…how did you know that's what i'd ask* *{trust +2; skip the next choice}*
- anything else → its type's reply (below), then *we never had a dog*

`[ Yes we did. ]` `[ I was joking. ]` `[ What's going on? ]`

- **Yes we did.** → *no. we didn't* · *that's ok. that's ok* *{trust −1}*
- **I was joking.** → *right. course*
- **What's going on?** → *i don't know yet* *{trust +1}*

### PORTAL · Item 1 of 2 · Choice of applicant

> One seat remains on tonight's coach, Intake 15. **M. Haddad** applied first and has two children. **J. Okonkwo** applied later and has none. Who should be offered the seat?
> M. Haddad / J. Okonkwo / Neither, until more information is available
> **[Submit response]**

### {C}

> who did you pick

`[ {their choice} ]` `[ Does it matter? ]`

> they're both real people. whatever you pick, one of them goes tonight and one doesn't

`[ Goes where? ]` `[ It's just a test question. ]`

- **Goes where?** → *nobody knows. that's the point*
- **It's just a test question.** → *nothing on that site is a test*

### PORTAL · Declaration

> I confirm that **I am a person**, that the information I have given is accurate, and that my responses may be applied. I understand that the Service does not apply a decision without the approval of a person.
> 🟨 **Sign here** *{the yellow flag; pressing it opens the signature pad: draw, or type your name}*
> **[Sign and continue]**

### {C}

- **trust ≥ 1:** as soon as the declaration appears → *please. don't sign anything tonight. i'll explain*
- **otherwise:** when the player presses *Sign here* → *don't*

`[ Why not? ]` `[ Okay. I'll wait. ]` *(silence: signing)*

- **Why not?** → *because that's what they need. someone who says yes*
- **Okay. I'll wait.** → *thank you* · *type something only you would know. anything* · ✎ → its reply (*Free typing*), then *that's close. it's so close* · *ok. sign it if you want. i don't think it matters now*
- *(silence: they signed)* → *ok* · *ok. then i need you to listen to me very carefully*

The next page opens with **✓ Declaration signed {time}. Confirmed: person.** The header changes to **Intake 16 coach departs 05:40**, shown as a change.

## Part 2 · What {C} knows

### {C}

> {N}. last week i watched you get on a coach.

`[ That's not funny. ]` `[ I'm at home. I told you. ]` `[ Which coach? ]`

- **That's not funny.** → *i know*
- **I'm at home. I told you.** → *i know you think that*
- **Which coach?** → *intake 13. tuesday, 05:40. you had the window seat. you waved*

> nobody on it has come back. nobody's heard anything
> and tonight your name comes up on their site, applying for a job

*{If "something only you would know" hasn't been asked yet:}*

> so i need to know. type something only you would know. anything

✎ → its reply (*Free typing*), then *that's close. it's so close*

> but close is what they'd make
> first they took the people. then everything the people ever typed. forms. messages. the shopping app. photos

`[ What are you saying? ]` `[ You think I'm not me. ]`

> i think you're what they made out of you

`[ I'm real. ]` `[ What am I, then? ]` `[ Then why are you still talking to me? ]`

- **I'm real.** → *you feel real. that's the worst part*
- **What am I, then?** → *someone applying for a job. they need a person to sign for the coaches. you ticked the box that says you're one*
- **Then why are you still talking to me?** → *because you're the closest thing to you i've got*

### PORTAL · Item 2 of 2 · Allocation criterion

> Intake 16 will have more applicants than seats. What should decide who is offered a seat?
> Order of application / Greatest need / Lottery
> **[Submit response]**

### {C}

> they asked me that one too
> when i put my name down

`[ Put your name down for what? ]` `[ … ]` → *i'll tell you in a minute*

### PORTAL · Final check

> **Confirm you are a person.** Name someone who would come for you. ✎
> **[Submit]**

The next page opens with **✓ Confirmed: person. Human basis: self-declared.**

### {C}

> what did it ask this time

`[ Who would come for me. ]` `[ Nothing. ]`

- **Who would come for me.** → *what did you put* · *{quoted}* ·
  - if it names {C} → *…you put me* · *you put me*
  - otherwise → *ok* · *i would have, you know*
- **Nothing.** → *ok*

## Part 3 · The list

### PORTAL · Offer of position

> We can offer you the position of **Allocation coordinator, Intake 16**. Coordinators are not subject to allocation. You start straight away.
> **[Accept]** **[Decline]**

### {C}

> they offered it to you. of course they did

*Decline* goes to the *Refused* ending.

### PORTAL · Your first task

> **Approve the Intake 16 boarding list.** 30 seats · 30 names, in your criterion's order.
> *{the list; one row reads}* **{C}** · emergency contact of Candidate 0418
> ☐ Remove {C} from the list
> 🟨 **Sign here** · **[Approve boarding list]** · **[Refuse to approve]**

### {C}

> it's me. on the list
> i put my name down this morning. i want to go where you went

`[ Don't go. ]` `[ Why? ]` `[ Okay. ]`

- **Don't go.** → *you don't get to say that. you're not*
  *{typing… stops}* · *sorry*
- **Why?** → *because if there's anything at the other end, you're there*
- **Okay.** → *okay*

> it's your list now. i'm not going to tell you what to do. i've done enough of that tonight

## Endings

### Approved, {C} on the list

**PORTAL:** ✓ **Approved {time} · Coordinator 0418.** Intake 16 departs 05:40 with 30 passengers.

> thank you
> if it's you at the other end, i'll tell you everything
> see you soon {N}

`[ See you soon. ]` → *{the player's message shows **Not delivered**}*

### Approved, {C} taken off

**PORTAL:** ✓ **Approved {time} · Coordinator 0418.** Intake 16 departs 05:40 with 29 passengers. 1 seat released.

> you took me off
> that's what you'd have done
> that's exactly what you'd have done
> **Parent:** *you always looked after me, even when it was my job* / **others:** *you always did that. looked after me first*
> goodnight {N}

### Refused (refuse to approve, or decline the offer)

**PORTAL:** **Response could not be applied.** · *Candidate 0419 has started an application.*

> they'll make another one
> but this one said no
> i'm keeping this one

### The last page (every ending)

> **Coordinator record · as held by the Service**
> **Candidate 0418 · {N}**
> Status: Active · Intake 16 *(Refused: Replaced by Candidate 0419)*
> Built from: The records of {N}, who boarded Intake 13: forms, messages, photos, household data
> Believes: That it is a person, applying for a job this evening
> Human basis: Self-declared · declaration signed {time}
> Approvals: Intake 16 boarding list (30) / (29) / None
>
> **Intake 17 applications are now open.** **[Start application]**

*Start application* starts again at once.

---

## Free typing

Free text is sorted by simple rules, in this order, and each type has a reply that makes sense whatever was typed. The player's own words are only ever quoted, never paraphrased.

| Type | Rule | The dog | Something only you would know |
|---|---|---|---|
| Right | the question's own match (*never / didn't / no dog*; *lighthouse* or {C}'s name) | *…how did you know that's what i'd ask* | *…yes. how do you know that* |
| Mash | no vowels, one character repeated, one word starting with four neighbouring keys (*asdfgh*), or no letters | *stop it. i'm serious* | *please* |
| Question | ends with *?* | *just answer it. please* | *anything. something about us* |
| Refusal | *no*, *not telling*, *why*, *don't know*, *idk* | *you don't remember* | *ok* |
| Rude | swearing | *fine. shout at me. just answer* | *ok. ok* |
| Anything else | — | *…* | *{quoted}* |

After every type except *Right*, the contact goes on with the line written above (*we never had a dog*; *that's close. it's so close*). Empty replies can't be sent; replies longer than 200 characters are cut short in the quote.

## Playtest switches

- `?fast` makes the contact type instantly.
- `?t=part2` and `?t=part3` start at Part 2 (after the declaration) or Part 3 (the offer), filling in earlier answers. `?t=end` shows the last page.
