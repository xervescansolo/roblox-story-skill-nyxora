# Background music (audio/bgm) + sound effects (../sfx)

**Licensed/original BGM only.** Never download copyrighted/trending music.
All `original-*-loop.mp3` tracks are pure-synth procedural loops written for
this skill (no samples, no copyrighted melodies) — free to use in your
videos, no attribution needed. Regenerate/extend them with
`python3 generate-bgm.py` (needs ffmpeg).

## Tracks (14 total)

| File | Length | Mood / use-case | License |
|---|---|---|---|
| `bg.mp3` | 149.7 s | Default engine bed, any story | MIT © Mr omi (LICENSE-bg.mp3.txt) |
| `original-town-loop.mp3` | 48 s | Cheerful everyday town | Original, free to use |
| `original-calm-loop.mp3` | 48 s | Night / calm / gentle | Original, free to use |
| `original-bouncy-loop.mp3` | 42 s | Comedy / silly beats | Original, free to use |
| `original-alpha-loop.mp3` | 48 s | Alpha/sigma, dark confident minor groove + bass pulse | Original, free to use |
| `original-suspense-loop.mp3` | 48 s | Suspense/mystery, sparse long-decay | Original, free to use |
| `original-christmas-loop.mp3` | 48 s | Christmas/holiday, bell arpeggios | Original, free to use |
| `original-school-comedy-loop.mp3` | 42 s | School/comedy, staccato | Original, free to use |
| `original-sad-loop.mp3` | 54 s | Sad/emotional, slow pure sine | Original, free to use |
| `original-victory-loop.mp3` | 42 s | Victory/celebration, bright ascending | Original, free to use |
| `original-horror-loop.mp3` | 54 s | Horror/scary, detuned sparse | Original, free to use |
| `original-romance-loop.mp3` | 48 s | Romance/cute, warm triangle | Original, free to use |
| `original-chase-loop.mp3` | 42 s | Chase/action, driving bass pulse | Original, free to use |
| `original-rich-loop.mp3` | 48 s | Rich/luxury, maj7 bell sparkle | Original, free to use |

## Rotation rule (important)

Pick BGM by **story mood** (table above) and **never reuse the same track
two videos in a row** — rotate so consecutive Shorts sound different, just
like the town/places change every story. Alpha/sigma story → alpha loop;
Christmas → christmas loop; scary → horror/suspense; sad twist → sad loop;
rich/money → rich loop; chase/escape → chase loop; school comedy →
school-comedy/bouncy; romance/cute → romance; win/celebration → victory;
everyday town → town loop or bg.mp3; night/calm → calm loop.

## Using a track in a video

Loops are also copied into `engine/audio/`, so `story.json` (engine-relative)
can point straight at them:

```json
"music": "audio/original-alpha-loop.mp3",
"musicVolume": 0.12,
"sound": { "bed": "none", "music": -14 }
```

Keep volume ~0.12 / −14 dB under the voice. No music:
`"music": null` and `"sound": { "bed": "none", "music": false }`.

## Sound effects (../sfx)

`pop.wav`, `whoosh-1/2/3.wav`, `hit.wav`, `ting.wav`, `click.wav`,
`snap.wav`, `break.wav`, `camera.wav`, `drop.wav` — engine mixes SFX
automatically from each shot's `does`; a shot can request one with
`"sfx": "hit"`. One sound per thing that appears, whoosh only on a change
of place, never louder than the voice. `"sfx": false` turns them off.
