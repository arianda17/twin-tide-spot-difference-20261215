// Market Morning: stalls with striped awnings, fruit piles, hanging lamps, signs, baskets, cat.
import { createRNG, range, pickFrom, chance } from './rng.js';

export const SCENE_ID = 'market';
export const SCENE_NAME = 'Market Morning';

const AWNING_PAIRS = [
  ['#e63946', '#fff1d6'],
  ['#2a9d8f', '#fff1d6'],
  ['#f4a261', '#fff1d6'],
  ['#457b9d', '#fff1d6'],
  ['#9d4edd', '#fff1d6'],
];

export function drawMarket(ctx, w, h, diffs, seed) {
  const rng = createRNG(seed);

  // Sky
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.38);
  sky.addColorStop(0, '#7ec8e3');
  sky.addColorStop(0.6, '#aee2f5');
  sky.addColorStop(1, '#e8f6fb');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.40);

  // Sun top-right with rays
  const sunX = w * diffs.sunLeftOfSign ? 0.80 : 0.90;
  ctx.save();
  ctx.globalAlpha = 0.85;
  const sg = ctx.createRadialGradient(sunX * w, h * 0.12, 0, sunX * w, h * 0.12, w * 0.14);
  sg.addColorStop(0, 'rgba(255,230,120,0.95)');
  sg.addColorStop(0.5, 'rgba(255,200,80,0.35)');
  sg.addColorStop(1, 'rgba(255,190,70,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(sunX * w - w * 0.14, h * 0.12 - w * 0.14, w * 0.28, w * 0.28);
  ctx.fillStyle = '#ffd93d';
  ctx.beginPath();
  ctx.arc(sunX * w, h * 0.12, w * 0.032, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Distant rooftops
  ctx.fillStyle = '#8fa8bf';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.34);
  ctx.lineTo(w * 0.10, h * 0.27);
  ctx.lineTo(w * 0.20, h * 0.33);
  ctx.lineTo(w * 0.32, h * 0.28);
  ctx.lineTo(w * 0.44, h * 0.34);
  ctx.lineTo(w * 0.58, h * 0.29);
  ctx.lineTo(w * 0.72, h * 0.34);
  ctx.lineTo(w * 0.86, h * 0.28);
  ctx.lineTo(w, h * 0.33);
  ctx.lineTo(w, h * 0.38);
  ctx.lineTo(0, h * 0.38);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a8bfd4';
  ctx.fillRect(0, h * 0.36, w, h * 0.04);

  // Back wall
  const wall = ctx.createLinearGradient(0, h * 0.38, 0, h * 0.72);
  wall.addColorStop(0, '#e8d5b5');
  wall.addColorStop(1, '#d9bf98');
  ctx.fillStyle = wall;
  ctx.fillRect(0, h * 0.38, w, h * 0.34);

  // String of bunting across top of wall
  drawBunting(ctx, w, h, diffs.buntingStripe);

  // Three stalls
  drawStall(ctx, w, h, rng, 0.06, AWNING_PAIRS[0], diffs, 'left');
  drawStall(ctx, w, h, rng, 0.38, AWNING_PAIRS[diffs.marketMiddleAwning ? 2 : 1], diffs, 'mid');
  drawStall(ctx, w, h, rng, 0.70, AWNING_PAIRS[3], diffs, 'right');

  // Hanging lamps between stalls
  drawHangingLamps(ctx, w, h, diffs.lampColor);

  // Cobblestone ground
  const ground = ctx.createLinearGradient(0, h * 0.72, 0, h);
  ground.addColorStop(0, '#c9b48a');
  ground.addColorStop(1, '#a98f63');
  ctx.fillStyle = ground;
  ctx.fillRect(0, h * 0.72, w, h * 0.28);
  // Cobbles
  ctx.strokeStyle = 'rgba(90,70,45,0.35)';
  ctx.lineWidth = 1.2;
  for (let row = 0; row < 5; row++) {
    const yy = h * 0.74 + row * h * 0.055;
    for (let i = 0; i < 14; i++) {
      const xx = ((i + (row % 2) * 0.5) / 14) * w + range(-3, 3, rng);
      ctx.beginPath();
      ctx.ellipse(xx, yy, w * 0.028, h * 0.016, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // Ground shadows under stalls
  ctx.fillStyle = 'rgba(60,45,25,0.18)';
  ctx.beginPath();
  ctx.ellipse(w * 0.21, h * 0.845, w * 0.15, h * 0.028, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(w * 0.53, h * 0.845, w * 0.15, h * 0.028, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(w * 0.85, h * 0.845, w * 0.15, h * 0.028, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cat sitting by right stall
  drawCat(ctx, w, h, diffs);

  // Scattered foreground props: baskets, sacks, crates
  drawGroundProps(ctx, w, h, rng, diffs);

  // Speckle
  ctx.save();
  ctx.globalAlpha = 0.045;
  for (let i = 0; i < 120; i++) {
    ctx.fillStyle = rng() > 0.5 ? '#fff' : '#000';
    ctx.fillRect(rng() * w, rng() * h, 1.3, 1.3);
  }
  ctx.restore();
}

function drawBunting(ctx, w, h, stripeVariant) {
  const y0 = h * 0.415;
  const sag = h * 0.035;
  ctx.strokeStyle = 'rgba(70,50,30,0.8)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let x = 0; x <= w; x += w * 0.02) {
    const t = x / w;
    const yy = y0 + Math.sin(t * Math.PI) * sag;
    if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
  }
  ctx.stroke();
  const cols = ['#e63946', '#f4a261', '#2a9d8f', '#457b9d', '#ffd93d'];
  if (stripeVariant) cols[2] = '#9d4edd';
  for (let i = 0; i < 18; i++) {
    const t = (i + 0.5) / 18;
    const x = t * w;
    const yy = y0 + Math.sin(t * Math.PI) * sag;
    const bw = w * 0.026;
    const bh = h * 0.038;
    ctx.fillStyle = cols[i % cols.length];
    ctx.beginPath();
    ctx.moveTo(x - bw / 2, yy);
    ctx.lineTo(x + bw / 2, yy);
    ctx.lineTo(x, yy + bh);
    ctx.closePath();
    ctx.fill();
  }
}

function drawStall(ctx, w, h, rng, x0f, pair, diffs, which) {
  const x0 = w * x0f;
  const sw = w * 0.28;
  const counterY = h * 0.68;
  const topY = h * 0.47;

  // Posts
  ctx.fillStyle = '#5a3d26';
  ctx.fillRect(x0 + sw * 0.04, topY, w * 0.012, counterY - topY);
  ctx.fillRect(x0 + sw * 0.93, topY, w * 0.012, counterY - topY);

  // Awning (sloped, striped with scalloped edge)
  const awnH = h * 0.13;
  ctx.save();
  ctx.translate(x0 + sw / 2, topY);
  ctx.rotate(-0.06);
  const [c1, c2] = pair;
  const stripeW = sw / 7;
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 === 0 ? c1 : c2;
    ctx.beginPath();
    ctx.moveTo(-sw / 2 - sw * 0.03 + i * stripeW, -awnH * 0.25);
    ctx.lineTo(-sw / 2 - sw * 0.03 + (i + 1) * stripeW, -awnH * 0.25);
    ctx.lineTo(-sw / 2 + sw * 0.02 + (i + 1) * stripeW, awnH * 0.62);
    ctx.lineTo(-sw / 2 + sw * 0.02 + i * stripeW, awnH * 0.62);
    ctx.closePath();
    ctx.fill();
  }
  // Scalloped front edge
  ctx.fillStyle = c1;
  for (let i = 0; i < 7; i++) {
    const sx = -sw / 2 + sw * 0.02 + i * stripeW + stripeW / 2;
    ctx.beginPath();
    ctx.arc(sx, awnH * 0.62, stripeW * 0.52, 0, Math.PI);
    ctx.fill();
  }
  // Shading
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  ctx.fillRect(-sw / 2 + sw * 0.02, awnH * 0.38, sw * 0.96, awnH * 0.24);
  ctx.restore();
  // Awning shadow on goods
  ctx.fillStyle = 'rgba(80,55,30,0.12)';
  ctx.fillRect(x0 + sw * 0.08, topY + awnH * 0.7, sw * 0.84, h * 0.06);

  // Sign board under awning
  drawSign(ctx, x0 + sw * 0.5, topY + awnH * 0.78, w, h, which, diffs);

  // Counter
  ctx.fillStyle = '#7d5a3a';
  ctx.fillRect(x0 + sw * 0.05, counterY, sw * 0.9, h * 0.10);
  ctx.fillStyle = '#966f47';
  ctx.fillRect(x0 + sw * 0.05, counterY, sw * 0.9, h * 0.022);
  ctx.fillStyle = '#5a3d26';
  ctx.fillRect(x0 + sw * 0.05, counterY + h * 0.085, sw * 0.9, h * 0.015);
  // Counter front panels
  ctx.strokeStyle = 'rgba(50,33,18,0.6)';
  ctx.lineWidth = 1.4;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x0 + sw * 0.05 + i * sw * 0.225, counterY + h * 0.025);
    ctx.lineTo(x0 + sw * 0.05 + i * sw * 0.225, counterY + h * 0.085);
    ctx.stroke();
  }

  // Goods on counter depend on stall
  if (which === 'left') drawFruitStall(ctx, x0, sw, counterY, w, h, rng, diffs);
  if (which === 'mid') drawBreadStall(ctx, x0, sw, counterY, w, h, rng, diffs);
  if (which === 'right') drawFlowerStall(ctx, x0, sw, counterY, w, h, rng, diffs);

  // Hanging items under awning sides
  if (which === 'left') {
    // garlic braid
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x0 + sw * 0.80, topY + awnH * 0.75);
    ctx.lineTo(x0 + sw * 0.80, topY + awnH * 0.75 + h * 0.07);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#f2ead8';
      ctx.beginPath();
      ctx.ellipse(x0 + sw * 0.80 + (i % 2 ? w * 0.006 : -w * 0.006), topY + awnH * 0.75 + h * 0.02 + i * h * 0.016, w * 0.007, h * 0.010, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (which === 'mid') {
    // hanging cheese wheels
    for (let i = 0; i < 2; i++) {
      const cx = x0 + sw * (0.24 + i * 0.16);
      const cy = topY + awnH * 0.85 + h * 0.045;
      ctx.strokeStyle = 'rgba(90,70,40,0.7)';
      ctx.beginPath();
      ctx.moveTo(cx, topY + awnH * 0.7);
      ctx.lineTo(cx, cy - h * 0.015);
      ctx.stroke();
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath();
      ctx.ellipse(cx, cy, w * 0.022, h * 0.016, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd977';
      ctx.beginPath();
      ctx.arc(cx - w * 0.006, cy - h * 0.004, w * 0.004, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawSign(ctx, cx, cy, w, h, which, diffs) {
  const sw = w * 0.11;
  const sh = h * 0.045;
  ctx.fillStyle = '#3d2b1a';
  ctx.fillRect(cx - sw / 2 - 2, cy - sh / 2 - 2, sw + 4, sh + 4);
  ctx.fillStyle = '#e8d5ae';
  ctx.fillRect(cx - sw / 2, cy - sh / 2, sw, sh);
  ctx.fillStyle = '#5a3a1a';
  ctx.font = `700 ${Math.round(h * 0.024)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let word = 'FRUIT';
  if (which === 'mid') word = diffs.signText ? 'CAKES' : 'BREAD';
  if (which === 'right') word = 'FLOWERS';
  ctx.fillText(word, cx, cy + 1);
}

function drawFruitStall(ctx, x0, sw, counterY, w, h, rng, diffs) {
  // Three fruit piles: apples, oranges, grapes (one pile colour variant)
  drawFruitPile(ctx, x0 + sw * 0.24, counterY, w, h, diffs.appleColor ? '#9b59b6' : '#e63946', w * 0.011);
  drawFruitPile(ctx, x0 + sw * 0.52, counterY, w, h, '#f39c12', w * 0.011);
  drawFruitPile(ctx, x0 + sw * 0.78, counterY, w, h, '#7d3c98', w * 0.009);
  // Baskets under counter front
  drawBasket(ctx, x0 + sw * 0.22, counterY + h * 0.115, w, h, ['#e63946', '#f39c12', '#2ecc71']);
  drawBasket(ctx, x0 + sw * 0.50, counterY + h * 0.115, w, h, ['#f39c12', '#e67e22', '#f1c40f']);
  drawBasket(ctx, x0 + sw * 0.78, counterY + h * 0.115, w, h, ['#9b59b6', '#8e44ad', '#7d3c98']);
  // Scale (old balance) at left end
  const sx = x0 + sw * 0.10;
  const sy = counterY;
  ctx.strokeStyle = '#6a6a72';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(sx, sy - h * 0.07);
  ctx.stroke();
  ctx.fillStyle = '#9a9aa2';
  ctx.beginPath();
  ctx.ellipse(sx, sy - h * 0.002, w * 0.02, h * 0.008, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.arc(sx - w * 0.008, sy - h * 0.014, w * 0.007, 0, Math.PI * 2);
  ctx.fill();
}

function drawFruitPile(ctx, cx, baseY, w, h, color, r) {
  // Wooden crate base
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(cx - w * 0.045, baseY - h * 0.008, w * 0.09, h * 0.010);
  const rows = [5, 4, 3, 1];
  rows.forEach((n, row) => {
    const yy = baseY - h * 0.016 - row * h * 0.020;
    for (let i = 0; i < n; i++) {
      const xx = cx + (i - (n - 1) / 2) * r * 1.7;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(xx, yy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(xx - r * 0.35, yy - r * 0.35, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      if (color === '#7d3c98' || color === '#9b59b6') {
        // grape stem dot
        ctx.fillStyle = '#4a6a2a';
        ctx.fillRect(xx - 0.8, yy - r - 2, 1.6, 3);
      }
    }
  });
  // Leaf on top fruit
  ctx.fillStyle = '#3f7a34';
  ctx.beginPath();
  ctx.ellipse(cx + r * 0.5, baseY - h * 0.016 - 3 * h * 0.020 - r * 0.7, r * 0.55, r * 0.3, 0.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawBasket(ctx, cx, groundY, w, h, fruits) {
  const bw = w * 0.075;
  const bh = h * 0.038;
  ctx.fillStyle = '#b08a55';
  ctx.beginPath();
  ctx.moveTo(cx - bw / 2, groundY - bh);
  ctx.lineTo(cx + bw / 2, groundY - bh);
  ctx.lineTo(cx + bw * 0.38, groundY);
  ctx.lineTo(cx - bw * 0.38, groundY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7d5f38';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 3; i++) {
    const yy = groundY - bh + (i + 1) * bh / 3.2;
    ctx.beginPath();
    ctx.moveTo(cx - bw * 0.44, yy);
    ctx.lineTo(cx + bw * 0.44, yy);
    ctx.stroke();
  }
  // Handle
  ctx.beginPath();
  ctx.arc(cx, groundY - bh, bw * 0.32, Math.PI, 0);
  ctx.stroke();
  // Fruit tops
  fruits.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(cx + (i - 1) * bw * 0.26, groundY - bh - h * 0.004, w * 0.009, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawBreadStall(ctx, x0, sw, counterY, w, h, rng, diffs) {
  // Loaves
  drawLoaf(ctx, x0 + sw * 0.28, counterY, w, h, diffs.breadColor ? '#b5814a' : '#d9a05b');
  drawLoaf(ctx, x0 + sw * 0.50, counterY, w, h, '#d9a05b');
  drawLoaf(ctx, x0 + sw * 0.72, counterY, w, h, diffs.breadColor ? '#b5814a' : '#c98d45');
  // Croissants / rolls pile
  for (let i = 0; i < 5; i++) {
    const xx = x0 + sw * 0.16 + i * w * 0.018;
    const yy = counterY - h * 0.012 - (i === 2 ? h * 0.014 : 0);
    ctx.fillStyle = '#e0aa6a';
    ctx.beginPath();
    ctx.ellipse(xx, yy, w * 0.012, h * 0.014, (i - 2) * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,240,200,0.6)';
    ctx.beginPath();
    ctx.ellipse(xx - w * 0.003, yy - h * 0.004, w * 0.004, h * 0.005, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Pretzel hanging
  const px = x0 + sw * 0.88;
  const py = counterY - h * 0.085;
  ctx.strokeStyle = '#a8763e';
  ctx.lineWidth = h * 0.009;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(px, py, w * 0.016, 0.4, Math.PI * 2 - 0.4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(px - w * 0.012, py - h * 0.008);
  ctx.quadraticCurveTo(px, py + h * 0.016, px + w * 0.012, py - h * 0.008);
  ctx.stroke();
  // Jam jars row
  const jarCols = ['#c0392b', '#e67e22', '#7d3c98'];
  jarCols.forEach((c, i) => {
    const jx = x0 + sw * (0.34 + i * 0.15);
    ctx.fillStyle = c;
    ctx.fillRect(jx - w * 0.010, counterY - h * 0.040, w * 0.020, h * 0.040);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(jx - w * 0.006, counterY - h * 0.036, w * 0.004, h * 0.028);
    ctx.fillStyle = '#f2d492';
    ctx.fillRect(jx - w * 0.011, counterY - h * 0.048, w * 0.022, h * 0.009);
  });
  // Sacks at base
  drawSack(ctx, x0 + sw * 0.30, counterY + h * 0.115, w, h, '#cbb98d');
  drawSack(ctx, x0 + sw * 0.62, counterY + h * 0.115, w, h, '#b8a478');
}

function drawLoaf(ctx, cx, baseY, w, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(cx, baseY - h * 0.018, w * 0.038, h * 0.022, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(cx - w * 0.038, baseY - h * 0.018, w * 0.076, h * 0.018);
  ctx.strokeStyle = 'rgba(120,80,40,0.65)';
  ctx.lineWidth = 1.6;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * w * 0.016 - w * 0.006, baseY - h * 0.034);
    ctx.quadraticCurveTo(cx + i * w * 0.016, baseY - h * 0.040, cx + i * w * 0.016 + w * 0.007, baseY - h * 0.033);
    ctx.stroke();
  }
}

function drawSack(ctx, cx, groundY, w, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(cx, groundY - h * 0.028, w * 0.030, h * 0.030, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.beginPath();
  ctx.ellipse(cx + w * 0.010, groundY - h * 0.028, w * 0.018, h * 0.026, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a6a48';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.012, groundY - h * 0.052);
  ctx.quadraticCurveTo(cx, groundY - h * 0.060, cx + w * 0.012, groundY - h * 0.052);
  ctx.stroke();
}

function drawFlowerStall(ctx, x0, sw, counterY, w, h, rng, diffs) {
  // Buckets with bouquets
  const spots = [0.22, 0.42, 0.62, 0.82];
  const petalSets = [
    ['#e63946', '#ff8fa3'],
    ['#ffd93d', '#ffb703'],
    ['#ff8fab', '#fb6f92'],
    ['#9d4edd', '#c77dff'],
  ];
  spots.forEach((sf, idx) => {
    const bx = x0 + sw * sf;
    // Bucket
    ctx.fillStyle = '#5a7d8a';
    ctx.beginPath();
    ctx.moveTo(bx - w * 0.028, counterY - h * 0.038);
    ctx.lineTo(bx + w * 0.028, counterY - h * 0.038);
    ctx.lineTo(bx + w * 0.022, counterY);
    ctx.lineTo(bx - w * 0.022, counterY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6f97a6';
    ctx.fillRect(bx - w * 0.030, counterY - h * 0.046, w * 0.060, h * 0.009);
    // Stems + blooms
    for (let i = 0; i < 4; i++) {
      const ang = (i - 1.5) * 0.28;
      const topX = bx + Math.sin(ang) * w * 0.03;
      const topY = counterY - h * (0.075 + (i % 2) * 0.012);
      ctx.strokeStyle = '#3f7a34';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(bx, counterY - h * 0.04);
      ctx.lineTo(topX, topY);
      ctx.stroke();
      const pc = petalSets[idx][i % 2];
      ctx.fillStyle = pc;
      for (let p = 0; p < 5; p++) {
        const pa = p / 5 * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(topX + Math.cos(pa) * w * 0.007, topY + Math.sin(pa) * h * 0.007, w * 0.0055, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.arc(topX, topY, w * 0.0035, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  // Extra: watering can (difference slot: present/absent handled by tint)
  const wx = x0 + sw * 0.52;
  const wy = counterY + h * 0.10;
  ctx.fillStyle = diffs.wateringCan ? '#3a86a8' : '#2a9d8f';
  ctx.beginPath();
  ctx.ellipse(wx, wy, w * 0.020, h * 0.020, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = diffs.wateringCan ? '#3a86a8' : '#2a9d8f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(wx - w * 0.016, wy - h * 0.006);
  ctx.lineTo(wx - w * 0.034, wy + h * 0.010);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(wx + w * 0.004, wy - h * 0.014, w * 0.012, Math.PI * 0.15, Math.PI * 0.95);
  ctx.stroke();
}

function drawHangingLamps(ctx, w, h, lampVariant) {
  const lampCols = lampVariant ? ['#ffd93d', '#e63946', '#2a9d8f'] : ['#ffd93d', '#ff9f1c', '#2ec4b6'];
  const xs = [0.335, 0.665];
  xs.forEach((xf, idx) => {
    const x = w * xf;
    const yTop = h * 0.42;
    const yLamp = h * 0.52;
    ctx.strokeStyle = 'rgba(60,45,30,0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.03, yTop);
    ctx.quadraticCurveTo(x, yTop + h * 0.07, x, yLamp);
    ctx.stroke();
    if (lampVariant && idx === 0) {
      // lamp missing in variant? instead colour changed; keep both, colour differs already
    }
    const g = ctx.createRadialGradient(x, yLamp + h * 0.02, 0, x, yLamp + h * 0.02, w * 0.04);
    g.addColorStop(0, 'rgba(255,210,100,0.5)');
    g.addColorStop(1, 'rgba(255,180,80,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, yLamp + h * 0.02, w * 0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = lampCols[idx % lampCols.length];
    ctx.beginPath();
    ctx.ellipse(x, yLamp + h * 0.018, w * 0.016, h * 0.022, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.ellipse(x - w * 0.005, yLamp + h * 0.010, w * 0.005, h * 0.008, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(x - w * 0.006, yLamp - h * 0.006, w * 0.012, h * 0.008);
  });
}

function drawCat(ctx, w, h, diffs) {
  const cx = w * 0.815;
  const cy = h * 0.795;
  const s = w * 0.001;
  // Tail (curled; variant points other way)
  ctx.strokeStyle = '#b06a35';
  ctx.lineWidth = h * 0.012;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (diffs.catTail) {
    ctx.moveTo(cx + w * 0.028, cy + h * 0.02);
    ctx.quadraticCurveTo(cx + w * 0.055, cy - h * 0.02, cx + w * 0.048, cy - h * 0.055);
  } else {
    ctx.moveTo(cx + w * 0.028, cy + h * 0.02);
    ctx.quadraticCurveTo(cx + w * 0.050, cy + h * 0.035, cx + w * 0.062, cy + h * 0.018);
  }
  ctx.stroke();
  // Body (sitting loaf)
  ctx.fillStyle = '#c47b42';
  ctx.beginPath();
  ctx.ellipse(cx, cy + h * 0.012, w * 0.032, h * 0.032, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d98e52';
  ctx.beginPath();
  ctx.ellipse(cx - w * 0.006, cy + h * 0.006, w * 0.022, h * 0.024, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head
  ctx.fillStyle = '#c47b42';
  ctx.beginPath();
  ctx.arc(cx - w * 0.004, cy - h * 0.028, w * 0.021, 0, Math.PI * 2);
  ctx.fill();
  // Ears
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.020, cy - h * 0.040);
  ctx.lineTo(cx - w * 0.024, cy - h * 0.062);
  ctx.lineTo(cx - w * 0.008, cy - h * 0.050);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + w * 0.012, cy - h * 0.050);
  ctx.lineTo(cx + w * 0.018, cy - h * 0.064);
  ctx.lineTo(cx + w * 0.024, cy - h * 0.042);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8a0a8';
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.019, cy - h * 0.047);
  ctx.lineTo(cx - w * 0.021, cy - h * 0.058);
  ctx.lineTo(cx - w * 0.012, cy - h * 0.051);
  ctx.closePath();
  ctx.fill();
  // Stripes
  ctx.strokeStyle = 'rgba(120,65,30,0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.014 + i * w * 0.012, cy - h * 0.044);
    ctx.lineTo(cx - w * 0.010 + i * w * 0.012, cy - h * 0.036);
    ctx.stroke();
  }
  // Face: closed happy eyes (or open variant handled elsewhere), nose, whiskers
  ctx.strokeStyle = '#3a2415';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx - w * 0.010, cy - h * 0.028, w * 0.004, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + w * 0.006, cy - h * 0.028, w * 0.004, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.fillStyle = '#e87a8a';
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.004, cy - h * 0.022);
  ctx.lineTo(cx + w * 0.001, cy - h * 0.022);
  ctx.lineTo(cx - w * 0.0015, cy - h * 0.018);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,25,0.75)';
  ctx.lineWidth = 1;
  [-1, 1].forEach(side => {
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + side * w * 0.008, cy - h * 0.020 + i * h * 0.004);
      ctx.lineTo(cx + side * w * 0.026, cy - h * 0.023 + i * h * 0.006);
      ctx.stroke();
    }
  });
  // Paws
  ctx.fillStyle = '#d98e52';
  ctx.beginPath();
  ctx.ellipse(cx - w * 0.014, cy + h * 0.040, w * 0.010, h * 0.007, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + w * 0.010, cy + h * 0.040, w * 0.010, h * 0.007, 0, 0, Math.PI * 2);
  ctx.fill();
  // Collar bell
  ctx.fillStyle = '#e63946';
  ctx.fillRect(cx - w * 0.008, cy - h * 0.012, w * 0.016, h * 0.007);
  ctx.fillStyle = '#ffd93d';
  ctx.beginPath();
  ctx.arc(cx - w * 0.0015, cy - h * 0.004, w * 0.0045, 0, Math.PI * 2);
  ctx.fill();
}

function drawGroundProps(ctx, w, h, rng, diffs) {
  // Wooden crates stack left foreground
  drawCrateAt(ctx, w * 0.055, h * 0.935, w, h);
  drawCrateAt(ctx, w * 0.105, h * 0.935, w, h);
  drawCrateAtSmall(ctx, w * 0.080, h * 0.885, w, h);
  // Broom leaning by middle stall
  ctx.strokeStyle = '#8a6a42';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w * 0.365, h * 0.87);
  ctx.lineTo(w * 0.385, h * 0.74);
  ctx.stroke();
  ctx.fillStyle = '#d9b96a';
  ctx.beginPath();
  ctx.moveTo(w * 0.358, h * 0.875);
  ctx.lineTo(w * 0.372, h * 0.875);
  ctx.lineTo(w * 0.368, h * 0.90);
  ctx.lineTo(w * 0.362, h * 0.90);
  ctx.closePath();
  ctx.fill();
  // Scattered petals/leaves on ground
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = pickFrom(['#ff8fab', '#ffd93d', '#7fb069', '#e63946'], rng);
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.ellipse(rng() * w, h * 0.76 + rng() * h * 0.22, w * 0.004, h * 0.004, rng() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Pigeon (difference: one extra pigeon)
  const pigeons = diffs.extraPigeon ? 3 : 2;
  for (let i = 0; i < pigeons; i++) {
    const px = w * (0.28 + i * 0.16) + (diffs.extraPigeon && i === 2 ? w * 0.06 : 0);
    const py = h * (0.915 - (i % 2) * h * 0.02);
    drawPigeon(ctx, px, py, w, h, i);
  }
}

function drawPigeon(ctx, cx, cy, w, h, variant) {
  ctx.fillStyle = '#8a9bb0';
  ctx.beginPath();
  ctx.ellipse(cx, cy, w * 0.018, h * 0.016, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6a7f96';
  ctx.beginPath();
  ctx.ellipse(cx + w * 0.008, cy - h * 0.016, w * 0.011, h * 0.011, 0, 0, Math.PI * 2);
  ctx.fill();
  const dir = variant % 2 === 0 ? 1 : -1;
  ctx.fillStyle = '#f4a261';
  ctx.beginPath();
  ctx.moveTo(cx + dir * w * 0.018, cy - h * 0.016);
  ctx.lineTo(cx + dir * w * 0.026, cy - h * 0.013);
  ctx.lineTo(cx + dir * w * 0.018, cy - h * 0.010);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(cx + dir * w * 0.011, cy - h * 0.018, w * 0.0018, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(90,140,120,0.5)';
  ctx.beginPath();
  ctx.ellipse(cx + dir * w * 0.006, cy - h * 0.010, w * 0.006, h * 0.008, 0.5, 0, Math.PI * 2);
  ctx.fill();
  // Tail
  ctx.strokeStyle = '#6a7f96';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx - dir * w * 0.014, cy - h * 0.002);
  ctx.lineTo(cx - dir * w * 0.026, cy + h * 0.004);
  ctx.stroke();
  // Legs
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.003, cy + h * 0.014);
  ctx.lineTo(cx - w * 0.003, cy + h * 0.022);
  ctx.moveTo(cx + w * 0.005, cy + h * 0.014);
  ctx.lineTo(cx + w * 0.005, cy + h * 0.022);
  ctx.stroke();
}

function drawCrateAt(ctx, cx, groundY, w, h) {
  const s = w * 0.048;
  const hh = h * 0.05;
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(cx - s / 2, groundY - hh, s, hh);
  ctx.strokeStyle = 'rgba(45,30,15,0.75)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(cx - s / 2, groundY - hh, s, hh);
  ctx.beginPath();
  ctx.moveTo(cx - s / 2, groundY - hh);
  ctx.lineTo(cx + s / 2, groundY);
  ctx.moveTo(cx + s / 2, groundY - hh);
  ctx.lineTo(cx - s / 2, groundY);
  ctx.stroke();
}
function drawCrateAtSmall(ctx, cx, groundY, w, h) {
  const s = w * 0.038;
  const hh = h * 0.04;
  ctx.fillStyle = '#9a7a4e';
  ctx.fillRect(cx - s / 2, groundY - hh, s, hh);
  ctx.strokeStyle = 'rgba(45,30,15,0.75)';
  ctx.lineWidth = 1.3;
  ctx.strokeRect(cx - s / 2, groundY - hh, s, hh);
  ctx.strokeStyle = 'rgba(45,30,15,0.5)';
  ctx.beginPath();
  ctx.moveTo(cx - s / 2, groundY - hh / 2);
  ctx.lineTo(cx + s / 2, groundY - hh / 2);
  ctx.stroke();
}

export const DIFFERENCE_SLOTS = [
  { id: 'marketMiddleAwning', x: 0.52, y: 0.50, r: 0.075, label: 'Middle awning stripes' },
  { id: 'signText', x: 0.52, y: 0.575, r: 0.06, label: 'Middle stall sign' },
  { id: 'appleColor', x: 0.13, y: 0.64, r: 0.06, label: 'Apple pile colour' },
  { id: 'breadColor', x: 0.60, y: 0.63, r: 0.07, label: 'Bread loaves' },
  { id: 'lampColor', x: 0.335, y: 0.53, r: 0.05, label: 'Hanging lamp' },
  { id: 'catTail', x: 0.85, y: 0.76, r: 0.06, label: 'Cat tail' },
  { id: 'wateringCan', x: 0.845, y: 0.77, r: 0.05, label: 'Watering can' },
  { id: 'extraPigeon', x: 0.66, y: 0.895, r: 0.055, label: 'Extra pigeon' },
  { id: 'buntingStripe', x: 0.50, y: 0.44, r: 0.06, label: 'Bunting flag' },
  { id: 'sunLeftOfSign', x: 0.88, y: 0.12, r: 0.06, label: 'Sun position' },
];
