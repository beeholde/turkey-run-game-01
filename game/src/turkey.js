// The player turkey: walking, sprinting on a stamina bar, a gobble-dash with
// a short burst of speed, a backward kick that can stun the farmer, and
// hiding in hay bales where the farmer's eyes slide past. Damage knocks the
// bird back and grants a blink of safety.

import { TURKEY } from './config.js';
import { insideHay, moveWithObstacles } from './world.js';

export function makeTurkey() {
  return {
    x: TURKEY.startX,
    y: TURKEY.startY,
    radius: TURKEY.radius,
    facing: 0,
    moving: false,
    sprinting: false,
    hidden: false,
    stamina: TURKEY.staminaMax,
    dashLeft: 0,
    dashCooldownLeft: 0,
    dashX: 1,
    dashY: 0,
    kickLeft: 0,
    kickCooldownLeft: 0,
    hurtLeft: 0,
    lives: TURKEY.lives,
    cornHeld: 2,
    stepPhase: 0,
  };
}

export function updateTurkey(turkey, input, world, dt, events) {
  const axisX = input.axisX();
  const axisY = input.axisY();
  const length = Math.hypot(axisX, axisY) || 1;
  const wantSprint = input.sprinting() && turkey.stamina > 1 && (axisX !== 0 || axisY !== 0);
  turkey.sprinting = wantSprint && turkey.dashLeft <= 0;

  if (input.takePress('space') && turkey.dashCooldownLeft <= 0 && turkey.dashLeft <= 0) {
    turkey.dashLeft = TURKEY.dashSeconds;
    turkey.dashCooldownLeft = TURKEY.dashCooldown;
    turkey.dashX = axisX !== 0 || axisY !== 0 ? axisX / length : Math.cos(turkey.facing);
    turkey.dashY = axisX !== 0 || axisY !== 0 ? axisY / length : Math.sin(turkey.facing);
    events.push({ type: 'dash' });
    events.push({ type: 'gobble' });
  }
  turkey.dashCooldownLeft = Math.max(0, turkey.dashCooldownLeft - dt);
  turkey.kickLeft = Math.max(0, turkey.kickLeft - dt);
  turkey.kickCooldownLeft = Math.max(0, turkey.kickCooldownLeft - dt);
  turkey.hurtLeft = Math.max(0, turkey.hurtLeft - dt);

  let speed = TURKEY.walkSpeed;
  if (turkey.sprinting) {
    speed = TURKEY.sprintSpeed;
    turkey.stamina = Math.max(0, turkey.stamina - TURKEY.staminaDrain * dt);
  } else {
    turkey.stamina = Math.min(TURKEY.staminaMax, turkey.stamina + TURKEY.staminaRegen * dt);
  }

  let dx = 0;
  let dy = 0;
  if (turkey.dashLeft > 0) {
    turkey.dashLeft -= dt;
    dx = turkey.dashX * TURKEY.dashSpeed * dt;
    dy = turkey.dashY * TURKEY.dashSpeed * dt;
    turkey.moving = true;
  } else if (axisX !== 0 || axisY !== 0) {
    dx = (axisX / length) * speed * dt;
    dy = (axisY / length) * speed * dt;
    turkey.facing = Math.atan2(axisY, axisX);
    turkey.moving = true;
  } else {
    turkey.moving = false;
  }
  if (turkey.moving) turkey.stepPhase += dt * (turkey.sprinting ? 16 : 10);
  moveWithObstacles(turkey, dx, dy, world);
  turkey.hidden = Boolean(insideHay(turkey.x, turkey.y, world.hayBales)) && !turkey.sprinting && turkey.dashLeft <= 0;
}

export function hurtTurkey(turkey, fromX, fromY, world, events) {
  if (turkey.hurtLeft > 0 || turkey.dashLeft > 0) return false;
  turkey.lives -= 1;
  turkey.hurtLeft = TURKEY.hurtSeconds;
  const dx = turkey.x - fromX;
  const dy = turkey.y - fromY;
  const length = Math.hypot(dx, dy) || 1;
  moveWithObstacles(turkey, (dx / length) * 90, (dy / length) * 90, world);
  events.push({ type: 'hurt' });
  return true;
}
