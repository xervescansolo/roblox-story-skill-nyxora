#!/usr/bin/env python3
"""Auto-installer for the In This Town Roblox Shorts skill. © 2026 Nyxora.

Why this exists: the GitHub repo holds all code + docs, but the binary
assets (14 BGM tracks, SFX, face/outfit/hair images, textures, fonts,
reference + example videos) live in the full zip attached to the repo's
GitHub Releases page. A plain `git clone` therefore CANNOT render yet.

Run this once after cloning:

    python3 install.py

It downloads the full zip from GitHub Releases, extracts it over this
folder (safe against zip-slip), verifies the key assets, and prints the
next steps. Python 3 standard library only — nothing to pip install.

If the Release asset is missing (404), it falls back to regenerating the
13 original BGM loops with audio/bgm/generate-bgm.py so music at least
works, and tells the maintainer exactly what to upload.
"""
import os
import shutil
import subprocess
import sys
import tempfile
import urllib.error
import urllib.request
import zipfile

ROOT = os.path.dirname(os.path.abspath(__file__))
ZIP_NAME = "in-this-town-roblox-shorts-skill.zip"
RELEASE_URL = (
    "https://github.com/xervescansolo/roblox-story-skill-nyxora"
    "/releases/latest/download/" + ZIP_NAME
)


def assets_present():
    """Return (ok, report_lines) for the assets a render needs."""
    lines = []
    bgm_dir = os.path.join(ROOT, "audio", "bgm")
    mp3s = []
    if os.path.isdir(bgm_dir):
        mp3s = [f for f in os.listdir(bgm_dir) if f.endswith(".mp3")]
    lines.append("audio/bgm/*.mp3: %d tracks (expect 14)" % len(mp3s))
    ok = len(mp3s) >= 14
    for rel, label in [
        ("engine/faces", "face images"),
        ("engine/outfits", "outfit images"),
        ("engine/hair", "hair images"),
        ("engine/textures", "textures"),
        ("engine/fonts", "fonts"),
        ("engine/audio/sfx-kit", "SFX kit"),
        ("audio/sfx", "SFX copies"),
        ("reference/videos", "reference videos"),
        ("examples", "examples"),
    ]:
        path = os.path.join(ROOT, rel)
        count = 0
        if os.path.isdir(path):
            count = sum(len(files) for _, _, files in os.walk(path))
        lines.append("%s (%s): %d files" % (rel, label, count))
        if rel in ("engine/faces", "engine/outfits", "engine/audio/sfx-kit") and count == 0:
            ok = False
    engine_bgm = os.path.join(ROOT, "engine", "audio", "bg.mp3")
    lines.append("engine/audio/bg.mp3: %s" % ("present" if os.path.isfile(engine_bgm) else "MISSING"))
    if not os.path.isfile(engine_bgm):
        ok = False
    return ok, lines


def download(url, dest):
    req = urllib.request.Request(url, headers={"User-Agent": "in-this-town-skill-installer"})
    with urllib.request.urlopen(req) as resp, open(dest, "wb") as out:
        total = int(resp.headers.get("Content-Length") or 0)
        done = 0
        while True:
            chunk = resp.read(1024 * 256)
            if not chunk:
                break
            out.write(chunk)
            done += len(chunk)
            if total:
                sys.stdout.write("\rDownloading full package: %d%% (%d/%d MB)"
                                 % (done * 100 // total, done // 1048576, total // 1048576))
                sys.stdout.flush()
    print()


def safe_extract(zip_path, dest_root):
    """Extract, stripping one shared top folder, refusing zip-slip paths."""
    dest_root = os.path.realpath(dest_root)
    with zipfile.ZipFile(zip_path) as zf:
        names = zf.namelist()
        tops = {n.split("/")[0] for n in names if n.strip("/")}
        strip = tops.pop() + "/" if len(tops) == 1 else ""
        count = 0
        for info in zf.infolist():
            name = info.filename
            if strip and name.startswith(strip):
                name = name[len(strip):]
            if not name or name.endswith("/"):
                continue
            target = os.path.realpath(os.path.join(dest_root, name))
            if target != dest_root and not target.startswith(dest_root + os.sep):
                raise RuntimeError("Refusing unsafe path in zip: %r" % info.filename)
            os.makedirs(os.path.dirname(target), exist_ok=True)
            with zf.open(info) as src, open(target, "wb") as out:
                shutil.copyfileobj(src, out)
            count += 1
    return count


def fallback_regenerate_bgm():
    gen = os.path.join(ROOT, "audio", "bgm", "generate-bgm.py")
    if not os.path.isfile(gen):
        print("Fallback generator not found either: %s" % gen)
        return False
    print("Fallback: regenerating the 13 original BGM loops locally...")
    print("(This restores music only — bg.mp3, SFX, faces/outfits/images")
    print(" and videos still need the Release zip.)")
    try:
        subprocess.run([sys.executable, gen], check=True)
    except Exception as exc:  # noqa: BLE001 - report and continue
        print("BGM regeneration failed: %s" % exc)
        print("It needs ffmpeg on PATH. Install ffmpeg, then run:")
        print("  python3 audio/bgm/generate-bgm.py")
        return False
    # Mirror loops into engine/audio/ where the renderer looks.
    src_dir = os.path.join(ROOT, "audio", "bgm")
    dst_dir = os.path.join(ROOT, "engine", "audio")
    os.makedirs(dst_dir, exist_ok=True)
    for f in os.listdir(src_dir):
        if f.startswith("original-") and f.endswith(".mp3"):
            shutil.copy2(os.path.join(src_dir, f), os.path.join(dst_dir, f))
    return True


def print_next_steps(complete):
    print()
    print("=" * 64)
    if complete:
        print("INSTALL COMPLETE — all assets present.")
    else:
        print("PARTIAL INSTALL — see warnings above.")
    print("Next steps:")
    print("  1. Install the engine (one time, Node.js 20+ required):")
    print("       cd engine && node setup.mjs     # prints READY")
    print("  2. Add YOUR OWN Fish Audio key: copy .env.example to .env")
    print("     in this folder and set FISH_AUDIO_API_KEY=<your key>")
    print("     (never paste the key into an AI chat).")
    print("  3. Tell your AI agent: read SKILL.md and make my video,")
    print("     or give it your script. It handles voice, scenes,")
    print("     captions, BGM/SFX, render, thumbnail and posting text.")
    print("=" * 64)


def main():
    print("In This Town Roblox Shorts skill — auto-installer (© Nyxora)")
    print("Folder: %s" % ROOT)
    ok, lines = assets_present()
    if ok and "--force" not in sys.argv:
        print("All binary assets already present — nothing to download.")
        for line in lines:
            print("  " + line)
        print_next_steps(True)
        return 0

    print("Binary assets missing (normal for a fresh git clone).")
    print("Downloading full package from GitHub Releases:")
    print("  " + RELEASE_URL)
    tmp = tempfile.mkdtemp(prefix="in-this-town-install-")
    zip_path = os.path.join(tmp, ZIP_NAME)
    try:
        try:
            download(RELEASE_URL, zip_path)
        except urllib.error.HTTPError as exc:
            if exc.code != 404:
                raise
            # GitHub's web upload caps files at 25 MB, so the maintainer may
            # have attached the zip split into parts: .zip.000, .001, ...
            print("Single zip not found; trying split parts (.zip.000, .001, ...)")
            got = 0
            with open(zip_path, "wb") as out:
                for i in range(100):
                    part_url = RELEASE_URL + ".%03d" % i
                    try:
                        req = urllib.request.Request(
                            part_url, headers={"User-Agent": "in-this-town-skill-installer"})
                        with urllib.request.urlopen(req) as resp:
                            shutil.copyfileobj(resp, out)
                    except urllib.error.HTTPError as part_exc:
                        if part_exc.code == 404 and got:
                            break
                        raise
                    got += 1
                    print("  part %03d downloaded" % i)
            if not got:
                raise
            print("Rejoined %d parts into %s" % (got, ZIP_NAME))
    except urllib.error.HTTPError as exc:
        print()
        print("ERROR: download failed with HTTP %s." % exc.code)
        if exc.code == 404:
            print("The Release asset is not uploaded yet.")
            print("MAINTAINER (Nyxora): go to")
            print("  https://github.com/xervescansolo/roblox-story-skill-nyxora/releases")
            print("  -> Draft a new release -> tag v1.0.0 -> attach the file")
            print("     named EXACTLY: %s" % ZIP_NAME)
            print("     (or its split parts %s.000, .001, ... if the" % ZIP_NAME)
            print("      25 MB web-upload limit applies)")
            print("  -> Publish. Then re-run: python3 install.py")
        fallback_regenerate_bgm()
        ok, lines = assets_present()
        for line in lines:
            print("  " + line)
        print_next_steps(False)
        return 1
    except Exception as exc:  # noqa: BLE001
        print()
        print("ERROR: download failed: %s" % exc)
        print("Check your internet connection, or download manually:")
        print("  " + RELEASE_URL)
        print("Unzip it over this folder, then re-run: python3 install.py")
        fallback_regenerate_bgm()
        print_next_steps(False)
        return 1

    print("Extracting over this folder...")
    try:
        count = safe_extract(zip_path, ROOT)
    except Exception as exc:  # noqa: BLE001
        print("ERROR: extraction failed: %s" % exc)
        return 1
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print("Extracted %d files." % count)

    ok, lines = assets_present()
    for line in lines:
        print("  " + line)
    if not ok:
        print("WARNING: some assets still missing — the Release zip may be")
        print("an old version. Ask the maintainer to re-upload the latest")
        print("%s as the Release asset." % ZIP_NAME)
    print_next_steps(ok)
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
