// The dangers between the turkey and the forest gate: carving knives in
// flight (a close shave scores), oven heat blasts on a telegraphed cycle
// that a valve sabotage can hold back, the farmer's grab, and the corn
// that keeps the run alive.

import { ACTION, OVEN, SCORE } from './config.js';
import { farmerChasesDecoy } from './farmer.js';
import { hurtTurkey } from './turkey.js';

export function updateKnives(knives, turkey, world, dt, events, scoring) {
  for (let i = knives.length - 1; i >= 0; i -= 1) {
    const knife = knives[i];
    knife.x += knife.vx * dt;
    knife.y += knife.vy * dt;
    knife.spin += dt * 18;
    const dx = turkey.x - knife.x;
    const dy = turkey.y - knife.y;
    const distance = Math.hypot(dx, dy);
    if (distance < turkey.radius + 8) {
      if (hurtTurkey(turkey, knife.x - knife.vx * 0.05, knife.y - knife.vy * 0.05, world, events)) {
        knives.splice(i, 1);
        continue;
      }
    }
    if (!knife.nearMissed && distance < turkey.radius + 30) {
      knife.nearMissed = true;
      scoring.score += SCORE.nearMiss;
      events.push({ type: 'knifeMiss' });
      scoring.floaters.push({ x: turkey.x, y: turkey.y - 34, text: `Near miss +${SCORE.nearMiss}`, left: 0.9 });
    }
    let stuck = knife.x < 0 || knife.y < 40 || knife.y > 710 || knife.x > 3840;
    if (!stuck) {
      for (const block of world.obstacles) {
        if (knife.x > block.x && knife.x < block.x + block.w && knife.y > block.y && knife.y < block.y + block.h) {
          stuck = true;
          break;
        }
      }
    }
    if (stuck) knives.splice(i, 1);
  }
}

export function ovenSecondsToBlast(oven) {
  const blastStart = OVEN.blastEvery - OVEN.blastSeconds;
  if (oven.sabotagedLeft > 0) return oven.sabotagedLeft + blastStart;
  if (oven.phase <= blastStart) return blastStart - oven.phase;
  return OVEN.blastEvery - oven.phase + blastStart;
}

export function updateOvens(ovens, turkey, world, dt, events) {
  for (const oven of ovens) {
    if (oven.sabotagedLeft > 0) {
      // Sabotage holds the heat cycle at zero: no warning, no blast, and
      // the next blast is delayed by the whole sabotage plus a full cycle.
      oven.sabotagedLeft = Math.max(0, oven.sabotagedLeft - dt);
      oven.phase = 0;
      oven.warning = false;
      oven.blasting = false;
      continue;
    }
    oven.phase = (oven.phase + dt) % OVEN.blastEvery;
    const wasBlasting = oven.blasting;
    oven.warning = oven.phase > OVEN.blastEvery - OVEN.blastSeconds - OVEN.warnSeconds
      && oven.phase <= OVEN.blastEvery - OVEN.blastSeconds;
    oven.blasting = oven.phase > OVEN.blastEvery - OVEN.blastSeconds;
    if (oven.blasting && !wasBlasting) events.push({ type: 'ovenBlast' });
    if (!oven.blasting) continue;
    const along = (turkey.y - oven.y) * oven.dirY;
    const across = Math.abs(turkey.x - oven.x);
    if (along > 0 && along < OVEN.reach && across < OVEN.halfWidth) {
      hurtTurkey(turkey, oven.x, oven.y, world, events);
    }
  }
}

// Turning the valve beside an oven vents its pressure as steam and buys
// the turkey a safe crossing while that oven's clock is held back.
export function sabotageNearestOven(turkey, ovens, events, scoring) {
  let nearest = null;
  let nearestDistance = Infinity;
  for (const oven of ovens) {
    if (oven.sabotagedLeft > 0) continue;
    const distance = Math.hypot(turkey.x - oven.x, turkey.y - oven.y);
    if (distance < nearestDistance) {
      nearest = oven;
      nearestDistance = distance;
    }
  }
  if (!nearest || nearestDistance > ACTION.sabotageRange) return false;
  nearest.sabotagedLeft = ACTION.sabotageSeconds;
  nearest.phase = 0;
  nearest.warning = false;
  nearest.blasting = false;
  scoring.score += SCORE.sabotage;
  events.push({ type: 'sabotage', x: nearest.x, y: nearest.y, dirY: nearest.dirY });
  return true;
}

export function updateFarmerGrab(farmer, turkey, world, dt, events) {
  if (farmer.stunLeft > 0) return;
  const distance = Math.hypot(turkey.x - farmer.x, turkey.y - farmer.y);
  if (distance < farmer.radius + turkey.radius - 6) {
    hurtTurkey(turkey, farmer.x, farmer.y, world, events);
  }
}

export function updatePickups(turkey, world, events, scoring) {
  for (const corn of world.corn) {
    if (corn.taken) continue;
    const distance = Math.hypot(turkey.x - corn.x, turkey.y - corn.y);
    if (distance < turkey.radius + 14) {
      corn.taken = true;
      turkey.cornHeld = Math.min(6, turkey.cornHeld + 1);
      scoring.score += SCORE.corn;
      scoring.cornCount += 1;
      events.push({ type: 'corn' });
      scoring.floaters.push({ x: corn.x, y: corn.y - 22, text: `+${SCORE.corn}`, left: 0.8 });
    }
  }
  // Golden corn relics: rarer, worth more, and counted on the HUD.
  for (const relic of world.relics || []) {
    if (relic.taken) continue;
    const distance = Math.hypot(turkey.x - relic.x, turkey.y - relic.y);
    if (distance < turkey.radius + 18) {
      relic.taken = true;
      scoring.score += SCORE.relic;
      scoring.relicCount = (scoring.relicCount || 0) + 1;
      events.push({ type: 'relic', x: relic.x, y: relic.y });
      scoring.floaters.push({ x: relic.x, y: relic.y - 30, text: `GOLDEN RELIC +${SCORE.relic}`, left: 1.3 });
    }
  }
}

export function tossDecoy(turkey, farmer, worldX, worldY, events) {
  if (turkey.cornHeld <= 0) return false;
  turkey.cornHeld -= 1;
  const pulled = farmerChasesDecoy(farmer, worldX, worldY);
  events.push({ type: 'decoy' });
  return pulled;
}
