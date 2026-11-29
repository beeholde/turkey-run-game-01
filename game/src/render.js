// Everything the player sees, drawn big and readable at a glance: the autumn
// farm in three textured zones, a large turkey that can kick back, an upright
// farmer with hat and carving knife, telegraphed oven blasts with sabotage
// steam and valves, thrown corn decoys, and a HUD that shows score, lives,
// corn, stage progress, the pardon meter and the oven clock. All art is
// code, so the game ships no image files and every screenshot is a render
// of this same drawing.

import { ACTION, BOSS, FARMER, GATE, NIGHT, OVEN, VIEW, WORLD, ZONES } from './config.js';
import { MOOD_CHASE, MOOD_SEARCH, MOOD_SUSPICIOUS } from './farmer.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

const INK = '#2b1608';
const CREAM = '#fff3d6';
const GOLD = '#ffd94d';
const RED = '#d63c2e';

export function cameraXFor(turkey) {
  return Math.max(0, Math.min(WORLD.width - VIEW.width, turkey.x - VIEW.width / 2));
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function hash2(x, y) {
  let h = (x * 73856093) ^ (y * 19349663);
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) >>> 0) % 1000 / 1000;
}

function drawGround(ctx, camX) {
  for (const zone of ZONES) {
    const zx = zone.from - camX;
    const zw = zone.to - zone.from;
    if (zx + zw < 0 || zx > VIEW.width) continue;
    ctx.fillStyle = zone.ground;
    ctx.fillRect(zx, 0, zw, VIEW.height);
    if (zone.name === 'The Kitchen') {
      // Checker tiles so the kitchen reads as indoors at a glance.
      for (let tx = Math.floor(zone.from / 64) * 64; tx < zone.to; tx += 64) {
        for (let ty = 0; ty < VIEW.height; ty += 64) {
          if (((tx / 64) + (ty / 64)) % 2 === 0) continue;
          ctx.fillStyle = 'rgba(255,243,214,0.07)';
          ctx.fillRect(tx - camX, ty, 64, 64);
        }
      }
    } else if (zone.name === 'The Porch') {
      ctx.fillStyle = 'rgba(43,22,8,0.14)';
      for (let tx = Math.floor(zone.from / 64) * 64; tx < zone.to; tx += 64) {
        ctx.fillRect(tx - camX, 0, 3, VIEW.height);
      }
    } else if (zone.name === 'Garden Night') {
      // Fireflies and pale moonlit tufts in the dark garden.
      ctx.fillStyle = 'rgba(255,240,170,0.8)';
      for (let tx = Math.floor(zone.from / 70) * 70; tx < zone.to; tx += 70) {
        for (let ty = 120; ty < VIEW.height; ty += 80) {
          const fx = tx + hash2(tx, ty) * 40 - camX;
          const fy = ty + hash2(ty, tx) * 30;
          if (fx < -10 || fx > VIEW.width + 10) continue;
          ctx.beginPath();
          ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.strokeStyle = 'rgba(160,190,140,0.4)';
      ctx.lineWidth = 2;
      for (let tx = Math.floor(zone.from / 56) * 56; tx < zone.to; tx += 56) {
        for (let ty = 96; ty < VIEW.height; ty += 56) {
          if (ty > 290 && ty < 460) continue;
          const jx = tx + hash2(tx, ty) * 30 - camX;
          const jy = ty + hash2(ty, tx) * 24;
          if (jx < -20 || jx > VIEW.width + 20) continue;
          ctx.beginPath();
          ctx.moveTo(jx, jy);
          ctx.lineTo(jx - 4, jy - 9);
          ctx.moveTo(jx + 5, jy);
          ctx.lineTo(jx + 6, jy - 11);
          ctx.stroke();
        }
      }
    } else {
      // Grass tufts, placed by a fixed hash so the field never shimmers.
      ctx.strokeStyle = 'rgba(46,80,20,0.55)';
      ctx.lineWidth = 2;
      for (let tx = Math.floor(zone.from / 56) * 56; tx < zone.to; tx += 56) {
        for (let ty = 96; ty < VIEW.height; ty += 56) {
          if (ty > 290 && ty < 460) continue;
          const jx = tx + hash2(tx, ty) * 30 - camX;
          const jy = ty + hash2(ty, tx) * 24;
          if (jx < -20 || jx > VIEW.width + 20) continue;
          ctx.beginPath();
          ctx.moveTo(jx, jy);
          ctx.lineTo(jx - 4, jy - 9);
          ctx.moveTo(jx + 4, jy);
          ctx.lineTo(jx + 5, jy - 11);
          ctx.moveTo(jx + 8, jy);
          ctx.lineTo(jx + 12, jy - 8);
          ctx.stroke();
        }
      }
    }
    // The road east, with a stony edge.
    ctx.fillStyle = zone.path;
    ctx.fillRect(zx, 300, zw, 150);
    ctx.fillStyle = 'rgba(43,22,8,0.25)';
    ctx.fillRect(zx, 300, zw, 5);
    ctx.fillRect(zx, 445, zw, 5);
  }
  ctx.fillStyle = 'rgba(43,22,8,0.16)';
  for (let x = 40; x < WORLD.width; x += 90) {
    ctx.fillRect(x - camX, 300, 6, 150);
  }
}

function drawZoneSigns(ctx, camX) {
  ctx.textAlign = 'center';
  for (let i = 0; i < ZONES.length; i += 1) {
    const zone = ZONES[i];
    // A signpost where each stage begins, pointing onward to the next.
    const x = zone.from + 150 - camX;
    if (x > 150 && x < VIEW.width - 150) {
      ctx.fillStyle = '#4a2c10';
      ctx.fillRect(x - 5, 214, 10, 62);
      ctx.fillStyle = '#6b4423';
      rr(ctx, x - 142, 168, 284, 48, 8);
      ctx.fill();
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = CREAM;
      ctx.font = '800 17px Georgia, serif';
      ctx.fillText(`STAGE ${i + 1} · ${zone.name.toUpperCase()}`, x, 199);
    }
    const nx = zone.from + 640 - camX;
    if (nx > -160 && nx < VIEW.width + 160) {
      ctx.fillStyle = 'rgba(74,44,16,0.85)';
      rr(ctx, nx - 96, 664, 192, 34, 8);
      ctx.fill();
      ctx.fillStyle = CREAM;
      ctx.font = '700 17px Georgia, serif';
      ctx.fillText(zone.name.toUpperCase(), nx, 687);
    }
  }
}

function drawScenery(ctx, world, camX) {
  for (const tree of world.trees) {
    const x = tree.x - camX;
    if (x < -90 || x > VIEW.width + 90) continue;
    ctx.fillStyle = 'rgba(43,22,8,0.25)';
    ctx.beginPath();
    ctx.ellipse(x, tree.y + 16, tree.size * 0.8, 8, 0, 0, Math.PI * 2);
    ctx.fill();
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
    ctx.fillStyle = '#a83e14';
    ctx.beginPath();
    ctx.arc(x + tree.size * 0.3, tree.y - 2, tree.size * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const pumpkin of world.pumpkins) {
    const x = pumpkin.x - camX;
    if (x < -40 || x > VIEW.width + 40) continue;
    ctx.fillStyle = '#e07b24';
    ctx.beginPath();
    ctx.ellipse(x, pumpkin.y, pumpkin.size, pumpkin.size * 0.75, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b85c14';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, pumpkin.y, pumpkin.size * 0.55, pumpkin.size * 0.7, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#4d7c2a';
    ctx.fillRect(x - 2, pumpkin.y - pumpkin.size * 0.95, 4, 6);
  }
  for (const bale of world.hayBales) {
    const x = bale.x - camX;
    if (x < -90 || x > VIEW.width + 90) continue;
    ctx.fillStyle = 'rgba(43,22,8,0.25)';
    ctx.beginPath();
    ctx.ellipse(x, bale.y + bale.radius * 0.7, bale.radius * 0.9, 8, 0, 0, Math.PI * 2);
    ctx.fill();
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
    ctx.fillStyle = 'rgba(43,22,8,0.3)';
    ctx.fillRect(x + 4, block.y + 5, block.w, block.h);
    ctx.fillStyle = block.x >= 2560 ? '#8a6f52' : '#6b4423';
    ctx.fillRect(x, block.y, block.w, block.h);
    ctx.fillStyle = 'rgba(255,243,214,0.35)';
    ctx.fillRect(x, block.y, block.w, 5);
    ctx.strokeStyle = 'rgba(43,22,8,0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, block.y, block.w, block.h);
  }
}

function ovenClockText(oven) {
  if (oven.sabotagedLeft > 0) return `SAFE ${oven.sabotagedLeft.toFixed(1)}s`;
  if (oven.blasting) return 'BLAST!';
  const blastStart = OVEN.blastEvery - OVEN.blastSeconds;
  const seconds = oven.phase <= blastStart ? blastStart - oven.phase : OVEN.blastEvery - oven.phase + blastStart;
  return `${seconds.toFixed(1)}s`;
}

function drawOvenPill(ctx, x, y, text, fill) {
  ctx.fillStyle = fill;
  rr(ctx, x - 82, y - 16, 164, 32, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y + 6);
}

function drawOvens(ctx, world, camX, time, turkey) {
  for (const oven of world.ovens) {
    const x = oven.x - camX;
    if (x < -240 || x > VIEW.width + 240) continue;
    const mouthY = oven.y + oven.dirY * 40;
    const zoneY = oven.dirY > 0 ? mouthY : mouthY - OVEN.reach;
    const sabotaged = oven.sabotagedLeft > 0;
    if (oven.warning && !sabotaged) {
      // Striped danger zone: the blast is coming, move now.
      ctx.fillStyle = `rgba(255,120,40,${0.3 + 0.18 * Math.sin(time * 16)})`;
      ctx.fillRect(x - OVEN.halfWidth, zoneY, OVEN.halfWidth * 2, OVEN.reach);
      ctx.strokeStyle = 'rgba(214,60,46,0.8)';
      ctx.lineWidth = 3;
      ctx.strokeRect(x - OVEN.halfWidth, zoneY, OVEN.halfWidth * 2, OVEN.reach);
      ctx.fillStyle = RED;
      ctx.font = '900 30px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', x, zoneY + OVEN.reach / 2 + 10);
    }
    if (oven.blasting && !sabotaged) {
      const grad = ctx.createLinearGradient(x, mouthY, x, mouthY + oven.dirY * OVEN.reach);
      grad.addColorStop(0, 'rgba(255,210,80,0.97)');
      grad.addColorStop(0.5, 'rgba(255,140,40,0.9)');
      grad.addColorStop(1, 'rgba(255,70,15,0.35)');
      ctx.fillStyle = grad;
      ctx.fillRect(x - OVEN.halfWidth, zoneY, OVEN.halfWidth * 2, OVEN.reach);
      // Flame tongues licking across the aisle.
      ctx.fillStyle = 'rgba(255,230,140,0.9)';
      for (let i = 0; i < 5; i += 1) {
        const fx = x - OVEN.halfWidth + 12 + i * 20;
        const len = OVEN.reach * (0.55 + 0.3 * Math.sin(time * 22 + i * 1.7));
        ctx.beginPath();
        ctx.moveTo(fx - 8, mouthY);
        ctx.lineTo(fx + 8, mouthY);
        ctx.lineTo(fx, mouthY + oven.dirY * len);
        ctx.closePath();
        ctx.fill();
      }
    }
    // The oven body: riveted steel, a glowing mouth, a valve and a clock.
    ctx.fillStyle = 'rgba(43,22,8,0.35)';
    ctx.fillRect(x - 50, oven.y - 32, 104, 72);
    ctx.fillStyle = sabotaged ? '#31505a' : '#3a3a42';
    rr(ctx, x - 54, oven.y - 38, 108, 76, 8);
    ctx.fill();
    ctx.strokeStyle = '#16161c';
    ctx.lineWidth = 3;
    ctx.stroke();
    const glow = ctx.createLinearGradient(x, oven.y - 22, x, oven.y + 22);
    glow.addColorStop(0, sabotaged ? '#bfe8ef' : oven.blasting ? '#ffe28a' : '#ffb13c');
    glow.addColorStop(1, sabotaged ? '#6fa8b5' : '#ff6a1e');
    ctx.fillStyle = glow;
    rr(ctx, x - 40, oven.y - 22, 80, 44, 6);
    ctx.fill();
    ctx.fillStyle = '#1c1c22';
    ctx.fillRect(x - 40, oven.y - 22, 80, 8);
    ctx.fillStyle = '#fff8e6';
    ctx.font = '900 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OVEN', x, oven.y + 5);
    ctx.font = '900 12px Georgia, serif';
    ctx.fillText(ovenClockText(oven), x, oven.y + 24);
    ctx.fillStyle = '#9aa3b2';
    for (const rx of [-46, 46]) {
      ctx.beginPath();
      ctx.arc(x + rx, oven.y - 30, 3, 0, Math.PI * 2);
      ctx.arc(x + rx, oven.y + 30, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // The sabotage valve: a red wheel on the aisle side of the oven.
    const valveX = x + 44;
    const valveY = oven.y + oven.dirY * 30;
    ctx.strokeStyle = sabotaged ? '#7ec24a' : RED;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(valveX, valveY, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(valveX - 10, valveY);
    ctx.lineTo(valveX + 10, valveY);
    ctx.moveTo(valveX, valveY - 10);
    ctx.lineTo(valveX, valveY + 10);
    ctx.stroke();
    if (sabotaged) {
      // Steam vents while the sabotage holds the heat cycle back. The pill
      // sits aside on south ovens so the steam stays visible.
      for (let i = 0; i < 5; i += 1) {
        const puffX = valveX + Math.sin(time * 5 + i * 1.4) * 10;
        const puffY = valveY - 14 - i * 13 - Math.sin(time * 7 + i) * 3;
        ctx.fillStyle = `rgba(240,250,255,${0.85 - i * 0.1})`;
        ctx.beginPath();
        ctx.ellipse(puffX, puffY, 16 + i * 2, 10 + i, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      drawOvenPill(ctx, oven.dirY < 0 ? x - 96 : x, oven.y + oven.dirY * 72, `SABOTAGED ${oven.sabotagedLeft.toFixed(1)}s`, '#2e7d5b');
    } else if (turkey && Math.hypot(turkey.x - oven.x, turkey.y - oven.y) <= ACTION.sabotageRange) {
      drawOvenPill(ctx, x, oven.y + oven.dirY * 72, 'E · SABOTAGE', '#6b4423');
    }
  }
}

function drawGate(ctx, camX, time) {
  const x = GATE.x - camX;
  if (x < -220 || x > VIEW.width + 220) return;
  ctx.fillStyle = '#2e5d2a';
  rr(ctx, x - 78, GATE.y - GATE.height / 2 - 30, 156, GATE.height + 60, 18);
  ctx.fill();
  ctx.fillStyle = '#4d8a3a';
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.arc(x - 55 + i * 22, GATE.y - GATE.height / 2 - 8 + (i % 2) * 26, 22 + 3 * Math.sin(time * 2 + i), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(x - 66, GATE.y - 40, 12, 130);
  ctx.fillRect(x + 54, GATE.y - 40, 12, 130);
  ctx.fillStyle = '#6b4423';
  rr(ctx, x - 72, GATE.y - 26, 144, 58, 8);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.font = '900 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FOREST GATE', x, GATE.y - 2);
  ctx.font = '800 16px Georgia, serif';
  ctx.fillText('FREEDOM →', x, GATE.y + 20);
}

function drawCorn(ctx, world, camX, time) {
  for (const corn of world.corn) {
    if (corn.taken) continue;
    const x = corn.x - camX;
    if (x < -30 || x > VIEW.width + 30) continue;
    const y = corn.y + Math.sin(time * 3 + corn.bob) * 3;
    ctx.fillStyle = '#f2c230';
    ctx.beginPath();
    ctx.ellipse(x, y, 9, 14, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9932a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y, 9, 14, 0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#5d8a2e';
    ctx.beginPath();
    ctx.ellipse(x - 6, y + 9, 5, 9, -0.7, 0, Math.PI * 2);
    ctx.fill();
  }
}

// A rescue cage: steel bars, a flock-mate waiting inside, and a pill that
// says what to do. Once freed the door stands open and the pill flips.
function drawCages(ctx, world, camX, time) {
  for (const cage of world.cages || []) {
    const x = cage.x - camX;
    if (x < -140 || x > VIEW.width + 140) continue;
    const y = cage.y;
    ctx.fillStyle = 'rgba(43,22,8,0.3)';
    ctx.beginPath();
    ctx.ellipse(x, y + 46, 58, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    if (!cage.freed) {
      drawTurkey(ctx, x, y + 6, {
        facing: 0.3, moving: false, stepPhase: time * 2, hidden: false,
        hurtLeft: 0, dashLeft: 0, kickLeft: 0,
      }, 1.05);
    }
    ctx.strokeStyle = '#9aa3b2';
    ctx.lineWidth = 5;
    ctx.strokeRect(x - 52, y - 48, 104, 92);
    ctx.lineWidth = 4;
    for (let i = -3; i <= 3; i += 1) {
      if (cage.freed && i > 0) continue; // the door side stands open
      ctx.beginPath();
      ctx.moveTo(x + i * 14, y - 48);
      ctx.lineTo(x + i * 14, y + 44);
      ctx.stroke();
    }
    ctx.fillStyle = '#3a3a42';
    ctx.fillRect(x - 56, y - 56, 112, 10);
    ctx.fillStyle = cage.freed ? '#2e7d5b' : GOLD;
    rr(ctx, x - 52, y - 92, 104, 28, 14);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = cage.freed ? '#ffffff' : INK;
    ctx.font = '900 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(cage.freed ? 'FREED ✓' : 'RESCUE!', x, y - 72);
  }
}

// Golden corn relics: bigger than corn, ringed with light, worth collecting.
function drawRelics(ctx, world, camX, time) {
  for (const relic of world.relics || []) {
    if (relic.taken) continue;
    const x = relic.x - camX;
    if (x < -60 || x > VIEW.width + 60) continue;
    const y = relic.y + Math.sin(time * 2.6 + relic.bob) * 4;
    const pulse = 1 + Math.sin(time * 4 + relic.bob) * 0.1;
    ctx.strokeStyle = 'rgba(255,217,77,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, y + 16, 26 * pulse, 10 * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,217,77,0.22)';
    ctx.beginPath();
    ctx.arc(x, y, 30 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.ellipse(x, y, 13, 21, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9932a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(x, y, 13, 21, 0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#fff3d6';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      const sx = x + Math.cos(time * 3 + i * 1.7 + relic.bob) * 24;
      const sy = y + Math.sin(time * 3 + i * 1.7 + relic.bob) * 18;
      ctx.beginPath();
      ctx.moveTo(sx - 5, sy);
      ctx.lineTo(sx + 5, sy);
      ctx.moveTo(sx, sy - 5);
      ctx.lineTo(sx, sy + 5);
      ctx.stroke();
    }
  }
}

function drawDecoys(ctx, decoys, camX, time) {
  for (const decoy of decoys) {
    const x = decoy.x - camX;
    if (x < -50 || x > VIEW.width + 50) continue;
    const pulse = 1 + Math.sin(time * 6) * 0.08;
    ctx.strokeStyle = 'rgba(255,217,77,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, decoy.y + 8, 24 * pulse, 10 * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = -1; i <= 1; i += 1) {
      ctx.fillStyle = '#f2c230';
      ctx.beginPath();
      ctx.ellipse(x + i * 11, decoy.y + Math.abs(i) * 3, 7, 11, 0.4 + i * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c9932a';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(43,22,8,0.85)';
    rr(ctx, x - 34, decoy.y - 34, 68, 20, 10);
    ctx.fill();
    ctx.fillStyle = CREAM;
    ctx.font = '800 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('DECOY', x, decoy.y - 20);
  }
}

export function drawTurkey(ctx, x, y, turkey, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(43,22,8,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 26, 26, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  if (turkey.hurtLeft > 0 && Math.floor(turkey.hurtLeft * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  const flap = turkey.moving ? Math.sin(turkey.stepPhase) * 0.16 : 0;
  ctx.rotate(turkey.facing + Math.PI / 2 + flap * 0.2);
  if (turkey.dashLeft > 0) {
    // Gobble-dash speed streaks trailing behind the tail fan.
    ctx.strokeStyle = 'rgba(255,243,214,0.75)';
    ctx.lineWidth = 3;
    for (const sx of [-17, 0, 17]) {
      ctx.beginPath();
      ctx.moveTo(sx, 50);
      ctx.lineTo(sx, 74);
      ctx.stroke();
    }
  }
  // A cream halo ring keeps the bird readable on any ground.
  ctx.strokeStyle = 'rgba(255,243,214,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 4, 30, 34, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Tail fan with pale tips, fanned wide behind the body.
  for (let i = -3; i <= 3; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#8a4b1d' : '#c46a24';
    ctx.beginPath();
    ctx.ellipse(i * 9, 30, 7.5, 21, i * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2d492';
    ctx.beginPath();
    ctx.ellipse(i * 9 - Math.sin(i * 0.17) * 18, 30 + Math.cos(i * 0.17) * 18, 4, 6, i * 0.17, 0, Math.PI * 2);
    ctx.fill();
  }
  // Body, wings, blue head, beak and wattle: the bird reads at a glance.
  ctx.fillStyle = '#6e3d16';
  ctx.beginPath();
  ctx.ellipse(0, 2, 23, 29, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#96602c';
  ctx.beginPath();
  ctx.ellipse(-11, 5, 9, 18, 0.3 + flap, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(11, 5, 9, 18, -0.3 - flap, 0, Math.PI * 2);
  ctx.fill();
  if (turkey.kickLeft > 0) {
    // The fight-back kick: one orange leg drives backward into the farmer.
    ctx.strokeStyle = '#f2a81d';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.lineTo(0, 56);
    ctx.stroke();
    ctx.fillStyle = '#f2a81d';
    ctx.beginPath();
    ctx.ellipse(0, 62, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,243,214,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 62, 20, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 62, 28, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
  }
  ctx.fillStyle = '#4a6fa5';
  ctx.beginPath();
  ctx.arc(0, -24, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a81d';
  ctx.beginPath();
  ctx.moveTo(-5, -33);
  ctx.lineTo(5, -33);
  ctx.lineTo(0, -46);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.ellipse(0, -15, 5, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-5, -27, 4, 0, Math.PI * 2);
  ctx.arc(5, -27, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-5, -27, 2, 0, Math.PI * 2);
  ctx.arc(5, -27, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (turkey.hidden) {
    ctx.fillStyle = 'rgba(43,22,8,0.85)';
    rr(ctx, x - 38, y - 62, 76, 22, 11);
    ctx.fill();
    ctx.fillStyle = CREAM;
    ctx.font = '800 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDDEN', x, y - 47);
  }
}

export function drawFarmer(ctx, x, y, farmer, scale = 1) {
  const stunned = farmer.stunLeft > 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(43,22,8,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 34 * scale, 30 * scale, 8 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!stunned) {
    // Vision cone first, under the body, edged so the danger zone is plain.
    ctx.fillStyle = farmer.mood === MOOD_CHASE ? 'rgba(214,60,46,0.22)' : 'rgba(255,220,120,0.17)';
    ctx.strokeStyle = farmer.mood === MOOD_CHASE ? 'rgba(214,60,46,0.55)' : 'rgba(232,177,58,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, FARMER.sightRange, farmer.facing - FARMER.sightHalfAngle, farmer.facing + FARMER.sightHalfAngle);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.scale(scale, scale);
  // The body stays upright enough to read as a farmer at a glance: straw
  // hat, red shirt, blue overalls, boots, and the knife in his hand. The
  // vision cone and knife angle carry his facing.
  ctx.rotate(Math.cos(farmer.facing) * 0.05 + (stunned ? Math.sin(farmer.stepPhase) * 0.04 : 0));
  const stride = Math.sin(farmer.stepPhase) * 4;
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(-17, 28 + stride * 0.25, 13, 8);
  ctx.fillRect(4, 28 - stride * 0.25, 13, 8);
  ctx.fillStyle = '#33506e';
  ctx.fillRect(-16, 12 + stride * 0.25, 12, 18);
  ctx.fillRect(4, 12 - stride * 0.25, 12, 18);
  ctx.fillStyle = '#a63c2e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a6fa5';
  ctx.fillRect(-15, -3, 30, 20);
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(-9, 3, 2.5, 0, Math.PI * 2);
  ctx.arc(9, 3, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Arms: the left hangs down, the right carries the carving knife.
  ctx.strokeStyle = '#a63c2e';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-20, 2);
  ctx.lineTo(-28, 16);
  ctx.stroke();
  const raised = farmer.windupLeft > 0;
  const handSide = Math.cos(farmer.facing) >= 0 ? 1 : -1;
  const handX = handSide * (raised ? 30 : 25);
  const handY = raised ? -24 : stunned ? 14 : 8;
  ctx.beginPath();
  ctx.moveTo(handSide * 20, -2);
  ctx.lineTo(handX, handY);
  ctx.stroke();
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(stunned ? 1.1 : farmer.facing);
  ctx.fillStyle = '#e8edf5';
  ctx.beginPath();
  ctx.moveTo(0, -5);
  ctx.lineTo(38, 0);
  ctx.lineTo(0, 5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-11, -3, 11, 6);
  ctx.restore();
  if (raised) {
    ctx.fillStyle = RED;
    ctx.font = '900 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 34, -42);
  }
  // Head, angry eyes (or stunned crosses), and the wide straw hat.
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath();
  ctx.arc(0, -22, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  if (stunned) {
    for (const eyeX of [-5, 5]) {
      ctx.beginPath();
      ctx.moveTo(eyeX - 3, -24);
      ctx.lineTo(eyeX + 3, -18);
      ctx.moveTo(eyeX + 3, -24);
      ctx.lineTo(eyeX - 3, -18);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-5, -21, 2, 0, Math.PI * 2);
    ctx.arc(5, -21, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-9, -27);
    ctx.lineTo(-2, -24);
    ctx.moveTo(9, -27);
    ctx.lineTo(2, -24);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8b23a';
  ctx.beginPath();
  ctx.ellipse(0, -29, 27, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -30, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = RED;
  ctx.fillRect(-13, -32, 26, 4);
  ctx.restore();

  if (stunned) {
    // Stars circle his hat while the kick stun holds.
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i += 1) {
      const angle = farmer.stepPhase * 0.7 + i * (Math.PI * 2 / 5);
      const starX = x + Math.cos(angle) * 24 * scale;
      const starY = y - 52 * scale + Math.sin(angle) * 8 * scale;
      ctx.beginPath();
      ctx.moveTo(starX - 6, starY);
      ctx.lineTo(starX + 6, starY);
      ctx.moveTo(starX, starY - 6);
      ctx.lineTo(starX, starY + 6);
      ctx.stroke();
    }
    ctx.fillStyle = GOLD;
    rr(ctx, x - 54, y - 92 * scale, 108, 28, 14);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = '900 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('STUNNED', x, y - 92 * scale + 20);
  } else if (farmer.mood === MOOD_CHASE || farmer.mood === MOOD_SUSPICIOUS || farmer.mood === MOOD_SEARCH) {
    ctx.fillStyle = farmer.mood === MOOD_CHASE ? RED : '#e8a13a';
    ctx.beginPath();
    ctx.arc(x, y - 72 * scale, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 21px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(farmer.mood === MOOD_CHASE ? '!' : '?', x, y - 72 * scale + 7);
  }
  if (farmer.boss) {
    // The boss health bar floats above everything else on him: three kicks
    // empty it, and the label names the fight.
    const barW = 190;
    const barX = x - barW / 2;
    const barY = y - 132 * scale;
    ctx.fillStyle = 'rgba(36,17,5,0.92)';
    rr(ctx, barX - 8, barY - 30, barW + 16, 52, 10);
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.font = '900 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(farmer.bossDown ? 'FARMER — BOSS DOWN!' : 'FARMER — BOSS', x, barY - 10);
    ctx.fillStyle = 'rgba(255,243,214,0.25)';
    rr(ctx, barX, barY, barW, 14, 7);
    ctx.fill();
    const fraction = Math.max(0, Math.min(1, farmer.bossHp / BOSS.maxHp));
    ctx.fillStyle = fraction > 0.35 ? RED : '#ff8a3c';
    if (fraction > 0) {
      rr(ctx, barX, barY, barW * fraction, 14, 7);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 11px Georgia, serif';
    ctx.fillText(`HP ${Math.round(farmer.bossHp)}`, x, barY + 11);
  }
}

function drawKnives(ctx, knives, camX) {
  for (const knife of knives) {
    const x = knife.x - camX;
    if (x < -60 || x > VIEW.width + 60) continue;
    // A fading trail so the thrown carving knife reads mid-flight.
    for (let k = 3; k >= 0; k -= 1) {
      ctx.save();
      ctx.translate(x - knife.vx * 0.028 * k, knife.y - knife.vy * 0.028 * k);
      ctx.scale(1.4, 1.4);
      ctx.rotate(knife.spin - k * 0.5);
      ctx.globalAlpha = k === 0 ? 1 : 0.22;
      ctx.fillStyle = '#e8edf5';
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.lineTo(6, 3);
      ctx.lineTo(-6, 3);
      ctx.closePath();
      ctx.fill();
      if (k === 0) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.fillStyle = '#6b4423';
      ctx.fillRect(-2.5, 3, 5, 12);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
}

function drawHeart(ctx, x, y, filled) {
  ctx.beginPath();
  ctx.moveTo(x, y + 8);
  ctx.bezierCurveTo(x - 14, y - 4, x - 8, y - 14, x, y - 6);
  ctx.bezierCurveTo(x + 8, y - 14, x + 14, y - 4, x, y + 8);
  ctx.closePath();
  if (filled) {
    ctx.fillStyle = RED;
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(255,243,214,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function hudOvenClockText(state) {
  const { turkey, world } = state;
  let nearestDistance = Infinity;
  let safeLeft = 0;
  for (const oven of world.ovens) {
    const distance = Math.hypot(turkey.x - oven.x, turkey.y - oven.y);
    nearestDistance = Math.min(nearestDistance, distance);
    if (oven.sabotagedLeft > 0 && distance < 340) {
      safeLeft = Math.max(safeLeft, oven.sabotagedLeft);
    }
  }
  if (nearestDistance > 560) return '--';
  if (safeLeft > 0) return `SAFE ${safeLeft.toFixed(1)}s`;
  if (world.ovens.some((oven) => oven.blasting && oven.sabotagedLeft <= 0)) return 'BLAST!';
  const blastStart = OVEN.blastEvery - OVEN.blastSeconds;
  let soonest = Infinity;
  for (const oven of world.ovens) {
    if (oven.sabotagedLeft > 0) continue;
    const seconds = oven.phase <= blastStart ? blastStart - oven.phase : OVEN.blastEvery - oven.phase + blastStart;
    soonest = Math.min(soonest, seconds);
  }
  return Number.isFinite(soonest) ? `${soonest.toFixed(1)}s` : '--';
}

function drawHudBar(ctx, x, y, w, fraction, fill, label, valueText = '') {
  ctx.fillStyle = 'rgba(255,243,214,0.25)';
  rr(ctx, x, y, w, 12, 6);
  ctx.fill();
  ctx.fillStyle = fill;
  rr(ctx, x, y, w * Math.max(0, Math.min(1, fraction)), 12, 6);
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.font = '800 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y + 28);
  if (valueText) {
    ctx.textAlign = 'right';
    ctx.fillText(valueText, x + w, y + 28);
  }
}

function drawHud(ctx, state) {
  const { turkey, farmer, scoring } = state;
  ctx.fillStyle = '#241105';
  ctx.fillRect(0, 0, VIEW.width, 96);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 96, VIEW.width, 3);
  ctx.fillStyle = CREAM;
  ctx.textAlign = 'left';
  ctx.font = '900 30px Georgia, serif';
  ctx.fillText(`SCORE ${scoring.score}`, 18, 42);
  ctx.font = '700 15px Georgia, serif';
  ctx.fillStyle = 'rgba(255,243,214,0.75)';
  ctx.fillText('PARDON SQUAD', 18, 70);
  // Stage progress track: the five stages of the road east.
  const trackX = 400;
  const trackW = 430;
  ctx.strokeStyle = 'rgba(255,243,214,0.4)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(trackX, 34);
  ctx.lineTo(trackX + trackW, 34);
  ctx.stroke();
  const stops = ZONES.map((zone, i) => ({ at: i === ZONES.length - 1 ? 1 : zone.from / 3840, label: zone.short }));
  ctx.textAlign = 'center';
  for (const stop of stops) {
    const sx = trackX + stop.at * trackW;
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(sx, 34, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = CREAM;
    ctx.font = '700 11px Georgia, serif';
    ctx.fillText(stop.label, sx, 60);
  }
  const progress = Math.max(0, Math.min(1, turkey.x / GATE.x));
  ctx.fillStyle = '#7ec24a';
  ctx.beginPath();
  ctx.arc(trackX + progress * trackW, 34, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
  const meters = Math.max(0, Math.round((GATE.x - turkey.x) / 24));
  ctx.fillStyle = CREAM;
  ctx.font = '800 17px Georgia, serif';
  ctx.fillText(`FREEDOM ${meters}m`, trackX + trackW / 2, 84);
  // Corn and lives on the right.
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.ellipse(884, 36, 8, 12, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.textAlign = 'left';
  ctx.font = '900 26px Georgia, serif';
  ctx.fillText(`× ${turkey.cornHeld}`, 900, 45);
  ctx.font = '700 12px Georgia, serif';
  ctx.fillText('CORN DECOYS', 884, 70);
  ctx.font = '900 20px Georgia, serif';
  ctx.fillText('LIVES', 1052, 42);
  for (let i = 0; i < 3; i += 1) {
    drawHeart(ctx, 1140 + i * 36, 38, i < turkey.lives);
  }
  // Second row: stamina, dash, kick, pardon, oven clock and stage. The
  // backing strip keeps kitchen ovens behind the HUD from colliding with it.
  ctx.fillStyle = 'rgba(36,17,5,0.9)';
  ctx.fillRect(0, 99, VIEW.width, 44);
  ctx.fillStyle = 'rgba(255,217,77,0.55)';
  ctx.fillRect(0, 143, VIEW.width, 2);
  drawHudBar(ctx, 18, 108, 150, turkey.stamina / 100, '#7ec24a', 'STAMINA');
  drawHudBar(ctx, 180, 108, 105, turkey.dashCooldownLeft <= 0 ? 1 : 0.25, GOLD, 'DASH SPACE');
  drawHudBar(ctx, 297, 108, 105, turkey.kickCooldownLeft <= 0 ? 1 : 0.25, '#f2a81d', 'KICK F');
  drawHudBar(ctx, 414, 108, 230, scoring.pardon / 100, scoring.pardon >= 100 ? '#7ec24a' : GOLD, 'PARDON', `${Math.round(scoring.pardon)}%`);
  const ovenText = hudOvenClockText(state);
  drawHudBar(ctx, 656, 108, 176, ovenText === 'BLAST!' ? 1 : ovenText === '--' ? 0.12 : 0.55, ovenText.startsWith('SAFE') ? '#7ec24a' : ovenText === '--' ? '#8a7156' : '#ff8a3c', 'OVEN CLOCK', ovenText);
  // Squad and relic counters: the two collections the run is judged by.
  ctx.textAlign = 'left';
  ctx.font = '900 16px Georgia, serif';
  ctx.fillStyle = '#a8e063';
  ctx.fillText(`RESCUED ${scoring.rescued || 0}/2`, 850, 122);
  ctx.fillStyle = GOLD;
  ctx.fillText(`RELICS ${scoring.relicCount || 0}/6`, 850, 140);
  const stageIndex = ZONES.findIndex((zone) => zone.name === state.zoneName);
  ctx.textAlign = 'right';
  ctx.font = '900 19px Georgia, serif';
  ctx.fillStyle = CREAM;
  ctx.fillText(`STAGE ${stageIndex + 1}/5 · ${state.zoneName.toUpperCase()}`, VIEW.width - 18, 124);
  if (farmer.stunLeft > 0) {
    ctx.fillStyle = GOLD;
    rr(ctx, VIEW.width / 2 - 170, 150, 340, 40, 20);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = '900 23px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('STUNNED — BREAK AWAY!', VIEW.width / 2, 179);
  } else if (farmer.mood === MOOD_CHASE) {
    ctx.fillStyle = RED;
    rr(ctx, VIEW.width / 2 - 150, 150, 300, 40, 20);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SPOTTED — RUN!', VIEW.width / 2, 179);
  } else if (farmer.mood === MOOD_SEARCH || farmer.mood === MOOD_SUSPICIOUS) {
    ctx.fillStyle = '#e8a13a';
    rr(ctx, VIEW.width / 2 - 140, 150, 280, 40, 20);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = '900 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HE IS SEARCHING…', VIEW.width / 2, 179);
  }
}

function drawFloaters(ctx, scoring, camX) {
  ctx.textAlign = 'center';
  ctx.font = '900 21px Georgia, serif';
  for (const floater of scoring.floaters) {
    const alpha = Math.min(1, floater.left * 1.6);
    ctx.lineWidth = 4;
    ctx.strokeStyle = `rgba(43,22,8,${alpha})`;
    ctx.strokeText(floater.text, floater.x - camX, floater.y);
    ctx.fillStyle = `rgba(255,217,77,${alpha})`;
    ctx.fillText(floater.text, floater.x - camX, floater.y);
  }
}

export function drawPlay(ctx, state) {
  const camX = cameraXFor(state.turkey);
  drawGround(ctx, camX);
  drawScenery(ctx, state.world, camX);
  drawZoneSigns(ctx, camX);
  drawOvens(ctx, state.world, camX, state.time, state.turkey);
  drawGate(ctx, camX, state.time);
  drawCorn(ctx, state.world, camX, state.time);
  drawRelics(ctx, state.world, camX, state.time);
  drawCages(ctx, state.world, camX, state.time);
  drawDecoys(ctx, state.decoys || [], camX, state.time);
  drawFarmer(ctx, state.farmer.x - camX, state.farmer.y, state.farmer, state.farmer.boss ? BOSS.scale : 1.55);
  for (const follower of state.followers || []) {
    drawTurkey(ctx, follower.x - camX, follower.y, follower, 1.15);
  }
  drawTurkey(ctx, state.turkey.x - camX, state.turkey.y, state.turkey, 1.7);
  drawKnives(ctx, state.knives, camX);
  // Garden Night: darkness closes in beyond the lantern's reach. The HUD
  // and floaters stay bright; only the world dims.
  if (state.turkey.x >= NIGHT.from && state.turkey.x < NIGHT.to) {
    const lanternX = state.turkey.x - camX;
    const lantern = ctx.createRadialGradient(lanternX, state.turkey.y, 60, lanternX, state.turkey.y, NIGHT.lanternRadius);
    lantern.addColorStop(0, 'rgba(8,10,34,0)');
    lantern.addColorStop(0.65, 'rgba(8,10,34,0.28)');
    lantern.addColorStop(1, 'rgba(8,10,34,0.66)');
    ctx.fillStyle = lantern;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.strokeStyle = 'rgba(255,220,130,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(lanternX, state.turkey.y, NIGHT.lanternRadius * 0.62, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawFloaters(ctx, state.scoring, camX);
  if (state.farmer.mood === MOOD_CHASE) {
    ctx.strokeStyle = `rgba(214,60,46,${0.5 + 0.25 * Math.sin(state.time * 6)})`;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, VIEW.width - 10, VIEW.height - 10);
  }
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
  drawGround(ctx, 0);
  drawScenery(ctx, state.world, 0);
  drawCorn(ctx, state.world, 0, state.time);
  ctx.fillStyle = 'rgba(36,17,5,0.94)';
  rr(ctx, 150, 40, 980, 362, 16);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.font = '900 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PARDON SQUAD', VIEW.width / 2, 118);
  ctx.fillStyle = CREAM;
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText('No turkey left behind: free your flock, kick the boss farmer,', VIEW.width / 2, 158);
  ctx.fillText('sabotage the ovens, and reach the forest gate.', VIEW.width / 2, 186);
  // The five-stage map: the whole campaign on one road, stage 1 lit.
  const mapY = 232;
  const mapFrom = 290;
  const mapTo = 990;
  ctx.strokeStyle = 'rgba(255,217,77,0.7)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(mapFrom, mapY);
  ctx.lineTo(mapTo, mapY);
  ctx.stroke();
  ZONES.forEach((zone, i) => {
    const nx = mapFrom + (i / (ZONES.length - 1)) * (mapTo - mapFrom);
    ctx.fillStyle = i === 0 ? GOLD : i === ZONES.length - 1 ? '#2e5d2a' : '#6b4423';
    ctx.beginPath();
    ctx.arc(nx, mapY, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = i === 0 ? INK : CREAM;
    ctx.font = '900 17px Georgia, serif';
    ctx.fillText(`${i + 1}`, nx, mapY + 6);
    ctx.fillStyle = CREAM;
    ctx.font = '800 14px Georgia, serif';
    ctx.fillText(zone.short, nx, mapY + 44);
    if (zone.name === 'Garden Night') {
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(nx + 26, mapY - 26, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(36,17,5,0.94)';
      ctx.beginPath();
      ctx.arc(nx + 30, mapY - 29, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    if (zone.name === 'The Kitchen') {
      ctx.fillStyle = RED;
      ctx.font = '900 13px Georgia, serif';
      ctx.fillText('★ BOSS', nx, mapY - 30);
    }
  });
  // The fight-back actions, named before the run starts.
  const actions = [
    { text: 'F · KICK', w: 118 },
    { text: 'E · SABOTAGE OVEN', w: 190 },
    { text: 'CLICK · CORN DECOY', w: 190 },
    { text: 'WALK UP · RESCUE', w: 180 },
  ];
  let actionX = VIEW.width / 2 - 345;
  ctx.font = '800 15px Georgia, serif';
  for (const action of actions) {
    ctx.fillStyle = '#3a2410';
    rr(ctx, actionX, 294, action.w, 32, 16);
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = CREAM;
    ctx.fillText(action.text, actionX + action.w / 2, 315);
    actionX += action.w + 14;
  }
  ctx.fillStyle = CREAM;
  ctx.font = '600 18px Georgia, serif';
  ctx.fillText('WASD / arrows move · Shift sprint · Space dash · Hide in hay bales', VIEW.width / 2, 356);
  ctx.fillText('Collect 6 golden relics · Fill PARDON to stun the farmer', VIEW.width / 2, 382);
  // The squad on parade: the leader and two rescued followers.
  drawTurkey(ctx, 300, 500, { ...state.turkey, facing: 0.18, moving: true, stepPhase: state.time * 8, kickLeft: 0 }, 1.9);
  drawTurkey(ctx, 160, 572, { ...state.turkey, facing: 0.3, moving: true, stepPhase: state.time * 8 + 1, kickLeft: 0, hidden: false, hurtLeft: 0, dashLeft: 0 }, 1.25);
  drawTurkey(ctx, 438, 582, { ...state.turkey, facing: 0.05, moving: true, stepPhase: state.time * 8 + 2, kickLeft: 0, hidden: false, hurtLeft: 0, dashLeft: 0 }, 1.25);
  drawFarmer(ctx, 1010, 640, { ...state.farmer, facing: Math.PI - 0.15, mood: MOOD_CHASE, windupLeft: 0.4, stunLeft: 0, stepPhase: state.time * 8, boss: true, bossHp: 66, bossDown: false }, 1.5);
  ctx.fillStyle = RED;
  rr(ctx, VIEW.width / 2 - 150, 520, 300, 62, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 30px Georgia, serif';
  ctx.fillText('START ESCAPE', VIEW.width / 2, 561);
  ctx.fillStyle = CREAM;
  ctx.font = '600 17px Georgia, serif';
  ctx.fillText('or press Enter', VIEW.width / 2, 612);
}

export function drawEnd(ctx, state, escaped) {
  drawPlay(ctx, { ...state, paused: false, farmer: { ...state.farmer, mood: 'patrol', stunLeft: 0 } });
  ctx.fillStyle = escaped ? 'rgba(24,48,18,0.42)' : 'rgba(48,16,10,0.5)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  if (escaped) {
    // Falling autumn leaves celebrate the escape.
    for (let i = 0; i < 26; i += 1) {
      const lx = (i * 173 + Math.sin(state.time * 1.3 + i) * 24) % VIEW.width;
      const ly = (i * 97 + state.time * 40) % VIEW.height;
      ctx.fillStyle = i % 2 === 0 ? '#e08a2e' : '#c65a1e';
      ctx.beginPath();
      ctx.ellipse(lx, ly, 7, 4, i * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // The panel sits left so the escaped turkey and forest gate stay visible.
  const panelX = 150;
  const panelY = 150;
  const panelW = 410;
  const panelCenter = panelX + panelW / 2;
  ctx.fillStyle = 'rgba(36,17,5,0.92)';
  rr(ctx, panelX, panelY, panelW, 380, 18);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = escaped ? '#a8e063' : '#ff8a6b';
  ctx.font = '900 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', panelCenter, 238);
  ctx.fillStyle = CREAM;
  ctx.font = '700 20px Georgia, serif';
  ctx.fillText(
    escaped ? 'Pardon earned. The squad is free.' : 'The farmer wins this round.',
    panelCenter, 278,
  );
  const stats = [
    { label: 'SCORE', value: `${state.scoring.score}` },
    { label: 'RESCUED', value: `${state.scoring.rescued || 0}/2` },
    { label: 'RELICS', value: `${state.scoring.relicCount || 0}/6` },
  ];
  for (let i = 0; i < stats.length; i += 1) {
    const sx = panelCenter - 120 + i * 120;
    ctx.fillStyle = GOLD;
    ctx.font = '900 32px Georgia, serif';
    ctx.fillText(stats[i].value, sx, 348);
    ctx.fillStyle = CREAM;
    ctx.font = '800 14px Georgia, serif';
    ctx.fillText(stats[i].label, sx, 374);
  }
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText(`Pardon ${Math.round(state.scoring.pardon || 0)}% · Best ${state.best} · Corn ${state.scoring.cornCount}`, panelCenter, 398);
  ctx.fillStyle = RED;
  rr(ctx, panelCenter - 140, 408, 280, 60, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 28px Georgia, serif';
  ctx.fillText('RUN AGAIN', panelCenter, 447);
  ctx.fillStyle = CREAM;
  ctx.font = '600 16px Georgia, serif';
  ctx.fillText('or press R', panelCenter, 496);
}
