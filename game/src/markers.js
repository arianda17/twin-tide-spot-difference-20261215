// Markers: glowing rings on both panels, wrong X ripples, sparkle bursts, hint halo.
export class Markers {
  constructor() {
    this.foundMarks = []; // {x, y, t, r}
    this.wrongX = []; // {x, y, t, panel}
    this.sparkles = []; // {x, y, vx, vy, life, maxLife, col}
    this.hintPulse = null; // {slot, tStart}
  }

  addFound(nx, ny, now) {
    this.foundMarks.push({ x: nx, y: ny, t: now });
    // sparkle burst handled by caller with particle positions
  }

  addWrong(nx, ny, panel, now) {
    this.wrongX.push({ x: nx, y: ny, panel, t: now });
  }

  triggerHint(slot, now) {
    this.hintPulse = { slot, tStart: now };
  }

  spawnSparkles(px, py, screenX, screenY) {
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 1.2 + Math.random() * 3.2;
      this.sparkles.push({
        x: screenX,
        y: screenY,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 1.2,
        life: 0,
        maxLife: 420 + Math.random() * 300,
        col: ['#ffd700', '#fff3b0', '#7dffb2', '#6bcbff'][Math.floor(Math.random() * 4)],
        size: 2 + Math.random() * 3,
      });
    }
  }

  update(now) {
    this.wrongX = this.wrongX.filter(m => now - m.t < 700);
    this.sparkles = this.sparkles.filter(p => {
      p.life += 16;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      return p.life < p.maxLife;
    });
    if (this.hintPulse && now - this.hintPulse.tStart > 2000) {
      this.hintPulse = null;
    }
  }

  draw(ctx, panelLeft, panelRight, now, foundSlots) {
    // Found rings on both panels
    for (const m of this.foundMarks) {
      const age = now - m.t;
      const pop = age < 220 ? 1 + (1 - age / 220) * 0.45 : 1;
      const alpha = age > 1600 ? Math.max(0.55, 1 - (age - 1600) / 800) : 1;
      for (const panel of [panelLeft, panelRight]) {
        const px = panel.x + m.x * panel.w;
        const py = panel.y + m.y * panel.h;
        const r = Math.max(ctx.canvas.width * 0.018, panel.w * 0.065) * pop;
        ctx.save();
        ctx.globalAlpha = alpha;
        // outer glow
        ctx.fillStyle = 'rgba(255,215,0,0.18)';
        ctx.beginPath();
        ctx.arc(px, py, r * 1.55, 0, Math.PI * 2);
        ctx.fill();
        // ring
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 4.5;
        ctx.shadowColor = '#ffd700';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#fff8d0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, r * 0.82, 0, Math.PI * 2);
        ctx.stroke();
        // check tick
        ctx.strokeStyle = '#7dffb2';
        ctx.lineWidth = 3.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        const cw = r * 0.55;
        ctx.moveTo(px - cw * 0.5, py + cw * 0.05);
        ctx.lineTo(px - cw * 0.12, py + cw * 0.38);
        ctx.lineTo(px + cw * 0.55, py - cw * 0.42);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Wrong X ripples (on clicked panel only)
    for (const m of this.wrongX) {
      const panel = m.panel === 0 ? panelLeft : panelRight;
      const px = panel.x + m.x * panel.w;
      const py = panel.y + m.y * panel.h;
      const age = now - m.t;
      const progress = Math.min(1, age / 700);
      // In frozen shot mode update() never runs, so keep the X visible instead of fading to nothing.
      const alpha = age < 700 ? 1 - progress : Math.max(0.4, 1 - (age - 700) / 4000);
      const r = Math.max(14, panel.w * 0.03) * (1 + progress * 1.4);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#ff4757';
      ctx.lineWidth = 3.5;
      ctx.shadowColor = '#ff4757';
      ctx.shadowBlur = 10;
      const s = r * 0.6;
      ctx.beginPath();
      ctx.moveTo(px - s, py - s);
      ctx.lineTo(px + s, py + s);
      ctx.moveTo(px + s, py - s);
      ctx.lineTo(px - s, py + s);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = alpha * 0.5;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Hint halo on unfound slot (both panels)
    if (this.hintPulse) {
      const age = now - this.hintPulse.tStart;
      const cyc = (age % 700) / 700;
      const slot = this.hintPulse.slot;
      for (const panel of [panelLeft, panelRight]) {
        const px = panel.x + slot.x * panel.w;
        const py = panel.y + slot.y * panel.h;
        const baseR = Math.max(ctx.canvas.width * 0.016, panel.w * 0.055);
        const r = baseR + cyc * baseR * 1.6;
        ctx.save();
        ctx.globalAlpha = 1 - cyc * 0.85;
        ctx.strokeStyle = '#6bcbff';
        ctx.lineWidth = 5;
        ctx.shadowColor = '#6bcbff';
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.stroke();
        // inner fill shimmer
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(107,203,255,0.16)';
        ctx.beginPath();
        ctx.arc(px, py, baseR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Sparkles (screen-space, both panels spawn separately by caller)
    for (const p of this.sparkles) {
      const a = 1 - p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = p.col;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * a + 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
