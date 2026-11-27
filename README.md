[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/suchonamehzabin8-maker/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/suchonamehzabin8-maker/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Turkey Run

A turkey is on the run from Thanksgiving dinner. The farmer is right behind
him, the oven is hot, and the carving knife is swinging — help him escape
the farmyard.

## How to play

Open `game/index.html` in a desktop browser (or serve the folder with
`node serve.ts` and open http://localhost:8080). No network needed.

- **Space / ↑ / W / click** — jump
- **↓ / S** — slide (duck under the swinging knife)
- **P** — pause, **M** — mute

Jump the hay bales and fences, clear the oven, time your slide under the
carving knife, and wade through the mud as fast as you can. Eat corn cobs
to push the farmer back — every stumble lets him gain on you. Lose all three
lives, or let him close the gap, and you're caught. Reach **800 m** and the
turkey is free.

- Score: distance in metres + 25 per corn cob, +1000 for escaping
- HUD: score, distance, corn, lives, and the farmer-gap bar at the bottom

## How it is built

Plain 2D canvas, no libraries: `game/src/world.js` is the pure game logic
(fixed 1/60 s steps, seeded random), `game/src/render.js` draws the
farmyard, `game/src/input.js` reads keyboard and pointer, `game/src/audio.js`
synthesizes every sound with WebAudio, and `game/src/shots.js` stages the
screenshots with an autopilot that plays the real rules. `main.ts` (Node 22)
copies `game/` and `screenshots/` to the output directory and writes
`dossier.json`.
