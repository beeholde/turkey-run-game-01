# Pardon Squad — No Turkey Left Behind

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/beeholde/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/beeholde/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A complete turkey escape game for the [make.fun turkey-run-game-01 bounty](https://make.fun/bounty/turkey-run-game-01).
You are the turkey. The farmer wants Thanksgiving dinner; you want a pardon
and the forest — and no turkey left behind. Run east through five stages:
the farmyard, the porch, the garden at night under your lantern, the kitchen
where the farmer fights as a boss, and the forest gate. Free two caged
flock-mates so the squad follows you, collect six golden corn relics, hide
in hay bales, toss corn to throw the farmer off your trail, gobble-dash past
his carving knives, kick him stunned when he closes in (three kicks put the
boss down), and sabotage oven valves to hold back the heat blasts. Brave
actions fill the pardon meter; a full pardon stuns the farmer where he stands.

## Play

Open `game/index.html` in a desktop browser, or serve it locally:

```sh
node serve.ts
```

Then open http://localhost:8080. The game runs offline from its own files.

- WASD / arrow keys — move
- Shift — sprint (drains stamina)
- Space — gobble-dash
- F — kick the farmer when he is close (stuns him, cancels his knife throw)
- E — sabotage the nearest oven valve (holds back its heat blast)
- Mouse click — toss a corn decoy
- P — pause, R — run again

## Hand-in

`node main.ts` copies `game/` and `screenshots/` to `/output` and writes the
dossier with the vendored make.fun library (`MAKEFUN_OUTPUT_DIR` stands in
for `/output` outside the grader).
