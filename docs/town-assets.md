# Northgate polish assets

15 December 2026. No third-party assets or new image/audio downloads were added.

| Asset | Source | Licence / rights |
|---|---|---|
| Coach pixel sprite (both orientations, lit/unlit) | Original rectangle artwork in `town/src/sprites.ts`, `coach()` | New artwork created for this repository; artwork output dedicated under CC0 1.0. |
| Roof skylights, masonry, sills, shop canopies and entrances | Original Canvas pixel artwork in `town/src/render.ts`, `roof()` and `facade()` | New artwork output: CC0 1.0. |
| Wet asphalt and drizzle | Original deterministic Canvas drawing in `town/src/render.ts` | New artwork output: CC0 1.0. |
| Footstep and door latch sounds | Original filtered noise and envelope synthesis in `town/src/sound.ts`, `foley()` | New audio output: CC0 1.0. |
| Existing residents and portraits, location attachments, recorded sound pack | Existing project assets; unchanged | Existing provenance in `docs/asset-prompts.md`, `docs/sound.md` and `assets/raw/sound/CREDITS.txt`. No new faces. |

CC0 1.0: https://creativecommons.org/publicdomain/zero/1.0/ . This dedication covers the new artwork and synthesized sound output listed above, not the existing recordings, fonts, portraits or entire application source. The canvas sprites are cached at native pixel resolution; there are no new shipped raster image files to process. Screenshot evidence is exported as WebP in `docs/evidence/`; full-resolution PNGs remain local under `artifacts/`.
