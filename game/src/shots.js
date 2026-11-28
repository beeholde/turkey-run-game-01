// Screenshot scenes behind ?shot=title|cover|farm|end. Each one places the
// real game in a real moment — a kitchen kick with an oven blasting, a
// sabotaged valve venting steam and a knife already past the bird; a
// farmyard decoy search; the escaped turkey at the forest gate — then
// steps the true simulation forward, so every frame is the game's own
// render and the same seed always gives the same picture.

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
    // Stage 3, mid-kitchen: the farmer spotted the bird and closed in, the
    // turkey kicked him stunned, a thrown knife has just missed high, the
    // south oven is sabotaged and venting steam, the north oven blasts
    // ahead, and the forest gate waits at the right edge.
    state.turkey.x = 3180;
    state.turkey.y = 455;
    state.turkey.facing = 0;
    state.turkey.cornHeld = 4;
    state.turkey.stamina = 82;
    state.turkey.kickLeft = 0.24;
    state.turkey.kickCooldownLeft = 0.7;
    state.farmer.x = 3040;
    state.farmer.y = 430;
    state.farmer.mood = MOOD_CHASE;
    state.farmer.facing = 0.08;
    state.farmer.seenLeft = 2.4;
    state.farmer.stunLeft = 1.6;
    state.farmer.lastSeenX = state.turkey.x;
    state.farmer.lastSeenY = state.turkey.y;
    state.scoring.score = 1240;
    state.scoring.cornCount = 13;
    state.scoring.pardon = 68;
    state.zonesCrossed = new Set(['The Farmyard', 'Porch & Garden', 'The Kitchen']);
    state.zoneName = 'The Kitchen';
    settle(state, stepPlay, 0.2);
    state.farmer.mood = MOOD_CHASE;
    state.farmer.alert = 1;
    state.farmer.stunLeft = 1.6;
    state.farmer.stepPhase = 2.2;
    state.turkey.moving = true;
    state.turkey.sprinting = true;
    state.turkey.stepPhase = 3;
    state.turkey.kickLeft = 0.24;
    state.turkey.lives = 3;
    state.scoring.score = 1240;
    state.scoring.pardon = 68;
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
    state.scoring.floaters.push({ x: state.farmer.x, y: state.farmer.y - 158, text: 'KICKED! STUNNED +40', left: 1.2 });
    state.scoring.floaters.push({ x: state.turkey.x + 20, y: state.turkey.y - 86, text: 'SPOTTED!', left: 1.1 });
    state.scoring.floaters.push({ x: state.turkey.x + 160, y: state.turkey.y - 112, text: 'Near miss +15', left: 0.9 });
    return;
  }
  if (shot.name === 'farm') {
    // Stage 1, the farmyard decoy: the farmer is searching the tossed corn
    // while the turkey gobble-dashes east past the hay bales.
    state.turkey.x = 880;
    state.turkey.y = 405;
    state.turkey.facing = 0;
    state.turkey.cornHeld = 3;
    state.turkey.stamina = 76;
    state.farmer.x = 650;
    state.farmer.y = 385;
    state.farmer.mood = MOOD_SEARCH;
    state.farmer.facing = 2.8;
    state.farmer.searchLeft = 3;
    state.farmer.lastSeenX = 520;
    state.farmer.lastSeenY = 430;
    state.farmer.decoyX = 520;
    state.farmer.decoyY = 430;
    state.decoys.push({ x: 520, y: 430, left: 2.2 });
    state.scoring.score = 356;
    state.scoring.cornCount = 5;
    state.scoring.pardon = 24;
    settle(state, stepPlay, 0.2);
    state.farmer.x = 650;
    state.farmer.y = 385;
    state.farmer.mood = MOOD_SEARCH;
    state.farmer.alert = 0.55;
    state.farmer.facing = 2.8;
    state.farmer.stepPhase = 1.4;
    state.turkey.x = 880;
    state.turkey.y = 405;
    state.turkey.moving = true;
    state.turkey.dashLeft = 0.14;
    state.turkey.stepPhase = 2;
    state.turkey.lives = 3;
    state.turkey.cornHeld = 3;
    state.scoring.score = 356;
    state.scoring.pardon = 24;
    state.scoring.floaters = [];
    state.scoring.floaters.push({ x: state.farmer.x, y: state.farmer.y - 150, text: 'DISTRACTED!', left: 1.1 });
    state.scoring.floaters.push({ x: state.turkey.x, y: state.turkey.y - 88, text: 'GOBBLE-DASH!', left: 1.1 });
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
    state.scoring.score = 1680;
    state.scoring.cornCount = 17;
    state.scoring.pardon = 100;
    state.scoring.pardonAwarded = true;
    state.best = 1680;
    state.zoneName = 'The Kitchen';
    state.time = 3;
    state.screen = SCREEN_ESCAPED;
    return;
  }
  state.screen = SCREEN_PLAY;
}
