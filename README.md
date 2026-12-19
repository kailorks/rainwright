# Rainwright

[![make.fun: best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/kailorks/rainwright/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/kailorks/rainwright/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

**You don't carry the mail. You carry the rain.**

A flight game about cloud seeding. Find a cloud upwind of a dying field, circle its updraft at the right speed and bank, sow it with flares, and open it when the wind will carry the rain onto the crop. The land under the rain turns green and stays green.

![Sowing a hail tower while the last one rains over Long Acre](screenshots/1-hailbreakers-sow-the-tower-or-land-on-fumes.jpg)

## Play

```sh
node serve.ts      # then open http://localhost:8080 in desktop Chrome
```

| Key | Does |
| --- | --- |
| W / S, A / D | nose down / up, bank left / right |
| Shift or E / Z, or the wheel | throttle up / down |
| Space or click | light a flare |
| Q | swap silver and salt |
| X | open a full cloud |
| F / V, B, T | flaps, wheel brakes, de-ice boots |
| 1 / 2 | answer an in-flight decision |
| C, M, P | cockpit view, mouse flying, pause |

## How it flies

- **Throttle and turn discipline are the game.** A flare burns for seven seconds. How much of it reaches the cloud depends on speed, bank, distance from the updraft and height under the base, all shown live.
- **The wind aims the rain.** The blue lane on the ground and the map shows where the rain would fall if you opened the cloud now. The cloud keeps drifting while you decide.
- **Greed makes hail.** Sow past the red mark and the cloud drops stones on the crop and on you.
- **Fuel, heat, ice and damage by part.** A hurt wing pulls, a hot engine fades, iced wings stall early, flaps can jam. Seven kinds of decision card put a price on pressing on.
- **Every landing is read line by line**: sink, centreline, touchdown point, speed and wings. The debrief draws the whole flight and the land before and after.

12 sorties in 31 legs over 3 basins, 3 aircraft, 5 kinds of cloud, 12 refits, 20 feats, and a daily sortie that is the same for everyone. The jobs differ: water crops, lift fog off a runway, fill a reservoir, break hail towers, drown a wildfire, lay snow, keep a wedding dry, glide home dead-stick.

## How it is built

Plain ES modules under `game/src`, one job per file, drawn with a vendored [three.js](https://threejs.org) (MIT). Terrain, clouds, aircraft, instruments, portraits and sound are all made in code. Fonts are Young Serif and Sofia Sans (SIL Open Font License). Nothing is fetched at run time.

```sh
node tools/fly-the-season.mjs all bellwether   # a bot flies every sortie with a player's controls
node tools/playtest.mjs                        # real clicks and keys in headless Chrome
node tools/photograph.mjs                      # the screenshots, from shots.json
```

The photographs are scenes the game itself renders at `?shot=`. The bot flies to the moment; the cover scene also sets the fuel low and has the third tower already raining.
