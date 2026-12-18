# Voice generation (voicegen)

The actual voice script is **`../engine/voice.mjs`** — it must stay in
`engine/` (it resolves `story.json`, `voice/` and `.env` relative to the
engine/working folder). This folder is the guide plus a convenience wrapper
(`voice.sh` / `voice.cmd`) that forwards to it. Always run voice commands
from inside `engine/`, or via the wrapper from anywhere.

```bash
cd ../engine
node voice.mjs check                          # which providers are ready (never prints keys)
node voice.mjs voices [--provider fish|elevenlabs|free]
node voice.mjs sample --text "In this town, everyone can fly. Except you."
node voice.mjs make [--provider fish|elevenlabs|free] [--pause 0.08] [--speed 1.0]
node voice.mjs chunks                         # Fish-by-hand pieces (≤500 chars each)
node voice.mjs import [--wait]                # import Fish-by-hand downloads
node mouth.mjs                                # re-do lip-sync after any re-voice
```

## The rule: sentence-by-sentence, measured, caption-locked

Narration is **never** generated as one blob and never timed by guessing.

1. `story.json` holds one beat per sentence/phrase (`"line": "..."`).
2. `node voice.mjs make` synthesises **each line separately** (unchanged
   lines are reused from `voice/cache/`, so re-runs are cheap), **measures
   every clip's real duration** with ffmpeg, and concatenates them with the
   chosen `--pause` between lines.
3. It writes:
   - `voice/voice.mp3` — the full narration,
   - `voice/timing.json` — start/end of **every line and every word**,
   - `voice/mouth.json` — lip-sync (mouth openness per frame).
4. `plan-scene.mjs` + `render.mjs` lock **scene cuts and caption words to
   `timing.json`**. If you edit any line after voicing, re-run
   `node voice.mjs make` before rendering, or subtitles will drift
   (`timing.json has N lines but story.json has M beats` means exactly this).
5. `make` prints words-per-minute. Target ≈240–270 wpm for the default
   story shape; too slow → `--speed 1.05` up to `1.3` and re-run; too fast →
   lower it. Fish takes vary, so check every time.

### Caption word timing per provider

| Provider | Word times |
|---|---|
| Fish Audio | Fish returns none. Words are **spread inside each measured line** (by word length), so captions start/end exactly with the line and drift at most a little inside it. |
| ElevenLabs TTS | Exact word times from the API alignment. |
| Fish by hand + ElevenLabs key with **Forced Alignment** | Exact word times via ElevenLabs forced alignment of the Fish recording. |
| Free (Edge) | Exact word-boundary times from the Edge service. |

## Providers (preference order)

With no `--provider`: `story.json` `"voice": {"provider": ..., "id": ...}`
wins, else **Fish** if its key is set, else **ElevenLabs** if its key is
set, else **free**.

### 1. Fish Audio — preferred

The "Roblox Rant" kid voice these Shorts are known for
(voice id `e0fbbf9e5123434fb77c7a7eeaacb312`, the default).

- **API (automatic):** sign up at https://fish.audio, create a key at
  https://fish.audio/app/api-keys, add a little credit (a Short costs
  cents), then put **your own** key in `.env` (skill root or `engine/.env`;
  copy from `../.env.example`):

  ```
  FISH_AUDIO_API_KEY=your_key_here
  ```

  Never paste the key into an AI chat; never commit `.env`.
- **By hand (free account, no API credit):** `node voice.mjs chunks` prints
  the script in ≤500-character pieces. On fish.audio open the Roblox Rant
  voice → Use Voice → paste piece 1 exactly (the `[long pause]` tags make
  the line gaps) → Generate → Download; repeat per piece. Then
  `node voice.mjs import --wait` watches your Downloads folder, cuts each
  piece into its lines at the pauses, measures them, and writes the same
  `voice.mp3` / `timing.json` / `mouth.json` as `make`.

### 2. ElevenLabs — optional

Free plan works for testing. https://elevenlabs.io → Developers → API Keys
→ Create Key with **Text to Speech**, **Voices: Write**, **Voice
Generation** and **Forced Alignment** access (Forced Alignment is what gives
exact word times for Fish recordings; without it you get the spread-inside-
the-line timing above, which still works). Then in `.env`:

```
ELEVENLABS_API_KEY=your_key_here
```

Note: ElevenLabs is **not** required and there is no need for a paid
ElevenLabs plan for this skill — Fish + measured line timing is the
standard path.

### 3. Free voice — no account, no key (fallback)

Microsoft Edge read-aloud voices via the bundled `msedge-tts` package
(default `en-US-AnaNeural`, a kid voice; `node voice.mjs voices --provider
free` lists more). Exact word times. It speaks slowly, so it starts at
`--speed 1.5` by itself (up to `2.0` if the render still says too slow).
Use it when there's no Fish key/credit. This is the engine-supported free
fallback — do not substitute OS built-in voices or espeak.

## Errors

- `NO_KEY` / `AUTH_FAILED` — key missing or wrong in `.env`; make a new one.
- `OUT_OF_CREDITS` / HTTP 402/429 — account out of credit/characters; say so
  plainly and offer `--provider free` or the other provider.
- `ElevenLabs alignment not used: HTTP 401` — key lacks Forced Alignment;
  voice still works with spread word times.
- `NO_FILES` (Fish by hand) — pieces not downloaded yet, or saved elsewhere:
  put them in `engine/voice/fish/`, then `node voice.mjs import`.
