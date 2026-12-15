// Twin Tide — Spot the Difference
// Main game loop, state machine, scene orchestration, shot-mode rendering.
import { Audio } from './audio.js';
import { HUD } from './hud.js';
import { Markers } from './markers.js';
import { pickDifferences, buildDiffMaps, hitTest } from './differences.js';
import { drawHarbor } from './scenes-harbor.js';
import { DIFFERENCE_SLOTS as HARBOR_SLOTS } from './scenes-harbor.js';
import { drawMarket } from './scenes-market.js';
import { DIFFERENCE_SLOTS as MARKET_SLOTS } from './scenes-market.js';
import { drawVillage } from './scenes-village.js';
import { DIFFERENCE_SLOTS as VILLAGE_SLOTS } from './scenes-village.js';
import { drawFestival } from './scenes-festival.js';
import { DIFFERENCE_SLOTS as FESTIVAL_SLOTS } from './scenes-festival.js';
import { attachInput } from './input.js';

const SCENES = [
  { id: 'harbor', name: 'Harbor at Dawn', draw: drawHarbor, slots: HARBOR_SLOTS, diffCount: 5 },
  { id: 'market', name: 'Market Morning', draw: drawMarket, slots: MARKET_SLOTS, diffCount: 6 },
  { id: 'village', name: 'Mountain Village', draw: drawVillage, slots: VILLAGE_SLOTS, diffCount: 7 },
  { id: 'festival', name: 'Night Festival', draw: drawFestival, slots: FESTIVAL_SLOTS, diffCount: 7 },
];

const SHOT_CONFIG = {
  harbor: { found: 2, total: 5, time: 85, score: 320, hintUsed: 1 },
  market: { found: 3, total: 7, time: 110, score: 480, hintUsed: 0 },
  village: { found: 3, total: 7, time: 140, score: 510, hintUsed: 0 },
  festival: { found: 4, total: 7, time: 165, score: 640, hintUsed: 0 },
};

let canvas, ctx, dpr;
let audio, hud, markers;
let state = 'start'; // start, playing, levelComplete, gameOver, shot
let currentLevel = 0;
let sceneSeed = 0;
let chosenSlots = [];
let diffsLeft = {};
let diffsRight = {};
let foundIds = new Set();
let offscreenLeft = null, offscreenRight = null;
let leftPanel = { x: 0, y: 0, w: 0, h: 0 };
let rightPanel = { x: 0, y: 0, w: 0, h: 0 };
let crosshair = { nx: 0.5, ny: 0.5, visible: false };
let lastFrame = 0;
let shotMode = null;
let shotTimer = 0;

// DOM refs
const startOverlay = document.getElementById('start-overlay');
const levelCompleteOverlay = document.getElementById('level-complete-overlay');
const gameOverOverlay = document.getElementById('game-over-overlay');
const hintFlash = document.getElementById('hint-flash');
const carefulToast = document.getElementById('careful-toast');
const levelStrip = document.getElementById('level-strip');
const nextLevelBtn = document.getElementById('next-level-btn');
const playAgainBtn = document.getElementById('play-again-btn');
const startBtn = document.getElementById('start-btn');
const completeTitle = document.getElementById('complete-title');
const completeStars = document.getElementById('complete-stars');
const statTime = document.getElementById('stat-time');
const statScore = document.getElementById('stat-score');
const statMistakes = document.getElementById('stat-mistakes');
const statHints = document.getElementById('stat-hints');
const finalStars = document.getElementById('final-stars');
const finalTime = document.getElementById('final-time');
const finalScore = document.getElementById('final-score');
const finalStarsCount = document.getElementById('final-stars-count');

function getLayout() {
  return { leftPanel, rightPanel };
}

function initCanvas() {
  canvas = document.getElementById('game-canvas');
  dpr = 1; // force 1 for consistent pixel rendering
  resize();
  window.addEventListener('resize', resize);
  ctx = canvas.getContext('2d');
  // Smooth canvas
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
}

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  // Layout: two panels side by side with small gap, fill height
  const gap = Math.max(8, w * 0.015);
  const panelH = h - 60; // leave room for HUD top bar
  const panelW = (w - gap) / 2;
  leftPanel = { x: 0, y: 48, w: panelW, h: panelH };
  rightPanel = { x: panelW + gap, y: 48, w: panelW, h: panelH };
  // Recreate offscreens
  offscreenLeft = new OffscreenCanvas(panelW * dpr, panelH * dpr);
  offscreenRight = new OffscreenCanvas(panelW * dpr, panelH * dpr);
}

function startGame(newSeeds = true) {
  if (newSeeds) sceneSeed = Date.now() ^ 0xCAFEBABE;
  currentLevel = 0;
  loadLevel(currentLevel);
  state = 'playing';
  startOverlay.classList.add('hidden');
  levelCompleteOverlay.classList.add('hidden');
  gameOverOverlay.classList.add('hidden');
  buildLevelStrip();
}

function loadLevel(idx) {
  const scene = SCENES[idx];
  const levelSeed = sceneSeed + idx * 10007 + 1;
  const slots = pickDifferences(scene.slots, scene.diffCount, levelSeed);
  chosenSlots = slots;
  const { left, right } = buildDiffMaps(slots);
  diffsLeft = left;
  diffsRight = right;
  foundIds.clear();

  hud = new HUD(canvas);
  hud.reset(scene.diffCount, scene.diffCount);
  // Preserve total score across levels
  const prevScore = hud ? hud.score : 0;
  // Actually we need persistent score; use module variable
  const totalScore = (window.__game && window.__game.totalScore) || 0;
  const totalTime = (window.__game && window.__game.totalTime) || 0;
  const totalStars = (window.__game && window.__game.totalStars) || 0;
  hud.score = totalScore;
  hud.timeStart = performance.now() - totalTime * 1000;

  markers = new Markers();
  audio = audio || new Audio();

  renderPanels();
}

function renderPanels() {
  const scene = SCENES[currentLevel];
  const seed = sceneSeed + currentLevel * 10007 + 1;
  // Left
  const olctx = offscreenLeft.getContext('2d');
  olctx.scale(dpr, dpr);
  scene.draw(olctx, leftPanel.w, leftPanel.h, diffsLeft, seed);
  olctx.setTransform(1, 0, 0, 1, 0, 0);
  // Right
  const orctx = offscreenRight.getContext('2d');
  orctx.scale(dpr, dpr);
  scene.draw(orctx, rightPanel.w, rightPanel.h, diffsRight, seed);
  orctx.setTransform(1, 0, 0, 1, 0, 0);
}

function handlePress({ panel, nx, ny, sx, sy }) {
  if (state !== 'playing') return;
  if (hud.isLocked()) return;
  if (panel < 0) return;

  const hit = hitTest(chosenSlots, foundIds, nx, ny);
  if (hit) {
    foundIds.add(hit.id);
    hud.addFound();
    hud.addScore(100 + Math.max(0, 50 - Math.floor(hud.timeElapsed / 5)));
    audio.playFound();
    markers.addFound(nx, ny, performance.now());
    // sparkles at screen pos
    markers.spawnSparkles(nx, ny, sx, sy);
    // check complete
    if (foundIds.size === chosenSlots.length) {
      setTimeout(() => onLevelComplete(), 300);
    }
  } else {
    hud.addMistake();
    hud.addScore(-25);
    audio.playWrong();
    markers.addWrong(nx, ny, panel, performance.now());
  }
}

function onHint() {
  if (state !== 'playing' || hud.hintsLeft <= 0) return;
  const unfound = chosenSlots.filter(s => !foundIds.has(s.id));
  if (unfound.length === 0) return;
  // Deterministic pick: first unfound by slot order
  const hintSlot = unfound[0];
  hud.useHint();
  hud.addScore(-50);
  audio.playHint();
  markers.triggerHint(hintSlot, performance.now());
  // Visual flash on body
  hintFlash.style.setProperty('--hx', `${hintSlot.x * 100}%`);
  hintFlash.style.setProperty('--hy', `${hintSlot.y * 100}%`);
  hintFlash.classList.add('active');
  setTimeout(() => hintFlash.classList.remove('active'), 2000);
}

function onLevelComplete() {
  const scene = SCENES[currentLevel];
  const stars = calcStars();
  // Persist totals
  if (!window.__game) window.__game = {};
  window.__game.totalScore = hud.score;
  window.__game.totalTime = hud.timeElapsed;
  window.__game.totalStars = (window.__game.totalStars || 0) + stars;

  state = 'levelComplete';
  completeTitle.textContent = scene.name;
  statTime.textContent = hud.formatTime(hud.timeElapsed);
  statScore.textContent = hud.score.toLocaleString();
  statMistakes.textContent = hud.mistakes;
  statHints.textContent = 3 - hud.hintsLeft;
  completeStars.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const s = document.createElement('span');
    s.className = 'star' + (i < stars ? ' filled' : '');
    s.textContent = '★';
    completeStars.appendChild(s);
  }
  nextLevelBtn.textContent = currentLevel < 3 ? 'Next Level' : 'Finish';
  levelCompleteOverlay.classList.remove('hidden');
  buildLevelStrip();
}

function calcStars() {
  // Time bonus, mistakes penalty, hints penalty
  let stars = 1;
  if (hud.timeElapsed < 120) stars++;
  if (hud.mistakes <= 1 && hud.hintsLeft >= 2) stars++;
  return Math.min(3, stars);
}

function goNext() {
  if (currentLevel < 3) {
    currentLevel++;
    loadLevel(currentLevel);
    state = 'playing';
    levelCompleteOverlay.classList.add('hidden');
  } else {
    onGameOver();
  }
}

function onGameOver() {
  state = 'gameOver';
  levelCompleteOverlay.classList.add('hidden');
  finalStars.innerHTML = '';
  const totalStars = window.__game ? window.__game.totalStars : 0;
  for (let i = 0; i < 3; i++) {
    const s = document.createElement('span');
    s.className = 'star' + (i < totalStars ? ' filled' : '');
    s.textContent = '★';
    finalStars.appendChild(s);
  }
  finalTime.textContent = hud.formatTime(window.__game ? window.__game.totalTime : 0);
  finalScore.textContent = (window.__game ? window.__game.totalScore : 0).toLocaleString();
  finalStarsCount.textContent = totalStars + ' / 12';
  gameOverOverlay.classList.remove('hidden');
  buildLevelStrip();
}

function playAgain() {
  window.__game = { totalScore: 0, totalTime: 0, totalStars: 0 };
  startGame(true);
}

function buildLevelStrip() {
  levelStrip.innerHTML = '';
  SCENES.forEach((scene, i) => {
    const btn = document.createElement('button');
    btn.className = 'level-btn';
    btn.textContent = i + 1;
    if (i === currentLevel) btn.classList.add('active');
    if (i < currentLevel || (state === 'gameOver' && i <= currentLevel)) btn.classList.add('complete');
    if (i > currentLevel && state !== 'gameOver') btn.disabled = true;
    btn.addEventListener('click', () => {
      if (i <= currentLevel || state === 'gameOver') {
        currentLevel = i;
        loadLevel(currentLevel);
        state = 'playing';
        levelCompleteOverlay.classList.add('hidden');
        gameOverOverlay.classList.add('hidden');
      }
    });
    levelStrip.appendChild(btn);
  });
}

function onKey(e) {
  if (e.key === 'h' || e.key === 'H') { onHint(); return; }
  if (e.key === 'r' || e.key === 'R') {
    if (state === 'playing') { loadLevel(currentLevel); return; }
  }
  if (e.key === 'n' || e.key === 'N') {
    if (state === 'levelComplete') { goNext(); return; }
  }
  if (e.key === 'm' || e.key === 'M') {
    const on = audio.toggle();
    console.log('Sound:', on ? 'ON' : 'OFF');
    return;
  }
  // Crosshair movement
  if (state === 'playing') {
    const step = 0.018;
    if (e.key === 'ArrowLeft') { crosshair.nx = Math.max(0, crosshair.nx - step); crosshair.visible = true; }
    if (e.key === 'ArrowRight') { crosshair.nx = Math.min(1, crosshair.nx + step); crosshair.visible = true; }
    if (e.key === 'ArrowUp') { crosshair.ny = Math.max(0, crosshair.ny - step); crosshair.visible = true; }
    if (e.key === 'ArrowDown') { crosshair.ny = Math.min(1, crosshair.ny + step); crosshair.visible = true; }
    if (e.key === 'Enter' || e.key === ' ') {
      // Mark at crosshair on LEFT panel
      handlePress({ panel: 0, nx: crosshair.nx, ny: crosshair.ny, sx: leftPanel.x + crosshair.nx * leftPanel.w, sy: leftPanel.y + crosshair.ny * leftPanel.h });
      crosshair.visible = false;
    }
  }
}

// Shot mode support for screenshots
function applyShotParams(urlParams) {
  shotMode = urlParams.get('shot');
  if (!shotMode) return false;
  if (!SHOT_CONFIG[shotMode]) return false;

  // Find the scene index
  currentLevel = SCENES.findIndex(s => s.id === shotMode);
  const shot = SHOT_CONFIG[shotMode];
  const scene = SCENES[currentLevel];

  sceneSeed = 42 + currentLevel * 1000; // fixed seeds for shots
  loadLevel(currentLevel);

  // Fast-forward: pre-mark some differences
  const toFind = shot.found;
  for (let i = 0; i < toFind && i < chosenSlots.length; i++) {
    foundIds.add(chosenSlots[i].id);
  }
  hud.found = toFind;
  hud.score = shot.score;
  hud.timeElapsed = shot.time;
  hud.timeStart = performance.now() - shot.time * 1000;
  hud.hintsLeft = 3 - (shot.hintUsed || 0);
  hud.mistakes = shotMode === 'market' ? 1 : 0;
  if (shotMode === 'market') hud.consecMistakes = 1;
  // Trigger hint pulse for village
  if (shotMode === 'village' && chosenSlots.length > toFind) {
    markers.triggerHint(chosenSlots[toFind], performance.now() - 800);
  }
  // Add found markers for visual
  for (let i = 0; i < toFind; i++) {
    const s = chosenSlots[i];
    markers.addFound(s.x, s.y, performance.now() - 5000 + i * 2000);
  }
  // Wrong X for market
  if (shotMode === 'market' && chosenSlots.length > toFind) {
    const s = chosenSlots[toFind];
    markers.addWrong(s.x + 0.02, s.y + 0.02, 1, performance.now() - 1200);
  }
  // Sparkle on newest for festival
  if (shotMode === 'festival' && toFind > 0) {
    const s = chosenSlots[toFind - 1];
    const px = rightPanel.x + s.x * rightPanel.w;
    const py = rightPanel.y + s.y * rightPanel.h;
    markers.spawnSparkles(s.x, s.y, px, py);
  }

  state = 'shot';
  startOverlay.classList.add('hidden');
  levelCompleteOverlay.classList.add('hidden');
  gameOverOverlay.classList.add('hidden');
  buildLevelStrip();
  return true;
}

function loop(now) {
  if (state === 'shot') {
    // Frozen time for screenshots
    drawFrame(now, true);
    requestAnimationFrame(loop);
    return;
  }
  if (state === 'playing') {
    hud.tick(now);
    markers.update(now);
  }
  drawFrame(now, false);
  lastFrame = now;
  requestAnimationFrame(loop);
}

function drawFrame(now, frozen = false) {
  // Clear
  ctx.fillStyle = '#0a0f1a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw offscreen panels
  ctx.drawImage(offscreenLeft, 0, 0, leftPanel.w * dpr, leftPanel.h * dpr,
    leftPanel.x * dpr, leftPanel.y * dpr, leftPanel.w * dpr, leftPanel.h * dpr);
  ctx.drawImage(offscreenRight, 0, 0, rightPanel.w * dpr, rightPanel.h * dpr,
    rightPanel.x * dpr, rightPanel.y * dpr, rightPanel.w * dpr, rightPanel.h * dpr);

  // Magnifier ring on hover (left panel)
  if (crosshair.visible && state === 'playing') {
    const mx = leftPanel.x + crosshair.nx * leftPanel.w;
    const my = leftPanel.y + crosshair.ny * leftPanel.h;
    const mr = Math.max(28, leftPanel.w * 0.085);
    ctx.save();
    ctx.strokeStyle = 'rgba(100,200,255,0.7)';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = '#6bcbff';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(mx * dpr, my * dpr, mr * dpr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(100,200,255,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(mx * dpr, my * dpr, mr * 1.35 * dpr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Markers (rings, X, hints, sparkles) on top of both panels
  if (markers) markers.draw(ctx, leftPanel, rightPanel, now, foundIds);

  // HUD
  if (state === 'playing' || state === 'shot') {
    const scene = SCENES[currentLevel];
    hud.draw(ctx, scene.name);
  }
}

// Debug handle for tests
window.__game = {
  getState: () => state,
  getLevel: () => currentLevel,
  getFound: () => foundIds.size,
  getTotal: () => chosenSlots.length,
  getHUD: () => hud,
  getMarkers: () => markers,
  getLayout: getLayout,
  clickDiff: (idx) => {
    if (idx >= 0 && idx < chosenSlots.length) {
      const s = chosenSlots[idx];
      handlePress({ panel: 0, nx: s.x, ny: s.y, sx: leftPanel.x + s.x * leftPanel.w, sy: leftPanel.y + s.y * leftPanel.h });
    }
  },
};

function init() {
  initCanvas();
  const urlParams = new URLSearchParams(window.location.search);
  if (applyShotParams(urlParams)) {
    // In shot mode, don't attach normal input
  } else {
    attachInput(canvas, getLayout, { onHover: () => {}, onPress: handlePress, onKey });
    startBtn.addEventListener('click', () => startGame(true));
    nextLevelBtn.addEventListener('click', goNext);
    playAgainBtn.addEventListener('click', playAgain);
    // Add keyboard handler for global keys (h, r, n, m)
    window.addEventListener('keydown', (e) => {
      if (state === 'start' && (e.key === 'Enter' || e.key === ' ')) {
        startGame(true);
      }
    });
  }
  requestAnimationFrame(loop);
}

document.addEventListener('DOMContentLoaded', init);
