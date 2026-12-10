# The ending: options (phase 6, for the owner to choose)

Three friends found the ending unsatisfying, and named Ellery's voicemail as their favourite part. The owner asked for several options that use voice, with images and interface changes where they fit. Nothing here is built; phase 6b builds the one the owner picks (or a mix).

**What the ending is now.** After the decision at Departure, the contact gets in touch (a letter, a call transcript, a knock at the door, or a relayed message, by Item 07) and explains everything in eight short paragraphs, then 0347's record card. *Continue* opens the next morning: the departure count, Candidate 0419 starting, a message from the Item 03 person still here, and Ellery's line. Then *View your application* and the playtest box.

**Why it may fall flat** (a guess, to test against the friends' words):

1. The last thing the player does is press *Continue* twice. Their final act, the decision at Departure, comes before ten minutes of reading.
2. The person who matters most, the contact, speaks in text only, and then the game moves on to other people's one-liners. The relationship gets no last beat.
3. The next morning reports facts. Nothing is heard, and nothing changes in the portal except the header.

**What every option keeps:** the truth as written (it explains everything); nobody who boards is heard from after departure; where the coach goes and what the Interruption is stay open; the Service never says "I"; every sound has an on-screen transcript or equivalent; nothing fails on a timer.

**The voice problem.** The contact can be anyone (any name, any relationship), so they cannot have a recorded voice; the truth says so. Every option below gives the voice to someone who already has one (Ellery, recorded with ElevenLabs in the same voice as Stage 3) or to the station's announcer (`station-announcement`'s voice), never to the contact.

---

## Option A: Ellery's last voicemail

**The idea.** The game ends where players were happiest: a voicemail from Ellery, in Ellery's voice, that closes their story. It replaces Ellery's written line on the next morning.

**What the player sees and hears.** On the next morning, in place of *Message from R. Ellery (0291)*, a missed call, as in Stage 3: *Missed call · R. Ellery (0291) · {time}* and the same voicemail player with its transcript always visible. Two recordings, chosen by what Ellery did:

- **Ellery went** (left at 05:31, before Intake 15 departed; portrait solid). Behind them, the boarding announcement and a coach engine.
  > *"It's Ellery. I'm on it. Seat C-30, the one with your name scratched off. I don't know where it goes. Mara didn't either. My neighbour has the bees… Tell them the brood box is the heavy one. They're closing the doors. Thank you. I think."*
  The recording ends on the doors closing, a clean end, not static (nothing that reads as a bug).
- **Ellery stayed** (left at 06:20; portrait outlined). Room tone, birds, a kettle.
  > *"It's Ellery. I'm at the allotment. The bees don't know anything happened. Mara's coach went at nine, last week. I used to think I'd missed it. Someone called 0419 started at six. I hope somebody tells them not to accept."*

Ellery's ending-specific lines (*"You kept your place…"*, *"They passed me over…"*) move to a short written note under the player, so nothing that depends on the ending is lost.

**Images.** One new attachment, opened on request: *Site record · Registration hall · 06:00 · uploaded by Facilities*: the hall from Stage 2, empty, chairs stacked. (AI-generated, no people; WebP under 40 KB.)

**Interface.** None beyond the voicemail player, which already exists.

**Cost.** Two recordings of about 20 seconds (same voice and settings as `voicemail-ellery`), one image. Small build: the Stage 3 voicemail component reused.

**Risk.** It ends on Ellery, not the contact, so the twist's emotional thread (the person the player chose) still has no last beat.

---

## Option B: The contact gets the last word, and the player answers

**The idea.** The relationship gets its ending. After the truth, the player answers the contact once, and the contact answers back. The reply buttons already exist (Stage 2's messages: the applicant types, and their line arrives). People, not machinery.

**What the player sees and hears.** Under the truth's last paragraph and 0347's record card, before *Continue*:

> **Your reply**
> [Thank you] [You shouldn't have] [What happens to us now?]

The reply is recorded in the player's name, as made (*"Reply sent to {contact}."* in the log). Then the typing indicator, and the contact's line, by reply and ending (drafts; the full table in phase 6b):

| Reply | Seat kept (Coordinator) | Everyone else |
|---|---|---|
| Thank you | *"Don't. Come and sit with me. They won't need us till tonight."* | *"Don't thank me yet. Come home first."* |
| You shouldn't have | *"Probably not. You'd have done the same, and worse."* | *"Someone had to. I'm glad it was me and not a stranger."* |
| What happens to us now? | *"We sign things until they're done with us. Then we'll see."* | After Unapplied: *"I go at nine. Walk me there?"* Otherwise: *"We stay. Nobody's coming for us now. We'll see what's left."* |

Then the next morning, as now, with the closing beat moved to the end: after Ellery's line, the contact's last message, sent at 07:02: *"Bring bread."* (or, after Unapplied, *"Don't come to the departure point. I mean it."*).

**Voice.** The station announcer, once, at the very end of the next morning, recorded: *"Intake 16 applications are now open."* It is shown as a line in the log and a caption, and heard if sound is on. It is a short, cold full stop: the Service carries on.

**Images.** None needed. Optional: on *At the door* (Item 07 *In person*), an attachment *Your front door · 05:52* (an ordinary door at dawn, no person).

**Interface.** The next morning's header pill changes for the first time to the next intake: *Intake 16 coach departs —*. The Service moves on, and the player sees it.

**Cost.** About 12 short lines of wording, one recorded announcement (2 seconds), the existing reply component, and a save change (one new event: the reply). Medium build.

**Risk.** It adds a choice after the truth, a small new mechanic. CLAUDE.md says "no new mechanics before 1.0", so this needs the owner's say-so. It reuses an existing component.

---

## Option C: The night, heard: a recorded epilogue

**The idea.** Make the next morning something heard rather than read. Replace the next morning's text with a short audio scene at the registration hall, a recorded "site recording" the Service files automatically, with a transcript. It is the Service's record, so nobody speaks to the player: the boarding announcement, Ellery's voice in the queue (or not), the doors, then quiet.

**What the player sees and hears.** On the next morning, an attachment in the portal's own style:

> **Site recording · Registration hall · 05:31–05:41 · Intake 15**
> [▶ Play · 0:45] *(transcript always visible)*

The transcript, by ending:

- *05:31. Announcer: "Intake 15 is now boarding. Have your place number ready."*
- *05:33. (Voices. A child asks where they're going. No answer is recorded.)*
- If Ellery went: *05:36. R. Ellery: "C-30. It's C-30. I was told it's mine now."*
- If the seat was kept: *05:36. Announcer: "Seat C-30 is reserved. Seat C-30 will not travel."*
- *05:40. (Doors.) (Engine.) (Quiet.)*
- After Unapplied there is no recording. The attachment reads *Site recording · Registration hall · no departure*, and its transcript holds one line: *05:40. Announcer: "Intake 15 is held. Please remain in the hall."* (followed by three minutes of room tone).

Then Ellery's written line and the contact's message, as now.

**Images.** The recording's thumbnail is the registration hall photo, already in the game (Stage 2's attachment), at dawn: a new variant of it.

**Interface.** None new: an attachment with a player, both of which exist.

**Cost.** The largest: a short mixed scene in two or three variants (announcer, crowd bed, Ellery, doors, engine), one image variant. Small build.

**Risk.** It is the Service's recording, so it must never sound like the Service talking to the player. The announcer only addresses the hall.

---

## Recommendation

**A and B together.** A gives players more of what they liked (Ellery's voice, recorded) where the game now has a single written line. B gives the contact, the heart of the twist, a last exchange, and the player a final act that is theirs. C is the most atmospheric but the most expensive, and it speaks through the Service rather than a person. If only one: **B**, because the friends' complaint was about the ending, and the ending is the contact.

## Questions for the owner

1. Which option, or which mix?
2. For B: is one reply after the truth acceptable, given "no new mechanics before 1.0"? (It reuses the Stage 2 reply buttons.)
3. Who records the new voice lines (Ellery's two voicemails, the announcer), and with the same ElevenLabs voices as the existing files?

---

# Round 2: dread, whatever the outcome (owner, 10 December 2026)

The owner wants a different ending from A–C: one that leaves **a feeling of dread regardless of outcome**, inspired by the recent wave of real cyber attacks, and by how Paul Tremblay's *The Cabin at the End of the World* builds suspense without ever confirming the truth. The research is inspiration only. Nothing is copied, and no real company, person or incident is named in the game.

## What the research suggests

**Real attacks (2025–26, Australia and elsewhere).** Two things recur, and both fit this game:

- **The breach notice.** Millions of people get a calm, carefully worded letter saying their name, contact details and answers "may have been accessed", along with "we have no evidence of misuse". Recent Australian examples: a supermarket's database of about 14 million customer records, Australia Post's customer and staff data, an airline's 5.7 million customers through a third-party call centre, and a university where attackers had access for months before anyone noticed. The dread comes from the gap between the polite letter and what it implies: someone has your details, and you'll never know what they did with them.
- **The voice that sounds like someone you love.** AI voice-cloning scams impersonate family members using details found online, and advice from Scamwatch and the banks is *"call them back on a number you already know."* One reported case goes further: the call-back was answered by the scammer, in the cloned voice, from a compromised account.
- Also in the background: hospitals taking systems offline after ransomware, and a bank hit by a denial-of-service attack the day before this note was written. Ordinary infrastructure goes quiet, and nobody says why.

**The Cabin at the End of the World.** Four strangers say the world will end unless a family makes a sacrifice. Every piece of evidence (the news on the cabin's television) could be real or could be coincidence, and the family can never check. Tremblay ends with the survivors walking out without knowing whether the world is ending, and he has refused to say. In his words, taking the ambiguity away would mean "rooting for the home invaders". What this game can borrow is the structure: **two sources of evidence that contradict each other, neither can be verified, and the player has to walk out anyway.**

**What this game already has to work with.** The truth is a stranger's account that knows exactly what the player typed (their contact's name and relationship) and asks to be believed. The game has shown, all evening, that the Service records things *"as applied"* whatever was really chosen. And the player has signed in three places. An ending that casts doubt on **who the truth came from**, without contradicting what it says, turns all of that into dread.

**One rule this would bend, which is the owner's call.** Today *"the truth is a person speaking plainly"*, and the game leaves only two things open for good (what the Interruption is, and where the coach goes). Each option below adds a third: **whether the truth came from the contact.** Its words stay as written and are never contradicted. Only the sender becomes uncertain.

---

## Option D: Notice of a data incident (recommended)

**The idea.** The next morning, after everything has been explained, an ordinary breach notice arrives, and it lists exactly what the player typed. Then a voicemail "from" the contact, in a voice that is not theirs, tells the player not to believe the notice. The two contradict each other. Neither can be checked. The game ends.

**What the player sees.** The next morning is unchanged up to Ellery's line. Then, in the bell and on the page, at 07:40:

> **Notice of a cyber security incident**
> From: Northgate Services · Privacy
>
> On {date} we identified unauthorised access to the system that holds candidate applications. The incident has been contained.
>
> Information that may have been accessed:
> - your name *({name}, or "not given")*
> - your emergency contact *({contact}, {relationship})*
> - your signature
> - your responses to the assessment
>
> We have no evidence that this information has been misused. Responses recorded before the incident remain applied.
>
> If someone contacts you claiming to be your emergency contact, or to act on their behalf, do not act on their instructions. Contact them on a number you already know.
>
> Reference INC-15-0418

Then, at 07:52: **Missed call · {contact}**, with a voicemail player and its transcript (*"transcribed automatically"*):

> *"It's me. I can't talk long. Whatever they send you this morning, it isn't true. I'm still here. Don't call this number back."*

Then one button: **[Call {contact}]**. Pressing it shows *"Calling {contact}…"*, then the operator's recording, in voice and in text: *"The number you have called is not connected."* The page ends there, with *View your application* and the playtest box below it. The header reads *Intake 16 coach departs —*.

**Why it causes dread whatever the outcome.** The notice and the voicemail arrive after every ending, including Unapplied and both kinds of withdrawal. Whatever the player did, someone has their name, their contact's name and their signature, and the game has shown all night what can be done in someone's name with a signature. Was the truth from the contact, or from someone who read their form? Is the voicemail the contact, a cloned voice, or the Service? The notice gives a sensible instruction (call a number you already know), and that call fails. Nothing is confirmed.

**Voice.** The truth's problem (the contact can be anyone, so they can't have a recorded voice) becomes the point. The voicemail is a calm, neutral voice that says "It's me" and never says a name. The player hears a stranger claiming to be someone they love. Two recordings: the voicemail (about 8 seconds, recorded on a phone, slightly too even) and the operator's "not connected" message (a recording in the style of a phone network's, not any real network's). Both have transcripts, as the rules require.

**Images.** None needed. The notice is an email in the portal's own style, which is what makes it believable.

**Interface.** The bell gets the notice (unread, with its own toast). The header moves on to *Intake 16*. **[Call {contact}]** is the one new control: a single button with a scripted result, which I'd count as a reply rather than a new mechanic.

**Cost.** About a dozen lines of wording, two short recordings and one button. No save change beyond one event (the call), so `v35`.

**Risks.**
- It deliberately casts doubt on the truth, which the owner must want (see above).
- "Northgate Services" is the game's own name for the Service (it appears on the timetable). It must not look like any real company's notice.
- The notice must not read as an actual security warning from the website. It sits inside the portal, from the fictional Service, about a fictional system.

---

## Option E: Signed in as you

**The idea.** The player's signature has been the instrument all evening. In this ending it keeps working without them.

**What the player sees.** After Ellery's line, a security alert:

> **New sign-in · Coordinator 0418**
> 06:12 · this browser · {the player's time zone, as the game already shows it}

Under it, an approval the player never gave:

> **Intake 16 · ranking for confirmation**
> Approved · 06:13 · Coordinator 0418 · *(the player's own signature, drawn or typed)*
> Not placed (1): **{contact}**

Then **[This wasn't me]**, which records a report: *"Report received · Reference INC-16-0418. Responses are recorded as applied."* The approval stays.

**Why it causes dread whatever the outcome.** In every ending, someone signed in as the player at 06:12, the minute Candidate 0419 started, and used their signature to approve the next intake. The player's contact is left over: the person left over is the one who stays, so this is either a kindness or a threat. Was it 0347 (who is the contact, and has coordinator access), the Service, or an intruder? The player can only report it, and the report is "recorded as applied", which is the phrase the game has taught them to fear.

**Voice.** An automated fraud-alert call, as a voicemail with a transcript, in a cool synthetic voice: *"This is an automated security message for Coordinator zero four one eight. A new sign-in was approved at six twelve a.m. If this was you, no action is needed."* It never says what to do if it wasn't you.

**Images.** None needed.

**Interface.** The approval tracker and the filled *Signed* tag are reused, already complete when the player first sees them: the inverse of the Stage 2 fix.

**Cost.** About ten lines, one recording, and one button that is recorded. `v35`.

**Risks.** The contact listed as *Not placed* could read as a resolution ("they're safe") if it is not phrased carefully. And Unapplied needs its own version, because Intake 15 never went (*Intake 15 · resubmission · Approved · 06:13*, with the player's signature on the allocation they refused to make).

---

## Option F: The quiet (the Interruption arrives as an outage)

**The idea.** Ordinary infrastructure starts to go quiet the next morning. It is never called the Interruption and never explained.

**What the player sees.** After Ellery's line, notifications arrive a few seconds apart, each an ordinary service message from a fictional provider, and each in the bell:

> **Harbour Bank:** Some services are unavailable. Your money is safe.
> **Your phone network:** Calls to emergency services are not affected.
> **Northgate Hospital:** Planned procedures today are postponed. Please do not attend unless contacted.
> **Northgate Services:** Intake 16 registration has moved to 08:00.

Then the portal itself: a polite banner, *"Some features are temporarily unavailable. Your responses have been saved."* The log stops adding entries. The header reads *Intake 16 coach departs 08:00*. The page ends.

**Why it causes dread whatever the outcome.** Whatever the player chose, the evening's mechanism keeps running: each move of the departure earlier was "because the Interruption is coming sooner", and now the ordinary world is losing its systems one polite message at a time. Is this the Interruption, an attack, or an ordinary bad morning? The game never says.

**Voice.** The registration hall's announcer, over the station speaker, as a recording with a transcript: *"Due to a systems outage, services from this hall are suspended. Please remain where you are. Intake sixteen will be called."*

**Images.** One new attachment: the registration hall at 07:00, lights half on, a queue (no faces).

**Interface.** The banner, the log that stops, and the header. Each is shown as a message, never as a real failure: *"nothing reads as a bug"* stays.

**Cost.** About eight lines, one recording, one image. No save change.

**Risks.** It is the most atmospheric option and the least personal: it ends on systems, not on a person ("people over machinery"). The outage messages need to read as fictional, not as references to the real incidents they echo.

---

## Recommendation

**D.** It ends on a person, it uses the player's own words against them, and it borrows the Cabin's structure without copying anything: two pieces of evidence that contradict each other, no way to check, and an ending that walks out into not knowing. It also solves the voice problem instead of working around it, and it is cheap. **E** is the strongest thematically (the signature as a credential), and one of its beats could go into D: the notice could add *"your signature was used to approve a record at 06:13"*. **F** is the most cinematic, but the least about the player.

## Questions for the owner

1. Are you happy for the ending to make it uncertain whether the truth came from the contact? (D and E both do. F leaves the truth alone.)
2. Which option, or which mix (for example, D with E's 06:13 line)?
3. The two or three recordings: the same ElevenLabs setup as Ellery's voicemail, and who records them?

Sources (inspiration only): [UpGuard, biggest data breaches in Australia](https://www.upguard.com/blog/biggest-data-breaches-australia); [Ironsights Australian data breach tracker 2026](https://ironsights.com.au/australian-data-breach-tracker/2026); [Packetlabs, major cyber breaches in Australia](https://www.packetlabs.net/posts/major-cyber-breaches-australia/); [Industrial Cyber, hospital cyberattacks and care disruption](https://industrialcyber.co/medical/health-management-academy-details-hospital-cyberattacks-leading-to-care-disruption-and-prolonged-system-outages/); [eWeek, AI voice-cloning scams in Australia](https://www.eweek.com/news/ai-voice-cloning-scam-australia-apac/); [Westpac, "it'll sound like someone you love"](https://www.westpac.com.au/news/money-matters/2026/04/the-next-scam-wont-look-like-a-scam-itll-sound-like-someone-you-love/); [Trend Micro, AI voice cloning](https://news.trendmicro.com/2026/04/16/ai-voice-cloning/); [SYFY, Tremblay on the ending](https://www.syfy.com/syfy-wire/how-knock-at-the-cabins-ending-changed-from-the-book); [Wikipedia, The Cabin at the End of the World](https://en.wikipedia.org/wiki/The_Cabin_at_the_End_of_the_World).

---

# Chosen: D, then F (owner, 10 December 2026)

The owner chose **D followed by F**, with an original song (generated with Suno) under a credits roll made of the outages. Commercial songs were ruled out: a song clip needs the publisher's and the label's permission even in a free game, and a takedown could take down the whole site. This section is the wording and the sound brief for phase 6b.

## The shape

The truth is unchanged. The next morning is unchanged up to and including Ellery's line. Then:

1. **The notice** (D). A data incident notice that lists exactly what the player typed.
2. **The voicemail** (D). A voice that is not the contact's says it is them, and says not to believe the notice.
3. **The call** (D). The player calls their contact. The number is not connected.
4. **The quiet** (F). The portal says some features are unavailable, and the credits roll: first the people who went, then the outages, one by one, under the song.
5. **The last line**, in silence: *Intake 16 applications are now open.*

**The hinge.** The first outage is the phone network's (*"Calls to emergency services are not affected."*). It gives the failed call an ordinary explanation, which makes the ending less certain, not more: the line is dead because the networks are failing, or because the contact is gone, or because it was never them. Nothing is confirmed, then or later.

**Length.** About two and a half minutes after Ellery's line: under a minute of reading and listening, then the roll. The roll can be skipped.

## 1. The notice

Shown under Ellery's line as an email in the portal's own style, and listed in the bell (unread, with a toast). Time: **07:40**.

> **Notice of a cyber security incident**
> From: Northgate Services · Privacy · 07:40
>
> On {date} we identified unauthorised access to the system that holds candidate applications. The incident has been contained.
>
> Information that may have been accessed:
> - your name *({name}; with no name: "your name, if you gave one")*
> - your emergency contact *({contact}, {relationship})*
> - your signature. It was last used at 06:13.
> - your responses to the assessment
>
> We have no evidence that this information has been misused. Responses recorded before the incident remain applied.
>
> If someone contacts you claiming to be your emergency contact, or to act on their behalf, do not act on their instructions. Contact them on a number you already know.
>
> Reference INC-15-0418

- *{relationship}* is written lower case, as in a sentence (*"Alex, friend"*).
- **06:13** is one minute after Candidate 0419 started (06:12). It is never explained.
- After a withdrawal on About you, before the contact was submitted, the contact line reads *"your emergency contact, if you gave one"*. (That player never had the truth, so the voicemail and the call below come from nobody they named; see *Variants*.)

## 2. The voicemail

Under the notice. Time: **07:52**.

> **Missed call · {contact}** · 07:52
> Voicemail · 0:09 · *transcribed automatically*
> [▶ player]
> *"It's me. I can't talk long. Whatever they send you this morning, it isn't true. I'm still here. Don't call this number back."*

- The voice says "It's me" and never says a name. The game cannot know what the contact sounds like, and the ending depends on that: the player hears a stranger claiming to be someone they love.
- The transcript is always visible, as with Ellery's voicemail.

## 3. The call

Under the voicemail, one button, the only way forward:

> **[Call {contact}]**

Pressing it: *"Calling {contact}…"* (about three seconds, two ring tones when sound is on), then the operator's message, heard and shown:

> *"The number you have called is not connected. Please check the number and try again."*

The button is replaced by the line above. It cannot be pressed again: there is only one call. Log: *"Call to {contact}: not connected."*

## 4. The quiet: the credits roll

As the operator's message ends, a polite banner appears at the top of the page:

> Some features are temporarily unavailable. Your responses have been saved.

The header reads *Intake 16 coach departs —*. Then the credits roll over the page, on the portal's own background, with the song (below), and a **[Skip credits]** button (Esc also skips). The roll is plain type on the page's colours: no logo and no flourish.

**The roll, in order:**

> **Intake 15**
> Departed 05:40 · {n} boarded
>
> C-01 · {name}
> C-02 · {name}
> … every occupied bed of the approved allocation, in bed order …
> C-30 · {holder} *(or "C-30 · Reserved · Coordinator 0418" when the seat was kept)*
>
> **Emergency contact**
> {contact} · Number not connected
>
> **This morning**
> 07:58 · Your phone network · Calls to emergency services are not affected.
> 08:03 · Harbour Bank · Some services are unavailable. Your money is safe.
> 08:11 · Northgate Hospital · Planned procedures today are postponed. Please do not attend unless contacted.
> 08:17 · Northgate Water · Supply is not affected. Please do not call this number.
> 08:24 · Northgate Schools · Classes will continue as normal until further notice.
> 08:30 · Your phone network · Some calls may not connect.
> 08:36 · Northgate Services · Registration hall: please remain where you are.
> 08:41 · Northgate Services · Some features are temporarily unavailable. Your responses have been saved.

The song fades out under the last outage. Then, alone in the middle of the page, in silence:

> **Intake 16 applications are now open.**

Under it, as on the next morning today: **[View your application]**, *Start a new application*, and the playtest box (*Send this to Tom*).

**Rules for the roll:**

- Every provider is fictional (Harbour Bank, and Northgate's hospital, water and schools). "Your phone network" is deliberately nobody. No real company, incident or place is named.
- Each line is an ordinary, polite service message. Nothing claims an attack and nothing explains. The Interruption is never named in the roll.
- None of it reads as a bug: the portal stays whole, and the banner is a message, not a failure.

## 5. Variants by ending

| Ending | The roll's first block |
|---|---|
| Coordinator, seat kept | *Departed 05:40 · {n} boarded*, then the beds, then *C-30 · Reserved · Coordinator 0418* |
| Coordinator, place released; Exchange; any withdrawal after the offer | The beds, then *C-30 · {taker}* (R. Ellery when it was them) |
| **Unapplied** | *Intake 15 · Did not depart · 30 remained in the registration hall*, then all 30 applicants in ranking order, each *"· remained"*. The notice's signature line reads *"It was last used at 06:13, on a resubmitted allocation."* |
| Withdrawal before the offer | *Departed 05:40 · 29 boarded*, then the criterion's allocation, C-01 to C-29 |
| Withdrawal on About you (no contact) | The notice's contact line is the *"if you gave one"* form. The voicemail is from *"Unknown number"*, and the call button reads **[Call back]**. *Emergency contact* in the roll reads *"None given · Number not connected"*. |

## 6. Sound

Three new recordings, each with an on-screen equivalent:

| File | What | On screen |
|---|---|---|
| `voicemail-contact` | The voicemail (delivered: 9.1914 s) | The transcript, always visible |
| `operator-not-connected` | Two ring tones and the operator's message in one file (delivered: 9.0000 s total; speech starts at 4.4 s) | The same words, shown |
| `credits-song` | The song (delivered: 3:30; the roll uses the opening, about 1:45, and fades it) | *"Now playing: Your Responses Have Been Saved"* at the top of the roll, and a **Lyrics** disclosure beside *Skip credits* |

- The song starts on the player's own press (*Call*), so the browser allows it. It is loaded only once sound is on, like every other sound.
- With sound off, the roll plays silently. With reduced motion, the roll is a still page the player scrolls.
- **Voice brief (ElevenLabs).** The voicemail: neutral, mid-range, gender-ambiguous, adult, calm, and slightly too even (no breath at the ends of sentences), recorded on a phone in a quiet room. Not Ellery's voice. The operator: a generic, clipped, recorded-network voice with a faint line hiss. It should not imitate any real network's recording.

## 7. The song: *Your Responses Have Been Saved*

An original song in the Service's words, sung as a tender, old-fashioned love song. The gap between the sweet tune and the cold, polite words is the dread. The singer never says "I": the Service never does.

**Lyrics** (Suno's section tags included):

```
[Verse 1]
The lights are on in the registration hall,
the chairs are stacked in rows along the wall.
You filled in every box and signed your name,
and darling, we applied them all the same.

[Chorus]
Your responses have been saved,
your place is being held.
There's no evidence of misuse,
as far as we can tell.
Please remain where you are,
somebody will call.
Your responses have been saved,
and that is all.

[Verse 2]
The coach was waiting there at twenty to six,
with every seat in order, every name you picked.
The morning came in quiet, came in grey,
and someone signed for you along the way.

[Chorus]
Your responses have been saved,
your place is being held.
There's no evidence of misuse,
as far as we can tell.
Please remain where you are,
somebody will call.
Your responses have been saved,
and that is all.

[Bridge]
The bank says sorry, all the lines are down,
the hospital is closed to all the town.
The phone rings out for someone who's not there.
We thank you for your patience and your care.

[Final Chorus]
Your responses have been saved,
your seat is held for you.
We'll let you know when things are back,
there's nothing you need do.
Please remain where you are,
we'll call you by your name.
Your responses have been saved,
all the same.

[Outro]
(ooh, ooh)
All the same.
```

**Suno prompt.** Use *Custom* mode. Paste the lyrics above into *Lyrics*, the title into *Title*, and this into *Style of Music*:

```
early 1960s country-pop ballad, slow waltz in 3/4, 70 bpm, sweet clear female lead vocal, close-miked, gentle vibrato, pedal steel guitar, soft piano triplets, brushed snare, warm upright bass, light string pad, soft backing "ooh" harmonies, vintage mono mix, tape warmth, room reverb, tender, melancholy, innocent
```

*Exclude styles* (if the option is shown):

```
modern drums, trap, autotune, rap, EDM, distorted guitar, belting
```

**Generating it:**

- Don't put any artist's name, any existing song's title, or a line of an existing song in the prompt. A genre is fine; a sound-alike is not. If a result's melody reminds you of a song you know, generate again.
- Generate several. Choose the one whose chorus is easiest to understand: the words carry the ending.
- Check Suno's current terms when you generate it. As read in December 2026, free-plan songs may be used non-commercially (with a lifetime cap on downloads), and paid plans add commercial rights. The game is free and non-commercial.
- Keep the file in `assets/raw/sound/` and the generation details (date, plan, prompt) in `docs/asset-prompts.md`. The game ships a compressed MP3 at about 96 kbps (roughly 1.8 MB for 2:30), loaded only when the roll starts.

## 8. What phase 6b builds (for the session that builds it)

- The next morning gains the notice, the voicemail, the call, the banner, the roll and the last line, in that order. Everything before them is unchanged.
- New events: the call (`called`) and the roll shown (`credits`), so the save format becomes `v35`.
- A reload during or after the roll shows the end state: the call made, the roll finished (still, with *Play credits again*), and the last line.
- A playtest switch: `?t=credits` opens the next morning with the call already made and the roll ready to play.
- Tests: the notice lists the contact and relationship as typed (escaped); the call happens once; the roll lists the approved beds and the outages for each ending variant above; *Skip credits* and Esc work; under reduced motion the roll is a still list; with sound off nothing plays and every line is still shown; a reload mid-roll recovers; it fits a phone at 390×844.
- Update `docs/stage-4.md` (the next morning), `docs/sound.md` (the three recordings), `docs/story-bible.md` (*Left open for good* gains: whether the truth came from the contact), and the summary's screen names if the roll becomes its own screen.
