#!/usr/bin/env python3
"""Generate the ORIGINAL procedural BGM loops in this folder.

No samples, no copyrighted melodies: pure sine/triangle synth of simple
chord arpeggios written for this skill. Safe to use in your own videos.
Requires: python3 + ffmpeg on PATH.  Usage: python3 generate-bgm.py
"""
import math, struct, subprocess, wave, os

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
NOTE = {n: 440.0 * 2 ** ((i - 9) / 12) for i, n in enumerate(
    ["C4","C#4","D4","D#4","E4","F4","F#4","G4","G#4","A4","A#4","B4"])}
def f(name, octave=0):
    return NOTE[name] * (2 ** octave)

# (filename, seconds, bpm, chord progression as arpeggio note lists, bass roots, style)
# styles: default | dark (bass pulse, low) | bell (bell harmonics, high) |
# sparse (half-density, long decay) | soft (pure sine, slow) | bright |
# staccato | warm (triangle-ish) | pulse (driving bass) | horror (detuned sparse)
TRACKS = [
    # cheerful town loop: C - G - Am - F arpeggios
    ("original-town-loop.mp3", 48, 112,
     [["C4","E4","G4","E4"], ["G4","B4","D4","B4"],
      ["A4","C4","E4","C4"], ["F4","A4","C4","A4"]],
     ["C4","G4","A4","F4"], "default"),
    # calm / night loop: Am - F - C - G, slower, lower
    ("original-calm-loop.mp3", 48, 84,
     [["A4","C4","E4","C4"], ["F4","A4","C4","A4"],
      ["C4","E4","G4","E4"], ["G4","B4","D4","B4"]],
     ["A4","F4","C4","G4"], "default"),
    # bouncy comedy loop: C - Am - Dm - G, octave hops
    ("original-bouncy-loop.mp3", 42, 128,
     [["C4","G4","E4","G4"], ["A4","E4","C4","E4"],
      ["D4","A4","F4","A4"], ["G4","D4","B4","D4"]],
     ["C4","A4","D4","G4"], "default"),
    # alpha/sigma: dark confident minor groove, Dm - Dm - Bb - A, bass pulse
    ("original-alpha-loop.mp3", 48, 96,
     [["D4","F4","A4","F4"], ["D4","A4","F4","A4"],
      ["A#4","D4","F4","D4"], ["A4","C#4","E4","C#4"]],
     ["D4","D4","A#4","A4"], "dark"),
    # suspense/mystery: sparse Am - F - E, long decays
    ("original-suspense-loop.mp3", 48, 72,
     [["A4","C4","E4","C4"], ["A4","E4","C4","E4"],
      ["F4","A4","C4","A4"], ["E4","G#4","B4","G#4"]],
     ["A4","A4","F4","E4"], "sparse"),
    # christmas: bell arpeggios C - G - Am - F
    ("original-christmas-loop.mp3", 48, 120,
     [["C4","E4","G4","E4"], ["G4","B4","D4","B4"],
      ["A4","C4","E4","C4"], ["F4","A4","C4","A4"]],
     ["C4","G4","A4","F4"], "bell"),
    # school/comedy: staccato C - F - G - C
    ("original-school-comedy-loop.mp3", 42, 132,
     [["C4","E4","G4","C4"], ["F4","A4","C4","A4"],
      ["G4","B4","D4","B4"], ["C4","G4","E4","G4"]],
     ["C4","F4","G4","C4"], "staccato"),
    # sad/emotional: slow pure-sine Am - F - Dm - E
    ("original-sad-loop.mp3", 54, 68,
     [["A4","C4","E4","C4"], ["F4","A4","C4","A4"],
      ["D4","F4","A4","F4"], ["E4","G#4","B4","G#4"]],
     ["A4","F4","D4","E4"], "soft"),
    # victory/celebration: bright ascending C - F - G - C
    ("original-victory-loop.mp3", 42, 124,
     [["C4","E4","G4","B4"], ["F4","A4","C4","E4"],
      ["G4","B4","D4","F4"], ["C4","E4","G4","B4"]],
     ["C4","F4","G4","C4"], "bright"),
    # horror/scary: detuned sparse Dm - Eb - Dm - A
    ("original-horror-loop.mp3", 54, 60,
     [["D4","F4","A4","F4"], ["D#4","G4","A#4","G4"],
      ["D4","A4","F4","A4"], ["A4","C#4","E4","C#4"]],
     ["D4","D#4","D4","A4"], "horror"),
    # romance/cute: warm F - C - Dm - Bb
    ("original-romance-loop.mp3", 48, 88,
     [["F4","A4","C4","A4"], ["C4","E4","G4","E4"],
      ["D4","F4","A4","F4"], ["A#4","D4","F4","D4"]],
     ["F4","C4","D4","A#4"], "warm"),
    # chase/action: driving Em - C - D - B bass pulse
    ("original-chase-loop.mp3", 42, 140,
     [["E4","G4","B4","G4"], ["C4","E4","G4","E4"],
      ["D4","F#4","A4","F#4"], ["B4","D#4","F#4","D#4"]],
     ["E4","C4","D4","B4"], "pulse"),
    # rich/luxury: warm maj7 sparkle Cmaj7 - Fmaj7 - Am7 - G
    ("original-rich-loop.mp3", 48, 100,
     [["C4","E4","G4","B4"], ["F4","A4","C4","E4"],
      ["A4","C4","E4","G4"], ["G4","B4","D4","F4"]],
     ["C4","F4","A4","G4"], "bell"),
]

def render(seconds, bpm, chords, bass, style="default"):
    beat = 60.0 / bpm
    step = beat / 2          # eighth notes
    total = int(seconds * SR)
    buf = [0.0] * total
    n_steps = int(seconds / step)
    sparse = style in ("sparse", "horror")
    for i in range(n_steps):
        if sparse and i % 2 == 1:
            pass  # half-density arpeggio for suspense/horror
        else:
            bar = (i // 8) % len(chords)
            note = chords[bar][i % 4]
            octv = 1 if i % 8 >= 4 else 0
            if style == "bell": octv += 1
            if style in ("dark", "horror"): octv -= 0
            freq = f(note, octv)
            if style == "horror": freq *= 1.003  # slight detune unease
            start = int(i * step * SR)
            decay = {"staccato": 6.0, "bell": 4.5, "sparse": 1.6,
                     "horror": 1.4, "soft": 2.0}.get(style, 3.0)
            dur = int(step * (3.2 if sparse else 1.8) * SR)
            for j in range(dur):
                if start + j >= total: break
                t = j / SR
                env = math.exp(-decay * t / (step * 1.8))
                if style == "bell":
                    tone = (math.sin(2*math.pi*freq*t)
                            + 0.5*math.sin(2*math.pi*freq*2.76*t)
                            + 0.22*math.sin(2*math.pi*freq*5.4*t))
                elif style == "soft":
                    tone = math.sin(2*math.pi*freq*t)
                elif style == "warm":
                    tone = (math.sin(2*math.pi*freq*t)
                            - 0.11*math.sin(6*math.pi*freq*t)
                            + 0.04*math.sin(10*math.pi*freq*t))
                elif style in ("dark", "pulse"):
                    tone = (math.sin(2*math.pi*freq*t)
                            + 0.18*math.sin(6*math.pi*freq*t))
                else:
                    tone = (math.sin(2*math.pi*freq*t)
                            + 0.3*math.sin(4*math.pi*freq*t))
                buf[start + j] += 0.16 * env * tone
        bar = (i // 8) % len(chords)
        start = int(i * step * SR)
        if style in ("dark", "pulse") and i % 2 == 0:
            # driving bass pulse on every quarter note
            bf = f(bass[bar], -1)
            bdur = int(step * 1.6 * SR)
            for j in range(bdur):
                if start + j >= total: break
                t = j / SR
                env = math.exp(-3.5 * t / (step * 1.6))
                buf[start + j] += 0.17 * env * math.sin(2*math.pi*bf*t)
        if i % 8 == 0:       # soft bass root each bar
            bf = f(bass[bar], -1)
            bdur = int(beat * 4 * SR)
            for j in range(bdur):
                if start + j >= total: break
                t = j / SR
                env = math.exp(-1.2 * t / (beat * 4))
                buf[start + j] += 0.14 * env * math.sin(2*math.pi*bf*t)
    # gentle fade in/out so the loop point is not a click, keep it quiet
    fade = int(0.4 * SR)
    for j in range(fade):
        buf[j] *= j / fade
        buf[total-1-j] *= j / fade
    peak = max(abs(x) for x in buf) or 1.0
    scale = 0.55 / peak      # quiet bed under narration
    return [max(-1.0, min(1.0, x * scale)) for x in buf]

for name, secs, bpm, chords, bass, style in TRACKS:
    samples = render(secs, bpm, chords, bass, style)
    wav_path = os.path.join(HERE, name.replace(".mp3", ".wav"))
    with wave.open(wav_path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b"".join(struct.pack("<h", int(x * 32767)) for x in samples))
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", wav_path,
                    "-codec:a", "libmp3lame", "-b:a", "96k",
                    os.path.join(HERE, name)], check=True)
    os.remove(wav_path)
    print("wrote", name, secs, "s")
