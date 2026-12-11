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

## Ending song (phase 6b)

**Status: delivered (10 December 2026).** *Your Responses Have Been Saved*, generated by the owner with Suno; lyrics and the style prompt in [`ending-options.md`](ending-options.md#7-the-song-your-responses-have-been-saved). The original (3:30, stereo, 182 kbps, about -16 LUFS) is `assets/raw/sound/credits-song.mp3`; the game's copy, `public/sound/credits-song.mp3`, is mono, 96 kbps, normalised to -20 LUFS (2.5 MB). It is the full song: the roll uses the opening and fades it. Suno plan used: not recorded; the owner to confirm. The game is free and non-commercial.

**Replaced (12 December 2026).** The owner delivered a new Suno take (2:41, stereo, 48 kHz, 146 kbps, about -10 LUFS), now the original at `assets/raw/sound/credits-song.mp3`; the first take is kept as `assets/raw/sound/credits-song-v1.mp3`. The game's copy drops the new take's 4.95 s of digital silence at the start (cut at 4.90 s, with a 20 ms fade in) and the second of silence at the end, and is processed as before: mono, 44.1 kHz, 96 kbps, normalised to -20 LUFS (two-pass loudnorm, peak -6.2 dBFS). It runs 2:36 (1.9 MB), still longer than the 2½-minute bulletin, so the fade under the advert and the alerts' cuts work unchanged. Title and lyrics are assumed unchanged; the owner to confirm.

## Ending voice clips (phase 6b)

**Status: delivered (10 December 2026).** Exactly one ElevenLabs Multilingual v2 take per clip; no alternatives. Raw mono, 44.1 kHz, 16-bit WAVs and exact transcripts are in `assets/raw/sound/`; shipped mono, 44.1 kHz, 56 kbps MP3s are in `public/sound/`, matching the existing voice pack. Generation IDs are in `CREDITS.txt`; measured levels are in `manifest.json`. No game code or sound wiring changed.

- **`voicemail-contact` — 9.1914 s.** Quinn - Comforting & Approachable (`wDfT0ggsNp2Lh21D10SV`), a soft, androgynous library voice, distinct from Ellery and Penelope. Stability 0.90, style 0, similarity 0.75, speaker boost off, speed 1.08. Exact words:
  > "It's me. I can't talk long. Whatever they send you this morning, it isn't true. I'm still here. Don't call this number back."
- **`operator-not-connected` — 9.0000 s total, including both ring tones.** Existing operator Penelope - Smooth & Sophisticated RP (`d4qSO7iUHJlgeOqVMeIf`). Stability 0.92, style 0, similarity 0.85, speaker boost on, speed 1.0. Exact words, after `(Two ring tones.)`:
  > "The number you have called is not connected. Please check the number and try again."

**Processing.** Both use roughly 300–3400 Hz phone-band filtering and recorded-line saturation, with non-word noise suppressed between sentences. The voicemail has faint synthesized room tone and 0.3 s before and after; its -22.79 LUFS matches `voicemail-ellery`. The operator has faint synthesized line hiss throughout, two original 0.4 s bursts at 412 Hz separated by 0.25 s, then a pause; speech begins at 4.4 s. The final -16.06 LUFS is within 0.02 LU of `operator-new-message` (-16.04). The ring tones imitate no real network recording.

**Deviation from the brief.** Generated through the connected ElevenLabs plugin after the environment API key was unavailable, using the requested voices and settings; no other TTS service was used. The voicemail is 9.19 s rather than exactly 9 s; the operator is 9 s including rings. Source words are unchanged.
