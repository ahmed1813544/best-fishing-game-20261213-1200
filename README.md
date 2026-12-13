[![Make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![Rank](https://make.fun/badge/best-fishing-game-20261213-1200/ahmed1813544/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![Reward](https://make.fun/badge/best-fishing-game-20261213-1200/ahmed1813544/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

# Golden Hour Angler

A complete 2D fishing game for the [make.fun best fishing game bounty](https://make.fun/bounty/best-fishing-game-20261213-1200). Cast a line at golden hour, read the bobber, hook the bite, and play the fish on the line — then sell the day's catch at the tackle shop and buy better rods and bait.

## How to play

- **Cast** — click the water (or press Space). Longer casts reach deeper water, where the bigger fish live.
- **Wait for the bite** — fish shadows cruise under the surface. When the bobber plunges and the `!` pops up, click or press Space within the window to hook.
- **Fight the fish** — hold the mouse or Space to reel. Watch the tension meter: reel while the fish rests, ease off while it runs, or the line snaps. Tire it out to land it.
- **Keep the catch** — every catch is counted in the day's log with its species, weight and value.
- **Sell & upgrade** — press `B` for the tackle shop: sell the creel, buy a Carbon or Titan rod for longer casts and stronger line, and pick bait that tempts different species.
- **Spots & times matter** — Reed Bank, Deep Hole and Old Pier hold different fish, and the species change from dawn to dusk. A full day runs about three and a half minutes, ending in a summary of what the day was worth.

## Controls

| Input | Action |
|---|---|
| Click water / Space | Cast, hook on the bite |
| Hold mouse / Space | Reel during a fight |
| `B` | Tackle shop |
| `1` / `2` / `3` | Change fishing spot |
| `M` | Mute |
| `Esc` | Close overlays |

## Running it

```sh
node serve.ts   # then open http://localhost:8080 in desktop Chrome
```

The game is plain static files under `game/` — no build step, no network requests, all art drawn in code and all sound synthesised with WebAudio.

## Layout

- `game/index.html` — the page and canvas
- `game/src/main.js` — boot and main loop
- `game/src/config.js` — species, spots, rods, bait, times of day
- `game/src/state.js` — days, coins, creel, day log, shop economy
- `game/src/fish.js` — what bites, how it fights, landing and losing it
- `game/src/render.js` — sky, lake, pier, angler, line, fish and screens
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesised splashes, reel clicks and jingles
- `game/src/shots.js` — `?shot=` staging for the maker's screenshots
- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT — see [LICENSE](LICENSE).
