// The run itself: title, play, caught and escaped screens; the fixed-step
// loop that moves the turkey, the farmer and the hazards; scoring for corn,
// near misses, zones crossed and the escape; and the restart.

import { GATE, PIXELS_PER_METER, SCORE, STEP, VIEW } from './config.js';
import { makeAudio } from './audio.js';
import { makeFarmer, MOOD_CHASE, updateFarmer } from './farmer.js';
import { tossDecoy, updateFarmerGrab, updateKnives, updateOvens, updatePickups } from './hazards.js';
import { makeInput } from './input.js';
import { drawEnd, drawPlay, drawTitle, SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { makeTurkey, updateTurkey } from './turkey.js';
import { buildWorld, zoneAt } from './world.js';
import { applyShotScene, shotFromLocation } from './shots.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const input = makeInput(canvas);
const audio = makeAudio();

export function makeState(seed = 7) {
  return {
    seed,
    world: buildWorld(seed),
    turkey: makeTurkey(),
    farmer: makeFarmer(),
    knives: [],
    scoring: { score: 0, cornCount: 0, floaters: [] },
    screen: SCREEN_TITLE,
    paused: false,
    time: 0,
    zoneName: zoneAt(0).name,
    zonesCrossed: new Set([zoneAt(0).name]),
    distanceScored: 0,
    best: 0,
  };
}

function playEvents(events) {
  for (const event of events) {
    if (event.type === 'gobble') audio.gobble();
    else if (event.type === 'dash') audio.dash();
    else if (event.type === 'corn') audio.corn();
    else if (event.type === 'spotted') audio.spotted();
    else if (event.type === 'knifeThrow') audio.knifeThrow();
    else if (event.type === 'knifeMiss') audio.knifeMiss();
    else if (event.type === 'hurt') audio.hurt();
    else if (event.type === 'ovenBlast') audio.ovenBlast();
    else if (event.type === 'decoy') audio.decoy();
  }
}

export function stepPlay(state, dt) {
  const events = [];
  updateTurkey(state.turkey, input, state.world, dt, events);
  updateFarmer(state.farmer, state.turkey, state.world, dt, events, state.knives);
  updateKnives(state.knives, state.turkey, state.world, dt, events, state.scoring);
  updateOvens(state.world.ovens, state.turkey, state.world, dt, events);
  updateFarmerGrab(state.farmer, state.turkey, state.world, dt, events);
  updatePickups(state.turkey, state.world, events, state.scoring);

  const click = input.takeClick();
  if (click && state.screen === SCREEN_PLAY) {
    const camX = Math.max(0, Math.min(3840 - VIEW.width, state.turkey.x - VIEW.width / 2));
    tossDecoy(state.turkey, state.farmer, click.x + camX, click.y, events);
  }

  const zone = zoneAt(state.turkey.x);
  state.zoneName = zone.name;
  if (!state.zonesCrossed.has(zone.name)) {
    state.zonesCrossed.add(zone.name);
    state.scoring.score += SCORE.zoneBonus;
    const stageNumber = state.zonesCrossed.size;
    state.scoring.floaters.push({ x: state.turkey.x, y: state.turkey.y - 52, text: `STAGE ${stageNumber} · ${zone.name} +${SCORE.zoneBonus}`, left: 1.6 });
  }
  for (const event of events) {
    if (event.type === 'spotted') {
      state.scoring.floaters.push({ x: state.turkey.x, y: state.turkey.y - 56, text: 'SPOTTED!', left: 1.1 });
    } else if (event.type === 'hurt') {
      state.scoring.floaters.push({ x: state.turkey.x, y: state.turkey.y - 56, text: 'HIT! -1 LIFE', left: 1.1 });
    } else if (event.type === 'decoy') {
      state.scoring.floaters.push({ x: state.farmer.x, y: state.farmer.y - 56, text: 'DISTRACTED!', left: 1.1 });
    }
  }
  const meters = Math.floor(state.turkey.x / PIXELS_PER_METER);
  if (meters > state.distanceScored) {
    state.scoring.score += (meters - state.distanceScored) * SCORE.distancePerMeter;
    state.distanceScored = meters;
  }
  for (const floater of state.scoring.floaters) {
    floater.left -= dt;
    floater.y -= dt * 26;
  }
  state.scoring.floaters = state.scoring.floaters.filter((floater) => floater.left > 0);
  state.time += dt;
  playEvents(events);

  if (state.turkey.lives <= 0) {
    state.screen = SCREEN_CAUGHT;
    state.best = Math.max(state.best, state.scoring.score);
    audio.caught();
  } else if (state.turkey.x > GATE.x - 20 && Math.abs(state.turkey.y - GATE.y) < GATE.height / 2) {
    state.scoring.score += SCORE.escapeBonus;
    state.screen = SCREEN_ESCAPED;
    state.best = Math.max(state.best, state.scoring.score);
    audio.escaped();
  }
  return events;
}

function startRun(state) {
  const fresh = makeState(state.seed);
  fresh.best = state.best;
  fresh.screen = SCREEN_PLAY;
  Object.assign(state, fresh);
  input.clearPresses();
  audio.unlock();
  audio.click();
}

const state = makeState(7);
const shot = shotFromLocation();
if (shot) applyShotScene(state, shot, stepPlay);
window.__ndy = state;

let last = performance.now();
let accumulator = 0;
function frame(now) {
  const elapsed = Math.min(0.1, (now - last) / 1000);
  last = now;

  if (state.screen === SCREEN_TITLE) {
    state.time += elapsed;
    const click = input.takeClick();
    if (input.takePress('enter') || (click && click.y > 520 && click.y < 578)) startRun(state);
    drawTitle(ctx, state);
  } else if (state.screen === SCREEN_PLAY) {
    if (state.frozen) {
      drawPlay(ctx, state);
      requestAnimationFrame(frame);
      return;
    }
    if (input.takePress('p') || input.takePress('escape')) state.paused = !state.paused;
    if (!state.paused) {
      accumulator += elapsed;
      while (accumulator >= STEP) {
        stepPlay(state, STEP);
        accumulator -= STEP;
        if (state.screen !== SCREEN_PLAY) break;
      }
    }
    drawPlay(ctx, state);
  } else {
    const click = input.takeClick();
    if (input.takePress('r') || input.takePress('enter') || (click && click.y > 430 && click.y < 488)) startRun(state);
    drawEnd(ctx, state, state.screen === SCREEN_ESCAPED);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
