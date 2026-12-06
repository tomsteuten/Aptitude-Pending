# Sound (prototype 13; the voicemail in prototype 16, now in Stage 3)

## The 5-minute version (prototype 30) — read this first

**This table wins over everything below.**

| Moment | Sound | On-screen equivalent |
|---|---|---|
| *Start application* onwards | `hum-loop`, quiet | — (ambience only) |
| Each receipt (Items 01–05) | `print` | the receipt |
| Declaration signed; *Approve with your signature* | `stamp` | *Approved by* |
| The Service notice; the departure move | `notice` | the toast and the notice on the page |
| 0347's message at the offer | `notice` (quieter) | the message |
| The offer | `coach-idle-loop`, and `station-announcement` once, faint | the coach attachment, *waiting at the departure point* |
| The coach screen | the idle and the hum stop | *Intake 15 departed…* / *did not depart* |
| Ellery's missed call at the offer | `phone-buzz`, then `voicemail-mix` (player, device volume) | *Missed call · R. Ellery (Candidate 0291)*, the transcript, always visible |
| *By phone*: the missed call | `phone-buzz` | *Missed call · {contact}* |
| The truth and the end | silence | — |

Unused: `voice-0347` (the contact can be anyone, so they have no recorded voice). They may stay in `public/sound/` or be removed; nothing loads them.

## The overhaul (December 2026)

*Superseded by the section above.*

The overhauled game (see [`story-bible.md`](story-bible.md)) uses only existing files in `public/sound/`. **Where this section and the older sections below disagree, this section wins.**

| Moment | Sound | On-screen equivalent |
|---|---|---|
| *Start application* onwards | `hum-loop`, quiet | — (ambience only) |
| Each receipt (Items 01–05) | `print` | the receipt |
| Declaration signed; Accept; each applied response | `stamp` | *Approved by* and the receipt |
| The Service notice; each departure move | `notice` | the toast and the notice on the page |
| Each message from a person | `notice` (quieter) | the message, and a toast if off screen |
| Ellery's missed call (Assignment 3) | `phone-buzz` | *Missed call · R. Ellery (0291)* |
| The voicemail | `voicemail-mix` (player, device volume) | the transcript, always visible |
| 0347's voice note (Stage 3) | `voice-0347` (player, device volume) | the transcript, always visible |
| Departure | `coach-idle-loop`, then `station-announcement` once, faint | the coach photo, *Boarding has been called* |
| The coach leaves | the idle stops | *Intake 15 departed at {time}* |

Unused after the overhaul: `typing-loop`, `joined`, `flap`, `tick`, `operator-*` (the voicemail mix already contains the operator). The freeze's silence is gone with the freeze.


Contains spoilers. This document fixes what the game sounds like, when each sound plays, and the rules that keep sound optional. The files come from the sound pack in `assets/raw/sound/` (credits in `CREDITS.txt`), shipped as compressed MP3s in `public/sound/`. The shared interface is in [`ui.md`](ui.md); the story is in [`story-bible.md`](story-bible.md).

**The aim.** The portal sounds like an ordinary office system late at night: a ventilation hum, a printer, a polite chime. Nothing musical, nothing that reads as horror. The one designed moment is the silence before the Stage 2 stamp.

## On by default (reverses prototype 12)

- **Sound is on by default.** It starts at the player's first click, **Start application**. Browsers allow no sound before a click, and nothing is loaded before it.
- **One line on first start** (since prototype 22), at the top of About you, with the off switch in it so it is reachable straight away on every screen size:
  > Sound is on. [Turn sound off]
  It appears once per browser: never again after the first start, and never if the player has already turned sound off. It goes when the player leaves About you. No toast and no chime (until prototype 22 this was a toast, which covered the departure in the header). Wording in [`opening-sequence.md`](opening-sequence.md#sound-is-on-a-line-not-a-toast).
- **The sound button still turns it off**: the header icon button (*"Sound on"* / *"Sound off"* as its name) on desktop, **Details** on a phone.
- **An "off" choice is remembered and always respected**, across reloads, restarts and new applications. Turning it back on is remembered too.
- **A returning player** (a reload mid-application) hears sound again from their first click or key press on the page, unless they turned it off.
- A second window registered as the next candidate is always silent.

## What plays

| File | When | Level |
|---|---|---|
| `hum-loop` | Empty office ventilation, looping, from **Start application** onwards. | Very quiet: below every one-off sound. |
| `print` | A response is applied (the Stage 1 receipts), the Stage 2 allocation is submitted, and each Stage 3 record check is answered. | One-off |
| `tick` | Any other new log entry. | One-off, soft |
| `notice` | A toast appears (stings and messages). | One-off |
| `joined` | Coordinator 0347's *"viewing"* chip appears. | One-off, soft |
| `typing-loop` | While a Stage 2 typing indicator (*"{name} is typing…"*) is on screen; it stops when the message arrives. | Quiet loop |
| `stamp` | **Approve allocation**: the player approves the Stage 2 allocation in their own name; and in the final stage, **Confirm final allocation** or **Give my place and confirm**. | One-off |
| `coach-idle-loop` | The final stage, *Departure*: a diesel coach idling outside (see below). | Starts quiet, rises to the hum's level |
| `flap` | A departure-move card appears (*"Intake 15's departure has been brought forward."*). | One-off |
| `phone-buzz` | Stage 3: the missed call from R. Ellery arrives (two vibration pulses). | One-off |
| `voicemail-mix` | Stage 3: only when the player presses Play in the voicemail's own player. Not a game sound (see below). | The player's own volume |

**The Stage 2 approval.** At the moment the allocation is approved, the hum **cuts to silence**: no fade. A beat later (about 0.7 s), the stamp. The office stays silent for the rest of that attempt; the hum returns when the next stage begins (Assignment 3), or on *Replay*.

**Departure (prototype 19).** `coach-idle-loop` fades in when the final stage opens, under the hum, and rises a little with each thing the player does on the screen (choosing someone to give their place to, each stroke drawn, typing a response), never by a timer, reaching the hum's level after four steps. It stops at the ending, whichever it is. After **Submit response** (the Unapplied ending) nothing plays: not at the frozen bar, and not at *"Response could not be applied."*. On screen, the coach's equivalent is the lead line *"Intake 15's coach is waiting at the departure point."* and the header's *held for the boarding list*. It is fetched only when the final stage opens, never before.

The next-morning epilogue is silent: the office is empty and the night is over.

## Rules

- **Nothing depends on sound.** Every sound has an on-screen equivalent: the toast, the chip, the typing indicator, the tracker's *Approved*, the departure card, the log entry, the coach's lead line. The game is complete with sound off.
- **Load only when playing.** No sound file is requested before Start application (or, for a returning player, their first click), and none after the player turns sound off. Files are fetched once, then reused. The one exception is the voicemail's length (below): it is not a game sound.
- **Loops stop when the tab is hidden** and resume when the player returns.
- **No network beyond the game's own files.** Sounds are served with the game, like the images.
- **Levels.** One-off sounds peak around −3 dBFS in the masters and play at about half volume; the hum plays well below them (about a quarter of their level). Nothing is ever louder than the notice chime.

## The voicemail (Stage 3; built in prototype 16)

- `phone-buzz`: two vibration pulses when the voicemail arrives. On screen: a missed-call notification.
- `voicemail-mix`: Ellery's message, with the operator's opening and closing and a faint boarding announcement behind it (mixed from `operator-new-message`, `voicemail-ellery`, `operator-end-of-message` and `station-announcement`).
  - Played in a **native audio player** (`<audio controls>`), so the player starts, pauses and scrubs it themselves.
  - The **transcript is always visible** beside it, not behind a disclosure. It matches the recording (`assets/raw/sound/voicemail-transcript.txt`: *"…they've moved it again…"*), including the faint announcement, labelled as background.
  - **Playable even if game sound is off.** It is the player's own choice to press Play; the game-sound switch governs only the portal's ambient and interface sounds.
  - It is never autoplayed, and nothing in Stage 3 requires listening to it.
  - Under the player, a caption (since prototype 23, from the [Muse playtest](playtest.md#muse-playtest-after-prototype-22)): *"Plays at your device's volume, even with game sound off."* The voicemail is not a game sound, so the sound button does not silence it; the caption says so before the player presses Play. 0347's voice note has the same caption.
  - It uses `preload="metadata"` (since prototype 20; it was `preload="none"`): when the voicemail screen opens, the browser fetches just enough of the game's own file to show the recording's length (0:18) in the player, whether or not game sound is on. With `none`, the player showed no length until Play and looked empty. The recording itself is fetched when the player presses Play. The label beside it reads *Voicemail · 0:18* to match what the player shows (the recording is 18.6 seconds; it said 0:19 until the player showed its own length).

## More voice, sparingly (built in prototype 23)

From a human playtest after prototype 20: the player liked Ellery's voicemail most, which prompted the owner to ask about more voice and sound (see [`playtest.md`](playtest.md#human-playtest-after-prototype-20-one-player)). **Decided after prototype 21; built in prototype 23 (roadmap phase 12).** 1 uses the owner's recording (`assets/raw/sound/voice-0347.wav`, take 3, credits in `CREDITS-voice-0347.txt`), shipped as `public/sound/voice-0347.mp3` (3.3 s, so the player shows *0:03*); 2 needs no new asset.

**The principle.** The voicemail works because it is the **only human voice** in an evening of polite text. Add voice only where a person needs weight, and keep it rare enough that each voice is an event.

**Decided:**

1. **0347's message as a voice note** (Stage 3, end; see [`stage-3.md`](stage-3.md#6-the-end-0347s-message-then-final-allocation-now)). *"It's fine here. You'll see. Accept."* Cheerful, unhurried, a little too calm, as if recorded somewhere quiet. After Ellery's frightened voice, the contrast does the work, and it gives the stage's open question (sent before 0347 departed) more weight. Rules as for the voicemail: a native audio player, never autoplayed, plays only when the player presses Play, playable with game sound off, `preload="metadata"`, the transcript always visible beside it. Needs one new recording (prompt in [`asset-prompts.md`](asset-prompts.md#7-0347s-voice-note-decided-prototype-23)).
2. **The boarding announcement at *Departure*.** The faint *"Intake fifteen, please proceed to boarding…"* from the voicemail's background (`station-announcement`, already in `assets/raw/sound/`), played once, quietly, under `coach-idle-loop`, a couple of seconds after the final stage opens; not again on a reload. Players who heard the voicemail recognise it. It is a game sound: off when sound is off, loaded only when *Departure* opens. Its on-screen equivalent is folded into the lead line, shown with sound on or off: *"Intake 15's coach is waiting at the departure point. Boarding has been called."* ([`stage-4.md`](stage-4.md#boarding-has-been-called)). No new asset.

**Held back:**

- **The Service never speaks aloud.** It is only ever text; a voice would make it a character, and nudge it toward a villain.
- **Haddad and Okonkwo do not reply by voice.** Their replies depend on the player's answer (four recordings), and it would put a lot of audio early in the game. Their faces already carry them.
- **Ellery's next-morning line by voice:** powerful, but eight variants, and the next morning is deliberately silent. Try it only if players ask for more after 1 and 2.

## Prototype 23 (phase 12)

### The missed call vibrates the phone

When Ellery's missed call appears in Stage 3 (with `phone-buzz`), a phone that supports the browser's vibration API vibrates twice, matching the sound's two pulses (about `[200, 120, 200]` ms).

- **Only while game sound is on.** Turning sound off turns this off too; it is part of the game's sound, not a separate setting.
- Once per attempt, at the moment the call arrives. Never on a reload, never on a replay's immediate arrival without a click before it (browsers require one).
- Where the browser has no vibration (desktops, iPhones), nothing happens and nothing is said. It is never the only sign: the missed call is on screen, and the buzz plays.
- It sends nothing anywhere; it is output only.

### The boarding announcement

`station-announcement` plays once at *Departure*, about 2 seconds after the final stage opens (when *Open final allocation* is pressed), faintly, under `coach-idle-loop`. It is fetched only then. A reload of *Departure*, or the `?t=stage4` switch, does not play it. Its on-screen equivalent is the lead line's *"Boarding has been called."*, shown with sound on or off.

### What plays, additions

| File | When | Level |
|---|---|---|
| `station-announcement` | *Departure*: once, a couple of seconds after it opens, under the coach. | Faint, below the coach |
| `voice-0347` | Stage 3's end: only when the player presses Play in the voice note's own player. Not a game sound, like the voicemail. | The player's own volume |

## Phase 14b (planned): Haddad and Okonkwo get a voice

Decided with the owner after prototype 24 (see [`playtest.md`](playtest.md#after-prototype-24-geminis-sketch-and-people-who-feel-alive)). This reverses one *Held back* line above (*"Haddad and Okonkwo do not reply by voice"*). The reason given there was that their replies branch, needing four recordings each, and that it would put a lot of audio early. Both are answered: each gets **one** line, the same on every path, and neither plays unless the player presses Play.

- **M. Haddad:** a voice note on her first Stage 2 message, on every path. *"It's Haddad. My children are Sami and Leila. They're seven and four. Please check the list."*
- **J. Okonkwo:** his follow-up if the player leaves his message unanswered for 40 seconds. *"Are you still there? … It's alright. I'll wait."* Many players will never hear it; that is the point.
- Rules, wording and files: [`stage-2.md`](stage-2.md#voice-notes). Recordings: [`asset-prompts.md`](asset-prompts.md#8-haddads-and-okonkwos-voice-notes-planned-phase-14b).
- Unchanged: **the Service never speaks aloud.** Voice belongs to people. Ellery's next-morning line stays text.

## Phase 14c and 14b (prototypes 26–27)

At a departing ending the coach swells briefly and fades over three seconds; the header flips with the existing split-flap sound. Unapplied stops the coach immediately, silently. Nothing replays on reload. Haddad and Okonkwo's planned voice notes currently show transcripts only, pending accessible recordings; no substitute voices are generated. Preferred takes from the owner's generation transcript: Haddad 2, Okonkwo 3.
