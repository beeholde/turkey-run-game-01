// Screenshot scenes behind ?shot=title|cover|farm|end. Each one places the
// real game in a real moment — a kitchen chase with an oven blasting and a
// knife in flight, a farmyard sprint with the farmer closing in — then steps
// the true simulation forward, so every frame is the game's own render and
// the same seed always gives the same picture.

import { MOOD_CHASE } from './farmer.js';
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
  state.turkey.lives = Math.max(2, state.turkey.lives);
  state.frozen = true;
}

export function applyShotScene(state, shot, stepPlay) {
  if (shot.name === 'title') {
    state.screen = SCREEN_TITLE;
    state.time = 2;
    return;
  }
  if (shot.name === 'cover') {
    // Mid-kitchen: the turkey sprinting past a blasting oven, the farmer
    // chasing with a knife already thrown, corn on the aisle.
    state.turkey.x = 3000;
    state.turkey.y = 385;
    state.turkey.facing = 0;
    state.turkey.cornHeld = 4;
    state.farmer.x = 2760;
    state.farmer.y = 355;
    state.farmer.mood = MOOD_CHASE;
    state.farmer.facing = 0.12;
    state.farmer.seenLeft = 2.4;
    state.scoring.score = 640;
    state.scoring.cornCount = 11;
    state.zonesCrossed = new Set(['The Farmyard', 'Porch & Garden', 'The Kitchen']);
    state.zoneName = 'The Kitchen';
    settle(state, stepPlay, 0.25);
    state.farmer.mood = MOOD_CHASE;
    state.farmer.alert = 1;
    for (const oven of state.world.ovens) oven.phase = 3.25;
    state.knives.push({ x: state.turkey.x - 110, y: state.turkey.y - 24, vx: 520, vy: 30, spin: 4.2, nearMissed: true });
    state.scoring.floaters.push({ x: state.turkey.x, y: state.turkey.y - 46, text: 'Near miss +15', left: 0.9 });
    return;
  }
  if (shot.name === 'farm') {
    // The farmyard chase: hay bales, pumpkins and corn, the farmer spotted
    // the bird and closing in down the open lane.
    state.turkey.x = 820;
    state.turkey.y = 385;
    state.turkey.facing = 0;
    state.turkey.cornHeld = 3;
    state.farmer.x = 640;
    state.farmer.y = 370;
    state.farmer.mood = MOOD_CHASE;
    state.farmer.facing = 0.08;
    state.farmer.seenLeft = 2.4;
    state.scoring.score = 210;
    state.scoring.cornCount = 5;
    settle(state, stepPlay, 0.25);
    state.farmer.mood = MOOD_CHASE;
    state.farmer.alert = 1;
    return;
  }
  if (shot.name === 'end') {
    state.turkey.x = 3680;
    state.turkey.y = 360;
    state.farmer.x = 3400;
    state.farmer.y = 300;
    state.scoring.score = 1180;
    state.scoring.cornCount = 17;
    state.best = 1180;
    state.zoneName = 'The Kitchen';
    state.screen = SCREEN_ESCAPED;
    return;
  }
  state.screen = SCREEN_PLAY;
}
