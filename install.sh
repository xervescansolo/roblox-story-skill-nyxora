#!/usr/bin/env bash
# In This Town Roblox Shorts skill installer (© Nyxora) — Mac/Linux wrapper.
set -e
cd "$(dirname "$0")"
if command -v python3 >/dev/null 2>&1; then
  exec python3 install.py "$@"
elif command -v python >/dev/null 2>&1; then
  exec python install.py "$@"
else
  echo "Python 3 not found. Install it from https://www.python.org, then run: python3 install.py"
  exit 1
fi
