# "In This Town" Roblox Shorts — 100-video analysis

Dataset: `analysis-100-videos.csv` (100 rows + header, deduplicated by URL).
Collected 2026-12-18 via web/YouTube search.

## What this is — and is not (read first)

- **Metadata-level analysis for all 100.** Titles, and where the source
  actually showed them, channel / views / duration. Hook, rule and twist
  labels are classified from the title + search-result description snippet.
- **Frame/audio-level analysis for 3 local reference files only** (see
  `graphics-captions-analysis.md`, `character-design-analysis.md`,
  `bgm-analysis.md`, frames in `images/`). Those three are: *Secrets Turn
  To MICE* (99.9 s), *BREATHING is dangerous* (7.0 s teaser-length cut) and
  *You Forget Everything When You Turn 12* (49.0 s). Each was supplied twice
  in `~/workspace/user/files/`; MD5s confirm the pairs are identical, so
  there are 3 unique references, not 6.
- **Nobody watched 100 videos frame-by-frame.** Twist labels for 62/100 are
  explicitly "unknown from metadata" in the CSV. Do not cite this file as
  proof of what happens inside those videos.
- Views/durations are only filled where a source printed them (40/100);
  the other 60 are blank, not estimated. Channel is known for 51/100.

## Sources (exact composition of the 100)

| Rows | Source | What it gave |
|---|---|---|
| 1–20 | ytpuller.com caption study of 20 Shorts (5 channels: Blocko, ItsGuestCap, cannonanimates, Jie GamingStudio, TeamDeam) | Title (hashtags/emoji stripped by source), channel, YouTube Shorts URL, views + duration as returned 2026-12-04 |
| 21–40 | vidIQ uploads table for Ryex (@ryexrblx) | Title, channel, views + duration as of 2026-12-18; URL is the vidIQ video page the source returned (no YouTube URL was constructed from the ID) |
| 41–100 | YouTube search-result snippets, queries incl. `site:youtube.com "In This Town" Roblox everyone except you`, `…Except Me mayor`, `…huss`, `…Christmas Santa`, `…school teacher principal`, `…money rich poor`, `…nobody allowed forbidden` | Exact title + YouTube URL; channel only when the snippet named it (e.g. BrickBro, Lumi Cloud, BrainBite, Odd Kid, BloxyTales, TownBoxStories, Storicube, Kai Gang, Plot Club, MR. SANSVERSE, BloxByNoah); views/duration left blank |

Sibling format note: 8 of the Ryex rows and a few others are titled
"In This **World**…" — same rule/exception skeleton, larger stage. They are
kept because channels run both under one series and the script formula is
identical; flag them if a pure "Town" set is needed.

## Measured title patterns (n=100, computed from the CSV)

- **"In this town/world" in the title: 75/100.** 58 start literally with
  "In This…". The other big family is the 1–3 word curiosity title
  (Blocko: *Slowpoke*, *Off Switch*, *Early Bird*, *Fastpoke*, *Heads Up*,
  *Inside Voice* — 21/100 short noun-phrase titles) where the rule is
  delivered in the first spoken line instead of the title.
- **"Except me/you/Sean…" in the title: 23/100.** The full hook formula
  *"In this town, everyone X except you/me"* is therefore a minority title
  pattern but the dominant *spoken* pattern (descriptions repeat it even
  when the title doesn't: e.g. *Prison Is A 5-STAR HOTEL Here*,
  *Everybody Mines… Except Me*).
- **"Everyone/everybody": 35/100; "nobody/no one": 6/100.** Universal
  quantifiers do the world-building in one word.
- **ALL-CAPS emphasis word (≥3 letters): 40/100** (EVERYONE, NOBODY,
  BREATHING, SMART, HUSS, LIE/BIGGER, CHRISTMAS, DELETE, SHADOW, ONE).
  Usually exactly one concept word is shouted, not the whole title.
- **Ellipsis "…"/"...": 45/100** — the trailing-off cliffhanger, paired
  with the 😭 emoji in the Ryex house style (all 20 Ryex titles end
  `...😭#roblox #rblx #stories`).
- **Emoji in title: 61/100. Hashtags: 55/100** (mostly #roblox #rblx
  #stories / #shorts / #inthistown stacked at the end).
- **Numbers in title: only 7/100** (1,000 words, Floor -1→99, 10 jumps,
  1 thing, ONE lie). When used, the number *is* the rule.
- Title length: median **57 characters / 10 words** (range 8–99 chars,
  1–21 words). The 1-word titles belong to the highest-viewed channel in
  the set, so length alone predicts nothing — channel/series recognition
  substitutes for a descriptive title.

## Hook formula

Canonical spoken hook (from descriptions + the 3 local refs + the ytpuller
transcript sample, where 17/20 first sentences start "In this town" and end
at a median of 3.2 s):

> "In this town, [one absurd rule]. Everyone [lives with it in 2–3 quick
> gags: baker / teacher / mayor / grandma / dogs]. Except me."

Variants in the dataset:
1. **Everyone-X-except-me** (23 titles) — social exclusion / underdog.
2. **Rule statement, no exception in title** (53) — "touching the ground
   is forbidden", "SMART is banned", "you respawn", "secrets turn to mice".
   The exception arrives ~15–30 s in ("Me? …" in the transcript sample).
3. **Forbidden/taboo** — "NEVER go outside", "nobody is allowed to open
   this door… I opened it", "Never Count Your Neighbors at Midnight",
   "saying HUSS is FORBIDDEN". The title dares the viewer.
4. **Number/counter rule** — lies left, words per day, money/power/timer
   floating above the head. Instantly visual, thumbnail-friendly.
5. **Seasonal** (13 Christmas/Santa/Halloween) — same skeleton, holiday
   skin; Santa as enforcer/thief/Gifter.
6. **Huss/meme-sound** (9 titles mention huss/hush; 14 rule-labelled) —
   the originating "everybody goes out partying except me, huss huss huss"
   meme (see below) recycled as dance/funk/freeze-time/crush rules.

## Rule types (CSV classification, title-based)

| Rule type | n |
|---|---|
| Place / world-rule (lives on a boat/block/Jupiter, giant clock, coral, door) | 30 |
| Body / ability / power (fly, weak, tiny, breathing, sleep, off switch, respawn) | 28 |
| Huss / meme-sound (party, dance, funk, backwards huss) | 14 |
| Christmas / Santa / seasonal | 13 |
| Money / status / number (rich vs poor, pay with time, IQ is money) | 13 |
| Social taboo (other) | 2 |

A good rule in this dataset is: **one sentence, visual in one frame,
applies to literally everyone, and creates a daily-life inconvenience**
(mayor eats pizza with tweezers; grandma naps on a pool float; dogs wear
blue hoodies). Abstract rules (IQ is money) are immediately converted to a
visible counter/object.

## Escalation & twist/payoff (metadata + transcript sample)

Structure that recurs in descriptions and in the 20-transcript sample:

1. **Rule** (0–~3 s, one sentence).
2. **Town roll-call**: 3 escalating examples, usually ending on an
   authority figure (mayor/principal) or an animal doing the absurd thing.
3. **Exception**: hero can't/won't comply; laughed at.
4. **Training / workaround montage** ("huss huss huss" in party variants).
5. **Public test**: the biggest event of the year — game, party, ceremony,
   Christmas Eve, championship — in front of the whole town.
6. **Twist at ~2/3** (transcript sample median 66% of runtime): families
   seen there — *someone is not who they seem*, *the hero's difference is
   the answer*, *the rule hides more than it says*, *a trick/price*,
   *the world is not what it seems*.
7. **Payoff + reversal sting**: town copies the hero so he is the odd one
   out again (naps, partying), or one last callback line; comment-bait
   question ("What would YOU do? 👇", "Comment HUSS").

From titles/descriptions alone, 23/100 imply exception-becomes-answer /
role reversal and 14 imply a horror/mystery reveal; the rest are honestly
unlabelled. Serialisation is rare in titles (1 explicit "Part 1", plus
"Part 2 if this hits" in descriptions) — most are closed one-shot stories,
with compilations re-packaging them afterwards.

## Duration & views (only the 40 with source data — biased subset)

- Duration: median **152.5 s**, range 7–180 s; 37/40 run ≥2:00, only 2
  under 60 s (the 7 s *BREATHING* teaser and a 47 s glasses story).
  **This contradicts the "under 1 minute" description claims** on several
  search-result rows — the measured channels run 2:00–3:00. Nyxora's
  delivered examples (44–80 s) are shorter than this measured median;
  that is a deliberate format choice to confirm, not an error to "fix"
  silently.
- Views: median **2,148,580**, range 35,534–31,247,744; 27/40 above 1M,
  11/40 above 10M. Views are lifetime totals at source date, so newer
  uploads are disadvantaged; do not rank rules by views without age.
- Transcript sample pace: median 619 words at ~244 wpm (≈4 words/sec) —
  fast, continuous narration with almost no silence (matches the local
  refs: 0 silence events ≥0.3 s at −35 dB in all three).

## Origin note (from search sources, not the dataset)

Multiple secondary sources (townrule.com, fableclip.com, songseek.com,
Know Your Meme as cited there) trace the format to a Nov 2026 TikTok by
@larpniverse: "In this town, everybody goes out partying except me" +
breathy "huss, huss, huss" basketball training, over TEMPOREX's "Numbers".
Treat dates/view counts there as secondary-source claims. The practical
takeaway for the skill: the partying/huss variant is the meme root; the
rule/exception story format is the durable, copyable skeleton.

## Limitations

- Search snippets are a convenience sample, skewed to what the search
  engine indexed in Dec 2026 and to English titles (one Hindi, one
  Spanish/French-adjacent variant kept in search results but the final
  100 is almost entirely English).
- 60/100 rows have no views/duration; performance conclusions rest on the
  40-row subset from just 6 channels.
- Hook/rule/twist labels are single-coder, title-based classifications.
- No frame-level claims are made for the 100; see the 3-reference files.
