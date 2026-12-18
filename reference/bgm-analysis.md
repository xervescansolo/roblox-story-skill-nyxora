# BGM / audio analysis — "In This Town" references

Evidence base: ffprobe/ffmpeg measurement of the 3 unique user-supplied
reference videos + Nyxora's supplied BGM mp3. No copyrighted BGM was
downloaded for this analysis. Loudness measured with ffmpeg `loudnorm`
(input values) and `volumedetect`.

## Measured audio (local files)

| File | Duration | Integrated loudness | True peak | Mean volume | Max volume | LRA |
|---|---|---|---|---|---|---|
| Secrets Turn To MICE (480×854) | 99.86 s | −14.48 LUFS | +0.07 dBTP | −17.5 dB | 0.0 dB | 4.0 LU |
| BREATHING is dangerous (480×854) | 7.05 s | −12.19 LUFS | −0.98 dBTP | −15.7 dB | −1.0 dB | 1.1 LU |
| You Forget Everything When You Turn 12 (720×1280) | 49.02 s | −14.15 LUFS | −0.10 dBTP | −17.7 dB | −0.1 dB | 1.8 LU |
| Nyxora's supplied BGM mp3 (48 kHz stereo, 182.37 s, ~105 kbps) | 182.37 s | −16.57 LUFS | −4.80 dBTP | −19.2 dB | −4.8 dB | 1.4 LU |

All three references: AAC stereo 44.1 kHz, 30 fps video.
**Zero silence events** ≥0.3 s below −35 dB in any reference — narration +
music form a continuous wall; there are no breathing gaps to hide in.
That matches the transcript-sample pace of ~244 words/minute.

## What this means for the mix

- References sit at **−12 to −14.5 LUFS integrated, peaks at/above
  −1 dBTP** (one actually clips at +0.07). That is louder than broadcast
  −16 LUFS Shorts norms and leaves no headroom. For Nyxora's renders:
  target **−14 LUFS integrated, −1 dBTP ceiling** — matches the refs'
  perceived loudness without clipping.
- The supplied BGM alone is −16.6 LUFS with −4.8 dBTP peaks: it must be
  **ducked well under narration**, not played at file level. Practical
  starting point: BGM bus at roughly **−18 to −24 dB relative to the
  narration peak** (i.e. clearly audible in pauses, never competing with
  consonants), with sidechain/ducking of 4–8 dB triggered by voice, or
  manual volume automation per sentence if sidechain is unavailable.
  Because the refs have no true silence, the BGM's job is momentum/loop
  glue, not drama.
- Style implied by the format (metadata + supplied file): short looping
  instrumental, steady tempo, no lyrics (lyrics fight narration), simple
  chord loop that can cut anywhere. The meme root is documented in search
  sources as TEMPOREX "Numbers" under the original narration, and dataset
  descriptions credit e.g. Kevin MacLeod CC BY tracks and a "Numbers
  (Instrumental)" credit — i.e. channels either license, use CC music
  with attribution, or risk claims. **Do not rip BGM from reference
  videos or re-upload the meme track without a licence.**
- "Huss huss huss" is a vocal sound-effect hook, not BGM: record/TTS it
  as part of narration, repeat it identically at training beats and the
  payoff, and let the music dip/stop for it (dataset descriptions:
  "The music stopped. The whole crowd went dead silent." — the one
  planned silence in the format is the payoff beat).

## Licensed / safe BGM routes for Nyxora

1. **Own mp3**: drop a file Nyxora owns/licensed into the project and
   reference it in story config (the supplied
   `In_this_town_roblox_background_music_2_w1wj.mp3` pattern). Keep the
   licence/proof note with the project.
2. **YouTube Audio Library** (free, check attribution flag per track) —
   safest for YouTube Shorts monetisation.
3. **Kevin MacLeod / incompetech** CC BY — free with exact attribution in
   description (a dataset video does exactly this).
4. **Pixabay Music / Uppbeat / Epidemic Sound / Artlist** — per their
   licence terms; keep receipts/licence IDs.
5. Generate an original loop (e.g. simple synth/marimba loop) if no
   licence is available — a 4-chord loop at constant tempo is enough;
   the narration carries the video.

Never: download audio from a reference Short/TikTok, use the TEMPOREX
track or a huss-funk remix without a licence, or assume "everyone uses
it" means safe — Shorts Content ID claims are routine.

## Narration notes tied to audio

- Record sentence-by-sentence and measure each clip (Nyxora's standing
  subtitle-timing requirement); Fish Audio is the preferred voice source
  (no ElevenLabs Premium).
- Keep narration continuous: gaps >0.3 s will feel broken against these
  references. If a pause is wanted, make it the single payoff silence.
- Final check with `ffmpeg -af loudnorm=print_format=json` and
  `volumedetect` before delivery; report integrated LUFS + true peak.
