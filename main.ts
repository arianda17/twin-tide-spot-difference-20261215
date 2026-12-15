// Twin Tide — build script.
// Copies the static game folder and screenshots into the output directory
// (MAKEFUN_OUTPUT_DIR or /output) and writes dossier.json using the vendored
// make.fun library. Run with Node 22: `MAKEFUN_OUTPUT_DIR=out node main.ts`.
import { cpSync, existsSync, mkdirSync, writeFileSync, lstatSync, readdirSync, openSync, readSync, closeSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES } from './vendor/makefun-game.ts';

// Resolve the directory containing this file (the repo root).
const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
console.log(`twin-tide build: ${repoDir} -> ${outputDir}`);

// Ensure the output tree exists before copying.
mkdirSync(outputDir, { recursive: true });

// Copy the playable game and the screenshot set verbatim.
cpSync(join(repoDir, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoDir, 'screenshots'))) {
  cpSync(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The scorer's caps, mirrored so a local run refuses exactly what the scorer refuses.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  console.log('dossier written to', join(outputDir, 'dossier.json'));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(explainRefusal(outputDir, err));
  process.exitCode = 1;
}

// ---- refusal explanation (same shape as the starter's diagnostics, rewritten) ----
function explainRefusal(dir, err) {
  const reasons = collectRefusals(dir);
  if (reasons.length === 0) return `build failed: ${err.message}`;
  const headline = `build stopped: dossier refused (${reasons.length} ${reasons.length === 1 ? 'reason' : 'reasons'})`;
  const body = reasons.map(line => `  - ${line}`).join('\n');
  return `${headline}\n${body}\n(first refusal from the library: ${err.message})`;
}

function collectRefusals(dir) {
  const out = [];
  const num = (v) => v.toLocaleString('en-US');
  const isDir = (p) => { try { return lstatSync(p).isDirectory(); } catch { return false; } };
  const list = (p, label) => {
    try { return readdirSync(p, { withFileTypes: true }); }
    catch { out.push(`cannot read ${label}`); return []; }
  };

  const gameDir = join(dir, 'game');
  const maxPath = caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES;
  if (!isDir(gameDir)) {
    out.push(`game/ missing — put the static game in game/ with index.html at its root`);
  } else {
    let count = 0;
    let bytes = 0;
    const stack = [''];
    let indexBytes = -1;
    const longOnes = [];
    while (stack.length) {
      const rel = stack.pop();
      const abs = rel === '' ? gameDir : join(gameDir, rel);
      for (const e of list(abs, rel === '' ? 'game/' : `game/${rel}/`)) {
        const path = rel === '' ? e.name : `${rel}/${e.name}`;
        if (Buffer.byteLength(path) > maxPath) longOnes.push(path);
        count++;
        const st = lstatSync(join(gameDir, path));
        if (st.isDirectory()) stack.push(path);
        else if (st.isFile()) {
          bytes += st.size;
          if (path === 'index.html') indexBytes = st.size;
        } else {
          out.push(`game/${path} is not a plain file`);
        }
      }
    }
    for (const p of longOnes.slice(0, 5)) out.push(`game/${p} path too long (>${num(maxPath)} bytes)`);
    if (longOnes.length > 5) out.push(`... and ${num(longOnes.length - 5)} more paths too long`);
    if (count > caps.game_max_files) out.push(`game/ holds ${num(count)} entries (max ${num(caps.game_max_files)})`);
    if (bytes > caps.game_max_bytes) out.push(`game/ totals ${num(bytes)} bytes (max ${num(caps.game_max_bytes)})`);
    if (indexBytes < 0) out.push(`game/index.html missing`);
    else if (indexBytes > INDEX_HTML_MAX_BYTES) out.push(`game/index.html is ${num(indexBytes)} bytes (max ${num(INDEX_HTML_MAX_BYTES)})`);
  }

  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!isDir(shotsDir)) {
    out.push(`screenshots/ missing — add 3–4 JPEG/PNG captures (first by name is the cover)`);
  } else {
    const shots = list(shotsDir, 'screenshots/')
      .filter(e => e.isFile() && !e.name.startsWith('.'))
      .map(e => e.name).sort();
    if (shots.length === 0) out.push(`screenshots/ empty`);
    if (shots.length > maxShots) out.push(`screenshots/ has ${num(shots.length)} images (max ${num(maxShots)})`);
    const pngHead = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      const p = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) out.push(`screenshots/${name} has an invalid name`);
      const size = lstatSync(p).size;
      if (size > maxShotBytes) out.push(`screenshots/${name} is ${num(size)} bytes (max ${num(maxShotBytes)})`);
      const head = Buffer.alloc(8);
      const fd = openSync(p, 'r');
      try { readSync(fd, head, 0, 8, 0); } finally { closeSync(fd); }
      const isPng = head.equals(pngHead);
      const isJpg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!isPng && !isJpg) out.push(`screenshots/${name} is not PNG/JPEG`);
    }
  }
  return out;
}
