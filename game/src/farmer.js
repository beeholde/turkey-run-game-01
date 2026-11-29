// The farmer hunts in four moods. Patrol walks the road; a glimpse or a loud
// sprint makes him suspicious; a clear sighting starts the chase, where he
// corners the turkey against fences and throws carving knives; losing the
// bird sends him searching the last place he saw it. A tossed corn decoy
// pulls him off the trail to investigate, and a turkey kick can stun him
// where he stands, cancelling the knife he was about to throw.

import { ACTION, BOSS, FARMER, NIGHT, SCORE, WORLD } from './config.js';
import { lineBlocked, moveWithObstacles } from './world.js';

export const MOOD_PATROL = 'patrol';
export const MOOD_SUSPICIOUS = 'suspicious';
export const MOOD_CHASE = 'chase';
export const MOOD_SEARCH = 'search';

const PATROL_POINTS = [
  { x: 500, y: 360 }, { x: 1100, y: 220 }, { x: 1700, y: 480 },
  { x: 2300, y: 260 }, { x: 2900, y: 440 }, { x: 3400, y: 300 },
];

export function makeFarmer() {
  return {
    x: 620,
    y: 200,
    radius: FARMER.radius,
    facing: Math.PI,
    mood: MOOD_PATROL,
    patrolIndex: 0,
    lastSeenX: 0,
    lastSeenY: 0,
    seenLeft: 0,
    searchLeft: 0,
    knifeLeft: 1.2,
    windupLeft: 0,
    windupX: 0,
    windupY: 0,
    decoyX: null,
    decoyY: null,
    stunLeft: 0,
    stepPhase: 0,
    alert: 0,
    boss: false,
    bossHp: BOSS.maxHp,
    bossDown: false,
  };
}

function angleGap(a, b) {
  let gap = Math.abs(a - b) % (Math.PI * 2);
  if (gap > Math.PI) gap = Math.PI * 2 - gap;
  return gap;
}

export function farmerSeesTurkey(farmer, turkey, world) {
  if (turkey.hidden || farmer.stunLeft > 0) return false;
  const dx = turkey.x - farmer.x;
  const dy = turkey.y - farmer.y;
  const distance = Math.hypot(dx, dy);
  // In the garden at night the lantern only reaches so far: a quiet bird
  // is hard to spot, a sprinting or dashing one gives itself away.
  const atNight = turkey.x >= NIGHT.from && turkey.x < NIGHT.to;
  const sight = atNight && !turkey.sprinting && turkey.dashLeft <= 0 ? NIGHT.sightRange : FARMER.sightRange;
  if (distance > sight) return false;
  if (distance > 70 && angleGap(Math.atan2(dy, dx), farmer.facing) > FARMER.sightHalfAngle) return false;
  return !lineBlocked(farmer.x, farmer.y, turkey.x, turkey.y, world.obstacles);
}

function walkToward(farmer, targetX, targetY, speed, world, dt) {
  const dx = targetX - farmer.x;
  const dy = targetY - farmer.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 6) return true;
  farmer.facing = Math.atan2(dy, dx);
  farmer.stepPhase += dt * 9;
  const beforeX = farmer.x;
  const beforeY = farmer.y;
  moveWithObstacles(farmer, (dx / distance) * speed * dt, (dy / distance) * speed * dt, world);
  // A fence in the way: slide along it toward the nearer end instead of
  // pressing into the boards forever.
  if (Math.hypot(farmer.x - beforeX, farmer.y - beforeY) < speed * dt * 0.3) {
    const side = dy >= 0 ? 1 : -1;
    moveWithObstacles(farmer, (-dy / distance) * speed * dt * side, (dx / distance) * speed * dt * side, world);
  }
  return distance < 26;
}

export function updateFarmer(farmer, turkey, world, dt, events, knives) {
  if (farmer.stunLeft > 0) {
    farmer.stunLeft = Math.max(0, farmer.stunLeft - dt);
    farmer.windupLeft = 0;
    farmer.alert = Math.max(0.55, farmer.alert - dt * 0.4);
    farmer.lastSeenX = turkey.x;
    farmer.lastSeenY = turkey.y;
    if (farmer.stunLeft <= 0) {
      farmer.mood = MOOD_SEARCH;
      farmer.searchLeft = 3.2;
    }
    return;
  }

  const sees = farmerSeesTurkey(farmer, turkey, world);
  const distance = Math.hypot(turkey.x - farmer.x, turkey.y - farmer.y);
  const hearsSprint = turkey.sprinting && distance < FARMER.hearSprintRange && !turkey.hidden;
  const hearsGobble = turkey.dashLeft > 0 && distance < FARMER.hearGobbleRange;

  if (sees) {
    if (farmer.mood !== MOOD_CHASE) events.push({ type: 'spotted' });
    farmer.mood = MOOD_CHASE;
    farmer.seenLeft = FARMER.loseSightSeconds;
    farmer.lastSeenX = turkey.x;
    farmer.lastSeenY = turkey.y;
    farmer.decoyX = null;
    farmer.alert = 1;
  } else if (farmer.mood === MOOD_CHASE) {
    farmer.seenLeft -= dt;
    if (farmer.seenLeft <= 0) {
      farmer.mood = MOOD_SEARCH;
      farmer.searchLeft = 4.5;
      farmer.alert = 0.55;
    }
  } else if ((hearsSprint || hearsGobble) && farmer.mood === MOOD_PATROL) {
    farmer.mood = MOOD_SUSPICIOUS;
    farmer.lastSeenX = turkey.x;
    farmer.lastSeenY = turkey.y;
    farmer.alert = 0.4;
  }
  farmer.alert = Math.max(farmer.mood === MOOD_CHASE ? 1 : 0, farmer.alert - dt * 0.25);

  farmer.knifeLeft = Math.max(0, farmer.knifeLeft - dt);
  if (farmer.windupLeft > 0) {
    farmer.windupLeft -= dt;
    farmer.facing = Math.atan2(farmer.windupY - farmer.y, farmer.windupX - farmer.x);
    if (farmer.windupLeft <= 0) {
      const dx = farmer.windupX - farmer.x;
      const dy = farmer.windupY - farmer.y;
      const length = Math.hypot(dx, dy) || 1;
      knives.push({
        x: farmer.x + (dx / length) * 30,
        y: farmer.y + (dy / length) * 30,
        vx: (dx / length) * FARMER.knifeSpeed,
        vy: (dy / length) * FARMER.knifeSpeed,
        spin: 0,
        nearMissed: false,
      });
      events.push({ type: 'knifeThrow' });
    }
    return;
  }

  if (farmer.mood === MOOD_CHASE) {
    const nearWall = turkey.y < 130 || turkey.y > WORLD.height - 130;
    const bossBoost = farmer.boss && !farmer.bossDown ? BOSS.speedBoost : 1;
    const speed = FARMER.chaseSpeed * (nearWall ? FARMER.cornerBoost : 1) * bossBoost;
    walkToward(farmer, turkey.x, turkey.y, speed, world, dt);
    const clearShot = !lineBlocked(farmer.x, farmer.y, turkey.x, turkey.y, world.obstacles);
    if (farmer.knifeLeft <= 0 && distance < FARMER.knifeRange && distance > 120 && clearShot) {
      farmer.windupLeft = FARMER.knifeWindup;
      farmer.windupX = turkey.x;
      farmer.windupY = turkey.y;
      farmer.knifeLeft = FARMER.knifeCooldown;
    }
  } else if (farmer.mood === MOOD_SEARCH) {
    farmer.searchLeft -= dt;
    const arrived = walkToward(farmer, farmer.lastSeenX, farmer.lastSeenY, FARMER.searchSpeed, world, dt);
    if (arrived) farmer.facing += dt * 1.8;
    if (farmer.searchLeft <= 0) {
      farmer.mood = MOOD_PATROL;
      farmer.alert = 0;
    }
  } else if (farmer.mood === MOOD_SUSPICIOUS) {
    const arrived = walkToward(farmer, farmer.lastSeenX, farmer.lastSeenY, FARMER.searchSpeed, world, dt);
    if (arrived) {
      farmer.mood = MOOD_PATROL;
      farmer.alert = 0;
    }
  } else if (farmer.decoyX !== null) {
    const arrived = walkToward(farmer, farmer.decoyX, farmer.decoyY, FARMER.searchSpeed, world, dt);
    if (arrived) {
      farmer.decoyX = null;
      farmer.facing += dt * 2;
    }
  } else {
    const point = PATROL_POINTS[farmer.patrolIndex % PATROL_POINTS.length];
    if (walkToward(farmer, point.x, point.y, FARMER.patrolSpeed, world, dt)) farmer.patrolIndex += 1;
  }
}

export function farmerChasesDecoy(farmer, x, y) {
  if (farmer.mood === MOOD_CHASE || farmer.stunLeft > 0) return false;
  farmer.decoyX = x;
  farmer.decoyY = y;
  if (farmer.mood === MOOD_SUSPICIOUS) farmer.mood = MOOD_PATROL;
  return true;
}

// The fight-back kick: if the farmer is close enough to grab the bird, the
// bird can kick him off. The stun cancels a knife windup, knocks him back
// and leaves him searching once he shakes it off. Against the kitchen
// boss each kick also bites into his health bar; the third kick puts him
// down for a long stun and a bonus.
export function kickFarmer(farmer, turkey, world, events) {
  const dx = farmer.x - turkey.x;
  const dy = farmer.y - turkey.y;
  const distance = Math.hypot(dx, dy);
  if (farmer.stunLeft > 0 || distance > ACTION.kickRange) return false;
  const length = distance || 1;
  moveWithObstacles(farmer, (dx / length) * ACTION.kickKnockback, (dy / length) * ACTION.kickKnockback, world);
  farmer.windupLeft = 0;
  farmer.knifeLeft = Math.max(farmer.knifeLeft, 1.4);
  farmer.lastSeenX = turkey.x;
  farmer.lastSeenY = turkey.y;
  farmer.alert = 1;
  events.push({ type: 'kick' });
  if (farmer.boss && !farmer.bossDown) {
    farmer.bossHp = Math.max(0, farmer.bossHp - BOSS.kickDamage);
    if (farmer.bossHp <= 0) {
      farmer.bossDown = true;
      farmer.stunLeft = BOSS.downStunSeconds;
      events.push({ type: 'bossDown', bonus: SCORE.bossDown });
    } else {
      farmer.stunLeft = BOSS.kickStunSeconds;
      events.push({ type: 'stunned' });
    }
  } else {
    farmer.stunLeft = ACTION.kickStunSeconds;
    events.push({ type: 'stunned' });
  }
  return true;
}
