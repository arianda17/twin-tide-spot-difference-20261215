# Twin Tide — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/arianda17/twin-tide-spot-difference-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/arianda17/twin-tide-spot-difference-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A coastal picture-book tour of four hand-drawn procedural scenes — **Harbor at
Dawn**, **Market Morning**, **Mountain Village** and **Night Festival**. Each
scene is drawn twice, side by side, and the right picture hides a handful of
seeded differences: an element removed, a colour changed, an element added,
a size changed, a pattern swapped. Find every difference to move on.

Every scene is painted on canvas at runtime — layered gradients, texture
speckle, soft shadows and dozens of small props per panel — and every sound
is generated with WebAudio. No images, fonts or libraries are loaded; the
game runs fully offline.

## How to play

- **Click / tap** a spot in either picture where you see a difference. A
  gold ring marks the spot on both pictures, the counter counts down, and
  you earn points (faster finds score more).
- A wrong guess costs points and adds a mistake; three mistakes in a row
  briefly locks clicking ("Careful!").
- You get **3 hints per level** (`H` key or the 💡 button) — one unfound
  difference pulses with a soft halo for 2 seconds.
- Finish a level to earn 1–3 stars based on time, mistakes and hints used.
  After the fourth scene you'll see your total score and time, and can play
  again with fresh seeds.
- The level strip (1–4) lets you replay any unlocked level. Difficulty
  rises: 5, 6, 7, 7 differences per level.

### Controls

| Input | Action |
| --- | --- |
| Mouse click / tap | Mark at that spot |
| `H` | Hint |
| `R` | Restart level |
| `N` | Next level (when the results panel is up) |
| Arrow keys | Move a crosshair on the left picture |
| `Enter` / `Space` | Mark at the crosshair |
| `M` | Toggle sound |

## Run it locally

Serve the `game/` folder with any static server, e.g. the bundled one:

```
node serve.ts   # http://localhost:8080
```

To produce the submission bundle (copies `game/` + `screenshots/` and writes
`dossier.json`):

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are rendered from the real game via deterministic shot modes
(`?shot=harbor`, `?shot=market`, `?shot=village`, `?shot=festival`).
