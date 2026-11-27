// Everything the player sees: the autumn farm in three zones, a big readable
// turkey and farmer, telegraphed dangers, the HUD, and the title and end
// screens. Shapes are drawn in code, so the game ships no image files and
// every screenshot is a render of this same drawing.

import { FARMER, GATE, OVEN, VIEW, WORLD, ZONES } from './config.js';
import { MOOD_CHASE, MOOD_SEARCH, MOOD_SUSPICIOUS } from './farmer.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

const INK = '#2b1608';
const CREAM = '#fff3d6';

export function cameraXFor(turkey) {
  return Math.max(0, Math.min(WORLD.width - VIEW.width, turkey.x - VIEW.width / 2));
}

function drawGround(ctx, camX) {
  for (const zone of ZONES) {
    ctx.fillStyle = zone.ground;
    ctx.fillRect(zone.from - camX, 0, zone.to - zone.from, VIEW.height);
    ctx.fillStyle = zone.path;
    ctx.fillRect(zone.from - camX, 300, zone.to - zone.from, 150);
  }
  ctx.fillStyle = 'rgba(43,22,8,0.16)';
  for (let x = 40; x < WORLD.width; x += 90) {
    ctx.fillRect(x - camX, 300, 6, 150);
  }
  ctx.fillStyle = '#3d2410';
  ctx.fillRect(0, 0, VIEW.width, 34);
  ctx.fillStyle = CREAM;
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('NOT DINNER YET', 16, 23);
}

function drawZoneSigns(ctx, camX) {
  ctx.textAlign = 'center';
  for (const zone of ZONES) {
    const x = zone.from + 640 - camX;
    if (x < -160 || x > VIEW.width + 160) continue;
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(x - 92, 668, 184, 34);
    ctx.fillStyle = CREAM;
    ctx.font = '700 19px Georgia, serif';
    ctx.fillText(zone.name.toUpperCase(), x, 691);
  }
}

function drawScenery(ctx, world, camX) {
  for (const tree of world.trees) {
    const x = tree.x - camX;
    if (x < -80 || x > VIEW.width + 80) continue;
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(x - 4, tree.y, 8, 20);
    ctx.fillStyle = '#c65a1e';
    ctx.beginPath();
    ctx.arc(x, tree.y - 8, tree.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e08a2e';
    ctx.beginPath();
    ctx.arc(x - tree.size * 0.35, tree.y - 16, tree.size * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const pumpkin of world.pumpkins) {
    const x = pumpkin.x - camX;
    if (x < -40 || x > VIEW.width + 40) continue;
    ctx.fillStyle = '#e07b24';
    ctx.beginPath();
    ctx.ellipse(x, pumpkin.y, pumpkin.size, pumpkin.size * 0.75, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4d7c2a';
    ctx.fillRect(x - 2, pumpkin.y - pumpkin.size * 0.9, 4, 6);
  }
  for (const bale of world.hayBales) {
    const x = bale.x - camX;
    if (x < -80 || x > VIEW.width + 80) continue;
    ctx.fillStyle = '#d9a83c';
    ctx.beginPath();
    ctx.arc(x, bale.y, bale.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a87c22';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, bale.y, bale.radius * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, bale.y, bale.radius * 0.3, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const block of world.obstacles) {
    const x = block.x - camX;
    if (x + block.w < -20 || x > VIEW.width + 20) continue;
    ctx.fillStyle = block.x >= 2560 ? '#7d6248' : '#6b4423';
    ctx.fillRect(x, block.y, block.w, block.h);
    ctx.fillStyle = 'rgba(255,243,214,0.25)';
    ctx.fillRect(x, block.y, block.w, 5);
  }
}

function drawOvens(ctx, world, camX, time) {
  for (const oven of world.ovens) {
    const x = oven.x - camX;
    if (x < -220 || x > VIEW.width + 220) continue;
    const mouthY = oven.y + oven.dirY * 26;
    if (oven.warning) {
      ctx.fillStyle = `rgba(255,120,40,${0.25 + 0.2 * Math.sin(time * 18)})`;
      ctx.fillRect(x - OVEN.halfWidth, oven.dirY > 0 ? mouthY : mouthY - OVEN.reach, OVEN.halfWidth * 2, OVEN.reach);
    }
    if (oven.blasting) {
      const grad = ctx.createLinearGradient(x, mouthY, x, mouthY + oven.dirY * OVEN.reach);
      grad.addColorStop(0, 'rgba(255,190,60,0.95)');
      grad.addColorStop(1, 'rgba(255,80,20,0.25)');
      ctx.fillStyle = grad;
      ctx.fillRect(x - OVEN.halfWidth, oven.dirY > 0 ? mouthY : mouthY - OVEN.reach, OVEN.halfWidth * 2, OVEN.reach);
    }
    ctx.fillStyle = '#3a3a42';
    ctx.fillRect(x - 42, oven.y - 30, 84, 60);
    ctx.fillStyle = oven.blasting ? '#ffb13c' : '#ff7a2e';
    ctx.fillRect(x - 30, oven.y - 16, 60, 32);
    ctx.fillStyle = '#1c1c22';
    ctx.fillRect(x - 30, oven.y - 16, 60, 7);
    ctx.fillStyle = CREAM;
    ctx.font = '700 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OVEN', x, oven.y + 4);
  }
}

function drawGate(ctx, camX, time) {
  const x = GATE.x - camX;
  if (x < -160 || x > VIEW.width + 160) return;
  ctx.fillStyle = '#2e5d2a';
  ctx.fillRect(x - 10, GATE.y - GATE.height / 2, GATE.width + 30, GATE.height);
  ctx.fillStyle = '#4d8a3a';
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.arc(x + 8 + i * 16, GATE.y - GATE.height / 2 + 24 + (i % 2) * 30, 20 + 3 * Math.sin(time * 2 + i), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = CREAM;
  ctx.font = '800 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FOREST', x + 25, GATE.y - 8);
  ctx.fillText('FREEDOM', x + 25, GATE.y + 18);
}

function drawCorn(ctx, world, camX, time) {
  for (const corn of world.corn) {
    if (corn.taken) continue;
    const x = corn.x - camX;
    if (x < -30 || x > VIEW.width + 30) continue;
    const y = corn.y + Math.sin(time * 3 + corn.bob) * 3;
    ctx.fillStyle = '#f2c230';
    ctx.beginPath();
    ctx.ellipse(x, y, 8, 13, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d8a2e';
    ctx.beginPath();
    ctx.ellipse(x - 5, y + 8, 5, 9, -0.7, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawTurkey(ctx, x, y, turkey, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (turkey.hurtLeft > 0 && Math.floor(turkey.hurtLeft * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  const flap = turkey.moving ? Math.sin(turkey.stepPhase) * 0.14 : 0;
  ctx.rotate(turkey.facing + Math.PI / 2 + flap * 0.2);
  // Tail fan behind the body.
  for (let i = -3; i <= 3; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#8a4b1d' : '#c46a24';
    ctx.beginPath();
    ctx.ellipse(i * 7, 24, 6, 17, i * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }
  // Body, wing, head, beak and wattle: the bird reads at a glance.
  ctx.fillStyle = '#6e3d16';
  ctx.beginPath();
  ctx.ellipse(0, 2, 19, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5426';
  ctx.beginPath();
  ctx.ellipse(-9, 4, 8, 15, 0.3 + flap, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(9, 4, 8, 15, -0.3 - flap, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a6fa5';
  ctx.beginPath();
  ctx.arc(0, -20, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a81d';
  ctx.beginPath();
  ctx.moveTo(-4, -27);
  ctx.lineTo(4, -27);
  ctx.lineTo(0, -37);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d63c2e';
  ctx.beginPath();
  ctx.ellipse(0, -13, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-4, -22, 3, 0, Math.PI * 2);
  ctx.arc(4, -22, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-4, -22, 1.5, 0, Math.PI * 2);
  ctx.arc(4, -22, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (turkey.hidden) {
    ctx.fillStyle = 'rgba(255,243,214,0.9)';
    ctx.font = '700 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDDEN', x, y - 44);
  }
}

export function drawFarmer(ctx, x, y, farmer) {
  ctx.save();
  ctx.translate(x, y);
  // Vision cone first, under the body, so the danger zone is unmistakable.
  ctx.fillStyle = farmer.mood === MOOD_CHASE ? 'rgba(214,60,46,0.20)' : 'rgba(255,220,120,0.16)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, FARMER.sightRange, farmer.facing - FARMER.sightHalfAngle, farmer.facing + FARMER.sightHalfAngle);
  ctx.closePath();
  ctx.fill();
  ctx.rotate(farmer.facing + Math.PI / 2);
  const stride = Math.sin(farmer.stepPhase) * 4;
  ctx.fillStyle = '#33506e';
  ctx.fillRect(-14, 14 + stride * 0.3, 11, 20);
  ctx.fillRect(3, 14 - stride * 0.3, 11, 20);
  ctx.fillStyle = '#4a6fa5';
  ctx.beginPath();
  ctx.ellipse(0, 2, 20, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a63c2e';
  ctx.fillRect(-20, -6, 40, 10);
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath();
  ctx.arc(0, -16, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b23a';
  ctx.beginPath();
  ctx.arc(0, -18, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -18, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9932a';
  ctx.beginPath();
  ctx.arc(0, -18, 7, 0, Math.PI * 2);
  ctx.fill();
  if (farmer.windupLeft > 0) {
    ctx.strokeStyle = '#d8dee8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(16, -6);
    ctx.lineTo(30, -26);
    ctx.stroke();
    ctx.fillStyle = '#d63c2e';
    ctx.font = '900 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 22, -34);
  }
  ctx.restore();
  if (farmer.mood === MOOD_CHASE || farmer.mood === MOOD_SUSPICIOUS || farmer.mood === MOOD_SEARCH) {
    ctx.fillStyle = farmer.mood === MOOD_CHASE ? '#d63c2e' : '#e8a13a';
    ctx.beginPath();
    ctx.arc(x, y - 52, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(farmer.mood === MOOD_CHASE ? '!' : '?', x, y - 46);
  }
}

function drawKnives(ctx, knives, camX) {
  for (const knife of knives) {
    const x = knife.x - camX;
    if (x < -40 || x > VIEW.width + 40) continue;
    ctx.save();
    ctx.translate(x, knife.y);
    ctx.rotate(knife.spin);
    ctx.fillStyle = '#d8dee8';
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(4, 2);
    ctx.lineTo(-4, 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(-2, 2, 4, 10);
    ctx.restore();
  }
}

function drawHud(ctx, state) {
  const { turkey, farmer, scoring } = state;
  ctx.fillStyle = 'rgba(43,22,8,0.82)';
  ctx.fillRect(0, 34, VIEW.width, 52);
  ctx.fillStyle = CREAM;
  ctx.textAlign = 'left';
  ctx.font = '800 24px Georgia, serif';
  ctx.fillText(`Score ${scoring.score}`, 18, 68);
  const meters = Math.max(0, Math.round((GATE.x - turkey.x) / 24));
  ctx.fillText(`Freedom ${meters}m`, 300, 68);
  ctx.fillText(`Corn ${turkey.cornHeld}`, 560, 68);
  ctx.fillText(state.zoneName, 760, 68);
  ctx.textAlign = 'right';
  ctx.fillText('Lives', VIEW.width - 150, 68);
  for (let i = 0; i < turkey.lives; i += 1) {
    ctx.fillStyle = '#d63c2e';
    ctx.beginPath();
    ctx.arc(VIEW.width - 118 + i * 30, 60, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stamina and dash readiness under the score bar.
  ctx.fillStyle = 'rgba(255,243,214,0.25)';
  ctx.fillRect(18, 94, 180, 10);
  ctx.fillStyle = '#7ec24a';
  ctx.fillRect(18, 94, 180 * (turkey.stamina / 100), 10);
  ctx.fillStyle = CREAM;
  ctx.textAlign = 'left';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('STAMINA', 18, 118);
  ctx.fillStyle = turkey.dashCooldownLeft <= 0 ? '#ffd94d' : 'rgba(255,243,214,0.35)';
  ctx.fillRect(210, 94, 90, 10);
  ctx.fillStyle = CREAM;
  ctx.fillText('GOBBLE-DASH', 210, 118);
  if (farmer.mood === MOOD_CHASE) {
    ctx.fillStyle = '#d63c2e';
    ctx.font = '900 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SPOTTED — RUN!', VIEW.width / 2, 118);
  }
}

function drawFloaters(ctx, scoring, camX) {
  ctx.textAlign = 'center';
  ctx.font = '800 18px Georgia, serif';
  for (const floater of scoring.floaters) {
    ctx.fillStyle = `rgba(255,217,77,${Math.min(1, floater.left * 1.6)})`;
    ctx.fillText(floater.text, floater.x - camX, floater.y);
  }
}

export function drawPlay(ctx, state) {
  const camX = cameraXFor(state.turkey);
  drawGround(ctx, camX);
  drawScenery(ctx, state.world, camX);
  drawZoneSigns(ctx, camX);
  drawOvens(ctx, state.world, camX, state.time);
  drawGate(ctx, camX, state.time);
  drawCorn(ctx, state.world, camX, state.time);
  drawFarmer(ctx, state.farmer.x - camX, state.farmer.y, state.farmer);
  drawTurkey(ctx, state.turkey.x - camX, state.turkey.y, state.turkey);
  drawKnives(ctx, state.knives, camX);
  drawFloaters(ctx, state.scoring, camX);
  drawHud(ctx, state);
  if (state.paused) {
    ctx.fillStyle = 'rgba(20,10,4,0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = CREAM;
    ctx.font = '900 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', VIEW.width / 2, VIEW.height / 2);
    ctx.font = '700 20px Georgia, serif';
    ctx.fillText('Press P to keep running', VIEW.width / 2, VIEW.height / 2 + 36);
  }
}

export function drawTitle(ctx, state) {
  const camX = 0;
  drawGround(ctx, camX);
  drawScenery(ctx, state.world, camX);
  drawCorn(ctx, state.world, camX, state.time);
  drawTurkey(ctx, 300, 430, { ...state.turkey, facing: 0.3, moving: true, stepPhase: state.time * 8 }, 2.1);
  drawFarmer(ctx, 980, 420, { ...state.farmer, facing: Math.PI, mood: MOOD_CHASE, stepPhase: state.time * 8 });
  ctx.fillStyle = 'rgba(43,22,8,0.88)';
  ctx.fillRect(240, 86, 800, 250);
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 4;
  ctx.strokeRect(240, 86, 800, 250);
  ctx.fillStyle = '#ffd94d';
  ctx.font = '900 58px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('NOT DINNER YET', VIEW.width / 2, 160);
  ctx.fillStyle = CREAM;
  ctx.font = '700 24px Georgia, serif';
  ctx.fillText('A turkey escape — outrun the farmer, dodge the oven', VIEW.width / 2, 198);
  ctx.fillText('and the carving knife, and reach the forest gate.', VIEW.width / 2, 230);
  ctx.font = '600 19px Georgia, serif';
  ctx.fillText('WASD / arrows move · Shift sprint · Space gobble-dash', VIEW.width / 2, 272);
  ctx.fillText('Click tosses corn to distract · Hide in hay bales', VIEW.width / 2, 300);
  ctx.fillStyle = '#d63c2e';
  ctx.fillRect(VIEW.width / 2 - 130, 520, 260, 58);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 28px Georgia, serif';
  ctx.fillText('START ESCAPE', VIEW.width / 2, 558);
  ctx.fillStyle = CREAM;
  ctx.font = '600 17px Georgia, serif';
  ctx.fillText('or press Enter', VIEW.width / 2, 606);
}

export function drawEnd(ctx, state, escaped) {
  drawPlay(ctx, { ...state, paused: false });
  ctx.fillStyle = escaped ? 'rgba(24,48,18,0.72)' : 'rgba(48,16,10,0.74)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = escaped ? '#a8e063' : '#ff8a6b';
  ctx.font = '900 56px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', VIEW.width / 2, 240);
  ctx.fillStyle = CREAM;
  ctx.font = '700 25px Georgia, serif';
  ctx.fillText(
    escaped ? 'The turkey reached the forest. Thanksgiving is safe — for the turkey.' : 'The farmer got his Thanksgiving dinner this time.',
    VIEW.width / 2, 288,
  );
  ctx.font = '800 30px Georgia, serif';
  ctx.fillText(`Score ${state.scoring.score}`, VIEW.width / 2, 344);
  ctx.font = '600 20px Georgia, serif';
  ctx.fillText(`Corn gathered ${state.scoring.cornCount} · Best ${state.best}`, VIEW.width / 2, 380);
  ctx.fillStyle = '#d63c2e';
  ctx.fillRect(VIEW.width / 2 - 130, 430, 260, 58);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 27px Georgia, serif';
  ctx.fillText('RUN AGAIN', VIEW.width / 2, 468);
  ctx.fillStyle = CREAM;
  ctx.font = '600 17px Georgia, serif';
  ctx.fillText('or press R', VIEW.width / 2, 516);
}
