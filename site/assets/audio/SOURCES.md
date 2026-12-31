# Where the sounds come from

Everything here is **CC0** (public domain dedication): free to use, change and share, no credit required. Credit given anyway, with thanks. Licences were read on each page on 31 December 2026.

| File | Made from | By | Page |
| --- | --- | --- | --- |
| `music-title.mp3` | Cozy Puzzle Title | MintoDog | https://opengameart.org/content/cozy-puzzle-title |
| `music-chill.mp3` | Chill lofi inspired (`ChillLofi.ogg`) | omfgdude | https://opengameart.org/content/chill-lofi-inspired |
| `music-cat-caffe.mp3` | lofi Compilation: Cat caffe | TAD | https://opengameart.org/content/lofi-compilation |
| `win.mp3` | Cozy Puzzle Clear (Jingle) | MintoDog | https://opengameart.org/content/cozy-puzzle-jingle-result |
| `mew-soft.mp3`, `mew-purr.mp3`, `purr.mp3` | Cat Purr & Meow | Kerzoven | https://opengameart.org/content/cat-purr-meow |
| `mew-short.mp3` | Meow | IgnasD | https://opengameart.org/content/meow |
| `tap.wav`, `undo.wav`, `hint.wav`, `switch.wav`, `boop.wav`, `drop.wav` | Interface Sounds 1.0: `back_002`, `back_004`, `select_005`, `toggle_001`, `bong_001`, `drop_004` | Kenney (www.kenney.nl) | https://opengameart.org/content/interface-sounds |

Changes made: silence trimmed, volume evened out, mixed to mono, and the ends of the two lo-fi tracks blended so they loop.

## Swapping a sound

Replace a file under the same name. Music files start and end with 0.15 seconds of the loop repeated, so there is no gap; the loop lengths are in `LOOP` at the top of `site/sound.js`, and the music's key and mood per place are in `TRACK`. After changing music, raise the number in `MUSIC` in `site/sw.js`. If a file is missing, the game uses a sound it makes itself.
