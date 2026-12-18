#!/usr/bin/env bash
# Convenience wrapper: forwards to ../engine/voice.mjs, run from engine/.
# Usage: ./voice.sh check | make --pause 0.08 | sample --text "..." | chunks | import
set -e
cd "$(dirname "$0")/../engine"
exec node voice.mjs "$@"
