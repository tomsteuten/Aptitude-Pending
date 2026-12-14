# Progress — town edition

Newest first. Read SPEC.md and PLAN.md first.

## 2026-12-14
- M6: systems tests (`tests/town/systems.spec.ts`): keyboard and WASD walking, walls, tapping to walk, real Places walks, broken saves, reload, phone 390×844 layout and target sizes, axe on title/town/phone/About you/places/conversation/truth/morning/news, Where am I?, frame cost, own-origin network and a clean console.
  - Fixes found by those tests: a quick key tap made mid-step was lost (now queued); the sound button had no name before the game started; the Phone button's name didn't match its label once messages were unread; the news section headings were below contrast; the town page had no favicon (two 404s in the console).
- M3–M5: Acts 2–4, the four endings (plus withdrawals), the truth by Item 07's delivery and the morning (notice, voicemail, call, *Northgate Today*). Journey tests in `act2`, `act3` and `endings` specs. Fixed: the written response was escaped twice on the outcome screen; conversations opened behind the phone.
- M1–M2: the town (60×42 tiles), movement, lighting, the phone portal and Act 1 end to end.
- M0: spec, plan and wording written.
