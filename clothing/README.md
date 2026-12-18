# Clothing, Faces & Avatars Catalog

Reference catalog for casting/dressing classic blocky avatars in "In This Town"
Shorts. Counts are exact and machine-verified (`wc -l`, JSON load):

| File | Rows | What it is |
|---|---|---|
| `classic-shirts-500.csv` | 500 + header | Classic shirts (assetType 11), first 500 of the source catalog, source order |
| `classic-t-shirts-500.csv` | 500 + header | Classic T-shirts (assetType 2), first 500 |
| `classic-pants-500.csv` | 500 + header | Classic pants (assetType 12), first 500 |
| `avatars-500.json` | 500 | Ready-made avatar combos, `avatar-001`…`avatar-500` |
| `classic-clothing-2100.csv` | 2100 + header | Full source catalog (700/700/700) the 500s were cut from |
| `faces.csv` | 378 + header | Engine faces + marketplace faces/accessories (see below) |
| `previews/*.jpg` | 3 | Contact-sheet previews of the 2100 catalog (shirts / t-shirts / pants) |
| `generate_catalog.py` | — | Deterministic generator (seed `20261218`); re-running rebuilds the 500s, `faces.csv`, and `avatars-500.json` byte-identically |
| `sources/*.json` | 2 | Raw Roblox API snapshots used for `faces.csv` (provenance) |

## Sources, and what Roblox blocked (checked 2026-12-18)

- **Clothing IDs/URLs** come from the pre-existing `classic-clothing-2100.csv`
  (700 shirts / 700 t-shirts / 700 pants, all IDs unique). Its `name`,
  `creator`, and `price_robux` columns are **blank** — Roblox returned 403 when
  that catalog was collected, and they are still blank here rather than guessed.
- **Catalog search API works**: `GET catalog.roblox.com/v1/search/items/details`
  with `category=Clothing&subcategory=ClassicShirts|ClassicTShirts|ClassicPants`
  returned 200 with real names/prices (assetTypes 11/2/12 confirmed). But it
  returns *popular* items, not details for our 1,500 specific IDs.
- **Bulk details blocked**: `POST catalog.roblox.com/v1/catalog/items/details`
  returned `403 XSRF token invalid` even with a token fetched from
  `auth.roblox.com`. Per-item `economy.roblox.com/v2/assets/<id>/details` works
  (200), but enriching 1,500 items one call at a time was not worth the rate-limit
  risk; enrich on demand for the few items a video actually references.
- **Classic faces don't surface in catalog search anymore**: `category=BodyParts`
  (with or without `Faces`/`Heads` subcategories) returns
  `400 Category subcategory selection not supported`, and keyword searches
  (`face`, `smile face`, `classic face`) return only dynamic-head bundles and
  face accessories (assetType 42) — zero classic faces (assetType 18).
  So `faces.csv` classic-face rows were seeded from web search results
  (well-known faces: Smile, Check It, Chill, Epic Face, …) and **every one was
  verified individually** via `economy.roblox.com` (name + `AssetTypeId: 18`)
  before inclusion: 30 verified, snapshot in
  `sources/classic-faces-economy-verified-2026-12-18.json`. No asset IDs were invented.
- **Face accessories** (glasses, lashes, beards — assetType 42, *not* classic
  faces) came straight from catalog search
  (`category=Accessories&subcategory=FaceAccessories`, 4 pages × 30 = 120),
  snapshot in `sources/face-accessories-api-2026-12-18.json`.

## `faces.csv` breakdown (378 rows)

Columns: `name, style, expression, catalog_url_or_source, asset_id,
asset_type_id, creator, price_robux, engine_file, notes`.

- `engine_named_face` × 47 — the renderer-ready named faces from
  `engine/faces/pack.json` (neutral, smile, smirk, scream, cry, …), with the
  exact eyes+mouth(+decal) files. **Use these in scenes.**
- `engine_eyes` × 90, `engine_mouth` × 84, `engine_decal` × 7 — every piece in
  `engine/faces/catalog.json`, mood-tagged, for custom `Eyes+mouth+decal` pairs.
- `marketplace_classic_face` × 30 — verified classic faces (reference/inspiration).
- `marketplace_face_accessory` × 120 — real catalog face accessories (reference).

See `../facial-reactions/README.md` for when to use each expression.

## Rights note (read before rendering)

Marketplace IDs, links, and preview thumbnails in this folder are **reference
only**. Classic clothing templates belong to their creators — do not download,
rip, trace, or redistribute them, and do not bake a creator's template into a
render as if it were ours. The renderer dresses avatars from
`procedural_outfit_spec` (original solid colors, stripes, plaid, aprons, motifs
generated in code), using catalog rows only as *inspiration* for what a role
wears (e.g. "mayor = navy suit + gold medal") and as links a human can open.
Same for faces: scene faces come from the engine's own face pack; marketplace
face rows are reference for expression ideas.

## `avatars-500.json` — how it's built, how to pick

500 combos, generated deterministically by `generate_catalog.py` (seed
`20261218`). 25 role archetypes × 20 variants each: hero, villain, mayor,
principal, teacher, cashier, police, doctor, rich_kid, poor_kid, mom, dad,
grandma, bully, best_friend, shopkeeper, farmer, scientist, superhero, zombie,
santa, elf, hacker, king, queen.

Each entry: `id`, `role_archetype`, real `shirt_id`/`tshirt_id`/`pants_id`
sampled from the 500-CSVs (each of the 500 IDs per type is used exactly once;
all 500 shirt+tshirt+pants combos are unique) with catalog URLs, `face`
(engine named face suited to the role), `hair_style`/`hair_asset_id` (from the
28 engine hair meshes in `engine/hair/index.json`), `hair_color`, `skin_tone`
(+hex), `accessory`, `color_palette`, and `procedural_outfit_spec`
(`shirt_color`, `pants_color`, `pattern`, `accent`, `tshirt_motif`) the
renderer can draw directly.

**Picking outfits as the agent:**

1. Cast by role first: filter `role_archetype`, then choose the variant whose
   palette/face fits the scene's tone (e.g. villain variants skew black/purple/
   red; hero variants bright primary + gold accent).
2. **Color-code characters and keep them consistent**: hero = bright/saturated,
   villain = dark + red/purple accent, rich_kid = gold/white/black, poor_kid =
   faded browns/greys with `patched` pattern, authority (mayor/principal/police)
   = navy/grey suits, santa/elf = red/green + white/gold. Once picked for a
   video, reuse the same `avatar-###` (or same palette+hair+face) in every scene
   so viewers track who is who at Shorts speed.
3. Two characters in one scene must differ in at least two of: shirt color,
   hair style/color, skin tone, accessory. Never put same-palette characters
   side by side.
4. Dress the render from `procedural_outfit_spec`, not from the marketplace
   template. Open the catalog URL only to sanity-check the *idea* (silhouette,
   color blocking) if needed.
5. Face in the combo is the character's *resting* face; swap per beat using
   `../facial-reactions/README.md` (keep the same face identity, change emotion).
