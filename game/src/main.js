// The run itself: title, play, caught and escaped screens; the fixed-step
// loop that moves the turkey, the farmer and the hazards; the fight-back
// kick and oven sabotage; scoring for corn, near misses, zones crossed and
// the escape; the pardon meter those actions fill; and the restart.

import { ACTION, GATE, PARDON, PIXELS_PER_METER, SCORE, STEP, VIEW } from './config.js';
import { makeAudio } from './audio.js';
import { kickFarmer, makeFarmer, MOOD_CHASE, updateFarmer } from './farmer.js';
import { sabotageNearestOven, tossDecoy, updateFarmerGrab, updateKnives, updateOvens, updatePickups } from './hazards.js';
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
    decoys: [],
    scoring: { score: 0, cornCount: 0, pardon: 0, pardonAwarded: false, floaters: [] },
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
    else if (event.type === 'kick') audio.kick();
    else if (event.type === 'stunned') audio.stunned();
    else if (event.type === 'sabotage') audio.sabotage();
    else if (event.type === 'pardon') audio.pardon();
  }
}

function addFloater(state, x, y, text, left = 1.1) {
  state.scoring.floaters.push({ x, y, text, left });
}

// Brave actions earn the turkey its pardon. Filling the meter pays a bonus
// and stuns the farmer where he stands: the crowd has seen enough.
function addPardon(state, amount, events) {
  const scoring = state.scoring;
  scoring.pardon = Math.min(100, scoring.pardon + amount);
  if (scoring.pardon >= 100 && !scoring.pardonAwarded) {
    scoring.pardonAwarded = true;
    scoring.score += SCORE.pardonBonus;
    state.farmer.stunLeft = Math.max(state.farmer.stunLeft, ACTION.pardonFullStunSeconds);
    state.farmer.windupLeft = 0;
    addFloater(state, state.turkey.x, state.turkey.y - 86, `PARDON EARNED +${SCORE.pardonBonus}`, 1.8);
    events.push({ type: 'pardon' });
  }
}

export function stepPlay(state, dt) {
  const events = [];
  updateTurkey(state.turkey, input, state.world, dt, events);

  // Fight back first, so a kick can cancel the farmer's knife windup and a
  // sabotage can hold an oven before either danger resolves this step.
  if (input.takePress('f') && state.turkey.kickCooldownLeft <= 0) {
    state.turkey.kickLeft = ACTION.kickSeconds;
    state.turkey.kickCooldownLeft = ACTION.kickCooldown;
    if (kickFarmer(state.farmer, state.turkey, state.world, events)) {
      state.scoring.score += SCORE.kick;
    }
  }
  if (input.takePress('e')) {
    sabotageNearestOven(state.turkey, state.world.ovens, events, state.scoring);
  }

  updateFarmer(state.farmer, state.turkey, state.world, dt, events, state.knives);
  updateKnives(state.knives, state.turkey, state.world, dt, events, state.scoring);
  updateOvens(state.world.ovens, state.turkey, state.world, dt, events);
  updateFarmerGrab(state.farmer, state.turkey, state.world, dt, events);
  updatePickups(state.turkey, state.world, events, state.scoring);

  const click = input.takeClick();
  if (click && state.screen === SCREEN_PLAY) {
    const camX = Math.max(0, Math.min(3840 - VIEW.width, state.turkey.x - VIEW.width / 2));
    const worldX = click.x + camX;
    const cornBefore = state.turkey.cornHeld;
    tossDecoy(state.turkey, state.farmer, worldX, click.y, events);
    if (state.turkey.cornHeld < cornBefore) {
      state.decoys.push({ x: worldX, y: click.y, left: 2.6 });
    }
  }
  for (const decoy of state.decoys) decoy.left -= dt;
  state.decoys = state.decoys.filter((decoy) => decoy.left > 0);

  const zone = zoneAt(state.turkey.x);
  state.zoneName = zone.name;
  if (!state.zonesCrossed.has(zone.name)) {
    state.zonesCrossed.add(zone.name);
    state.scoring.score += SCORE.zoneBonus;
    const stageNumber = state.zonesCrossed.size;
    addFloater(state, state.turkey.x, state.turkey.y - 64, `STAGE ${stageNumber} · ${zone.name} +${SCORE.zoneBonus}`, 1.6);
    addPardon(state, PARDON.zone, events);
  }
  for (const event of events) {
    if (event.type === 'spotted') {
      addFloater(state, state.turkey.x, state.turkey.y - 72, 'SPOTTED!');
    } else if (event.type === 'hurt') {
      addFloater(state, state.turkey.x, state.turkey.y - 72, 'HIT! -1 LIFE');
    } else if (event.type === 'decoy') {
      addFloater(state, state.farmer.x, state.farmer.y - 96, 'DISTRACTED!');
      addPardon(state, PARDON.decoy, events);
    } else if (event.type === 'knifeMiss') {
      addPardon(state, PARDON.nearMiss, events);
    } else if (event.type === 'stunned') {
      addFloater(state, state.farmer.x, state.farmer.y - 118, `KICKED! STUNNED +${SCORE.kick}`, 1.4);
      addPardon(state, PARDON.kick, events);
    } else if (event.type === 'sabotage') {
      addFloater(state, event.x, event.y + (event.dirY || 1) * 118, `SABOTAGED! +${SCORE.sabotage}`, 1.4);
      addPardon(state, PARDON.sabotage, events);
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
    if (input.takePress('r') || input.takePress('enter') || (click && click.y > 408 && click.y < 468)) startRun(state);
    drawEnd(ctx, state, state.screen === SCREEN_ESCAPED);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
