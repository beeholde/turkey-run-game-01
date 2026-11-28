// Screenshot scenes behind ?shot=title|cover|farm|end. Each one places the
// real game in a real moment — a kitchen chase with an oven blasting and a
// knife in flight, a farmyard sprint with the farmer winding up a throw —
// then steps the true simulation forward, so every frame is the game's own
// render and the same seed always gives the same picture. Compositions keep
// the turkey, the farmer, the danger and the HUD large in frame.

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
    // Stage 3, mid-kitchen: the turkey sprinting past a blasting oven, the
    // farmer chasing with a knife already thrown, the stage sign behind.
    state.turkey.x = 2900;
    state.turkey.y = 410;
    state.turkey.facing = 0;
    state.turkey.cornHeld = 4;
    state.farmer.x = 2670;
    state.farmer.y = 385;
    state.farmer.mood = MOOD_CHASE;
    state.farmer.facing = 0.1;
    state.farmer.seenLeft = 2.4;
    state.scoring.score = 890;
    state.scoring.cornCount = 11;
    state.zonesCrossed = new Set(['The Farmyard', 'Porch & Garden', 'The Kitchen']);
    state.zoneName = 'The Kitchen';
    settle(state, stepPlay, 0.25);
    state.farmer.mood = MOOD_CHASE;
    state.farmer.alert = 1;
    state.turkey.moving = true;
    state.turkey.sprinting = true;
    state.turkey.stepPhase = 3;
    state.turkey.lives = 3;
    state.scoring.score = 890;
    for (const oven of state.world.ovens) {
      oven.blasting = false;
      oven.warning = false;
    }
    state.world.ovens[2].blasting = true;
    state.world.ovens[1].warning = true;
    state.knives.push({ x: state.turkey.x - 78, y: state.turkey.y - 16, vx: 520, vy: 24, spin: 1.1, nearMissed: true });
    state.scoring.floaters.push({ x: state.turkey.x, y: state.turkey.y - 58, text: 'Near miss +15', left: 0.9 });
    return;
  }
  if (shot.name === 'farm') {
    // Stage 1, the farmyard chase: hay bales, pumpkins and corn, the farmer
    // spotted the bird and winding up a carving-knife throw.
    state.turkey.x = 860;
    state.turkey.y = 400;
    state.turkey.facing = 0;
    state.turkey.cornHeld = 3;
    state.farmer.x = 650;
    state.farmer.y = 380;
    state.farmer.mood = MOOD_CHASE;
    state.farmer.facing = 0.08;
    state.farmer.seenLeft = 2.4;
    state.scoring.score = 278;
    state.scoring.cornCount = 5;
    settle(state, stepPlay, 0.25);
    state.farmer.mood = MOOD_CHASE;
    state.farmer.alert = 1;
    state.farmer.windupLeft = 0.35;
    state.farmer.windupX = state.turkey.x;
    state.farmer.windupY = state.turkey.y;
    state.turkey.moving = true;
    state.turkey.stepPhase = 2;
    state.turkey.lives = 3;
    state.scoring.score = 278;
    return;
  }
  if (shot.name === 'end') {
    state.turkey.x = 3540;
    state.turkey.y = 360;
    state.turkey.facing = 0;
    state.turkey.cornHeld = 2;
    state.turkey.lives = 3;
    state.farmer.x = 3280;
    state.farmer.y = 300;
    state.farmer.mood = MOOD_SEARCH;
    state.farmer.facing = -0.4;
    state.scoring.score = 1180;
    state.scoring.cornCount = 17;
    state.best = 1180;
    state.zoneName = 'The Kitchen';
    state.time = 3;
    state.screen = SCREEN_ESCAPED;
    return;
  }
  state.screen = SCREEN_PLAY;
}
