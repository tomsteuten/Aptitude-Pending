# Handover: phase 6b, the ending (10 December 2026)

For the session that builds phase 6b. Start it with: *"Do phase 6b of docs/v2-plan.md and merge."* Read this file first, then `CLAUDE.md`, `docs/v2-plan.md` and the **"Chosen: D, then F"** section of [`ending-options.md`](ending-options.md#chosen-d-then-f-owner-10-december-2026), which holds the wording, the variants by ending, the sound brief and the build list (section 8).

## Where things stand

- Phases 1–6 are merged and deployed (0.37.0, save `v34`). Phase 6 is in [`v2-plan.md`](v2-plan.md#decided-in-phase-6-owner-10-december-2026).
- The owner chose the ending **D, then F**: after Ellery's line on the next morning comes a data incident notice that lists what the player typed, then a voicemail "from" the contact in a voice that isn't theirs, then one call that doesn't connect, then the outages rolling as credits under an original song, then *Intake 16 applications are now open.* in silence.
- **The song is in the repository**: `public/sound/credits-song.mp3` (3:30, mono, 96 kbps, -20 LUFS, 2.5 MB). The original is in `assets/raw/sound/`. Details are in [`asset-prompts.md`](asset-prompts.md#ending-song-phase-6b).
- **The two voice clips may not be.** Codex was asked to make them (`voicemail-contact` and `operator-not-connected`, ElevenLabs; brief in `ending-options.md` §6) and push them to `main`, but it was having trouble. See *Step 1*.
- Wording already approved by the owner: everything in "Chosen: D, then F". Under hard rule 1 it still needs to move into `docs/stage-4.md` (and `docs/sound.md`, and the bible's *Left open for good*) in a docs-only commit before the code.

## Step 1: check for the voice clips (do this first, and say what you found)

Look for these four files on `main`:

- `assets/raw/sound/voicemail-contact.wav` and `public/sound/voicemail-contact.mp3`
- `assets/raw/sound/operator-not-connected.wav` and `public/sound/operator-not-connected.mp3`

**If any are missing, tell the owner at the start, in one line**, then carry on: the ending does not wait for them. Build it so the clips can be dropped in later **with no code change**:

- Wire both sounds by these exact file names. A missing file must fail silently: `src/sound.ts`'s `load()` already turns a failed fetch into `null` and plays nothing. Check that this holds for any new player you add.
- Never carry information by the clips alone (hard rule 4). The voicemail's transcript is always visible, and the operator's words are shown. With the clips missing, the ending reads complete.
- Don't hard-code the clips' lengths. Show the voicemail's length from the file's metadata when it loads (as Stage 3's voicemail does, `preload="metadata"`), and don't show a length when the file is missing. Time the call's *"Calling {contact}…"* step to the file's real length, with a fixed fallback (about 3 s of rings) when there's no file or sound is off.
- Tests must not need the files. Test the words, the button, the order and the fallbacks. If you test the audio, stub it as `tests/sound.spec.ts` does.
- In the final report, under *"Still to come"*, say which files are missing and exactly what adding them takes: the four files at those paths, plus their entries in `assets/raw/sound/manifest.json` and `CREDITS.txt`, as briefed in `ending-options.md` §6. Note there that nothing else changes. Also update the *"Ending voice clips (phase 6b)"* status line in `asset-prompts.md`.

If both clips are present, listen to neither: you can't. Check their durations with `ffprobe`, check that the transcripts in `assets/raw/sound/*-transcript.txt` match the wording in `ending-options.md`, and report any difference.

## Step 2: build it

The build list is section 8 of the chosen ending. Notes from this session:

- **Order on the next morning:** existing content (the departure line, Candidate 0419, the Item 03 person's message, Ellery's line), then the notice (07:40), the voicemail (07:52), **[Call {contact}]**, the operator's line, the banner, the roll, the last line, then *View your application*, *Start a new application* and the playtest box (`src/stages/epilogue.ts`, which also holds the phase 5 *Send this to Tom* box).
- **Sound:**
  - Don't add the three new files to `src/sound.ts`'s `preload()`. The song is 2.5 MB: fetch it only when the roll starts, and the voice clips only on the next morning.
  - The *Call* press is the player's gesture that lets the song start.
  - Sound off means silence everywhere, and the roll still plays.
  - The coach idle and the hum are already silent here.
- **The roll:**
  - **Skip credits** and Esc skip it.
  - Under reduced motion it's a still list.
  - After a reload, show the finished state (a still roll with *Play credits again*, and the last line).
  - It must fit 390×844 with no sideways scroll.
- **Variants:** the table in §5. Unapplied lists all 30 as *remained*. A withdrawal on About you has no contact (*Unknown number*, **[Call back]**, *None given*).
- **Escape** the contact's name and relationship everywhere (hard rule 5).
- **Save:** new events `called` and `credits`, so save `v35` and `aptitude-pending:v35`, with `restore()` validating them. Update the test files' `key` constants, as phase 5 did.
- **Switch:** `?t=credits` (next morning, call made, roll ready). Add it to `CLAUDE.md`'s switch list and `docs/stage-4.md`.
- **Summary:** `src/summary.ts` should name any new screen, and should never include the contact's name (it already doesn't).
- **Version:** `package.json` (and `package-lock.json`'s two version lines) to **1.0.0**, if the owner agrees it's 1.0. Otherwise 0.38.0, and say why in the report.

## Step 3: validate and merge

Follow hard rule 3 in `CLAUDE.md`: build, the full suite, and a scripted playthrough with screenshots at 1280 and 390 that you look at. Then open the PR, merge it into `main` and check that the "Deploy to GitHub Pages" run starts.

The final report covers:
- what changed, in plain words;
- what was left out and why;
- the validation;
- phone links: `?t=credits`, `?t=truth&ending=unapplied` then Continue, and `?t=truth&ending=withdraw-application&at=avail` then Continue;
- **"Still to come"**, the voice clips' status;
- the next prompt.
