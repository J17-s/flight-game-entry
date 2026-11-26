import { COLORS, WORLD } from './config.js';
import { terrainHeight, runwayInfo } from './world.js';

function project(p, wx, wy, wz, w, h) {
  const dx = wx - p.x, dy = wy - p.y, dz = wz - p.z;
  const cosH = Math.cos(-p.heading), sinH = Math.sin(-p.heading);
  const rx = dx * cosH - dz * sinH;
  const rz = dx * sinH + dz * cosH;
  if (rz < 8) return null;
  const scale = 620 / rz;
  return { x: w / 2 + (rx - p.roll * rz * 0.12) * scale, y: h * 0.52 - dy * scale - p.pitch * 90, s: scale, z: rz };
}

export function drawScene(ctx, p, rings) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, COLORS.skyTop); sky.addColorStop(0.62, COLORS.skyLow); sky.addColorStop(0.63, COLORS.ground); sky.addColorStop(1, '#4e7a3e');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#fff6c9'; ctx.beginPath(); ctx.arc(w * 0.82, 92, 34, 0, Math.PI * 2); ctx.fill();

  // soft clouds drifting over the valley
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 7; i++) {
    const cx = ((i * 331 + 120 - p.z * 0.35) % (w + 240) + w + 240) % (w + 240) - 120;
    const cy = 60 + (i % 3) * 52;
    ctx.beginPath(); ctx.ellipse(cx, cy, 52, 15, 0, 0, Math.PI * 2); ctx.ellipse(cx + 34, cy + 4, 36, 12, 0, 0, Math.PI * 2); ctx.fill();
  }

  // filled mountain silhouettes, far layer first
  for (let layer = 0; layer < 3; layer++) {
    ctx.fillStyle = layer === 0 ? COLORS.ridgeFar : layer === 1 ? '#4d7a63' : COLORS.ridgeNear;
    ctx.beginPath(); ctx.moveTo(0, h * 0.63);
    for (let sx = 0; sx <= w; sx += 24) {
      const wz = p.z + 950 - layer * 280;
      const wx = p.x + (sx - w / 2) * 1.5;
      const y = h * 0.52 - (terrainHeight(wx, wz) + layer * 20) * 1.15 + layer * 30;
      ctx.lineTo(sx, y);
    }
    ctx.lineTo(w, h * 0.63); ctx.closePath(); ctx.fill();
  }

  // ground grid strips for speed feeling
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const z = Math.floor(p.z / 120) * 120 + i * 120;
    const a = project(p, -WORLD.width, 0, z, w, h), b = project(p, WORLD.width, 0, z, w, h);
    if (a && b) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  }

  // runway ahead
  const rw = runwayInfo();
  const corners = [[-rw.width/2,0,0],[rw.width/2,0,0],[rw.width/2,0,rw.length],[-rw.width/2,0,rw.length]]
    .map(([ox,oy,oz]) => project(p, rw.x+ox, 2, rw.z+oz, w, h));
  if (corners.every(Boolean)) {
    ctx.fillStyle = COLORS.runway; ctx.beginPath(); ctx.moveTo(corners[0].x, corners[0].y);
    for (let i=1;i<4;i++) ctx.lineTo(corners[i].x, corners[i].y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.setLineDash([18,14]); ctx.beginPath();
    const midA = project(p, rw.x, 2, rw.z, w, h), midB = project(p, rw.x, 2, rw.z+rw.length, w, h);
    if (midA && midB) { ctx.moveTo(midA.x, midA.y); ctx.lineTo(midB.x, midB.y); ctx.stroke(); } ctx.setLineDash([]);
  }

  // scattered pine trees on the valley floor
  for (let gz = Math.floor(p.z / 90) * 90; gz < p.z + 720; gz += 90) {
    for (let gx = -720; gx <= 720; gx += 120) {
      const seed = Math.sin(gx * 12.9898 + gz * 78.233) * 43758.5453;
      if ((seed - Math.floor(seed)) < 0.45) continue;
      if (Math.abs(gx) < 70 && gz > WORLD.length - 700) continue;
      const t = project(p, gx, 0, gz + ((seed * 10) % 40), w, h); if (!t || t.s < 0.25) continue;
      const th = 15 * t.s;
      ctx.fillStyle = '#5d4630'; ctx.fillRect(t.x - 1.5 * t.s, t.y - th * 0.3, 3 * t.s, th * 0.3);
      ctx.fillStyle = '#2e5d3a'; ctx.beginPath(); ctx.moveTo(t.x, t.y - th); ctx.lineTo(t.x - 7 * t.s, t.y - th * 0.25); ctx.lineTo(t.x + 7 * t.s, t.y - th * 0.25); ctx.closePath(); ctx.fill();
    }
  }

  // rings, far to near, only the ones within sight
  const sorted = [...rings].sort((a,b)=>b.z-a.z);
  for (const ring of sorted) {
    if (ring.z - p.z > 1050) continue;
    const c = project(p, ring.x, ring.y, ring.z, w, h); if (!c) continue;
    const r = ring.r * c.s;
    ctx.strokeStyle = ring.passed ? '#57e389' : '#ffb020'; ctx.lineWidth = Math.max(4, r*0.11);
    ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI*2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(c.x, c.y, r*0.82, 0, Math.PI*2); ctx.stroke();
  }

  drawPlane(ctx, p, w, h);
  drawHud(ctx, p, w, h);
}

function drawPlane(ctx, p, w, h) {
  const cx = w/2, cy = h*0.68;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(p.roll*0.55); ctx.scale(1.55,1.55);
  ctx.fillStyle = '#e33f2f'; ctx.beginPath(); ctx.moveTo(0,-34); ctx.lineTo(16,18); ctx.lineTo(-16,18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(-58,-2,116,14);
  ctx.fillStyle = '#2b6cb0'; ctx.beginPath(); ctx.ellipse(0,-8,10,16,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = '#222'; ctx.fillRect(-5,16,10,22);
  ctx.fillStyle = '#ffef9f'; ctx.beginPath(); ctx.arc(-42,4,5,0,Math.PI*2); ctx.arc(42,4,5,0,Math.PI*2); ctx.fill();
  ctx.restore();
}

function gauge(ctx, x, y, label, value, max, unit) {
  ctx.fillStyle = 'rgba(8,20,32,0.78)'; ctx.fillRect(x,y,150,74);
  ctx.strokeStyle = '#7fd4ff'; ctx.strokeRect(x,y,150,74);
  ctx.fillStyle = '#9be15d'; ctx.font = 'bold 13px system-ui'; ctx.fillText(label, x+10, y+20);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 26px system-ui'; ctx.fillText(String(value), x+10, y+50);
  ctx.font = '12px system-ui'; ctx.fillText(unit, x+92, y+50);
  ctx.fillStyle = '#233'; ctx.fillRect(x+10,y+60,130,6);
  ctx.fillStyle = '#57e389'; ctx.fillRect(x+10,y+60, Math.max(0,Math.min(130, value/max*130)), 6);
}

export function drawHud(ctx, p, w, h) {
  const heading = ((Math.round(p.heading*180/Math.PI)%360)+360)%360;
  gauge(ctx, 18, 16, 'ALTITUDE', Math.max(0,Math.round(p.y)), 340, 'm');
  gauge(ctx, 182, 16, 'SPEED', Math.round(p.speed*3.6), 430, 'km/h');
  gauge(ctx, 346, 16, 'HEADING', heading, 360, 'deg');
  gauge(ctx, w-168, 16, 'FUEL', Math.round(p.fuel), 100, '%');
  ctx.fillStyle = 'rgba(8,20,32,0.78)'; ctx.fillRect(w-168, 102, 150, 58);
  ctx.strokeStyle = '#7fd4ff'; ctx.strokeRect(w-168,102,150,58);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 16px system-ui';
  ctx.fillText('SCORE '+p.score, w-156, 126);
  ctx.font = '13px system-ui'; ctx.fillText('RINGS '+p.ringsHit+' / 9   '+Math.ceil(p.timeLeft)+'s', w-156, 148);

  // artificial horizon instrument, lit
  const ix = w/2, iy = h-86;
  ctx.save(); ctx.beginPath(); ctx.arc(ix,iy,52,0,Math.PI*2); ctx.clip();
  ctx.fillStyle = '#3a90d8'; ctx.fillRect(ix-55, iy-55 + p.pitch*70, 110, 60);
  ctx.fillStyle = '#8a6239'; ctx.fillRect(ix-55, iy + p.pitch*70, 110, 60);
  ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.moveTo(ix-38,iy); ctx.lineTo(ix+38,iy); ctx.stroke(); ctx.restore();
  ctx.strokeStyle = '#ffe66d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ix,iy,52,0,Math.PI*2); ctx.stroke();
  ctx.fillStyle = '#ffe66d'; ctx.fillRect(ix-18,iy-2,36,4);

  ctx.fillStyle = 'rgba(8,20,32,0.65)'; ctx.fillRect(18,h-42,560,26);
  ctx.fillStyle = '#eaf4ff'; ctx.font = '13px system-ui';
  ctx.fillText('W/S throttle  Arrows steer  Space boost  R restart  Mouse steers gently', 26, h-24);

  if (p.state !== 'flying') {
    ctx.fillStyle = 'rgba(4,12,20,0.62)'; ctx.fillRect(0,0,w,h);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.font = 'bold 46px system-ui';
    const title = p.state==='ready' ? 'RIDGE RINGS FLIGHT' : p.state==='won' ? 'LANDED - YOU WIN' : p.state==='crashed' ? 'CRASHED' : 'FLIGHT OVER';
    ctx.fillText(title, w/2, h*0.38);
    ctx.font = '20px system-ui';
    ctx.fillText(p.state==='ready' ? 'Click or press Enter to take off. Fly through 9 rings, then land on the runway.' : (p.message+'  Score '+p.score+'  -  Press R to fly again'), w/2, h*0.46);
    ctx.textAlign = 'left';
  }
}
