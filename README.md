# In This Town — Roblox Shorts Skill 🗿

**© 2026 Nyxora. All rights reserved.** See [LICENSE](LICENSE).

Make vertical **"In This Town"** town-rule story Shorts — completely 3D,
classic blocky avatars (classic shirts / pants / t-shirts / faces / hair /
hats), word captions locked to a kid-voice narration, background music +
SFX — with **any AI agent** that can run shell commands and edit files
(Muse, Codex, ChatGPT with a workspace, Cursor, Gemini CLI, …).
No Roblox Studio, no Blender, no coding needed from you: you approve the
script, voice and look; the agent runs everything.

## 🤖 AI agents: start here (auto-install)

**Given this repo link? Do this, in order — do not skip step 2:**

```bash
git clone https://github.com/xervescansolo/roblox-story-skill-nyxora.git
cd roblox-story-skill-nyxora
python3 install.py        # <-- downloads ALL binary assets automatically
node main.js verify       # hash-checks all 1,264 files (BGM, SFX, outfits, ...)
cd engine && node setup.mjs   # one-time engine install, prints READY
```

Then ask the user for their own Fish Audio key in a local `.env`
(copy `.env.example`; never ask for the key in chat), read
[`SKILL.md`](SKILL.md), and make the video.

> ⚠️ **A clone of this repo alone cannot render.** The repo holds all
> code + docs, but the binary assets — 14 BGM tracks, SFX, face /
> outfit / hair images, textures, fonts, reference + example videos —
> are in `in-this-town-roblox-shorts-skill.zip` on this repo's
> **Releases** page. `install.py` downloads and extracts that zip over
> the clone automatically and verifies every asset. Windows:
> `powershell -ExecutionPolicy Bypass -File install.ps1`; Mac/Linux
> alternative: `bash install.sh`. If `install.py` reports a 404, the
> maintainer has not attached the Release zip yet — it falls back to
> regenerating the 13 original BGM loops
> (`audio/bgm/generate-bgm.py`), but that cannot recreate `bg.mp3`,
> the SFX, or any images/videos, so rendering still needs the zip.

## Features

- **3D renderer** (`engine/`, three.js): classic blocky avatars with
  procedural classic-style outfits, faces with lip-sync, hair, town /
  school / interior places built fresh per story, cars, NPCs, props,
  camera work, captions, SFX mixing. 1080×1920 master where hardware
  allows; 30 fps smooth renders (draft 15 fps mode for slow machines).
- **Fish Audio voice generation** (`voicegen/`): sentence-by-sentence
  narration with the "Roblox Rant" voice, measured clip timings, scene
  cuts and caption words locked to the narration. You supply **your own**
  Fish Audio API key. Free-voice fallback included; ElevenLabs optional.
- **Classic clothing catalog** (`clothing/`): **500 classic shirts +
  500 classic t-shirts + 500 classic pants** (real Roblox asset IDs +
  catalog links, plus the full 2,100-item catalog), **500 avatar combos**
  across 25 role archetypes (hero, villain, mayor, principal, police,
  hacker, santa, rich kid, …) with clothing IDs, face, hair, skin tone,
  palette and a renderer-ready outfit spec, and a **378-row faces
  catalog**. Catalog entries are reference only — renderer outfits are
  original classic-style designs, not ripped creator templates.
- **Facial reactions** (`facial-reactions/`): 47 named expressions with
  when-to-use guidance and reaction-timing rules.
- **14 background musics** (`audio/bgm/`): 1 licensed track + 13 original
  loops, rotated by story mood (table below), plus 11 sound effects.
- **100-video analysis** (`reference/`): dataset of 100 real In This Town
  videos (titles/channels/views) with character-design, BGM and
  graphics/captions analysis, extracted reference frames, and reference
  videos for study (in the full zip).
- **Examples** (`examples/`): finished example Shorts (in the full zip),
  example `story.json`, story plan and posting-assets example
  (title / description / pinned comment / non-hashtag tags ≤ 500 chars).
- **Universal `SKILL.md`**: full agent workflow — script → voice →
  shot plan → storyboard stills check → render → thumbnail + posting
  assets. Hard rules: completely 3D classic avatars, detailed graphics,
  subtitles locked to narration timing, a different town matched to each
  story, BGM rotated by mood.

## Quickstart

1. **Get the full package:** download
   `in-this-town-roblox-shorts-skill.zip` from this repo's **Releases**
   page and unzip it (contains the music, images and videos this repo
   cannot hold).
2. **Node.js 20 or newer** — https://nodejs.org (LTS), or the bundled
   per-user installer: `bash engine/install/node.sh` (Mac/Linux) /
   `powershell -ExecutionPolicy Bypass -File engine\install\node.ps1`
   (Windows).
3. **Install the engine** (one time, ~400 MB: three.js, Puppeteer +
   Chrome, ffmpeg, free voice):

   ```bash
   cd in-this-town-roblox-shorts-skill/engine
   node setup.mjs        # prints READY when done; safe to re-run
   ```

4. **Add your own Fish Audio key.** Copy `.env.example` to `.env` and put
   your key in it:

   ```text
   FISH_AUDIO_API_KEY=<your key>
   ```

   Get one at https://fish.audio → API Keys (API use needs a little
   credit; a Short costs cents). **Never paste your key into an AI chat
   and never commit `.env`** (it is in `.gitignore`). No key? The free
   voice fallback still works — see `voicegen/README.md`.
5. **Point your AI agent at the skill** and ask:
   *"Read SKILL.md and make me an In This Town Roblox short."*
   Per agent: Muse — copy the folder into your skills directory keeping
   `SKILL.md` at the top. Codex — put it in your workspace (renderer
   needs Full access, not the default sandbox). ChatGPT/Cursor/Gemini —
   same recipe: agent reads `SKILL.md` and runs the commands in
   `engine/`.

Manual commands (inside `engine/`):

```bash
node voice.mjs check              # which voices are ready (never prints keys)
node voice.mjs make --pause 0.08  # sentence-by-sentence voice + measured timing
node plan-scene.mjs story         # lock cuts/captions to narration timing
node render.mjs stills            # storyboard check before the long render
node render.mjs video             # full render (add --draft for 15 fps draft)
```

**Render speed:** with a GPU a Short renders in minutes. On a CPU-only
machine the 3D is drawn in software (~0.3–0.4 frames/sec of drawing), so
a smooth 30 fps render can take an hour or more; `--draft` (15 fps)
roughly halves that at some smoothness cost.

## Workflow (what the agent does)

1. Script (yours word-for-word, or written for you) → 2. Fish Audio
voice, sentence by sentence, timings measured → 3. Cast, places and
shot plan (a different town matched to the story; hero in one signature
colour) → 4. Storyboard stills you approve → 5. Render with BGM + SFX →
6. Thumbnail, copy-paste title, description, pinned comment and
non-hashtag YouTube tags (≤ 500 chars).

## Background music (14 tracks)

Pick by story mood; never reuse the same track two videos in a row.
Keep volume low under narration (~0.12 / −14 dB).

| Track | Length | Mood / use |
|---|---|---|
| `bg.mp3` | 149.7s | Default town bed (MIT, © Mr omi) |
| `original-town-loop.mp3` | 48s | Cheerful everyday town |
| `original-calm-loop.mp3` | 48s | Night / calm / gentle |
| `original-bouncy-loop.mp3` | 42s | Fast comedy |
| `original-alpha-loop.mp3` | 48s | Alpha / sigma, dark confident |
| `original-suspense-loop.mp3` | 48s | Suspense / mystery |
| `original-christmas-loop.mp3` | 48s | Christmas bells |
| `original-school-comedy-loop.mp3` | 42s | School comedy |
| `original-sad-loop.mp3` | 54s | Sad / emotional |
| `original-victory-loop.mp3` | 42s | Victory / celebration |
| `original-horror-loop.mp3` | 54s | Horror / scary |
| `original-romance-loop.mp3` | 48s | Romance / cute |
| `original-chase-loop.mp3` | 42s | Chase / action |
| `original-rich-loop.mp3` | 48s | Rich / luxury |

All `original-*-loop.mp3` tracks are original procedural synth loops
© Nyxora (regenerable with `audio/bgm/generate-bgm.py`) — no copyrighted
trending music, so no claims. Details in `audio/bgm/README.md`.

## Repository structure

```text
SKILL.md            universal agent instructions (start here)
README.md           this file
LICENSE             © Nyxora, all rights reserved
.env.example        copy to .env, add YOUR Fish Audio key
engine/             three.js renderer, voice.mjs, render.mjs, places, kits
voicegen/           Fish Audio voice-generation guides + wrappers
clothing/           500+500+500 catalog, 500 avatars, 378 faces, previews*
facial-reactions/   expression pack guide + timing rules
audio/bgm/          14 background musics* + generator + licenses
audio/sfx/          sound effects*
reference/          100-video analysis, design/BGM/caption studies, frames*
examples/           example story, plan, posting assets, videos*
(* binary files are in the Releases zip, not in git)
```

## Honest limits

- Clothing/face catalogs are asset IDs + links for reference; designs
  belong to their creators and are not redistributed. Some catalog
  name/price fields are blank because Roblox blocks bulk detail lookups.
- The 100-video analysis is metadata-level (titles/channels/views) plus
  frame/audio-level study of supplied reference videos — it does not
  claim 100 videos watched frame by frame.
- Reference videos are for study only, not re-upload.
- CPU-only renders are slow (see Render speed).

## License & credits

**© 2026 Nyxora. All rights reserved.** Personal use to create your own
videos is permitted; copying, redistribution, resale or commercial use of
the Skill itself requires prior written permission from Nyxora. Full
terms and third-party notices (MIT `bg.mp3` © Mr omi, Roblox trademark
notice, catalog/reference rights) are in [LICENSE](LICENSE).

Roblox is a trademark of Roblox Corporation; this skill is not affiliated
with or endorsed by Roblox Corporation.
