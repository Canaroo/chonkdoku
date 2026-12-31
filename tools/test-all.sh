#!/bin/sh
# Everything before a push, side by side. Usage: sh tools/test-all.sh <screenshot-folder>
# Quick checks run together; hint-look (uses every core) and look-check (times the animation) run last, on their own.
cd "$(dirname "$0")/.." || exit 1
mkdir -p "$1"; fail="$1/.failed"; : > "$fail"
run() { node "$@" 2>&1 || echo "$1" >> "$fail"; }
run tools/colour-check.js & run tools/check.js & run tools/lesson-check.js & run tools/hint-check.js &
wait
run tools/sound-check.js & run tools/art-check.js & run tools/audio-check.js & run tools/shots.js "$1" a & run tools/shots.js "$1" b &
wait
run tools/touch.js "$1" & run tools/quick.js "$1" & run tools/nap-check.js & run tools/players.js "$1" & run tools/backup.js "$1" & run tools/crew.js "$1" &
wait
run tools/hint-look.js "$1"
run tools/look-check.js "$1"
[ -s "$fail" ] && { echo "FAILED:"; cat "$fail"; exit 1; }
echo "ALL PASSED"
