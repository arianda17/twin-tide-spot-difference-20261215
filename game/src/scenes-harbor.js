// Harbor scene: pier, boats, lighthouse, gulls, crates trained with layered gradients
import { createRNG, range, randInt, pickFrom, chance } from './rng.js';

export const SCENE_ID = 'harbor';
export const SCENE_NAME = 'Harbor at Dawn';

export function drawHarbor(ctx, w, h, diffs, seed) {
  const rng = createRNG(seed);
  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.50);
  sky.addColorStop(0, '#2a1a3e');
  sky.addColorStop(0.35, '#6a3a6e');
  sky.addColorStop(0.65, '#ff8866');
  sky.addColorStop(1, '#ffdd88');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.52);

  // Sun low over horizon with glow
  const sunX = w * 0.62 + range(-w * 0.004, w * 0.004, rng);
  const sunY = h * 0.44;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, w * 0.28);
  sunGlow.addColorStop(0, 'rgba(255,200,80,0.5)');
  sunGlow.addColorStop(0.35, 'rgba(255,150,80,0.25)');
  sunGlow.addColorStop(1, 'rgba(255,120,80,0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(sunX - w * 0.28, sunY - w * 0.28, w * 0.56, w * 0.56);
  ctx.beginPath();
  ctx.arc(sunX, sunY, w * 0.055, 0, Math.PI * 2);
  ctx.fillStyle = diffs.sunSize ? '#ffe066' : '#ffd93d';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(sunX - w * 0.012, sunY - h * 0.01, w * 0.022, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,240,180,0.6)';
  ctx.fill();

  // Clouds (layered puffs)
  drawClouds(ctx, w, h, rng, seed);

  // Distant hills silhouette
  ctx.fillStyle = '#4a2a4e';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.50);
  for (let x = 0; x <= w; x += w * 0.06) {
    const y = h * 0.50 - Math.sin(x / w * Math.PI * 2.2 + 1) * h * 0.028 - h * 0.01;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h * 0.52);
  ctx.closePath();
  ctx.fill();

  // Sea with layered waves
  const sea = ctx.createLinearGradient(0, h * 0.50, 0, h);
  sea.addColorStop(0, '#ffbb77');
  sea.addColorStop(0.12, '#cc7755');
  sea.addColorStop(0.28, '#3a6a7a');
  sea.addColorStop(0.55, '#1a4a6a');
  sea.addColorStop(1, '#0d2a4a');
  ctx.fillStyle = sea;
  ctx.fillRect(0, h * 0.50, w, h * 0.50);

  // Sun reflection path
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = '#ffdd66';
  for (let i = 0; i < 22; i++) {
    const yy = h * 0.52 + i * h * 0.021;
    const ww = w * (0.02 + rng() * 0.055 + i * 0.0012);
    ctx.fillRect(sunX - ww / 2 + range(-w * 0.01, w * 0.01, rng), yy, ww, 2.2);
  }
  ctx.restore();

  // Wavelets
  ctx.strokeStyle = 'rgba(200,230,255,0.22)';
  ctx.lineWidth = 1.1;
  for (let i = 0; i < 40; i++) {
    const wx = rng() * w;
    const wy = h * 0.53 + rng() * h * 0.44;
    const wl = w * (0.02 + rng() * 0.05);
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + wl / 2, wy - h * 0.008, wx + wl, wy);
    ctx.stroke();
  }

  // Lighthouse on left rocks
  drawLighthouse(ctx, w, h, rng, diffs.lighthouseStripe);

  // Pier (foreground, bottom-right to mid)
  drawPier(ctx, w, h, rng, diffs);

  // Boats
  drawBoats(ctx, w, h, rng, diffs);

  // Gulls in sky
  drawGulls(ctx, w, h, rng, diffs.extraGull);

  // Foreground rocks + lantern posts
  drawForeground(ctx, w, h, rng, diffs);

  // Speckle texture overlay for premium finish
  ctx.save();
  ctx.globalAlpha = 0.05;
  for (let i = 0; i < 140; i++) {
    ctx.fillStyle = rng() > 0.5 ? '#fff' : '#000';
    ctx.fillRect(rng() * w, rng() * h, 1.3, 1.3);
  }
  ctx.restore();
}

function drawClouds(ctx, w, h, rng, seed) {
  const cloudSeed = createRNG(seed + 777);
  const clouds = [
    { x: 0.08, y: 0.09, s: 1.0 },
    { x: 0.38, y: 0.05, s: 0.75 },
    { x: 0.72, y: 0.12, s: 1.15 },
    { x: 0.90, y: 0.06, s: 0.6 },
  ];
  for (const c of clouds) {
    const cx = w * c.x;
    const cy = h * c.y;
    const base = w * 0.075 * c.s;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, base * 1.7);
    grad.addColorStop(0, 'rgba(255,210,190,0.55)');
    grad.addColorStop(0.6, 'rgba(255,170,150,0.25)');
    grad.addColorStop(1, 'rgba(255,150,140,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, base * 1.5, base * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,225,200,0.75)';
    for (let p = 0; p < 5; p++) {
      const px = cx + (p - 2) * base * 0.42 + range(-base * 0.1, base * 0.1, cloudSeed);
      const py = cy + range(-base * 0.08, base * 0.08, cloudSeed) - Math.abs(p - 2) * -base * 0.08;
      const pr = base * (0.42 - Math.abs(p - 2) * 0.055);
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,240,220,0.5)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + base * 0.16, base * 1.25, base * 0.22, 0, 0, Math.PI);
    ctx.fill();
  }
}

function drawLighthouse(ctx, w, h, rng, stripeVariant) {
  const baseX = w * 0.135;
  const baseY = h * 0.58;
  const topY = h * 0.16;
  const lw = w * 0.038;
  // Rock base
  ctx.fillStyle = '#2a2a3a';
  ctx.beginPath();
  ctx.ellipse(baseX, baseY + h * 0.008, lw * 2.2, h * 0.028, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a3a4d';
  ctx.beginPath();
  ctx.ellipse(baseX + lw * 0.4, baseY - h * 0.004, lw * 1.2, h * 0.018, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tower with stripes
  const towerH = baseY - topY;
  for (let i = 0; i < 5; i++) {
    const yy = topY + i * towerH / 5;
    const hh = towerH / 5;
    const taper = 0.78 + (4 - i) * 0.055;
    ctx.fillStyle = i % 2 === 0 ? '#f2ede6' : (stripeVariant ? '#d64541' : '#c0392b');
    if (i % 2 === 1 && stripeVariant) ctx.fillStyle = '#b03030';
    ctx.beginPath();
    ctx.moveTo(baseX - lw * taper, yy + hh);
    ctx.lineTo(baseX - lw * (taper + 0.06), yy);
    ctx.lineTo(baseX + lw * (taper + 0.06), yy);
    ctx.lineTo(baseX + lw * taper, yy + hh);
    ctx.closePath();
    ctx.fill();
  }
  // Shading side
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.beginPath();
  ctx.moveTo(baseX + lw * 0.25, topY);
  ctx.lineTo(baseX + lw * 0.95, topY);
  ctx.lineTo(baseX + lw * 1.02, baseY);
  ctx.lineTo(baseX + lw * 0.35, baseY);
  ctx.closePath();
  ctx.fill();
  // Gallery + lamp
  ctx.fillStyle = '#222';
  ctx.fillRect(baseX - lw * 1.15, topY - h * 0.012, lw * 2.3, h * 0.014);
  ctx.fillStyle = '#ffe89a';
  ctx.fillRect(baseX - lw * 0.55, topY - h * 0.038, lw * 1.1, h * 0.028);
  // Light beam (subtle, dawn so faint)
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = '#ffec9a';
  ctx.beginPath();
  ctx.moveTo(baseX + lw * 0.5, topY - h * 0.024);
  ctx.lineTo(baseX + w * 0.20, topY + h * 0.10);
  ctx.lineTo(baseX + w * 0.20, topY + h * 0.02);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Roof cap
  ctx.fillStyle = '#1c1c28';
  ctx.beginPath();
  ctx.moveTo(baseX - lw * 0.85, topY - h * 0.038);
  ctx.lineTo(baseX, topY - h * 0.075);
  ctx.lineTo(baseX + lw * 0.85, topY - h * 0.038);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(baseX, topY - h * 0.078, lw * 0.16, 0, Math.PI * 2);
  ctx.fill();
  // Door + windows
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(baseX - lw * 0.28, baseY - h * 0.055, lw * 0.56, h * 0.055);
  ctx.beginPath();
  ctx.arc(baseX, baseY - h * 0.055, lw * 0.28, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(baseX, baseY - towerH * 0.38, lw * 0.26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

function drawPier(ctx, w, h, rng, diffs) {
  const pierY = h * 0.735;
  const pierX0 = w * 0.30;
  const pierX1 = w * 0.86;
  // Pilings
  ctx.fillStyle = '#2b1d16';
  for (let i = 0; i < 7; i++) {
    const px = pierX0 + i * (pierX1 - pierX0) / 6;
    ctx.fillRect(px - w * 0.008, pierY + h * 0.012, w * 0.016, h * 0.14);
    ctx.fillStyle = '#3d2a1e';
    ctx.fillRect(px - w * 0.008, pierY + h * 0.012, w * 0.006, h * 0.14);
    ctx.fillStyle = '#2b1d16';
  }
  // Deck planks
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(pierX0 - w * 0.02, pierY, pierX1 - pierX0 + w * 0.04, h * 0.022);
  ctx.fillStyle = '#7d5a3a';
  for (let i = 0; i < 26; i++) {
    const px = pierX0 - w * 0.02 + i * (pierX1 - pierX0 + w * 0.04) / 26;
    ctx.fillRect(px, pierY + h * 0.002, w * 0.004, h * 0.018);
  }
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(pierX0 - w * 0.02, pierY + h * 0.018, pierX1 - pierX0 + w * 0.04, h * 0.005);
  // Railing posts
  ctx.fillStyle = '#5a3d28';
  for (let i = 0; i < 9; i++) {
    const px = pierX0 + i * (pierX1 - pierX0) / 8;
    ctx.fillRect(px - w * 0.003, pierY - h * 0.055, w * 0.006, h * 0.057);
  }
  ctx.fillRect(pierX0, pierY - h * 0.055, pierX1 - pierX0, h * 0.007);
  ctx.fillRect(pierX0, pierY - h * 0.028, pierX1 - pierX0, h * 0.005);

  // Crates
  drawCrate(ctx, w * 0.42, pierY - h * 0.052, w, h, '#8a6a42');
  drawCrate(ctx, w * 0.42 + w * 0.052, pierY - h * 0.052, w, h, '#9a7a4e');
  drawCrate(ctx, w * 0.462, pierY - h * 0.096, w, h, '#7d5f38');
  // Barrels
  drawBarrel(ctx, w * 0.60, pierY - h * 0.001, w, h);
  drawBarrel(ctx, w * 0.635, pierY - h * 0.001, w, h);
  // Coiled rope
  ctx.strokeStyle = '#b8a078';
  ctx.lineWidth = h * 0.007;
  ctx.beginPath();
  ctx.ellipse(w * 0.535, pierY - h * 0.004, w * 0.022, h * 0.009, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(w * 0.535, pierY - h * 0.004, w * 0.012, h * 0.005, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Lobster trap / net bundle
  ctx.fillStyle = '#54604a';
  ctx.beginPath();
  ctx.ellipse(w * 0.74, pierY - h * 0.012, w * 0.032, h * 0.018, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(180,200,160,0.5)';
  ctx.lineWidth = 1;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(w * 0.74 + i * w * 0.012, pierY - h * 0.026);
    ctx.lineTo(w * 0.74 + i * w * 0.014, pierY - h * 0.001);
    ctx.stroke();
  }
  // Buoys hanging (one is a difference slot)
  const buoyColors = diffs.buoyColor ? ['#e74c3c', '#f39c12', '#27ae60', '#2980b9'] : ['#e74c3c', '#f39c12', '#27ae60', '#e74c3c'];
  for (let i = 0; i < 4; i++) {
    const bx = pierX0 + w * 0.09 + i * w * 0.11;
    const by = pierY + h * 0.045 + (i % 2) * h * 0.012;
    ctx.strokeStyle = 'rgba(40,30,20,0.8)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(bx, by - h * 0.03);
    ctx.lineTo(bx, by - h * 0.012);
    ctx.stroke();
    ctx.fillStyle = buoyColors[i];
    ctx.beginPath();
    ctx.ellipse(bx, by, w * 0.011, h * 0.016, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5f0e6';
    ctx.fillRect(bx - w * 0.011, by - h * 0.004, w * 0.022, h * 0.008);
  }
  // Lantern posts on pier
  drawLanternPost(ctx, w * 0.36, pierY, w, h, true);
  drawLanternPost(ctx, w * 0.82, pierY, w, h, !diffs.lanternOff);
}

function drawCrate(ctx, x, yBase, w, h, color) {
  const s = w * 0.05;
  const hh = h * 0.045;
  ctx.fillStyle = color;
  ctx.fillRect(x - s / 2, yBase - hh, s, hh);
  ctx.strokeStyle = 'rgba(40,26,14,0.7)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x - s / 2, yBase - hh, s, hh);
  ctx.beginPath();
  ctx.moveTo(x - s / 2, yBase - hh);
  ctx.lineTo(x + s / 2, yBase);
  ctx.moveTo(x + s / 2, yBase - hh);
  ctx.lineTo(x - s / 2, yBase);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(x - s / 2, yBase - hh, s, hh * 0.18);
}

function drawBarrel(ctx, x, yTop, w, h) {
  const bw = w * 0.028;
  const bh = h * 0.052;
  const grad = ctx.createLinearGradient(x - bw / 2, 0, x + bw / 2, 0);
  grad.addColorStop(0, '#5a3d26');
  grad.addColorStop(0.35, '#8a6240');
  grad.addColorStop(0.6, '#755233');
  grad.addColorStop(1, '#4a3018');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(x, yTop - bh, bw / 2, h * 0.008, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - bw / 2, yTop - bh);
  ctx.quadraticCurveTo(x - bw * 0.62, yTop - bh / 2, x - bw / 2, yTop);
  ctx.lineTo(x + bw / 2, yTop);
  ctx.quadraticCurveTo(x + bw * 0.62, yTop - bh / 2, x + bw / 2, yTop - bh);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(x - bw * 0.53, yTop - bh * 0.78, bw * 1.06, h * 0.006);
  ctx.fillRect(x - bw * 0.53, yTop - bh * 0.24, bw * 1.06, h * 0.006);
}

function drawLanternPost(ctx, x, deckY, w, h, lit) {
  ctx.fillStyle = '#1e1e28';
  ctx.fillRect(x - w * 0.003, deckY - h * 0.11, w * 0.006, h * 0.11);
  ctx.fillRect(x - w * 0.016, deckY - h * 0.006, w * 0.032, h * 0.008);
  const ly = deckY - h * 0.125;
  if (lit) {
    const g = ctx.createRadialGradient(x, ly, 0, x, ly, w * 0.055);
    g.addColorStop(0, 'rgba(255,210,100,0.65)');
    g.addColorStop(0.4, 'rgba(255,180,80,0.22)');
    g.addColorStop(1, 'rgba(255,160,60,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, ly, w * 0.055, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd977';
  } else {
    ctx.fillStyle = '#6a6a72';
  }
  ctx.beginPath();
  ctx.arc(x, ly, w * 0.014, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#16161e';
  ctx.beginPath();
  ctx.moveTo(x - w * 0.019, ly - h * 0.008);
  ctx.lineTo(x, ly - h * 0.026);
  ctx.lineTo(x + w * 0.019, ly - h * 0.008);
  ctx.closePath();
  ctx.fill();
  // small flag on post (difference: flag colour)
  ctx.fillStyle = '#2a2a36';
  ctx.fillRect(x - w * 0.0015, ly - h * 0.026, w * 0.003, h * 0.02);
}

function drawBoats(ctx, w, h, rng, diffs) {
  // Big sailboat centre-left
  drawSailboat(ctx, w * 0.34, h * 0.615, w, h, { hull: '#2e6da4', sail: '#f7f3e8', flag: diffs.flagColor ? '#e74c3c' : '#f39c12', scale: 1 });
  // Small fishing boat right
  drawFishingBoat(ctx, w * 0.63, h * 0.655, w, h, { hull: diffs.boatHull ? '#27ae60' : '#8a4a2a', flip: !!diffs.boatFlip });
  // Distant boats silhouettes
  drawDistantBoat(ctx, w * 0.58, h * 0.545, w, h);
  drawDistantBoat(ctx, w * 0.84, h * 0.565, w, h);
  // Rowboat near pier left
  drawRowboat(ctx, w * 0.245, h * 0.695, w, h);
}

function drawSailboat(ctx, cx, cy, w, h, opts) {
  const s = opts.scale;
  const hullW = w * 0.16 * s;
  const hullH = h * 0.045 * s;
  // Reflection
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = '#1a3a5a';
  ctx.beginPath();
  ctx.ellipse(cx, cy + h * 0.055, hullW * 0.55, h * 0.014, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Hull
  ctx.fillStyle = opts.hull;
  ctx.beginPath();
  ctx.moveTo(cx - hullW / 2, cy);
  ctx.lineTo(cx + hullW / 2, cy);
  ctx.lineTo(cx + hullW * 0.36, cy + hullH);
  ctx.lineTo(cx - hullW * 0.36, cy + hullH);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(cx - hullW / 2, cy - h * 0.006, hullW, h * 0.008);
  ctx.fillStyle = '#f7f3e8';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(cx - hullW * 0.3 + i * hullW * 0.2, cy + hullH * 0.45, w * 0.008, 0, Math.PI * 2);
    ctx.fill();
  }
  // Mast
  const mastTop = cy - h * 0.30 * s;
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, mastTop);
  ctx.stroke();
  // Main sail
  ctx.fillStyle = opts.sail;
  ctx.beginPath();
  ctx.moveTo(cx + w * 0.006, mastTop + h * 0.012);
  ctx.lineTo(cx + w * 0.006, cy - h * 0.01);
  ctx.quadraticCurveTo(cx + hullW * 0.38, cy - h * 0.10, cx + w * 0.004, mastTop + h * 0.012);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 1;
  ctx.stroke();
  // Jib sail
  ctx.fillStyle = opts.sail;
  ctx.globalAlpha = 0.92;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.006, mastTop + h * 0.03);
  ctx.lineTo(cx - w * 0.006, cy - h * 0.008);
  ctx.quadraticCurveTo(cx - hullW * 0.34, cy - h * 0.09, cx - w * 0.004, mastTop + h * 0.03);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  // Flag at masthead
  ctx.fillStyle = opts.flag;
  ctx.beginPath();
  ctx.moveTo(cx, mastTop);
  ctx.lineTo(cx + w * 0.035 * s, mastTop + h * 0.012 * s);
  ctx.lineTo(cx, mastTop + h * 0.024 * s);
  ctx.closePath();
  ctx.fill();
  // Rigging
  ctx.strokeStyle = 'rgba(30,30,40,0.55)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(cx, mastTop + h * 0.01);
  ctx.lineTo(cx - hullW * 0.48, cy);
  ctx.moveTo(cx, mastTop + h * 0.01);
  ctx.lineTo(cx + hullW * 0.48, cy);
  ctx.stroke();
}

function drawFishingBoat(ctx, cx, cy, w, h, opts) {
  ctx.save();
  if (opts.flip) { ctx.translate(cx * 2, 0); ctx.scale(-1, 1); }
  const hullW = w * 0.135;
  const hullH = h * 0.042;
  ctx.fillStyle = 'rgba(20,40,60,0.3)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + h * 0.05, hullW * 0.55, h * 0.012, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = opts.hull;
  ctx.beginPath();
  ctx.moveTo(cx - hullW / 2, cy);
  ctx.lineTo(cx + hullW / 2, cy);
  ctx.lineTo(cx + hullW * 0.34, cy + hullH);
  ctx.lineTo(cx - hullW * 0.34, cy + hullH);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8dcc8';
  ctx.fillRect(cx - hullW / 2, cy - h * 0.005, hullW, h * 0.007);
  // Cabin
  ctx.fillStyle = '#f2ede0';
  ctx.fillRect(cx - w * 0.022, cy - h * 0.045, w * 0.044, h * 0.045);
  ctx.fillStyle = '#5a3a26';
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.027, cy - h * 0.045);
  ctx.lineTo(cx, cy - h * 0.068);
  ctx.lineTo(cx + w * 0.027, cy - h * 0.045);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7ac8e8';
  ctx.fillRect(cx - w * 0.016, cy - h * 0.040, w * 0.012, h * 0.016);
  ctx.fillRect(cx + w * 0.004, cy - h * 0.040, w * 0.012, h * 0.016);
  // Smokestack
  ctx.fillStyle = '#333';
  ctx.fillRect(cx + w * 0.030, cy - h * 0.058, w * 0.010, h * 0.058);
  // Mast + boom + net
  ctx.strokeStyle = '#2a2018';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.04, cy);
  ctx.lineTo(cx - w * 0.04, cy - h * 0.10);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(220,230,220,0.5)';
  ctx.lineWidth = 0.9;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.04 - w * 0.008 + i * w * 0.005, cy - h * 0.098);
    ctx.lineTo(cx - w * 0.04 - w * 0.002 + i * w * 0.006, cy - h * 0.035);
    ctx.stroke();
  }
  // Fish crates on deck
  ctx.fillStyle = '#7a99b8';
  ctx.fillRect(cx + w * 0.018, cy - h * 0.012, w * 0.026, h * 0.012);
  ctx.restore();
}

function drawDistantBoat(ctx, cx, cy, w, h) {
  ctx.fillStyle = 'rgba(40,30,50,0.85)';
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.045, cy);
  ctx.lineTo(cx + w * 0.045, cy);
  ctx.lineTo(cx + w * 0.03, cy + h * 0.014);
  ctx.lineTo(cx - w * 0.03, cy + h * 0.014);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + w * 0.002, cy - h * 0.075);
  ctx.lineTo(cx + w * 0.002, cy);
  ctx.lineTo(cx + w * 0.028, cy);
  ctx.closePath();
  ctx.fillStyle = 'rgba(200,190,180,0.9)';
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.002, cy - h * 0.06);
  ctx.lineTo(cx - w * 0.002, cy);
  ctx.lineTo(cx - w * 0.022, cy);
  ctx.closePath();
  ctx.fill();
}

function drawRowboat(ctx, cx, cy, w, h) {
  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = '#14263e';
  ctx.beginPath();
  ctx.ellipse(cx, cy + h * 0.032, w * 0.045, h * 0.009, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#7a4a2e';
  ctx.beginPath();
  ctx.ellipse(cx, cy, w * 0.052, h * 0.02, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#96603c';
  ctx.beginPath();
  ctx.ellipse(cx, cy - h * 0.003, w * 0.052, h * 0.016, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(cx - w * 0.052, cy - h * 0.004, w * 0.104, h * 0.006);
  ctx.strokeStyle = '#a8845a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.01, cy - h * 0.004);
  ctx.lineTo(cx - w * 0.055, cy + h * 0.028);
  ctx.stroke();
  ctx.fillStyle = '#c8a878';
  ctx.beginPath();
  ctx.ellipse(cx - w * 0.057, cy + h * 0.030, w * 0.007, h * 0.005, 0.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawGulls(ctx, w, h, rng, extraGull) {
  const base = [
    { x: 0.22, y: 0.16, s: 1 },
    { x: 0.30, y: 0.11, s: 0.8 },
    { x: 0.46, y: 0.20, s: 1.1 },
    { x: 0.82, y: 0.18, s: 0.9 },
    { x: 0.89, y: 0.24, s: 0.7 },
    { x: 0.55, y: 0.09, s: 0.65 },
  ];
  if (extraGull) base.push({ x: 0.68, y: 0.28, s: 1 });
  ctx.strokeStyle = 'rgba(30,25,40,0.85)';
  ctx.lineWidth = 2;
  for (const g of base) {
    const gx = w * g.x, gy = h * g.y, gs = w * 0.018 * g.s;
    ctx.beginPath();
    ctx.moveTo(gx - gs, gy);
    ctx.quadraticCurveTo(gx - gs * 0.4, gy - gs * 0.55, gx, gy);
    ctx.quadraticCurveTo(gx + gs * 0.4, gy - gs * 0.55, gx + gs, gy);
    ctx.stroke();
  }
}

function drawForeground(ctx, w, h, rng, diffs) {
  // Left foreground rocks with grass tufts
  ctx.fillStyle = '#23232e';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.82);
  ctx.quadraticCurveTo(w * 0.06, h * 0.78, w * 0.13, h * 0.83);
  ctx.quadraticCurveTo(w * 0.18, h * 0.87, w * 0.16, h * 0.92);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#31313f';
  ctx.beginPath();
  ctx.ellipse(w * 0.07, h * 0.845, w * 0.045, h * 0.022, -0.2, 0, Math.PI * 2);
  ctx.fill();
  // Grass tufts
  ctx.strokeStyle = '#3f6a3a';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 16; i++) {
    const gx = w * 0.02 + rng() * w * 0.13;
    const gy = h * 0.815 + rng() * h * 0.03;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + w * 0.004, gy - h * 0.018, gx + w * 0.010, gy - h * 0.026);
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx - w * 0.003, gy - h * 0.014, gx - w * 0.008, gy - h * 0.022);
    ctx.stroke();
  }
  // Flower dots (slot: one flower missing/added)
  const flowerSpots = [
    { x: 0.045, y: 0.855, c: '#ff7a9e' },
    { x: 0.085, y: 0.868, c: '#ffd93d' },
    { x: 0.115, y: 0.862, c: '#ff7a9e' },
    { x: 0.062, y: 0.885, c: '#c39bff' },
  ];
  flowerSpots.forEach((f, i) => {
    if (diffs.missingFlower && i === 1) return;
    ctx.fillStyle = f.c;
    ctx.beginPath();
    ctx.arc(w * f.x, h * f.y, w * 0.006, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(w * f.x, h * f.y, w * 0.0022, 0, Math.PI * 2);
    ctx.fill();
  });
  // Right foreground: bollard + rope
  ctx.fillStyle = '#1c1c22';
  ctx.fillRect(w * 0.905, h * 0.86, w * 0.028, h * 0.075);
  ctx.beginPath();
  ctx.ellipse(w * 0.919, h * 0.86, w * 0.017, h * 0.009, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a7a5e';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(w * 0.919, h * 0.875);
  ctx.quadraticCurveTo(w * 0.87, h * 0.905, w * 0.83, h * 0.93);
  ctx.stroke();
  // Bottom water edge sparkle
  ctx.strokeStyle = 'rgba(180,220,255,0.35)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 12; i++) {
    const sx = w * 0.2 + rng() * w * 0.65;
    const sy = h * 0.94 + rng() * h * 0.05;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + w * 0.018, sy);
    ctx.stroke();
  }
}

// Difference slots (normalised coords the main game uses for hit-testing)
export const DIFFERENCE_SLOTS = [
  { id: 'flagColor', x: 0.34, y: 0.315, r: 0.055, label: 'Sailboat flag' },
  { id: 'lighthouseStripe', x: 0.135, y: 0.34, r: 0.06, label: 'Lighthouse stripes' },
  { id: 'buoyColor', x: 0.50, y: 0.795, r: 0.055, label: 'Pier buoys' },
  { id: 'boatHull', x: 0.63, y: 0.645, r: 0.07, label: 'Fishing boat hull' },
  { id: 'extraGull', x: 0.68, y: 0.28, r: 0.055, label: 'Extra gull' },
  { id: 'lanternOff', x: 0.82, y: 0.62, r: 0.055, label: 'Pier lantern' },
  { id: 'missingFlower', x: 0.085, y: 0.868, r: 0.045, label: 'Foreground flower' },
  { id: 'sunSize', x: 0.62, y: 0.44, r: 0.07, label: 'Sun size' },
  { id: 'boatFlip', x: 0.63, y: 0.615, r: 0.07, label: 'Fishing boat direction' },
];
