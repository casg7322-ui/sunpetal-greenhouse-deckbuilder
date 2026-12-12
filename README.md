# SUNPETAL GREENHOUSE — prune the pests, melt the Frost King

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/casg7322-ui/sunpetal-greenhouse-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/casg7322-ui/sunpetal-greenhouse-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

An entry for the [make.fun best roguelike deckbuilder game bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600):
a complete, bright daylight roguelike deckbuilder that runs in a desktop
browser from its own static files — no network, no build step, no assets.
Every pest, card, sound and sunbeam is drawn or synthesised in code.

Winter is invading the glasshouse. You are the gardener. Climb **12 terraces**
of branching rooms, grow a deck of garden cards, spend **☀ Sunlight** each
turn, read the pests' **intent badges** before they bite, and melt
**THE FROST KING ♛** at the top — or become compost.

## How to play

- **Pick a gardener** — MARIGOLD the Pruner (balanced shears) or SORREL the
  Poisoner (nettles and foxglove) — then **START RUN**.
- **Map:** click a glowing room. ⚔ battles, ★ elites, 💧 watering rests
  (heal or upgrade a card), ? events, ✿ pollen shop, ◆ relic seeds, and the
  ♛ Frost King on Terrace 12. Every path ends at the boss.
- **Combat:** you draw 5 cards and get ☀ 3 Sunlight per turn. Click a card
  (or press **1–9**), then click a pest if it needs a target. **Space/E**
  ends the turn; pests then act on the intent shown above their heads
  (⚔ damage, 🛡 block, ▲ buff, ☁ debuff).
- **Status:** ☠ Poison ticks each pest turn, ◎ Vulnerable takes +50% damage,
  ◌ Weak deals −25%, ⚔ Strength adds to every hit. Block lasts one turn.
- **Grow:** after each battle choose 1 of 3 cards (or skip). Elites and
  treasure rooms grant relic seeds; Pollen buys cards, relics and card
  removal at the shop. Rests heal 30% or upgrade a card to its **+** form.
- **Keys:** 1–9 play card · Space/E end turn · D deck · H help · M mute ·
  Esc cancel/close. Runs are seeded — the seed is shown on the title and
  end screens, and `?seed=anything` replays the same greenhouse.

## What is in it

- **12-terrace branching map** (2–3 rooms per terrace, ~31 rooms) with
  battles, elites, rests, events, shop, treasure and a boss finale.
- **30 original cards** — attacks, skills and powers: multi-hit thorns,
  AoE rake sweeps, poison brews, block, draw, Sunlight gain, healing,
  exhausts and rares like Melon Drop and Solar Flare. Every card upgrades.
- **9 pests + boss**, each with its own drawn art and move pattern: Aphid
  Knight, Snail Tank, Crow Bandit, Beetle Bully, Caterpillar, Wasp Lancer,
  Mole Miner, Slug Baron, Moth Oracle — and THE FROST KING.
- **8 relic seeds**, 2 playable gardeners with different starter decks,
  Pollen economy, card removal, random events, victory/defeat screens with
  run stats and score, help + deck overlays, WebAudio synth sounds.
- **Deterministic engine** (`game/src/engine.js`, no DOM): the same code
  powers the browser game and a greedy autopilot used to balance it — the
  autopilot wins 24 of 40 seeded runs across both gardeners, so a careful
  human run is very winnable and a careless one still becomes compost.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `game/index.html`.
Screenshot staging: `?shot=title|combat|map|reward|win`.

Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies
`game/` + `screenshots/` to the output directory and writes `dossier.json`.

Built for make.fun — join via my referral: https://make.fun/r/e0ar5hn0
