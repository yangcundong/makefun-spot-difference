# makefun-spot-difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yangcundong/makefun-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yangcundong/makefun-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twin Lanterns** — a spot-the-difference game of six hand-painted postcards
(harbor, market, garden tea party, alpine cabin, night fair, library nook),
each printed twice but never quite the same. Find 5–8 differences per card
before the lantern clock runs out: streaks build combo points, wrong clicks
cost 6 seconds, three hints per card, stars and unlocks carry between visits.
All art and sound are procedural — canvas painting and a WebAudio synth, no
assets, no network.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or hand the entry in exactly as the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Controls: click/tap either picture, or arrow keys + Enter. `H` hint,
`P` pause, `M` mute.

---

<sub>Entered on [make.fun](https://make.fun/?ref=jjjtrhgb&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
