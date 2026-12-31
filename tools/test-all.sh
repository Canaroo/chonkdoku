#!/bin/sh
# Everything before a push, side by side (about a minute). Usage: sh tools/test-all.sh <screenshot-folder>
cd "$(dirname "$0")/.." || exit 1
mkdir -p "$1"
node tools/check.js
node tools/lesson-check.js
node tools/hint-check.js
node tools/sound-check.js
node tools/shots.js "$1" a &
node tools/shots.js "$1" b &
node tools/touch.js "$1" &
node tools/quick.js "$1" &
node tools/nap-check.js &
node tools/players.js "$1" &
node tools/backup.js "$1" &
node tools/crew.js "$1" &
wait
