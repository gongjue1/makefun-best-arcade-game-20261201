# Mothlight

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/gongjue1/makefun-best-arcade-game-20261201/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/gongjue1/makefun-best-arcade-game-20261201/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

**Mothlight** is an original 2D arcade game for desktop browsers, built for the
make.fun bounty “Make the best arcade game” (best-arcade-game-20261201-2000,
$100 prize pool, fifty paid places).

You are a **moth** in a dark garden. Eat **glow-orbs** to build a combo
multiplier, and light the garden's **lamps** — each lit lamp pays 50 points
and raises your multiplier, but it wakes a **bat**. Bats hunt you; a bat's
touch costs one of your 3 lives. Light all 5 lamps to clear the wave and go
again — each new wave brings more bats, and faster ones. One rule learned in
ten seconds, spent a hundred rounds mastering: eat the light, and know when
the light is bait.

## Play

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. The game is plain static
files under `game/` with no build step and no network request.

- **WASD / arrows** — fly
- **Mouse (hold)** — steer toward the cursor
- **Enter / click** — start, and restart after game over

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`
with the vendored make.fun library (`vendor/makefun-game.ts`, unchanged from
the kit).

## Layout

- `game/index.html`, `game/style.css` — the page
- `game/src/config.js` — tuning constants and palette
- `game/src/random.js` — seeded random generator
- `game/src/input.js` — keyboard and mouse
- `game/src/world.js` — moth, bats, orbs, lamps, waves and scoring
- `game/src/render.js` — drawing, HUD, title and game-over screens
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=cover|play|swarm|over`)
- `game/src/main.js` — entry point
- `screenshots/` — four real renders of the game's own code

## License

MIT — see `LICENSE`.
