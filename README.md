# Chonkdoku

A fat-cat logic puzzle for phones. One cat per row, column and rug; no cats touching. Plain static files, no build step.

- `site/` is the whole game: `engine.js` (rules, human-style solver, generator), `levels.js` (generated), `cats.js` (who's who), `room.js` (furniture), `closet.js` and `mycat.js` (the player's own cat), `sound.js`, `scenes.js` (backdrops), `game.js` (screens and touch), `style.css`.
- `node tools/build-levels.js` remakes the 100 levels and 364 dailies (about 10 minutes, on all cores; add `more` to only make missing ones).
- `node tools/check.js` proves every puzzle has exactly one answer; `node tools/lesson-check.js` checks the lesson pictures.
- `node tools/shots.js <folder> a` and `... b` play through the game at iPhone size (run both at once); `touch.js` tests real finger drags; `nap-check.js` the endless boards; `quick.js <folder>` lessons and hints at three sizes. All need Playwright.

- `node tools/rooms-check.js` opens every room, buys, drags and puts away furniture, and finds every secret cat the way a player would.
- `node tools/hint-look.js` checks that every hint names the right rule and lights the right tiles.
- `node tools/hint-check.js` solves every board from hints alone; `node tools/sound-check.js` measures the sounds (an X must be a squish, not a beep; nothing may clip).

- `site/assets/audio/` holds the recordings, all CC0; `SOURCES.md` in there says where each came from and how to swap one. If a file is missing, the game makes its own sound instead.
- `node tools/audio-check.js` plays the recordings in a browser (loops, switches, missing files, offline); `node tools/colour-check.js` keeps rug colours apart, for colour-blind players too; `node tools/look-check.js` checks quilt shapes, that fog hides its rugs, tile sizes, and smoothness on a slowed-down processor.
- `sh tools/test-all.sh <folder>` runs every check side by side.

Rooms, furniture and prices are in `site/room.js` (drawings for the newer pieces in `tools/art/vectors.js`). Secret cats have `how` in `site/cats.js`: `feat` (goals), `item` (tempted in by furniture), `find` (hidden in the rooms) or `box` (mystery box); what counts is under "secret cats" in `site/game.js`.

## Your own cat

`site/closet.js` holds everything a player's cat can look like and wear, with prices, and stacks the dyed layers into one picture. `site/mycat.js` has the builder, closet and adoption card.

- **Add something to wear:** draw it in `tools/art/wear.js` (or, for a hoodie, one line in `HOODS` in `tools/art/build.py`), build it with `python3 tools/art/build.py 'wear-name*'`, then add its line to `WEAR` in `site/closet.js`.
- **The card** (`cardHTML`) is drawn from plain data, so an online scoreboard could show anyone's. Run data from elsewhere through `cleanPet` first.
- **Treats:** what everything pays is `PAY` in `site/game.js`. `node tools/economy-check.js` adds up all prices and payments; run it after changing any.
- `node tools/mycat-check.js <folder>` makes, dresses and moves a cat, then checks every screen on four phone sizes for cut-off words and small or covered buttons.

## Top Cats (the public scoreboard)

`site/online.js` shows the top 50 players to anyone who opens Top Cats. It uses a free Firebase project: Anonymous sign-in and a Realtime Database. Looking sends nothing about the player. Their nickname, cat and scores only go up after they tap Join, and Leave takes them down. There are no computer players.

- **Who may do what** is decided by `database.rules.json`. After changing it, paste it into Firebase console > Realtime Database > Rules > Publish. `node tools/rules-check.js <emulator.jar>` tries it on Google's emulator first.
- `node tools/online-check.js <folder> [emulator.jar]` plays through the scoreboard on pretend phones without touching the real database.
- **To remove an entry by hand,** open `board` in the Firebase console's Data tab, find the nickname (`n`) and delete that entry. It comes back if that player scores again.

Players on the same device show up on that device's board even if they haven't joined; only they can see that. Their separate saves stay on the device.

Settings > Back up my game makes a code (letters and digits only) that restores one player's game on any device. Codes are checked value by value when read, so a broken or hand-made one can't harm a save.

Every move is saved, half-done boards included; the Save button, the back arrow and the phone's Back all show that and offer a break ("never lose a game" in `site/game.js`, tried by `tools/save-check.js`). Phones give a web page no way to ask anything when the app is swiped away, so nothing may depend on that.

Progress is saved in the browser under `chonkdoku1`: keep that key and the order of `LEVELS`, or old saves break. `ORDER` in `game.js` decides when each level is played: 20 per place, boards 50 to 99 woven between the first 50.

## Pictures

Everything you see is drawn by code as yarn, felt and buttons, so no outside artwork is used. `python3 tools/art/build.py [name ...]` draws the pictures into `site/art/` (about 20 seconds; needs `opencv-python-headless`, `numpy`, `pillow`, `svgelements`). `tools/art/vectors.js` holds the flat shapes the yarn is cut from, `yarn.py` the stitches. Run it again after changing a cat, a rug colour or a piece of furniture. `node tools/art-check.js` makes sure no picture is missing, that tiles keep their rug's colour, and that all of them work offline. Fonts in `tools/art/` are Chango and Fredoka (SIL Open Font License).

## Hosting

Every push to `main` checks the puzzles and publishes `site/` to GitHub Pages (`.github/workflows/pages.yml`). Keep file paths relative, because the game lives in a sub-folder. Add any new file to the list in `site/sw.js` so it works offline.
- Every load looks for a new version (end of `site/game.js`). It downloads beside the old one and switches over on the home screen, never during a puzzle. `node tools/update-check.js` tries it.
- The version on the home screen is `VERSION` at the top of `site/game.js`; change it there for a new release.
