# Twinlight Harbor

![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/meiqu202601-bit/makefun-twinlight-harbor/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/meiqu202601-bit/makefun-twinlight-harbor/reward.svg)

**Bounty:** [Make the best spot the difference game on make.fun](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Twinlight Harbor is an illustrated spot-the-difference game with three hand-drawn Canvas scenes: **Harbor at Dawn** (8 differences), **Forest Camp at Dusk** (9), and **Night Market** (10). Find each difference in either picture, use limited hints, and race the timer for a higher score. Each scene has its own timer, score, and mistake penalties. All artwork is drawn with Canvas 2D shapes and gradients; sound is synthesized with WebAudio. No external assets or network access are required.

## Run locally

From the repository root, start the static game server:

```sh
node serve.ts
```

Open [http://localhost:8080](http://localhost:8080) in a desktop browser.

## Keyboard controls

- **H** — use a hint
- **R** — restart the current scene
- **Esc** — return to the menu
- **1 / 2 / 3** — start a scene from the menu
- **M** — mute or unmute sound
