# Not Dinner Yet — A Turkey Escape

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/beeholde/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/beeholde/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A complete turkey escape game for the [make.fun turkey-run-game-01 bounty](https://make.fun/bounty/turkey-run-game-01).
You are the turkey. The farmer wants Thanksgiving dinner; you want the forest.
Run east through the farmyard, the porch and garden, and the kitchen itself —
hide in hay bales, toss corn to throw the farmer off your trail, gobble-dash
past his carving knives, and slip between the oven blasts to the forest gate.

## Play

Open `game/index.html` in a desktop browser, or serve it locally:

```sh
node serve.ts
```

Then open http://localhost:8080. The game runs offline from its own files.

- WASD / arrow keys — move
- Shift — sprint (drains stamina)
- Space — gobble-dash
- Mouse click — toss a corn decoy
- P — pause, R — run again

## Hand-in

`node main.ts` copies `game/` and `screenshots/` to `/output` and writes the
dossier with the vendored make.fun library (`MAKEFUN_OUTPUT_DIR` stands in
for `/output` outside the grader).
