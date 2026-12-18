---
name: in-this-town-roblox-shorts
description: Use when someone asks to make an "In This Town" Roblox-style story Short (town-rule story, e.g. "In this town, everyone X except you"), a blocky classic-avatar 3D story video for YouTube Shorts / TikTok / Reels, or to voice, preview, fix or re-render one. Works with ANY AI agent that can run shell commands and edit files (Muse, Codex, ChatGPT with a workspace, Cursor, Gemini CLI, other). Bundles a complete three.js renderer (engine/), Fish Audio voice tooling (voicegen/), licensed + original BGM/SFX (audio/), reference material (reference/, clothing/, facial-reactions/) and examples (examples/). No Roblox Studio, no Blender, no marketplace skills needed.
---
## Step 0 — Auto-install (do this first)

If `audio/bgm/*.mp3`, `engine/faces/`, `engine/outfits/` or `engine/audio/sfx-kit/` are missing (a plain GitHub clone has code+docs only), run `python3 install.py` in this folder first. It downloads the full package zip (14 BGMs, SFX, faces, outfits, reference/example videos) from the GitHub Releases of xervescansolo/roblox-story-skill-nyxora and extracts it here. Never render with missing assets. Then run `node setup.mjs` in `engine/`, ask the user for their own Fish Audio API key in `.env` (never in chat), and continue below.


# In This Town — Roblox Shorts (portable skill, engine v3.8)

A vertical story Short in a blocky 3D game world: classic blocky avatars with
pixel faces that lip-sync, a town that is different every time, people walking
and cars driving, word-by-word captions locked to the narration, a kid's
voice, music and sound effects. Everything is drawn in code by the three.js
engine in `engine/`. The user needs no Roblox Studio, no Blender, no coding.

**This skill is agent-agnostic.** Nothing here depends on Muse, Codex, or any
one product. If you can run `node`, edit JSON, and look at images, you can run
the whole pipeline. Human setup/install instructions are in `README.md`.

The user makes choices (script, voice, look). You run every command and write
every file. Explain in plain words; never show code unless asked. **Never ask
the user to paste an API key into the chat** — keys go in a local `.env` file
(see `.env.example` and `voicegen/README.md`).

## Folder map

```
in-this-town-roblox-shorts-skill/
  SKILL.md                  this file — the agent workflow + hard rules
  README.md                 human install guide (Muse / Codex / ChatGPT / generic)
  .env.example              FISH_AUDIO_API_KEY=your_key_here (copy to .env, never commit .env)
  engine/                   the v3.8 three.js renderer — THE working directory for renders
    render.mjs              check | stills | video | preview | history
    voice.mjs               check | voices | sample | make | chunks | import
    plan-scene.mjs          story.json -> scenes/story.js (the engine plays the plan)
    setup.mjs               one-time: npm install + browser + test picture
    package.json            three, puppeteer, ffmpeg-static, msedge-tts (npm install works)
    story.json              bundled example story (balloons) — replace per video, keep a copy
    scenes/  custom/        example scenes + custom thing/screen/place components
    lib/blocky/             characters, classic outfits, faces, worlds, camera, captions
    faces/ outfits/ hair/   classic avatar assets (pixel faces, clothing, hair)
    kits/ textures/ vehicles/ fonts/ audio/   3D kits, sky/tree textures, cars, fonts, bg.mp3 + sfx
    docs/                   playbook.md, look.md, town-story.md, api.md, script.md, examples.md …
    DIRECTING.md            shot-directing reference
  voicegen/                 voice docs + wrapper (real script is engine/voice.mjs)
  audio/
    bgm/                    bg.mp3 (licensed) + 13 original procedural loops by mood (see audio/bgm/README.md)
    sfx/                    pop / whoosh / hit / ting … .wav effects
  reference/                reference videos + images — match this exact style/formula
    videos/  images/
  clothing/                 classic clothing catalog reference (see its README/index)
    shirts/ pants/ t-shirts/ hats/     ~500 reference entries each — DESIGN REFERENCE ONLY
  facial-reactions/         classic face / reaction reference
  examples/                 story.example.json, story-plan.example.json,
                            posting-assets-example.md, example .mp4(s)
```

Paths that must stay consistent: run `voice.mjs`, `plan-scene.mjs` and
`render.mjs` **from inside `engine/`** (they resolve `story.json`, `voice/`,
`out/`, `stills/`, `scenes/` relative to `engine/`). `voicegen/` is
documentation + a thin wrapper only; do not move `engine/voice.mjs`.

## Hard rules (read first, they do not bend)

1. **Completely 3D, classic blocky avatars.** Every character is a classic
   blocky avatar built from classic shirts / pants / t-shirts / faces / hair /
   hats. Never flat 2D, never modern layered/R15-style avatars, never an image
   generator or another 3D program (no Blender). Only `engine/render.mjs`
   makes pictures and video. If the render fails, report the exact error —
   a picture from another tool is never acceptable.
2. **Match the reference.** Before planning, look at `reference/videos/` and
   `reference/images/`: same framing, caption style, pacing, town look.
   `clothing/` (shirts/pants/t-shirts/hats, ~500 each) and
   `facial-reactions/` are the design catalog for outfits and expressions —
   pick classic styles from there, then build them procedurally in the engine.
3. **Detailed graphics.** Master render is **1080×1920**. A 720×1280 draft
   (`--res 720`) or `--draft` is only a preview/fast option the user agrees
   to; never deliver a low-detail/low-resolution render as the final without
   saying so. Show a stills sheet / storyboard for a quality check before the
   long render.
4. **Subtitles accurate to narration timing.** Record narration
   **sentence-by-sentence** (one beat = one sentence/phrase), **measure each
   clip**, and lock scene cuts and caption words to those measured timings
   (`voice/timing.json`). Never guess timings from word counts. Fish Audio
   gives no word times: word times are spread inside each *measured* line
   (exact per-word times only with an ElevenLabs key that has Forced
   Alignment — optional, see `voicegen/README.md`).
5. **Fish Audio is the preferred voice** (the "Roblox Rant" kid voice these
   Shorts are known for). ElevenLabs is optional. The free Edge voice
   (`--provider free`, msedge-tts) is the no-key fallback. Never use the
   computer's built-in OS voices.
6. **Exact render progress.** Report the **exact last percentage** the render
   printed (e.g. `rendering 62%`), never an approximate range. Relay the
   `ESTIMATE:` line when it appears. Check in at least every ~5 minutes on
   long steps; never go silent.
7. **One render at a time, ever.** Never start `render.mjs` while another is
   running (it waits on a lock — wait with it, never kill it, never start a
   second). A timed-out render is not broken: re-run the same command, it
   resumes from the last finished 10 seconds.
8. **Plan shots before scenes.** Every beat gets `place` + `shots` in
   `story.json` (see `engine/docs/playbook.md`). The render refuses without
   them. You write only `story.json`; never hand-edit `scenes/` or `lib/`.
9. **The user's own script is voiced word for word.** Only split it into
   lines; suggest at most 3 changes and make none without a yes.
10. **Every video is new:** new rule, names, cast, places, theme/seed. Never
    dodge a repeat-refusal by renaming a place.
11. **Nothing passes through anything** (no `CLIP` frames), nobody stuck or
    walking on the spot, captions never cover faces (bottom third is for
    captions). Safe for kids: no one hurt on screen, no swearing, no real
    brands/people on signs or in captions.
12. **Deliver posting assets with every finished Short, unasked:** thumbnail,
    copy-paste title, description, pinned comment, and YouTube tags
    **without hashtags, ≤500 characters total** (format:
    `examples/posting-assets-example.md`).

### Rights rules

- `clothing/` catalog IDs/names/images are **reference only** — do not
  redistribute catalog assets or claim them as yours. Build **original
  procedural outfits** in the classic style (colours, patterns, simple
  graphics drawn in code).
- Music: **licensed/original BGM only.** Use `audio/bgm/bg.mp3` (keep its
  license file), the 13 `original-*-loop.mp3` procedural loops (original to
  this skill), or music the user supplies and has rights to. Never download
  copyrighted/trending BGM.
- Voices: use only voices you have rights to use (your Fish/ElevenLabs
  account, the free Edge voices). API keys are the user's own, in `.env`,
  never committed, never pasted into chat.
- This is an unofficial fan-style format ("In This Town" town-rule stories);
  do not present videos as official Roblox content.

## Workflow

Steps in order. **STOP** = show the thing, ask, end your turn and wait.
If the user already gave a script/rule, skip to the step after it. If they
say "just make it", pick your top idea + default voice and stop only at the
stills check (step 6).

| # | Step | User gets | Stop? |
|---|---|---|---|
| 1 | Set up (first time) | "Ready" | no |
| 2 | Story ideas | 10 ideas, top 3 marked | **STOP: they pick** |
| 3 | Script | full script + length | **STOP: approve/edit** |
| 4 | Voice | one sample clip | **STOP: approve voice** |
| 5 | Story plan (`story.json`) | cast/places/moods in 5–8 lines | no |
| 6 | Stills / storyboard check | sheet of stills | **STOP: approve look** |
| 7 | Render 1080×1920 master | video file | **STOP: what to change?** |
| 8 | Posting assets | thumbnail, title, description, pinned comment, tags | deliver with video |

### 1. Set up (first time only)

Needs **Node.js 20+** (`engine/install/node.sh` / `node.ps1` installs it
per-user if missing). Then, inside `engine/`:

```bash
cd engine
node setup.mjs        # npm install (three, puppeteer+Chrome, ffmpeg, msedge-tts),
                      # ~400 MB first time, then one test picture -> READY
```

Run it in the foreground and wait (up to ~20 min); it is safe to re-run.
Plain `npm install` in `engine/` also works if you only need the packages.
Copy `../.env.example` to `engine/.env` (or the skill root `.env`) and have
the **user** fill in their own `FISH_AUDIO_API_KEY=` — open the file for
them, never ask for the key in chat. No key is fine: the free voice works.

### 2–3. Ideas and script

Town-rule method: `engine/docs/town-story.md` (+ finished examples in
`engine/docs/town-story-examples.md`); other shapes: `engine/docs/script.md`.
Default length 45 s unless the user says otherwise (15/30/45/60). Town
stories use `"look": "natural"` and `"kind": "town"` in `story.json`
(photo sky/trees, soft light, muted colour, one lowercase caption word low
in frame). Plan at least 2 different town spots. Show the script plainly
with title + word count; wait for approval.

### 4. Voice — sentence by sentence, measured, caption-locked

Write `engine/story.json` first (shape: `examples/story.example.json`), one
beat per sentence/phrase, every beat `"style": "town"`, no `"example"` /
`"seconds"` fields. Full details: `voicegen/README.md`.

```bash
cd engine
node voice.mjs check                       # which providers are ready (never prints keys)
node voice.mjs sample --text "<first two sentences>"
node voice.mjs make --pause 0.08           # Fish if key set, else ElevenLabs, else free
node mouth.mjs                             # after any re-voice (lip-sync)
```

`make` voices **each line separately**, measures every clip, and writes
`voice/voice.mp3`, `voice/timing.json` (line + word start/end — shots and
captions lock to this) and `voice/mouth.json`. Check the words-per-minute it
prints (target ≈240–270 for the default shape); adjust `--speed` 1.05–1.3
and re-run if off. Fish by hand (free Fish account, no API credit):
`node voice.mjs chunks` → user pastes ≤500-char pieces on fish.audio →
`node voice.mjs import --wait`. If a line's timing changes, re-run `make`
before rendering — stale timing is the #1 cause of wrong subtitles.

### 5. Story plan

Read `engine/docs/playbook.md` first. Every beat: `"place"` + `"shots"`
(one shot per clause, ~1/second: `on` = spoken word it cuts on, `frame` =
wide|medium|face|low|top|ots|two|insert, `who`, `face`, `does` = a visible
action — "stands and talks" is never a shot). Cast with a `why` each;
places from `building:<type>:<room>`, `city:<building>`, `world:<kind>`,
`kit:<id>`, `room:<kind>` (see `engine/docs/api.md`). Outfits/faces: classic
styles chosen with `clothing/` + `facial-reactions/` as reference, built
procedurally. Then:

```bash
node plan-scene.mjs story     # fits cuts to the measured voice timing
node render.mjs check         # PLAN:/PACE:/PLACES: lines must all be fixed
```

### 6. Stills / storyboard check (STOP)

```bash
node render.mjs stills        # ~3 stills per line at 540px; or stills 1,4,8 (seconds)
```

Read `stills/sheet.jpg` yourself first: faces readable, nothing cut off or
hidden behind captions/props, the thing each line names is visible, no
`CLIP`, nobody stuck between stills a second apart, framing matches the
plan, funny with the sound off. Fix and re-shoot failing lines, then show
the sheet and wait for approval. This is the quality gate — detailed
graphics are judged here, before the long render.

### 7. Render — 1080×1920 master

```bash
node render.mjs video                  # 1080x1920 master (default)
node render.mjs video --res 720        # 720x1280, ~1/3 faster, near-identical on a phone
node render.mjs video --draft          # half the frames, quick look only
node render.mjs preview                # optional live preview in a browser
```

- Relay the `ESTIMATE:` line (printed after the first 3 s are drawn) and
  then the **exact** `rendering N%` on every check, at least every 5 min.
- **No-GPU machines are slow:** `drawing with: software` means CPU rendering
  (the engine drops to 60% internal size with lighter shadows by itself;
  `--full` forces full size and is several times slower). On a no-GPU VM a
  full-settings render can take hours; even 540p/15fps draft upscaled to
  720×1280 is roughly an hour. Say this plainly, offer `--res 720` /
  `--draft` / a shorter script **before** starting, and never promise a
  finish time the `ESTIMATE:` line didn't give.
- Long renders: run in the background with a log
  (`node render.mjs video > out/render.log 2>&1`), poll the log every
  ~2 min, report exact %. Never end your turn while it runs; if your app
  forces it, say exactly: "It's still rendering (N%, about M min left).
  Type *check the render* and I'll look again."
- Timed out / stopped: re-run the same command — it resumes. It ends with
  `The video is here: <path>`; give that exact path. You see stills, not
  motion or sound: tell the user to watch and listen once.
- Music: `"music": "audio/bg.mp3"`, `"musicVolume": 0.12` in `story.json`
  (engine-relative), or point it at a loop from `../audio/bgm/` copied into
  `engine/audio/`. SFX are automatic from each shot's `does`.


### BGM selection (rotate by mood — never the same track twice in a row)

Pick from `audio/bgm/` (copies in `engine/audio/`, so story.json uses
`"music": "audio/original-<mood>-loop.mp3"`, `"musicVolume": 0.12`,
`"sound": { "bed": "none", "music": -14 }` — quiet under the voice):

| Story mood | Track |
|---|---|
| alpha / sigma / cool hero | `original-alpha-loop.mp3` |
| suspense / mystery / secret | `original-suspense-loop.mp3` |
| Christmas / holiday | `original-christmas-loop.mp3` |
| school / comedy | `original-school-comedy-loop.mp3` or `original-bouncy-loop.mp3` |
| sad / emotional twist | `original-sad-loop.mp3` |
| victory / celebration / win | `original-victory-loop.mp3` |
| horror / scary / curse | `original-horror-loop.mp3` |
| romance / cute / crush | `original-romance-loop.mp3` |
| chase / escape / action | `original-chase-loop.mp3` |
| rich / money / luxury | `original-rich-loop.mp3` |
| everyday town | `original-town-loop.mp3` or `bg.mp3` |
| night / calm | `original-calm-loop.mp3` |

**Rotation rule:** match the track to the story mood and never reuse the
same BGM two videos in a row — music changes every Short, like the town.
Full catalog: `audio/bgm/README.md`; regenerate/extend loops with
`audio/bgm/generate-bgm.py`.

### 8. Posting assets (always, with the video)

Deliver, copy-paste ready (template: `examples/posting-assets-example.md`):
**thumbnail** (best still/frame, big readable text), **title**,
**description** (hook + question + hashtags are fine here), **pinned
comment** (a question that feeds comments/next part), **YouTube tags
without hashtags, ≤500 characters total** (count them).

## When something fails

- `Missing packages` / module not found → `node setup.mjs` in `engine/`.
- `voice/timing.json has N lines but story.json has M beats` → lines changed
  after voicing; `node voice.mjs make` again.
- `NO_KEY` / `AUTH_FAILED` → key missing/wrong in `.env`; user makes a new
  one (voicegen/README.md). `OUT_OF_CREDITS` / HTTP 402/429 → say so, offer
  free voice or the other provider.
- `ElevenLabs alignment not used: HTTP 401` → key lacks Forced Alignment;
  voice still works, word times spread inside each measured line.
- Render browser won't start / hangs with no `drawing with:` line → likely
  a sandboxed agent workspace; needs full access to launch its browser, or
  try `FK_GL=software node render.mjs video`. Windows firewall blocking
  Node's 127.0.0.1 talk → allow Node.js through the firewall.
- `REFUSED: slower or flatter than the playbook` (`PACE:`/`PLACES:`) → do
  what each line says; never fake `"repeat"` or rename to dodge it.
- Slow render → read the `ESTIMATE:` line to the user, offer `--res 720`,
  `--draft`, shorter video, GPU driver update. Never turn off the frame
  check or edit engine code to force a render through — change the story.

## Deeper references (in `engine/`)

`docs/playbook.md` directing · `docs/look.md` pacing/captions/sound ·
`docs/town-story.md` town-rule method · `docs/api.md` characters/worlds/
camera/captions · `docs/script.md` story shapes · `DIRECTING.md` shots.
