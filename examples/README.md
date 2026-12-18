# Examples

- `story.example.json` — the engine's bundled example story ("In This Town,
  Every Laugh Blows a BALLOON", 16 beats). Copy its shape for a new video:
  one beat per sentence, `"style": "town"`, then add `cast`, `places`, and
  per-beat `place` + `shots` (the shot plan) before rendering. Remove
  `"example"` and the per-beat `"seconds"` fields — real timing comes from
  measuring the voiced lines (`voice/timing.json`), never from guesses.
- `story-plan.example.json` — a complete worked shot plan (every line
  planned with place/frame/who/face/does). Model your `story.json` plan on it.
- `posting-assets-example.md` — thumbnail/title/description/pinned
  comment/tags format to deliver with every finished Short.
- Example `.mp4` video(s) in this folder show the target look, pacing,
  captions and classic-avatar style. Match them (see also `../reference/`).
