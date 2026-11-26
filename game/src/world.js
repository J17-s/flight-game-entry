import { WORLD } from './config.js';

export function makeRings() {
  const rings = [];
  for (let i = 0; i < WORLD.ringCount; i++) {
    const z = 650 + i * 560;
    const x = Math.sin(i * 1.35) * 180;
    const y = 120 + ((i * 37) % 90);
    rings.push({ x, y, z, r: 42, passed: false });
  }
  return rings;
}

export function terrainHeight(x, z) {
  const ridge = Math.max(0, 46 - Math.abs(x) * 0.06) * Math.sin(z * 0.004);
  const hills = 12 * Math.sin(z * 0.01 + x * 0.008) + 8 * Math.cos(z * 0.006);
  return Math.max(0, ridge + hills + 10);
}

export function runwayInfo() {
  return { x: 0, z: WORLD.length - 260, length: 420, width: 56 };
}
