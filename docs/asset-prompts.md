# Asset prompts

Paste these into ChatGPT image generation, one prompt per message. Download each image at full size. Then either **attach the images to a Claude Code message** or drop them in `assets/raw/` and say "assets added". Claude slices the contact sheets, assigns faces to applicants, compresses them and wires them in.

Every face is a fictional, AI-generated person. Do not upload photos of real people.

## 1. Applicant portraits — sheet A (run twice: sheet A, then sheet B)

> Create a single square image: a contact sheet of **16 passport-style ID photos** arranged in an exact **4 × 4 grid**, with equal-sized square cells separated by thin, even white gutters, and no outer border.
>
> Each cell is a different **fictional adult** (no real or famous people), photographed head and shoulders, facing the camera, with a neutral expression and mouth closed.
>
> Make it a varied, realistic mix of ages (about 19 to 75), genders, ethnicities, hairstyles and builds. Ordinary everyday clothing (jumpers, shirts, a work fleece, a cardigan). No uniforms, no glasses on more than three people, no jewellery beyond small studs.
>
> Consistent across all 16: plain light-grey studio background, soft flat front lighting, the same camera distance and framing (top of head near the top of the cell, shoulders visible), muted natural colour, the slight softness of a real ID photo booth. Photographic, not illustrated.
>
> Absolutely **no text, numbers, captions, watermarks, logos or name labels** anywhere in the image. Nobody should be smiling.

For sheet B, send the same prompt again and add: *"Make all 16 people different from the previous sheet."*

## 2. Ellery (optional, if neither sheet has an obvious "Ellery")

> One passport-style ID photo matching the previous sheets exactly (same grey background, lighting, framing, photo-booth softness). A fictional adult in their mid-30s, gender-ambiguous presentation, short practical hair, tired eyes, a plain dark jumper. Neutral expression, but look slightly past the camera, as if about to say something. Square image. No text.

## 3. Locations (for Day 2 onwards) — ✅ done

Processed by `scripts/process-locations.py` into `public/locations/{hall,coach,corridor}.webp` (2:1 banners, under 40 KB). Raw files are in `assets/raw/locations/`.

> Three separate square photographs in a muted, slightly overcast documentary style, as if taken for a bland corporate brochure, with no people visible and no text or signage legible:
> 1. A long, clean residential corridor with identical numbered doors (numbers blurred), fluorescent light, early morning.
> 2. A white coach parked at an empty service-station car park at dawn, engine running (faint exhaust), destination board blank.
> 3. An empty registration hall: folding tables in rows, a queue barrier, thirty plastic chairs, one chair knocked slightly out of line.

(If you have Midjourney, it usually gives moodier results for these three. Add `--ar 1:1 --style raw` and keep stylisation low.)

## 4. Day 4 voicemail (ElevenLabs, later)

Script (about 20 seconds). The voice should be calm, tired, mid-30s, with a slight room tone. Don't make it theatrical.

> "It's Ellery. Zero-two-nine-one. If you're hearing this, they've moved it to tomorrow. Don't confirm anything tonight. The answer they can't use — draw it yourself. It doesn't have to be right. It just can't be theirs. …I have to go."

## 5. Sound pack (ChatGPT, ideally with ElevenLabs connected)

**Status: delivered (PR #12).** Generated with ElevenLabs Sound Effects and text-to-speech; credits in `assets/raw/sound/CREDITS.txt`, levels in `manifest.json`. What arrived differs slightly from the request below:

- Added: `joined` (presence chime), `typing-loop` (distant typing), `flap` (one split-flap clack), and the voicemail as stems (`operator-new-message`, `voicemail-ellery`, `operator-end-of-message`, `station-announcement`) plus the finished `voicemail-mix`, with `voicemail-transcript.txt`. The recorded line is *"…they've moved it again…"*, not *"…moved it to tomorrow…"*; the transcript follows the recording.
- Not made: `room-tone-loop`.
- Wired in (prototype 13): hum, print, tick, stamp, notice, joined, typing, flap. `phone-buzz` and `voicemail-mix` wired in phase 6; `coach-idle-loop` planned for phase 10. Where each plays: [`sound.md`](sound.md).

The original prompt, kept for reference:

Paste this into ChatGPT as one message. Download the zip it returns, then either attach the files to a Claude Code message, or on GitHub use **Add file → Upload files** into `assets/raw/sound/`. Claude compresses them, fixes any loop seams and swaps them in for the current synthesised sounds.

> I'm making a quiet, unsettling browser game set inside a bland corporate job-application portal. I need a small **sound pack**. Subtle, realistic, nothing musical, nothing horror-cliché (no drones, stingers, whispers or reverb swells). The unease comes from things sounding ordinary.
>
> **Method:**
> 1. If you can use my ElevenLabs account, generate each sound with **ElevenLabs Sound Effects** (text-to-sound). Use the prompt and duration given. Set high prompt influence. Use the looping option where marked, if available.
> 2. If ElevenLabs isn't available, or a result is poor, find a replacement on **Freesound.org licensed CC0 only** (no attribution-required or non-commercial licences).
> 3. If neither works, **synthesise it yourself in Python** (numpy/scipy, filtered noise and oscillators).
>
> For every file, tell me which method you used. For Freesound, give the URL and the licence.
>
> **Deliver:** mono WAV, 44.1 kHz, 16-bit, no fade-in on one-shots, and tightly trimmed silence. Loops must start and end at zero crossings with matching ambience, so they repeat seamlessly. Peak about −3 dBFS for one-shots. Ambience quiet, around −24 LUFS. Return everything in one zip with a `CREDITS.txt`.
>
> | File | What | Length |
> |---|---|---|
> | `hum-loop.wav` | Open-plan office at night, empty: ventilation (HVAC) hum, faint fluorescent-light buzz, very distant traffic. No voices, no keyboards. **Seamless loop.** | 30 s |
> | `print.wav` | A small thermal receipt printer printing one short slip, ending with the paper-cutter snip. | 1.5–2 s |
> | `tick.wav` | A soft, dry user-interface tick, like a quiet mechanical counter advancing once. Very short, not a beep. | 0.1 s |
> | `stamp.wav` | A rubber approval stamp pressed once onto paper on a wooden desk: a muffled thunk. | 0.4 s |
> | `notice.wav` | A muted two-note system chime, as an old intranet might use. Low, polite, slightly flat, not cheerful. | 0.8 s |
> | `coach-idle-loop.wav` | A diesel coach idling outside a building, heard through a window at dawn, with a faint bird or two. **Seamless loop.** | 20 s |
> | `room-tone-loop.wav` | Empty institutional corridor room tone: air handling, a distant door closing once near the middle. **Seamless loop.** | 30 s |
> | `phone-buzz.wav` | A mobile phone vibrating twice on a hard desk. | 1.5 s |
>
> Finally, using ElevenLabs **text-to-speech**, if available, record this voicemail as `voicemail.wav`. The voice: calm, tired, mid-30s, gender-ambiguous, natural pauses, recorded on a phone in a quiet room (slight room tone), not theatrical:
> *"It's Ellery. Zero-two-nine-one. If you're hearing this, they've moved it to tomorrow. Don't confirm anything tonight. The answer they can't use — draw it yourself. It doesn't have to be right. It just can't be theirs. …I have to go."*
> If TTS isn't available, skip the voicemail and say so.

## 6. Ellery's hives (decided, prototype 23)

For the attachment Ellery uploaded with their application ([`stage-3.md`](stage-3.md#ellerys-hives-uploaded-by-ellery)). Paste into ChatGPT image generation as one message. Download it at full size and drop it in `assets/raw/locations/` as `hives.png` (or attach it to a Claude Code message). Claude crops and compresses it to WebP under 40 KB.

Unlike the three site records, which look like a corporate brochure, this one should look like a **person took it on their phone**.

> Create one photograph that looks like an ordinary phone snapshot taken by the beekeeper themself, not a professional photo: slightly off-level, a little soft, natural evening light, not edited.
>
> Subject: **two weathered wooden beehives** (white-painted, the paint flaking, one with a brick on its roof) on a small **English allotment** in early evening. A row of runner beans on canes beside them, a folding camping chair and a green plastic watering can nearby, a shed corner at the edge of the frame. Overcast sky with a little warm light low down. A few bees are visible as tiny dark specks near the entrances, nothing more.
>
> **No people, no faces, no hands, no animals other than the bees.** No text, signs, labels, logos, numbers or watermarks anywhere. Not cute, not idyllic, not an illustration: a plain, quiet, real-looking snapshot of something someone cares about.
>
> Square image, photographic.

If the first result looks too polished, reply: *"Make it look more like a quick phone photo: slightly crooked, a bit soft, ordinary light, less perfect."*

## 7. 0347's voice note (decided, prototype 23)

For the voice note at the end of Stage 3 ([`stage-3.md`](stage-3.md#0347s-message-as-a-voice-note)). ChatGPT cannot make a voice recording on its own: this prompt asks it to use **ElevenLabs** if your account is connected, as for the sound pack. If it isn't, paste the voice description and the line straight into ElevenLabs text-to-speech yourself. Upload the result to `assets/raw/sound/` as `voice-0347.wav`, and say which take you prefer.

Paste into ChatGPT as one message:

> I'm making a quiet, unsettling browser game set inside a bland corporate job-application portal. I need one short **voice note**, generated with **ElevenLabs text-to-speech** using my connected ElevenLabs account. If you cannot use ElevenLabs, don't synthesise a voice another way: just say so.
>
> **The speaker:** a former employee leaving a voice note for their replacement. Warm, cheerful, unhurried, somewhere between late 20s and 40s, gender-ambiguous. A little *too* calm, as if everything really is fine and they want you to believe it. A small smile in the voice. Natural and conversational, not theatrical, not sinister, no whispering, no effects.
>
> **Where:** recorded on a phone somewhere **very quiet**: almost no room tone, no traffic, no birds, no music. It should feel slightly too silent.
>
> **Use a different voice from these two**, which are already in the game: "Penelope – Smooth & Sophisticated RP" (an operator) and "Ale's Voice" (a frightened character called Ellery).
>
> **The line**, exactly:
> *"It's fine here. You'll see. Accept."*
>
> Make **three takes**:
> 1. As written, evenly paced.
> 2. With a short pause (about one second) before "Accept."
> 3. Slightly slower and warmer throughout.
>
> **Deliver:** mono WAV, 44.1 kHz, 16-bit, peak about −3 dBFS, silence trimmed to about 0.2 s at each end, no fades or reverb. Name them `voice-0347-take1.wav`, `-take2`, `-take3`, in one zip with a `CREDITS.txt` giving the voice name, voice ID and generation ID for each, in the same style as: `voicemail-ellery.wav: elevenlabs-tts; Ellery phone message; generation ID …`.

Claude picks up the chosen take as `voice-0347.wav`, adds it to `assets/raw/sound/CREDITS.txt`, compresses it to MP3 and wires it in (phase 12).

## 8. Haddad's and Okonkwo's voice notes (planned, phase 14b)

For two short voice notes in Stage 2 ([`stage-2.md`](stage-2.md#voice-notes)). As for 0347's, ChatGPT cannot make a recording on its own: this prompt asks it to use **ElevenLabs** through your connected account. ChatGPT usually cannot push to GitHub; if it can't, it gives you a zip. Upload the files to `assets/raw/sound/` on a new branch named `voice-notes-raw` (GitHub: *Add file → Upload files*, then *Create a new branch*), or hand the zip to Claude. Say which take of each you prefer; with no preference, take 3 is used.

Paste into ChatGPT as one message:

> I'm making a quiet, unsettling browser game set inside a bland corporate job-application portal. I need two short **voice notes**, generated with **ElevenLabs text-to-speech** using my connected ElevenLabs account. If you cannot use ElevenLabs, don't synthesise a voice another way: just say so.
>
> **Use voices different from the three already in the game:** "Penelope – Smooth & Sophisticated RP", "Ale's Voice" and "River – Relaxed, Neutral, Informative". Use a different voice for each of the two speakers. Natural, everyday British-based speakers. No put-on or exaggerated accents, nothing theatrical, no whispering, no music, no effects. Both are recorded on a phone in an ordinary quiet room, with slight room tone.
>
> **1. M. Haddad**: a woman in her late twenties, a mother of two young children, applying for a place on a coach for herself and her children. Tired, polite and steady, holding worry in. She is being careful not to sound desperate. A short voice message to an official she has never met. Exactly:
> *"It's Haddad. My children are Sami and Leila. They're seven and four. Please check the list."*
>
> **2. J. Okonkwo**: a young man in his early twenties, patient and quietly hopeful, waiting for an answer from an official who has gone silent. Not angry. A short voice message. Exactly, with a pause of about one second at the ellipsis:
> *"Are you still there? … It's alright. I'll wait."*
>
> Make **three takes of each**:
> 1. As written, evenly paced.
> 2. A little quieter, with a slight hesitation at the start.
> 3. Slightly slower and warmer throughout.
>
> **Deliver:** mono WAV, 44.1 kHz, 16-bit, peak about −3 dBFS, silence trimmed to about 0.2 s at each end, no fades or reverb. Name them `voice-haddad-take1.wav`, `voice-haddad-take2.wav`, `voice-haddad-take3.wav`, `voice-okonkwo-take1.wav`, `voice-okonkwo-take2.wav`, `voice-okonkwo-take3.wav`. Include `CREDITS-voice-haddad-okonkwo.txt` with the voice name, voice ID, model and generation ID for each take, in this style:
> `voice-haddad-take1.wav: elevenlabs-tts; Haddad voice note, even delivery; {voice name}; voice ID {id}; generation ID {id}`
>
> **Where they go:** if you can commit to my GitHub repository `tomsteuten/Aptitude-Pending`, create a branch named `voice-notes-raw` from `main` and add all seven files under `assets/raw/sound/`. Never commit to `main`. If you can't commit to GitHub, give me all seven files in one zip.
>
> Finally, tell me which take of each you think works best, in one line each.

Claude (phase 14b) copies the chosen takes to `voice-haddad.wav` and `voice-okonkwo.wav`, adds them to `assets/raw/sound/CREDITS.txt`, compresses them to `public/sound/voice-haddad.mp3` and `public/sound/voice-okonkwo.mp3`, and wires them in.
