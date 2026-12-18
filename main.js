// main.js — In This Town Roblox Shorts skill: complete asset index + verifier
// © 2026 Nyxora. See LICENSE. Personal video-making permitted; no redistribution.
//
// WHY THIS FILE EXISTS
// The GitHub repo holds all code/docs/catalogs (264 text files). The
// 1001 binary assets (BGM/SFX audio, outfit/face/hair images, 3D kits,
// vehicles, textures, fonts, example + reference videos; ~119 MB)
// cannot live in git history sensibly, so they ship in the Release zip:
//   https://github.com/xervescansolo/roblox-story-skill-nyxora/releases/latest/download/in-this-town-roblox-shorts-skill.zip
// Run `python3 install.py` (or install.sh / install.ps1) to fetch + unpack them,
// then `node main.js verify` to check every file against the hashes below.
//
// USAGE
//   node main.js            summary of everything in the skill
//   node main.js missing    list assets not on disk yet (run install.py)
//   node main.js verify     hash-check every asset on disk
//   node main.js list bgm   list one category (bgm, sfx, outfits, faces, ...)
// As a library:  const skill = require('./main.js'); skill.bgm, skill.sfx, ...
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ROOT = __dirname;

const META = {
  name: 'in-this-town-roblox-shorts-skill',
  owner: 'Nyxora',
  repo: 'https://github.com/xervescansolo/roblox-story-skill-nyxora',
  releaseZip: 'https://github.com/xervescansolo/roblox-story-skill-nyxora/releases/latest/download/in-this-town-roblox-shorts-skill.zip',
  generated: '2026-12-18',
  totalFiles: 1264,
  filesInRepo: 263,
  binaryAssetsInReleaseZip: 1001,
  categories: {
  "audio": 3,
  "bgm": 14,
  "bgm-engine-copy": 14,
  "clothing-catalog": 13,
  "docs": 8,
  "engine-code": 98,
  "examples": 7,
  "faces": 182,
  "facial-reactions": 1,
  "fonts": 7,
  "hair": 29,
  "kits-3d": 458,
  "outfits": 299,
  "reference": 26,
  "scenes": 13,
  "sfx": 22,
  "styles": 1,
  "textures": 54,
  "vehicles": 12,
  "voicegen": 3
},
};

// Rotate BGM by story mood — never the same track every video.
const BGM_MOODS = {
  "bg.mp3": "licensed default town loop",
  "original-town-loop.mp3": "town / default",
  "original-calm-loop.mp3": "calm / emotional",
  "original-bouncy-loop.mp3": "comedy / school",
  "original-alpha-loop.mp3": "alpha / sigma",
  "original-suspense-loop.mp3": "suspense / reveal",
  "original-christmas-loop.mp3": "christmas / seasonal",
  "original-school-comedy-loop.mp3": "school comedy",
  "original-sad-loop.mp3": "sad",
  "original-victory-loop.mp3": "victory / ending",
  "original-horror-loop.mp3": "horror",
  "original-romance-loop.mp3": "romance",
  "original-chase-loop.mp3": "chase / action",
  "original-rich-loop.mp3": "rich / flex"
};

// 103 classic outfit designs in engine/outfits/<id>/ (outfit.json + shirt.webp + pants.webp)
const OUTFIT_IDS = ["2m4pqtf8fr", "2r29tq2tx7", "3k8c783f25", "3s5wnz2npk", "3xnp5p8svd", "3zvv8kxmzn", "47q2frgfc4", "4p5hkj3tjp", "4pxn8nvh93", "4rs8bwtfk6", "52tqcnzzr2", "5f3276g7xc", "5jd3rdxgvt", "64ck4nzhcz", "65xqfxfhvf", "66m6nfkkk5", "6836r5p5j8", "6jp7f2mhjx", "6trw8pkwvc", "76gq34qh84", "7vw97ptnfd", "844ksb22zs", "8s79hgdzwt", "8sbvxs8fn8", "8vhcscvh2k", "8x3txg5p56", "98m6tvmvxp", "9c98pk8wj5", "9fnbpnh4hg", "9tnr4xndfg", "b45wz9f4tv", "bk6hbfjth5", "bs99drrh68", "bv725964kw", "bv7j3snjrj", "bw73bbt4n5", "c87cf4dwxx", "c9mtvvzpmw", "catalog.json", "cfh658vg3d", "crrhhj7jtz", "crzrtk5j59", "dbm34dx33r", "dcv9p8sz3p", "fb9h38ngfr", "fjt4x3g3xh", "fs47bkm8kj", "fx88mpvt28", "g8zbjdp7fd", "gc5z4d2xtr", "gk3gpgdc4h", "grkk9npqgz", "gx5644md55", "h2czd8m8jz", "h3vd79nvnv", "hbcpc2mqd8", "hdxnhp6sgd", "j3r7hxc7x7", "jg84cdb259", "jn2jfxzdzj", "jrjf229ggb", "k7tp6w7r5z", "kx89xp9gtb", "kzdh2q39ds", "mbb74frbm5", "mc4ds5ngfs", "mkb74v6bbw", "nv7mdpm8nv", "p7vkh823v8", "pp82tjpzgs", "ppd4d43bs7", "pvnhcpmwpf", "pwkd5j2hf3", "q7hs73g2rw", "q9mn2wx3vw", "qctg2v8qmk", "qd84s3gh36", "qjvjp5q37q", "qp6gknhgtv", "qr28k9bxzd", "r78b3bm4sf", "rbct78dq7j", "rm87ztm565", "rx2325hwvf", "s8nt6rr2h4", "scv5hhg6hm", "sgds3xw4gw", "spq6mdz5tj", "tchkdtjh52", "tdnjf6p34s", "ttftk7rj8j", "txz9vh9rsr", "v475hfc7cx", "vjq539zsj8", "vz6gbmgq5t", "wjx88c224b", "x4m7bp4k92", "xdbz9xpxkp", "xg47fq5h7b", "xv2sj2qfbn", "z7zbcrjkz9", "zc2x7gxwjs", "zxbr6zf2dq"];

// Every file in the skill: path, size, sha256, category, and whether it is
// committed in the repo (true) or delivered via the Release zip (false).
const FILES = [
 {
  "path": ".env.example",
  "bytes": 356,
  "sha256": "2da643ef0e2327c99ca634d9446880b47028c04893f4ff9f6cf21e03c67cab86",
  "category": "docs",
  "inRepo": true
 },
 {
  "path": ".gitignore",
  "bytes": 170,
  "sha256": "601663ee7c11b3e8dba87b7c511f28c2fa2bb196f350a39d8861435d85bfdead",
  "category": "docs",
  "inRepo": true
 },
 {
  "path": "LICENSE",
  "bytes": 2268,
  "sha256": "96b88c94edb133e53108b5d27757e48abcfa8dc3f0b72f2d23bb5c1245d810f0",
  "category": "docs",
  "inRepo": true
 },
 {
  "path": "README.md",
  "bytes": 9922,
  "sha256": "d64c782ddb809ce5a15aca77c8f3a8cb877a892995ea61ae8254783cbd6fb206",
  "category": "docs",
  "inRepo": true
 },
 {
  "path": "SKILL.md",
  "bytes": 18396,
  "sha256": "3c08d217c05ec9b9be98665cb7ffdacbdeeadafd3973906b8486e3c0fe6e0d3c",
  "category": "docs",
  "inRepo": true
 },
 {
  "path": "audio/bgm/LICENSE-bg.mp3.txt",
  "bytes": 1063,
  "sha256": "0c88b6c1afe23ba94a2326eb289868fa4bb24edfd6994ad0c6bb7f2f2ed517e2",
  "category": "audio",
  "inRepo": true
 },
 {
  "path": "audio/bgm/README.md",
  "bytes": 3106,
  "sha256": "7539b740d516fbdc596aeb50be6df9f6afe1824601e314e1a78107d13ce72fe8",
  "category": "audio",
  "inRepo": true
 },
 {
  "path": "audio/bgm/bg.mp3",
  "bytes": 3595636,
  "sha256": "7b290b40840d0bb62bd3096848da665f36cf41502efc32242ac724dc46cd8b61",
  "category": "bgm",
  "inRepo": false
 },
 {
  "path": "audio/bgm/generate-bgm.py",
  "bytes": 7864,
  "sha256": "4b7238a265a2200b501479f7a07c4b852331213af83fef3e5248975c88d6ec03",
  "category": "audio",
  "inRepo": true
 },
 {
  "path": "audio/bgm/original-alpha-loop.mp3",
  "bytes": 576828,
  "sha256": "2f81499852e8ff78701d9b123804b7891ab3d3f78db4b9c354cd16d570bec3cb",
  "category": "bgm",
  "inRepo": false
 },
 {
  "path": "audio/bgm/original-bouncy-loop.mp3",
  "bytes": 504730,
  "sha256": "f5194013c13bdab41aca9e6f050128c48795a44c245b9c096fe740fe82e8fb93",
  "category": "bgm",
  "inRepo": false
 },
 {
  "path": "audio/bgm/original-calm-loop.mp3",
  "bytes": 576828,
  "sha256": "94fc71efffdb21305b2ac093555ea62cf3230c08e08adce146773f4849dcc051",
  "category": "bgm",
  "inRepo": false
 },
 {
  "path": "audio/bgm/original-chase-loop.mp3",
  "bytes": 504730,
  "sha256": "079dd07374f1daaaa3c15088592d2528c01c588138120c6c813eae84bfc93190",
  "category": "bgm",
  "inRepo": false
 },
 {
  "path": "audio/bgm/original-christmas-loop.mp3",
  "bytes": 576828,
  "sha256": "85edb8743bf3fc42f4c4585f0ef71a46154ccc731299af54ee4ffa1f6639f845",
  "category": "bgm",
  "inRepo": false
 },
 {
  "path": "audio/bgm/original-horror-loop.mp3",
  "bytes": 648926,
  "sha256": "c0fa26d3d45c68d0df00697b3b36baf271f0b5a3a1423898a479e7baaffa1141",
  "category": "bgm",
  "inRepo": false
 },
 {
  "path": "audio/bgm/original-rich-loop.mp3",
  "bytes": 576828,
  "sha256": "8dcb8e30226ecf3fd48744c2cdcc5b4505449a5e9d154bccd5de7db00dba440f",
  "category": "bgm",
  "inRepo": false
 },
 {
  "path": "audio/bgm/original-romance-loop.mp3",
  "bytes": 576828,
  "sha256": "9243deb102c9799f4067185ef4d7ccbb4abdf1c597eecbfcab4eb193af49a17a",
  "category": "bgm",
  "inRepo": false
 },
 {
  "path": "audio/bgm/original-sad-loop.mp3",
  "bytes": 648926,
  "sha256": "e5073b3428bedd1fc0651a7434356e18dfa0e7c7e2effc1e02688ef070c8357b",
  "category": "bgm",
  "inRepo": false
 },
 {
  "path": "audio/bgm/original-school-comedy-loop.mp3",
  "bytes": 504730,
  "sha256": "42cbafa3866f779eddf438f76e67b4adc8b870da3ddc753a9fbb260d19caf24f",
  "category": "bgm",
  "inRepo": false
 },
 {
  "path": "audio/bgm/original-suspense-loop.mp3",
  "bytes": 576828,
  "sha256": "60b035264adcc06cd329c1346c8c5f287c7caf0df06bf116155f2ab05dc99bc0",
  "category": "bgm",
  "inRepo": false
 },
 {
  "path": "audio/bgm/original-town-loop.mp3",
  "bytes": 576828,
  "sha256": "fa4a9203553333d86c4023525fbe1a19e187b51936b87bff9d51ed88149f09fb",
  "category": "bgm",
  "inRepo": false
 },
 {
  "path": "audio/bgm/original-victory-loop.mp3",
  "bytes": 504730,
  "sha256": "b6f99146e41cb21f4276851036b5c12dd2ead182b218a7ed07c535a2f6e56a03",
  "category": "bgm",
  "inRepo": false
 },
 {
  "path": "audio/sfx/break.wav",
  "bytes": 109446,
  "sha256": "3283800de7159d7f553cda82be67ba827c45597a9fc0456d065b398aae47e689",
  "category": "sfx",
  "inRepo": false
 },
 {
  "path": "audio/sfx/camera.wav",
  "bytes": 79458,
  "sha256": "7521b89da4e83ab2261dc832c290c09b3ee1f0e318f2382f95515deb33a31001",
  "category": "sfx",
  "inRepo": false
 },
 {
  "path": "audio/sfx/click.wav",
  "bytes": 64590,
  "sha256": "daaecfd0e2c89753db849df0801e68000e17cb647fd2036ff20b580bd73e75de",
  "category": "sfx",
  "inRepo": false
 },
 {
  "path": "audio/sfx/drop.wav",
  "bytes": 70638,
  "sha256": "41d5c2e479ac6b085913c88636a170495b8d3f86836e142c6c78dfaa50f17119",
  "category": "sfx",
  "inRepo": false
 },
 {
  "path": "audio/sfx/hit.wav",
  "bytes": 565842,
  "sha256": "172bc1e0402702f87319ba8273b6768b476364a04248aeb8dbcd1a7c65c43798",
  "category": "sfx",
  "inRepo": false
 },
 {
  "path": "audio/sfx/pop.wav",
  "bytes": 50896,
  "sha256": "eb534f97f5fdfe7300b94a32824815f779c2027f0cfe05d3a6522d28711bf430",
  "category": "sfx",
  "inRepo": false
 },
 {
  "path": "audio/sfx/snap.wav",
  "bytes": 42414,
  "sha256": "080d22354f10fb1fa40f3ef6c39de45152abf2746d097e4368040648be09f5b5",
  "category": "sfx",
  "inRepo": false
 },
 {
  "path": "audio/sfx/ting.wav",
  "bytes": 163850,
  "sha256": "c1de39cd344542c7263f19ef91fcc65fd1b4867d335c178726079ead236e1463",
  "category": "sfx",
  "inRepo": false
 },
 {
  "path": "audio/sfx/whoosh-1.wav",
  "bytes": 88278,
  "sha256": "c4a34d42658098a143ee17e75e5c1fe576b5dad12bf1f17b4d9879f9ff090001",
  "category": "sfx",
  "inRepo": false
 },
 {
  "path": "audio/sfx/whoosh-2.wav",
  "bytes": 88278,
  "sha256": "ef3171d43add0b7c016cf00dfe531f3ce635f61f4f4ef06e181f5912efb3294e",
  "category": "sfx",
  "inRepo": false
 },
 {
  "path": "audio/sfx/whoosh-3.wav",
  "bytes": 97454,
  "sha256": "6394c5ad8f07b149751cf96b8825539d458e2f3c22bd8bbbe60468d1edde5ed1",
  "category": "sfx",
  "inRepo": false
 },
 {
  "path": "clothing/README.md",
  "bytes": 6822,
  "sha256": "0b4ff0a5c659674e6565503d9d03e7e2dc68bf0f847a03d0ae4bd40a6a9cd509",
  "category": "clothing-catalog",
  "inRepo": true
 },
 {
  "path": "clothing/avatars-500.json",
  "bytes": 488499,
  "sha256": "d4e79cdcb583daa0c291d02cb887b3c430e853b798257d10a981d3d18417b2a2",
  "category": "clothing-catalog",
  "inRepo": true
 },
 {
  "path": "clothing/classic-clothing-2100.csv",
  "bytes": 171056,
  "sha256": "a306db89f54d611664eea48f8172235903ed68801649876cf4e87d55740443ea",
  "category": "clothing-catalog",
  "inRepo": true
 },
 {
  "path": "clothing/classic-pants-500.csv",
  "bytes": 121718,
  "sha256": "0f4e4c0131a4bcf0f822b255da67b37aecec2a3634a4a0c8f033dc1a3c3c9267",
  "category": "clothing-catalog",
  "inRepo": true
 },
 {
  "path": "clothing/classic-shirts-500.csv",
  "bytes": 122168,
  "sha256": "729f4cd263a56fd2074c52462c46ac5a623f8369968aeb948fe8efac50221f60",
  "category": "clothing-catalog",
  "inRepo": true
 },
 {
  "path": "clothing/classic-t-shirts-500.csv",
  "bytes": 123038,
  "sha256": "9b7e3db998dbe0021951ee7e878082340773839cc1468cd227e32c7401d5c224",
  "category": "clothing-catalog",
  "inRepo": true
 },
 {
  "path": "clothing/faces.csv",
  "bytes": 74123,
  "sha256": "da8319b7cec0a4f45195907456527ef571faa610993494cef788a1a89589ae3e",
  "category": "clothing-catalog",
  "inRepo": true
 },
 {
  "path": "clothing/generate_catalog.py",
  "bytes": 12711,
  "sha256": "0fbf5efb52dc529accc69b764e0b931165b161673094e795ec566870cd983db0",
  "category": "clothing-catalog",
  "inRepo": true
 },
 {
  "path": "clothing/previews/classic-pants-preview.jpg",
  "bytes": 348615,
  "sha256": "8bb0752dd42bf80e63350984d553c573193d4d96b1d81e61a871f3e6199ce4ea",
  "category": "clothing-catalog",
  "inRepo": false
 },
 {
  "path": "clothing/previews/classic-shirts-preview.jpg",
  "bytes": 371976,
  "sha256": "5f9b19a1a26124d346a630b67e58372df71a6e5e5559135dab0bb6143d014b77",
  "category": "clothing-catalog",
  "inRepo": false
 },
 {
  "path": "clothing/previews/classic-t-shirts-preview.jpg",
  "bytes": 491397,
  "sha256": "369cff09b91eb64e93fb5642362f69aab98ed20d7223ebe3cacc2f0810cb0ee8",
  "category": "clothing-catalog",
  "inRepo": false
 },
 {
  "path": "clothing/sources/classic-faces-economy-verified-2026-12-18.json",
  "bytes": 31659,
  "sha256": "63fd1179833aa85c36228233dc34f722d79c9498c5c86bbe0c7d8ed413bc5a4f",
  "category": "clothing-catalog",
  "inRepo": true
 },
 {
  "path": "clothing/sources/face-accessories-api-2026-12-18.json",
  "bytes": 119976,
  "sha256": "2892c770ed7ff8e60192fbdf1c65c6a03a6d1c82522912b9e437c0d16b3fa953",
  "category": "clothing-catalog",
  "inRepo": true
 },
 {
  "path": "engine/.gitignore",
  "bytes": 34,
  "sha256": "3b3a505f4f9b3f1903a52795ea19c796c8b9180ce5aec1f372dfd4911b3d91e0",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/DIRECTING.md",
  "bytes": 27357,
  "sha256": "2ff5faff75b5fa573d7dcdbe23cb2b44840757f4c8c68af1901a356d65647efc",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/VERSION",
  "bytes": 10,
  "sha256": "30e80cbec5e8ba766b6a8fabf4dde278686f90eb4a5938f7a5098626a85ba7fd",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/assets.mjs",
  "bytes": 2975,
  "sha256": "5f58c64097b52b0d30cbb71e15735a8dd4df70aaf2104fb334cd9539e3977fc5",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/audio/LICENSE-claude-animated-shorts",
  "bytes": 1063,
  "sha256": "0c88b6c1afe23ba94a2326eb289868fa4bb24edfd6994ad0c6bb7f2f2ed517e2",
  "category": "engine-code",
  "inRepo": false
 },
 {
  "path": "engine/audio/bg.mp3",
  "bytes": 3595636,
  "sha256": "7b290b40840d0bb62bd3096848da665f36cf41502efc32242ac724dc46cd8b61",
  "category": "bgm-engine-copy",
  "inRepo": false
 },
 {
  "path": "engine/audio/dsp.mjs",
  "bytes": 11150,
  "sha256": "3ac0059d950d0c63244aad8fd3e37ea9c8bb751a2b6831166c9cae5c1d28508f",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/audio/instruments.mjs",
  "bytes": 6845,
  "sha256": "6bef2ceb7f588c1c7efb86e9fb66228a09eaa2373a3cbcf479f84017bca29357",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/audio/original-alpha-loop.mp3",
  "bytes": 576828,
  "sha256": "2f81499852e8ff78701d9b123804b7891ab3d3f78db4b9c354cd16d570bec3cb",
  "category": "bgm-engine-copy",
  "inRepo": false
 },
 {
  "path": "engine/audio/original-bouncy-loop.mp3",
  "bytes": 504730,
  "sha256": "f5194013c13bdab41aca9e6f050128c48795a44c245b9c096fe740fe82e8fb93",
  "category": "bgm-engine-copy",
  "inRepo": false
 },
 {
  "path": "engine/audio/original-calm-loop.mp3",
  "bytes": 576828,
  "sha256": "94fc71efffdb21305b2ac093555ea62cf3230c08e08adce146773f4849dcc051",
  "category": "bgm-engine-copy",
  "inRepo": false
 },
 {
  "path": "engine/audio/original-chase-loop.mp3",
  "bytes": 504730,
  "sha256": "079dd07374f1daaaa3c15088592d2528c01c588138120c6c813eae84bfc93190",
  "category": "bgm-engine-copy",
  "inRepo": false
 },
 {
  "path": "engine/audio/original-christmas-loop.mp3",
  "bytes": 576828,
  "sha256": "85edb8743bf3fc42f4c4585f0ef71a46154ccc731299af54ee4ffa1f6639f845",
  "category": "bgm-engine-copy",
  "inRepo": false
 },
 {
  "path": "engine/audio/original-horror-loop.mp3",
  "bytes": 648926,
  "sha256": "c0fa26d3d45c68d0df00697b3b36baf271f0b5a3a1423898a479e7baaffa1141",
  "category": "bgm-engine-copy",
  "inRepo": false
 },
 {
  "path": "engine/audio/original-rich-loop.mp3",
  "bytes": 576828,
  "sha256": "8dcb8e30226ecf3fd48744c2cdcc5b4505449a5e9d154bccd5de7db00dba440f",
  "category": "bgm-engine-copy",
  "inRepo": false
 },
 {
  "path": "engine/audio/original-romance-loop.mp3",
  "bytes": 576828,
  "sha256": "9243deb102c9799f4067185ef4d7ccbb4abdf1c597eecbfcab4eb193af49a17a",
  "category": "bgm-engine-copy",
  "inRepo": false
 },
 {
  "path": "engine/audio/original-sad-loop.mp3",
  "bytes": 648926,
  "sha256": "e5073b3428bedd1fc0651a7434356e18dfa0e7c7e2effc1e02688ef070c8357b",
  "category": "bgm-engine-copy",
  "inRepo": false
 },
 {
  "path": "engine/audio/original-school-comedy-loop.mp3",
  "bytes": 504730,
  "sha256": "42cbafa3866f779eddf438f76e67b4adc8b870da3ddc753a9fbb260d19caf24f",
  "category": "bgm-engine-copy",
  "inRepo": false
 },
 {
  "path": "engine/audio/original-suspense-loop.mp3",
  "bytes": 576828,
  "sha256": "60b035264adcc06cd329c1346c8c5f287c7caf0df06bf116155f2ab05dc99bc0",
  "category": "bgm-engine-copy",
  "inRepo": false
 },
 {
  "path": "engine/audio/original-town-loop.mp3",
  "bytes": 576828,
  "sha256": "fa4a9203553333d86c4023525fbe1a19e187b51936b87bff9d51ed88149f09fb",
  "category": "bgm-engine-copy",
  "inRepo": false
 },
 {
  "path": "engine/audio/original-victory-loop.mp3",
  "bytes": 504730,
  "sha256": "b6f99146e41cb21f4276851036b5c12dd2ead182b218a7ed07c535a2f6e56a03",
  "category": "bgm-engine-copy",
  "inRepo": false
 },
 {
  "path": "engine/audio/sfx-kit/break.wav",
  "bytes": 109446,
  "sha256": "3283800de7159d7f553cda82be67ba827c45597a9fc0456d065b398aae47e689",
  "category": "sfx",
  "inRepo": false
 },
 {
  "path": "engine/audio/sfx-kit/camera.wav",
  "bytes": 79458,
  "sha256": "7521b89da4e83ab2261dc832c290c09b3ee1f0e318f2382f95515deb33a31001",
  "category": "sfx",
  "inRepo": false
 },
 {
  "path": "engine/audio/sfx-kit/click.wav",
  "bytes": 64590,
  "sha256": "daaecfd0e2c89753db849df0801e68000e17cb647fd2036ff20b580bd73e75de",
  "category": "sfx",
  "inRepo": false
 },
 {
  "path": "engine/audio/sfx-kit/drop.wav",
  "bytes": 70638,
  "sha256": "41d5c2e479ac6b085913c88636a170495b8d3f86836e142c6c78dfaa50f17119",
  "category": "sfx",
  "inRepo": false
 },
 {
  "path": "engine/audio/sfx-kit/hit.wav",
  "bytes": 565842,
  "sha256": "172bc1e0402702f87319ba8273b6768b476364a04248aeb8dbcd1a7c65c43798",
  "category": "sfx",
  "inRepo": false
 },
 {
  "path": "engine/audio/sfx-kit/pop.wav",
  "bytes": 50896,
  "sha256": "eb534f97f5fdfe7300b94a32824815f779c2027f0cfe05d3a6522d28711bf430",
  "category": "sfx",
  "inRepo": false
 },
 {
  "path": "engine/audio/sfx-kit/snap.wav",
  "bytes": 42414,
  "sha256": "080d22354f10fb1fa40f3ef6c39de45152abf2746d097e4368040648be09f5b5",
  "category": "sfx",
  "inRepo": false
 },
 {
  "path": "engine/audio/sfx-kit/ting.wav",
  "bytes": 163850,
  "sha256": "c1de39cd344542c7263f19ef91fcc65fd1b4867d335c178726079ead236e1463",
  "category": "sfx",
  "inRepo": false
 },
 {
  "path": "engine/audio/sfx-kit/whoosh-1.wav",
  "bytes": 88278,
  "sha256": "c4a34d42658098a143ee17e75e5c1fe576b5dad12bf1f17b4d9879f9ff090001",
  "category": "sfx",
  "inRepo": false
 },
 {
  "path": "engine/audio/sfx-kit/whoosh-2.wav",
  "bytes": 88278,
  "sha256": "ef3171d43add0b7c016cf00dfe531f3ce635f61f4f4ef06e181f5912efb3294e",
  "category": "sfx",
  "inRepo": false
 },
 {
  "path": "engine/audio/sfx-kit/whoosh-3.wav",
  "bytes": 97454,
  "sha256": "6394c5ad8f07b149751cf96b8825539d458e2f3c22bd8bbbe60468d1edde5ed1",
  "category": "sfx",
  "inRepo": false
 },
 {
  "path": "engine/audio/sfx-mix.mjs",
  "bytes": 3330,
  "sha256": "4afdb64ce28ef2deaf05003870ba86ca2e87f50f9c9b5bcd41d4ed68826ac40a",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/audio/sfx-plan.mjs",
  "bytes": 4376,
  "sha256": "b13ed595099283ee4cb1faf6f01f2b6a2381b2914fa24af2722e5118e03c1400",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/audio/sfx.mjs",
  "bytes": 9293,
  "sha256": "8e75f72ae4e0477f0b147727c2b8f960a6df4ab8dbb22734b80cfb711e7625eb",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/audio/soundtrack.mjs",
  "bytes": 18171,
  "sha256": "4fd1b637f06243fb7f21a65afcb792cf5b44dd2d5b27e84ab2d3d77c3c5aa758",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/character.mjs",
  "bytes": 5276,
  "sha256": "372cc5c56f2442ab054ce2cf8ec4d5a5a977878691f35c7f217a65b6840bc3b6",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/custom/chant-bubbles.js",
  "bytes": 1602,
  "sha256": "712efdf2c3ebe7af85f327c82ee85ecbcf84aa3ff917a8a39601f4b1380796c0",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/custom/clock.js",
  "bytes": 3940,
  "sha256": "64daf331645b90693ce10153d17eb6e7ac78f6442360f673084b4f875bfa089d",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/custom/comment-counter.js",
  "bytes": 1372,
  "sha256": "eab5df5f9076cebcdb87e881f9cf2857437e6f66441f5532d9addf935507f44f",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/custom/letter-card.js",
  "bytes": 3510,
  "sha256": "68fc75062758bac780703796e9bcaa1a7af5e165c2514e4c71e3459cc64f68b1",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/custom/portal.js",
  "bytes": 2205,
  "sha256": "477ee7bede9146d570cc6ec92513a0747dc7d0f1ecfca58e35027c0b3780ba19",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/custom/question-marks.js",
  "bytes": 1049,
  "sha256": "502785da14907e3a69748bd03929e26df06d28ffac4b16745e5ef394669b37be",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/custom/raining-ducks.js",
  "bytes": 1587,
  "sha256": "5174be31b32ed828926618be273a981ae8127601d94cf42e01d779845112f26b",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/custom/speech-bubble.js",
  "bytes": 2911,
  "sha256": "2341e38f76a59d26167798533cbf11e2d6d0667f612b85c343cce2e38ce69e48",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/custom/stat-badge.js",
  "bytes": 1370,
  "sha256": "2cc09c51ed3e5486b23870c0c18f3804a02ab1db4552bb5905fe24f4fd61c7c6",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/custom/thought-bubble.js",
  "bytes": 4392,
  "sha256": "c844cd1ef64200b66e0cf6ba66873751100be06d96fc127a5a5952472a8d79aa",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/docs/api.md",
  "bytes": 42526,
  "sha256": "2f097022c0c07fc73b40ec9fbdd782f831109d304ef742409b406d82ae59c50e",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/docs/engagement-loop.md",
  "bytes": 5505,
  "sha256": "5222aea59714cec5346c9111466ddbd5486eb426a09ad198c5cfd5a455f1ffa7",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/docs/examples.md",
  "bytes": 14638,
  "sha256": "a4bde7ac12dcdcb41f2c68468a29ab90310da3116d4ee46e0783a38069e5d67a",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/docs/look.md",
  "bytes": 10344,
  "sha256": "f964f79192309f2e11fd26b87c026e406e1c5eb2febcc98be97a93aa3b8bb6c8",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/docs/playbook.md",
  "bytes": 12260,
  "sha256": "28ae5634419cbf9e3545eeaa69aa66bdf28cda201965d703094201e1ce4d5841",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/docs/script.md",
  "bytes": 14772,
  "sha256": "8032454caf6c01eda9ced9abbd5029bce49323c3c302b917344a27a278df6fa3",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/docs/town-story-examples.md",
  "bytes": 5353,
  "sha256": "582d7e64a84e0ff714c946f201486ca0d1b2dcb2ebe84a2c00213e585b701691",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/docs/town-story.md",
  "bytes": 6616,
  "sha256": "131c2d9af600ce08821962d6c449e8d0ec8ad0c61503d2033b727bfd6ec48372",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/engine.js",
  "bytes": 15473,
  "sha256": "7c9d61cd3222b8208e8bc762c5697cfb53c8bb445f8d0f9cddd22cef01f7b211",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/faces/catalog.json",
  "bytes": 17552,
  "sha256": "e1e45c6739c76e2df4c746c8dd3352ab0b285e69c4ad8348ded309dbf7da60af",
  "category": "faces",
  "inRepo": true
 },
 {
  "path": "engine/faces/decal-Angry.png",
  "bytes": 23129,
  "sha256": "2196cf1cddf713088158dad942b9f939fe8c7944681b16fbdf6236d99c389f72",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/decal-Blush.png",
  "bytes": 8710,
  "sha256": "44cbc88fb3c25da246bc495717a778bc3cc0dd4af08ea5ab42f5032f7808d956",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/decal-Bruise.png",
  "bytes": 23789,
  "sha256": "d493765278a89feb1fc10277b2a488bbfc6bc04d74c6ad54951f8f7909c6b26f",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/decal-CartoonyTearDro.png",
  "bytes": 4499,
  "sha256": "786a6a2f422e0b30ab7f01c7c0f1a55ec4b08995a71758c2abc885ff3af1be38",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/decal-Normal.png",
  "bytes": 3690,
  "sha256": "3950e63c147e70e8618f6dd0416fe3ff46d455d62a88bdac3d9201171262bf8b",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/decal-TearDrop.png",
  "bytes": 7111,
  "sha256": "53cc22c82c1a3561e4db9189dc6e9ad8df482587abad736d68eccebcbd97b75e",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/decal-TearDrops.png",
  "bytes": 5595,
  "sha256": "bc64ea8c0ed1be355330c4ac7606ca8b991ede3f31ecc88f74d6850960fb5506",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-AngryBlink.png",
  "bytes": 3440,
  "sha256": "82a13cfdd6530edd5b4306d83a009b3916504178a852353b193312199e612c70",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-AngryEyes.png",
  "bytes": 6080,
  "sha256": "6892149b4e7a3fef6f5ae1464066664fc94332f12d4132451b21b48379994994",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-AngryEyesBEST.png",
  "bytes": 4561,
  "sha256": "5e9906d1ffa6f008c488035576be4856cb0f0d0fcaf3a50046e60ec39ac594fa",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-AngryEyesiv.png",
  "bytes": 5717,
  "sha256": "6aad7b7ccbc7a33bbc63cd486ab8714c16f60b9766df3395057561835a822588",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-AngrySquint.png",
  "bytes": 3446,
  "sha256": "648fb2e82f4b76578a6c0b4d2aa91e835f2aad881a62aaf2b8069b333a27ca8a",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-AngrySquintBetter.png",
  "bytes": 3547,
  "sha256": "2a3bd766cf572f2753b5edad62dc42be43ed22061cba30ab78e2b443676f3c34",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-Blink.png",
  "bytes": 1179,
  "sha256": "a9d1bc0c655882ca9ebc2dcceaaf46d10716c927ce85c34bb9c7cba0447b3a5f",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-Blinkeyebrow.png",
  "bytes": 1741,
  "sha256": "cabdbc7e9a7bbda93490eef2ec162cb1e4db75945df8d66014975c2949e611d5",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-ClosedEyes.png",
  "bytes": 1238,
  "sha256": "b2f8e71067713ace70ffa37002890c1e9bbe1c566b0250871675f64450d686ce",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-ConfusedBlink.png",
  "bytes": 2487,
  "sha256": "e86e7e20377eb7856a432d811face3259ac683fefab5af4505f46746687e7745",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-ConfusedBlinkiv.png",
  "bytes": 2493,
  "sha256": "442cf1a0b2c54cf794452a5d6b9a6fcfd767b37bee16a59e470691852743f415",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-Cute1.png",
  "bytes": 2081,
  "sha256": "abd32a964f2b00f881e64c74523cf3f9146fe161655435eaa2c161989d199ea3",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-Cute1iv.png",
  "bytes": 2064,
  "sha256": "27e3def45ab6d8b959611918e72b67ab2a6b03f297eced9b9c51d9c9106c584a",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-Cute2.png",
  "bytes": 3491,
  "sha256": "9d35ba5b567df9d3717d15115aa2ef32ef28178360e2c9c79e699f3024f75eee",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-Cute2iv.png",
  "bytes": 3497,
  "sha256": "2a2a142cfb36f4d5a010a2335dd3a3e287db7bd09b1d89ad30f53c87e0032d6f",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-Dead.png",
  "bytes": 2767,
  "sha256": "43e5b886a2dbd12f87c97c2ee2d7e8e882c8ae15092a2cacf9652b2125d628f3",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-Dead2.png",
  "bytes": 6129,
  "sha256": "26d5f54ddba84faf90ceb0a5d1eae6a8cccfde3dc418d33482dd0b45cf7a2aec",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-Deadiv.png",
  "bytes": 2749,
  "sha256": "b0c7da5813f88d991011c3094f8c69ed7f4ab195ae1deb0d7407b128f4afc00e",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-DefaultHappyFaceEyes.png",
  "bytes": 3862,
  "sha256": "a0c2eaebc6eba1b11aef766bef463bc840960c80b4dd658c31d26b885cb4b4fb",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-DefaultHappyFaceEyesbutupsidedowm.png",
  "bytes": 3398,
  "sha256": "e799acea8c154278b828e50bc1e93e7ec0323953c06237be8ca2159bd535b22d",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-Excited.png",
  "bytes": 3445,
  "sha256": "24a6dd5ee8af6944fff5922b2301d5b07c0ac77e3891b3df18515b71097cad76",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-Grumpy.png",
  "bytes": 1583,
  "sha256": "e2d94a26eee7119bf066bd3341a685d2b766451b2d7b0441fe8916d0637548ed",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-Happy.png",
  "bytes": 5501,
  "sha256": "b071b2a88d766163d277a7037452cc24caac4d5cc45c407a3d8f3e5c7ef23bc2",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-Happy2.png",
  "bytes": 5083,
  "sha256": "df1a65bca83f4c15b38724c6cf64e4a3408bc39bc18551e02e9837b277121a70",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-HardBlink.png",
  "bytes": 5556,
  "sha256": "c4397a249a7ac3e508f5a6a4de725fc73ab6508b5a3c3fc3ba4b9ffa0e9c3439",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-HardBlink2.png",
  "bytes": 5125,
  "sha256": "f2c76250bfa65e262bdb194e46ed59e61862b23bea58c28d3bdaf35ffcf96f5d",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-Normal.png",
  "bytes": 2119,
  "sha256": "ceeeeff1b5a816aa03d71b602f221712a192a263fdf496c17854504f046ebee5",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-Normal2.png",
  "bytes": 1483,
  "sha256": "e3235c25a4f1761a9c32d2e8e603e8240832662a7ea3c77c8dddeb17f86f3dc2",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-Normal3.png",
  "bytes": 1679,
  "sha256": "e9d941b28ae84e9365ee1d2dabba63c75daaaad13e00c584fa9aba0c7c368f57",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-Normaleyebrow.png",
  "bytes": 3629,
  "sha256": "a6c4e8384e17a943db5afa4dc54b2424c78fd653dca08a420c75a312a689aa97",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-RaisedEyebrow.png",
  "bytes": 4158,
  "sha256": "75560890b49f4422fafc9bd2e919ca889eba55b9b76e3fe971ce0aa3452d8f90",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-Scared.png",
  "bytes": 3111,
  "sha256": "e4351a34e83a184c14c93e5195789a9e82ca055afce4af1065d38b316e032a7d",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-ScaredSquint.png",
  "bytes": 26249,
  "sha256": "1d202bffd109800f9206eae256a8750300a6b939e95d30764985b644d7fc577d",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-Squint.png",
  "bytes": 1245,
  "sha256": "b53f496d2aacdcb2a806a5ffa4ef4a8e057051d2058b1cb268439090275c5ba5",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-SquintEyebrow.png",
  "bytes": 2568,
  "sha256": "7af2d3d33e684a5ba1ee777382c06f04886998fc2e7eba74e58c88501cd0979a",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-SquintEyebrowiv.png",
  "bytes": 2552,
  "sha256": "19553c8b1dcdeb49b7faa1c70edf32ebaff4539e48d38175a3a1e336ac5b415a",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-Tired.png",
  "bytes": 7886,
  "sha256": "63b2dc2cd495577a6b81b619197e8afc322a8189e70ee9c28a6f2115e0a2085b",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-Tired2.png",
  "bytes": 7381,
  "sha256": "3f672e9a849624a79f993eff070c719e054c81fe2e9aa1650e0946d1931d5074",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-angry_eyes.png",
  "bytes": 3132,
  "sha256": "feda2d97b878e78c247487eeae7041304ffe51b6089088011bcaf0629e195eb8",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-blockysideeye.png",
  "bytes": 1661,
  "sha256": "7c6374316fd80e9d33e1ffb6ef037fc716b4b4927fbc00edd76913576850ef36",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-blockysideeyeiv.png",
  "bytes": 1612,
  "sha256": "e0f448d04152b1e10defc10c391957ce87b473d6904cec29640890d45c35a3e7",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-concerned.png",
  "bytes": 3780,
  "sha256": "c9c71d7675fa1423d01ff21d2015125eb99278b920a0547e38bbe61fe4908c57",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-concernedgrumpy.png",
  "bytes": 2554,
  "sha256": "7693dad68a8d717569aade159d1502c8298eb0c1b3ff65b05097e9271dda984f",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-confused.png",
  "bytes": 2325,
  "sha256": "b5c4d7bca33c4102de0720752b2ee9c4eb1a0be810ace4c4111657bbf280c38f",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-confusediv.png",
  "bytes": 2327,
  "sha256": "548833162bc423b812d8e3d9b64333c53c2902e8fe545c2b8f5bdaf9a90d59bd",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-crazy.png",
  "bytes": 2910,
  "sha256": "bfdd370d8e10f38d643ce51a2c5c6e3f251d6cf3e085a54570f6449bad4323af",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-crazyiv.png",
  "bytes": 2910,
  "sha256": "bfdd370d8e10f38d643ce51a2c5c6e3f251d6cf3e085a54570f6449bad4323af",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-devestoahh.png",
  "bytes": 2927,
  "sha256": "e16cb902c11fcd721efc797ae0c1b816e24bf8e122842cb9e80ea95c1ea51ee7",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-devestoahhiv.png",
  "bytes": 2904,
  "sha256": "9556cda0fca21a9618b9db36f0a8436f3e78ed336f899070ab1cbc15eef18642",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-evil.png",
  "bytes": 2153,
  "sha256": "cf76c09366d839eccefe03a40adc79ae82385951bf7e775050c0182abdfae4d9",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-evil_iv.png",
  "bytes": 2166,
  "sha256": "e486a4fc8e85a1ff45c34420409c6c5c2322ef4317985c7d231c07c72d4e5eef",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-exaggeratedblink.png",
  "bytes": 1577,
  "sha256": "e1daaf1e46f1c01d57f618061dbd4cc9465ecd37c3fda492942ec9d3f732687c",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-eyebrowblink.png",
  "bytes": 3538,
  "sha256": "ae0fb64acd1aa3fb0f3a7b936668fd2a1b7f87e17efa818f971444f6fa82d176",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-eyebrowconfused.png",
  "bytes": 3740,
  "sha256": "879a21d538775fd8cd69ab120345fa1165cb92655ac6668def12a68d3665835e",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-eyebrowconfusediv.png",
  "bytes": 3661,
  "sha256": "00c39ec7efcd381d3dabf1a107be43c9a81ca8d3695b2b7409f453b9701bf00a",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-eyebrowconfusedraised.png",
  "bytes": 3777,
  "sha256": "8b174140e2ce7a021dc061cb856b7550cd09009653a9d49c72544fab3df954db",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-eyebrowconfusedraisediv.png",
  "bytes": 3688,
  "sha256": "0870eab5302fe4b76e26c5478791790083724e474932d43f2fc1af7871b2fbc9",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-eyebrowscared.png",
  "bytes": 6234,
  "sha256": "fccf3405cb5612ab8f6bbfff71e2c4384f8e4b8c4c3db4459dca17984bdfb9cc",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-focusedsquint.png",
  "bytes": 2038,
  "sha256": "b91baf5c047758efb1b171160d6e3b07adad2f8fb5225ca60d3bc24c162ad0ff",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-focusedsquintscared.png",
  "bytes": 4018,
  "sha256": "1e6a5f4323ef5cc2489942b12cc3f3fc0b6148e732e21278e758434d2513482c",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-happyeyebrow.png",
  "bytes": 4744,
  "sha256": "e0bd612d6edf2966362ec534f4b0c59b11b6d071c6ea4838489015f22f2d0e9b",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-nonchalant.png",
  "bytes": 2043,
  "sha256": "f20b73c1eaa086f08a8248190eae5296c5e2f4ee250e744dacb8e514ed64dc00",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-originaltired.png",
  "bytes": 4227,
  "sha256": "5b13dd6c672e610d34d5f4a6724ba2f450d273b120c4de83acd2a355390a938f",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-peek.png",
  "bytes": 3037,
  "sha256": "41ffd10290dd220f20035a96f0c969ae58c824d327015b062d2e6eb1d1d3f8b1",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-peekiv.png",
  "bytes": 3521,
  "sha256": "0109d34431f0bb82c9f2e9ae583f97c4de7ccc951f6e3494dc22d8a92714fd1e",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-raisedeyebrowblink.png",
  "bytes": 4034,
  "sha256": "559b77096983b380bce6746c04d2b0b354bed329f4f4beecd0f1b6eafd34feac",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-relived.png",
  "bytes": 2398,
  "sha256": "9f35a5d051a580428d884427bba7bbece588d2f0b0eab3eeb16d625864bbf776",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-sadscaredsquint.png",
  "bytes": 5015,
  "sha256": "61b59587e52e4c53694681a53073f7b4695dfee7e5a41726a3f62f71f69357db",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-sadsquint.png",
  "bytes": 3200,
  "sha256": "d7f2d070329e2dbda968bfe93e2ccd8f1b5c2ae8429e821d3d989a772740d670",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-sideeye_browleft.png",
  "bytes": 2916,
  "sha256": "1cc182d107cc64ba8fa5397ec42a8dce42b20900eb69a9fb4c222d99236e5663",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-sideeye_browroght.png",
  "bytes": 2903,
  "sha256": "b677421d8938d47d09cfc118f12352df05b82576a4198af41f60b3c2b6c12e07",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-sideeye_left.png",
  "bytes": 2576,
  "sha256": "e845eb3fcc18bded4dda19ef92f30f3aae39bc830e692907d028ddbadebbb779",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-sideeye_right.png",
  "bytes": 2605,
  "sha256": "a62b95e3c38210cf26f9ab67192bf5acf08cdcaf1e47c58cf8e83d59c40c695f",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-squintblink.png",
  "bytes": 1803,
  "sha256": "7ae0508a055058855528a7b5e5b55dbcf2b846875e271af35750e0e24604619a",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-squintblinkiv.png",
  "bytes": 1786,
  "sha256": "08230bfae94ed6f4ac4f82fd38ac769364a94661253d4b80a00a554b6738bfd5",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-stressed.png",
  "bytes": 2155,
  "sha256": "9faa9543aa1765fe72bdf6bb59accbfa5ddea05c548f377b8b7f6ad241a6d427",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-superfocusedsquint.png",
  "bytes": 2621,
  "sha256": "edaff6f4bbb3b683d80519193fee6dff77b2915efc8f1b9fbb2cc267a9f55387",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-superfocusedsquintscared.png",
  "bytes": 4330,
  "sha256": "86e16f9455b5dba714a21a19a770f349c490b4c594b55bcb7df85e4f25a1a617",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-thinking.png",
  "bytes": 1686,
  "sha256": "16a459b20c769ce9eb43fc7ccbefcf6641e39ed63f0a140af6783163b62a2c68",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-twitch.png",
  "bytes": 13522,
  "sha256": "17fd4005a0385dcf0d7954a35e4288ae87d9f8a54de381d0cf48d8e4c3eb2d97",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-twitchiv.png",
  "bytes": 13501,
  "sha256": "a26a404f1907ccc1a609b87b511f7f447cd6efec785dde35ac357251b631066b",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-wink_left.png",
  "bytes": 2380,
  "sha256": "c3e4e69ba736aa827d850569f4cadb299bf38b9f465cb6e86784490a7a6b2729",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-wink_left_scared.png",
  "bytes": 3482,
  "sha256": "ed4ffe04522ac1505bd3294d448a6101609171ad38190f875c2d384debc5c647",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-wink_right.png",
  "bytes": 2364,
  "sha256": "6443e18df39da184448ea4e738ed63f1b68c6d7613684453c69a4568d514254c",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-wink_right_scared.png",
  "bytes": 3508,
  "sha256": "a680d3be16f59362afd0a0b8ab3ab65ec5771903c9610d5b5f3907f98f1d65e3",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-wondering.png",
  "bytes": 3455,
  "sha256": "d5d4cf9ae63cf4bdf5c5e29ef220bcb1eaf8d09a2c2d5e843ad8da7f67130636",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-wonderingraised.png",
  "bytes": 3546,
  "sha256": "d1721fd77107bbdca3f58e56b2987f8518944e8ec1f3eb7638dcee588a6e5f84",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-wonderingraisedscared.png",
  "bytes": 7865,
  "sha256": "89c0a9a2197cbd19f898f5653060945cbd4fa0c57c5b5f58f944e20446ae29bb",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-wonderingscared.png",
  "bytes": 7781,
  "sha256": "656f352706223c3e3a26d97c522bd2abc8d25cdc111b3697ace43babbda259b9",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/eyes-worried_sad.png",
  "bytes": 2787,
  "sha256": "50bd196c56f1986fb6b9d9ebd29e38c90cc79b3759fcbfbaf1978faa4eeef562",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-AngryOpened.png",
  "bytes": 3652,
  "sha256": "b572f4fe31a8af6c4e64a3a5c638846cb50e66152cfb3ca423d4cd8287fe1c25",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-AngryOpened2.png",
  "bytes": 3590,
  "sha256": "7f2800f2ec9a36116d4e28f6d7535f18e51a568b766ebb38b88e396df2da48ef",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-Happy.png",
  "bytes": 3791,
  "sha256": "7969c29ad45b0c92e2c4266a66f321d720b6b2bae83e5dd1eeea4cc4abd6148a",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-Happy2.png",
  "bytes": 3428,
  "sha256": "35076b899271293ed4001bc3125afb3dba408049c995c6e4f5118bca2b431197",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-HappyHalf.png",
  "bytes": 11335,
  "sha256": "1ed0ed7adb3240164dc6c020739bcce0b7690ad47e62d88ce3d92508540b4201",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-HappyHalf2.png",
  "bytes": 6030,
  "sha256": "67c9326a3c9b483a3e5808d932d6f0b19da6919317f4e34e80ae599401c43556",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-HappyHalf3.png",
  "bytes": 1271,
  "sha256": "06621fca24c60b6d13c2ec4d5ca1d2ab026a8cd09bfa762707b2fe401d47898a",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-HappyHalfiv.png",
  "bytes": 3005,
  "sha256": "3e5daf6af8bcc0379f5d74d85804842f6a59f1cc4dd1c0a187a9745d8b540b8d",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-HappyOpened.png",
  "bytes": 3602,
  "sha256": "ff5d3bf3bb4a574954b0cf042763feaf932439f56eb0c9c01f7b81b0da0282fd",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-HappyOpened2.png",
  "bytes": 3500,
  "sha256": "c4399e6d8a34c509af07fedc4e51abfc66a57e3e96b431197facab5138c6e751",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-Normal.png",
  "bytes": 3507,
  "sha256": "1e207583c74bc4f5889813097916b4bcb216086b1444111790bb6e1933771417",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-Normal2.png",
  "bytes": 3118,
  "sha256": "51f6f0bef34a204818a0fee75a694d426bca5d10d829379158bafae175e2ece0",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-Oooh.png",
  "bytes": 3479,
  "sha256": "be172046ba31dcac6842b220bf9f5b9f985f5db039d0ff0c9b4f2a57e8cd1b51",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-Oooh2.png",
  "bytes": 3079,
  "sha256": "69da72185f66b71a6c1e5cd9123c1f69fc8590174de9e20e7fdd5a3ad31459d1",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-SUPERmuchymunchy.png",
  "bytes": 10227,
  "sha256": "b05154c63e7e1bcf6cc75b1211c7a09ac41fc80847f8416377ebc6e3706b9bd4",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-Sad.png",
  "bytes": 3684,
  "sha256": "ba1cbe9f78896bc9c3bad28e98c9d9162c34fdb675ec36856f4f35ec51c081b9",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-Sad2.png",
  "bytes": 3326,
  "sha256": "217571dc5e886138700df5facee83c91451a007671aa21bc2d44d7f3fe6b6f65",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-SadHalf.png",
  "bytes": 11295,
  "sha256": "06c0d90b9fab6224a85acaf90678f2897ee3aa9961ffea26f7efea1762695d3f",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-SadHalf2.png",
  "bytes": 5966,
  "sha256": "fd83f2bcfe0f5f65ca27b58fd465491c032db54d65f9d6ce52ec2991e3d4c992",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-SadHalf3.png",
  "bytes": 1251,
  "sha256": "1e3a1cfdff2c3300ebf2755af633129f8065a10dad34be9c6e7860039f2f3760",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-SadHalfiv.png",
  "bytes": 2958,
  "sha256": "0c17cf8632d32d26d25a8497816f02aa43556d93b69e02c7615213693c6fc25e",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-a.png",
  "bytes": 3529,
  "sha256": "9600b2a4f2f73e6329a04a362b0ee77eeea06afd901860ec7237a24a564c63c7",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-agressivef.png",
  "bytes": 3776,
  "sha256": "1a349dcff1576468537455a943aa56607cf7da44a4e0b249ccbec693b6638749",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-agressivefiv.png",
  "bytes": 3842,
  "sha256": "7fc1d03480ca67c15c159fe2c18df04f33a3f68aaf42b7bc6adc57bb7d5ab5d9",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-angryteeth.png",
  "bytes": 2559,
  "sha256": "1cae480904a4929763e6ae5bffa123a6bbdf3e964cd11f6331d5c1ba2fc87b90",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-confusedmouth.png",
  "bytes": 1535,
  "sha256": "bb50376dec2213637ff43e5279c5e64998a51081013155ba3a79bb7147cd3523",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-confusedmouthiv.png",
  "bytes": 1534,
  "sha256": "c7e3d4be97d00d0f21f6db38c0dfff0ef9b834ef3f156fe57c2844d8115179ff",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-craving.png",
  "bytes": 17064,
  "sha256": "de6c6933c43e70e3497584be1066fd6703cd41aca8415ca87625254ed522578f",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-cravingiv.png",
  "bytes": 16831,
  "sha256": "c61ef2542133c81592a11e8a1783a54f40a2eb156dca5ba18b85c0226cd1f00f",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-cutemouth.png",
  "bytes": 5860,
  "sha256": "a8f156791a7474fde80b3e1605937ca2dd0f67013c28e8b5ea1f3c3dc6704a8f",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-cutemouthiv.png",
  "bytes": 5797,
  "sha256": "151fd78a9caab202b7e21a5cadaac441f51e82f13694f803d22f5b56d92947d9",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-cutermouth.png",
  "bytes": 3787,
  "sha256": "49769751df379a427367ec95c882cf2a30d1bde5a99c161f293ba9552d10d227",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-cutermouthleft.png",
  "bytes": 2269,
  "sha256": "2a237ec77fbef19cf9c1d47ef0c5eae66f25a44f49a1ab56e20c00212890763f",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-cutermouthright.png",
  "bytes": 2259,
  "sha256": "b8f196c6a008047c0e4615119fc5d81f9eab58dfa0d561391877bd875bdc4e2b",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-cutermouthsad.png",
  "bytes": 3813,
  "sha256": "ecaac111b2c07c143248503a771078e040eb3e144faa5c1ff6e72d445d3b52ef",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-cutermouthsadleft.png",
  "bytes": 2235,
  "sha256": "feba2a577c69110a223c9d5501fee385a1fd36614ad860d77fb04cf819c859c0",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-cutermouthsadright.png",
  "bytes": 2257,
  "sha256": "8d5fc9a79719298acd0edfc80e2999d67b4f5a8688f82518b889c800972281bc",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-derp.png",
  "bytes": 2695,
  "sha256": "db0264634d88820b780e92447371d3c083495897773fc7be83cda4423f9972c4",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-derpiv.png",
  "bytes": 2691,
  "sha256": "02c6469b37cdb4e1bd1e17415ce9f9f970fdfa8c9bd80c82850e4026c7e2db29",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-eeeeeeee.png",
  "bytes": 2924,
  "sha256": "e95c0ca36792d79eb3e028d8b1dc7c4035155ccde3dec8a2baa0fd184676e8b5",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-f.png",
  "bytes": 1741,
  "sha256": "13228cb7d1eca1301920b9bfc531625b2ed7cbca2f5ac01613525624ea917499",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-gr.png",
  "bytes": 2513,
  "sha256": "37a568965a00f330fed6d3d14608165b923e89ccebcf4e9f31abb4f1cafc57ae",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-happya.png",
  "bytes": 3361,
  "sha256": "eb3b6a38b67417165f6c9f02abe3e4dbc884ad2d5b2e885d60bbf1e59c35311b",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-happyclosed.png",
  "bytes": 1788,
  "sha256": "a9420b55d3d19654a0bfd308f286e1d74fac57728a3e1e4014fb3d69298b586a",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-happycloser.png",
  "bytes": 3573,
  "sha256": "19531d0410cd2f87ccb84f5a15ae2d973f8480d69faa12a935d7c20cc6f9d4f1",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-happye.png",
  "bytes": 3278,
  "sha256": "a960a381fc1bdfd48d0f433c0ca89a3ec794bf9d060ef1261c6f3d699c40c3a1",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-happygr.png",
  "bytes": 2499,
  "sha256": "fb8caedb500757165508eddf29e18f05da3edf36a64372a39b742f192de3638e",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-happyr.png",
  "bytes": 3305,
  "sha256": "68ffe32d173cac16c3148c3855778d58f35abe6f0f42f4e22925ef22d5caca17",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-happyrteeth.png",
  "bytes": 2266,
  "sha256": "554267f03ecb131939276926fc5fcaa8f230eb1f21428e4675d74e5b3e25f9d7",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-happys.png",
  "bytes": 2288,
  "sha256": "14477e8b8e44fcfcf3c53106055a78bc87e730f2cf628303992aa961711f7af1",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-happyteethcloser.png",
  "bytes": 2487,
  "sha256": "02932a978e4675c49db772ca172c2e339b3d9ea1c8f71bddcaed584e04d0ab4a",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-happyteethmouth.png",
  "bytes": 1916,
  "sha256": "f6a560a6453741bd1bcc060dcbff51a76e9f11670a6cecce5c5a76adaded148a",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-happyyelling.png",
  "bytes": 3273,
  "sha256": "764bec40ba226045064541eb20781fa74b0e741e1f6675883f04622f242bfcee",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-happyyellingteeth.png",
  "bytes": 3777,
  "sha256": "fa6b451928adba0104e3d01c2b1729da61b1dde05ed3c5008eb28edc8c96c00a",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-kiss.png",
  "bytes": 6620,
  "sha256": "440dd4cdb355ea8437f10ae0325b70c0b181fc3957fc86651702e96116845fe7",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-kissiv.png",
  "bytes": 6640,
  "sha256": "5190369bada8a26730bb56a234a88ca005511f9f5f30e05b964ff7941d0de381",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-muchymunchy.png",
  "bytes": 8408,
  "sha256": "592d294e9c9c3dfd1d581be34df84f014d35c7244101da1c717708ceb51ab76a",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-munching.png",
  "bytes": 1236,
  "sha256": "7804453b337f545eb1e86ae5cebefc3369e27e8d79d9d96f59a245bc79360186",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-munchingboth.png",
  "bytes": 1571,
  "sha256": "21fd386a9c72b280dce9633e2d527dde0d372597b5181a18215ec920f88b1dce",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-munchingiv.png",
  "bytes": 1232,
  "sha256": "559a1d4e1d9dcb47e74ade37ac114f10fc8bb1e47c0bedc534a5ec38aef4ca87",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-neutral.png",
  "bytes": 796,
  "sha256": "c4079a57a2b524039aae3dbf85e1fe8437d675c9f2c6950f0ed71c9abdf9c765",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-o.png",
  "bytes": 2526,
  "sha256": "15bcc2d9b4056f0c6d0a2a19e4744f82054328551139dbf7d345d97393b3197c",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-oh.png",
  "bytes": 4208,
  "sha256": "6268a1e8c52c36cdad4d3e91f83edf2b3b2422379bed9283595f648c157ed5dd",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-s.png",
  "bytes": 2387,
  "sha256": "f83d558eb336325d3c79e552c35f2f84f14091215e90d7e25f2f3652325938f3",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-sad2better.png",
  "bytes": 2076,
  "sha256": "53205a06be26cb9f6b6bcd90a776c66576a0143d903cd31bf8246d7a0b2f0b1b",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-sadclosed.png",
  "bytes": 1790,
  "sha256": "8210501f88c36bcf9ee3a7334f34b58b02f73a5a0e4ef51276bf7c7a143d4a0a",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-sadcloser.png",
  "bytes": 3510,
  "sha256": "db4998370935a52837d686458eaa77f336858b9bf3f612280e5f97e8638b18f8",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-sade.png",
  "bytes": 3221,
  "sha256": "97e667c56aa39458b6227acef67de323035ca61dfbd42870639d81dbdf488f75",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-sadeeeeeeee.png",
  "bytes": 2923,
  "sha256": "b556742e0333778120ef6129048b446c91e0678f9a89160e5471111ba8058c10",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-sadrteeth.png",
  "bytes": 2262,
  "sha256": "de603aed369887b51f5e7f1d6a26344bc2ed38bed40995fc47a834de23e2fd8a",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-smiriiv.png",
  "bytes": 2852,
  "sha256": "0a6494e20b5c2974c63c4e2adbee4688d5ac6a6a735491fa550c72d20e5264ff",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-smirk.png",
  "bytes": 2763,
  "sha256": "630a3ed7ed65e77b462494e34f0fb8373aa44c9b53fcaa81558e1e0f0bc7cb76",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-smirksad.png",
  "bytes": 2802,
  "sha256": "9623d99e79f8441f902cd58c524edf7dbf21f5bbf1788f5661b2d508f4b3524f",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-smirksadiv.png",
  "bytes": 2731,
  "sha256": "b56a7d3e4f1018a91e4e153f785968e673653dbd7de7e0c68222d56027fef83b",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-teeth.png",
  "bytes": 2567,
  "sha256": "c8dff6269655f0df71a5a797f89b8e154b59b378fcae94ba4d70cca3ae48f48d",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-teethcloser.png",
  "bytes": 2629,
  "sha256": "33fc7fdb65e6f66a95f692004429bec4c4c5d2efceda13273acaccf1750a18c2",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-teethmouth.png",
  "bytes": 2075,
  "sha256": "d7e22eb40422dd23ebf4199e33264941738c94d142c510464e4cd8893b4b2724",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-yell.png",
  "bytes": 5760,
  "sha256": "a25b4cd88ad0ca137bacd80fa68884812173593ba08b90638fd469b1cb09843b",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-yellhappy.png",
  "bytes": 5289,
  "sha256": "7f18d15f954cb157f47d1721eb56badcbe8d5d3152b486a559e4a0102cd854f5",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-yellhappyteeth.png",
  "bytes": 5470,
  "sha256": "ac3a757aff82891987a16cb0c91d232e267914d65ddc404940eb4186951005fb",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-yellingsad.png",
  "bytes": 3596,
  "sha256": "7f1a0d48a7d369ebeff9f4e14870a1ce3ab9d44dd8a14488b9a330fd940c3507",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-yellingsadteeth.png",
  "bytes": 3828,
  "sha256": "0fdf4a0ab504e8c328083ca4c3edca1e4cae3dc63c93d246d9037ee1832446f5",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/mouth-yellteeth.png",
  "bytes": 5495,
  "sha256": "15ea9742943a26527256a9be7254b3b592f323e7553b3f38d8f167c89779ecd2",
  "category": "faces",
  "inRepo": false
 },
 {
  "path": "engine/faces/pack.json",
  "bytes": 3990,
  "sha256": "3991a7468c463665324477b9c80014ae577e5004648a28cbcc2a8b8e9f4289b8",
  "category": "faces",
  "inRepo": true
 },
 {
  "path": "engine/fonts/LilitaOne-Regular.ttf",
  "bytes": 28092,
  "sha256": "f5b641c45c69d772ee4eda687bc9fda411d5cad6b0b45371491da4580cbc8d59",
  "category": "fonts",
  "inRepo": false
 },
 {
  "path": "engine/fonts/Montserrat-Bold.ttf",
  "bytes": 454864,
  "sha256": "bc6e854971cea46b463be6f9eef4d9cd52f51cfc1fc0dd90c9d3e6483dc0ec61",
  "category": "fonts",
  "inRepo": false
 },
 {
  "path": "engine/fonts/Montserrat-SemiBold.ttf",
  "bytes": 454716,
  "sha256": "b4e1563393d73fdff491a869441245aef31add2ec03d9c97a6dae4de07c52fd0",
  "category": "fonts",
  "inRepo": false
 },
 {
  "path": "engine/fonts/OFL-LilitaOne.txt",
  "bytes": 4392,
  "sha256": "255d5debbb80eb2ea762644311f266a279e8778f00156655a516e2b7781a63e1",
  "category": "fonts",
  "inRepo": true
 },
 {
  "path": "engine/fonts/OFL-PatrickHand.txt",
  "bytes": 4376,
  "sha256": "377f4f9c19e935228552478eb68cc2ed82910988a60ba60e2ac73b09f32d02d1",
  "category": "fonts",
  "inRepo": true
 },
 {
  "path": "engine/fonts/OFL.txt",
  "bytes": 4400,
  "sha256": "8b7141c03fa4f8d44e6345d5d4931709290f0f67875e452e95ac1fd3a027802e",
  "category": "fonts",
  "inRepo": true
 },
 {
  "path": "engine/fonts/PatrickHand-Regular.ttf",
  "bytes": 214772,
  "sha256": "0f173b3e6cb6d1af25babf7f0057c5ac4ee11f9992b0469bb817e967ef4ad0fc",
  "category": "fonts",
  "inRepo": false
 },
 {
  "path": "engine/genre.mjs",
  "bytes": 3129,
  "sha256": "58c50c8f8ebbbc0a481bb7fe6c2e75ee61bb0b5cead2f46030e2b4bb659df847",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/hair/101279964924486.glb",
  "bytes": 328696,
  "sha256": "ed2242038e281f338906e61345dfbd58afff246e31ed7c2fd51cce295f733ba4",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/10644617308.glb",
  "bytes": 149864,
  "sha256": "35a4e2779792456dde2086415063c37017750c9d8db0ce1118f136c3c6d01bcc",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/10981596225.glb",
  "bytes": 88876,
  "sha256": "5bcdb5bbf3633cde6fe9c51360a55949638c501e222b7ec9f765147c210de4fb",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/11268431947.glb",
  "bytes": 185408,
  "sha256": "0d6537dee58af9a69512623d6ad6865ffc1ff91fc6c5788cdb42523d702c2f21",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/115860934341949.glb",
  "bytes": 205212,
  "sha256": "1db69f8c39ac9fb17bf26314e2d59afaf28555195f17318674e5f2125f1b10f4",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/12254154663.glb",
  "bytes": 65376,
  "sha256": "e97e6b388771d775534841d31835fd507b11ab16dbafafa2fb0f9745959d7c85",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/12340233084.glb",
  "bytes": 264832,
  "sha256": "e9d0fd1697c5aeaaba2c962f1752e72e9b247b3a941db8dcc67d86cc93921152",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/12342594369.glb",
  "bytes": 224984,
  "sha256": "9fb029d0287ef9138070724dde2fbcba573054c66b80e6c4e26066cf85180a72",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/12401269941.glb",
  "bytes": 185408,
  "sha256": "0d6537dee58af9a69512623d6ad6865ffc1ff91fc6c5788cdb42523d702c2f21",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/14054714460.glb",
  "bytes": 168472,
  "sha256": "26d9d71a39b5009a03799301fc3edc23eccbb1223671d6c96974f1aa93554105",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/14855174896.glb",
  "bytes": 986272,
  "sha256": "d3439b1f130c942a4ef288d0b717923b3e04386198ce4dab5901e9727ff0acf4",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/15394571184.glb",
  "bytes": 539236,
  "sha256": "3494063e5f9a25d16fbe87d9d522b9541447cabffa115d54b19c234718c05b4e",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/15828334167.glb",
  "bytes": 261120,
  "sha256": "424da046cde38ec4cb2a0096cabdddf2c698fb2dc2eeb7e626fe8237b22e975f",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/15896152563.glb",
  "bytes": 418928,
  "sha256": "822a9af5a590d10dd865a25f17eb5ccda46042ab7f188589363735b6628232dd",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/16081537394.glb",
  "bytes": 284612,
  "sha256": "9397d79b6b6a7be856dfc8da60fbd79e0db006e36c507ba02600f13ad8be0896",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/16878193624.glb",
  "bytes": 443684,
  "sha256": "4efc71ec68643b734bcbcef0e9c61d8cb1e45ab44ed07722801371cc75fc36ef",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/17266891295.glb",
  "bytes": 325584,
  "sha256": "3735b1c74624f2298b2b3dc61e774d845acf602928855102d260d47f68aa758c",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/2283903158.glb",
  "bytes": 920648,
  "sha256": "3badaa0fce6dadce3bff6a1be7752db0c6f48e7b9e47648ea8ef957ed3a5db3e",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/3780589016.glb",
  "bytes": 595844,
  "sha256": "04b829343f04857dc9868dc914aee09fc1dcbe01bd66ac51626643da6c663cb6",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/4112263885.glb",
  "bytes": 328028,
  "sha256": "04ca149ea8cee700fd04e81c8e167e48540a28e31e3f82540b0feb9905faf76e",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/4599157519.glb",
  "bytes": 1459808,
  "sha256": "2b0177b3d53b99a86e47eae7383650fbde2be533fb3719245b06d1dad5eeedcb",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/4829021752.glb",
  "bytes": 65372,
  "sha256": "d596e65ef8385e39322ea2d87b1a9e887bc96afd43041e627d219b868ea73c7a",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/5435023554.glb",
  "bytes": 257760,
  "sha256": "4a553bd6c01a611ada44d0a5d4979683f36a3098754dec3b8e3ed26d5819eacf",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/6580281577.glb",
  "bytes": 191728,
  "sha256": "72797eed87c44f7ddb06952ffda55a70979f5983a3be4dbcb00a719057792220",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/698784175.glb",
  "bytes": 2135604,
  "sha256": "116662633710dd6df9f2356dd0d3c00e5718581ae0c55b717cafc99caee632d5",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/8169113830.glb",
  "bytes": 235932,
  "sha256": "257d3828ba0503770b42c1d5b42ac4af7d482fe3e79d9a17fe609dd92bed3b8a",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/8273742858.glb",
  "bytes": 205212,
  "sha256": "826d82eb925487377b6490c87f67206daa755b739463499904e7f774896aad36",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/9602709944.glb",
  "bytes": 259880,
  "sha256": "38355fd95bc598bb26432ee5e29b369b5e5c23963d90925dd8d7941461329c95",
  "category": "hair",
  "inRepo": false
 },
 {
  "path": "engine/hair/index.json",
  "bytes": 16756,
  "sha256": "aab222d86b481e8152d6b87c2d03f6784f07f86d76c8f0247916d270eb5ec387",
  "category": "hair",
  "inRepo": true
 },
 {
  "path": "engine/index.html",
  "bytes": 514,
  "sha256": "b9a769cb668280129a16baebb44a09d34568d3dc8517038c8eb9cc717b96ae37",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/install/node.ps1",
  "bytes": 2615,
  "sha256": "f9e4ec4d87036d6e5f0acb532a2d40a6e061d6456ba9cd91ae7f39fabc9687c0",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/install/node.sh",
  "bytes": 2066,
  "sha256": "7146aa9205919311ee4efb5ef559a2552075dd75d559eaa775a5053d4194e5be",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/kits/index.json",
  "bytes": 70378,
  "sha256": "1fe0358fa13a02a71ab13f41a7671d750ba1395a0d19d56b137c2706d97d7a13",
  "category": "kits-3d",
  "inRepo": true
 },
 {
  "path": "engine/kits/kaykit-furniture/LICENSE.txt",
  "bytes": 860,
  "sha256": "cd8a847d4936a2aa1c97ef632808a8c9b9297ad1b1ac9fa069cf8490ada017af",
  "category": "kits-3d",
  "inRepo": true
 },
 {
  "path": "engine/kits/kaykit-furniture/armchair.bin",
  "bytes": 17312,
  "sha256": "7e8762add696dc52fe545c3f25d6d25331e70f2fafbdf9ea79de75a75effec2b",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/armchair.gltf",
  "bytes": 3019,
  "sha256": "5236bd9c4945fb60d5ac4d4b064c0c0c74bcded1c280b474d3899a1d84d68b25",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/armchair_pillows.bin",
  "bytes": 20420,
  "sha256": "b40556981e1bd4593ccaf7a14593f32e20859c2f2e6022a0ed0d1a278a4194a0",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/armchair_pillows.gltf",
  "bytes": 3036,
  "sha256": "1344db27a72870fb0a1b43ffcfe12f5f3dd3284f5dcecd10ed593d6e0d940f79",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/bed_double_A.bin",
  "bytes": 24648,
  "sha256": "0eb1bc50981bdb0c0ff95b30b6783dc5d40fd61497a4a21165d366e301c6e53c",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/bed_double_A.gltf",
  "bytes": 3011,
  "sha256": "55451127bbeb9734bb88c1a761a6246eaaf89ac33eee2f703d78053719e5c4e5",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/bed_double_B.bin",
  "bytes": 27856,
  "sha256": "34c2a62639167e346b916fad93823d7a9cf25b4a93b71fd634dfa50c6bbc24ed",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/bed_double_B.gltf",
  "bytes": 3011,
  "sha256": "f74f5d6d126f4821294cdf0985e7365743d28893098e625f01b58fdb75093cb4",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/bed_single_A.bin",
  "bytes": 22044,
  "sha256": "fc7631db4540d31cbe76dac3c672bc8836ee302796d14bba428bda84b9237f5b",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/bed_single_A.gltf",
  "bytes": 3009,
  "sha256": "7b2852bb66bf82cad3e0d03a499b1480879790fa66b645347e3e73761c4fe3f5",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/bed_single_B.bin",
  "bytes": 25348,
  "sha256": "a1b26c1848d104381b311cae4dbd4b6d574a3d79e6c9fe88087405f3a99bb918",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/bed_single_B.gltf",
  "bytes": 3009,
  "sha256": "f702283107f35fe400aa55775baa9515cbd9adaf9e2003b3441fd5cbedb9a07c",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/book_set.bin",
  "bytes": 11576,
  "sha256": "3aa3fcc774b46c7ffe2b1a3109bf006749163bbb392cfca930b34bfba4b67853",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/book_set.gltf",
  "bytes": 3051,
  "sha256": "437bfaba3f3413a0b825627a1cb905765a191f4708be51838c9b60c8132cbe61",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/book_single.bin",
  "bytes": 3992,
  "sha256": "0aa0921f471184039e85488a80041a0b4aee6f68589ad53077eea03f4659d66c",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/book_single.gltf",
  "bytes": 3056,
  "sha256": "7b86695b060681fc6de8ac70fc1f24b870edcaf84bfe4ed98b7e706ae594d464",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/cabinet_medium.bin",
  "bytes": 23304,
  "sha256": "3fc4bff757a36226ecb9504dd6e9d031a5a6c957cb9cc2bb636f12ab49e877e6",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/cabinet_medium.gltf",
  "bytes": 3000,
  "sha256": "139419c479c6f8b38ac24e12ce85bf81a199e05067a544db879f7e403446c9dc",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/cabinet_medium_decorated.bin",
  "bytes": 49020,
  "sha256": "03b4374eeab5d9d9a7cb83a410b00aff243cf8d3f39ea0230ecceeedd93fbe8f",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/cabinet_medium_decorated.gltf",
  "bytes": 3060,
  "sha256": "144b417f282e689ad4c40e8357c5ab76ad26fe3ca0fd777cca29d59eb6013a81",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/cabinet_small.bin",
  "bytes": 19468,
  "sha256": "b29dfd659c0b0f7b5a97377e42b52ebcd8245780bcbf024b383f45ec0e59641d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/cabinet_small.gltf",
  "bytes": 3001,
  "sha256": "06ce4ee6232ee68e791927e838bb8e77c11391b7de9ba3141374626a910772e5",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/cabinet_small_decorated.bin",
  "bytes": 27552,
  "sha256": "b123a747dd82f2088e2e823e9a3e42cb581b42878e67ac9060363c7d612e07f2",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/cabinet_small_decorated.gltf",
  "bytes": 3068,
  "sha256": "3d241df76df2030583c7ebdc292063b5ded40cf9c642e8cfb18b4e0855f3702a",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/cactus_medium_A.bin",
  "bytes": 17536,
  "sha256": "be9378a1328b82751ac651de9387d7b20db4ffbb5e1c087b0e634a00ebf7cc0f",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/cactus_medium_A.gltf",
  "bytes": 3072,
  "sha256": "902c48a87bf8e48a2d72055485eaaeae3aefd91224e5af914aeb42fca99759a8",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/cactus_medium_B.bin",
  "bytes": 17536,
  "sha256": "3b19e4f559ff111ef66f8bfaea3989f31368ca86d4c46212be4ee26d1a56aee4",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/cactus_medium_B.gltf",
  "bytes": 3072,
  "sha256": "849e6bf20405548890ebff081970f92a39af6e749a3fbb0ecc8f0363748c5e3b",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/cactus_small_A.bin",
  "bytes": 9320,
  "sha256": "43dae3699635f54fb84199b7a998c1144690c3e54d6c3fc3c045c38aa54f7fdc",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/cactus_small_A.gltf",
  "bytes": 3071,
  "sha256": "4e2d93fb22b7f6097f3726b1fc513647873428224c01b17abdbe79c01c1e959b",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/cactus_small_B.bin",
  "bytes": 9320,
  "sha256": "84b85293ba5ede54f1c970531e679bb181c584adb65bf96ad94c52122319edb3",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/cactus_small_B.gltf",
  "bytes": 3071,
  "sha256": "f3f9555486151b309d682a94dc120d893167bd8f506f61c20264a23c8b54d38d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/chair_A.bin",
  "bytes": 16504,
  "sha256": "8db53212634ccc983dc0e9940f2809b3951abe91d0cc8ad040cf74d7100f19a8",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/chair_A.gltf",
  "bytes": 3022,
  "sha256": "fdc71044f23c89c5cff9093cff18bac295c9b750e73daf3cbd8ee6ca9e930dbb",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/chair_A_wood.bin",
  "bytes": 16504,
  "sha256": "726ea8962909becf3d925d272928a8e26a1f345fc9f8f165e7424221c69be733",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/chair_A_wood.gltf",
  "bytes": 3032,
  "sha256": "e17a16127b9a3e44ef8888c9d52fe7ec09a06b348934627816a538720793af8d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/chair_B.bin",
  "bytes": 18240,
  "sha256": "1862f8c8392a67e39219e480ba2aafd19e67bbbfe7c6d3b459f082dea041a1fa",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/chair_B.gltf",
  "bytes": 3049,
  "sha256": "e9cb04ebee4a60a22a26449b46c22efd3c7a022a3bab937ac813ed30f4392855",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/chair_B_wood.bin",
  "bytes": 18240,
  "sha256": "223864f633ba3c5fb06e239a907b5f379fe0a3ad4f5c5fff2577e97ef0f6250d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/chair_B_wood.gltf",
  "bytes": 3059,
  "sha256": "7a19685725e1878f960e0ce724eaffc9a2a5fe36c0496608dd5328aa73290f03",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/chair_C.bin",
  "bytes": 12608,
  "sha256": "dbcd655953927997f2a4f61676692d053f4eb261b364fe5441276aa4614cfc9d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/chair_C.gltf",
  "bytes": 3036,
  "sha256": "fc042915c24c52f96f0571db348a2de275b15c0065c3e561fce37d4dbc81568a",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/chair_stool.bin",
  "bytes": 10832,
  "sha256": "c99c96e2440a55c6c08ac929493424b221b11482618229fcf8574baa93ab4566",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/chair_stool.gltf",
  "bytes": 3042,
  "sha256": "6f830305b9afb97f8d77d52a92971ee237d3012db2ca1abbd4abafc2d82f4c46",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/chair_stool_wood.bin",
  "bytes": 10832,
  "sha256": "59ebde1791f6c46b6f3880cbe5632e44b123466a1bc7d2d2f3008da9a2a492ac",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/chair_stool_wood.gltf",
  "bytes": 3052,
  "sha256": "b1670bee678ab5920ad8ef3a6fb7c6146054bb7b859798f86aaac96be5765f35",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/couch.bin",
  "bytes": 21416,
  "sha256": "00f6c9892aa87e2894e049ba47d697307c158c5096eb41bdd44474d5e7ecf5e0",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/couch.gltf",
  "bytes": 3014,
  "sha256": "1a5b74b3a3368870783743c5ce7baa61f45f71131dca66af80b35fd4ac63c222",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/couch_pillows.bin",
  "bytes": 27632,
  "sha256": "3157c7ce9717ff69f198f9da0395d7a57e9ab230f2161990f86e21395608cc3e",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/couch_pillows.gltf",
  "bytes": 3030,
  "sha256": "d3396c15fc460c5db1e2db95b06bb623140c269369f2e9bc38dc4d3b5807011c",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/furniturebits_texture.png",
  "bytes": 15605,
  "sha256": "de62db37a80d1801c3d9eb674890ae04b04469e0c149481a51fa250562c628dc",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/lamp_standing.bin",
  "bytes": 11648,
  "sha256": "ee58a9e2776406071c8ac60714f1b4dd7ad83a11848ee24aec77b297c9d535d9",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/lamp_standing.gltf",
  "bytes": 3034,
  "sha256": "ff42a083e688c94948493c441d4db51c7e0736336525b3eed4f4da75825b88b7",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/lamp_table.bin",
  "bytes": 12816,
  "sha256": "c3d4cc2fea09cfb3037b9ece861abf6126cae3226858f18de37bd8cf87a06145",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/lamp_table.gltf",
  "bytes": 3029,
  "sha256": "7cc2e9f24145551bfc919247e74a414bbd40bc2fde1fb9a1ac33e16cb9d0497b",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/pictureframe_large_A.bin",
  "bytes": 3176,
  "sha256": "85368442c0af0cc12cd32fa512284391905219dd7a88e3360d69a1a25db2262c",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/pictureframe_large_A.gltf",
  "bytes": 3071,
  "sha256": "b12aadc4e0179aa9c27a18cd31f5a980159188a20d11cc62b9c5a97e4381c59f",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/pictureframe_large_B.bin",
  "bytes": 3176,
  "sha256": "ff87db23fa7e1b9c7e55c8a25bbb9b5d37f11bf94c36e1d97b104fa8d9b22660",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/pictureframe_large_B.gltf",
  "bytes": 3054,
  "sha256": "1ee9d4842d9f4626e08ffce88e34293a7a8b11ffdc1cd0340eb934c209a97cdc",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/pictureframe_medium.bin",
  "bytes": 3176,
  "sha256": "ae120086448ad5f8c8a2e1a360355f9052f4b7848e5b422b00398827b9355e8d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/pictureframe_medium.gltf",
  "bytes": 3069,
  "sha256": "768ebf5e81d2d4dfe87276e70b7373ee541592ca409a57067e5e76626a010926",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/pictureframe_small_A.bin",
  "bytes": 3176,
  "sha256": "e0e7dd8c5fcbc564e19934d9b820942aaa0637c1a7112e714d56db9d90926db6",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/pictureframe_small_A.gltf",
  "bytes": 3073,
  "sha256": "4482cf85a994f9ba3ef45fe490858e5633ef0f09767f79a8511b826024e1de85",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/pictureframe_small_B.bin",
  "bytes": 3176,
  "sha256": "08da006ae3bb669f591b742ce25aa9007068282be3cae1fc43525f623ab25fca",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/pictureframe_small_B.gltf",
  "bytes": 3073,
  "sha256": "b65a9e655be3dbdfa02c0363bf5652461b480f53a584a3749d19e26120435bfa",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/pictureframe_small_C.bin",
  "bytes": 3176,
  "sha256": "0b4a3ef34939cf0232bf0d01a398095238704385314e02c196e44d38c9322a14",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/pictureframe_small_C.gltf",
  "bytes": 3071,
  "sha256": "ca88e60a46bfa85e6b22bd318b2d2aac33a247ab0d480ae995fa13157f4d2731",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/pictureframe_standing_A.bin",
  "bytes": 4092,
  "sha256": "5c1f0b5344fea1938b5058bc6f1f5b402593728a6d0b926e3eb542e1de0807d3",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/pictureframe_standing_A.gltf",
  "bytes": 3050,
  "sha256": "214ae94eacc35984cfec9185ef05e6c930bea45c974b3cec013e991b841fae1b",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/pictureframe_standing_B.bin",
  "bytes": 4188,
  "sha256": "e94f9884301a778cee61c3c03b63e7c013a66a1dc32f42f75e25650e9918c203",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/pictureframe_standing_B.gltf",
  "bytes": 3081,
  "sha256": "93933e6d9b96b8f3718e2dc7be1723e8bf8604f35dd035796a88618f2a33dddc",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/pillow_A.bin",
  "bytes": 2724,
  "sha256": "9a295dd293a96e518b0388d3cfcbc7c0ce491e46cfe2c5e3affa016b99e8c0ff",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/pillow_A.gltf",
  "bytes": 3029,
  "sha256": "c24247361c709675257b516dfab950708adf8c086710e8a1fc85e572ea5ebb61",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/pillow_B.bin",
  "bytes": 2724,
  "sha256": "4cf9482b7fc816e038da3f25a793761b30d60880cb24b4f04ce1aee5f07f9d53",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/pillow_B.gltf",
  "bytes": 3029,
  "sha256": "cf47391e684e93241ba5f9db6bb1e518700fe3a7a79b7f58c40e38ee62e9e36d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/rug_oval_A.bin",
  "bytes": 6560,
  "sha256": "4d55cba0cc3e86c930b320a14a25d2742e8bd214f298bfbf23f73329b0cea32e",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/rug_oval_A.gltf",
  "bytes": 2970,
  "sha256": "5d49e065dcb89c0585a17c41823b19788c6e41ab2d8dd45299250241911b1231",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/rug_oval_B.bin",
  "bytes": 6560,
  "sha256": "57804d2de6c6ce964b5e597d288492912d99fc90a311e86ea6e80a6a22087a55",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/rug_oval_B.gltf",
  "bytes": 2970,
  "sha256": "34e61ec3d96e4af2de6691fa376796469d157f82f91fbc69d69a2e364ce95851",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/rug_rectangle_A.bin",
  "bytes": 1800,
  "sha256": "10eb71fc2b20b056b6186526d451ee0a560c425495402d7818f4413795aba506",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/rug_rectangle_A.gltf",
  "bytes": 2971,
  "sha256": "892417306a01eac711c6af97b148fc152d375940ec3660964b36e10ea2a8cfda",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/rug_rectangle_B.bin",
  "bytes": 1800,
  "sha256": "d60abedef14aed184c9231fc59ff296bd9435b8fe28844804c5aa4515beb3b70",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/rug_rectangle_B.gltf",
  "bytes": 2971,
  "sha256": "03fba0522315e872a545fe915f111aaaa54d5682329766e98e1fcb6e9a78ba51",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/rug_rectangle_stripes_A.bin",
  "bytes": 2712,
  "sha256": "4ce28e95c940d486b3bb94e91b79a8ad9633b3628dbd6f07be03a6ec6b3ac579",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/rug_rectangle_stripes_A.gltf",
  "bytes": 2988,
  "sha256": "daeafdd3efd5c2d3781426d1bb48ac6dc31893dea30abd3e6f2b22ff70890c55",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/rug_rectangle_stripes_B.bin",
  "bytes": 2712,
  "sha256": "b4fbacb59a9289490f74d059e921efcc6aaef54a3ba3e8f4b927886aed93da5c",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/rug_rectangle_stripes_B.gltf",
  "bytes": 2988,
  "sha256": "dbad49ace370c37e3821b5f029dd8af0ed0ea6b768180983ca960d5b2565fa85",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/shelf_A_big.bin",
  "bytes": 10104,
  "sha256": "d133c5a07e63360d69a1363d6a96cc011b4db9e645358824fb8f274b02a59700",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/shelf_A_big.gltf",
  "bytes": 3025,
  "sha256": "e2f1e24576e603a390f29f5c55c2013389cebaddb0255e1a4808e35ef1279873",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/shelf_A_small.bin",
  "bytes": 10104,
  "sha256": "4e87b996fe8184cac7d556d0ea854513bd7d04e674d254fb8c7d296320cbdfc0",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/shelf_A_small.gltf",
  "bytes": 3033,
  "sha256": "198fb7851f987c51c8dba4ea2e22c27345467c1cbef700995699c10298f9edd5",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/shelf_B_large.bin",
  "bytes": 10104,
  "sha256": "30bbd1a44054d02245bd7388d7143c5f676928d4e293a93f9fd442479afd4840",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/shelf_B_large.gltf",
  "bytes": 3047,
  "sha256": "438921fdd044014a02f4e77e4b02205222d83cec3632db2eb8dad50173b24d5c",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/shelf_B_large_decorated.bin",
  "bytes": 25772,
  "sha256": "80b560eac9dd1d2750149f96f4845ead4c734f446088975a5c0a1c259dd50611",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/shelf_B_large_decorated.gltf",
  "bytes": 3069,
  "sha256": "fc613ad31e07529ad1ec9044a8e7e900821c8636efbd714a3238292326a49fad",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/shelf_B_small.bin",
  "bytes": 10104,
  "sha256": "7e75cbd1c734a901852c4dc924dc47f9fa75eaed85b19503a6b24218b5efcdb1",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/shelf_B_small.gltf",
  "bytes": 3049,
  "sha256": "6e6a946ef20fc916247f9ff59b74a3c958edad53c2594356086e7e36fcde5e6e",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/shelf_B_small_decorated.bin",
  "bytes": 23416,
  "sha256": "de3efcfcdc9572dfb1f82d22f99017d56e0b7c1451ce9bbe12fe1d828f8c677f",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/shelf_B_small_decorated.gltf",
  "bytes": 3071,
  "sha256": "7a8748dbe6dc428aa45dbef650c7d10bccee41e823c832ecd9a95b870675aa59",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/table_low.bin",
  "bytes": 12408,
  "sha256": "e9f604c5676bfa974d6d1bf45757a11d298ac40e8e7981be29d249936c8339cd",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/table_low.gltf",
  "bytes": 2990,
  "sha256": "3bf202a3ee70ee95943c26419bd5f540353a16b8b6a0b41449746f85c3319a2a",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/table_medium.bin",
  "bytes": 9328,
  "sha256": "0e6ba8fd006f673d946979e45487067f4e274be9bbd07816fd371578d2a37518",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/table_medium.gltf",
  "bytes": 2973,
  "sha256": "fd5e5fe8bbf1d3729b6bd725165d58490e9cbd8dd46ce42314b01f20951a302b",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/table_medium_long.bin",
  "bytes": 9328,
  "sha256": "b436c4b982a7defac5310f6ca17bf387f24c8c9b843e035c09d23094ace9b788",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/table_medium_long.gltf",
  "bytes": 2987,
  "sha256": "e3ba8f08ce5964d602cde13ecba2b837f90b3ed22d092e28fa489f3c216e2488",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/table_small.bin",
  "bytes": 9328,
  "sha256": "e18bad66ad227a4a374fd58fbe6870a73c0f3f3687cb363506e0d77e07964066",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-furniture/table_small.gltf",
  "bytes": 2979,
  "sha256": "6ae46ef60d18cf1fe507fbb2fb20235144af2ac7101f410269a761ac91ae9aee",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/LICENSE.txt",
  "bytes": 897,
  "sha256": "47a1812de438d7452117753d0efbe734c5293db00859b605679128725acf86ef",
  "category": "kits-3d",
  "inRepo": true
 },
 {
  "path": "engine/kits/kaykit-restaurant/bowl.bin",
  "bytes": 8256,
  "sha256": "63e58259e0f92cad6d4cab88ac89609b1ee877b059c2f9658343e809b543fe73",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/bowl.gltf",
  "bytes": 3041,
  "sha256": "cc10f197bd52be38352c1c7bf1371a577ca5e9a64f05059cae357eff138f8916",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/bowl_dirty.bin",
  "bytes": 11196,
  "sha256": "24d485317a258608aa803ff94df4a33b7d02a53e74459c70ca5be02b7571ff6d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/bowl_dirty.gltf",
  "bytes": 3054,
  "sha256": "912c0b94be5b155a9c648fc279cdf8827aab2d0686d6833f6ae45335b00b473d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/bowl_small.bin",
  "bytes": 8768,
  "sha256": "78c8d4b1735eb91348878d4621dbbeb5f3ede2c39782226cd5bf26ce1cbe96c5",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/bowl_small.gltf",
  "bytes": 3040,
  "sha256": "d015f6b90078827d1533b53b329a3fdf48edad38edf76f433f4da2596409650c",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/chair_A.bin",
  "bytes": 16872,
  "sha256": "c95a15bc30e2bb9f122762590819c99934db31b7e7dbf3e54b68eb105e36148b",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/chair_A.gltf",
  "bytes": 3037,
  "sha256": "0d0abdc382abedb3e4bc2e0260af663c16ff2dab0d441f09d675e0709a7a7310",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/chair_B.bin",
  "bytes": 16872,
  "sha256": "bd49e308ee3ba0c68a8ded2aebbdf3575c6b676adfc291dcf7e0748b5bdce2fa",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/chair_B.gltf",
  "bytes": 3037,
  "sha256": "99f967a4de8d458fb4c75e9c32e64e3871fa0d18d4a0df65b40120e3b6d35707",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/chair_stool.bin",
  "bytes": 10016,
  "sha256": "dc5b44cad6aece8dc5c6de343f76ff6d600a8bf3c24da27dc44e62a583176325",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/chair_stool.gltf",
  "bytes": 3009,
  "sha256": "6b224ab4884e7fff7083c02f630afc63cad698dbd4a99860d6f8988f308069b6",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/crate.bin",
  "bytes": 8984,
  "sha256": "252687039209b62a3283319d2836d0e0d6745dd638ea53e2315df981c75a6c07",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/crate.gltf",
  "bytes": 3017,
  "sha256": "f745014f6239147f2528ac24ef988a5833d048bd3aede81085f4c4fc879a8e16",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/crate_buns.bin",
  "bytes": 102776,
  "sha256": "027f1511a12f4b4bd7926ef592731e2a3f2414e30195f5648f8df016c352781e",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/crate_buns.gltf",
  "bytes": 3041,
  "sha256": "1bf19d10a601dc62820df5c2ccb239cd1fb35f5a5866363810b8c3c33b2a3594",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/crate_carrots.bin",
  "bytes": 63184,
  "sha256": "40e0bf2bced5f00d6d5af93ec3769a335a37291c47e6d6bab82db7fd940f1454",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/crate_carrots.gltf",
  "bytes": 3046,
  "sha256": "874ce9c535908dbc355b42c99c1b04dc8e5ba0e3b5b3c7687b21165dd09a2429",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/crate_cheese.bin",
  "bytes": 50248,
  "sha256": "19e9337e9fa91d0b93ae7811650e08e2c381f5f079841ffa74895a919662af36",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/crate_cheese.gltf",
  "bytes": 3043,
  "sha256": "33e677e0ed4a7b89fd1e03316827cc8160dccab6ef6e29417b2f914caff13d0f",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/crate_ham.bin",
  "bytes": 26392,
  "sha256": "5cbe769bcdfc32cea94a1ce7e65e1acfdc4246085b52d3958d9099d884df7aa6",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/crate_ham.gltf",
  "bytes": 3030,
  "sha256": "b053509349cb31f48cf512d387ede276b6d3a08ac50d0daec1363478b27d699e",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/crate_lettuce.bin",
  "bytes": 69416,
  "sha256": "52646e26ffeff9b5ffc1e43ab04a02bc1f7be5f8fa979130d22fa6add086c208",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/crate_lettuce.gltf",
  "bytes": 3046,
  "sha256": "cdc567b305563ffc9d49020e5baddfce95b26a9d76f375e5652b7671addcd5ee",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/crate_lid.bin",
  "bytes": 12504,
  "sha256": "3723dbf9a7a9f2b06da7e0359bfbd0735c370d805644f5df4a961fc1ec30dc80",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/crate_lid.gltf",
  "bytes": 2980,
  "sha256": "04d43a7832346bc68dc560735f8e08c446676768c9a702fda91eea7f6429e476",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/crate_onions.bin",
  "bytes": 60664,
  "sha256": "44cad75a538bd9f9d3801df15df9d64ee1b37596aff9d74b72850614e1297510",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/crate_onions.gltf",
  "bytes": 3043,
  "sha256": "ef56ebc45c3607301743205af71b1af7df5840fde234ae5f8cc04ae1834bc757",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/crate_potatoes.bin",
  "bytes": 29960,
  "sha256": "0f77c9bdef536155f586907f3d100d373c8a62a7a017f032e5e623e604794996",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/crate_potatoes.gltf",
  "bytes": 3040,
  "sha256": "4d04acf2bfebdee4d1f3585cf7e0507d50c61b729c255231271416171af564f5",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/crate_steak.bin",
  "bytes": 49304,
  "sha256": "ed24e6a9db9a7e02aab5181e3743e3d9667e830e38c72951941bdd8fef808ae4",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/crate_steak.gltf",
  "bytes": 3041,
  "sha256": "424a3912f732b673300ac9c76e1e7cf1bf17cb8a975784412a21829230606a53",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/crate_tomatoes.bin",
  "bytes": 81904,
  "sha256": "8b5f6e2796aaf8f205e2130d571ba59bdc0c00f35059a4c457bf91228295d0fe",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/crate_tomatoes.gltf",
  "bytes": 3048,
  "sha256": "ac6f8440203300763a3381b0fac4937707096832d91267eead1647d5a2e01846",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/cuttingboard.bin",
  "bytes": 2212,
  "sha256": "5b2e7f063f3ddea8ef54e9d248cd18966d11e4a5ce4e2aa2486fc1e4ed9efb26",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/cuttingboard.gltf",
  "bytes": 2966,
  "sha256": "8e21f1d8ed779beb58dc7e159adba88a0a0317b53ce3d75e380841ff393b0072",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/dishrack.bin",
  "bytes": 13344,
  "sha256": "dcbe7a3b18e73f9bc33a2fca40d422cc1e7a82a0c384753302601239b40c7367",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/dishrack.gltf",
  "bytes": 3030,
  "sha256": "cda49e3619b21fe5cc75b5114d59cc1ab8996b48aedf2b063bcd84c09d163419",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/dishrack_plates.bin",
  "bytes": 37920,
  "sha256": "cf407f6199ece5af971d6c5200c956a14ce4d83f12ca212a1d669c5a93975595",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/dishrack_plates.gltf",
  "bytes": 3052,
  "sha256": "1b5884389ac2a771710996a9331946f29135a17ba7e7a9e494a4d451c53468dc",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/door_A.bin",
  "bytes": 11752,
  "sha256": "7db6f8465a5851c7cc38c1c41cf5845a652624f46118e2533847585d06c275b5",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/door_A.gltf",
  "bytes": 3026,
  "sha256": "5bcfe533544343c0dc6e32ce96ee727b2525ca76233c2db560961bc733d78cdc",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/door_B.bin",
  "bytes": 11752,
  "sha256": "7784d66b5676999fc9e79ef85a0f95b45f942f20782c1af89c60fa725acdb0b3",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/door_B.gltf",
  "bytes": 3026,
  "sha256": "b30674b5655925030aabe7520bd2fc1aa8e9d1d3318373fb5f606aa0f281fb63",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/extractorhood.bin",
  "bytes": 11912,
  "sha256": "d9a31db725f770ee6099fd3e5d84bef651c315fec104b32c87f17e13831ee319",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/extractorhood.gltf",
  "bytes": 2967,
  "sha256": "eef870be46217dcf23c6b644b3505626b302d6ff877fa0165932b65d5c4fccaa",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/floor_kitchen.bin",
  "bytes": 3232,
  "sha256": "05f3a380b290d59b75eeb000f1b476e42d92a21198850a2af79a28b3dae072f5",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/floor_kitchen.gltf",
  "bytes": 2947,
  "sha256": "a258c6bbc92264a3e163b7d1c01e6d3ccf04ef9fba98a07b0f6dcd7408250f4b",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/floor_kitchen_small.bin",
  "bytes": 3232,
  "sha256": "558ad83588578341b34d2f0a2fddbb0bf2f33493706387839df913b619f5c685",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/floor_kitchen_small.gltf",
  "bytes": 2959,
  "sha256": "1edbf77831d7ab8146a37cc4cfd81af064b623629deb665b25ebe2aa4abc1808",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_burger.bin",
  "bytes": 62308,
  "sha256": "449ac7849b4bfb2dac8858d8c54435bd452a6115b5c1393cb555357cc5b1c861",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_burger.gltf",
  "bytes": 3066,
  "sha256": "1d2f6b52ead42cb513f5ae7a71b56a98286c68035518b746857abd95ecdf28f6",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_dinner.bin",
  "bytes": 44744,
  "sha256": "cdab092747bd4cdafaf8966e0d510f227e7becd695d71d312a3055fdfa098e47",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_dinner.gltf",
  "bytes": 3065,
  "sha256": "d5882d178346c41305152ee9199d7fbee3fa8e34704292e906d13372f374a242",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_bun.bin",
  "bytes": 15632,
  "sha256": "a49d342c9dad3f2318798f7dddd72298ea3d364cc76a6440efacd46ffb473fe8",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_bun.gltf",
  "bytes": 3071,
  "sha256": "d535883d1395208132a441a264c6bb91f0fb045a4a2bac613ba599fca7ca7c06",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_bun_bottom.bin",
  "bytes": 4944,
  "sha256": "51c24200117dbdc3f853bb1385e342ddd915a3fbcdf591884b137062babed2c8",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_bun_bottom.gltf",
  "bytes": 3082,
  "sha256": "865d0f40595c36bff67c1045cfc059e8f5c9c7dd4420db1f0ab5aa505dcfbc54",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_bun_top.bin",
  "bytes": 11968,
  "sha256": "55887552ae9fcdb723dffc952bca66ccc9eb1e33d202f0f6f833ab598e5a8924",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_bun_top.gltf",
  "bytes": 3076,
  "sha256": "1b1c26ce5387a03e79feb37a879e6105150459095f6995689eecf6f5f69df504",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_burger_cooked.bin",
  "bytes": 7264,
  "sha256": "d3fd36b8ecda288ac50c04f95045df4cff8e71dbb96894cc3efbb7b0bbffa13e",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_burger_cooked.gltf",
  "bytes": 3092,
  "sha256": "7efb5080c7cd9d21c03c39f1ba767554f186abb4fb1fcac95daaeaaf914ec2b7",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_burger_trash.bin",
  "bytes": 7264,
  "sha256": "da1b40551869253f751dc01a6ef9a2b455924d3f75a765385ea120c13a8e519b",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_burger_trash.gltf",
  "bytes": 3090,
  "sha256": "b1ded7414dad7c1e1337cd5c2e3644551e32b9bda8db1d8fa0ad7d020ab82a57",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_burger_uncooked.bin",
  "bytes": 6688,
  "sha256": "00a3325a8e73fc285260809282762bee92ac7e07230e052415736a48054f538b",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_burger_uncooked.gltf",
  "bytes": 3096,
  "sha256": "46f1e48ac0ca67a7c10dcdceae4d7c15db5e97cf2ce5a2e979996f59b43cda25",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_carrot.bin",
  "bytes": 10072,
  "sha256": "eb86af3ba6189850e98e399ae69cc836cbba741f6a20492f84a9b1504d84c44d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_carrot.gltf",
  "bytes": 3076,
  "sha256": "8c794b3ee8326723ed7b86fec1f5df4e8784d4816140ff1df7cb816d89a6696c",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_carrot_chopped.bin",
  "bytes": 18276,
  "sha256": "b177512541a687b355c8b354f94a48a7806ff6ae7d4156dbaf5c347e83d2d68d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_carrot_chopped.gltf",
  "bytes": 3097,
  "sha256": "16419d4357071e9ba2e2067ff90eeca752246c96472d0913c75b7bfb4f6be17a",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_carrot_pieces.bin",
  "bytes": 22144,
  "sha256": "b17c81c1c1b82742ac153f64b8e9c0dd805690a829643a5a19401cd215802d2b",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_carrot_pieces.gltf",
  "bytes": 3096,
  "sha256": "cbb4c089a0af30e6b390a0cae2bec8e27970a72a2a825900aa98f369c398f1ca",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_cheese.bin",
  "bytes": 10060,
  "sha256": "07af05a4bd7e1f117c30cb7367f07e5181469803b16833825bc1c843e69948fd",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_cheese.gltf",
  "bytes": 3061,
  "sha256": "d229e1ab2c74629c4df80250aced5acbc69e5811d4809ba1e52569ee6c825816",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_cheese_chopped.bin",
  "bytes": 9908,
  "sha256": "10cf7a02591c65bbfc0caf40678acfc42e9d7d9ca5dd937c488c90ea2e2b19e8",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_cheese_chopped.gltf",
  "bytes": 3091,
  "sha256": "e9adbf73cb0cf49329b0a95e24156f614a964f4197f807591230d11717872b79",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_cheese_slice.bin",
  "bytes": 2020,
  "sha256": "343ad449b9cf5a8168fc41e43d0cb359ce4b439f249c6de733727cba5483b664",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_cheese_slice.gltf",
  "bytes": 3080,
  "sha256": "835a0e36811df9d27f7e14caeb38a60a4a5c61eb2396a41630eda2d67c6729ff",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_ham.bin",
  "bytes": 8672,
  "sha256": "bc2c518205770c71a4a775ad53dc3579bb84b01cf572605fc32c2d9dd84425f1",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_ham.gltf",
  "bytes": 3068,
  "sha256": "4d1d9a9661a7872bdb85c52e3d9f8d7ad99fdc5cc4ea2665f0dd5c788a2fcba8",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_ham_cooked.bin",
  "bytes": 8672,
  "sha256": "31f9e1d3ec63c65fca72a315acc3a7972cb033f390e31352c8c1861e2c72d9c0",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_ham_cooked.gltf",
  "bytes": 3082,
  "sha256": "ee6657913d75a268a26a14d81651f5db1ad8b599fd42c058106a411f37536834",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_ham_trash.bin",
  "bytes": 8672,
  "sha256": "2c5f14353ba1dc6baa85f0c893622ebb49310cb1576934538ad39a22e74dad91",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_ham_trash.gltf",
  "bytes": 3080,
  "sha256": "ed98d76b591c02baf77c586ecec432e03445b33ede4cb67d9f7ba9ba0a6c2c8b",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_lettuce.bin",
  "bytes": 14932,
  "sha256": "9bcd2d629c76503367863108f771e0faca1b04a0a7a2d1b3138534c1c6928c46",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_lettuce.gltf",
  "bytes": 3193,
  "sha256": "ec904de2db1021eb234a1d700a4f6fe6f6ef4ab6125b9c8bae4fb6cf3bcb135d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_lettuce_chopped.bin",
  "bytes": 15732,
  "sha256": "783f757c660f79b8828b6e992598a18ecbb76683ebebbb485ac97079b555433d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_lettuce_chopped.gltf",
  "bytes": 3208,
  "sha256": "476b1e2b8927a1851b6da10986903867ea26ddada7777c53f61d51c579ba0b9e",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_lettuce_slice.bin",
  "bytes": 5864,
  "sha256": "b80221e0883fefb96a71a630b41720a77933527fc8fcb085db36abc37438ac55",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_lettuce_slice.gltf",
  "bytes": 3086,
  "sha256": "7bbb31a47cce17757809963022ece548000100692fbf9bf79711ffcc29c38923",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_onion.bin",
  "bytes": 10336,
  "sha256": "d7146fca7faa3f78797c852fbbbc3bda8fe1d2e0274e20f2d12d639735aec9f0",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_onion.gltf",
  "bytes": 3060,
  "sha256": "b507c3964dfa8c4f6679c104d62ebd51a99c49296c6ccd823b5b7958d21df08f",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_onion_chopped.bin",
  "bytes": 25792,
  "sha256": "29b8415216ed71b6d5abe4740f44a8998430d10d3766db47a5645cdbf7e4e35f",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_onion_chopped.gltf",
  "bytes": 3092,
  "sha256": "7595a0e14f6344b41696d0d322f7f79c43aaff76915c511940b5d669b07937e1",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_onion_rings.bin",
  "bytes": 14592,
  "sha256": "9c7844fb83955412013b43eacbcbdf161e7828eda5f45a39d38282c1c3f122d4",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_onion_rings.gltf",
  "bytes": 3085,
  "sha256": "840d53d0bbfd3cd30adb239f909b5f92e755eabd936b3a26ebe4611e9071bd29",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_potato.bin",
  "bytes": 3496,
  "sha256": "905ad1d4c25e9b6a4b4eb20c994f485cd3a48f72cb1ce94a34fe37ccb49dc182",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_potato.gltf",
  "bytes": 3064,
  "sha256": "978e456df24110a4ac9f7469bd24a9e65ecc5a312a0475e34cb2567ce19d8f40",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_potato_chopped.bin",
  "bytes": 9048,
  "sha256": "1603f80a6c5881107ced4a6cc6574efdc532928e97396c7e28d1c6940f4ddcd8",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_potato_chopped.gltf",
  "bytes": 3090,
  "sha256": "8e2f5a40e3da3c52d48ea31274cbd3611e91e17878022fb318763d9f4f08a012",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_potato_mashed.bin",
  "bytes": 1312,
  "sha256": "a1f535fca9d2d9a1cd6a078b57957efc11249b73fcbb15dfcf109fe3a49091a0",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_potato_mashed.gltf",
  "bytes": 3083,
  "sha256": "9c350c4df3f932f69dacfa18a9095ff4713aa51269d06bf21f7eaac9743fbe0d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_steak.bin",
  "bytes": 13440,
  "sha256": "6196cd9e50e6c2db8fdf0472f0cf031245e898cc4fe98424cfad8b207cedb717",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_steak.gltf",
  "bytes": 3077,
  "sha256": "651a04027439cb47c814db3b943cc28f10f7093e74695214ba86441d212873f3",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_steak_pieces.bin",
  "bytes": 9264,
  "sha256": "6c8a3aae1abc8f36fac0a673de6f63a220eff2ed34f4e2e22692212abc9ab5b6",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_steak_pieces.gltf",
  "bytes": 3083,
  "sha256": "0bf450b3fab9b6eccaebac0b9c182b123a13f3d95039716429d1c9c17df661a5",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_tomato.bin",
  "bytes": 13304,
  "sha256": "82a2319e73119c1dbb9e35eb357b205936bf6f185b9bbf1bf66b5025109925b2",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_tomato.gltf",
  "bytes": 3082,
  "sha256": "563c960cbc6a7a0580a75e24e964cab4426fdeda90f602912e57be2fe568c90d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_tomato_slice.bin",
  "bytes": 9512,
  "sha256": "d82a7994c915130c94cf756970167de9d114d51b30f48257cc7a4ba457f99407",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_tomato_slice.gltf",
  "bytes": 3092,
  "sha256": "060f1f9e14f0e3263a971454253cdb9042c1cd183cbf45e5c9752401f9dc0a22",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_tomato_slices.bin",
  "bytes": 20648,
  "sha256": "fc9aafe5d7e7bfc08ce2df75d2601e6422d266f444c7f8815e085cc21f34f1b9",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_tomato_slices.gltf",
  "bytes": 3097,
  "sha256": "f32bc9cf89580a43318318474f85d61521984a7405c1baac2c49ee315e5d8965",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_vegetableburger_cooked.bin",
  "bytes": 16364,
  "sha256": "c91b4f7431787246f55e895b11c5ea1d6a7c8526166ade96783fb59013c5a36e",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_vegetableburger_cooked.gltf",
  "bytes": 3115,
  "sha256": "e90c90ec14e35d86e5181841cf59f86c2c951ab0dda8712895c6fae313602ce7",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_vegetableburger_uncooked.bin",
  "bytes": 15788,
  "sha256": "c87bf54f0da11e399f8898d47fb516b2bf2500771d368c354871e90a9fced7eb",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_ingredient_vegetableburger_uncooked.gltf",
  "bytes": 3119,
  "sha256": "6a1ffd8af79bd81d13eb0144d3fb78e0ec65a387ed3e9f8c54068880ab82e40c",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_stew.bin",
  "bytes": 22944,
  "sha256": "74cd8cfe414a46bc5308e93e37bb810694f752e9924ec2abcbb165874cb396eb",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_stew.gltf",
  "bytes": 3056,
  "sha256": "753f6b30842589c744f959f5ddb90bf07fba4aba30c5d72dc0ba300549b5bff4",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_vegetableburger.bin",
  "bytes": 69388,
  "sha256": "9067b1686122570a627fa1a9321a45669db1975e5c9614cfab4e1d1bddd928d1",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/food_vegetableburger.gltf",
  "bytes": 3085,
  "sha256": "0f99c5c76b49a04224342d3b38cbba7580f69a38f7f1c26c71fd4e8f3d12f878",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/fridge_A.bin",
  "bytes": 26980,
  "sha256": "58448d94b0c4799586344b2802fdb2c83dbdd80a350778621b0da096c7c77459",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/fridge_A.gltf",
  "bytes": 7062,
  "sha256": "a1835597180f9636dd23669900c1f07fd38813fc5a50685e1d4a7ac1b988ae62",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/fridge_A_decorated.bin",
  "bytes": 88116,
  "sha256": "01e82c05c14de76f2131c302b346bf3dbf59bd19f99154734ef48cd9450d703e",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/fridge_A_decorated.gltf",
  "bytes": 7125,
  "sha256": "898bc003e891572956c5eb3aa86c450b94bf66f0434d4d95ad855563b255e34e",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/fridge_B.bin",
  "bytes": 19324,
  "sha256": "b0ddf72a0e50233999a36f8eccc64609fe21d4d12b09371818540d5268e90925",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/fridge_B.gltf",
  "bytes": 5016,
  "sha256": "44944244748e6cba62aaee738c35a6cfea65bfbff00f0c5930550481bd8172f0",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_A_large.bin",
  "bytes": 6448,
  "sha256": "d8c85da629a0a80823720e64bc2885fd8b85783db569a333185f1e5c1534050f",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_A_large.gltf",
  "bytes": 3027,
  "sha256": "593f586c816ff1cf542a4e249da8f27c39ebc22511a75dacc692a0f4092cb60b",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_A_medium.bin",
  "bytes": 7208,
  "sha256": "83882e909ea76df52c42763c85047e1ed6d1bf6a9c5465eeb64ddc1984814cf0",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_A_medium.gltf",
  "bytes": 3029,
  "sha256": "3eadead8b5bc31a99b2ece53e1aede59638eb45191f828f7b768862547465333",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_A_small.bin",
  "bytes": 6976,
  "sha256": "cdfb773edad8d9ca4707797aac2c08c1375caef527a478e482408e829e496c42",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_A_small.gltf",
  "bytes": 3056,
  "sha256": "7ad38df33895d9efbe0fee65df87f7920f75abf403ccbbabc116f70f2dfc225b",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_B_large.bin",
  "bytes": 6448,
  "sha256": "fd1c7564c5de2cf62e0073d875ae6e2f5be8bcc3c988d788fbb22f22320a0561",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_B_large.gltf",
  "bytes": 3027,
  "sha256": "831ca922b891c0efabec644c6d5f03592f519adda86bf5ebebdbfc9b3443574d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_B_medium.bin",
  "bytes": 7208,
  "sha256": "195369a3f5589cb5e50fa41c1070d753f11e4034ca34bbe45260be67569431c3",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_B_medium.gltf",
  "bytes": 3029,
  "sha256": "c730924b7b6ea11613b236c3bf5225343ae8c89c969cd721b50111402f0f9c6a",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_B_small.bin",
  "bytes": 6976,
  "sha256": "a34b6dabb7059a24ebaf31da87a3431c7c907e9f04f8aec58c39b7cd0cb79682",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_B_small.gltf",
  "bytes": 3056,
  "sha256": "fc75158c9904e5b3f6fa45a27f51f839388ea3419a2a3fc2efcc3ff3efe3c539",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_C_large.bin",
  "bytes": 6448,
  "sha256": "266f5928d20ea1c79f7f879b615bc25239cc60d7ab6471e4c22fa5ba57cfb3c9",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_C_large.gltf",
  "bytes": 3027,
  "sha256": "bd4f4899ad27d751ffe59d8b0664043a85956d40fe5ee3275995b88948bc604a",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_C_medium.bin",
  "bytes": 7208,
  "sha256": "5b65519d559eb16e94ef0c6f5356ba57cfa3865f9f8852a4bbccedef0da16970",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_C_medium.gltf",
  "bytes": 3029,
  "sha256": "86c55c5d8173481d508b9153a1dbe791c1987f9681803eaca7523bc3252aa577",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_C_small.bin",
  "bytes": 6976,
  "sha256": "863cfbb0041a93d7286160a9ab8d1f22f6d555a58df7e8029ed0fa5620dbe7e0",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_C_small.gltf",
  "bytes": 3056,
  "sha256": "e098bf6baddf81dd3bbdfc24f7268b5f3b90831b0ee87c01ad66d767fed54b5e",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_D_large.bin",
  "bytes": 6448,
  "sha256": "5b21bb13531811d8c18fa93e5a42057cd6e79588e1d74d7e1f1d1aa9eefeb6ec",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_D_large.gltf",
  "bytes": 3027,
  "sha256": "4ef3ed47bb21c1c7bea9cd631a8c2207d9e6023a17d04d4a64b863baac60bf89",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_D_medium.bin",
  "bytes": 7208,
  "sha256": "47789bccc8f5df70f5a59c9a86c0a55815a8ef8423e1d501a01d6c7668c9b56f",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_D_medium.gltf",
  "bytes": 3029,
  "sha256": "bc542bfc44f64f16cb2bd3032f760aff9da2888a931db84c9521817807ec1370",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_D_small.bin",
  "bytes": 6976,
  "sha256": "d048d0f70c2e8eb4b311eb66af4825ef16349b0c80037b2cddb71a10fd3326a7",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/jar_D_small.gltf",
  "bytes": 3056,
  "sha256": "c8b230a26b272d4b5a7169e00c5e3ae99221b9909c13d91d2d8369a0cabd6da7",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/ketchup.bin",
  "bytes": 6448,
  "sha256": "d6c747356caaf2dea8058a8568463499d5130c82505f3cecea5e119a3a972bd5",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/ketchup.gltf",
  "bytes": 3030,
  "sha256": "85418b12838767b9368a328c34008324c7cea7ca1a2aac2a6acf98185cf49462",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencabinet.bin",
  "bytes": 7400,
  "sha256": "a25d0ba886e4bf558ea4afc636f1b62cbd0e45ee4c6a7cc3e488022f98dfc136",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencabinet.gltf",
  "bytes": 2965,
  "sha256": "73969db052be1f37717012874f43c2dace7e011bf9b59179d8e0d3a40f5c24c1",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencabinet_corner.bin",
  "bytes": 8392,
  "sha256": "c554ab6a0db2ddc6f1b4004dedf06c45937398533b7690299261578d20fb39f5",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencabinet_corner.gltf",
  "bytes": 2964,
  "sha256": "25d13aac0312bfd7b2e58efa98e27e982e74947fed9d547dde4b371e33ef80c8",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencabinet_corner_half.bin",
  "bytes": 8520,
  "sha256": "944a717268b8ef13b831414abcfc6d2f2abecf077bb109c83246de4b988441dd",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencabinet_corner_half.gltf",
  "bytes": 2974,
  "sha256": "e761cdfb855a8dc00ffbae1ff7410ab62a43ccdd5ee857d6f9f242b6235cef1e",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencabinet_half.bin",
  "bytes": 7400,
  "sha256": "b4360cc622b3d39df2629884260aeb86dd55853f644a724371be2fb2f10de21b",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencabinet_half.gltf",
  "bytes": 2975,
  "sha256": "1000cd315df2e44ed86f2a91b82c7cf6a23fc511168bc446576113b4162b0bd8",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_innercorner.bin",
  "bytes": 2404,
  "sha256": "775b5c27152bf35d9bd139a9a07ad1c23bb97dab210143a7b057160d14821890",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_innercorner.gltf",
  "bytes": 2967,
  "sha256": "47866ba0bf7568a5b66b2f71bb39bd9523dd3711f32f022e4ab796a36253eb95",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_innercorner_backsplash.bin",
  "bytes": 3376,
  "sha256": "61cf3423b58e30653df2bee7a17dc0620511a0c5c3d1abed98bd631da001bfd4",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_innercorner_backsplash.gltf",
  "bytes": 3009,
  "sha256": "4c10f576e985cf7d86a87a4e2ee3010b99069a526559182ed2f2a421cf54fcda",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_outercorner.bin",
  "bytes": 2404,
  "sha256": "59cfbaf5cf1f62d87976535115f272fcece466d6bad2f104a6e7a29f35b63a1e",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_outercorner.gltf",
  "bytes": 2984,
  "sha256": "1e4ae270976f26ec4ab757770645528ed00f263dd9650efed6e7c23ec3cd8060",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_outercorner_backsplash.bin",
  "bytes": 3376,
  "sha256": "83d62af17d150fb9e8d8d3c22baeeb0a9f25ac15dc7aec60e53ccf4dab9e90a8",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_outercorner_backsplash.gltf",
  "bytes": 3026,
  "sha256": "8ef1a48e24255934de1aa3febceb69146e309a8ebefeabd8ff75b83e3d5a6cab",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_sink.bin",
  "bytes": 29228,
  "sha256": "a0d0ca0667dedccea5af25a4b69c272a4dfdff2b45dc99f3bfe95f512072630f",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_sink.gltf",
  "bytes": 3000,
  "sha256": "41e576c8211cd3e6a33d8622e195b583795b47c671f13bf636e344f037d0f56c",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_sink_backsplash.bin",
  "bytes": 29908,
  "sha256": "e49067bb91f2e55bb9dfe3f787763bec3e6d081bac72aca64560933d598549bc",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_sink_backsplash.gltf",
  "bytes": 3020,
  "sha256": "574fe697303f22694dc003ff3be538713ce45899fed8fd29d049b7265ccfdb73",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_straight_A.bin",
  "bytes": 8400,
  "sha256": "78e3e82538faf0f03d0799b7980f006f1fe7a45ab7c64ae401d66dee576ebb19",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_straight_A.gltf",
  "bytes": 2989,
  "sha256": "500afffa4c87a579a046b67f10c8b2b7907a3dd0983544643c581b95153d6008",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_straight_A_backsplash.bin",
  "bytes": 9048,
  "sha256": "983b35ec19de0760e90225a7b675ea262a3842ab32cf089413a588039fddce1d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_straight_A_backsplash.gltf",
  "bytes": 3028,
  "sha256": "d123476df9136b87197e8a2c4eaff725f6c3fc761c732cb6c0e09ec37fce2fd0",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_straight_A_decorated.bin",
  "bytes": 63456,
  "sha256": "e8246070033bed592f2bcf4a75dcb93225d7c3c9d6626577fb46f4c16d8df938",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_straight_A_decorated.gltf",
  "bytes": 3055,
  "sha256": "0ba812fdb11256a1a2581a0e55f124023ce726861aa341270400ab49a04dc12f",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_straight_B.bin",
  "bytes": 8048,
  "sha256": "764bb6b8adc0db05bcff00a665675d3fd0f9ea8344f605b017ade006a335f4f0",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_straight_B.gltf",
  "bytes": 2989,
  "sha256": "4b5c4f5e6291f0dad714a6101ca6d3d9cd02e4d5b92ae4ad6b908a7bca5bce46",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_straight_B_backsplash.bin",
  "bytes": 8696,
  "sha256": "741d71a21cf0ccee0025bdfb0cd642298bf66a75b88d7ac2aaaca4f8db33d81e",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_straight_B_backsplash.gltf",
  "bytes": 3028,
  "sha256": "f8595f7eff5eb6ec5544fbd88dd7aebd46dd0239909817c74b5b6b2f88894b17",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_straight_decorated.bin",
  "bytes": 37012,
  "sha256": "fb61b9522d2274562f3060a1b8ff1a0eb5e082eb65f27cbbf1e8f831dfc10fb0",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchencounter_straight_decorated.gltf",
  "bytes": 3029,
  "sha256": "a67729f13c37ddf6db114d588e6199c1c843f7a2921ff95dc32bfba75cc81e59",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchentable_A.bin",
  "bytes": 11752,
  "sha256": "fc3669ecd8395b01661f2f44b68a07acc960f6026ef46b033d31acfd7782f162",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchentable_A.gltf",
  "bytes": 2974,
  "sha256": "cbd7b5f1d3c093307840ecdc72b62ff1eb6d966bbda2ca49a16786ae83d79734",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchentable_A_large.bin",
  "bytes": 11688,
  "sha256": "b6eb89d970f8adf945fba884a1c060f759cb3fdfebd1b128637c50acbea48b20",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchentable_A_large.gltf",
  "bytes": 2990,
  "sha256": "dbc7503d534b779eaf2ea0c5bbac233359f8b0ff0fcff73cbbeb688f036d939e",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchentable_A_large_decorated.bin",
  "bytes": 77800,
  "sha256": "fd1e10e8449b16663c68d753adfa3a70613172fb1f78301ed8a0b421c0dfb4ae",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchentable_A_large_decorated.gltf",
  "bytes": 3037,
  "sha256": "c1b78de110e0a460dbe20622bd53a8125c919b4c9d8feb9627c315720425f469",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchentable_B.bin",
  "bytes": 11752,
  "sha256": "6809bfa32117228f5aa5661b557d7bc0e83984309ac6937d788a5134ebac2d0b",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchentable_B.gltf",
  "bytes": 2974,
  "sha256": "36b6e8244ef3351fd940c3f2a080fe27f2c59a69b9fbc44d3ea1b2f60ccb6ebe",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchentable_B_large.bin",
  "bytes": 11688,
  "sha256": "87a438994655418b9685897ac9d1a26d5122784816cb197edd543e88131a1661",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchentable_B_large.gltf",
  "bytes": 2990,
  "sha256": "4951b7ff3a7764a03b1188a0e9e836cefff5e17c2f10cb90cde9e70200ebb15c",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchentable_sink.bin",
  "bytes": 32580,
  "sha256": "c4a8f52959322cfb0980bee9dbd5a078157b9b9246abefe01e34691ebfdb2d3b",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchentable_sink.gltf",
  "bytes": 3002,
  "sha256": "647338eeda6099e6f6203a7a5b33c8b6e707d8485516ac5c7f43560680135d0a",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchentable_sink_large.bin",
  "bytes": 38452,
  "sha256": "04c5be4bdd9a54495a78bb25c7a34d620d6963cce107fb20d420afc9cf36c220",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchentable_sink_large.gltf",
  "bytes": 3000,
  "sha256": "fb1b3442804364120ad4f79a5e63dd8469e46d1e17a9006df28859fb5fa9894a",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchentable_sink_large_decorated.bin",
  "bytes": 105776,
  "sha256": "9e20e8fe70b1b3d03f4b3794a380aacec7901a0b0bfa430d8ba970a52d213db5",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/kitchentable_sink_large_decorated.gltf",
  "bytes": 3023,
  "sha256": "2beb49844c6061f792a35aac9efd5bae87f7461af04125768e3c5ebb228ea311",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/knife.bin",
  "bytes": 4560,
  "sha256": "6aedd2b31bb2162725ce1a58e3e7ee4d909fc9bebeeb28dc2447243e5f8bbc20",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/knife.gltf",
  "bytes": 3039,
  "sha256": "5e2b8210e96da58603f7a03460243d3eafe5123942a0a3feaf9730092bc43022",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/lid_A.bin",
  "bytes": 7184,
  "sha256": "7b938218aabfd0f42780a7ef55745ad392908511c6f9501089c58b338afe8d07",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/lid_A.gltf",
  "bytes": 2984,
  "sha256": "a862c0220ccfbf1faafca3fd0aec848c3e4b036da9c5c039a8d08c1db0372f20",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/lid_B.bin",
  "bytes": 7184,
  "sha256": "6f5330bc94f12fff2c38b6c4c6837c39b249a44f356f40ac3bc1e73d8bdde152",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/lid_B.gltf",
  "bytes": 2984,
  "sha256": "773dd29c864929f1e8e85c285814a04135e7767e33f3bf763bf477870ba3a96e",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/lid_large.bin",
  "bytes": 7056,
  "sha256": "d3d401c3fb7bcf34e2342693906571b25793ba158eca36f2d61ea9c6b95751ed",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/lid_large.gltf",
  "bytes": 3023,
  "sha256": "0b0ff0f9c14fc0fc5c18266c93d96949b70de435e6399bc3dd6eacb8abc028ce",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/menu.bin",
  "bytes": 5448,
  "sha256": "56bee60b3e949e829f4801d9c01dae2706d9a3f36d326b336881c9ec21cc5650",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/menu.gltf",
  "bytes": 2990,
  "sha256": "8f71400aa63c18c893dc85144e5ea5fa4f152525510548d68e0f6f5f5d3966fb",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/mustard.bin",
  "bytes": 6448,
  "sha256": "7374684f5ae90412152930383fadcbcdae693cca79dfea46f15371341be5f5df",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/mustard.gltf",
  "bytes": 3030,
  "sha256": "64662efd398e1b7dfcc54defa5801ca1493b9682287b78b67729ae441cb65899",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/oven.bin",
  "bytes": 34580,
  "sha256": "974435f9fe0148975c972baef5ca8cc928858baff4ebe71e362cf171ebd1d9fe",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/oven.gltf",
  "bytes": 5058,
  "sha256": "bec7709fbf8d2e92269ce5efc4f564769216966720eee35febadcf6f0f42a35a",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/pan_006.bin",
  "bytes": 10884,
  "sha256": "6f84a20b9043630bec1fbf367e8d5ff68a265e76dc44719af527e336cd31c5e2",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/pan_006.gltf",
  "bytes": 2988,
  "sha256": "875bf1e61b6fa19d366df5ef65a3792c84a5a5a278f0952b22bd6ce7efec4bc6",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/pan_A.bin",
  "bytes": 11108,
  "sha256": "b37ea391f9aeaf17a73dc951c7401460edd33fcfbeef0e9f6c07a7abb666e186",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/pan_A.gltf",
  "bytes": 2947,
  "sha256": "565176e530c59893cb2080c6d18becd4c963e55edb1748c80cdab942d82e4da1",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/pan_B.bin",
  "bytes": 11108,
  "sha256": "292e02e35e3ac90510d27227997568ae28a8d8a50e9505fda0215b6c07f9356a",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/pan_B.gltf",
  "bytes": 2947,
  "sha256": "5f58e35bb71e8e86f85b24070d222a4c0fefdf4de145d0729e0442ccb81fcb04",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/papertowel.bin",
  "bytes": 8536,
  "sha256": "0f2f650d63f20b75a594c359a43419b539ca654ea9e1663b167dc8eb629f8510",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/papertowel.gltf",
  "bytes": 2995,
  "sha256": "9338e202654e1100c14f72ae2726a502231f5729ce3be72932f56aaaae1fa7ce",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/pillar_A.bin",
  "bytes": 3080,
  "sha256": "58b2598af50e06eedbddb3b74d9363b5af5ed2d13437619f31bb9b25e55840b5",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/pillar_A.gltf",
  "bytes": 3022,
  "sha256": "8995e350d2f1af56d3007287bcd1782b27ce3be7e2188414aca73d1be14bb7ba",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/pillar_B.bin",
  "bytes": 3080,
  "sha256": "04a2fe2e286f54324d6cd85461e55c40c3e4b97e4dbcf0b7d8d1ca6ca31618f3",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/pillar_B.gltf",
  "bytes": 2958,
  "sha256": "654b8e88b69de33675341091a00ae5dcf59e483ffee392811f5e92b34d6b6bb0",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/plate.bin",
  "bytes": 6144,
  "sha256": "8dfa3b0c2987686238b936608c722df1616bb954e1908b37113b9d6770101006",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/plate.gltf",
  "bytes": 3043,
  "sha256": "ba3fce191452ccc3a54351a2969a5942958ced0b3c1e6e005692c946642e58de",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/plate_dirty.bin",
  "bytes": 11108,
  "sha256": "0e63c2a9040a67b72163c646b4f42545bb4ccb801e2b683b142d1677748e68f5",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/plate_dirty.gltf",
  "bytes": 3057,
  "sha256": "a42bb46c8cfd36351332f9e167091cebf5c43f42e3b80bdc367260cbb877d982",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/plate_small.bin",
  "bytes": 4624,
  "sha256": "51537dca557cb31787e253153d2b85e9d75966fa9ef2773aca9c4199b210db67",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/plate_small.gltf",
  "bytes": 3015,
  "sha256": "6173beca2f424b7a11b399c4ed38699877a787149a9a1492f07394a6b9698c63",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/pot_A.bin",
  "bytes": 13016,
  "sha256": "1a60075faf796fae6897bb4c97e09d326bb755a6d16369658994332cc582404d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/pot_A.gltf",
  "bytes": 2977,
  "sha256": "3dc03eff7a73860aa61f41d49d118811c75ca74113ce49f27446a8f99040df1c",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/pot_A_stew.bin",
  "bytes": 27064,
  "sha256": "f7e08f04a8263c871a8a27e585dcfddddd35d11675e4daeebffdf8e7665e0945",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/pot_A_stew.gltf",
  "bytes": 3004,
  "sha256": "8e03dd8aabb7c1c7bad1770fcd154661b9ac0382e548df610ea1d624942c713b",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/pot_B.bin",
  "bytes": 13016,
  "sha256": "c0d2b3fc9d509cd2f01936aafd5edf90d34ac97b7a29b965905737298b470c17",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/pot_B.gltf",
  "bytes": 2977,
  "sha256": "0e0df6ecf518efc8af0e712328ff3c3619ca9965cda1539027b8cf0d14b4d2f4",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/pot_B_stew.bin",
  "bytes": 27064,
  "sha256": "b9574718fe113b19c840fc1ed6526a7a4b74438609901762ef6fc915bbf7e125",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/pot_B_stew.gltf",
  "bytes": 3004,
  "sha256": "0b3124f8b0a3f25bb7eb04709870d984b7036a5a5535dc7dabc124a345df46ee",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/pot_large.bin",
  "bytes": 16760,
  "sha256": "e35e7577dd6b855a55051b2cd8f0b1a1cd489dff2f31fce61ffcdc6eb9e22c62",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/pot_large.gltf",
  "bytes": 2985,
  "sha256": "5289242fc02b708cfd2ef8318cf2bf5a3ee6c06263d636e75350960fa8d4f4b9",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/restaurantbits_texture.png",
  "bytes": 21070,
  "sha256": "1bfff8f880c5e5e1b793bc46fa1f91149b7f70766174a817b3d5962495c5e40f",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/shelf_papertowel.bin",
  "bytes": 14184,
  "sha256": "54d5759c0bb43dd2a35d48c177fd1889161752d1344d6a3dd32919470abe2927",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/shelf_papertowel.gltf",
  "bytes": 3009,
  "sha256": "1a957220b5da4267672432fbf2d65403e8d6265fc41a83a74f127b69d4808f1d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/shelf_papertowel_decorated.bin",
  "bytes": 34816,
  "sha256": "2039a0d69564558dac136c80d62d54977b51226e5e46b500d0ecd9673ea73eaf",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/shelf_papertowel_decorated.gltf",
  "bytes": 3032,
  "sha256": "6ab95c81a8bb3f295d1411ae0ffdb3588f7633c9bda8847eb27b56336f718888",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/stew_bowl.bin",
  "bytes": 14688,
  "sha256": "164b0c1a17eb985f8fd0270a6ba12279a93648ec8298a0cb486e079c50c2ceae",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/stew_bowl.gltf",
  "bytes": 3051,
  "sha256": "72f77353d1ac4fcac8e21b5480fe1666544b8399590ce5a337b31e9fbc2be338",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/stew_pot.bin",
  "bytes": 14688,
  "sha256": "f5201cea5ac83687c2df57192e6166b7cda020b5c30edd28be85d20b78c27875",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/stew_pot.gltf",
  "bytes": 3046,
  "sha256": "a8cb68c28917a23bc06f1f1c0773bec00966e7029272e355518bd004ce9d77dc",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/stove_multi.bin",
  "bytes": 54696,
  "sha256": "d1f2211797b53f491a4e3020602f9761c6207fc30b681fdf464c7e0e89b58893",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/stove_multi.gltf",
  "bytes": 3006,
  "sha256": "5b197d1dc28b2c4d0e4bf70446451d63e079da9d768835ad6897f41c711c18f9",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/stove_multi_countertop.bin",
  "bytes": 35672,
  "sha256": "4d9f82dab1fd0ddb64fae55f09f5e0319e703f354a4f614e8571a1d91831b718",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/stove_multi_countertop.gltf",
  "bytes": 3075,
  "sha256": "200b03cf02e0916e0295bd4fbdc8f7674f49f7dc524241b072a2c72ce33092a5",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/stove_multi_decorated.bin",
  "bytes": 103188,
  "sha256": "9350340cc14df8542c98d626c80a2235632786e92c3599846bdcdd67324dcf4c",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/stove_multi_decorated.gltf",
  "bytes": 3046,
  "sha256": "49c88b7a386d2216ed07232ec793f2dae6584d75e482b4a459f1e2f50cfc1785",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/stove_single.bin",
  "bytes": 36368,
  "sha256": "a388f9f1668f7deec37dedf9b45113e593a4f0876d25454d9c22decd0edbaf28",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/stove_single.gltf",
  "bytes": 3008,
  "sha256": "cce0730ec2025399a68cb6afaa8acb2f54fcb3d70537a26f62564f6f7754f679",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/stove_single_countertop.bin",
  "bytes": 17728,
  "sha256": "0cafb9935eaafd297ff5c330f5040677aef5983c395ce97f0346c47fbf63f1ca",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/stove_single_countertop.gltf",
  "bytes": 3073,
  "sha256": "c61f074d372a0194b570cfb6762e97d08638285deaa98a510d44f0da5e44dfac",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/table_round_A.bin",
  "bytes": 12528,
  "sha256": "d6122d1b2b5c5b7348f033b97e6cac7f897dd0978a4b7a9c383d2f15a02a5844",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/table_round_A.gltf",
  "bytes": 3001,
  "sha256": "20a3b1b8d1cf6cad642f3f9590667bb9b7fa3c318dd603604280a3254be5cf33",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/table_round_A_decorated.bin",
  "bytes": 172612,
  "sha256": "6c095e9fc82a138da8809cbe97f11c129b811b6c613553d4e3e5ef5410d7e1d8",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/table_round_A_decorated.gltf",
  "bytes": 3034,
  "sha256": "4e1e3a78f39eedd74cb274d77e35c1582324aab81aeef0bf74cd43c5d51a430d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/table_round_A_small.bin",
  "bytes": 12528,
  "sha256": "8f39b021b1153eb22653a20103e3308bcc8fb7d3c53439c53d6f0e20331f51c4",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/table_round_A_small.gltf",
  "bytes": 3017,
  "sha256": "eba53971817c536c8df8b69dd41e1f320cf16c450a2f3141ac92bc0eb5213996",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/table_round_A_small_decorated.bin",
  "bytes": 30936,
  "sha256": "0bb14d0b133e9bc093d76c390ef0ee360a0ee902fa008965c062dfa60dbd3f54",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/table_round_A_small_decorated.gltf",
  "bytes": 3039,
  "sha256": "e7ec4792ff25dd495aa9ccc485b771a762f1aa052382a973b8253ddc82b91199",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/table_round_B.bin",
  "bytes": 13000,
  "sha256": "d9bfae3989c723043dec87d9ccce107b3a5cb398ab824b8337d357003f861e74",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/table_round_B.gltf",
  "bytes": 3000,
  "sha256": "5f3203b0661b4cd0294580d6e671066eb1cc75b40096b8383e0159aef9db741c",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/towelrail.bin",
  "bytes": 8056,
  "sha256": "612423f3d557ecc6333acdf1a489618ad8b48d39aa6f1952549375091988b120",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/towelrail.gltf",
  "bytes": 3041,
  "sha256": "33dbdc1e08863fc41e1dbda7eaafe660c0ca77a76af9533a6807fc52b5df70bb",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/wall.bin",
  "bytes": 5320,
  "sha256": "7bb2ea4be9038077a77d1ef2295c292072b9e5bf1815c11b11c33c0c6fc9940c",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/wall.gltf",
  "bytes": 2983,
  "sha256": "f50162af946c236fce27f3f561d9d4ab01b0f31fd033a4694f2969e34b992f42",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/wall_decorated.bin",
  "bytes": 173328,
  "sha256": "571f26ae44bc8d447a812565f1f8879c67a202224576e51d96a63f6044569993",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/wall_decorated.gltf",
  "bytes": 3017,
  "sha256": "e289ddbc890aca0de4b73a72d2368430fc110a98065bbdf3c02a4d92a2fa7654",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/wall_doorway.bin",
  "bytes": 10316,
  "sha256": "8190f781ad58e006d1ddfdf065476302e2004765b0b351e001d782a6adfed060",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/wall_doorway.gltf",
  "bytes": 3000,
  "sha256": "85e91a96f9a010bd0680342453a16ee1d94f1dfa7858d4cd99f5047cd01a74c6",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/wall_half.bin",
  "bytes": 5320,
  "sha256": "7e94696837da0feb559e56147df256c2eb0d08d84eee966cf1172aa205f31fd8",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/wall_half.gltf",
  "bytes": 2996,
  "sha256": "0ab40c9cc406e441382039f2f53736889ed92f2b316f325f6f54603d6d46011c",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/wall_orderwindow.bin",
  "bytes": 12116,
  "sha256": "08a03caa05d8aba4a601a3e6077eac04931df4c1f093b0ed8fd431b3836a18d2",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/wall_orderwindow.gltf",
  "bytes": 3026,
  "sha256": "8513b09ef5e24ef63c52bd831ae53bd4bcef5c93ee8d5d73fd10431f8f17abeb",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/wall_orderwindow_decorated.bin",
  "bytes": 30396,
  "sha256": "568bfab69b4e8ddee5112cc4899ad72d16661009d3a801f72d3e0ab5a9238b06",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/wall_orderwindow_decorated.gltf",
  "bytes": 3048,
  "sha256": "0daaaaea542d6829284297d87a83e47f229d590d03903eb61ee99382d37c3b14",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/wall_window_closed.bin",
  "bytes": 11672,
  "sha256": "2ad9032f37bc64006d5c3a4215726fda79f16845af460f966df4a70eadca3739",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/wall_window_closed.gltf",
  "bytes": 3014,
  "sha256": "d8fde64df278efcdb23bb3e87408efc92c3a90fc08bbb7a410900aa85d9a39a1",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/wall_window_open.bin",
  "bytes": 11392,
  "sha256": "2e2712c4761cb20de81bac2b6c7bac4cbfd4da2c00beb28427898c40b3f6b682",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/kaykit-restaurant/wall_window_open.gltf",
  "bytes": 3010,
  "sha256": "2c1e209505ca0d7538a369a2ef00d39c5095cb7ca31a04ddc4a9504e355e4d66",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/LICENSE.txt",
  "bytes": 204,
  "sha256": "7ce88faed924653ece722c469f2bc3867444d4a4e9133519936ad8e8d0e1efa9",
  "category": "kits-3d",
  "inRepo": true
 },
 {
  "path": "engine/kits/styloo-kitchen/barchair.glb",
  "bytes": 31344,
  "sha256": "7abc34487d243fc9daa1d35e42b62a1e5403adb187e3c321a37373f6b5fc39d9",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/barchair2.glb",
  "bytes": 31352,
  "sha256": "c495917e902b07cf64e8520918dd14f6ddf3daa8f5dfb859a91adfcab0b596c4",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/barchair3.glb",
  "bytes": 31352,
  "sha256": "4719cae0f82541842e24def50c430d7111c44544b8de9223ff52ea301dca42c1",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/barchair4.glb",
  "bytes": 31352,
  "sha256": "45e515593e3c7884f7672aa2081c7df55b73b6d2e074c02138d6fa81fc67e794",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/bartable.glb",
  "bytes": 12040,
  "sha256": "ccfd023dab1836960aa745386d4b11f296032c3df906cfba5d2a1a76b18ff986",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/chair1.glb",
  "bytes": 93664,
  "sha256": "f3f8f055889d38117e31ca1eb7dde12b520e5add9228e3a8335f4c41e2ab6761",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/chair2.glb",
  "bytes": 93708,
  "sha256": "2aaec889e061ece9f8b9816f9706fd22c3e0bab17488c22382d6629d0f72ce93",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/chair3.glb",
  "bytes": 93712,
  "sha256": "9207b431fbf12b1a13c66667d6ccbfafa6b7042d554ac9996a2599602d33fa3e",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/fork.glb",
  "bytes": 23988,
  "sha256": "ce77b83c27b86e04a7459a743cf7da788b51f76e426b400b7b3611a2080683ba",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/fridge.glb",
  "bytes": 140180,
  "sha256": "e7c2a251272d404000fb6e6a3a7da1ad114622a8db774ce144bbabfe3e0df52d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/fridgeletter.glb",
  "bytes": 76140,
  "sha256": "698bd060fc0323cba6a26e264c550c480b691085cd6b0eab15d85e3a54aa6b14",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/gazini_re.glb",
  "bytes": 1056144,
  "sha256": "a2c7e588bb66bc83c8c0a5246b3b8cd2a6c84092c3c30ed8f349cb5471cc1da1",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/glasslong.glb",
  "bytes": 80904,
  "sha256": "c538b52ad470a42a37b694783a0f585fc77adf30802f243fa3443a7b1b1a3e19",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/glassmartini.glb",
  "bytes": 44040,
  "sha256": "05c4d0f5fc32a8e7ef61f247695ccabdf941fbdd411fa3fb83c1a82359585b63",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/glassnormal.glb",
  "bytes": 31960,
  "sha256": "480debf4cfba0ae4e01c7db038d9b6e954e354f121b35313075e475f1eef131f",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/hote.glb",
  "bytes": 8564,
  "sha256": "dbdc93a300d1eede558a061aa784ef80a62bd80f7467042a69c74811ff4ba9c5",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/jar.glb",
  "bytes": 73372,
  "sha256": "f5002fd6f9b102664bfd56eee330ac492e0a3c1458c6fbf975030ce9a7a12244",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/jar_001.glb",
  "bytes": 73416,
  "sha256": "8f6f14ff2309040a25b319161d7f76334eedd6134fc573b04ebdb6036ce4975d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/jar_002.glb",
  "bytes": 73412,
  "sha256": "0bcf9f214ba3335ee23e05751da4d81a0cc57db9244f6509665e2c21b55f1a3d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/lamp.glb",
  "bytes": 249820,
  "sha256": "68b4820b234483360e0fbc114194bf9654dde93bcf6ee0fb29c1a5b742bd0f19",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/lamp_001.glb",
  "bytes": 249828,
  "sha256": "61a5e111b4a9208f088f0572c89e08956363dbf9af43a3a0fd548c1e9335a87e",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/lamp_002.glb",
  "bytes": 249820,
  "sha256": "b757c9de2cf477494b9d95a855a32b19d3e429dd5d4aed36f860e866964b0a5d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/plate.glb",
  "bytes": 42764,
  "sha256": "dbda21ed5282b46911759a863294bc6bc184bf45dc2ef5f80baf440305b6e819",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/poele.glb",
  "bytes": 56892,
  "sha256": "a370b806b84bd6d3813b757be4b31ce88cc8935028b3e8d394dae99e514e63a3",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/poseustensils.glb",
  "bytes": 105704,
  "sha256": "12456e46fb276b0b37db2c3a597099102802272fa1e12be219f7f39287f4a333",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/postit.glb",
  "bytes": 2832,
  "sha256": "26b4e19ebbcb55dbc00451d45cd7a05465edc7f7ec9f9fd908c853b8a6128245",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/pot.glb",
  "bytes": 102136,
  "sha256": "d965ac29006406f74dab5fb3cca4cf2e897ead3104993d94f383be041c3611d4",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/robinet.glb",
  "bytes": 249544,
  "sha256": "c3cb068ff4e3969ed5770a1cbda9e3713d7e1a1ce79f67d74baf54d151111029",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/shelf.glb",
  "bytes": 14380,
  "sha256": "dd2bc65d2c389938ed108a96190f0f6953356c928a433408618add3a2e35b2a8",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/shelftockage.glb",
  "bytes": 83288,
  "sha256": "1b8112ec5d9d9e49d37475f5a1bc744ff5f7d07d548d240b11451e48e595ce73",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/soubik1.glb",
  "bytes": 423732,
  "sha256": "f87af1f544e6090d511ea605c48f9c79807bc6dfbb8b0e61129a1b8b39dc3e5d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/soubik2.glb",
  "bytes": 687972,
  "sha256": "9b59100161573c4d5e5f4973bd68a0c923e10727dbdfd31f6ea5d267bf0f42a9",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/spoon.glb",
  "bytes": 43180,
  "sha256": "be59f6f43b72d14cdebdf175195315f05c0e3a136a68e008912801ab457162ff",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/strainergreen.glb",
  "bytes": 1084368,
  "sha256": "e0cd181c663e0c055228562aff153993ee951c9e8b828dab43d3724a5263d5e4",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/strainerred.glb",
  "bytes": 1084340,
  "sha256": "ae45270e69e2865b666a30b0c39b6611a7e56c5649a56fa3f42ba892116f2aa3",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/table.glb",
  "bytes": 551272,
  "sha256": "5899ba43cfe3511e962cb0351cd2563193aa1605fcd6a1c032ea960cb8dd7bd5",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/tapetteamouche.glb",
  "bytes": 252472,
  "sha256": "635ff171ef0eec5b1525b1af92d8a9a07a05bfbd88a15bc8b19eb734ad99f245",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/tile1.glb",
  "bytes": 124044,
  "sha256": "0d42b5bb8c89995de4a75dd19b16765e81ff446fd6a00f23df9a1511c18b623a",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/tile2.glb",
  "bytes": 124048,
  "sha256": "b93229d382c6b832a2a7c48ad45fce939b671ea632e7107ee375290351dac76b",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/tile3.glb",
  "bytes": 124148,
  "sha256": "f620085bee4a2a3473e03c36e3a5dbe62240abec672442ed466adb587abe6915",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/tile4.glb",
  "bytes": 124148,
  "sha256": "da049f8e7dad0ada2d026f02118ad60437d9087e802f2a9f5f2f524512d763bc",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/tile5.glb",
  "bytes": 124148,
  "sha256": "88b635cc2e701ef9bd29bc893b74fc8d54aebe60f703f823c6340401077c18d9",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/trash.glb",
  "bytes": 67756,
  "sha256": "a9ed331162962241c9148ff0f11d9c1b0f2d08402ea38f5e124abfb6a8aaee18",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/ustensiliron.glb",
  "bytes": 30916,
  "sha256": "e16bdfb219d1f400b9469d6bafc1510a4351d80340fb374f915e9fbc6c4a1db2",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/ustensilwood.glb",
  "bytes": 58504,
  "sha256": "71d94e9aad1a0a614a12ef2164e9063ba9b5973e4b43b4edaef1cb659f1bb1fd",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/ustensilwood_001.glb",
  "bytes": 33288,
  "sha256": "5617f1aee0c804c24751f2b50c1ed68f5a3510a10bb56e3df5618a2f356b32b6",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/ustensilwood_002.glb",
  "bytes": 65160,
  "sha256": "c850b20f48e1a9b14f9a95a0d45a9232e35b9ed65b6a257f91501d49b8155edb",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/ustensilwood_003.glb",
  "bytes": 539792,
  "sha256": "b8ac581bb834fc6476d612410e6c69ce3cd3680c19a7db1893820bdb4286b5e8",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/ustensilwood_004.glb",
  "bytes": 38784,
  "sha256": "12ae58435cfedd218ff2ab530772ea93d7cffbfe8da0f2ab90bfd9cacf142604",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/ustensilwood_005.glb",
  "bytes": 52300,
  "sha256": "e330b6050bb67b7d9bd146bb41ce52fa5060860930423d514359c0b86b4a766d",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/ustensilwood_006.glb",
  "bytes": 32160,
  "sha256": "c381e6f982b47edbf4fa9e22b1a35d6cf209e3ece0d96b39e87f5853caf77390",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/wallsandfloor.glb",
  "bytes": 59404,
  "sha256": "ecfb75acc914d863d0edbedc491fb3fe225690f6692f6c74bbd67610d2a932b4",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/whashing_machine.glb",
  "bytes": 78596,
  "sha256": "158bd65e0c1ae0741a12472d85864defc5d92eedac811a06cc8d3a745b0b8446",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/window.glb",
  "bytes": 5848,
  "sha256": "96d4a8ab2c5115b037b5e117375a3d91682a25cf10b8cb93e105fddded3139ea",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/workplan.glb",
  "bytes": 7060,
  "sha256": "9c22c38b96fb68d7e3f04c5e8cf200835a314855016f1febd0bd424ac5de2980",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/workplan_001.glb",
  "bytes": 12340,
  "sha256": "745ad9c4dafa460365e5e04b1811aa27c2d1c2ca26bf6b565a99dd1fd163ac56",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/workplan_002.glb",
  "bytes": 126012,
  "sha256": "d6c84dccc65f03369ed943b54966e06cfbfeaba1968f4d170cf731d501d7312e",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/kits/styloo-kitchen/workplan_003.glb",
  "bytes": 257780,
  "sha256": "e8b90968dbecc2febf8c97df4320597c213610d92cc86724e37ccd80a529575e",
  "category": "kits-3d",
  "inRepo": false
 },
 {
  "path": "engine/lib/blocky/act.js",
  "bytes": 29120,
  "sha256": "df6128151f0ca8e3738f2e49c22f20f2e29b8ee7035375fed28bc6bbb38cf946",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/anim.js",
  "bytes": 20495,
  "sha256": "6d6cf51ce48ba774d0496850a01a3f5a043aeca923599cbb9043eee4511739a6",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/batch.js",
  "bytes": 6756,
  "sha256": "feae291a007e73ccca497c2fb7fb085ff5e56dc973cf6da10473db6f05185a3f",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/building.js",
  "bytes": 82721,
  "sha256": "259d890be2a5e52c6a3dd477e779f5147828aadacf4346f83acffc6a0d8a74e2",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/burst.js",
  "bytes": 12670,
  "sha256": "16c450a845cfdfc1ee4abd2aad466d2a6457de50c8e29f2708cf74b7c846ec52",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/camera.js",
  "bytes": 45555,
  "sha256": "cda4b72b1294a60c94492f0eb8d4d0a93615e0249a6a1b62a26bcae9e1854c00",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/cast.js",
  "bytes": 27414,
  "sha256": "ac2e31b178ca89b1a704dc6794b53a800ce6648d6fc8d2b7d6d48ac4bea21668",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/chant.js",
  "bytes": 4902,
  "sha256": "8537d93f0b6970cc9e0c83089351c443493d3359de5f75024467839e5b7a7b72",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/char.js",
  "bytes": 10478,
  "sha256": "3f194d949a5152b90cec60232642d797c376a09192d88996c055827de5463b1f",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/check.js",
  "bytes": 3394,
  "sha256": "44ba31b46f482aa1f966e6197d66fe0e0a36871d1da48481be5cf93f54ce8452",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/city.js",
  "bytes": 57012,
  "sha256": "c4b5469c4961234154b96bbe81b3f3bb91b18cd7aee0a923f5d64246d84b415a",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/classic.js",
  "bytes": 125928,
  "sha256": "9bc19d9f870a12bfa987828adae6a9a8b90f14b728a810db441c8ef7fba7c790",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/core.js",
  "bytes": 1335,
  "sha256": "d3ec07c7144a3817a345673ffd95c96602dd2223a216b01d6f58cc982163ceed",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/direct.js",
  "bytes": 120918,
  "sha256": "62a3d21beeda032cbc52e6b162c3eb1fb23e2fb0146885efc3e95322063522e1",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/directing.js",
  "bytes": 35711,
  "sha256": "107d9fb8cfa54ab22511b157aa6c74e7e2216f1018f80fd799b9392e9b886cc8",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/director.js",
  "bytes": 86909,
  "sha256": "aa2cacb0ba5528f0c31ce156c5ccca0445e394608369743ea1a78cceb8ecdd40",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/drama.js",
  "bytes": 7669,
  "sha256": "dccda09e31acc3856560a7dca19c2f76dd0722f97e4cc28750579776a08b65e0",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/draw.js",
  "bytes": 5415,
  "sha256": "3dd3f00b77dab70820fe753f76c6f499bffb71c29c612a29225d3b367a3ac4fd",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/drive.js",
  "bytes": 1568,
  "sha256": "d4e07588e3f531b0e6e2d57a904ab6583f657ded26ec953f6d3f9701911df337",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/facepair.js",
  "bytes": 20335,
  "sha256": "2e046d59b601ad6faeb6ec3ff9dd0a7548a03871543ee46f68ee3a547108bf34",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/faces.js",
  "bytes": 20053,
  "sha256": "9f9d319e18d9d935a62c6b8a4a84da968e9e791ec6fd9877b2697aa13c36d7c4",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/finish.js",
  "bytes": 5592,
  "sha256": "9cbe38f116590489022aff09ff305aa13eb3c599e26d8eb23ba2c1441846fe26",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/fx.js",
  "bytes": 12629,
  "sha256": "49275f7a095098e185ac4dd9f0de8d71284f310ab9880f9dc7419cbeb1d1be65",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/game.js",
  "bytes": 27063,
  "sha256": "14d4eaf91697ca2e8d9a73a6eee3677509e8b04b3454c6dab238842aa81c924e",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/identities-gen.js",
  "bytes": 24982,
  "sha256": "6b3a467da2cf04ee9df36c1c63da094e83079fde99413f2a99eb05bb93fda680",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/index.js",
  "bytes": 2058,
  "sha256": "18526a6c2f2c66cdda22d03151d50f2d941dddca98e81f88f076fb244903001b",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/kitplace.js",
  "bytes": 13665,
  "sha256": "11a5f7c4e0f50050545f7c8cfac9e1d4096204e7ecd0132cc7b842d438f43adc",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/kits.js",
  "bytes": 3437,
  "sha256": "62159feb01ce537f27b5b2627f278566a385f7faabf57e61700050abdfd0d83d",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/life.js",
  "bytes": 8345,
  "sha256": "8c49a0687900ac8e8dc9aa2af224b1895694324a0dea73acec9a473909d9a980",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/lipsync.js",
  "bytes": 879,
  "sha256": "db92f865e4e8cd96cd29be4a7e288a658b6297dd5bb85b392268cceb0a33a47c",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/materials.js",
  "bytes": 4499,
  "sha256": "f908931b2908c37faedaf0f239405ad288ba5e42fe74dfebca1d47c956d44f0d",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/models.js",
  "bytes": 6092,
  "sha256": "a8c857cb163d87b153ef1f9338be19d5667d459ee91e42b306359d5a451a665c",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/places.js",
  "bytes": 209473,
  "sha256": "ede05f60e8e1524258efa0e8418c1542eedbc617ad5efbebc24296343b2f24f5",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/props.js",
  "bytes": 9171,
  "sha256": "650fee4b06f0c49f546a7615f174924291d15deb19bd78d95c8e4811541bd806",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/rbxhair.js",
  "bytes": 5401,
  "sha256": "6b4d8b601c4edbd83a91a6b793ca0cedbe7900d90950703b13285f0ad77c0359",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/rbxlook.js",
  "bytes": 1896,
  "sha256": "b944ebfb07928f1dce085b834bdaa3f2201dae3e0967b1c7be5dc46f00aa4530",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/roles.js",
  "bytes": 13146,
  "sha256": "b6c47463421acbb43629fe396fb966dd4d3380b967c08c079c651ef53ba46970",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/seating.js",
  "bytes": 9930,
  "sha256": "68db6a5c0e0c4ad296d3c547e8356fb32b479868b2d482fb9807084e18e6e13c",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/sets.js",
  "bytes": 16115,
  "sha256": "e4046c3a1afbebd8c58d07b017beef739d077f2bf407b74ccc6901470466a550",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/stability.js",
  "bytes": 3748,
  "sha256": "29daddf561fe9c413500d793ac6afe70ae9665f2e9b749f9d095fc9512733ee4",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/style.js",
  "bytes": 4577,
  "sha256": "0ad368df2e4649b3d50e3c8824f987fdc76f8e9bc6aad46e3ebca8982614350d",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/town.js",
  "bytes": 6432,
  "sha256": "09fcf40e01172d409e0b2777a06b06a3e9c965378d8261877bff690127e1e017",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/world.js",
  "bytes": 24556,
  "sha256": "81216036043aed8ce6cf6ce30fec78091472d198c3649adf025776cfe39116bd",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/blocky/worlds2.js",
  "bytes": 72278,
  "sha256": "ca78ad0563bd6f4be3194e2868d46d8bbb449f9332c2bfd47bd360c9a7dc138f",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/ffmpeg.mjs",
  "bytes": 853,
  "sha256": "ecfa884d13df086933387ef89d242a281aedfbccefbad35c3988e61c577cd282",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/kit2d.js",
  "bytes": 3722,
  "sha256": "f8032664fcf0bd5975de92f38150c60e987904672fd51ccd05bd07e00386cd06",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/kit3d.js",
  "bytes": 2429,
  "sha256": "2eff52c7c6142603ebcf8388b563917fcfa28fb30f2e036e19364c062ee1372b",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lib/util.js",
  "bytes": 1117,
  "sha256": "4f29dec08db9280cdee2c677c5b4797e5a177fdfbe0990dfb2f0f24a8441802a",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/lists.mjs",
  "bytes": 3793,
  "sha256": "4c7312749079f6043194dbccb0fa80df5e89c8efbeeb9fdea8ff4a812f3fa429",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/mouth.mjs",
  "bytes": 3366,
  "sha256": "8421f76d99620b7dfbf9967b24ac9f375e7ae0e5c39607d0208897b42aa0efba",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/outfits/2m4pqtf8fr/outfit.json",
  "bytes": 586,
  "sha256": "f746ae31a462cd7de1ccab9afa1328fe575ac9760d816f914a30439f639cff9b",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/2m4pqtf8fr/pants.webp",
  "bytes": 19284,
  "sha256": "5ab21ddfc09ee4951d77ceb1fa123bf58168a2bb386eafffe2593e57e618ac33",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/2m4pqtf8fr/shirt.webp",
  "bytes": 14188,
  "sha256": "e8b830954651f15b576c89e8c13a387ee3fe183b48d3c993fc5ae430511f4d2b",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/2r29tq2tx7/outfit.json",
  "bytes": 482,
  "sha256": "885c64bcfb3f8bdced4e923dc1e03ab9a1b031aec0d96f9011621ba986bea145",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/2r29tq2tx7/pants.webp",
  "bytes": 22442,
  "sha256": "d3aeb2a05cb303e8d8955a6dfef2791226e2437a76710a55bf192df9ae2e14cc",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/2r29tq2tx7/shirt.webp",
  "bytes": 24618,
  "sha256": "c7fbfff3c8079a669d04399b709f9a08518dc3c6d53f34a5a8f8dee5842591e6",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/3k8c783f25/outfit.json",
  "bytes": 505,
  "sha256": "a452951e349eeee8953ddf397f4b2bbfd54aa25fc55f9ac47ebe23906d4fe0f2",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/3k8c783f25/pants.webp",
  "bytes": 79936,
  "sha256": "5ab7426504ed579c4caf1e3f4f7b02fb169625e9514c092ef0f393bc3a3c9c1e",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/3k8c783f25/shirt.webp",
  "bytes": 83134,
  "sha256": "b13b771eee43ffe2f917f5a24945116c9d1cc2648a287ec4c58d14a8961ca53b",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/3s5wnz2npk/outfit.json",
  "bytes": 112,
  "sha256": "76ac283713a82b361f131cea4b5ff2ba5f57c7e00e54a7e49ca9e55e854a41ae",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/3s5wnz2npk/pants.webp",
  "bytes": 53050,
  "sha256": "b52002cd6835192fe6b73747734d23d5a233ceb37aeb81cab48712488d6c1bfe",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/3s5wnz2npk/shirt.webp",
  "bytes": 33720,
  "sha256": "541f9d5b07cea464a2f6853a26e1a8e75681128110237da160b64838c6c57847",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/3xnp5p8svd/outfit.json",
  "bytes": 392,
  "sha256": "40bb39d42bb036ded8dc537b7ce9725d35022a5bca26f9bff846b0dee15b0575",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/3xnp5p8svd/pants.webp",
  "bytes": 3414,
  "sha256": "3e324415f3769938a73f99299f531528e7751705142b53bf03a1472752930db2",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/3xnp5p8svd/shirt.webp",
  "bytes": 6058,
  "sha256": "c5dcd99ea17920c18772cf80ec56fdaab819d558b01625a7f1c6087c1b65968a",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/3zvv8kxmzn/outfit.json",
  "bytes": 106,
  "sha256": "51fdb975fff319a2f1e7af83cd33bc66557c16a91c49e4e09494bb3e819b3ee9",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/3zvv8kxmzn/pants.webp",
  "bytes": 34938,
  "sha256": "d69a234f2343e7858485d5a976b854b0e3f64adc099421647e84108796d5bf08",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/3zvv8kxmzn/shirt.webp",
  "bytes": 50036,
  "sha256": "8aa8ce90f93f18b6128c0c49ec7d62c98e6fef999b4bf82954aed36387aa8ef4",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/47q2frgfc4/outfit.json",
  "bytes": 395,
  "sha256": "8ee08abf910c75e55c43c8e29f6e232b6ac7e99626c341cbe6240419d409e780",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/47q2frgfc4/pants.webp",
  "bytes": 11192,
  "sha256": "c0a8341ca66c4047a88b61278eaae59332a0c8d08cc10f63eaae0c985b26f9d2",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/47q2frgfc4/shirt.webp",
  "bytes": 9976,
  "sha256": "ea94c2a57b156d395c77598964b3907b78aeb64b385e88ad992cb7c861ba98b9",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/4p5hkj3tjp/outfit.json",
  "bytes": 608,
  "sha256": "6454578ef8dcc67cacf5a72eefec463343fce221b87413fc7ccaa340f4b3a2c2",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/4p5hkj3tjp/pants.webp",
  "bytes": 58136,
  "sha256": "94a92135be4017fe8f8b1df8d8c7400262ca4498b412b4eda336ffd0295cd88a",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/4p5hkj3tjp/shirt.webp",
  "bytes": 23460,
  "sha256": "2f5f74deb7390dd4443b65758dc6df606fa056f3cee267b6d10daff626c4ac15",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/4pxn8nvh93/outfit.json",
  "bytes": 790,
  "sha256": "331852f1304570c0b786a33aa7e6ee6e0041f7f85e1bf00b0613eb40f464fde4",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/4pxn8nvh93/pants.webp",
  "bytes": 8240,
  "sha256": "281a222f54cc19bfb28b06859d013df85d96d58208ca7624e667d2394184834d",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/4pxn8nvh93/shirt.webp",
  "bytes": 8288,
  "sha256": "c53fdf345e289bd7add8e76787d4fef50dbd2b5e3d836238c46a2a5dd5047c0a",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/4rs8bwtfk6/outfit.json",
  "bytes": 532,
  "sha256": "2760570cd08089e3db0112eab60ceed49700fb074b6c0da5f35452cb13d42ab5",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/4rs8bwtfk6/pants.webp",
  "bytes": 19850,
  "sha256": "7396677a8e4e903fd76426222478ea8ee0fdd68f821da4923808e481072aed43",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/4rs8bwtfk6/shirt.webp",
  "bytes": 21092,
  "sha256": "d8b11cba36843d5198880482c23265bde669781151aff17d59db3a2007531450",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/52tqcnzzr2/outfit.json",
  "bytes": 632,
  "sha256": "5b3990f24a28e491a2a088edb1369cdd8448702fd273662339b993180d548292",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/52tqcnzzr2/pants.webp",
  "bytes": 28280,
  "sha256": "6c261748329a88309f64196acd72767f6e4cc207a6b4bad09fe80f9deeea1c3f",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/52tqcnzzr2/shirt.webp",
  "bytes": 10920,
  "sha256": "aff52a064899c2b2b0c71c3329044f5e72d98cc9bcb2d7b83a3d8e8123ec8f21",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/5f3276g7xc/outfit.json",
  "bytes": 104,
  "sha256": "3097794efbc86ebc01985ade38303d997aaaca675d7f4f219e0b9e4e2a8e61a1",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/5f3276g7xc/shirt.webp",
  "bytes": 13876,
  "sha256": "90690f7a7569a5770235eb21948347956a89e9694adfedfed4c38a57eba3bd30",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/5jd3rdxgvt/outfit.json",
  "bytes": 491,
  "sha256": "0a85a2e5e28a3ce8482a889c6b72cd6a5e6651d8314787dfa2a9c33a1f911aa6",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/5jd3rdxgvt/pants.webp",
  "bytes": 25346,
  "sha256": "0b48afe0aa9c4b377d34eb3efa993f0dc45a418c242ca961633935c213977d44",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/5jd3rdxgvt/shirt.webp",
  "bytes": 25520,
  "sha256": "8dce2f9fe8e6e81117ef898b09ebf0d2161e5703a3c67a720229734d5569eafd",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/64ck4nzhcz/outfit.json",
  "bytes": 482,
  "sha256": "0436bebc9fca2c4bfdfed96d6ec546841e1fbb925540600a66abe24c563369c7",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/64ck4nzhcz/pants.webp",
  "bytes": 46224,
  "sha256": "d206cafcb2cdda20994f4751d3e043d5d67a1df75b5489f97e3889b1ffd7ee27",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/64ck4nzhcz/shirt.webp",
  "bytes": 47330,
  "sha256": "961d71101776d1a36facc101c5f9c12e81fa76c6bfdeeb01ea87e2f3a095cf8d",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/65xqfxfhvf/outfit.json",
  "bytes": 502,
  "sha256": "501152c3aaf4b5dab868fed9f833fd4d6893131676ff5cd96f88a6d2ee9e1708",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/65xqfxfhvf/pants.webp",
  "bytes": 32020,
  "sha256": "78070dbebfb6f3d60c80a2f4f49c62ea0cba3fb5d5557cc7cf581242c2f096fc",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/65xqfxfhvf/shirt.webp",
  "bytes": 15808,
  "sha256": "0669f3ba744d531bd4734d72884fb2c7ca36502e866609fec7e8f2b251d97fbe",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/66m6nfkkk5/outfit.json",
  "bytes": 90,
  "sha256": "8e2d9ed3e33bd2639b62f9c294ff10fcae35a7697257631e4869354541252248",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/66m6nfkkk5/shirt.webp",
  "bytes": 3118,
  "sha256": "02ba08f005cdc0cec22975ae25d7abb66c4c969569e628f28bb01eafb1a613f8",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/6836r5p5j8/outfit.json",
  "bytes": 514,
  "sha256": "c5d2d4606777ca5460686eb4944d542f5a78af09351d40ccb4637cacace5f27b",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/6836r5p5j8/pants.webp",
  "bytes": 26306,
  "sha256": "6ca2a278790bb88a5859b009d44ec530c270c44c5943888164ffc16ae574e78b",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/6836r5p5j8/shirt.webp",
  "bytes": 32394,
  "sha256": "48262fd78575a35a49e9b235506af4f2159fb474126e9a741c15f1761fe17acb",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/6jp7f2mhjx/outfit.json",
  "bytes": 488,
  "sha256": "7dadca738ebb4cb44dbd8ae907275e3372a8bbc1d867781c68f92c442453aecb",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/6jp7f2mhjx/pants.webp",
  "bytes": 32412,
  "sha256": "8b7a128bad7aa3ca335e45ff72b2fe7e789bcc4b32f81d475c285b3ae0d14a93",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/6jp7f2mhjx/shirt.webp",
  "bytes": 29864,
  "sha256": "2c24fcffa71086c6209bbc3b572a417e27a217f59705616a9c5e5deb291baa43",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/6trw8pkwvc/outfit.json",
  "bytes": 512,
  "sha256": "2892d90bd5f7f3be05a3908ec5143a4902cc62507b2c4dba8674ecc81a7fe8a0",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/6trw8pkwvc/pants.webp",
  "bytes": 37008,
  "sha256": "092d539230374920013de0250aef4d8b4ece996074c476e13790584676bfa756",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/6trw8pkwvc/shirt.webp",
  "bytes": 53596,
  "sha256": "e7db3f994bf8c2ca7fdfac1339ffcefceb15e3be6eeb265f74ae7b39296f5a90",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/76gq34qh84/outfit.json",
  "bytes": 516,
  "sha256": "819d7f29a9b763cf93b5715f561538e3d61d046dbef3c979cadb1fbc25c42c4d",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/76gq34qh84/pants.webp",
  "bytes": 30272,
  "sha256": "9e9351c5cf79acc4ce6b96fa824198cdc71a70b7e4a574a4f2a077cb970d2d42",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/76gq34qh84/shirt.webp",
  "bytes": 33968,
  "sha256": "2f653425ee0a0b1932c24c857d82d13f2319fe3fed01b9bc9a3a32351efa7222",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/7vw97ptnfd/outfit.json",
  "bytes": 639,
  "sha256": "5d08536ead279a040f841533f5c8c8f5e872b31cd0ae0333bf58e3525eefc228",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/7vw97ptnfd/pants.webp",
  "bytes": 32706,
  "sha256": "73fd3d4809539e491f8f40749aa3eecabfaf47cdce397bedb20ae3ba4b376045",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/7vw97ptnfd/shirt.webp",
  "bytes": 23866,
  "sha256": "b1a2fd331acd7c873b49a7fb7fe10d0d22f39baf1d45b94777c1d4c0e618348b",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/844ksb22zs/outfit.json",
  "bytes": 612,
  "sha256": "a5f2214cbc2d811c9c94d54dd3502fccb933cae76b041d4f3cc8ab38c167013d",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/844ksb22zs/pants.webp",
  "bytes": 17996,
  "sha256": "e5998c5a96cbedc8a30203dfb3cfa8ec34c09fbd2746bc2facccf818358806ea",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/844ksb22zs/shirt.webp",
  "bytes": 41002,
  "sha256": "e1057dda2f73bc3091bbe21b287b83f49472babaf3b91642577c1c3c4bea20b2",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/8s79hgdzwt/outfit.json",
  "bytes": 792,
  "sha256": "b0af86179a5ffa019f053c73c67622db4cd589e450827bf8f40e10deeb2f677b",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/8s79hgdzwt/pants.webp",
  "bytes": 15706,
  "sha256": "b039b81ffdf12719e30bd7940bd45dfa701dd11db48a368a5a9c74400742ec5c",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/8s79hgdzwt/shirt.webp",
  "bytes": 19954,
  "sha256": "4fa4e1b86165c0b4ab71f63b4b9d89e8d99cb50e318bf8b7bbb669fabfb6a251",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/8sbvxs8fn8/outfit.json",
  "bytes": 493,
  "sha256": "1814dbe5b3af3ff2e498b6839afc05ccaba4433db4ed7fb5de0679a65454f8aa",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/8sbvxs8fn8/pants.webp",
  "bytes": 25366,
  "sha256": "a28b24ac44269a7b223f919b0bf4db471c390cfcd9db8efa3dcaec4cd4addfb2",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/8sbvxs8fn8/shirt.webp",
  "bytes": 22874,
  "sha256": "d5069626c82b06dd2dfe6773dcb6ec158bda0be1f32261974abdb58ea8c84532",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/8vhcscvh2k/outfit.json",
  "bytes": 815,
  "sha256": "84ba2566e174ea96d667145894621a1533b8b0f8d62232f3b388fe11d6595ee8",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/8vhcscvh2k/pants.webp",
  "bytes": 20526,
  "sha256": "d559ac619320e899e3db6fbc0a5138abf2cec8b586ba6fc8680e4bf87a9ff15b",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/8vhcscvh2k/shirt.webp",
  "bytes": 8902,
  "sha256": "a5fe9520dc1749bca189e17edf40caf595ed8d6cfb798eaeaa97824ceef480aa",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/8x3txg5p56/outfit.json",
  "bytes": 493,
  "sha256": "3384915e5d33d43c7b856c7e422d5e77f451544861736dc42400f3ba2fad6b8a",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/8x3txg5p56/pants.webp",
  "bytes": 29524,
  "sha256": "177a17a06295fd7674362fc3179cdbfdad335c811223e829cffc981977953c0b",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/8x3txg5p56/shirt.webp",
  "bytes": 65210,
  "sha256": "5f9338d1eb01bb8796aa89d326ef10c2dc492f463b1343388817dd83be55df78",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/98m6tvmvxp/outfit.json",
  "bytes": 131,
  "sha256": "b530552bf8807b7120d791c5d4c8993f204a1fad9d0db04982af0c14b535b519",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/98m6tvmvxp/pants.webp",
  "bytes": 18838,
  "sha256": "add4f917f145c7efc46eb5be7c65df094b29e5962ad90ba5dd4277ed5fd116f5",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/98m6tvmvxp/shirt.webp",
  "bytes": 22686,
  "sha256": "d14627691b3fb81f9d8bbf38fb97ff581bc03d9da463998882366931c5b06cee",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/9c98pk8wj5/outfit.json",
  "bytes": 508,
  "sha256": "8ec595198141ffdc87a04f1f185fa9c46d91691adc2a1193968f0b1246eef5de",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/9c98pk8wj5/pants.webp",
  "bytes": 44924,
  "sha256": "da2aa255bbe03111445daecb2317fb5d98b7a249ec854fd09d948a3df72be2ee",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/9c98pk8wj5/shirt.webp",
  "bytes": 42000,
  "sha256": "82ac62fac54ee296de3a7c69b8ca565865cd6957ce5b09067a2212e97b77f995",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/9fnbpnh4hg/outfit.json",
  "bytes": 485,
  "sha256": "3b2011f9f38b50a2b647d4ecf696bdf077e69ee38964749c9217e90b20c04a42",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/9fnbpnh4hg/pants.webp",
  "bytes": 23092,
  "sha256": "25cb1069522c60a19ba5b63559a7d7ae69f768f33fa75848938ed87fc766702a",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/9fnbpnh4hg/shirt.webp",
  "bytes": 17330,
  "sha256": "e7e9ff3481915f166b0e2a83d1972bbaef5e6951de4a0d296dab3f2dcff1f569",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/9tnr4xndfg/outfit.json",
  "bytes": 634,
  "sha256": "9be6b5377c734e1786f5bff5c8323370eb70eaacf4c35b817c20c99fb7f4869a",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/9tnr4xndfg/pants.webp",
  "bytes": 55172,
  "sha256": "39c4cdb276e6ef92fee3deb987ac1b8d3a682c66963d9ad14f5445a3a8ed12ee",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/9tnr4xndfg/shirt.webp",
  "bytes": 56646,
  "sha256": "ced30f4c941098517131fe54450f0c83c76388a2fb53837e64f408512b177b8d",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/b45wz9f4tv/outfit.json",
  "bytes": 635,
  "sha256": "88cd3ff3139bc4e58e347445c9e4edd31e33604b013f82cb636f05763414e648",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/b45wz9f4tv/pants.webp",
  "bytes": 36812,
  "sha256": "b03aaf695798bec38a92deba55b22d2b164c3a64c369f6ab2a65ab741ec86886",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/b45wz9f4tv/shirt.webp",
  "bytes": 25146,
  "sha256": "ccfac797ea9864a38748985e1e9e54486e88a97f2ff8839f30d9714fd1bdf29c",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/bk6hbfjth5/outfit.json",
  "bytes": 633,
  "sha256": "a0575ff44474d0dc9342e0df6f25c06b9ca2ce7a6dc2db13f940ca3a65e81c5e",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/bk6hbfjth5/pants.webp",
  "bytes": 72470,
  "sha256": "9bb790f800961db9e75677042936f753e76df3ebd79195648278543a0ac2f123",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/bk6hbfjth5/shirt.webp",
  "bytes": 26986,
  "sha256": "9a48447628f997d3632c62a9454fbb95e1e28c56246abfd1091729afbb530210",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/bs99drrh68/outfit.json",
  "bytes": 530,
  "sha256": "ed7a83bbed17d83fda9730b52fb44e6ee0d5e7f7ae62ee7b49028ba555129dd4",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/bs99drrh68/pants.webp",
  "bytes": 15942,
  "sha256": "36f2eda879d38e9d57bd67db0303f0afc4b9ecc0014807f824228089cb1bee7d",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/bs99drrh68/shirt.webp",
  "bytes": 15502,
  "sha256": "507a18509222863ad9c4005b5344479f11a22195f52507498aa4a5a8c529f69b",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/bv725964kw/outfit.json",
  "bytes": 540,
  "sha256": "108fc65a429958642c26786c95a09139f7c9a2d6fb172e2a194001480cef42ba",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/bv725964kw/pants.webp",
  "bytes": 30970,
  "sha256": "6136bcf28f92dc3523aed1ed21863a9f8a017cc125d683b7a51592e6c3928906",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/bv725964kw/shirt.webp",
  "bytes": 20780,
  "sha256": "43fb228ec72cf4c247b879f6eb9de775c30fa3194502656864ebd673f239d57d",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/bv7j3snjrj/outfit.json",
  "bytes": 515,
  "sha256": "624afc3fc1ca1ddad7e54eae5c8349fb9f099cae9833db3b611ad5ce16919271",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/bv7j3snjrj/pants.webp",
  "bytes": 59100,
  "sha256": "a6da70b61f7048563f42fc8220b819e8845511cd304367283ef209cc24e50481",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/bv7j3snjrj/shirt.webp",
  "bytes": 61996,
  "sha256": "17849b531ed6b3e89923b7c014cd8876a02883a6c037a0038e0c8b1e9122a2e3",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/bw73bbt4n5/outfit.json",
  "bytes": 486,
  "sha256": "759e7b930589db8071bc2b3d5d051f4e177f3bba6f970021d582762f52683a7e",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/bw73bbt4n5/pants.webp",
  "bytes": 51346,
  "sha256": "db6409cf3e42282c7560a786a528b97623aa4b5e1b590c0b05a299afa448b06f",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/bw73bbt4n5/shirt.webp",
  "bytes": 50088,
  "sha256": "e96756825b0dc5285cc7e2e3909af03881b38027e6e03c26c8768142f9722353",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/c87cf4dwxx/outfit.json",
  "bytes": 111,
  "sha256": "4acc9526e8dd7508a5ce15e3969ac6db16d3104a6444b0bb02c5d1f9f9c37a9c",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/c87cf4dwxx/pants.webp",
  "bytes": 19350,
  "sha256": "685e275a8a5cdc0b97ebef567da8f5255a352ede4fdefc6bf65240419bdaff51",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/c87cf4dwxx/shirt.webp",
  "bytes": 8394,
  "sha256": "f2880f5102add8d4c76aa2cfb75496ed02f08229b604c87881aed7667caa24a2",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/c9mtvvzpmw/outfit.json",
  "bytes": 518,
  "sha256": "164f7b8317f03ab3d76900f8ae121ff4a7aa79f397793b1856a5ffc63699336b",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/c9mtvvzpmw/pants.webp",
  "bytes": 1762,
  "sha256": "cee65bc682185b7dab4c8d5d9994361b1039e1ff7cb1533b1110064e677e1073",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/c9mtvvzpmw/shirt.webp",
  "bytes": 1084,
  "sha256": "38f0492c70bed6d7f7f45467e8196bf3b81c99d4705eaa262f8b96b94b776ddf",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/catalog.json",
  "bytes": 11989,
  "sha256": "c64d4fa8ca8be58442cfc35906199c280144d4b6810980bb85cfed3dad165a84",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/cfh658vg3d/outfit.json",
  "bytes": 125,
  "sha256": "c60e0b46b392501243035ddea836e99723ad9360d73767d48d539ee9787d1848",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/cfh658vg3d/pants.webp",
  "bytes": 20780,
  "sha256": "43fb228ec72cf4c247b879f6eb9de775c30fa3194502656864ebd673f239d57d",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/cfh658vg3d/shirt.webp",
  "bytes": 30970,
  "sha256": "6136bcf28f92dc3523aed1ed21863a9f8a017cc125d683b7a51592e6c3928906",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/crrhhj7jtz/outfit.json",
  "bytes": 630,
  "sha256": "3088d3298d291562f6ff8245392ed9aa8802ae51fd8f9b480343314b56346238",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/crrhhj7jtz/pants.webp",
  "bytes": 36468,
  "sha256": "1d1d33da1bf6d97e8a338218e8c6008e09c58f77d963255210510c3ee385c64f",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/crrhhj7jtz/shirt.webp",
  "bytes": 23412,
  "sha256": "7078e097fc8154f3cb9b64e863c35b6f6ec46fb29b668ae71027ab29048d42ca",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/crzrtk5j59/outfit.json",
  "bytes": 501,
  "sha256": "48667a5e8ee894e33ac1e6caddcf99880c73bb9aa0bacb2246df47e13561e644",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/crzrtk5j59/pants.webp",
  "bytes": 47076,
  "sha256": "09f9f83ae814255f98a393ce9a8e9dd9eb821a58b8aa5cc1ce5666bb292cd4ff",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/crzrtk5j59/shirt.webp",
  "bytes": 9716,
  "sha256": "4a343d23e3a1449be2d8493c1ac61903682cbf758948f4c84bf3e863074e7858",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/dbm34dx33r/outfit.json",
  "bytes": 492,
  "sha256": "eda1d79cbe1dd8685123c82aa8a68d1a79ff72e0e8e148c438b0cba6f168a30f",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/dbm34dx33r/pants.webp",
  "bytes": 44034,
  "sha256": "c7d51f1263f3df8dc12a95b71c8456b1b13f8a2574fc3a578a856a0c574ac6bc",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/dbm34dx33r/shirt.webp",
  "bytes": 39098,
  "sha256": "562febe9302f0dd5f9bc021615e10617b90a373a31f787dc421f17165596d505",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/dcv9p8sz3p/outfit.json",
  "bytes": 115,
  "sha256": "cb222af011458e9b328b5565bf16e0b451affb0eefbb1614fdac87672e6d139d",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/dcv9p8sz3p/pants.webp",
  "bytes": 22426,
  "sha256": "970cc26dc2e3ef9303dec88e327539c99b0ba4757b0e8e1a16aafe28b0bbeee2",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/dcv9p8sz3p/shirt.webp",
  "bytes": 26080,
  "sha256": "c22008ce382dcc342e8d245f7a7de110ecfbc8880df0ea218567d8236c110acb",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/fb9h38ngfr/outfit.json",
  "bytes": 548,
  "sha256": "5556b984d70c1be6264baafd39000bb3a8a31b90c2b1d002198233e8d2aa8733",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/fb9h38ngfr/shirt.webp",
  "bytes": 41468,
  "sha256": "54be1be7c9f430fbeb17f0ee68ebd59d696289a3d5b27f683ef312cd2b4ef8f5",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/fjt4x3g3xh/outfit.json",
  "bytes": 505,
  "sha256": "76c0e6a4b2dd0b3fcec91f931b8d3a7cf7ef7d18792d2aa9bdd4c3deb722acbb",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/fjt4x3g3xh/pants.webp",
  "bytes": 68240,
  "sha256": "7aec43f6771618d245494fcd2340dc4e937f9615af956ba3887a4b113ed0611f",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/fjt4x3g3xh/shirt.webp",
  "bytes": 71606,
  "sha256": "7299e94ddbca9e349c1a1738d1fa9b7f597a78151bf3a42ca9907461378c955b",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/fs47bkm8kj/outfit.json",
  "bytes": 798,
  "sha256": "3ccad1ff5678097271f825c69feca4cecc0556013d9d4485e8e5bab50e5343b9",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/fs47bkm8kj/pants.webp",
  "bytes": 33072,
  "sha256": "e22588bb0ec29d8c060bb225f355617496c3dfcabe8b0671e3feb2210c17223f",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/fs47bkm8kj/shirt.webp",
  "bytes": 53426,
  "sha256": "1f05707c50cf69981a3d07f479d8e460b514a819571ff543d94936b2676e22ed",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/fx88mpvt28/outfit.json",
  "bytes": 487,
  "sha256": "71574f9a0adddc800b9445cb18a1d8a17b31ad29941bf08745ebc11236ab6923",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/fx88mpvt28/pants.webp",
  "bytes": 31220,
  "sha256": "04631b34e9f6d02683926943be39b535cf75d54101f4a3898884fc1dae47fe9f",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/fx88mpvt28/shirt.webp",
  "bytes": 28774,
  "sha256": "0cee965e6dbc409ca4e40e96c4af781f4cdf590663a09243cf51960dddbf4199",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/g8zbjdp7fd/outfit.json",
  "bytes": 488,
  "sha256": "2a4c4ff2645e5e52bd972612d02864bcea9737f79120b08253c782008a70f791",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/g8zbjdp7fd/pants.webp",
  "bytes": 26294,
  "sha256": "cbabff7fbb217732531c3383aabdf9d98b19603c3a934588e6f130bdbb03884f",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/g8zbjdp7fd/shirt.webp",
  "bytes": 21882,
  "sha256": "55d8219fe9d0b59a57913ddbbc8c68e1a277552bcb7a0937e3a5eac5be7807c4",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/gc5z4d2xtr/outfit.json",
  "bytes": 369,
  "sha256": "9ef2d8facaae55d932df0162d715f8d68822de48a7bb5e407adbc7001a829292",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/gc5z4d2xtr/shirt.webp",
  "bytes": 8972,
  "sha256": "e6dcb3144c62cdf897f8e9ba538508cdb9d0e9ab492d545748d9782c0a4d3e23",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/gk3gpgdc4h/outfit.json",
  "bytes": 553,
  "sha256": "5e64cc762644d4d0b3afbc400bf48bfe8ea1694703351efa108ee29ba84ebdad",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/gk3gpgdc4h/pants.webp",
  "bytes": 35220,
  "sha256": "b9a439dabc7fb65faae464955e96f4a5e2efbe346cbc2f564e63a64d71bed180",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/gk3gpgdc4h/shirt.webp",
  "bytes": 36526,
  "sha256": "aecc1a440cef58074a75d4e1a845e4c63000e19701d492ce2788eb2b778e41ea",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/grkk9npqgz/outfit.json",
  "bytes": 638,
  "sha256": "96600348b2e791e8e1c71c6d87a57d7d49d321a1257ff4666b13bf88d531f898",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/grkk9npqgz/pants.webp",
  "bytes": 27280,
  "sha256": "a21c15287a03ef3936172faf32a4e8649f40018d0da7ee1e7e8a187e4228d251",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/grkk9npqgz/shirt.webp",
  "bytes": 21406,
  "sha256": "dd5bb7fffbe31861835e2daa25540604d773477d2f687991ab058597349edc90",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/gx5644md55/outfit.json",
  "bytes": 345,
  "sha256": "1d7e17b56342e959d6c377f87e9aa7cd069053e18177253d871d8a20d96d78c0",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/gx5644md55/shirt.webp",
  "bytes": 4758,
  "sha256": "78a92fe9efea5cdee1dc549a0de1356394e634d05db860a9a07bc076ee572330",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/h2czd8m8jz/outfit.json",
  "bytes": 635,
  "sha256": "7e05c5e617984e605788ec864128bde0b9aac1d26ed200c2f6951ee38ae1962f",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/h2czd8m8jz/pants.webp",
  "bytes": 29168,
  "sha256": "7f9aca9758ba073430494dd67446fc868c2a2de7d38b6c39c15a62ac8f1008f6",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/h2czd8m8jz/shirt.webp",
  "bytes": 21950,
  "sha256": "2bcf7074230a9b01b8f71cfa3104b07a15c6f95dfd5ace84ead644e32e5adf10",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/h3vd79nvnv/outfit.json",
  "bytes": 302,
  "sha256": "0e312ba363c0ffbd1f4aa765d3064b38e5d9e02bc1c7d1ca0b5880e6793513a5",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/h3vd79nvnv/pants.webp",
  "bytes": 18682,
  "sha256": "25a7ec6c6c03aebb9da4aa4e935cbe429265be7a7c7244b4984c70b8faf7693c",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/h3vd79nvnv/shirt.webp",
  "bytes": 22708,
  "sha256": "9cbd52adc95b76752c6f1bae23246448180e0ffab387a6e919161e703008c087",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/hbcpc2mqd8/outfit.json",
  "bytes": 834,
  "sha256": "a7d5685540e0366f70c52d8af994681f76a2d9b267069ca93ebf45d122e82d33",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/hbcpc2mqd8/pants.webp",
  "bytes": 33872,
  "sha256": "434230d8e6c6227178079cba16921af018ba158d00db7d3aa3b07ade33457a5d",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/hbcpc2mqd8/shirt.webp",
  "bytes": 18534,
  "sha256": "fb68798db8e0ca81a1534758155830081f1a7e941557c6b260278f304c87f0d9",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/hdxnhp6sgd/outfit.json",
  "bytes": 107,
  "sha256": "bd5095d40c31c8731fce66a2dc3299f49e75785d2f006c9d985b85976c9ff3ab",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/hdxnhp6sgd/pants.webp",
  "bytes": 39288,
  "sha256": "a1538e5551eeb441bca0f9bff408abf3f75407783f325d5c32dddbc751a62fac",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/hdxnhp6sgd/shirt.webp",
  "bytes": 50036,
  "sha256": "8aa8ce90f93f18b6128c0c49ec7d62c98e6fef999b4bf82954aed36387aa8ef4",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/j3r7hxc7x7/outfit.json",
  "bytes": 581,
  "sha256": "50efd4fad16cc3281898a488dddc7dd5ab577f6001da330debe35b803b089651",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/j3r7hxc7x7/pants.webp",
  "bytes": 7214,
  "sha256": "43048862ae5699030a0e280634ecb22832a8e59c95afe9044cfc459b60c5d9bd",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/jg84cdb259/outfit.json",
  "bytes": 362,
  "sha256": "845cfaee76b13a9e1be6f0525f312254561981296782396454252746c168b3f7",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/jg84cdb259/shirt.webp",
  "bytes": 4834,
  "sha256": "ec602aed51a66f21af30977f75b0349946b6d573ab6c66bfcfb0e8670dbf09f9",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/jn2jfxzdzj/outfit.json",
  "bytes": 514,
  "sha256": "ff202f00eb6b4c1e6c54188fc99c9814e7cdc9aac0e5707be8b6eec966cbcc0c",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/jn2jfxzdzj/pants.webp",
  "bytes": 17820,
  "sha256": "3bd6bf40e0cfa58157e7d968dd69e9a6f51f414311450b8f32f1e51ec3457fe6",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/jn2jfxzdzj/shirt.webp",
  "bytes": 16832,
  "sha256": "47d433970b25820bdb57a6cba2a52161240cf046cb4deefae9bca10b2c410e14",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/jrjf229ggb/outfit.json",
  "bytes": 487,
  "sha256": "f495ec350d769e348800b7c1bb6d804367b5871ba751e095572012de22b5f7f7",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/jrjf229ggb/pants.webp",
  "bytes": 33758,
  "sha256": "e532901b195e23e0174d7d363a8e079a16cc2b35aea5bb7be900ae87e754ed71",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/jrjf229ggb/shirt.webp",
  "bytes": 42546,
  "sha256": "57941c7d4a587f3d86059460f58702ba14f72826ae6d862f24473b5b6c417d26",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/k7tp6w7r5z/outfit.json",
  "bytes": 635,
  "sha256": "6ad42befb0406900605af51dadd5575d0683c15667f04fb91ea2d841798fd5bf",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/k7tp6w7r5z/pants.webp",
  "bytes": 44892,
  "sha256": "6ec8e6e0c3800062bfc139ba1475ea03b435d7299f48d8aa9eb4e7613b7dddc3",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/k7tp6w7r5z/shirt.webp",
  "bytes": 33996,
  "sha256": "819a4929b840131cf492e23d120333d5c8142f58f0a7e618adf2f29eff7a3cd0",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/kx89xp9gtb/outfit.json",
  "bytes": 636,
  "sha256": "4090df4ec80e01bc97a0ef63fcb31c8a66776e533efc6e34f39fd5c1195e6e5d",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/kx89xp9gtb/pants.webp",
  "bytes": 30762,
  "sha256": "c5f4dee472e080f40a2f765a6719c887148080a31421ba8429eaed2f98a1009a",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/kx89xp9gtb/shirt.webp",
  "bytes": 30844,
  "sha256": "1caa0ede4f5411230379ac2578a5d23ac812bbf0e27a79556669af81b39ba8c7",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/kzdh2q39ds/outfit.json",
  "bytes": 630,
  "sha256": "e593741cb365c9b35c0bf767144e210c87901f753de8982e73434ccc1055b25c",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/kzdh2q39ds/pants.webp",
  "bytes": 63590,
  "sha256": "14c454a4f0bc8f9743ce715edea31367d637f13c292e46fe8f500010a65cdbee",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/kzdh2q39ds/shirt.webp",
  "bytes": 65998,
  "sha256": "8a30672d6c548b7fb1395d1cdb8e163b25e1083183e5aa564b7890ea961d62b3",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/mbb74frbm5/outfit.json",
  "bytes": 494,
  "sha256": "125f79da7ee3300c5b42bde15bdd1baa1d64a65258b6d5bdde26680680423329",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/mbb74frbm5/pants.webp",
  "bytes": 21968,
  "sha256": "3d2b078ac128adcc6fdd7d6c958761b049ac9edee017cdcf00210e4c707db277",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/mbb74frbm5/shirt.webp",
  "bytes": 11352,
  "sha256": "29b2e3df894e762590d1906eac8a3ddb6be2db638a12708736f6c86b04291f0f",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/mc4ds5ngfs/outfit.json",
  "bytes": 486,
  "sha256": "620cc124ce269b19a62221e08f15db08d1a145bf3439261800f56a360e78d854",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/mc4ds5ngfs/pants.webp",
  "bytes": 33804,
  "sha256": "fc725671ca25149bcf30df1487a577ba81c832fbbf1eea70241e49a7bfd88495",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/mc4ds5ngfs/shirt.webp",
  "bytes": 26422,
  "sha256": "2c18c3375c5b8d323390dc7694a670e6b99fa38a8760fb0da7c51459631541bb",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/mkb74v6bbw/outfit.json",
  "bytes": 481,
  "sha256": "c4e51c647e4c1b9d8cd897057b32bc0b8e8e60f43c3599d62d8af9c75d380976",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/mkb74v6bbw/pants.webp",
  "bytes": 20958,
  "sha256": "9d984f2bcd04ccd98216c9b20ed68e1aefb4259a36e3253cc311147d07ebad74",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/mkb74v6bbw/shirt.webp",
  "bytes": 21354,
  "sha256": "d34385bad6e39e15e681a6ec7df64dd93f2aa865f6948cf9d072a16c0cfaedea",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/nv7mdpm8nv/outfit.json",
  "bytes": 638,
  "sha256": "5fb6e7b74f71a242c8c0ced7f9cb9f2fdf607ee397866ef90942fe8d3941480d",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/nv7mdpm8nv/pants.webp",
  "bytes": 32318,
  "sha256": "1ba93f715493a7ca0790e62543715f410b225733504f33afc177c03eef8035da",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/nv7mdpm8nv/shirt.webp",
  "bytes": 22980,
  "sha256": "ea10f8bb19a988eba626bbc777164f832f4407d8c7256c857e7fae7b3592a5fc",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/p7vkh823v8/outfit.json",
  "bytes": 771,
  "sha256": "a57c4013544e3a42c1df2e838ee902f8cc6573dd817f072a896c3c5e225c581e",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/p7vkh823v8/pants.webp",
  "bytes": 28238,
  "sha256": "fe0ac17ba2bd915f5e746f1c5aaf3723b1d3366230b5204623456e4f9ef4c91b",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/p7vkh823v8/shirt.webp",
  "bytes": 22692,
  "sha256": "d3a3df32d5b62d5560534f9346fb67c14e78d45c2683e0aab2c42d3c4cfa94e9",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/pp82tjpzgs/outfit.json",
  "bytes": 562,
  "sha256": "f7f9964da5438fe2e757ec9d2978a851da10b0e9621d4ff9ba973b05586caa59",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/pp82tjpzgs/pants.webp",
  "bytes": 45332,
  "sha256": "a9ac870a5b8507436c9b328d8304574e337595cdd6f4bf4ceab3cf34b8df1f6c",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/pp82tjpzgs/shirt.webp",
  "bytes": 42266,
  "sha256": "97600ca3d4d8a231cbb390714f4673a9447863cb6632f259c049f1939cfb8910",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/ppd4d43bs7/outfit.json",
  "bytes": 377,
  "sha256": "df7ad3fa8e3e0b521b19687f1a313f915145143e9b1f22959e0c6c1fcaa0fc2e",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/ppd4d43bs7/shirt.webp",
  "bytes": 5400,
  "sha256": "47330d111250334c956dec3bca01b846602eff359fc091a4ccf2e122f022f859",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/pvnhcpmwpf/outfit.json",
  "bytes": 483,
  "sha256": "99bdab3857e3158508b8ee63e22ea9da32aa0003ea9eb8a0e5492aec94cb2c2d",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/pvnhcpmwpf/pants.webp",
  "bytes": 38760,
  "sha256": "5838e56fcaaeb0c518f692efcaf1ade6bcc780bad8d89219bd376adb9699c539",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/pvnhcpmwpf/shirt.webp",
  "bytes": 30612,
  "sha256": "8a31a7bee993c230e60cc75058f5a2ea80463306db3ea9494d36097e0a731b52",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/pwkd5j2hf3/outfit.json",
  "bytes": 633,
  "sha256": "c0043bbd9c11da5ccc962d66362809d0b47fbb41dc691e5017d4b81fa4125ada",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/pwkd5j2hf3/pants.webp",
  "bytes": 22022,
  "sha256": "d98b949e2c808ea721c1922c10e84f17af520dbf32b1f2887bfc6473aade84e7",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/pwkd5j2hf3/shirt.webp",
  "bytes": 34140,
  "sha256": "a452c50ea81924b30f813203873ebdd181cef18190789e4107188bf65a6911d0",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/q7hs73g2rw/outfit.json",
  "bytes": 654,
  "sha256": "c7181a45a744da45c23f396c1bde8c087d552b19a1cc8eb652896575ca340bc3",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/q7hs73g2rw/pants.webp",
  "bytes": 31536,
  "sha256": "91e7122785e49638ab5b0772918ca4f8f2bd15e69d8ff46bcf27162c6df8cca3",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/q7hs73g2rw/shirt.webp",
  "bytes": 33944,
  "sha256": "f835bdb9211a3a5eb94c7ce74a9ea77becb30ee563ec7aabba18758f1ee4102f",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/q9mn2wx3vw/outfit.json",
  "bytes": 530,
  "sha256": "202537cf72b8307dc6757a021045ed45dc607448a6f5b97bdd23569dac555755",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/q9mn2wx3vw/pants.webp",
  "bytes": 19850,
  "sha256": "7396677a8e4e903fd76426222478ea8ee0fdd68f821da4923808e481072aed43",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/q9mn2wx3vw/shirt.webp",
  "bytes": 20146,
  "sha256": "3bef4420754ff0f4e7ef6e7b2dcb3a5e050a1e67aef4e7e1abdfe34c4b51cd68",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/qctg2v8qmk/outfit.json",
  "bytes": 539,
  "sha256": "71219c858970418fd8b00cf34b27fc913fb6775e7ff34a4c0609ce872293c661",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/qctg2v8qmk/pants.webp",
  "bytes": 23290,
  "sha256": "078bb4583703e853b0c14ebffba4a1780724ef2496a44dc1d5ba50cd0f047cb5",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/qctg2v8qmk/shirt.webp",
  "bytes": 18500,
  "sha256": "7697ebbc9c89a00fee7cc54354dceccfd6f275d0a3c351830b290a764fc3bf69",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/qd84s3gh36/outfit.json",
  "bytes": 508,
  "sha256": "e667429c60218740fc85032fc9c7aa17d5320d3e457b654e8875abb8de070d76",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/qd84s3gh36/pants.webp",
  "bytes": 52738,
  "sha256": "68729d87856bafb013db649b0dd063ea7f904b787454a375e029b8e93a985ebf",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/qd84s3gh36/shirt.webp",
  "bytes": 45072,
  "sha256": "8550523c7e58cb117998111fee75c34ebcac24ef62eabb9dedf11c6727586e93",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/qjvjp5q37q/outfit.json",
  "bytes": 633,
  "sha256": "d2f2fd373f43b78838b4a219d61e91e0ffb0d666e9bd9e6974fa038e6fde0134",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/qjvjp5q37q/pants.webp",
  "bytes": 17024,
  "sha256": "fa2f4236dca73951dbd1c0ac210f2e9c5a9804ac5976e1c9a17a0fc2947e53d7",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/qjvjp5q37q/shirt.webp",
  "bytes": 12976,
  "sha256": "d9558a96becf719365e5de9640beb0d575b91ba03104d56227a7184d4426e584",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/qp6gknhgtv/outfit.json",
  "bytes": 504,
  "sha256": "7804c8e3a333c3ba6f8d78f378d4d8b0d95350dfffe4ab44fd8ee8105a36b4fe",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/qp6gknhgtv/pants.webp",
  "bytes": 47374,
  "sha256": "9b49f4430a1afa5e11d506a21bd494449c2b70f3579c677ba6ad62acb4273ecd",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/qp6gknhgtv/shirt.webp",
  "bytes": 47558,
  "sha256": "d5a66075127da844d535839ccc192c6469de85490acaaa2365b2337ea5307d73",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/qr28k9bxzd/outfit.json",
  "bytes": 484,
  "sha256": "6c4834c7028906fe90404e03d59a6c738db5b12406d4150a50f8e709f551cf7b",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/qr28k9bxzd/pants.webp",
  "bytes": 28694,
  "sha256": "f2e0109240ad6ea05ec4d75a0ec71c2f4c7e653e016e294b7c7e058c6489ecb5",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/qr28k9bxzd/shirt.webp",
  "bytes": 32062,
  "sha256": "0710bbcb46291444c38ce0f5f13fd9f1df673edda4be6dc59f626d739a27a816",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/r78b3bm4sf/outfit.json",
  "bytes": 529,
  "sha256": "ea55d0bca3f84081d12a470059c4e5f169d33e56290278027f032d50aac49b9f",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/r78b3bm4sf/pants.webp",
  "bytes": 35320,
  "sha256": "2f5e3a00f4819ce9f556261c5cca018d8f414c382254d82b84be98e2ae5db6ba",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/r78b3bm4sf/shirt.webp",
  "bytes": 20636,
  "sha256": "260abf671de523e0bc205e548a630ee30b9ad8ef0bc1aabcfde9d680cf4e06ba",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/rbct78dq7j/outfit.json",
  "bytes": 295,
  "sha256": "0cd556464d180f50867a5745b0a81075b89a4decffbd89c6579d09d919697aee",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/rbct78dq7j/pants.webp",
  "bytes": 30276,
  "sha256": "d701cf7490fc73427f4ebcfa46faf940e2a5f16aefc4ea0332badeb9a9742b3a",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/rbct78dq7j/shirt.webp",
  "bytes": 20506,
  "sha256": "18973a95fe12303cd5042b77d6849221168b458421e7308ff244187785471574",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/rm87ztm565/outfit.json",
  "bytes": 487,
  "sha256": "e5a61f8bb6d9bbe1bba761d50f751712afaafdff0eb82bee09ec66b64fdb7537",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/rm87ztm565/pants.webp",
  "bytes": 64748,
  "sha256": "a8ebae8e8180b468b20dfba0d3005d3d476f1c6c68c6b7731178ea301ca90370",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/rm87ztm565/shirt.webp",
  "bytes": 70294,
  "sha256": "76925e7bccae16d44adf7ed5616b233336f290361abf65ecb501e1d2c93c50b3",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/rx2325hwvf/outfit.json",
  "bytes": 132,
  "sha256": "bce82264efab40b2a86e77369c220c08d1a06f4581f5e111e883d13b924e9fa9",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/rx2325hwvf/pants.webp",
  "bytes": 6526,
  "sha256": "1276005da875f20155e68ab4429c2b939a70f346463286b955f79395edd051ba",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/rx2325hwvf/shirt.webp",
  "bytes": 7704,
  "sha256": "517ba96f324c5c2f11ec01d31dd9b80f08881dc91ea8312471f88e059da5b802",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/s8nt6rr2h4/outfit.json",
  "bytes": 492,
  "sha256": "775da14dbf7f02d45c47713ccf6f9818f859f65df8879867a96f55c816b29e32",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/s8nt6rr2h4/pants.webp",
  "bytes": 42222,
  "sha256": "01a5cdbf90e834555dfa271c55e1c05128c9e2a99ae181eeade35b09366c5ac3",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/s8nt6rr2h4/shirt.webp",
  "bytes": 26386,
  "sha256": "92db5ef40ff06fd92bf1effb0da6db9e7765a733f132cb45df94ccdd0c7848fe",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/scv5hhg6hm/outfit.json",
  "bytes": 554,
  "sha256": "f0aa31b0ef2db6008775a56d6bad9e70b23eab72f03c6cbd3eafe312be24b224",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/scv5hhg6hm/pants.webp",
  "bytes": 53990,
  "sha256": "93b39acd8e005de3a4f2fa7298372f46b9bbd2210bfd34fa98fb2a5a1c845af0",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/scv5hhg6hm/shirt.webp",
  "bytes": 49054,
  "sha256": "ea9f7066b4c32c9809ef2ce6810c4c0b86b4238d48f56b9dbd8123edaec35e83",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/sgds3xw4gw/outfit.json",
  "bytes": 661,
  "sha256": "b97c937e84febd3cfc58109813aa5f6f62e0e0666b3dd8fdc31ae605e556c764",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/sgds3xw4gw/pants.webp",
  "bytes": 35562,
  "sha256": "97e3e8e7a2cd5b8b7102a6eb4d78a9e49529c5f6f37d4ae08d2b7307feaf7fa4",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/sgds3xw4gw/shirt.webp",
  "bytes": 43614,
  "sha256": "eb7b030ee85a361484b44c3ee2fdb2f0882de558b807ad980311383a9df8ab10",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/spq6mdz5tj/outfit.json",
  "bytes": 485,
  "sha256": "352f86f13e5f486db70697a8eff4a81e77baab86bdf0f51039a8e1bd9a919e87",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/spq6mdz5tj/pants.webp",
  "bytes": 23774,
  "sha256": "5e0663672f56ce4edcf38cbbbdbfd3b311531cc1fa8374c5f79645e0ef9df8e2",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/spq6mdz5tj/shirt.webp",
  "bytes": 21296,
  "sha256": "2e1e9c2bf31c18bf8b20ece0ca1eb18854d3b9b2d0a8088c0fe347d9b4571fba",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/tchkdtjh52/outfit.json",
  "bytes": 123,
  "sha256": "62d0cf85cc356ddfea3d9294ef1fa261b1e45d4aba7f66812d942ace14a9b6ac",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/tchkdtjh52/pants.webp",
  "bytes": 21188,
  "sha256": "1a0903cbf974220fe197c85a27717850b05c5c2e4bf1d2aa19b468bed8657131",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/tchkdtjh52/shirt.webp",
  "bytes": 32172,
  "sha256": "19e2a1a646c3826ff54a9c3e5df2bb0b8825c7518516120993634b5b177c9891",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/tdnjf6p34s/outfit.json",
  "bytes": 545,
  "sha256": "35d24771ea739472a22c405b6cf52e01cb261403b55399b7bd4f5237df0b5406",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/tdnjf6p34s/pants.webp",
  "bytes": 11884,
  "sha256": "6e5b240047a927dcfe852144076a44cb7452f0009c878b009eb65159f7ff6889",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/tdnjf6p34s/shirt.webp",
  "bytes": 10242,
  "sha256": "1da6d5a08c49cc21a449db4af257bcb556a42f9e1e7e1fd32ab84b0edf701938",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/ttftk7rj8j/outfit.json",
  "bytes": 788,
  "sha256": "abdfd47d49cd7680e225171bfdc171f0d5de6bf136c5f8405975dc15a1363e37",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/ttftk7rj8j/pants.webp",
  "bytes": 26690,
  "sha256": "48ac4eeb78b1a02953b4cad56f0a039038ce4c103b11fad862991fb515ec9e02",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/ttftk7rj8j/shirt.webp",
  "bytes": 38076,
  "sha256": "2c0a163054912b4a319893363265e67aced2f56c716eff89621a8c084717a4f7",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/txz9vh9rsr/outfit.json",
  "bytes": 801,
  "sha256": "0ee2ac92790c6d36e8a9be417de08b605e2e0a3d24dd48aea4379c608caeb933",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/txz9vh9rsr/pants.webp",
  "bytes": 6814,
  "sha256": "f03e11a496e41d30a6a4821333f67138f06cb17c1223a5c41d8acfb6e1406c4e",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/txz9vh9rsr/shirt.webp",
  "bytes": 13694,
  "sha256": "ab0a1abcdfa2f14caf0838aaa5c50ad542051778cd5969cd838ed2ea066bcd7a",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/v475hfc7cx/outfit.json",
  "bytes": 661,
  "sha256": "a2d7755ab717ca922b010357881885ac774ca88592db192b8ad205e3c9aca556",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/v475hfc7cx/pants.webp",
  "bytes": 2554,
  "sha256": "44fc8392140bc2188ba0fa921cc1a344e8801316aa859b0b9f379c5a9f4c0119",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/v475hfc7cx/shirt.webp",
  "bytes": 6022,
  "sha256": "8d30c034b568ab6ef9cf129e64e7f4628a459a26fed7ddf9d7d26008d8e51b72",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/vjq539zsj8/outfit.json",
  "bytes": 847,
  "sha256": "93e7d3d4926da415c7253fe0cd04d0b8a63881fafbb6b62c30b19fbda667f59a",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/vjq539zsj8/pants.webp",
  "bytes": 35656,
  "sha256": "73a10d585b858d7ac26b6e318ecc98c48584b3b1495aac955c1c17a01fdeaf99",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/vjq539zsj8/shirt.webp",
  "bytes": 19648,
  "sha256": "267d653429c898a9b1896dd7e29c16fcb43d12665166534880c2c1b785f1639c",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/vz6gbmgq5t/outfit.json",
  "bytes": 661,
  "sha256": "e779eb0e80fa460171e9f3aed028149413685e066d54eb4c7cd059f68eafd122",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/vz6gbmgq5t/pants.webp",
  "bytes": 7736,
  "sha256": "8b1fe76bfadfd8e565b52e3b2e862b500e4523a4dde6cfa6abc51c199425b8cf",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/vz6gbmgq5t/shirt.webp",
  "bytes": 9132,
  "sha256": "62de00c243226f2d80e605861a0a79eda661b26df04f96e1091e8ed156b848ab",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/wjx88c224b/outfit.json",
  "bytes": 523,
  "sha256": "39a2738dbb90362007d8f39beef47d7d133d73a4245a0ac222bd0c411668c444",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/wjx88c224b/pants.webp",
  "bytes": 900,
  "sha256": "7dd33ec2d77ad955c09b54e80eb8839023911d5de7c6ca84f05fb7e77232bad6",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/wjx88c224b/shirt.webp",
  "bytes": 4770,
  "sha256": "38d85d6aa58e2ed4eae1b06fdbaeaceb4c092ec656e59fb4e8dc56eea469ed45",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/x4m7bp4k92/outfit.json",
  "bytes": 525,
  "sha256": "6400c6d7ad2b3c7b2a50ce1c9e99fe0c9f16bf48a2eb8996f53101a773b5c8d9",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/x4m7bp4k92/pants.webp",
  "bytes": 2786,
  "sha256": "09669089f50163dca77d3feb31a52397c93b57cf2fc5abcf699b4eab63b80a36",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/x4m7bp4k92/shirt.webp",
  "bytes": 4958,
  "sha256": "6f96cd104501ac94020b90c355828fec3aaeb458ee28937f72cf85ea21365c8a",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/xdbz9xpxkp/outfit.json",
  "bytes": 108,
  "sha256": "e76241c4fe75ea6d712b93b723e5f5f1eb6f8d90c13961e4b4c360d25d1205e3",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/xdbz9xpxkp/pants.webp",
  "bytes": 29016,
  "sha256": "cf6b739011addf78647cab62533422a2e5173eaf3a359ff9cdcc51441cd8e838",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/xdbz9xpxkp/shirt.webp",
  "bytes": 23710,
  "sha256": "04b9021b4e664d34183fb1812c2170f25491afc69e8089dc71128cbd02c134de",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/xg47fq5h7b/outfit.json",
  "bytes": 107,
  "sha256": "e2666c2182202c07cfd21ec2591f3ed2cb379deee16b9537c0472ddc2174a3a5",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/xg47fq5h7b/pants.webp",
  "bytes": 23586,
  "sha256": "744461fb1fc463dc3479c105df6016b933818692cb87aed512b508d1de7d750e",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/xg47fq5h7b/shirt.webp",
  "bytes": 13942,
  "sha256": "37b83fc6219954416021206d1ffe535135f66ad41bf13e24f4c44eb36cb69528",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/xv2sj2qfbn/outfit.json",
  "bytes": 492,
  "sha256": "3e2f6a43f998259517a409f2ab7de596eb4f4e05d42c4cd8322c45b660d7db67",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/xv2sj2qfbn/pants.webp",
  "bytes": 45954,
  "sha256": "55249420308fce802c53e4f6cce8b7ed9237b851fd35683aac8544dab32ec89d",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/xv2sj2qfbn/shirt.webp",
  "bytes": 48000,
  "sha256": "e1e5a8c78c653bf6f0a7b3437a69e3ab561b523a185b782198c6d9c1e9581d7a",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/z7zbcrjkz9/outfit.json",
  "bytes": 106,
  "sha256": "24c3a5dc8b07a55dd55ab3b317d0913b5f358c5f63ac75df57e61713e08d4fbc",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/z7zbcrjkz9/pants.webp",
  "bytes": 29932,
  "sha256": "abaeff638577d1abbcd37a76ae53d9b9b829efa6a62075179c7d0e5eed0b2d25",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/z7zbcrjkz9/shirt.webp",
  "bytes": 23710,
  "sha256": "04b9021b4e664d34183fb1812c2170f25491afc69e8089dc71128cbd02c134de",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/zc2x7gxwjs/outfit.json",
  "bytes": 795,
  "sha256": "510cfe42725a80b70b144c62d74bb23e676e76adb33b390ef48b88d30e5e7899",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/zc2x7gxwjs/pants.webp",
  "bytes": 7798,
  "sha256": "e18d0886affc86d0d030ff1b81af16fe7c7c4f08da944d2876c217b847302e79",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/zc2x7gxwjs/shirt.webp",
  "bytes": 18080,
  "sha256": "277a3fdd5759d250c6039adc9a8117ba6ac388fa944181b06a018df3cadc27e2",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/zxbr6zf2dq/outfit.json",
  "bytes": 544,
  "sha256": "f6847c3a1d4b4e9df708ddf55a763da547c3b4e5d0e708ecd0930f4df2fbdca8",
  "category": "outfits",
  "inRepo": true
 },
 {
  "path": "engine/outfits/zxbr6zf2dq/pants.webp",
  "bytes": 43888,
  "sha256": "83f2c1ce8ef613f4af2a7cee61ad2e67032b2efb91a9ce8f70b95b62823d6764",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/outfits/zxbr6zf2dq/shirt.webp",
  "bytes": 25818,
  "sha256": "36e642a93f3f1b8bb28bc51203f20e24f48e78fdcc42f01aad6ce1f457397807",
  "category": "outfits",
  "inRepo": false
 },
 {
  "path": "engine/package.json",
  "bytes": 383,
  "sha256": "775c98bfa80d4dcb0528656fa609df1424d8f89cf9899c464f8878e93d47366f",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/pf.mjs",
  "bytes": 8898,
  "sha256": "3e89ad2af3b0c7bfdec7507ed226f176501f60a2a6af975f53d3f58e494f481a",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/places-check.mjs",
  "bytes": 6406,
  "sha256": "3711c5de5df6ae0853fd4cf39c15a0e1f8dd8e2c0a996acd1b70dba40683c9b6",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/plan-check.mjs",
  "bytes": 13059,
  "sha256": "ced16f5b677b3f8d6cd4b838d27c3c6ca0b7de062d8b13f7965827b897f79e8b",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/plan-scene.mjs",
  "bytes": 120478,
  "sha256": "da2deb4f87eaab91d729643bc4fab67ed163924920ae617af75dc984bede28ec",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/render.mjs",
  "bytes": 65640,
  "sha256": "402a9e1662fcd3f52b5d1a8487c10a7f6d9f436ffd5218fa2ae49c4d16b5ebbc",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/scenes/balloons.js",
  "bytes": 18862,
  "sha256": "bb21ff162c542ee82ac80d71a9e75714b6d47a80c283be47392796faca2dc3ec",
  "category": "scenes",
  "inRepo": true
 },
 {
  "path": "engine/scenes/example-chant-2.js",
  "bytes": 7223,
  "sha256": "80e808e2780caf60e8d9d5ffc46594b00d3efaeb53df6c616e06ad31a4d5f110",
  "category": "scenes",
  "inRepo": true
 },
 {
  "path": "engine/scenes/example-chant-2.plan.json",
  "bytes": 5200,
  "sha256": "6f576b2dcd51918b2d1c7183baf2085d2e8bb5d86da6352607248ab75b6252dd",
  "category": "scenes",
  "inRepo": true
 },
 {
  "path": "engine/scenes/example-chant.js",
  "bytes": 8361,
  "sha256": "7015171b7c22fcef285ad636e909295862de2deecc9d0df398d5f5241341ad4a",
  "category": "scenes",
  "inRepo": true
 },
 {
  "path": "engine/scenes/example-comedy-2.js",
  "bytes": 9105,
  "sha256": "d573055093f9377e1f86915b32cd0401a68c3c9efa1e87a2f8a891fd19275cf7",
  "category": "scenes",
  "inRepo": true
 },
 {
  "path": "engine/scenes/example-comedy-2.plan.json",
  "bytes": 5808,
  "sha256": "0cb4e834835b4847ec6ba272b8f5829947b44b8caa457f10477a0f1e8fbb1984",
  "category": "scenes",
  "inRepo": true
 },
 {
  "path": "engine/scenes/example-comedy-3.js",
  "bytes": 7890,
  "sha256": "677ab0a2d7251a543f3de051b94571c24b30bf4228eb300c14f4ccf0751d9675",
  "category": "scenes",
  "inRepo": true
 },
 {
  "path": "engine/scenes/example-comedy-3.plan.json",
  "bytes": 5337,
  "sha256": "37f9492add1c81a90aaccf1db3794964962880009e092482b0f9ae8ba3b73720",
  "category": "scenes",
  "inRepo": true
 },
 {
  "path": "engine/scenes/example-comedy.js",
  "bytes": 8287,
  "sha256": "c6743673b8c5c70e4bef501d02ec86dfa8cae05596188333a36ed584570d2601",
  "category": "scenes",
  "inRepo": true
 },
 {
  "path": "engine/scenes/example-comedy.plan.json",
  "bytes": 4724,
  "sha256": "7c8c7f6d8d19e23105500802be4ea3db3b525eb4f431a090872c256562a0a333",
  "category": "scenes",
  "inRepo": true
 },
 {
  "path": "engine/scenes/example-game.js",
  "bytes": 6020,
  "sha256": "3fc8aa8ef7606eb45d542697adf8f76faf0cd8364bc720f0285ef24eafb7b1fc",
  "category": "scenes",
  "inRepo": true
 },
 {
  "path": "engine/scenes/garage.js",
  "bytes": 4448,
  "sha256": "afef7d5d2c825b36044eea563242d5c2df59bd356c13dd6b6be3bdc85106bd4b",
  "category": "scenes",
  "inRepo": true
 },
 {
  "path": "engine/scenes/hairs.js",
  "bytes": 4535,
  "sha256": "6cfce99a2e0fd7daf216cd215c633b3c5445f189e0364f3030b16b6fa8a669ca",
  "category": "scenes",
  "inRepo": true
 },
 {
  "path": "engine/setup.mjs",
  "bytes": 3807,
  "sha256": "ce0c551682e3c21bfacd882877e6e5c345721d5add4bcf09f0892dc870c11f50",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/shuriken.json",
  "bytes": 44880,
  "sha256": "9757db4443cef06219c43a70eb46d1807e382fec07d5ce08737ce2cfc07bd386",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/sk.mjs",
  "bytes": 4784,
  "sha256": "4f9a51425a91580650b61a58b2e0366f6b2aa9a77e00713c35096d6baaff378d",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/story.json",
  "bytes": 3214,
  "sha256": "b902eb9394c2bdc6c9573392c2fbf3bd60df8c27ccd6a8c1290ca0befc2a3f39",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/styles/town.js",
  "bytes": 423,
  "sha256": "6e8c38e62594ae1407e1115682bf5eca90fcaaba3a6ef68ce2c885a406cc5198",
  "category": "styles",
  "inRepo": true
 },
 {
  "path": "engine/taste.mjs",
  "bytes": 12618,
  "sha256": "7a1ddf6afe1f0b932d0ddd3dd1f7467846f785365363f75c737c8234aae175f9",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/tests/directed.test.mjs",
  "bytes": 10645,
  "sha256": "c5cd15d6e61a7355a2f89ea605f228ecab16ba25007016629a9a8174ea8c4dc9",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "engine/textures/LICENSE.txt",
  "bytes": 377,
  "sha256": "41ddb1b404f88fe85da992b1965d8a8042f7bc28a61245803dcaccdf0ca04994",
  "category": "textures",
  "inRepo": true
 },
 {
  "path": "engine/textures/asphalt.jpg",
  "bytes": 85598,
  "sha256": "fc5bd4d517ff079f88acccb872ecd8ab270e45f122c41851ee37c7fc1c5f47c1",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/asphalt_n.jpg",
  "bytes": 272635,
  "sha256": "db1563d076fd77d53eadf869c0bc5cf6b8e1bdbe13c9f69cc4797b72f65a7b41",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/brick.jpg",
  "bytes": 60135,
  "sha256": "66d06927c9a2d97ec31fd7572f3622f467db9d916c38b4fc8c33a29a785b3362",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/brick_n.jpg",
  "bytes": 169932,
  "sha256": "5e12044da5c57ed8801104cfe9a3df2d5071792f92e04209471834f7c78e5fe1",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/cobble.jpg",
  "bytes": 75097,
  "sha256": "d70097b249d6498dcb2cfa39e357c5c6fd04a6c31461d0e9a71d61421ebfb440",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/cobble_n.jpg",
  "bytes": 200622,
  "sha256": "c2bfdf244b4993ed2b8a50d496ddc3ed8f2295efd2bd7ab9238c2721c366c633",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/concrete.jpg",
  "bytes": 27840,
  "sha256": "547bb61286ad8367948c9e360f9170cab3eb1523f72853733bc281c38da5db41",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/concrete_n.jpg",
  "bytes": 24310,
  "sha256": "4a723e12648b6c8236d8501e9dfee1ba4589caa5b3363cdb459ea5a1510a5318",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/fabric.jpg",
  "bytes": 77446,
  "sha256": "d7e928f050faae555962e953b5a0acf2fe4b32bc80cf19d35fca9884f12bf81a",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/fabric_n.jpg",
  "bytes": 143676,
  "sha256": "4505857cf680896773ee225fe1019bec32ebc2de6bf63652478985906b8487a5",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/glacier.jpg",
  "bytes": 25788,
  "sha256": "bb7b7d7a758012668f6da8aed0f9c9a826c856313f073fa03f7e24cb8bd6dcdc",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/glacier_n.jpg",
  "bytes": 67366,
  "sha256": "80b3d90341cf79317b473781d6e647a67be15f0820cca3620a4aadd071f2e750",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/grass.jpg",
  "bytes": 133002,
  "sha256": "bb21b8d845413f514ce1c908e617c73121db3649f0488b91c4c5407e9302c906",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/grass_n.jpg",
  "bytes": 254119,
  "sha256": "0c35d8eecb5c1dae6da0fe762e299083782ab789dc3058a7950b6d5f16aac4ce",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/ground.jpg",
  "bytes": 94490,
  "sha256": "19c7f727afe4f6956f6a71a1880e695e1d9b632c452fcea81e4bca97b5f1f968",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/ground_n.jpg",
  "bytes": 120005,
  "sha256": "a15482dac7eadd3ae55d73e18ef15bd28273373a7ca72f50f83865fdfa0cfab1",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/leafygrass.jpg",
  "bytes": 142573,
  "sha256": "90e68489e844f95dda7a9f54c589ecc2118f86b7d405e8c7e8ab8c3445bb109e",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/leafygrass_n.jpg",
  "bytes": 135665,
  "sha256": "dc9b49ced22f29abbae81088be0e46dc5fb126a388f2c9725a98199b9f3ef73e",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/mud.jpg",
  "bytes": 98397,
  "sha256": "de37e3138aae66cfcf0e5e8d36269fd3e27753ba5b9fdad6ef64516d2c8410d3",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/mud_n.jpg",
  "bytes": 80790,
  "sha256": "a56dfd69cb7532c8144bace6aa1726909d5efd2b6ddb03b37b344f94c849a801",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/planks.jpg",
  "bytes": 51643,
  "sha256": "770ba0d29578f722d88f9f95315849e619efaac45dd54a9cc049b80ff01cc065",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/planks_n.jpg",
  "bytes": 1912,
  "sha256": "5c08c829f46e566a70f61711d9bef04421209d5d05c8e9a0eaf6a2d7c2cf9e07",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/plastic_n.jpg",
  "bytes": 93179,
  "sha256": "5d6a9bc22e8dcc404b89c4ce6be4225e796e294c6c07c39b6af745cdbbc6e1eb",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/rock.jpg",
  "bytes": 102290,
  "sha256": "2ece5635e40991ed11b90f461428502b191e17e6449ef5c84fde1e297cbd3f65",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/rock_n.jpg",
  "bytes": 81429,
  "sha256": "db3e504655b814a6a45f51fd9321690045f7f268088906120c0a2154fc6fdad1",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/sand.jpg",
  "bytes": 66595,
  "sha256": "014bc1860cd6ea7a539bc703078fc1f98a538324762ec5073b6106cd5393beac",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/sand_n.jpg",
  "bytes": 71170,
  "sha256": "bcbef094b72c63c145290a88777b23b4b4f78e76f1a4962f632681e39e2454c3",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/shingle.jpg",
  "bytes": 47594,
  "sha256": "6400556dc81068e9ada6c977225ae3418f0f3faa97a172b35dc019c120618e19",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/shingle_n.jpg",
  "bytes": 112842,
  "sha256": "97a8bcb2ec7d40416d6d6532261eaa853d9575e6350a378e124722c9cf03f7d0",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/sky/day.hdr",
  "bytes": 5451493,
  "sha256": "5244534e9cf5b606f2ff513aa00ddb161b0a4826ffd88a0d3bd03ac29247d198",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/slate.jpg",
  "bytes": 59354,
  "sha256": "089cd533d5d931eff2b64aa85adc7bacfa7a5d09c4189a5650a0e41c7e04ee8e",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/slate_n.jpg",
  "bytes": 46292,
  "sha256": "a12668292578cf941812928086574f6d47e4b486692b0ffcec01f7b39081bbcb",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/snow.jpg",
  "bytes": 41642,
  "sha256": "0fe2b809ae54f7def3d2cd3b7fc0cdd8703cf62f97d5b27f4fc6de6fd70f97d6",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/snow_n.jpg",
  "bytes": 129366,
  "sha256": "7c4a853a19edf31acb3e503182975a79fcceb2c2a25433ed84ff6f097ef17378",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/stone.jpg",
  "bytes": 59187,
  "sha256": "2c66cd2a5fe3e542ff0902d1790f6ca54381c1d0cfc5a14386fe60e2c1ba63d3",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/stone_n.jpg",
  "bytes": 58962,
  "sha256": "38d316d9773a0c655002fa2a98b38b06a404aa2ae8630d9c5e731d1175cc0936",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/tiles.jpg",
  "bytes": 71440,
  "sha256": "815ac504590b635d36a0945c6dd595d083b087cd78503c8c7a9fbe57c6ed6971",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/tiles_n.jpg",
  "bytes": 77581,
  "sha256": "8095cb96c6824f0cd597626882b690c1bcd7e9c606a8beec9b3eab1e7f982adb",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/trees/fir_a-0.png",
  "bytes": 489449,
  "sha256": "37d9fbdfb0018769f21a1c1ad2bdd0c44d59166a0e2e940c495ede13f443aaf8",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/trees/fir_a-1.png",
  "bytes": 496704,
  "sha256": "04883c2cdbc7ebf01559a7197df2e16b0d94d2c57fbad27a4739cf860488efa9",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/trees/fir_a-2.png",
  "bytes": 481845,
  "sha256": "ed4e222c24234057eb32d64aa89fbf6e315f093012f466559fefa46e43431bad",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/trees/fir_b-0.png",
  "bytes": 494280,
  "sha256": "815801dfbed46e2f17a40a8f8941ed5cfa5266361c2747e3538c3e5f3f2fcabc",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/trees/fir_b-1.png",
  "bytes": 494111,
  "sha256": "5340254020b1c8f35c48fbcb03016ffe7fdf8e564934796443d7797eb6751a73",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/trees/fir_b-2.png",
  "bytes": 508030,
  "sha256": "13dfddc730f5eae3272d156016fe9c9645a3b756037ba58d13ef3e7be6de3cdf",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/trees/fir_c-0.png",
  "bytes": 307711,
  "sha256": "c5252df74365de91b5d9be8c8405665be4f74043e9690aa690a661a460f96098",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/trees/fir_c-1.png",
  "bytes": 314298,
  "sha256": "fc3be4611505fc3ae275c7c0f244bf53f7fda0d882e512a716bd57d12a0f7238",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/trees/fir_c-2.png",
  "bytes": 307571,
  "sha256": "10e33f2cbd34b42c558f58226d5e482fe1a91c478d7535da3cc308f3bf116b52",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/trees/island_tree_01-0.png",
  "bytes": 1334731,
  "sha256": "ba85fde111defd0a8c23ddaa5d9873f0ff90974e169746c2e5153cf290601612",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/trees/island_tree_01-1.png",
  "bytes": 1372382,
  "sha256": "792b6d3c3c324a596be56dac44a821c625b5a526413f1bf62b5f0f4ffba0546b",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/trees/island_tree_01-2.png",
  "bytes": 1275639,
  "sha256": "dcbdbbef0fb0a1379a004a2873a66d50f657d93c19258ea075f09687c583bcfb",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/trees/trees.json",
  "bytes": 1063,
  "sha256": "9cc21c360d5a4f0eedcfaa336ea830154ab3116a8e0c6f85db1ca28b903ec9e4",
  "category": "textures",
  "inRepo": true
 },
 {
  "path": "engine/textures/wood.jpg",
  "bytes": 87157,
  "sha256": "7343feacd01921d507d90c482bd13f161b8a137b300986892870c72218a1e9e2",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/textures/wood_n.jpg",
  "bytes": 84578,
  "sha256": "5c512885df5ef12322269035f26bce90a9beef597d322b022ff7fae19611f581",
  "category": "textures",
  "inRepo": false
 },
 {
  "path": "engine/vehicles/LICENSE.txt",
  "bytes": 194,
  "sha256": "f0cf3edbdcf23bb453b1c57cae33d267c75f85f7cde2498ba20d59ba99850c6c",
  "category": "vehicles",
  "inRepo": true
 },
 {
  "path": "engine/vehicles/car.glb",
  "bytes": 619264,
  "sha256": "697672a989130ce4bde31cd31185c1c4edae816920cb6e61b4705ace99b28422",
  "category": "vehicles",
  "inRepo": false
 },
 {
  "path": "engine/vehicles/kenney/License.txt",
  "bytes": 696,
  "sha256": "c33b7f6453d134deae7b1b8493717d9ccfa754c25ab97f6de89b88f8fda19b00",
  "category": "vehicles",
  "inRepo": true
 },
 {
  "path": "engine/vehicles/kenney/Textures/colormap.png",
  "bytes": 12371,
  "sha256": "f3622a03a20c6696065cae9cbe391351be873508af190c2ebd1d420c055787a5",
  "category": "vehicles",
  "inRepo": false
 },
 {
  "path": "engine/vehicles/kenney/ambulance.glb",
  "bytes": 233612,
  "sha256": "9e429e2b6202c0d78d0c38b2adbaae6b77716bb2a0f6fbb2811556e1fb31edba",
  "category": "vehicles",
  "inRepo": false
 },
 {
  "path": "engine/vehicles/kenney/delivery.glb",
  "bytes": 240264,
  "sha256": "426a3e3a2c242c05c889b1445ba02ef95b2c8b7cd6f597e1275ef736a826014b",
  "category": "vehicles",
  "inRepo": false
 },
 {
  "path": "engine/vehicles/kenney/firetruck.glb",
  "bytes": 232448,
  "sha256": "c0c0a22809316536468da7e9c7f57b8ec1a8e387ec3a1cde032976c6d8a6c7a4",
  "category": "vehicles",
  "inRepo": false
 },
 {
  "path": "engine/vehicles/kenney/garbage-truck.glb",
  "bytes": 268224,
  "sha256": "6f2943e0ba4c6d86eb69a9243224259d6e0f169f474228439cda0579d49d3509",
  "category": "vehicles",
  "inRepo": false
 },
 {
  "path": "engine/vehicles/kenney/suv.glb",
  "bytes": 207572,
  "sha256": "9df31f6e89e927a8176fc792aa125f0b19dc1ba29d2025bfef7c4f4d6ab1778a",
  "category": "vehicles",
  "inRepo": false
 },
 {
  "path": "engine/vehicles/kenney/tractor.glb",
  "bytes": 175960,
  "sha256": "48b30b3e4bb0adb48378c473dc27ee5ae4d9296ec758c85816f17121a3ce8371",
  "category": "vehicles",
  "inRepo": false
 },
 {
  "path": "engine/vehicles/kenney/truck.glb",
  "bytes": 176360,
  "sha256": "5e1bc66c343501dd7d5734b57e672dd949bf95d7abdce680c6508cef99d374f8",
  "category": "vehicles",
  "inRepo": false
 },
 {
  "path": "engine/vehicles/kenney/van.glb",
  "bytes": 175664,
  "sha256": "ed4ed56e8e5ed98db050af09ed2062b3b6bb7b93eab1e563cb6774b387b233a1",
  "category": "vehicles",
  "inRepo": false
 },
 {
  "path": "engine/voice.mjs",
  "bytes": 29732,
  "sha256": "3f1e03d9b20446ecbcec591fc5d8722fdaf74f8baedafce7393b09c5e9e571dc",
  "category": "engine-code",
  "inRepo": true
 },
 {
  "path": "examples/README-examples.md",
  "bytes": 720,
  "sha256": "8d4539c802aa05e72258d31d95df4b0ca006938293a7196a529767ea534edd2e",
  "category": "examples",
  "inRepo": true
 },
 {
  "path": "examples/README.md",
  "bytes": 886,
  "sha256": "ff5e4db1b804506b5836af9d228fa034d64ce1275043bcc25bfc2adfa3cb2d4d",
  "category": "examples",
  "inRepo": true
 },
 {
  "path": "examples/in-this-town-everyone-gets-presents-at-christmas-except-you-example.mp4",
  "bytes": 5433526,
  "sha256": "7758590b8a43facb55883ca65c1ff3c8cfb63491d872d8cd07703834f7147a2c",
  "category": "examples",
  "inRepo": false
 },
 {
  "path": "examples/in-this-town-everyone-has-a-curse-except-you-example.mp4",
  "bytes": 9508142,
  "sha256": "5c02da9003491c0729cffe042a3c6a3f94b8aee0fa8b3750577e653ce57e345f",
  "category": "examples",
  "inRepo": false
 },
 {
  "path": "examples/posting-assets-example.md",
  "bytes": 1665,
  "sha256": "dfa91b2051e71fc58b83c08431ffb33784e1ee94f28c79b68767baaab77f16c5",
  "category": "examples",
  "inRepo": true
 },
 {
  "path": "examples/story-plan.example.json",
  "bytes": 4724,
  "sha256": "7c8c7f6d8d19e23105500802be4ea3db3b525eb4f431a090872c256562a0a333",
  "category": "examples",
  "inRepo": true
 },
 {
  "path": "examples/story.example.json",
  "bytes": 3214,
  "sha256": "b902eb9394c2bdc6c9573392c2fbf3bd60df8c27ccd6a8c1290ca0befc2a3f39",
  "category": "examples",
  "inRepo": true
 },
 {
  "path": "facial-reactions/README.md",
  "bytes": 5938,
  "sha256": "6a73106c07e2723ad31767965a4de9abdde24f9a5e73a1be33d4bb1322eb9e00",
  "category": "facial-reactions",
  "inRepo": true
 },
 {
  "path": "install.ps1",
  "bytes": 476,
  "sha256": "c0b81e0b8c6d3c19cd7d2e11513b92f76d21d0a56a0d204c26845cda8277fcf3",
  "category": "docs",
  "inRepo": true
 },
 {
  "path": "install.py",
  "bytes": 10083,
  "sha256": "6fd4e89e5829ff7b7b8945242712110a8ddc4ddebcbd9ae9d7d7bed844793992",
  "category": "docs",
  "inRepo": true
 },
 {
  "path": "install.sh",
  "bytes": 393,
  "sha256": "0244a375a1e652183340b50a8e97a012f0157a593e4bc04363fcb98b0df36d3e",
  "category": "docs",
  "inRepo": true
 },
 {
  "path": "reference/analysis-100-videos.csv",
  "bytes": 35831,
  "sha256": "e7cb746a12716eeb68b313588649084fd7c19ae872ff5d6fe0017bbdf0a17537",
  "category": "reference",
  "inRepo": true
 },
 {
  "path": "reference/analysis-100-videos.md",
  "bytes": 9823,
  "sha256": "de5dc8337601fa0b0a6d79361fbcf1b8196d48f28103ef8977d2cac86b9bd61b",
  "category": "reference",
  "inRepo": true
 },
 {
  "path": "reference/bgm-analysis.md",
  "bytes": 4489,
  "sha256": "d3fd4804f275c56f97dddcaa62ddf47c0e02ca3529f277b4783477351fdb1884",
  "category": "reference",
  "inRepo": true
 },
 {
  "path": "reference/character-design-analysis.md",
  "bytes": 5715,
  "sha256": "594159124cb3c86e12a9eabf83a5057e99ce0bb4272c0ad43721d823d15e4ab5",
  "category": "reference",
  "inRepo": true
 },
 {
  "path": "reference/graphics-captions-analysis.md",
  "bytes": 4501,
  "sha256": "00340b114b9f68ef39d7fee68aa3d9b9082b76a8f7a07e8faafdd1890b5735be",
  "category": "reference",
  "inRepo": true
 },
 {
  "path": "reference/images/breathing-0.5s.jpg",
  "bytes": 63424,
  "sha256": "44fe384af7335dfc77bd24b3acd6a1656095ce102a7c934590ad9269f08ce0b6",
  "category": "reference",
  "inRepo": false
 },
 {
  "path": "reference/images/breathing-25pct.jpg",
  "bytes": 50381,
  "sha256": "147b7a776f30599f7c713ef30ac4adfef35d3a90e9430407f5da105f64057440",
  "category": "reference",
  "inRepo": false
 },
 {
  "path": "reference/images/breathing-50pct.jpg",
  "bytes": 59757,
  "sha256": "92cd386bc4633b0b5e15525dbfb186faa43e7a70416a8a11db8a647890c8d5f7",
  "category": "reference",
  "inRepo": false
 },
 {
  "path": "reference/images/breathing-75pct.jpg",
  "bytes": 99553,
  "sha256": "30b87ebe8c3a5822378b1737e4de6f53c6717621b424cce69d66206d9776ef18",
  "category": "reference",
  "inRepo": false
 },
 {
  "path": "reference/images/breathing-contact-sheet.jpg",
  "bytes": 137760,
  "sha256": "0227728d76f709a45f8e8730f0287c07584fcd6be3dea4743742f460c52d774d",
  "category": "reference",
  "inRepo": false
 },
 {
  "path": "reference/images/breathing-end.jpg",
  "bytes": 37381,
  "sha256": "71d90ee9f381e2ac6f5f2f0b9d154219d821c984a66be1cf730e43227284a2d3",
  "category": "reference",
  "inRepo": false
 },
 {
  "path": "reference/images/forget-12-0.5s.jpg",
  "bytes": 120339,
  "sha256": "e88385001676b65870ca3e9d95cbebc3378890be2abec1f30c88e0b62c16feb9",
  "category": "reference",
  "inRepo": false
 },
 {
  "path": "reference/images/forget-12-25pct.jpg",
  "bytes": 75694,
  "sha256": "8c1e25ddb2ccb1245e3641ad5b080ba534620e1d2c774ff05f6b8f84a5165984",
  "category": "reference",
  "inRepo": false
 },
 {
  "path": "reference/images/forget-12-50pct.jpg",
  "bytes": 125591,
  "sha256": "c93118add0274c84fd787781d93e9aeb896f885f712f3b6cdb6f402e54fe5ef2",
  "category": "reference",
  "inRepo": false
 },
 {
  "path": "reference/images/forget-12-75pct.jpg",
  "bytes": 123957,
  "sha256": "5e1085d40579bb847830ed7527b5338f228cd3e24b0f44f0f8ecb7a6724f3846",
  "category": "reference",
  "inRepo": false
 },
 {
  "path": "reference/images/forget-12-contact-sheet.jpg",
  "bytes": 155944,
  "sha256": "fdaabe9945a7d472a2fd2010063733655fe548cbd7129f12117866190507f24e",
  "category": "reference",
  "inRepo": false
 },
 {
  "path": "reference/images/forget-12-end.jpg",
  "bytes": 116777,
  "sha256": "24dc92dc0ecc035f720ba4d4ba2524a9a0a143f43e5054838516ef0c6ac1c30b",
  "category": "reference",
  "inRepo": false
 },
 {
  "path": "reference/images/secrets-mice-0.5s.jpg",
  "bytes": 31954,
  "sha256": "11131d468146ec535e70f41c22e8f34f4355cf295e838fc713dc2f679cd9b5ba",
  "category": "reference",
  "inRepo": false
 },
 {
  "path": "reference/images/secrets-mice-25pct.jpg",
  "bytes": 65194,
  "sha256": "42751afd73dbcc5f69c7c2c4f1f4b1d3421e37b00b181146b6267709f853e574",
  "category": "reference",
  "inRepo": false
 },
 {
  "path": "reference/images/secrets-mice-50pct.jpg",
  "bytes": 51886,
  "sha256": "c63993f2696be96367cd698dc1d7bf5c6c07deb6c7653e542e09e1a40bd50048",
  "category": "reference",
  "inRepo": false
 },
 {
  "path": "reference/images/secrets-mice-75pct.jpg",
  "bytes": 41249,
  "sha256": "569332eb3648a451987fad25bcba85768e0378ac92172ce8e58aadb2d8d3979b",
  "category": "reference",
  "inRepo": false
 },
 {
  "path": "reference/images/secrets-mice-contact-sheet.jpg",
  "bytes": 108427,
  "sha256": "ab5eaaae0f1e06f205fdf9194f504713ed86c0716afb918a174bffb976a9eff7",
  "category": "reference",
  "inRepo": false
 },
 {
  "path": "reference/images/secrets-mice-end.jpg",
  "bytes": 38892,
  "sha256": "16ecdbdeae76c3a769af811f61a743f819e3ba2f621234ad44257a3607d94244",
  "category": "reference",
  "inRepo": false
 },
 {
  "path": "reference/videos/README.md",
  "bytes": 1055,
  "sha256": "92fe22248d3734e44978c5e8138ada8329adf367c176948f5e9f3ea2193141a1",
  "category": "reference",
  "inRepo": true
 },
 {
  "path": "reference/videos/in-this-town-secrets-turn-to-mice-reference-540x960.mp4",
  "bytes": 14965582,
  "sha256": "27c50ecc985565b010c3ba70454668742b75b5252dc1a75321b52ff4da270b46",
  "category": "reference",
  "inRepo": false
 },
 {
  "path": "reference/videos/in-this-town-you-forget-everything-when-you-turn-12-reference-720x1280.mp4",
  "bytes": 8946693,
  "sha256": "efed3cfbee59b42c4f599efcf4bf0b1d0dd51e12aca6d7fd202404215a6b717f",
  "category": "reference",
  "inRepo": false
 },
 {
  "path": "voicegen/README.md",
  "bytes": 5412,
  "sha256": "98abec10cec1429ca2ff08b17700b07399813ea17e85257219ee4dfd06fe79fc",
  "category": "voicegen",
  "inRepo": true
 },
 {
  "path": "voicegen/voice.cmd",
  "bytes": 127,
  "sha256": "a4777b506cfda5efe3a6c8c6d10909d48d12bf54c78587fa26fb70370bafbbe6",
  "category": "voicegen",
  "inRepo": false
 },
 {
  "path": "voicegen/voice.sh",
  "bytes": 243,
  "sha256": "066bf7c7918a67542e355c2e451b6db001a6545c6c78c2c72844ca676e22b0fd",
  "category": "voicegen",
  "inRepo": true
 }
];
const byCategory = (c) => FILES.filter((f) => f.category === c);
const bgm = byCategory('bgm').map((f) => ({ ...f, mood: BGM_MOODS[path.basename(f.path)] || '' }));
const sfx = byCategory('sfx');
const outfits = OUTFIT_IDS.map((id) => ({
  id,
  dir: `engine/outfits/${id}`,
  files: FILES.filter((f) => f.path.startsWith(`engine/outfits/${id}/`)).map((f) => f.path),
}));
const examples = byCategory('examples');
const reference = byCategory('reference');

function missing() {
  return FILES.filter((f) => !fs.existsSync(path.join(ROOT, f.path)));
}
function verify() {
  const bad = [];
  for (const f of FILES) {
    const p = path.join(ROOT, f.path);
    if (!fs.existsSync(p)) { bad.push({ path: f.path, problem: 'missing' }); continue; }
    const hash = crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
    if (hash !== f.sha256) bad.push({ path: f.path, problem: 'hash mismatch' });
  }
  return bad;
}
function summary() {
  console.log(`${META.name} — ${META.totalFiles} files (${META.filesInRepo} in repo, ${META.binaryAssetsInReleaseZip} binary assets in Release zip)`);
  for (const [c, n] of Object.entries(META.categories)) console.log(`  ${c}: ${n}`);
  console.log(`  BGM tracks: ${bgm.length} | SFX: ${sfx.length} | outfit designs: ${outfits.length}`);
  const m = missing();
  console.log(m.length ? `  ${m.length} files not on disk — run: python3 install.py` : '  all files present ✓');
}

module.exports = { META, BGM_MOODS, OUTFIT_IDS, FILES, byCategory, bgm, sfx, outfits, examples, reference, missing, verify, summary };

if (require.main === module) {
  const [cmd, arg] = process.argv.slice(2);
  if (!cmd || cmd === 'summary') summary();
  else if (cmd === 'missing') { const m = missing(); m.forEach((f) => console.log(f.path)); console.log(`${m.length} missing`); if (m.length) process.exitCode = 1; }
  else if (cmd === 'verify') { const bad = verify(); bad.forEach((b) => console.log(b.problem, b.path)); console.log(bad.length ? `${bad.length} problems` : `all ${FILES.length} files verified ✓`); if (bad.length) process.exitCode = 1; }
  else if (cmd === 'list') { byCategory(arg || '').forEach((f) => console.log(f.path)); }
  else { console.error('usage: node main.js [summary|missing|verify|list <category>]'); process.exitCode = 2; }
}
