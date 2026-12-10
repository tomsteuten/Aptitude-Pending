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
