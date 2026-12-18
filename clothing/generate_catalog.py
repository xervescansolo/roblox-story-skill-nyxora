#!/usr/bin/env python3
"""Deterministic generator for the clothing/faces/avatars catalog.

Inputs (all local, no network):
  classic-clothing-2100.csv                  700 shirts / 700 t-shirts / 700 pants (IDs + catalog URLs)
  ../engine/faces/pack.json + catalog.json   engine face pack (47 named faces; 90 eyes / 84 mouths / 7 decals)
  ../engine/hair/index.json                  28 engine hair meshes
  sources/classic-faces-economy-verified-2026-12-18.json  30 classic faces verified via economy.roblox.com
  sources/face-accessories-api-2026-12-18.json            120 face accessories from catalog.roblox.com

Outputs: classic-{shirts,t-shirts,pants}-500.csv, faces.csv, avatars-500.json
Seed is fixed: re-running produces byte-identical avatars-500.json.
Marketplace IDs/URLs are reference only; procedural_outfit_spec designs are original.
"""
import csv, json, random
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SEED = 20261218

# ---------- clothing 500s: first 500 per category, source order preserved ----------
TYPE = {"Classic Shirts": ("classic_shirt", 11, "classic-shirts-500.csv"),
        "Classic T-Shirts": ("classic_tshirt", 2, "classic-t-shirts-500.csv"),
        "Classic Pants": ("classic_pants", 12, "classic-pants-500.csv")}
rows = list(csv.DictReader(open(HERE / "classic-clothing-2100.csv")))
picked = {}
for cat, (typ, asset_type, fname) in TYPE.items():
    sel = [r for r in rows if r["category"] == cat][:500]
    assert len(sel) == 500, (cat, len(sel))
    picked[typ] = sel
    with open(HERE / fname, "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["id", "type", "category", "name", "creator", "price_robux",
                    "catalog_url", "asset_type_id", "source", "notes"])
        for r in sel:
            w.writerow([r["id"], typ, cat, r["name"], r["creator"], r["price_robux"],
                        r["url"], asset_type, "classic-clothing-2100.csv",
                        "name/creator/price blank in source (Roblox 403 at collection); "
                        "ID+URL reference only, template belongs to its creator"])

# ---------- faces.csv ----------
pack = json.load(open(ROOT / "engine/faces/pack.json"))
cat = json.load(open(ROOT / "engine/faces/catalog.json"))
classic_faces = json.load(open(HERE / "sources/classic-faces-economy-verified-2026-12-18.json"))
face_acc = json.load(open(HERE / "sources/face-accessories-api-2026-12-18.json"))
face_rows = []
for name, (eyes, mouth, decal) in pack["faces"].items():
    face_rows.append([name, "engine_named_face", name, "engine/faces/pack.json", "", "",
                      "", "", "+".join(x for x in [eyes, mouth, decal] if x),
                      "renderer-ready named face; " + pack["credit"]])
for kind, key in [("engine_eyes", "eyes"), ("engine_mouth", "mouths"), ("engine_decal", "decals")]:
    for name, v in sorted(cat[key].items()):
        face_rows.append([name, kind, v.get("mood", "decal"), "engine/faces/catalog.json",
                          "", "", "", "", v["file"],
                          "pair eyes+mouth(+decal) per facepair rules; blink=" + v.get("blink", "")])
for d in classic_faces:
    if d.get("AssetTypeId") != 18:
        continue
    face_rows.append([d["Name"], "marketplace_classic_face", "", f"https://www.roblox.com/catalog/{d['AssetId']}",
                      d["AssetId"], 18, (d.get("Creator") or {}).get("Name", ""),
                      d.get("PriceInRobux") if d.get("PriceInRobux") is not None else "", "",
                      "verified 2026-12-18 via economy.roblox.com/v2/assets/<id>/details; "
                      "classic faces no longer surface in catalog search; reference only"])
for d in face_acc:
    face_rows.append([d["name"], "marketplace_face_accessory", "", f"https://www.roblox.com/catalog/{d['id']}",
                      d["id"], d["assetType"], d.get("creatorName", ""),
                      d.get("price") if d.get("price") is not None else "", "",
                      "catalog.roblox.com search Accessories/FaceAccessories 2026-12-18; "
                      "glasses/lashes/beards etc, NOT a classic face; reference only"])
with open(HERE / "faces.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["name", "style", "expression", "catalog_url_or_source", "asset_id",
                "asset_type_id", "creator", "price_robux", "engine_file", "notes"])
    w.writerows(face_rows)

# ---------- avatars-500.json ----------
# role -> (shirt colors, pants colors, accents, patterns, accessories, faces, motif)
ROLES = {
 "hero":        (["#2563EB","#DC2626","#059669","#7C3AED"], ["#1E3A8A","#111827","#374151"], ["#FACC15","#FFFFFF"], ["solid","chest_stripe","star_emblem"], ["red_cap","backpack","none"], ["determined","smile","happy","grin"], "star"),
 "villain":     (["#111827","#581C87","#7F1D1D","#1F2937"], ["#000000","#312E81"], ["#DC2626","#A855F7"], ["solid","dark_collar","jagged_stripe"], ["black_hood","dark_glasses","none"], ["smirk","sharp","fang","cool"], "lightning"),
 "mayor":       (["#1E40AF","#374151","#7C2D12"], ["#111827","#1F2937"], ["#FACC15","#E5E7EB"], ["suit_lapels","solid"], ["gold_chain_medal","top_hat","none"], ["smile","smirk","neutral"], "town_seal_circle"),
 "principal":   (["#4B5563","#7F1D1D","#1E3A8A"], ["#111827","#374151"], ["#FFFFFF","#FACC15"], ["suit_lapels","cardigan"], ["glasses","clipboard","none"], ["squint","determined","frown"], "book"),
 "teacher":     (["#F59E0B","#EC4899","#14B8A6","#F8FAFC"], ["#7C3AED","#92400E","#334155"], ["#FFFFFF","#111827"], ["cardigan","polka_dots","solid"], ["glasses","apple_pin","none"], ["smile","happy","wink"], "apple"),
 "cashier":     (["#22C55E","#F97316","#0EA5E9"], ["#1F2937","#78350F"], ["#FFFFFF","#FACC15"], ["apron","name_tag_stripe"], ["visor_cap","name_badge","none"], ["neutral","smile","bored"], "price_tag"),
 "police":      (["#1D4ED8","#1E3A8A"], ["#111827","#1E3A8A"], ["#FACC15","#E5E7EB"], ["badge_pocket","shoulder_stripes"], ["police_cap","badge","sunglasses"], ["determined","squint","neutral"], "shield"),
 "doctor":      (["#F8FAFC","#BAE6FD"], ["#0F766E","#334155","#F8FAFC"], ["#DC2626","#0EA5E9"], ["lab_coat","scrubs_vneck"], ["stethoscope","surgical_cap","none"], ["smile","determined","neutral"], "cross"),
 "rich_kid":    (["#FACC15","#F8FAFC","#111827","#EC4899"], ["#F8FAFC","#111827"], ["#F59E0B","#EC4899"], ["gold_trim","designer_stripe","solid"], ["gold_chain","designer_sunglasses","crown_pin"], ["smirk","cool","grin"], "crown"),
 "poor_kid":    (["#A16207","#6B7280","#92400E","#365314"], ["#57534E","#44403C"], ["#D6D3D1"], ["patched","faded_solid","stitched"], ["none","worn_cap"], ["sad","smile","shy","determined"], "patch_heart"),
 "mom":         (["#EC4899","#F472B6","#A78BFA","#FDE68A"], ["#7C3AED","#334155","#F8FAFC"], ["#FFFFFF","#FACC15"], ["floral_dots","cardigan","apron"], ["hair_bun_pin","tote_bag","none"], ["smile","happy","love","wink"], "flower"),
 "dad":         (["#0EA5E9","#65A30D","#F97316","#E7E5E4"], ["#78350F","#334155"], ["#FFFFFF","#111827"], ["plaid","polo_stripe","solid"], ["baseball_cap","mug","none"], ["grin","smile","bored","sleep"], "mug"),
 "grandma":     (["#C084FC","#F9A8D4","#FDE68A"], ["#6D28D9","#57534E"], ["#FFFFFF"], ["knit_cardigan","floral_dots"], ["round_glasses","shawl","none"], ["smile","happy","sleep","wink"], "yarn_ball"),
 "bully":       (["#DC2626","#111827","#EA580C"], ["#1F2937","#111827"], ["#FACC15","#FFFFFF"], ["jacket_stripe","solid"], ["backwards_cap","chain","none"], ["smirk","angry","teeth","cool"], "skull_simple"),
 "best_friend": (["#22D3EE","#A3E635","#FB7185","#FACC15"], ["#2563EB","#7C3AED"], ["#FFFFFF"], ["hoodie_pocket","stripe_sleeves","solid"], ["friendship_bracelet","backpack","none"], ["happy","grin","laugh","wink"], "smiley"),
 "shopkeeper":  (["#92400E","#166534","#9A3412"], ["#44403C","#1F2937"], ["#FDE68A","#FFFFFF"], ["apron","vest"], ["apron","visor_cap","none"], ["smile","smirk","neutral"], "coin"),
 "farmer":      (["#DC2626","#2563EB","#65A30D"], ["#1D4ED8","#78350F"], ["#FDE68A"], ["plaid","overalls_straps"], ["straw_hat","bandana","none"], ["grin","smile","determined"], "wheat"),
 "scientist":   (["#F8FAFC","#E0F2FE"], ["#334155","#111827"], ["#22D3EE","#A3E635"], ["lab_coat","pocket_protector"], ["safety_goggles","glasses","none"], ["glasses","determined","epic","oh"], "flask"),
 "superhero":   (["#DC2626","#2563EB","#7C3AED","#059669"], ["#1E3A8A","#DC2626","#111827"], ["#FACC15","#FFFFFF"], ["cape_suit","chest_emblem","belt"], ["cape","mask","none"], ["determined","grin","epic"], "bolt_emblem"),
 "zombie":      (["#365314","#57534E","#3F6212"], ["#292524","#44403C"], ["#84CC16","#78716C"], ["torn","patched","faded_solid"], ["none","torn_cap"], ["blank","dizzy","spiral","stare"], "stitched_patch"),
 "santa":       (["#DC2626"], ["#DC2626","#7F1D1D"], ["#FFFFFF","#111827"], ["fur_trim","belt_buckle"], ["santa_hat","white_beard","gift_sack"], ["happy","laugh","smile","grin"], "snowflake"),
 "elf":         (["#16A34A","#DC2626"], ["#166534","#DC2626"], ["#FACC15","#FFFFFF"], ["striped_leggings_top","collar_points"], ["elf_hat","pointy_ears","bell_belt"], ["happy","cute","wink","grin"], "bell"),
 "hacker":      (["#111827","#052E16","#1F2937"], ["#000000","#111827"], ["#22C55E","#22D3EE"], ["hoodie_pocket","circuit_lines"], ["hood","headphones","dark_glasses"], ["cool","smirk","stare","blank"], "terminal_prompt"),
 "king":        (["#7C2D12","#581C87","#991B1B","#F8FAFC"], ["#451A03","#312E81"], ["#FACC15","#FFFFFF"], ["royal_robe_trim","gold_trim"], ["gold_crown","cape","scepter"], ["smirk","determined","neutral","grin"], "crown"),
 "queen":       (["#F8FAFC","#EC4899","#7C3AED","#FACC15"], ["#F9A8D4","#E9D5FF"], ["#F59E0B","#FFFFFF"], ["royal_robe_trim","gem_dots"], ["gold_crown","winged_headdress","necklace"], ["smile","smirk","love","wink"], "gem"),
}
hair = json.load(open(ROOT / "engine/hair/index.json"))
HAIR = [(v["name"], k) for k, v in sorted(hair.items())]
HAIR_COLORS = ["black","dark_brown","brown","light_brown","blonde","platinum_blonde","white",
               "ginger","red","pink","blue","purple","green","silver_grey","gold"]
SKIN = [("classic_yellow","#F5CD30"),("pale_cream","#F8E3C0"),("light_peach","#F2C894"),
        ("warm_tan","#D9A066"),("golden_brown","#B07A45"),("deep_brown","#7C4A21"),
        ("rich_espresso","#54331A"),("cool_grey","#B8BCC4"),("mint_zombie","#A8C686")]
rng = random.Random(SEED)
roles = list(ROLES)
avatars, seen = [], set()
for i in range(500):
    role = roles[i % len(roles)]
    variant = i // len(roles)            # 0..19, each role appears exactly 20x
    shirts_c, pants_c, accents, patterns, accessories, faces, motif = ROLES[role]
    for attempt in range(1000):
        shirt = picked["classic_shirt"][(i * 37 + attempt * 101) % 500]
        tshirt = picked["classic_tshirt"][(i * 91 + 13 + attempt * 57) % 500]
        pants = picked["classic_pants"][(i * 53 + 7 + attempt * 149) % 500]
        key = (shirt["id"], tshirt["id"], pants["id"])
        if key not in seen:
            seen.add(key); break
    hair_name, hair_id = HAIR[rng.randrange(len(HAIR))]
    skin_name, skin_hex = SKIN[rng.randrange(len(SKIN))]
    shirt_color = shirts_c[(variant + rng.randrange(len(shirts_c))) % len(shirts_c)]
    pants_color = pants_c[rng.randrange(len(pants_c))]
    accent = accents[rng.randrange(len(accents))]
    avatars.append({
        "id": f"avatar-{i+1:03d}",
        "role_archetype": role,
        "shirt_id": int(shirt["id"]), "shirt_catalog_url": shirt["url"],
        "tshirt_id": int(tshirt["id"]), "tshirt_catalog_url": tshirt["url"],
        "pants_id": int(pants["id"]), "pants_catalog_url": pants["url"],
        "face": faces[variant % len(faces)],
        "hair_style": hair_name, "hair_asset_id": int(hair_id),
        "hair_catalog_url": f"https://www.roblox.com/catalog/{hair_id}",
        "hair_color": HAIR_COLORS[rng.randrange(len(HAIR_COLORS))],
        "skin_tone": skin_name, "skin_tone_hex": skin_hex,
        "accessory": accessories[variant % len(accessories)],
        "color_palette": [shirt_color, pants_color, accent],
        "procedural_outfit_spec": {
            "shirt_color": shirt_color, "pants_color": pants_color,
            "pattern": patterns[variant % len(patterns)], "accent": accent,
            "tshirt_motif": motif,
            "note": "original procedural design for the renderer; marketplace IDs above are reference only",
        },
    })
assert len(avatars) == 500 and len(seen) == 500
json.dump(avatars, open(HERE / "avatars-500.json", "w"), indent=1)
print("clothing 500x3, faces", len(face_rows), "avatars", len(avatars),
      "unique combos", len(seen))
