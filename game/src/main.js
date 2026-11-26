import { createInput } from './input.js';
import { makeRings, runwayInfo } from './world.js';
import { createPlane, stepPlane } from './flight.js';
import { drawScene } from './render.js';
import { createAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();
const runway = runwayInfo();

let rings = makeRings();
let plane = createPlane();
let last = performance.now();

function restart() {
  rings = makeRings();
  plane = createPlane();
  plane.state = 'flying';
  audio.click();
}

canvas.addEventListener('click', () => { if (plane.state === 'ready') restart(); });
window.addEventListener('keydown', (e) => {
  if (e.code === 'Enter' && plane.state === 'ready') restart();
  if (e.code === 'KeyR' && plane.state !== 'ready') restart();
});

function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  stepPlane(plane, input, dt, rings, runway, audio);
  drawScene(ctx, plane, rings);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
