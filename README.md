# Chonkdoku

A fat-cat logic puzzle for phones. One cat per row, column and rug; no cats touching. Plain static files, no build step.

- `site/` is the whole game: `engine.js` (rules, human-style solver, generator), `levels.js` (generated), `cats.js` (drawings), `room.js` (furniture), `sound.js`, `game.js` (screens and touch), `style.css`.
- `node tools/build-levels.js` remakes the 50 levels and 364 dailies (about 10 minutes, on all cores).
- `node tools/check.js` proves every puzzle has exactly one answer; `node tools/lesson-check.js` checks the lesson pictures.
- `node tools/shots.js <folder> a` and `... b` play through the game at iPhone size (run both at once); `touch.js` tests real finger drags; `nap-check.js` the endless boards; `quick.js <folder>` lessons and hints at three sizes. All need Playwright.

- `node tools/hint-check.js` solves every board from hints alone; `node tools/sound-check.js` measures the sounds (an X must be a squish, not a beep; nothing may clip).

- `sh tools/test-all.sh <folder>` runs every check side by side.

Players, their separate saves and the Top Cats scoreboard live only on the device. The other names on the board are made-up computer players and are labelled that way.

Settings > Back up my game makes a code (letters and digits only) that restores one player's game on any device. Codes are checked value by value when read, so a broken or hand-made one can't harm a save.

Progress is saved in the browser under `chonkdoku1`: keep that key and the level order, or old saves break.

## Hosting

Every push to `main` checks the puzzles and publishes `site/` to GitHub Pages (`.github/workflows/pages.yml`). Keep file paths relative, because the game lives in a sub-folder. Add any new file to the list in `site/sw.js` so it works offline.
