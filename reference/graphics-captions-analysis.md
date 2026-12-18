# Graphics & captions analysis — "In This Town" references

Evidence base: ffprobe/ffmpeg scene detection + extracted frames from the
3 unique user-supplied references (`images/`), plus Nyxora's delivered
examples in `~/workspace/your_files/in-this-town-*/`.

## Measured video specs

| Reference | Resolution | FPS | Duration | Scene cuts >0.4 | Cuts >0.3 | Mean shot (at >0.4) |
|---|---|---|---|---|---|---|
| Secrets Turn To MICE | 480×854 | 30 | 99.86 s | 40 | 63 | ~2.5 s |
| BREATHING is dangerous | 480×854 | 30 | 7.05 s | 6 | 6 | ~1.2 s |
| You Forget Everything When You Turn 12 | 720×1280 | 30 | 49.02 s | 29 | 32 | ~1.7 s |

Delivered Nyxora examples probed: Christmas 720×1280/30 fps/44.8 s,
Curse (GL) 720×1280/24 fps/80.0 s and 1080×1920 master, Doomsday
720×1280/30/43.4 s, Hacker 720×1280 + 1080×1920/80.0 s, Homie
720×1280/53.9 s, Lesbians/Femboys 720×1280/55.4 s. So delivered work is
already at/above reference resolution; references themselves are only
480×854–720×1280 — **do not upscale-copy their softness**; Nyxora has
explicitly rejected low-detail/low-resolution renders (1080×1920 master
where the engine allows, detailed graphics, preview/storyboard check).

## Cut pace & framing (from frames + cut counts)

- **A cut every ~1.2–2.5 s**, locked to narration sentences/beats.
  Establishing wide (tiny avatars, whole street) → medium roll-call gag →
  close-up reaction → wide public test. Camera is mostly static per shot;
  motion comes from character animation and cuts, not camera moves.
- Hero frequently **fills the frame / cropped at torso** in emotional
  beats; town gags are wider with 3+ characters. Vertical 9:16 is used
  for height gags (giant mouse, tall monster, fading mailman).
- Lighting is bright, flat, saturated daytime (blue sky, green ground,
  primary-colour houses) even for horror variants; night/blizzard scenes
  keep characters brightly lit. No cinematic dark grade — phone-first
  readability wins.
- Environments are simple blocky sets: spherical trees, flat roads,
  basic houses/classroom/bedroom. Detail budget goes to characters and
  the one rule-prop (cake with 12 candles, giant mouse, sleep pod).
- Completely 3D classic blocky avatars in all frames — no 2D cutouts,
  no flat illustration. (Nyxora standing requirement.)

## Captions — three systems observed (pick one per video, never mix)

1. **Secrets/MICE style**: upper-third/centre, white bold sans, thick
   black outline, sentence case with **ONE WORD IN CAPS** for emphasis
   ("in this TOWN", "tells me EVERYTHING", "a MOUSE since"). 2–4 words
   per card.
2. **BREATHING style**: lower-third, white bold with black outline,
   ALL-CAPS short cards, **key word in red** ("DISAPPEAR", "THE
   MAILMAN", "EVEN I'M"); opening card also carries a small "Don't
   Breathe" title text. Red = danger word.
3. **Forget-12 style**: lower-third, white/yellow bold with black
   outline, ALL-CAPS, **highlight word in yellow** ("YOU FORGET",
   "KNEW MY NAME", "I'LL TEACH YOU"). Largest type of the three.

Common rules across all three:
- **Word-by-word / short-phrase pop-in synced to narration**, never a
  full sentence block, never auto-caption style at the very bottom edge.
- Thick outline/shadow so text survives bright backgrounds.
- Exactly one emphasis treatment per card (caps OR colour), on the
  rule/payoff word.
- Caption zone must avoid the Shorts UI (right rail, bottom title area):
  upper-third or lower-third-but-raised both work; centre-lower is the
  safest default for Nyxora's engine.
- Timing accuracy is a standing Nyxora requirement: record narration
  sentence-by-sentence, measure clips, lock caption words and scene cuts
  to those timings. Fish Audio word times are spread inside each measured
  line until ElevenLabs Forced Alignment is enabled on the key.

## Practical spec for the skill

- Master 1080×1920 where engine allows; deliver 720×1280 as the
  posting copy. 24–30 fps is fine (refs 30, delivered 24–30).
- Shot length target 1.5–2.5 s, cut on narration beat; establishing
  wide ≤2 s before first gag.
- Saturated flat lighting; hero signature colour constant; crowd uniform.
- Captions: bold sans, white + black outline, one yellow (or red for
  horror) highlight word, 2–4 words/card, raised lower-third.
- Always produce a preview/storyboard contact sheet (like `images/`)
  before the full render so quality can be checked cheaply — this VM has
  no GPU and full renders are slow.
