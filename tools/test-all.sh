#!/bin/sh
# Everything before a push, side by side. Usage: sh tools/test-all.sh <screenshot-folder>
# Small groups, so no test fails just because the computer is busy; the heavy ones (rooms-check, hint-look, look-check) run on their own.
cd "$(dirname "$0")/.." || exit 1
mkdir -p "$1"; fail="$1/.failed"; : > "$fail"
run() { node "$@" 2>&1 || echo "$1" >> "$fail"; }
run tools/colour-check.js & run tools/check.js & run tools/lesson-check.js & run tools/hint-check.js & run tools/economy-check.js &
wait
run tools/sound-check.js & run tools/art-check.js & run tools/audio-check.js &
wait
run tools/shots.js "$1" a & run tools/shots.js "$1" b & run tools/touch.js "$1" &
wait
run tools/save-check.js "$1" & run tools/quick.js "$1" & run tools/nap-check.js & run tools/players.js "$1" &
wait
run tools/update-check.js & run tools/hundred-check.js "$1" & run tools/backup.js "$1" & run tools/crew.js "$1" & run tools/online-check.js "$1" &
wait
run tools/mycat-check.js "$1"
run tools/rooms-check.js "$1"
run tools/hint-look.js "$1"
run tools/look-check.js "$1"
[ -s "$fail" ] && { echo "FAILED:"; cat "$fail"; exit 1; }
echo "ALL PASSED"
