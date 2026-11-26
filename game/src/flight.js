import { WORLD } from './config.js';

export function createPlane() {
  return {
    x: 0, y: WORLD.startAltitude, z: 0,
    heading: 0, pitch: 0, roll: 0,
    speed: WORLD.startSpeed, throttle: 0.55,
    fuel: 100, score: 0, ringsHit: 0,
    state: 'ready', timeLeft: WORLD.timeLimit, message: '',
  };
}

export function stepPlane(p, input, dt, rings, runway, audio) {
  if (p.state !== 'flying') return;
  p.timeLeft -= dt;
  if (p.timeLeft <= 0) { p.state = 'over'; p.message = 'Time up'; return; }

  if (input.has('KeyW')) p.throttle = Math.min(1, p.throttle + dt * 0.7);
  if (input.has('KeyS')) p.throttle = Math.max(0, p.throttle - dt * 0.7);
  const boost = input.has('Space') ? 14 : 0;
  const targetSpeed = WORLD.minSpeed + p.throttle * (WORLD.maxSpeed - WORLD.minSpeed) + boost;
  p.speed += (targetSpeed - p.speed) * Math.min(1, dt * 0.9);
  p.fuel = Math.max(0, p.fuel - dt * (0.55 + p.throttle * 1.15));
  if (p.fuel <= 0) p.throttle = Math.max(0, p.throttle - dt);

  let turn = 0;
  if (input.has('ArrowLeft') || input.has('KeyA')) turn -= 1;
  if (input.has('ArrowRight') || input.has('KeyD')) turn += 1;
  turn += input.mouse.x * 0.55;
  p.roll += ((turn * 0.85) - p.roll) * Math.min(1, dt * 6);
  p.heading += p.roll * dt * 0.85;

  let climb = 0;
  if (input.has('ArrowUp')) climb -= 1;
  if (input.has('ArrowDown')) climb += 1;
  climb += -input.mouse.y * 0.35;
  p.pitch += ((climb * 0.42) - p.pitch) * Math.min(1, dt * 5);

  const stall = p.speed < 26 ? (26 - p.speed) * 0.55 : 0;
  const crosswind = Math.sin(p.z * 0.0021) * 3.2;
  p.x += crosswind * dt;
  const vx = Math.sin(p.heading) * p.speed;
  const vz = Math.cos(p.heading) * p.speed;
  p.x += vx * dt; p.z += vz * dt;
  p.y += (p.pitch * p.speed * 0.55 - stall) * dt;
  p.y = Math.min(340, p.y);

  for (const ring of rings) {
    if (!ring.passed && Math.abs(p.z - ring.z) < 14 && Math.hypot(p.x - ring.x, p.y - ring.y) < ring.r) {
      ring.passed = true; p.ringsHit++; p.score += 250; p.fuel = Math.min(100, p.fuel + 4); audio.ring();
    }
  }

  const nearRunway = p.z > runway.z && p.z < runway.z + runway.length && Math.abs(p.x - runway.x) < runway.width / 2;
  if (p.y <= 14) {
    if (nearRunway && p.speed < 58 && Math.abs(p.pitch) < 0.3) {
      p.state = 'won'; p.score += 500 + Math.round(p.fuel * 5); audio.win();
      p.message = 'Clean landing';
    } else {
      p.state = 'crashed'; audio.crash(); p.message = 'Hit the ground';
    }
  }
  if (p.z > WORLD.length + 120) { p.state = 'over'; p.message = 'Flew past the field'; }
  if (Math.abs(p.x) > WORLD.width) { p.state = 'over'; p.message = 'Lost over the ridge'; }
}
