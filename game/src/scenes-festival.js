// Night Festival: string lights, ferris wheel, tents, stars, moon, stalls, fireworks.
import { createRNG, range, pickFrom } from './rng.js';

export const SCENE_ID = 'festival';
export const SCENE_NAME = 'Night Festival';

export function drawFestival(ctx, w, h, diffs, seed) {
  const rng = createRNG(seed);

  // Night sky
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#0a0a2a');
  sky.addColorStop(0.5, '#151545');
  sky.addColorStop(1, '#1a1a4a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Stars (seeded so both panels share background stars)
  drawStars(ctx, w, h, seed, diffs);

  // Moon
  const moonX = w * (diffs.moonPhase ? 0.14 : 0.86);
  const moonY = h * 0.13;
  ctx.save();
  const glow = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, w * 0.14);
  glow.addColorStop(0, 'rgba(240,240,200,0.35)');
  glow.addColorStop(0.5, 'rgba(220,220,180,0.12)');
  glow.addColorStop(1, 'rgba(200,200,150,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(moonX - w * 0.14, moonY - w * 0.14, w * 0.28, w * 0.28);
  ctx.fillStyle = '#f5f0d0';
  ctx.beginPath();
  ctx.arc(moonX, moonY, w * 0.038, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(200,190,160,0.5)';
  ctx.beginPath();
  ctx.arc(moonX - w * 0.012, moonY - h * 0.008, w * 0.008, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(moonX + w * 0.014, moonY + h * 0.012, w * 0.006, 0, Math.PI * 2);
  ctx.fill();
  if (diffs.moonPhase) {
    // Crescent shadow cuts across (different moon visually)
    ctx.fillStyle = '#0d0d30';
    ctx.beginPath();
    ctx.arc(moonX + w * 0.018, moonY - h * 0.006, w * 0.034, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // String lights across top
  drawStringLights(ctx, w, h, rng, seed, diffs);

  // Ferris wheel silhouette (left-centre)
  drawFerris(ctx, w, h, diffs);

  // Tents (right side)
  drawTents(ctx, w, h, rng, diffs);

  // Fireworks
  drawFireworks(ctx, w, h, rng, diffs);

  // Ground
  const ground = ctx.createLinearGradient(0, h * 0.74, 0, h);
  ground.addColorStop(0, '#1a1a3a');
  ground.addColorStop(0.3, '#12122e');
  ground.addColorStop(1, '#0a0a22');
  ctx.fillStyle = ground;
  ctx.fillRect(0, h * 0.74, w, h * 0.26);

  // Ground sparkle / confetti
  ctx.save();
  for (let i = 0; i < 40; i++) {
    const gx = rng() * w;
    const gy = h * 0.76 + rng() * h * 0.22;
    ctx.fillStyle = pickFrom(['#ff6b9d', '#ffd93d', '#6bcbff', '#c77dff', '#7dffb2'], rng);
    ctx.globalAlpha = 0.5 + rng() * 0.3;
    ctx.fillRect(gx, gy, 3, 1.8);
  }
  ctx.restore();

  // Food stalls row (bottom)
  drawStallsRow(ctx, w, h, rng, diffs);

  // Flags / banners on poles
  drawBanners(ctx, w, h, diffs.flagColor);

  // Silhouette crowd heads (very subtle)
  drawCrowd(ctx, w, h, rng);

  // Speckle for texture
  ctx.save();
  ctx.globalAlpha = 0.05;
  for (let i = 0; i < 80; i++) {
    ctx.fillStyle = rng() > 0.5 ? '#fff' : '#000';
    ctx.fillRect(rng() * w, rng() * h, 1.3, 1.3);
  }
  ctx.restore();
}

function drawStars(ctx, w, h, seed, diffs) {
  const srng = createRNG(seed + 999);
  for (let i = 0; i < 90; i++) {
    const sx = srng() * w;
    const sy = srng() * h * 0.5;
    const sr = srng() * 1.6 + 0.5;
    ctx.fillStyle = `rgba(255,255,255,${0.35 + srng() * 0.5})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
    if (srng() > 0.85) {
      // sparkle cross
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 0.8;
      const sl = sr * 3;
      ctx.beginPath();
      ctx.moveTo(sx - sl, sy);
      ctx.lineTo(sx + sl, sy);
      ctx.moveTo(sx, sy - sl);
      ctx.lineTo(sx, sy + sl);
      ctx.stroke();
    }
  }
  // One shooting star (difference slot)
  if (diffs.shootingStar) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    const sx = w * 0.58, sy = h * 0.14;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + w * 0.09, sy + h * 0.045);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(180,200,255,0.5)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sx + w * 0.02, sy + h * 0.01);
    ctx.lineTo(sx + w * 0.07, sy + h * 0.036);
    ctx.stroke();
    ctx.restore();
  }
}

function drawStringLights(ctx, w, h, rng, seed, diffs) {
  const rows = [
    { y0: 0.06, sag: 0.10, x0: 0.02, x1: 0.98 },
    { y0: 0.18, sag: 0.08, x0: 0.08, x1: 0.92 },
    { y0: 0.30, sag: 0.07, x0: 0.16, x1: 0.84 },
  ];
  const bulbCols = ['#ff6b9d', '#ffd93d', '#6bcbff', '#c77dff', '#7dffb2', '#ff9f43'];
  let bulbIndex = 0;
  for (const row of rows) {
    const x0 = w * row.x0, x1 = w * row.x1;
    const y0 = h * row.y0;
    const sag = h * row.sag;
    // Wire
    ctx.strokeStyle = 'rgba(20,20,40,0.9)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let x = x0; x <= x1; x += w * 0.02) {
      const t = (x - x0) / (x1 - x0);
      const yy = y0 + Math.sin(t * Math.PI) * sag;
      if (x === x0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
    // Bulbs
    const bulbCount = Math.floor((x1 - x0) / (w * 0.045));
    for (let i = 0; i <= bulbCount; i++) {
      const t = i / bulbCount;
      const bx = x0 + t * (x1 - x0);
      const by = y0 + Math.sin(t * Math.PI) * sag;
      const isMissing = diffs.missingBulb && row.y0 < 0.15 && i === 10;
      if (isMissing) { bulbIndex++; continue; }
      // Glow
      const col = bulbCols[bulbIndex % bulbCols.length];
      // Colour variant for one bulb
      let useCol = col;
      if (diffs.bulbColor && row.y0 > 0.2 && i === 8) useCol = '#ff4757';
      const gr = ctx.createRadialGradient(bx, by + h * 0.012, 0, bx, by + h * 0.012, w * 0.022);
      gr.addColorStop(0, useCol + 'cc');
      gr.addColorStop(0.4, useCol + '44');
      gr.addColorStop(1, 'transparent');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(bx, by + h * 0.012, w * 0.022, 0, Math.PI * 2);
      ctx.fill();
      // Bulb glass
      ctx.fillStyle = useCol;
      ctx.beginPath();
      ctx.arc(bx, by + h * 0.012, w * 0.006, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(bx - w * 0.002, by + h * 0.009, w * 0.002, 0, Math.PI * 2);
      ctx.fill();
      bulbIndex++;
    }
  }
}

function drawFerris(ctx, w, h, diffs) {
  const cx = w * (diffs.ferrisShift ? 0.335 : 0.30);
  const cy = h * 0.42;
  const R = w * 0.155;
  // Support legs
  ctx.strokeStyle = '#2a2a4a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.10, h * 0.74);
  ctx.lineTo(cx, cy);
  ctx.lineTo(cx + w * 0.10, h * 0.74);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, h * 0.74);
  ctx.stroke();
  // Wheel rim (double)
  ctx.strokeStyle = '#3a3a6a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#2a2a52';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.88, 0, Math.PI * 2);
  ctx.stroke();
  // Spokes
  ctx.strokeStyle = '#3a3a5a';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + 0.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * R * 0.88, cy + Math.sin(a) * R * 0.88);
    ctx.stroke();
  }
  // Cabins (gondolas) around rim; one colour variant
  const cabinCols = ['#ff6b9d', '#ffd93d', '#6bcbff', '#c77dff', '#7dffb2', '#ff9f43', '#ff4757', '#2ed573'];
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + 0.2;
    const gx = cx + Math.cos(a) * R;
    const gy = cy + Math.sin(a) * R;
    let col = cabinCols[i];
    if (diffs.ferrisCabin && i === 4) col = '#ff4757';
    // Hanger
    ctx.strokeStyle = 'rgba(180,180,220,0.8)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx, gy + h * 0.018);
    ctx.stroke();
    // Cabin body
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(gx, gy + h * 0.032, w * 0.016, h * 0.016, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(gx - w * 0.004, gy + h * 0.026, w * 0.006, h * 0.006, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(10,10,30,0.35)';
    ctx.fillRect(gx - w * 0.011, gy + h * 0.030, w * 0.022, h * 0.008);
  }
  // Hub with light
  ctx.fillStyle = '#ffd93d';
  ctx.beginPath();
  ctx.arc(cx, cy, w * 0.014, 0, Math.PI * 2);
  ctx.fill();
  const hubGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * 0.045);
  hubGlow.addColorStop(0, 'rgba(255,217,61,0.6)');
  hubGlow.addColorStop(1, 'transparent');
  ctx.fillStyle = hubGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, w * 0.045, 0, Math.PI * 2);
  ctx.fill();
  // Rim lights (small dots)
  ctx.fillStyle = '#ffeaa7';
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * Math.PI * 2;
    const lx = cx + Math.cos(a) * R * 0.94;
    const ly = cy + Math.sin(a) * R * 0.94;
    ctx.beginPath();
    ctx.arc(lx, ly, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTents(ctx, w, h, rng, diffs) {
  drawTent(ctx, w * 0.62, h * 0.74, w * 0.16, h * 0.20, w, h, '#e63946', '#fff1d6', diffs);
  drawTent(ctx, w * 0.80, h * 0.75, w * 0.18, h * 0.22, w, h, '#2a9d8f', '#fff1d6', diffs);
  drawTent(ctx, w * 0.92, h * 0.76, w * 0.13, h * 0.16, w, h, '#f4a261', '#fff1d6', diffs);
  // Pennant flags on tent peaks (colour difference on first tent)
  const peaks = [
    { x: w * 0.62, y: h * 0.545, c: diffs.tentFlag ? '#e63946' : '#ffd93d' },
    { x: w * 0.80, y: h * 0.535, c: '#2a9d8f' },
    { x: w * 0.92, y: h * 0.605, c: '#6bcbff' },
  ];
  peaks.forEach(p => {
    ctx.fillStyle = p.c;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + w * 0.028, p.y - h * 0.008);
    ctx.lineTo(p.x, p.y - h * 0.016);
    ctx.closePath();
    ctx.fill();
  });
}

function drawTent(ctx, cx, baseY, tw, th, w, h, c1, c2, diffs) {
  const peakY = baseY - th;
  const half = tw / 2;
  // Striped canopy (triangles alternating)
  const stripes = 7;
  for (let i = 0; i < stripes; i++) {
    const t0 = i / stripes, t1 = (i + 1) / stripes;
    ctx.fillStyle = i % 2 === 0 ? c1 : c2;
    ctx.beginPath();
    ctx.moveTo(cx, peakY);
    ctx.lineTo(cx - half + t0 * tw, baseY - th * 0.18);
    ctx.lineTo(cx - half + t1 * tw, baseY - th * 0.18);
    ctx.closePath();
    ctx.fill();
  }
  // Canopy overhang shading
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.beginPath();
  ctx.moveTo(cx, peakY);
  ctx.lineTo(cx + half, baseY - th * 0.18);
  ctx.lineTo(cx + half, baseY - th * 0.14);
  ctx.lineTo(cx, peakY + th * 0.03);
  ctx.closePath();
  ctx.fill();
  // Side walls
  ctx.fillStyle = c2;
  ctx.fillRect(cx - half * 0.92, baseY - th * 0.18, tw * 0.92, th * 0.18);
  // Opening (dark doorway with warm light)
  ctx.fillStyle = '#1a1025';
  ctx.beginPath();
  ctx.moveTo(cx - tw * 0.18, baseY);
  ctx.lineTo(cx - tw * 0.18, baseY - th * 0.18);
  ctx.quadraticCurveTo(cx, baseY - th * 0.26, cx + tw * 0.18, baseY - th * 0.18);
  ctx.lineTo(cx + tw * 0.18, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,190,90,0.25)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY - th * 0.08, tw * 0.14, th * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();
  // Scalloped valance
  ctx.fillStyle = c1;
  for (let i = 0; i < 6; i++) {
    const sx = cx - half + (i + 0.5) * tw / 6;
    ctx.beginPath();
    ctx.arc(sx, baseY - th * 0.18 + th * 0.02, tw / 12, 0, Math.PI);
    ctx.fill();
  }
  // Guy ropes
  ctx.strokeStyle = 'rgba(180,190,220,0.6)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx - half, baseY - th * 0.18);
  ctx.lineTo(cx - half - w * 0.02, baseY);
  ctx.moveTo(cx + half, baseY - th * 0.18);
  ctx.lineTo(cx + half + w * 0.02, baseY);
  ctx.stroke();
}

function drawFireworks(ctx, w, h, rng, diffs) {
  const bursts = [
    { x: 0.52, y: 0.18, col: '#ff6b9d' },
    { x: 0.72, y: 0.10, col: '#ffd93d' },
  ];
  // Difference: third burst present/absent
  if (diffs.extraFirework) bursts.push({ x: 0.88, y: 0.20, col: '#6bcbff' });
  for (const b of bursts) {
    const bx = w * b.x, by = h * b.y;
    ctx.save();
    ctx.strokeStyle = b.col;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * Math.PI * 2;
      const len = w * (0.028 + (i % 3) * 0.008);
      const x1 = bx + Math.cos(a) * len * 0.45;
      const y1 = by + Math.sin(a) * len * 0.45;
      const x2 = bx + Math.cos(a) * len;
      const y2 = by + Math.sin(a) * len;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.fillStyle = b.col;
      ctx.beginPath();
      ctx.arc(x2, y2, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Centre glow
    const g = ctx.createRadialGradient(bx, by, 0, bx, by, w * 0.05);
    g.addColorStop(0, b.col + '88');
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, w * 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawStallsRow(ctx, w, h, rng, diffs) {
  const stalls = [
    { x: 0.05, col1: '#e63946', col2: '#fff1d6', sign: 'POPCORN' },
    { x: 0.30, col1: '#2a9d8f', col2: '#fff1d6', sign: 'DRINKS' },
    { x: 0.55, col1: '#f4a261', col2: '#fff1d6', sign: 'SODA' },
    { x: 0.80, col1: diffs.stallColor ? '#c77dff' : '#457b9d', col2: '#fff1d6', sign: 'CAKES' },
  ];
  stalls.forEach((s, idx) => {
    const x0 = w * s.x;
    const sw = w * 0.20;
    // Stall row pulled fully inside the panel: base at 0.93, awning top at 0.70.
    const baseY = h * 0.93;
    const counterY = h * 0.815;
    const topY = h * 0.705;
    // Body (fully drawn inside the panel, with a visible front face)
    ctx.fillStyle = '#2a2a4a';
    ctx.fillRect(x0, counterY, sw, baseY - counterY);
    ctx.fillStyle = '#3a3a5e';
    ctx.fillRect(x0, counterY, sw, h * 0.012);
    // Front panels (visible detail so the body reads as a counter, not a slab)
    ctx.fillStyle = '#232340';
    ctx.fillRect(x0 + sw * 0.08, counterY + h * 0.018, sw * 0.36, baseY - counterY - h * 0.026);
    ctx.fillRect(x0 + sw * 0.56, counterY + h * 0.018, sw * 0.36, baseY - counterY - h * 0.026);
    // Awning
    const [c1, c2] = [s.col1, s.col2];
    const stripeW = sw / 6;
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? c1 : c2;
      ctx.beginPath();
      ctx.moveTo(x0 + i * stripeW, topY);
      ctx.lineTo(x0 + (i + 1) * stripeW, topY);
      ctx.lineTo(x0 + (i + 1) * stripeW - sw * 0.04, topY + h * 0.055);
      ctx.lineTo(x0 + i * stripeW + sw * 0.04, topY + h * 0.055);
      ctx.closePath();
      ctx.fill();
    }
    // Scallops
    ctx.fillStyle = c1;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(x0 + i * stripeW + stripeW / 2 + sw * 0.02, topY + h * 0.055, stripeW * 0.5, 0, Math.PI);
      ctx.fill();
    }
    // Sign board (dark banner with bright text that fits inside)
    ctx.fillStyle = '#2a1a10';
    ctx.fillRect(x0 + sw * 0.10, counterY - h * 0.038, sw * 0.80, h * 0.032);
    ctx.fillStyle = '#ffd93d';
    ctx.fillRect(x0 + sw * 0.10, counterY - h * 0.038, sw * 0.80, h * 0.006); // top trim
    ctx.font = `700 ${Math.round(h * 0.020)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff1c8';
    ctx.fillText(s.sign, x0 + sw * 0.5, counterY - h * 0.021);
    // Counter goods (simple glowing jars/bottles)
    for (let i = 0; i < 4; i++) {
      const gx = x0 + sw * (0.18 + i * 0.20);
      const gy = counterY - h * 0.008;
      ctx.fillStyle = ['#ff6b9d', '#6bcbff', '#ffd93d', '#7dffb2'][ (idx + i) % 4 ];
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.ellipse(gx, gy - h * 0.012, w * 0.007, h * 0.012, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.ellipse(gx - w * 0.002, gy - h * 0.016, w * 0.002, h * 0.004, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // String of small bulbs under awning
    ctx.fillStyle = '#ffeaa7';
    for (let i = 0; i < 5; i++) {
      const bx = x0 + sw * (0.12 + i * 0.19);
      ctx.beginPath();
      ctx.arc(bx, topY + h * 0.068, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function drawBanners(ctx, w, h, flagVariant) {
  // Festival banner poles at edges with small flags (not tall pencils)
  const poles = [
    { x: 0.04, baseY: h * 0.38, topY: h * 0.16, flagCol: flagVariant ? '#6bcbff' : '#e63946' },
    { x: 0.96, baseY: h * 0.38, topY: h * 0.16, flagCol: flagVariant ? '#ff6b9d' : '#2a9d8f' },
  ];
  poles.forEach(p => {
    // Pole
    ctx.strokeStyle = '#3a3a5a';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(w * p.x, p.baseY);
    ctx.lineTo(w * p.x, p.topY);
    ctx.stroke();
    // Small flag at top
    const flagW = w * 0.04;
    const flagH = h * 0.022;
    ctx.fillStyle = p.flagCol;
    ctx.beginPath();
    ctx.moveTo(w * p.x, p.topY);
    ctx.lineTo(w * p.x + flagW, p.topY + flagH * 0.4);
    ctx.lineTo(w * p.x, p.topY + flagH * 0.8);
    ctx.closePath();
    ctx.fill();
    // Flag highlight
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(w * p.x + w * 0.002, p.topY + flagH * 0.1);
    ctx.lineTo(w * p.x + flagW * 0.7, p.topY + flagH * 0.45);
    ctx.lineTo(w * p.x + w * 0.002, p.topY + flagH * 0.7);
    ctx.closePath();
    ctx.fill();
    // Pole finial
    ctx.fillStyle = '#ffd93d';
    ctx.beginPath();
    ctx.arc(w * p.x, p.topY, 5, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawCrowd(ctx, w, h, rng) {
  ctx.fillStyle = 'rgba(8,8,25,0.9)';
  for (let i = 0; i < 28; i++) {
    const cx = (i / 27) * w + range(-w * 0.008, w * 0.008, rng);
    const cy = h * 0.985;
    const r = w * (0.011 + (i % 3) * 0.002);
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI, 0);
    ctx.fill();
    // Shoulders
    ctx.fillRect(cx - r * 1.3, cy - r * 0.3, r * 2.6, r * 0.8);
  }
}

export const DIFFERENCE_SLOTS = [
  { id: 'ferrisCabin', x: 0.30, y: 0.57, r: 0.06, label: 'Ferris cabin colour' },
  { id: 'missingBulb', x: 0.52, y: 0.12, r: 0.055, label: 'String light missing' },
  { id: 'bulbColor', x: 0.52, y: 0.30, r: 0.055, label: 'Bulb colour (row 3)' },
  { id: 'tentFlag', x: 0.62, y: 0.535, r: 0.05, label: 'Front tent pennant' },
  { id: 'stallColor', x: 0.90, y: 0.73, r: 0.06, label: 'Right stall awning' },
  { id: 'flagColor', x: 0.96, y: 0.17, r: 0.055, label: 'Right banner colours' },
  { id: 'extraFirework', x: 0.88, y: 0.20, r: 0.06, label: 'Extra firework' },
  { id: 'moonPhase', x: 0.86, y: 0.13, r: 0.06, label: 'Moon phase/position' },
  { id: 'shootingStar', x: 0.62, y: 0.16, r: 0.06, label: 'Shooting star' },
  { id: 'ferrisShift', x: 0.30, y: 0.42, r: 0.07, label: 'Ferris wheel position' },
];
