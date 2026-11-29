// The farm itself: fences, hay bales to hide in, corn to gather, two cages
// holding flock-mates to rescue, six golden corn relics, the kitchen ovens,
// and the forest gate at the far east. The layout is seeded, so the
// screenshot scenes and a replayed run cross the same ground.

import { GATE, OVEN, WORLD, ZONES } from './config.js';
import { makeRandom, range } from './random.js';

export function zoneAt(x) {
  for (const zone of ZONES) {
    if (x >= zone.from && x < zone.to) return zone;
  }
  return ZONES[ZONES.length - 1];
}

export function buildWorld(seed) {
  const random = makeRandom(seed);
  const obstacles = [];
  const hayBales = [];
  const corn = [];
  const ovens = [];
  const trees = [];
  const pumpkins = [];

  // Coop and fence runs in the farmyard, crates and hedges by the porch,
  // counters in the kitchen: solid blocks that shape every chase.
  const blocks = [
    [300, 120, 150, 26], [300, 560, 150, 26], [560, 300, 26, 150],
    [760, 110, 180, 26], [760, 590, 180, 26], [1020, 320, 26, 160],
    [1450, 140, 200, 30], [1450, 560, 200, 30], [1780, 300, 30, 170],
    [2050, 120, 190, 30], [2050, 580, 190, 30], [2320, 320, 30, 150],
    [2720, 130, 220, 34], [2720, 560, 220, 34], [3060, 310, 34, 170],
    [3360, 140, 200, 34], [3360, 550, 200, 34],
  ];
  for (const [x, y, w, h] of blocks) obstacles.push({ x, y, w, h });

  const haySpots = [
    [430, 420], [680, 180], [920, 500], [1180, 240],
    [1620, 450], [1950, 200], [2220, 500], [2480, 260],
    [2920, 460], [3220, 220], [3520, 480],
  ];
  for (const [x, y] of haySpots) hayBales.push({ x, y, radius: 34 });

  for (let i = 0; i < 42; i += 1) {
    const x = range(random, 220, WORLD.width - 220);
    const y = range(random, 90, WORLD.height - 90);
    corn.push({ x, y, taken: false, bob: random() * Math.PI * 2 });
  }
  corn.push({ x: 640, y: 360, taken: false, bob: 0 });
  corn.push({ x: 1900, y: 360, taken: false, bob: 1 });
  corn.push({ x: 3150, y: 360, taken: false, bob: 2 });

  // Kitchen ovens on the north and south counters, blasting heat across the
  // aisle in turns. Their phase is staggered so the aisle is never all shut.
  const ovenSpots = [
    { x: 2620, y: 120, dirY: 1 }, { x: 2820, y: 600, dirY: -1 },
    { x: 3020, y: 120, dirY: 1 }, { x: 3220, y: 600, dirY: -1 },
  ];
  ovenSpots.forEach((spot, index) => {
    ovens.push({
      ...spot,
      phase: (index * 1.13) % OVEN.blastEvery,
      blasting: false,
      warning: false,
      sabotagedLeft: 0,
    });
  });

  for (let i = 0; i < 26; i += 1) {
    trees.push({ x: range(random, 60, 2500), y: range(random, 150, WORLD.height - 60), size: range(random, 26, 46) });
  }
  for (let i = 0; i < 18; i += 1) {
    pumpkins.push({ x: range(random, 120, 2500), y: range(random, 150, WORLD.height - 60), size: range(random, 12, 22) });
  }

  // Two cages hold the rest of the flock: one in the farmyard, one deep in
  // the kitchen past the boss. Walking up to a cage frees its turkey.
  const cages = [
    { x: 520, y: 255, freed: false },
    { x: 3320, y: 500, freed: false },
  ];

  // Six golden corn relics, one or two per stage, glowing brighter than
  // ordinary corn so a collector's route reads on the HUD counter.
  const relicSpots = [
    [760, 240], [1250, 520], [1800, 300], [2200, 520], [2700, 360], [3150, 240],
  ];
  const relics = relicSpots.map(([x, y], index) => ({ x, y, taken: false, bob: index * 1.1 }));

  return { obstacles, hayBales, corn, ovens, trees, pumpkins, cages, relics, gate: { ...GATE } };
}

export function circleHitsObstacle(x, y, radius, obstacles) {
  for (const block of obstacles) {
    const nearX = Math.max(block.x, Math.min(x, block.x + block.w));
    const nearY = Math.max(block.y, Math.min(y, block.y + block.h));
    const dx = x - nearX;
    const dy = y - nearY;
    if (dx * dx + dy * dy < radius * radius) return block;
  }
  return null;
}

export function moveWithObstacles(body, dx, dy, world) {
  const nextX = body.x + dx;
  if (!circleHitsObstacle(nextX, body.y, body.radius, world.obstacles)) body.x = nextX;
  const nextY = body.y + dy;
  if (!circleHitsObstacle(body.x, nextY, body.radius, world.obstacles)) body.y = nextY;
  body.x = Math.max(body.radius, Math.min(WORLD.width - body.radius, body.x));
  body.y = Math.max(body.radius + 30, Math.min(WORLD.height - body.radius - 10, body.y));
}

export function insideHay(x, y, hayBales) {
  for (const bale of hayBales) {
    const dx = x - bale.x;
    const dy = y - bale.y;
    if (dx * dx + dy * dy < bale.radius * bale.radius) return bale;
  }
  return null;
}

export function lineBlocked(x1, y1, x2, y2, obstacles) {
  const steps = 24;
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t;
    for (const block of obstacles) {
      if (x > block.x && x < block.x + block.w && y > block.y && y < block.y + block.h) return true;
    }
  }
  return false;
}
