# Roadmap

How Aptitude Pending gets from a Day 1 prototype to a finished one-evening game in five stages, using as few prompts from the owner as possible. The story lives in [`story-bible.md`](story-bible.md). Standing working rules live in [`../CLAUDE.md`](../CLAUDE.md).

## How to drive it

Each phase is one prompt:

> **"Do phase N and merge."**

Claude reads this file, the story bible and `CLAUDE.md`, then:

1. builds the phase;
2. tests it, including a scripted playthrough with screenshots;
3. opens a PR and merges it;
4. reports what changed and anything to check.

Questions come all at once, only when a decision really belongs to the owner.

## Phases

| # | Phase | Owner effort | Done when |
|---|---|---|---|
| 0 | Roadmap, story bible, CLAUDE.md, image prompts | ✅ | Merged |
| 1 | **Owner reviews the story bible** (laptop recommended). Reply with changes or "approved". | ✅ Approved | Bible approved |
| 2 | **Day 1 polish** (detail below) | ✅ PR #4 | Merged and deployed |
| 3 | **Assets**: paste the prompts from `asset-prompts.md` into ChatGPT, then attach the images in chat or drop them in `assets/raw/` | ✅ Portraits and sound pack done (PR #12) | Images sliced, compressed and wired in |
| 4 | **Day framework + Day 2**: multi-day save, allocation board, timetable, messages | ✅ Prototype 09 (location photos added) | Day 2 playable end to end |
| 4b | **One-evening restructure**: days become stages played in one sitting; the moving Intake 15 departure in the sidebar; time away noted; the next-morning epilogue; photos as attachments; one sting per stage; Stage 2 messages quote the Item 01 record (detail in `stage-2.md`) | ✅ Prototype 10 | Stage 2 follows Stage 1 straight away; epilogue tested |
| 4c | **Interface pass**: a credible, modern HR system — Inter, design tokens, bell and toasts, presence and 0347's move, approval tracker, header departure board, tracked changes, strikethroughs, chat, Sign here tags, attachment dialogs (detail in `ui.md`) | ✅ Prototype 11 | Merged |
| 4d | **Clarity pass** (playtest feedback: confusion felt as frustration, too much on screen, the departure read as the current time, allocation came too soon). Detail in `ui.md` ("Clarity first") and `opening-sequence.md` ("Prototype 12 changes"): the departure only in the header, labelled in words, each move struck through and announced on a card before the next stage; "Since your application" recaps; on phones a status row with **Details** (Withdraw stays visible); 0347's chip only at its meaningful moments; notifications read once seen; four ordinary items added and items renumbered (Haddad/Okonkwo becomes Item 03); one noticing note per stage; sound off by default (reversed in 4e); the footer removed (build stamp kept); tests check key strings rather than every sentence | ✅ Prototype 12 | Merged |
| 4e | **Sound**: the recorded sound pack replaces the synthesised hum, printer and tick; sound **on by default** from Start application, with one first-start toast and an "off" choice always respected; toasts, 0347's chip, typing, the approval stamp (after the hum cuts to silence) and the departure card each have a sound (detail in `sound.md`) | ✅ Prototype 13 | Merged |
| 5 | **Stage 3**: audit records, prediction matrices, 0402's unapplied tile, its sting (detail in `stage-3.md`) | ✅ Prototype 14 | Merged |
| 5b | **Review polish** (outside review of prototype 14): one fixed Intake 14 departure time everywhere; the audit's rows follow the offer outcome; messages cannot be skipped while someone is typing; Auto-allocate says it replaces placements; the Stage 2 comparison leads with the overruled placement and tells *Changed* from *Filled by criterion*; 0402's closed record points at *Could not be applied*; Stage 3 ends on 0347's message with a temporary build note | ✅ Prototype 15 | Merged |
| 6 | **Stage 4**: departure brought forward sharply, voicemail (audio + transcript), the two routine tasks. Sound: `phone-buzz` when the voicemail arrives; `voicemail-mix` in a native audio player with the transcript always visible, playable even if game sound is off (see `sound.md`) | One prompt (voice file already in the sound pack) | Merged |
| 7 | **Stage 5 + endings**: final allocation, the five endings, and their epilogue lines. The Unapplied ending carries the game's only glitch: a frozen progress bar and a spinner that never resolves (~2 s; static under reduced motion), then *"Response could not be applied."* (see `ui.md`). Sound: `coach-idle-loop` fades in and rises through Stage 5, by the player's steps (see `sound.md`) | One prompt | All endings and epilogues reachable and tested |
| 8 | **Hidden layer + referral link** | One prompt | Clue chain and referral tested |
| 9 | **Playtest kit + itch.io build**: observation sheet, questions, zip for itch.io | One prompt | Kit in `docs/`, zip attached to a release |

About 8 prompts plus one review and one asset session in total.

## Phase 2 detail: Day 1 polish

1. **Hook.** The posting adds *"Re-advertised (4th time) · Previous appointees: 0291, 0347, 0402"* and *"Closing tonight, 23:59 (your time)"*.
2. **Faces.** A portrait slot for each named applicant: ranking rows, both receipts, Ellery's example comment.
   - Until real photos arrive, use generated SVG silhouettes, each varied by person.
   - Excluded people are shown outlined and faded.
3. **Signed declaration.** A signature pad on About you, with a typed-name alternative for keyboard users. The signature reappears as *"Approved by"* on Item 01's receipt and on the ranking confirmation.
4. **Ellery.** A circle drawn on Item 04's grid around one figure, with *"it's us"*. It is included in the grid's text description.
5. **Sound.** A procedural Web Audio module (no files):
   - an office hum;
   - a printer sound on "applied";
   - a tick on new feed entries.
   - A header toggle controls it. It turns on with "Start application" and the player's choice is remembered.
6. **Cliffhanger endings** (since prototype 10: *"Assignment 2 begins now"*) in place of "End of this prototype opening". Use the Day 1 wording in the story bible, plus a small *"Day 2 is not yet available in this build."*
7. **Trim.** Feed and receipt wording about 30% shorter. Same facts, fewer words.
8. **Build stamp** in the footer: *Prototype 08 · {commit}*.
9. **Hidden layer seed.** The page-source comment and one console line from Ellery.

The allocation board moves to Day 2, where it is the main mechanic.

## Sub-agents: when they help

**Not yet.** Every phase so far changes the same core files (`src/main.ts`, `src/state.ts`, `src/content.ts`). Parallel agents would collide, and each one starts cold, which costs more than it saves. Stages 3–5 also depend on the framework Phase 4 creates.

**From Phase 5 on, they can help.** Each stage is its own module (`src/stages/stageN.ts`) with a shared state interface, so two stages can be built in parallel. Each agent works in its own worktree, and one merge pass integrates them. Good candidates:

- Stages 3 and 4 together.
- The hidden layer, alongside Stage 5.
- Asset processing, alongside any phase.

## Assets

| Asset | Tool | Why |
|---|---|---|
| ~32 applicant portraits | **ChatGPT image generation** (current model) | Follows detailed instructions and keeps a set consistent. Ask for contact sheets; Claude slices them. |
| 3 location photos (Stage 2+, shown as attachments) | ChatGPT, or **Midjourney** if available | Midjourney tends to do moodier photography. |
| Faded "outline" portrait variants | Generated in code (CSS/SVG filters) | Cheaper and consistent; no extra images needed. |
| Sound pack: hum, print, tick, stamp, notice, joined, typing, flap (wired in, prototype 13); phone buzz, coach idle (phases 6–7) | **ElevenLabs** Sound Effects | ✅ Done (PR #12). MP3s in `public/sound/`, masters and credits in `assets/raw/sound/`. See `sound.md`. |
| Stage 4 voicemail (~25 s, with operator and a faint boarding announcement) | **ElevenLabs** text-to-speech | ✅ Done (PR #12): `voicemail-mix`, with its stems and transcript. Wired in phase 6. |

Prompts are in [`asset-prompts.md`](asset-prompts.md).

## Which AI for what

| Task | Use | Settings |
|---|---|---|
| Story, systems, code, tests, merges | **Claude Code, Opus 5.5** | High effort for Phases 4 and 7. Default effort otherwise. Auto-accept or auto permission mode so it runs unattended. |
| Copy tweaks, small fixes | Claude Code, **Sonnet 5.5** or `/fast` | Default effort. |
| Images | **ChatGPT** (Midjourney for moody photography) | See `asset-prompts.md`. |
| Voice | **ElevenLabs** | Calm, tired, mid-30s voice, slight room tone. |
| Outside critique of the bible or a build | **ChatGPT or Gemini** | Paste the bible and ask: "Be harsh. Top 5 problems for player enjoyment, ranked." |
| Whether it's fun | **People** | Five uncoached players per milestone (Phase 9 kit). |
