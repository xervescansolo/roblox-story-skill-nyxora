# Facial Reactions — Engine Face Pack Guide

All counts verified from the engine files in this skill (2026-12-18). Acting in
"In This Town" Shorts comes from swapping faces on blocky heads — eyes **and**
mouth change together, big and readable at phone size.

## What's actually in the pack

| Piece | Count | Source |
|---|---|---|
| Named faces (renderer-ready) | **47** | `engine/faces/pack.json` — neutral, smile, smirk, frown, sad, angry, determined, oh, talk, scream, shout, scared, freezing, cry, glasses, happy, sleep, grin, cute, wink, love, cool, worried, teeth, dizzy, epic, laugh, squint, bored, cat, tongue, stare, star, spiral, fang, lash, buck, shy, sharp, fangs, xd, shock, sweat, tear, shine, mad, blank |
| Eye pieces | **90** | `engine/faces/catalog.json` (`eyes-*.png`), mood-tagged |
| Mouth pieces | **84** | `engine/faces/catalog.json` (`mouth-*.png`), mood-tagged |
| Decals | **7** | Angry, Blush, Bruise, CartoonyTearDro, Normal, TearDrop, TearDrops |
| Talk mouth sets | 5 moods × 4 | calm / happy / sad (+ angry/scared via pairing rules) |
| Face identities | **54** | 6 hand-tuned (classic, brow, sleepy, cute, sharp, wide) + 48 generated (eye theme × mouth style) in `engine/lib/blocky/facepair.js` + `identities-gen.js` |
| Drawn/ink sheet faces | 37 names | `engine/lib/blocky/faces.js`: 17 drawn + 24 ink (4 overlap) on an 8×5 sheet; aliases panic→scared, surprised→shocked, unimpressed→sleepy, relieved→content, glasses→nerd, brace→squeeze |

Pack credit (from `pack.json`): "Narrow Animation Face Pack, made for the owner
by a friend (used with permission)". The full machine-readable list — named
faces, every eye/mouth/decal piece, plus 30 verified marketplace classic faces
and 120 marketplace face accessories for reference — is in
`../clothing/faces.csv` (378 rows).

**Identity rule (most important):** each character keeps ONE face identity for
the whole video — same eyes/brows/mouth style in every shot. The story asks for
an emotion (`"face": "angry"`); the engine draws *that character's own* angry
face. Big moments (shock / scream / laugh / cry) deliberately break identity
and use the pack's loudest faces for everyone: `Scared+yell`,
`AngryEyesBEST+yellteeth`, `DefaultHappyFaceEyes+happyyellingteeth`,
`sadsquint+yellingsad+TearDrops`.

Custom pairs are allowed as `"Eyes+mouth"` or `"Eyes+mouth+decal"`
(e.g. `Scared+Oooh+TearDrop`), but mouth mood must suit eye mood (happy eyes
never with a crying mouth — `PAIR_OK` in `facepair.js`); eyes-only specs get a
plain mouth of the eyes' own mood. A face blinks with its own eyes' blink (an
angry face blinks angry) and talks with mouths of its own mood.

## When to use each expression category

- **Calm / baseline** — `neutral`, `talk`, `blank`, `glasses`, `squint`,
  `determined`: narration beats, listening, "normal town" establishing shots.
  `determined` = hero deciding; `squint` = suspicion/reading a sign.
- **Happy** — `smile` (resting friendly), `happy`/`grin` (good news),
  `laugh`/`epic`/`xd`/`star`/`shine` (big win, punchline — loud versions),
  `cat`/`cute`/`lash` (sweet/pleading, little sister energy).
- **Smug** — `smirk`, `cool`, `wink`, `tongue`: villain/rich kid/bully
  superiority, hero's comeback line, "I told you so".
- **Sad** — `frown` (disappointed), `sad` (hurt), `cry`/`tear` (full
  breakdown, loud), `shy` (embarrassed, looking down).
- **Angry** — `angry`/`mad` (confrontation), `teeth`/`sharp`/`fang`/`fangs`
  (menacing, villain reveal), `shout` (loud version — yelling the line).
- **Shock / scared** — `oh` (small realization), `shock`/`scared`/`stare`
  (twist lands), `scream` (loud version), `freezing` (caught/frozen, curse
  moments), `sweat`/`worried` (nervous anticipation before the twist).
- **Love** — `love`, `cute`, `lash`, `wink` + Blush decal: crush, gratitude,
  mom/grandma warmth.
- **Crazy / dizzy** — `dizzy`, `spiral`, `buck`, `xd`: bonk on the head,
  potion/curse effects, silly montage.
- **Sleepy / bored** — `sleep`, `bored`: night scenes, boring class/job,
  deadpan unimpressed reaction (comedy contrast after chaos).

## Reaction timing rules

1. **Cut ON the reaction.** The face change lands on the exact narration word
   that causes it (the reveal word, the name, the number) — not before, not a
   beat late. Lock it to measured narration timing like captions.
2. **Hold the reaction.** A reaction face stays ≥ 0.4–0.7 s (roughly 12–20
   frames at 30 fps) so it reads on a phone; big faces (scream/laugh/cry)
   hold ≥ 0.8 s. Never flash a face for 1–3 frames except a deliberate blink.
3. **One emotion change per beat.** Neutral → shock → sad across three lines is
   acting; changing every word is noise. If a line has two turns, change on
   the turn word only.
4. **React in the listener, not just the speaker.** When A delivers the twist,
   cut to B's reaction face while A's line finishes (or right on its last
   word), then hold B before B replies.
5. **Escalate, don't repeat.** worried → scared → scream across a build-up;
   smile → grin → laugh across a payoff. Same face three beats in a row reads
   as a frozen render — vary intensity or add a decal (TearDrop, Blush, Angry).
6. **Talk mouths match mood.** Happy lines talk with happy mouths, angry lines
   with angry mouths (engine does this via `talkFor`); don't put a cheerful
   talk cycle under a sad line.
7. **Blink naturally, not metronomically.** Blink on cuts and at line ends;
   no timed blink loop, and never blink during the held peak of a big reaction.
8. **End on the strongest face.** Final frame / loop point = the biggest
   reaction of the video (shock, laugh, cry, smirk) held to the last frame —
   it's the thumbnail moment and the rewatch hook.
9. **Keep identity, swap emotion.** Same character = same identity all video
   (see above); only the named big-moment faces override it, briefly.
