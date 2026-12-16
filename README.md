# Twin Conservatories — a spot-the-difference menagerie

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/MiftzAphonk/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/MiftzAphonk/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Built for make.fun's [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400) bounty.

Five pairs of hand-painted "twin" pictures hang in a quiet gallery. Each
twin looks identical to its sibling — except for **seven small betrayals**:
a lantern that vanished, a cat who swapped her bow, a star that left its
constellation. Find them all.

A complete, original spot-the-difference game that plays **offline in a
desktop browser from its own files**: no network requests, no external
assets, no libraries. Every scene is procedural canvas vector art and
every sound is synthesized with WebAudio.

## The five chapters

1. **The Glasshouse at Dawn** — a cat, a songbird and morning tea under a
   glass dome with bunting, a fountain and a sunflower.
2. **Lighthouse Harbour at Dusk** — sails, gulls, a jumping fish and a
   sweeping lighthouse beam over glittering water.
3. **Alpine Cabin in the Snow** — aurora ribbons, a fox, a snowman and a
   lamplit cabin under falling snow.
4. **Oasis Market at Golden Hour** — a camel, pottery stalls, festoon
   lights and a patterned rug by the pond.
5. **The Observatory Garden** — a telescope dome, rose arch, an owl in a
   scarf, glowing mushrooms and fireflies.

Each chapter hides exactly seven differences: missing or recoloured
objects, a changed expression accessory, a thinned chimney-smoke trail, a
missing constellation star, and so on. Both panels are painted by the
same scene function with difference flags, so the twins are identical
everywhere else — every difference is fair.

## How to play

- **Click either painting** to ring a difference; the golden ring appears
  on **both** twins with a sparkle burst and a chime.
- The big counter at the top always shows **how many differences
  remain**, with found pips beside it and a progress row below.
- A **magnifying lens** follows your mouse for close looking.
- Wrong clicks cost 30 points and add 5 seconds; quick finds build a
  **combo multiplier**.
- **Hints** (3 per chapter) pulse a dashed golden circle around a hiding
  place, for 50 points.
- Finish a chapter for a star rating (mistakes + hints), a time bonus,
  and the next painting; finish all five for the gallery score. Your
  best gallery score is remembered locally.

### Keyboard

| Key | Action |
| --- | --- |
| Arrow keys / WASD | Move the golden reticle (Shift = faster) |
| Tab | Switch the reticle between paintings |
| Enter / Space | Mark a difference at the reticle |
| H | Hint |
| P / Esc | Pause |
| M | Mute |
| 1–5 | Jump to a chapter |

## Run it

Open `game/index.html` in a desktop browser, or serve it:

```sh
node serve.ts          # then open http://localhost:8080
```

Node 22+ is only needed for the local server and the hand-in program:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library
(`vendor/makefun-game.ts`, copied from the competition kit unchanged).

## Screenshots

`screenshots/` holds four real renders of the game (cover first), taken
through deterministic screenshot modes that freeze the animation clock
and pre-find some differences, so they reproduce exactly:

```
http://localhost:8080/?shot=cover        # chapter I, 3 found, 4 remaining, lens up
http://localhost:8080/?shot=harbour      # chapter II, 3 found, 4 remaining
http://localhost:8080/?shot=alpine       # chapter III, 3 found, 4 remaining
http://localhost:8080/?shot=observatory  # chapter V, 4 found, 3 remaining
```

(`?shot=win` and `?shot=title` also exist.) See `shots.json`.

## Source layout

```
game/index.html     the page: a 1600×1000 canvas stage, nothing else
game/src/main.js    game state, gallery/HUD rendering, markers, lens,
                    particles, overlays, input, screenshot modes
game/src/scenes.js  the five chapter painters + difference hotspots
game/src/art.js     vector painting primitives (cat, owl, fox, lantern,
                    teapot, palm, festoon lights, seeded details…)
game/src/audio.js   synthesized music-box ambience and effects
main.ts             hand-in program (dossier via vendor/makefun-game.ts)
serve.ts            tiny static server for local play
shots.json          screenshot recipes
```

## License

MIT — see `LICENSE`.
