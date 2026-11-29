// Screenshot scenes behind ?shot=title|cover|farm|end. Each one places the
// real game in a real moment — a kitchen boss fight with a rescued
// follower, an oven blasting, a sabotaged valve venting steam and a knife
// already past the bird; a farmyard rescue beside a golden relic; the
// escaped squad at the forest gate — then steps the true simulation
// forward, so every frame is the game's own render and the same seed
// always gives the same picture.

import { MOOD_CHASE, MOOD_SEARCH } from './farmer.js';
import { SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

export function shotFromLocation() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return null;
  return { name: shot, seed: Number(params.get('seed') || 7) };
}

function settle(state, stepPlay, seconds) {
  state.screen = SCREEN_PLAY;
  const steps = Math.floor(seconds * 120);
  for (let i = 0; i < steps; i += 1) stepPlay(state, 1 / 120);
  state.screen = SCREEN_PLAY;
  state.turkey.lives = Math.max(3, state.turkey.lives);
  state.frozen = true;
}

export function applyShotScene(state, shot, stepPlay) {
  if (shot.name === 'title') {
    state.screen = SCREEN_TITLE;
    state.time = 2;
    return;
  }
  if (shot.name === 'cover') {
    // Stage 4, the kitchen boss fight: the boss farmer closed in and took
    // a kick (health bar at 66), the rescued follower trails the leader, a
    // thrown knife has just missed high, the south oven is sabotaged and
    // venting steam, the north oven blasts ahead, the second cage waits
    // by the gate, and the forest gate stands at the right edge.
    state.turkey.x = 3180;
    state.turkey.y = 470;
    state.turkey.facing = 0;
    state.turkey.cornHeld = 4;
    state.turkey.stamina = 82;
    state.turkey.kickLeft = 0.24;
    state.turkey.kickCooldownLeft = 0.7;
    state.farmer.x = 3030;
    state.farmer.y = 480;
    state.farmer.mood = MOOD_CHASE;
    state.farmer.facing = 0.08;
    state.farmer.seenLeft = 2.4;
    state.farmer.stunLeft = 1.1;
    state.farmer.lastSeenX = state.turkey.x;
    state.farmer.lastSeenY = state.turkey.y;
    state.scoring.score = 1640;
    state.scoring.cornCount = 13;
    state.scoring.pardon = 72;
    state.zonesCrossed = new Set(['The Farmyard', 'The Porch', 'Garden Night', 'The Kitchen']);
    state.zoneName = 'The Kitchen';
    settle(state, stepPlay, 0.2);
    state.farmer.mood = MOOD_CHASE;
    state.farmer.alert = 1;
    state.farmer.stunLeft = 1.1;
    state.farmer.stepPhase = 2.2;
    state.farmer.boss = true;
    state.farmer.bossHp = 66;
    state.farmer.bossDown = false;
    state.turkey.moving = true;
    state.turkey.sprinting = true;
    state.turkey.stepPhase = 3;
    state.turkey.kickLeft = 0.24;
    state.turkey.hurtLeft = 0;
    state.turkey.lives = 3;
    state.scoring.score = 1640;
    state.scoring.pardon = 72;
    state.scoring.rescued = 1;
    state.scoring.relicCount = 3;
    state.world.cages[0].freed = true;
    state.world.relics[0].taken = true;
    state.world.relics[1].taken = true;
    state.world.relics[2].taken = true;
    state.followers = [{
      x: 3090, y: 548, facing: 0.2, moving: true, stepPhase: 2,
      hidden: false, hurtLeft: 0, dashLeft: 0, kickLeft: 0,
    }];
    state.scoring.floaters = [];
    for (const oven of state.world.ovens) {
      oven.blasting = false;
      oven.warning = false;
      oven.sabotagedLeft = 0;
    }
    state.world.ovens[1].sabotagedLeft = 4.8;
    state.world.ovens[1].phase = 0;
    state.world.ovens[2].blasting = true;
    state.world.ovens[2].phase = 2.5;
    state.knives.push({ x: state.turkey.x + 86, y: state.turkey.y - 70, vx: 520, vy: -40, spin: 0.8, nearMissed: true });
    state.scoring.floaters.push({ x: state.turkey.x + 20, y: state.turkey.y - 96, text: 'SPOTTED!', left: 1.1 });
    state.scoring.floaters.push({ x: state.turkey.x + 160, y: state.turkey.y - 122, text: 'Near miss +15', left: 0.9 });
    return;
  }
  if (shot.name === 'farm') {
    // Stage 1, the rescue: the cage stands open and freed, its turkey
    // falls in behind the leader, a golden relic glows ahead, and the
    // farmer searches the tossed corn decoy behind them.
    state.turkey.x = 700;
    state.turkey.y = 360;
    state.turkey.facing = 0;
    state.turkey.cornHeld = 3;
    state.turkey.stamina = 76;
    state.farmer.x = 470;
    state.farmer.y = 470;
    state.farmer.mood = MOOD_SEARCH;
    state.farmer.facing = 2.8;
    state.farmer.searchLeft = 3;
    state.farmer.lastSeenX = 520;
    state.farmer.lastSeenY = 470;
    state.farmer.decoyX = 520;
    state.farmer.decoyY = 470;
    state.decoys.push({ x: 520, y: 470, left: 2.2 });
    state.scoring.score = 512;
    state.scoring.cornCount = 5;
    state.scoring.pardon = 34;
    settle(state, stepPlay, 0.2);
    state.farmer.x = 470;
    state.farmer.y = 470;
    state.farmer.mood = MOOD_SEARCH;
    state.farmer.alert = 0.55;
    state.farmer.facing = 2.8;
    state.farmer.stepPhase = 1.4;
    state.turkey.x = 700;
    state.turkey.y = 360;
    state.turkey.moving = true;
    state.turkey.dashLeft = 0.14;
    state.turkey.stepPhase = 2;
    state.turkey.lives = 3;
    state.turkey.cornHeld = 3;
    state.scoring.score = 512;
    state.scoring.pardon = 34;
    state.scoring.rescued = 1;
    state.scoring.relicCount = 1;
    state.world.cages[0].freed = true;
    state.world.relics[1].taken = true;
    state.followers = [{
      x: 585, y: 262, facing: 0.4, moving: true, stepPhase: 1.5,
      hidden: false, hurtLeft: 0, dashLeft: 0, kickLeft: 0,
    }];
    state.scoring.floaters = [];
    state.scoring.floaters.push({ x: state.farmer.x, y: state.farmer.y - 150, text: 'DISTRACTED!', left: 1.1 });
    state.scoring.floaters.push({ x: 635, y: 232, text: 'RESCUED! +150', left: 1.2 });
    return;
  }
  if (shot.name === 'end') {
    state.turkey.x = 3500;
    state.turkey.y = 360;
    state.turkey.facing = 0;
    state.turkey.cornHeld = 2;
    state.turkey.lives = 3;
    state.farmer.x = 2940;
    state.farmer.y = 300;
    state.farmer.mood = MOOD_SEARCH;
    state.farmer.facing = -0.4;
    state.farmer.boss = false;
    state.scoring.score = 2240;
    state.scoring.cornCount = 17;
    state.scoring.pardon = 100;
    state.scoring.pardonAwarded = true;
    state.scoring.rescued = 2;
    state.scoring.relicCount = 5;
    state.world.cages[0].freed = true;
    state.world.cages[1].freed = true;
    state.followers = [
      { x: 3405, y: 400, facing: 0.2, moving: true, stepPhase: 1, hidden: false, hurtLeft: 0, dashLeft: 0, kickLeft: 0 },
      { x: 3330, y: 330, facing: 0.1, moving: true, stepPhase: 2, hidden: false, hurtLeft: 0, dashLeft: 0, kickLeft: 0 },
    ];
    state.best = 2240;
    state.zoneName = 'Forest Gate';
    state.time = 3;
    state.screen = SCREEN_ESCAPED;
    return;
  }
  state.screen = SCREEN_PLAY;
}
