// Mountain Village: houses, pine trees, river, bridge, clouds, birds, fence.
import { createRNG, range, pickFrom } from './rng.js';

export const SCENE_ID = 'village';
export const SCENE_NAME = 'Mountain Village';

export function drawVillage(ctx, w, h, diffs, seed) {
  const rng = createRNG(seed);

  // Sky
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#5a7ab8');
  sky.addColorStop(0.55, '#89a8d4');
  sky.addColorStop(1, '#c8dff0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Clouds
  drawClouds(ctx, w, h, rng, seed + 111);

  // Distant mountains
  drawMountains(ctx, w, h, rng, diffs.peakSnow);

  // Forest band behind village
  drawForest(ctx, w, h, rng, diffs.treeMissing);

  // River with reflections
  drawRiver(ctx, w, h, rng, diffs.riverRock);

  // Bridge
  drawBridge(ctx, w, h, diffs.bridgePlank);

  // Village houses
  drawHouses(ctx, w, h, rng, diffs);

  // Foreground fence & grass
  drawFence(ctx, w, h, rng, diffs.fencePost);

  // Birds in sky
  drawBirds(ctx, w, h, rng, diffs.extraBird);

  // Speckle texture
  ctx.save();
  ctx.globalAlpha = 0.04;
  for (let i = 0; i < 110; i++) {
    ctx.fillStyle = rng() > 0.5 ? '#fff' : '#000';
    ctx.fillRect(rng() * w, rng() * h, 1.3, 1.3);
  }
  ctx.restore();
}

function drawClouds(ctx, w, h, rng, seed) {
  const crng = createRNG(seed);
  const clouds = [
    { x: 0.12, y: 0.10, s: 1.1 },
    { x: 0.40, y: 0.07, s: 0.85 },
    { x: 0.72, y: 0.12, s: 1.0 },
    { x: 0.88, y: 0.05, s: 0.65 },
  ];
  for (const c of clouds) {
    const cx = w * c.x, cy = h * c.y, base = w * 0.07 * c.s;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, base * 1.7);
    grad.addColorStop(0, 'rgba(255,255,255,0.85)');
    grad.addColorStop(0.6, 'rgba(230,240,250,0.55)');
    grad.addColorStop(1, 'rgba(220,235,250,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, base * 1.5, base * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    for (let p = 0; p < 5; p++) {
      const px = cx + (p - 2) * base * 0.4 + range(-base * 0.08, base * 0.08, crng);
      const py = cy + range(-base * 0.07, base * 0.07, crng);
      const pr = base * (0.4 - Math.abs(p - 2) * 0.05);
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(240,245,255,0.5)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + base * 0.14, base * 1.2, base * 0.2, 0, 0, Math.PI);
    ctx.fill();
  }
}

function drawMountains(ctx, w, h, rng, snowVariant) {
  // Back mountain range
  ctx.fillStyle = '#4a6a9a';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.42);
  for (let x = 0; x <= w; x += w * 0.035) {
    const y = h * 0.42 - Math.abs(Math.sin(x / w * Math.PI * 2.5 + 0.5)) * h * 0.12;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h * 0.42);
  ctx.closePath();
  ctx.fill();
  // Mid mountain
  ctx.fillStyle = '#3a5a8a';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.46);
  for (let x = 0; x <= w; x += w * 0.025) {
    const y = h * 0.46 - Math.abs(Math.sin(x / w * Math.PI * 3.2 + 1)) * h * 0.16 - Math.abs(Math.sin(x / w * Math.PI * 1.8)) * h * 0.04;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h * 0.46);
  ctx.closePath();
  ctx.fill();
  // Snow caps on mid mountain (difference)
  ctx.fillStyle = snowVariant ? '#e8f0f8' : '#ffffff';
  const peaks = [0.18, 0.42, 0.66, 0.84];
  peaks.forEach(p => {
    const px = w * p;
    const py = h * 0.46 - Math.abs(Math.sin(p * Math.PI * 3.2 + 1)) * h * 0.16 - Math.abs(Math.sin(p * Math.PI * 1.8)) * h * 0.04;
    ctx.beginPath();
    ctx.moveTo(px - w * 0.035, py + h * 0.02);
    ctx.lineTo(px, py);
    ctx.lineTo(px + w * 0.035, py + h * 0.02);
    ctx.closePath();
    ctx.fill();
  });
  // Foreground mountain dark
  ctx.fillStyle = '#2a3a5a';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.56);
  for (let x = 0; x <= w; x += w * 0.02) {
    const y = h * 0.56 - Math.abs(Math.sin(x / w * Math.PI * 4.5 + 2)) * h * 0.08;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h * 0.56);
  ctx.closePath();
  ctx.fill();
}

function drawForest(ctx, w, h, rng, treeMissing) {
  const treeColors = [
    { trunk: '#3a2a1a', leaves: '#1a4a2a', highlight: '#2a6a3a' },
    { trunk: '#3a2a1a', leaves: '#1a5a2a', highlight: '#2a7a3a' },
    { trunk: '#3a2a1a', leaves: '#2a5a3a', highlight: '#3a7a4a' },
  ];
  for (let i = 0; i < 16; i++) {
    if (treeMissing && i === 7) continue;
    const x = w * (0.03 + i * 0.062);
    const baseY = h * (0.58 + (i % 3) * 0.025);
    const tc = treeColors[i % treeColors.length];
    const hScale = 0.85 + (i % 4) * 0.1;
    drawPine(ctx, x, baseY, w, h, tc, hScale);
  }
  // Some foreground pines (smaller, spaced out, pulled back from center)
  drawPine(ctx, w * 0.06, h * 0.68, w, h, treeColors[1], 0.95);
  drawPine(ctx, w * 0.30, h * 0.72, w, h, treeColors[0], 0.85);
  drawPine(ctx, w * 0.70, h * 0.70, w, h, treeColors[2], 0.9);
  drawPine(ctx, w * 0.94, h * 0.74, w, h, treeColors[1], 0.8);
}

function drawPine(ctx, cx, groundY, w, h, colors, scale = 1) {
  const trunkW = w * 0.010 * scale;
  const trunkH = h * 0.07 * scale;
  // Trunk
  ctx.fillStyle = colors.trunk;
  ctx.fillRect(cx - trunkW / 2, groundY - trunkH, trunkW, trunkH);
  // Foliage layers
  const layers = 4;
  const layerH = h * 0.055 * scale;
  for (let L = 0; L < layers; L++) {
    const layerW = w * (0.045 + L * 0.025) * scale;
    const layerY = groundY - trunkH - L * layerH * 0.78;
    const grad = ctx.createLinearGradient(cx - layerW, 0, cx + layerW, 0);
    grad.addColorStop(0, colors.leaves);
    grad.addColorStop(0.5, colors.highlight);
    grad.addColorStop(1, colors.leaves);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx, layerY);
    ctx.lineTo(cx - layerW, layerY + layerH);
    ctx.lineTo(cx + layerW, layerY + layerH);
    ctx.closePath();
    ctx.fill();
  }
  // Tip
  ctx.fillStyle = colors.highlight;
  ctx.beginPath();
  ctx.moveTo(cx, groundY - trunkH - layers * layerH * 0.8);
  ctx.lineTo(cx - w * 0.012 * scale, groundY - trunkH - layers * layerH * 0.8 + h * 0.025 * scale);
  ctx.lineTo(cx + w * 0.012 * scale, groundY - trunkH - layers * layerH * 0.8 + h * 0.025 * scale);
  ctx.closePath();
  ctx.fill();
}

function drawRiver(ctx, w, h, rng, rockVariant) {
  // River shape: top edge at h*0.66, wider at bottom, narrow at bridge
  const left = (x) => w * (0.18 + (h - x) / h * 0.03);
  const right = (x) => w * (0.82 - (h - x) / h * 0.03);
  // Banks (light sand/grass strips along edges, drawn first so water sits inside)
  ctx.fillStyle = '#a8b878';
  ctx.beginPath();
  for (let y = h * 0.66; y <= h; y += h * 0.01) {
    ctx.lineTo(left(y) - w * 0.012, y);
  }
  for (let y = h; y >= h * 0.66; y -= h * 0.01) {
    ctx.lineTo(left(y), y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a8b878';
  ctx.beginPath();
  for (let y = h * 0.66; y <= h; y += h * 0.01) {
    ctx.lineTo(right(y), y);
  }
  for (let y = h; y >= h * 0.66; y -= h * 0.01) {
    ctx.lineTo(right(y) + w * 0.012, y);
  }
  ctx.closePath();
  ctx.fill();
  // Water base (lighter, airy river blue)
  const water = ctx.createLinearGradient(0, h * 0.66, 0, h);
  water.addColorStop(0, '#6a9ac4');
  water.addColorStop(0.5, '#5a8ab8');
  water.addColorStop(1, '#4a76a4');
  ctx.fillStyle = water;
  ctx.beginPath();
  for (let y = h * 0.66; y <= h; y += h * 0.01) {
    ctx.lineTo(left(y), y);
  }
  for (let y = h; y >= h * 0.66; y -= h * 0.01) {
    ctx.lineTo(right(y), y);
  }
  ctx.closePath();
  ctx.fill();
  // Surface highlights / ripples
  ctx.strokeStyle = 'rgba(200,230,255,0.5)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 35; i++) {
    const rx = left(h * 0.66) + rng() * (right(h * 0.66) - left(h * 0.66));
    const ry = h * 0.68 + rng() * h * 0.30;
    const rl = w * (0.015 + rng() * 0.045);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.quadraticCurveTo(rx + rl / 2, ry - h * 0.006, rx + rl, ry);
    ctx.stroke();
  }
  // Rocks in river
  const rocks = [
    { x: 0.28, y: 0.72, s: 1.0 },
    { x: 0.45, y: 0.78, s: 0.8 },
    { x: 0.62, y: 0.74, s: 1.1 },
    { x: 0.35, y: 0.84, s: 0.9 },
    { x: 0.55, y: 0.90, s: 0.7 },
  ];
  if (rockVariant) rocks.push({ x: 0.72, y: 0.80, s: 0.95 });
  ctx.fillStyle = '#6a7a8a';
  rocks.forEach(r => {
    const rx = w * r.x, ry = h * r.y, rs = w * 0.018 * r.s;
    ctx.beginPath();
    ctx.ellipse(rx, ry, rs * 1.4, rs * 0.7, r.x * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a8a9a';
    ctx.beginPath();
    ctx.ellipse(rx + rs * 0.3, ry - rs * 0.2, rs * 0.5, rs * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6a7a8a';
  });
}

function drawBridge(ctx, w, h, plankVariant) {
  const bx0 = w * 0.22, bx1 = w * 0.78;
  const by0 = h * 0.72, by1 = h * 0.725;
  // Abutments
  ctx.fillStyle = '#4a4a5a';
  ctx.fillRect(bx0 - w * 0.025, by0 - h * 0.012, w * 0.035, h * 0.045);
  ctx.fillRect(bx1 - w * 0.01, by0 - h * 0.012, w * 0.035, h * 0.045);
  // Arch supports
  ctx.strokeStyle = '#6a6a7a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(bx0, by1);
  ctx.quadraticCurveTo(w * 0.5, h * 0.64, bx1, by1);
  ctx.stroke();
  ctx.strokeStyle = '#5a5a6a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(bx0 + w * 0.02, by1 - h * 0.007);
  ctx.quadraticCurveTo(w * 0.5, h * 0.655, bx1 - w * 0.02, by1 - h * 0.007);
  ctx.stroke();
  // Deck planks (difference: one plank missing/colour)
  const plankCount = 18;
  for (let i = 0; i < plankCount; i++) {
    const t = (i + 0.5) / plankCount;
    const px = bx0 + (bx1 - bx0) * t;
    const py = by0 + (by1 - by0) * t;
    const pw = w * 0.03;
    const ph = h * 0.009;
    ctx.fillStyle = plankVariant && i === 8 ? '#5a4a3a' : '#8a7a5a';
    ctx.fillRect(px - pw / 2, py - ph / 2, pw, ph);
  }
  // Railings (stronger, visible)
  ctx.strokeStyle = '#7a6a4a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(bx0, by0 - h * 0.045);
  ctx.quadraticCurveTo(w * 0.5, h * 0.64, bx1, by1 - h * 0.045);
  ctx.stroke();
  ctx.strokeStyle = '#9a8a5a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bx0, by0 - h * 0.032);
  ctx.quadraticCurveTo(w * 0.5, h * 0.655, bx1, by1 - h * 0.032);
  ctx.stroke();
  // Balusters
  ctx.strokeStyle = '#6a5a3a';
  ctx.lineWidth = 2.5;
  for (let i = 1; i < plankCount; i++) {
    const t = i / plankCount;
    const px = bx0 + (bx1 - bx0) * t;
    const pyTop = by0 + (by1 - by0) * t - h * 0.045 + h * 0.008;
    const pyBot = by0 + (by1 - by0) * t;
    ctx.beginPath();
    ctx.moveTo(px, pyTop);
    ctx.lineTo(px, pyBot);
    ctx.stroke();
  }
}

function drawHouses(ctx, w, h, rng, diffs) {
  const houses = [
    { x: 0.16, y: 0.50, w: 0.14, h: 0.16, roof: '#c0392b', wall: '#e8d5b5', window: '#fff8d0', door: '#4a3a2a', chimney: true },
    { x: 0.36, y: 0.48, w: 0.16, h: 0.16, roof: '#8a3a2a', wall: '#f0e0c0', window: '#fff8d0', door: '#5a3a2a', chimney: false },
    { x: 0.56, y: 0.50, w: 0.14, h: 0.16, roof: diffs.houseRoof ? '#27ae60' : '#c0392b', wall: '#e8d5b5', window: '#fff8d0', door: '#4a3a2a', chimney: true },
    { x: 0.72, y: 0.48, w: 0.16, h: 0.16, roof: '#8a3a2a', wall: '#f0e0c0', window: '#fff8d0', door: '#5a3a2a', chimney: false },
  ];
  houses.forEach(house => {
    drawHouse(ctx, w * house.x, h * house.y, w * house.w, h * house.h, house, diffs);
  });
}

function drawHouse(ctx, x, y, ww, hh, colors, diffs) {
  const baseY = y + hh;
  const eaveY = baseY - hh;
  const peakY = eaveY - hh * 0.34;
  // Wall
  const wallGrad = ctx.createLinearGradient(x, baseY - hh, x + ww, baseY);
  wallGrad.addColorStop(0, colors.wall);
  wallGrad.addColorStop(1, lighten(colors.wall, -0.08));
  ctx.fillStyle = wallGrad;
  ctx.fillRect(x, baseY - hh, ww, hh);
  // Wall shading line (vertical centre)
  ctx.strokeStyle = 'rgba(0,0,0,0.08)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x + ww / 2, baseY - hh);
  ctx.lineTo(x + ww / 2, baseY);
  ctx.stroke();
  // Window pairs
  const winW = ww * 0.16;
  const winH = hh * 0.20;
  const winY = eaveY - hh * 0.12;
  for (let wx of [0.22, 0.62]) {
    const wxAbs = x + ww * wx;
    ctx.fillStyle = '#2a2a3a';
    ctx.fillRect(wxAbs - winW / 2 - 2, winY - winH / 2 - 2, winW + 4, winH + 4);
    ctx.fillStyle = colors.window;
    ctx.fillRect(wxAbs - winW / 2, winY - winH / 2, winW, winH);
    ctx.strokeStyle = '#2a2a3a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(wxAbs, winY - winH / 2);
    ctx.lineTo(wxAbs, winY + winH / 2);
    ctx.moveTo(wxAbs - winW / 2, winY);
    ctx.lineTo(wxAbs + winW / 2, winY);
    ctx.stroke();
    // Warm glow inside (lit window)
    ctx.fillStyle = 'rgba(255,220,140,0.35)';
    ctx.fillRect(wxAbs - winW * 0.35, winY - winH * 0.3, winW * 0.7, winH * 0.6);
    // Shutters (left house only)
    if (wx < 0.4) {
      ctx.fillStyle = '#6a3a2a';
      ctx.fillRect(wxAbs - winW / 2 - 6, winY - winH / 2 - 2, 4, winH + 4);
      ctx.fillRect(wxAbs + winW / 2 + 2, winY - winH / 2 - 2, 4, winH + 4);
    }
  }
  // Door
  const doorW = ww * 0.20;
  const doorH = hh * 0.30;
  const doorX = x + ww * 0.5;
  ctx.fillStyle = colors.door;
  ctx.fillRect(doorX - doorW / 2, baseY - doorH, doorW, doorH);
  ctx.strokeStyle = '#2a1a1a';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(doorX - doorW / 2, baseY - doorH, doorW, doorH);
  ctx.fillStyle = '#b88a5a';
  ctx.beginPath();
  ctx.arc(doorX + doorW * 0.28, baseY - doorH * 0.45, ww * 0.012, 0, Math.PI * 2);
  ctx.fill();
  // Chimney
  if (colors.chimney) {
    const cx = x + ww * 0.68;
    const cy = peakY;
    ctx.fillStyle = '#7a5a4a';
    ctx.fillRect(cx - ww * 0.022, cy - hh * 0.14, ww * 0.044, hh * 0.14);
    ctx.fillStyle = '#5a4a3a';
    ctx.fillRect(cx - ww * 0.022, cy - hh * 0.14, ww * 0.012, hh * 0.14);
    // Smoke
    ctx.strokeStyle = 'rgba(160,160,170,0.55)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + (i - 1) * ww * 0.008, cy - hh * 0.14);
      ctx.quadraticCurveTo(cx + (i - 1) * ww * 0.016, cy - hh * 0.14 - hh * 0.09 - i * hh * 0.02, cx + (i - 1) * ww * 0.008, cy - hh * 0.14 - hh * 0.16 - i * hh * 0.02);
      ctx.stroke();
    }
  }
  // Roof (proper pitched roof with overhang)
  ctx.fillStyle = colors.roof;
  ctx.beginPath();
  ctx.moveTo(x - ww * 0.085, eaveY);
  ctx.lineTo(x + ww / 2, peakY);
  ctx.lineTo(x + ww + ww * 0.085, eaveY);
  ctx.closePath();
  ctx.fill();
  // Roof ridge highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x - ww * 0.065, eaveY - hh * 0.06);
  ctx.lineTo(x + ww / 2, peakY);
  ctx.lineTo(x + ww + ww * 0.065, eaveY - hh * 0.06);
  ctx.stroke();
  // Roof shading right side
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.beginPath();
  ctx.moveTo(x + ww / 2, peakY);
  ctx.lineTo(x + ww + ww * 0.085, eaveY);
  ctx.lineTo(x + ww + ww * 0.085, eaveY + hh * 0.05);
  ctx.lineTo(x + ww / 2, eaveY - hh * 0.02);
  ctx.closePath();
  ctx.fill();
  // Flower box under window (difference on 3rd house)
  if (diffs.windowBox && x > ww * 2.5) {
    const fx = x + ww * 0.22;
    const fy = winY + winH / 2 + hh * 0.01;
    ctx.fillStyle = '#4a3a2a';
    ctx.fillRect(fx - ww * 0.14, fy, ww * 0.28, hh * 0.03);
    ctx.fillStyle = '#e63946';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(fx - ww * 0.12 + i * ww * 0.12, fy - hh * 0.01, ww * 0.012, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function lighten(hex, amt) {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 255) + Math.round(amt * 255)));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 255) + Math.round(amt * 255)));
  const b = Math.min(255, Math.max(0, (num & 255) + Math.round(amt * 255)));
  return '#' + (r << 16 | g << 8 | b).toString(16).padStart(6, '0');
}

function drawFence(ctx, w, h, rng, postVariant) {
  const posts = 20;
  const startX = w * 0.08;
  const endX = w * 0.92;
  const groundY = h * 0.88;
  const postH = h * 0.11;
  // Rails
  ctx.strokeStyle = '#5a4a3a';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(startX, groundY - postH * 0.3);
  ctx.lineTo(endX, groundY - postH * 0.3);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(startX, groundY - postH * 0.6);
  ctx.lineTo(endX, groundY - postH * 0.6);
  ctx.stroke();
  // Posts
  ctx.fillStyle = '#4a3a2a';
  for (let i = 0; i < posts; i++) {
    const px = startX + i * (endX - startX) / (posts - 1);
    ctx.fillRect(px - w * 0.005, groundY - postH, w * 0.01, postH);
    // Post cap
    ctx.beginPath();
    ctx.moveTo(px - w * 0.007, groundY - postH);
    ctx.lineTo(px, groundY - postH - h * 0.012);
    ctx.lineTo(px + w * 0.007, groundY - postH);
    ctx.closePath();
    ctx.fill();
  }
  // Missing post (difference)
  if (postVariant) {
    // Just draw one post slightly different color as marker
    ctx.fillStyle = '#6a5a3a';
    ctx.fillRect(endX - w * 0.005, groundY - postH, w * 0.01, postH);
    ctx.beginPath();
    ctx.moveTo(endX - w * 0.007, groundY - postH);
    ctx.lineTo(endX, groundY - postH - h * 0.012);
    ctx.lineTo(endX + w * 0.007, groundY - postH);
    ctx.closePath();
    ctx.fill();
  }
  // Grass tufts in front of fence
  ctx.strokeStyle = '#3f6a3a';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 35; i++) {
    const gx = startX + rng() * (endX - startX);
    const gy = groundY - rng() * h * 0.03;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + w * 0.006, gy - h * 0.018);
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - w * 0.004, gy - h * 0.014);
    ctx.stroke();
  }
}

function drawBirds(ctx, w, h, rng, extra) {
  const count = 5 + (extra ? 1 : 0);
  ctx.strokeStyle = 'rgba(40,40,60,0.75)';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < count; i++) {
    const bx = w * (0.12 + i * 0.16);
    const by = h * (0.09 + (i % 3) * 0.03);
    const s = w * 0.015;
    ctx.beginPath();
    ctx.moveTo(bx - s, by);
    ctx.quadraticCurveTo(bx - s * 0.35, by - s * 0.55, bx, by);
    ctx.quadraticCurveTo(bx + s * 0.35, by - s * 0.55, bx + s, by);
    ctx.stroke();
  }
}

export const DIFFERENCE_SLOTS = [
  { id: 'peakSnow', x: 0.42, y: 0.33, r: 0.07, label: 'Mountain snow caps' },
  { id: 'treeMissing', x: 0.46, y: 0.62, r: 0.07, label: 'Missing pine tree' },
  { id: 'riverRock', x: 0.72, y: 0.80, r: 0.06, label: 'Extra river rock' },
  { id: 'bridgePlank', x: 0.50, y: 0.72, r: 0.07, label: 'Bridge plank colour' },
  { id: 'houseRoof', x: 0.63, y: 0.48, r: 0.07, label: 'House roof colour' },
  { id: 'fencePost', x: 0.90, y: 0.83, r: 0.055, label: 'Fence post variant' },
  { id: 'extraBird', x: 0.88, y: 0.11, r: 0.055, label: 'Extra bird' },
  { id: 'windowBox', x: 0.63, y: 0.50, r: 0.055, label: 'Window flower box' },
];
