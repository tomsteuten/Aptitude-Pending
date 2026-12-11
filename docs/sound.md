# Sound (prototype 13; the voicemail in prototype 16, now in Stage 3)

Contains spoilers. This document fixes what the game sounds like, when each sound plays, and the rules that keep sound optional. The files come from the sound pack in `assets/raw/sound/` (credits in `CREDITS.txt`), shipped as compressed MP3s in `public/sound/`. The shared interface is in [`ui.md`](ui.md); the story is in [`story-bible.md`](story-bible.md).

**The aim.** The portal sounds like an ordinary office system late at night: a ventilation hum, a printer, a polite chime. Nothing musical, nothing that reads as horror. The one designed moment is the silence before the Stage 2 stamp.

## On by default (reverses prototype 12)

- **Sound is on by default.** It starts at the player's first click, **Start application**. Browsers allow no sound before a click, and nothing is loaded before it.
- **One toast on first start**, polite and small, with the off switch inside it so it is reachable straight away on every screen size:
  > **Sound is on.** You can turn it off at any time. [Turn sound off]
  It appears once per browser: never again after the first start, and never if the player has already turned sound off.
- **The sound button still turns it off**: the header icon button (*"Sound on"* / *"Sound off"* as its name) on desktop, **Details** on a phone.
- **An "off" choice is remembered and always respected**, across reloads, restarts and new applications. Turning it back on is remembered too.
- **A returning player** (a reload mid-application) hears sound again from their first click or key press on the page, unless they turned it off.
- A second window registered as the next candidate is always silent.

## What plays

| File | When | Level |
|---|---|---|
| `hum-loop` | Empty office ventilation, looping, from **Start application** onwards. | Very quiet: below every one-off sound. |
| `print` | A response is applied to people (the Stage 1 receipts: Items 03 and 08; other items get the `tick`), the Stage 2 allocation is submitted, and each Stage 3 record check is answered. | One-off |
| `tick` | Any other new log entry. | One-off, soft |
| `notice` | A toast appears (stings, and the first-start toast). | One-off |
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
  - It uses `preload="metadata"` (since prototype 20; it was `preload="none"`): when the voicemail screen opens, the browser fetches just enough of the game's own file to show the recording's length (0:18) in the player, whether or not game sound is on. With `none`, the player showed no length until Play and looked empty. The recording itself is fetched when the player presses Play. The label beside it reads *Voicemail · 0:18* to match what the player shows (the recording is 18.6 seconds; it said 0:19 until the player showed its own length).

## v2 changes

v2 keeps prototype 20's sound unchanged (on by default from *Start application*, the recorded pack, Ellery's voicemail in its own player). Additions, built in phase 4 (wording in [`stage-4.md`](stage-4.md#sound-v2)):

- The phone buzz plays for the truth's *Missed call · {contact}*, when the player asked to hear difficult news by phone. On screen: the missed call line.
- The truth is silent, like the next morning. It has no recorded voice: the contact can be anyone.

**Fixed in v2 (owner's phone report, 8 December 2026):** the printer played after every Stage 1 item, not only the two receipts, so on a phone it sounded as if it ran nonstop. It now plays as this table says.

### Phase 6b: the ending (wording in [`stage-4.md`](stage-4.md#phase-6b-the-ending-d-then-f))

Three new recordings, each with an on-screen equivalent. None is in the sound pack fetched at *Start application*.

| File | What | When it is fetched | On screen |
|---|---|---|---|
| `voicemail-contact.mp3` | The voicemail "from" the contact (9.2 s) | On the next morning, by its own player (`preload="metadata"`) | The transcript, always shown. If the file cannot load: no player and no length |
| `operator-not-connected.mp3` | Two ring tones, then the operator's message (9.0 s; the words from 4.4 s) | On the next morning, with sound on | *Calling {contact}…*, then the same words, shown as they are spoken |
| `credits-song.mp3` | *Your Responses Have Been Saved* (2:36 since 12 December 2026, the owner's new take with its silent opening trimmed; it was 3:30; the morning news (phase 6e) uses the opening and fades it; from phase 6g there is no Pause, and the press on *Read Northgate Today* starts it) | When *Call* is pressed, with sound on (1.9 MB, streamed) | *Now playing: Your Responses Have Been Saved*; the **Lyrics** are on the page afterwards (phase 6g) |

- If the operator recording has not loaded when *Call* is pressed, the browser plays two ring tones of its own (no file), and the recording's words follow from 4.4 s in if it has arrived by then.
- The voicemail plays when pressed, whatever the game-sound setting, as Ellery's does. The operator and the song follow the game-sound setting: with sound off the call and the roll are silent and every line is still shown.
- The voice clips were delivered as phase 6b was built ([`asset-prompts.md`](asset-prompts.md#ending-voice-clips-phase-6b)). A file that fails to load plays nothing and shows nothing in its place, and the call falls back to about three seconds of rings and three of words.
- The song stops when the roll is skipped or ends, and pauses while the tab is hidden.
- The song plays whenever the game's sound is on; it does not wait for the browser's sound engine that the other sounds use. If the browser refuses to start it, *Now playing* is replaced by a **[Play the song]** button in the roll's bar, which starts it on the player's press. *(Added after phase 6b: the owner heard no song on a PC.)*

### Morning news alerts (owner, 11 December 2026; wording in [`stage-4.md`](stage-4.md#phase-6f-draft-the-morning-news-harder))

Northgate's emergency alerts in the morning news sound an alert tone over the song, deliberately harsh. It is one of the two moments allowed to feel wrong (with the Unapplied freeze). The rules still apply: the alert's full text is on screen and announced to screen readers; with sound off it is silent; it plays only while the bulletin plays (Close stops it; from phase 6g there is no Pause). The tone is made in the browser, like the call's rings, so no new file is needed unless the owner wants a recorded one. *(Built in phase 6f: three harsh bursts, each stepping between two pitches, about 2.7 seconds; not the two-tone signal real alert systems use. The song cuts out for it and comes back quieter after Alert 1, very quiet after Alert 2, then fades under the advert.)*
