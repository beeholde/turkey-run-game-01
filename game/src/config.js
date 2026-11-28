// Shared tuning for Not Dinner Yet: field size, speeds, zone layout and scoring.
// Every other module reads its numbers from here so a balance change is one edit.

export const VIEW = { width: 1280, height: 720 };
export const WORLD = { width: 3840, height: 720 };
export const STEP = 1 / 120;

// Three stages on one road east: the farmyard where the coop stands, the porch
// and garden of the farmhouse, then the kitchen itself, and the forest gate.
export const ZONES = [
  { name: 'The Farmyard', from: 0, to: 1280, ground: '#7a9a3d', path: '#b98d4f' },
  { name: 'Porch & Garden', from: 1280, to: 2560, ground: '#8a6a35', path: '#c9a35f' },
  { name: 'The Kitchen', from: 2560, to: 3840, ground: '#5d4a3a', path: '#8a7156' },
];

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

export const SCORE = {
  corn: 25,
  nearMiss: 15,
  zoneBonus: 150,
  escapeBonus: 500,
  distancePerMeter: 2,
};

export const GATE = { x: 3660, y: 360, width: 70, height: 240 };
export const PIXELS_PER_METER = 24;
