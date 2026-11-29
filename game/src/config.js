// Shared tuning for Pardon Squad: field size, speeds, the five-stage road
// east, the fight-back actions, the rescue squad, the boss farmer, the
// golden relics and scoring. Every other module reads its numbers from
// here so a balance change is one edit.

export const VIEW = { width: 1280, height: 720 };
export const WORLD = { width: 3840, height: 720 };
export const STEP = 1 / 120;

// Five stages on one road east: the farmyard where the first cage stands,
// the porch of the farmhouse, the garden at night under a lantern, the
// kitchen where the farmer fights as a boss, and the forest gate itself.
export const ZONES = [
  { name: 'The Farmyard', short: 'FARMYARD', from: 0, to: 900, ground: '#7a9a3d', path: '#b98d4f' },
  { name: 'The Porch', short: 'PORCH', from: 900, to: 1600, ground: '#8a6a35', path: '#c9a35f' },
  { name: 'Garden Night', short: 'NIGHT', from: 1600, to: 2400, ground: '#2e4034', path: '#5d6a4a' },
  { name: 'The Kitchen', short: 'KITCHEN', from: 2400, to: 3300, ground: '#5d4a3a', path: '#8a7156' },
  { name: 'Forest Gate', short: 'FOREST', from: 3300, to: 3840, ground: '#3d6a35', path: '#8a9a5f' },
];

// The garden at night: the turkey carries a lantern, so the farmer's sight
// shrinks in the dark unless the bird sprints or gobble-dashes noisily.
export const NIGHT = { from: 1600, to: 2400, sightRange: 195, lanternRadius: 330 };

// In the kitchen the farmer is the boss: bigger, faster, and three kicks
// put him down for a long stun and a bonus.
export const BOSS = {
  fromX: 2400,
  maxHp: 100,
  kickDamage: 34,
  kickStunSeconds: 1.2,
  downStunSeconds: 4.2,
  speedBoost: 1.08,
  scale: 1.95,
};

// Two flock-mates wait in cages. Walking up frees one; it then follows the
// leader in a little squad line for the rest of the run.
export const RESCUE = { range: 105, followGapSteps: 20, followSpeed: 300 }; 

export const TURKEY = {
  radius: 22,
  walkSpeed: 210,
  sprintSpeed: 330,
  dashSpeed: 560,
  dashSeconds: 0.22,
  dashCooldown: 1.6,
  staminaMax: 100,
  staminaDrain: 34,
  staminaRegen: 22,
  startX: 120,
  startY: 380,
  lives: 3,
  hurtSeconds: 1.2,
};

export const FARMER = {
  radius: 24,
  patrolSpeed: 95,
  chaseSpeed: 238,
  searchSpeed: 150,
  cornerBoost: 1.22,
  sightRange: 330,
  sightHalfAngle: 0.62,
  hearSprintRange: 210,
  hearGobbleRange: 420,
  loseSightSeconds: 2.4,
  knifeRange: 430,
  knifeCooldown: 2.6,
  knifeWindup: 0.55,
  knifeSpeed: 520,
};

export const OVEN = {
  blastEvery: 3.4,
  blastSeconds: 1.1,
  warnSeconds: 0.8,
  reach: 190,
  halfWidth: 46,
};

// The turkey fights back. A close kick stuns the farmer and cancels his
// knife windup; turning an oven valve sabotages that oven, holding its
// heat cycle at zero while steam vents. Both fill the pardon meter.
export const ACTION = {
  kickRange: 150,
  kickSeconds: 0.28,
  kickCooldown: 1.1,
  kickStunSeconds: 2.2,
  kickKnockback: 74,
  sabotageRange: 165,
  sabotageSeconds: 6,
  pardonFullStunSeconds: 1.5,
};

export const SCORE = {
  corn: 25,
  nearMiss: 15,
  kick: 40,
  sabotage: 60,
  zoneBonus: 150,
  pardonBonus: 250,
  escapeBonus: 500,
  rescue: 150,
  relic: 100,
  bossDown: 200,
  distancePerMeter: 2,
};

export const PARDON = {
  nearMiss: 8,
  decoy: 10,
  zone: 10,
  kick: 18,
  sabotage: 22,
  rescue: 15,
  relic: 8,
};

export const GATE = { x: 3660, y: 360, width: 70, height: 240 };
export const PIXELS_PER_METER = 24;
