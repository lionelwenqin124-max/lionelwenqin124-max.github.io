# WANTED! Listen & Tag — asset guide

This document is for a later gameplay/code pass. It describes every asset type, the on-disk format, frame counts, and how the live game loads them.

Live game (GitHub Pages): `https://lionelwenqin124-max.github.io/wanted/`

Source tree: `/workspace/nstc-weekly/suspect-tag/`
Deploy folder in `lionelwenqin124-max/lionelwenqin124-max.github.io`, branch `main`, path `wanted/`.

Cache-bust query is `?v=2` on `style.css`, `data.js`, `packs/index.js`, and `game.js`.

---

## How the game loads assets

There are no loose `.webp` / `.mp3` fetches in production. Everything is packed as base64 JavaScript:

1. `packs/index.js` defines `window.PKV` (currently `2`) and `window.PK`, a map of pack key → list of `packs/*.js` files.
2. `game.js` `loadKey(key)` appends those script tags in order. Each file does `window.SA = window.SA || {}; SA["path"] = "data:..."` (and `+=` if a file is split across chunks of ≤ 440 000 characters).
3. `A(path)` returns `SA[path]`, a data URI. Images are created from it; audio is decoded through Web Audio.

Pack keys:

| Key | Contents |
|-----|----------|
| `common` | `img/bg.webp`, `img/p_*.webp` (tree, bus, bench, car, mail), all `sfx/*.mp3`, non-round voice lines in `audio/` (intro, ok, bad, win, over) |
| `rNN` | `audio/rNN.mp3` — the police-radio clue for that round only |
| `cNN` | `img/cNN_idle.webp`, `img/cNN_hit.webp`, `img/cNN_run.webp`, **`img/cNN_ko.webp`** |

`loadRound(i)` loads `r{i+1}` plus every `cNN` in that round, then decodes the clue audio and creates Image objects for idle, hit, run, and ko.

Rebuild packs after changing any image or audio:

```
cd /workspace/nstc-weekly/suspect-tag
python3 mkpacks.py 3    # bump the integer; it is written as window.PKV
```

Then bump `?v=N` in `game/index.html` to match.

Sprite / prop metrics live in `sprites.json` and `props.json`. `python3 mkdata.py` writes `game/data.js` as `window.GD = { chars, props, rounds }`. Each `GD.chars[cNN]` has `name`, `sex`, `hf` (height factor) and the clip objects `idle`, `hit`, `run`, `ko`.

---

## Character sprite clips

Sheet convention (all character clips):

- Format: lossless-alpha WebP, quality 70, 10 columns, row-major frames.
- Cell size is `clip.w` × `clip.h` pixels.
- `clip.n` = frame count, `clip.cols` = 10.
- `clip.ax`, `clip.ay` = foot anchor of the **first** frame, as 0–1 fractions of the cell. The game draws the clip so that point sits on the ground line `GY`.
- Draw scale in the game: `o.sc = U * char.hf / 300`. `U` is a screen unit (~43% of canvas height). Height factors: male tall 1.12 / avg 1.00 / short 0.86; female tall 1.05 / avg 0.94 / short 0.82.
- Source art is 3D-cartoon image-to-video, chroma-keyed with `key.py` / `key_ko.py` (YCrCb distance from the border-median background, soft alpha, speck removal, 3×3 erode, blur, despill). Green screen for most characters; magenta/pink for **c02, c12, c15** (they wear green).

### `idle` — looping wait / look-around

- File: `game/img/cNN_idle.webp`
- 5.0 s of video at 8 fps → **40 frames**
- Playback: `floor(t * 8) % n` (loops)
- Cell height is ~300 px for an “avg” figure (`TARGET_H`)

### `hit` — older hands-up flinch (wrong tag only)

- File: `game/img/cNN_hit.webp`
- 2.6 s at 8 fps → **21 frames**
- Playback: `min(n-1, floor(t * 10))` — plays once and holds the last frame
- Still used when the player tags the **wrong** person (paint hits them, they flinch with hands up). A correct tag no longer uses this clip.

### `run` — suspect escapes after a wrong tag

- File: `game/img/cNN_run.webp`
- 2.0 s at 8 fps → **16 frames**
- Playback: plays 0…n-1 once, then loops from frame 6. The sprite also translates at `2.4 U/s` in the facing direction (`o.flip` runs the other way).

### `ko` — play-dead fall (correct tag)  **new in v=2**

- Game file: `game/img/cNN_ko.webp`
- Canonical copies for later work: `game/assets/ko/cNN.webp` and `wanted/assets/ko/cNN.webp`
- Source video: `ko/vid/cNN_ko.mp4` and `game/assets/ko/cNN.mp4` (960×720, 24 fps, ~6.0 s, 4:3, chroma background, first frame = standing, last frame = lying down with eyes closed)
- Last-frame stills used to pin the video: `ko/last_aligned/cNN.jpg`
- Tight cutout of the final frame: `game/assets/ko/cNN_last.png` (and `wanted/assets/ko/cNN_last.png`)
- Processing: `python3 key_ko.py [c01 c02 …]`
- **44 frames** at 8 fps: 40 frames from the first 5.0 s of the video, plus 4 extra copies of the last frame so the hold is part of the sheet.
- Playback: `min(n-1, floor(t * (clip.fps || 8)))` — plays once (~5.4 s) and holds the lying-down frame, eyes closed.
- Extra clip fields (in `sprites.json`, `data.js`, and `assets/ko/manifest.json`):
  - `fps`: 8
  - `chy0`, `chy1`: body-center Y of the first / last frame (0–1 of the cell). The paint splat lerps from `chy0` to `chy1`.
  - `cx0`, `cx1`: body-center X, same idea.
  - `fh_src`: standing figure height in source pixels (used only while keying).
- The union cell is much wider than `idle` because it has to contain the lying body. `ax, ay` still come from the **standing** first-frame feet, so the character stays planted on `GY` as they fall.
- The game waits **4.2 s** after a correct tag before showing NEXT / RESULTS, so the class can see the fall.

Each of the 20 characters has a **different** KO style (see `ko/styles.json` or the manifest). All are cartoon and classroom-safe: no blood, no injuries, modest clothing, a kid-playing-dead feeling. The pink (or other colour) paint splat is drawn by `game.js`, not baked into the sprite.

| id | name | style id | title |
|----|------|----------|-------|
| c01 | Max | clutch_back | Clutch chest and fall backward |
| c02 | Ben | sit_slump | Sit down and slump to the side |
| c03 | Mia | slow_faint | Dramatic slow faint to the knees, then the ground |
| c04 | Zoe | spin_flop | Spin and flop onto her back |
| c05 | Leo | stiff_gentleman | Stiff gentleman backward fall |
| c06 | Amy | neat_sit_tip | Sit neatly, then tip over |
| c07 | Jake | stagger_sideways | Stagger and fall sideways |
| c08 | Lily | ballet_twirl | Ballet twirl and collapse |
| c09 | Sam | fold_crumple | Fold at the waist and crumple |
| c10 | Nina | ragdoll_back | Ragdoll flop backward |
| c11 | Tom | dizzy_circle | Dizzy circle stagger, then back with a kick |
| c12 | Ella | opera_swoon | Opera swoon onto her back |
| c13 | Ryan | sit_roll | Two steps back, sit, roll onto back |
| c14 | Kate | tree_tip | Sink to the knees, then tip like a tree |
| c15 | Dan | spin_prone | Clutch, spin, and flop onto his stomach |
| c16 | Ivy | starfish_drop | Straight down starfish play-dead drop |
| c17 | Mr. Wu | slow_nap | Slow easing down to a side nap |
| c18 | Rosa | dancer_sink | Hands to chest, small twirl, sink to the side |
| c19 | Ken | comic_slip | Comic slip, legs kick up, land on back |
| c20 | Jess | wobble_lean | One-leg wobble, slow lean, sleep on her side |

---

## Scene, audio, and data files

| Asset | Format | Notes |
|-------|--------|-------|
| `game/img/bg.webp` | WebP 1130×720 | City street, tiled / mirrored. Ground line in the game is `GY = H * 0.86`. |
| `game/img/p_{tree,bus,bench,car,mail}.webp` | WebP, keyed | Heights in `U`: tree 1.62, bus 1.42, bench 0.52, car 0.74, mail 0.66. A person “behind the car” is drawn first; the car is drawn on top. A person “in front of the tree” is drawn on top of the tree. |
| `game/sfx/*.mp3` | MPEG | `siren`, `radio`, `shot`, `splat`, `caught`, `escape`, `bgm`, plus `pop` and `cheer`. BGM is an `HTMLAudioElement` through a `GainNode` (level 0.05, ducks to 0.006 during voices). The top-right button mutes **only** the music. |
| `game/audio/r01.mp3` … `r20.mp3` | MPEG | Clue for that round. Odd rounds = Iris stand-in (`en-US-JennyNeural`), even rounds = Orion stand-in (`en-US-GuyNeural`), rate −15%, then ffmpeg `silenceremove`, highpass 180, lowpass 6500, `loudnorm`. |
| `game/audio/intro_iris.mp3`, `ok_iris.mp3`, `ok_orion.mp3` (“Got him!”), `okf_orion.mp3` (“Got her!”), `bad_iris.mp3`, `bad_orion.mp3`, `win_iris.mp3`, `over_orion.mp3` | MPEG | Same voices, rate −8%. These are placeholders, not real Iris/Orion recordings. |
| `game/data.js` | JS | `window.GD`. Rebuild with `python3 mkdata.py`. |
| `roster.py` | Python | The 20 characters and their visible clothes / appearance. Art must match this list exactly — clues depend on it. |
| `rounds.py` | Python | The 20 unique-match clues. Run it to re-check uniqueness. |

---

## KO asset folder (for the later code agent)

Use this folder rather than hunting through pack JS:

```
wanted/assets/ko/manifest.json     # full machine-readable description + per-character clip fields
wanted/assets/ko/styles.json       # style id, title, motion, last-pose prompt, chroma
wanted/assets/ko/cNN.webp          # 10-column sprite sheet, 44 frames
wanted/assets/ko/cNN_last.png      # tight RGBA cutout of the held last frame
wanted/assets/ko/cNN.mp4           # source image-to-video clip (if present on the box)

# Local (not all of these are in the Pages repo):
/workspace/nstc-weekly/suspect-tag/ko/vid/cNN_ko.mp4
/workspace/nstc-weekly/suspect-tag/ko/first/cNN.jpg          # padded standing first frame, 1600×1200
/workspace/nstc-weekly/suspect-tag/ko/last/cNN.jpg           # raw generated last frame
/workspace/nstc-weekly/suspect-tag/ko/last_aligned/cNN.jpg   # last frame scaled and ground-aligned
/workspace/nstc-weekly/suspect-tag/ko/out/                   # webp + last png + manifest
/workspace/nstc-weekly/suspect-tag/key_ko.py
/workspace/nstc-weekly/wanted_ko_contact_sheet.jpg           # all 20 final KO frames
```

`game/assets/ko/` on the box is a copy of the same webp / png / mp4 / manifest set.

---

## game.js contract for KO (already wired in v=2)

- `o.st = "ko"` is set only when the tagged person **is** the suspect (`resolve`).
- A wrong tag still sets `o.st = "hit"` (hands-up) and later starts the real suspect’s `run`.
- `frameOf` holds the last KO frame after the timeline ends.
- `drawSplat` lerps the splat toward `chy1` / `cx1` as the fall plays, so the paint stays on the body.
- The ground shadow widens after 1.6 s of a KO.
- `finish(4200)` delays the NEXT button on a correct tag; a miss still uses 1200 ms.

Things a later pass may still want: tighten splat tracking per frame, keep fallen bodies from overlapping neighbours (the lying sprite is wider than a standing slot), and swap the placeholder TTS for real Iris / Orion recordings.

Raw `.webp`, `.png`, and `.mp4` files are kept on the box (this push path only accepts text). Use:

- `/workspace/nstc-weekly/suspect-tag/game/assets/ko/` — webp sheets, last-frame PNGs, source MP4s, manifest, styles
- `/workspace/nstc-weekly/suspect-tag/ko/` — first/last stills, source videos, keying intermediates
- `wanted/packs/cNN_*.js` — the same `img/cNN_ko.webp` sheets, already packed for the live game
