# How To Setup — In This Town Roblox Shorts Skill

**© 2026 Nyxora. All rights reserved.**
This skill, its engine, outfits, music, scripts and documentation are owned
by **Nyxora**. See [LICENSE](LICENSE) for the full terms. In short:

- ✅ You may use this skill to make videos (personal or commercial channels).
- ✅ Premium buyers may use it for client work.
- ❌ You may NOT redistribute, resell, re-upload, or share this pack or its
  assets (engine, outfits, BGM, SFX, scripts) with anyone else.
- ❌ You may NOT claim this skill or its assets as your own creation.
- Third-party notices: `bg.mp3` is MIT-licensed (© Mr omi); the 13 other
  BGM loops and SFX are original works © Nyxora. Roblox is a trademark of
  Roblox Corporation; this project is not affiliated with or endorsed by
  Roblox Corporation. Marketplace clothing/face catalogs are ID/link
  references for style only — renderer outfits are original classic-style
  designs, not ripped creator templates.

---

## 1. What you need

| Thing | Why | Notes |
|---|---|---|
| An AI agent that can run shell commands | It does all the work | Muse, Codex, ChatGPT with workspace, Cursor, Gemini CLI… |
| Node.js 20+ | Runs the render engine | Free from nodejs.org |
| Python 3 | Runs `install.py` + BGM generator | Pre-installed on Mac/Linux |
| Fish Audio API key | Kid-voice narration | Your OWN key, free tier works. Never paste it in a chat |
| ffmpeg | Audio/video processing | `winget install ffmpeg` / `brew install ffmpeg` / `apt install ffmpeg` |
| A GPU (optional) | Fast renders | CPU-only works, just slower (see §6) |

## 2. Install (5 minutes)

```bash
git clone https://github.com/xervescansolo/roblox-story-skill-nyxora.git
cd roblox-story-skill-nyxora
python3 install.py        # downloads ALL binary assets (BGM, SFX, outfits…)
node main.js verify       # hash-checks all 1,264 files — must say ✓
cd engine && node setup.mjs   # one-time engine install, prints READY
```

Premium pack buyers: unzip the pack instead of cloning, then run
`cd engine && node setup.mjs`.

Windows: `powershell -ExecutionPolicy Bypass -File install.ps1`
Mac/Linux alternative: `bash install.sh`

**Why install.py?** The GitHub repo holds code + docs. The binary assets
(14 BGM, SFX, outfit/face images, 3D kits, example videos) live in the
Release zip, split into 5 parts because of GitHub's 25 MB web-upload limit.
`install.py` downloads and rejoins them automatically.

## 3. Add your voice key

1. Copy `.env.example` to `.env` in the skill folder.
2. Put your key inside: `FISH_AUDIO_API_KEY=your_key_here`
3. Never paste the key into an AI chat, GitHub, or a screenshot.
   If you leak it, regenerate it immediately on Fish Audio.

## 4. Make your first video

Give your AI agent this folder and say:

> Read SKILL.md. Make this video: [paste your script]

The agent will: split the script sentence-by-sentence → generate voice →
measure each line → lock captions/cuts to the timings → build a new
story-matched town → show preview stills → render → deliver the video +
thumbnail + title/description/pinned comment/tags.

Good script formula: hook in the first 2 seconds ("In this town, everyone
is ___ except YOU"), one visual gag per line, a twist, end with a comment
question. 110–160 words ≈ 35–55 seconds. Don't pad scripts to force a
length — natural pace wins.

## 5. Quality settings — pick your render mode

| Mode | Settings | Speed (no GPU) | Use when |
|---|---|---|---|
| Quick draft | 15fps, 540×960 → upscale 720×1280 | ~20–40 min | Daily uploads, testing scripts |
| Smooth | 30fps, 540×960 → upscale 720×1280 | ~60–90 min | Hero videos, best motion |
| Master | 1080×1920 where engine allows | Hours on CPU | Only with a GPU |

Tell your agent which mode you want in the request, e.g.
"15fps quick render" or "30fps, don't be laggy this time".

## 6. Video laggy / choppy? Fix it

**First, know the cause:** laggy usually means 15fps draft mode, not a bug.
15fps = half the frames, so motion looks steppy. Fixes, best first:

1. **Render at 30fps.** Ask for "full 30fps, no draft". This is the real fix.
2. **Use a GPU.** The renderer is three.js/WebGL. On any gaming PC/laptop
   GPU, renders drop from ~1 hour to minutes. Run the skill there instead
   of a CPU-only VM/server.
3. **Close other heavy apps** during render (browsers, games). The engine
   is memory-hungry; swapping = slow + flicker frames.
4. **Simpler scenes render faster:** fewer background characters, smaller
   town, fewer props. Ask your agent for "light scenes" if you're in a hurry.
5. **Don't upscale beyond 720×1280 on CPU.** 1080×1920 master on CPU takes
   hours and YouTube Shorts compresses it anyway.
6. **Soft/blurry picture?** That's the 540p→720p upscale. Render native
   720×1280 or higher if your machine allows; keep captions bold with
   outline so they stay readable after compression.
7. **Audio out of sync?** Captions must be locked to measured voice lines.
   If sync drifts, re-run voice generation sentence-by-sentence instead of
   one long clip — never stretch audio to fit scenes.
8. **Render interrupted?** Just run the same render command again — it
   resumes from saved pieces instead of starting over.

Rule of thumb: **15fps = fast but laggy, 30fps = smooth but slow on CPU,
GPU = smooth AND fast.** Pick per video.

## 7. Voices per character

Ask for it in your request: "give every character their own voice".
Narrator keeps the main voice; quoted dialogue lines switch to character
voices (kids, dad, mom, teacher, principal…). Characters need actual
spoken lines in the script — the agent won't invent dialogue for them.

## 8. Music rules

- 14 BGM tracks included. Rotate by story mood (alpha, suspense, horror,
  rich, christmas, sad, victory…) — never the same track every video.
- Classic/default track: `audio/bgm/bg.mp3`.
- Keep BGM ~−14 dB under the voice; final loudness target ≈ −14 LUFS.
- Only use the included/original music. Don't add copyrighted trending
  songs — YouTube will claim/mute your Short.

## 9. Troubleshooting

| Problem | Fix |
|---|---|
| `install.py` 404 | Release asset missing/renamed — check the repo Releases page; parts must be named `in-this-town-roblox-shorts-skill.zip.000`–`.004` |
| `node main.js verify` mismatch | Re-run `python3 install.py --force`; if one doc file differs after an update, pull the latest repo |
| Engine setup fails | Check Node 20+ (`node --version`), delete `engine/node_modules`, re-run `node setup.mjs` |
| Voice generation fails | Check `.env` key, Fish Audio credits, and internet. Regenerate only the failed line |
| Black/empty shots | Ask agent for preview storyboard first and check every still before rendering |
| Captions wrong words | Fix the script text, regenerate that line's voice + captions together |
| Render uses all RAM | Close other apps; render one video at a time; avoid parallel renders on 8 GB machines |
| YouTube copyright claim | You used outside music/SFX. Replace with included BGM/SFX and re-upload |

## 10. Posting checklist (every video)

- [ ] Video 720×1280 (or 1080×1920), captions readable on a phone
- [ ] Thumbnail with 2–4 big words, hero face visible
- [ ] Title: "In This Town, Everyone Is ___ Except YOU" + emoji
- [ ] Description with hook + comment question + hashtags
- [ ] Pinned comment asking a question viewers can answer fast
- [ ] Tags without hashtags, ≤500 characters total

---

**Skill owner: Nyxora** — https://github.com/xervescansolo/roblox-story-skill-nyxora
Premium pack + updates: Agensi.io listing by Nyxora.
Made for creators. Don't steal it, make videos with it. 🗿
