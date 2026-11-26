# Ridge Rings Flight

[![make.fun · best-flight-game-20261126-0057](https://make.fun/badge/best-flight-game-20261126-0057.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![rank](https://make.fun/badge/best-flight-game-20261126-0057/J17-s/flight-game-entry/rank.svg)](https://make.fun/bounty/best-flight-game-20261126-0057/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![reward](https://make.fun/badge/best-flight-game-20261126-0057/J17-s/flight-game-entry/reward.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)

A chase-view flight game that runs offline in a desktop browser. Fly over a green ridge valley, pass through nine glowing rings, keep an eye on fuel and the lit instruments, then slow down and land on the runway at the far end of the course.

Competition: https://make.fun/bounty/best-flight-game-20261126-0057 and https://make.fun/c/best-flight-game-20261126-0057

## How to play

- Click the game, or press Enter, to take off.
- W and S change the throttle. Space gives a short boost.
- Arrow keys steer and climb or descend. A and D also turn.
- Moving the mouse steers gently, so keyboard and mouse can be mixed.
- Passing a ring scores points and returns a little fuel.
- Land on the runway below 58 speed units to finish. Hitting the ground anywhere else, running out of time, or leaving the valley ends the flight.
- Press R to fly again.

The HUD shows altitude, speed, heading and fuel at all times, along with score, rings and time. A round artificial horizon instrument sits at the bottom centre of the screen.

## Run it locally

Serve the `game/` folder with any static file server and open `index.html` in desktop Chrome. No network request is needed and no build step is required.

To prepare the submission output:

```sh
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` into `out/` and writes `out/dossier.json`.

## Layout

- `main.ts` prepares the output and builds the dossier.
- `game/index.html` is the page the browser opens.
- `game/src/flight.js` holds the flight model, scoring and landing rules.
- `game/src/render.js` draws the terrain, rings, runway, aircraft and HUD.
- `game/src/world.js`, `game/src/input.js`, `game/src/audio.js` and `game/src/config.js` each handle one part of the game.
