// HUD: timer, score, level, found/total, remaining counter, hints left, mistakes, progress dots.
export class HUD {
  constructor(canvas) {
    this.canvas = canvas;
    this.level = 0;
    this.totalLevels = 4;
    this.found = 0;
    this.total = 0;
    this.timeStart = 0;
    this.timeElapsed = 0;
    this.score = 0;
    this.hintsLeft = 3;
    this.mistakes = 0;
    this.consecMistakes = 0;
    this.mistakeLockUntil = 0;
    this.showCareful = false;
    this.carefulUntil = 0;
  }

  reset(level, total) {
    this.level = level;
    this.total = total;
    this.found = 0;
    this.timeStart = performance.now();
    this.timeElapsed = 0;
    this.hintsLeft = 3;
    this.mistakes = 0;
    this.consecMistakes = 0;
    this.mistakeLockUntil = 0;
  }

  tick(now) {
    this.timeElapsed = Math.floor((now - this.timeStart) / 1000);
    if (this.showCareful && now > this.carefulUntil) this.showCareful = false;
  }

  addScore(pts) { this.score += pts; }
  addFound() { this.found++; this.consecMistakes = 0; }
  addMistake() { this.mistakes++; this.consecMistakes++; if (this.consecMistakes >= 3) this.lockMistake(); }
  lockMistake() {
    this.mistakeLockUntil = performance.now() + 2000;
    this.showCareful = true;
    this.carefulUntil = performance.now() + 2000;
  }
  isLocked() { return performance.now() < this.mistakeLockUntil; }
  useHint() { if (this.hintsLeft > 0) this.hintsLeft--; }
  remaining() { return this.total - this.found; }
  formatTime(s) { const m = Math.floor(s / 60); const sec = s % 60; return `${m}:${sec.toString().padStart(2, '0')}`; }

  draw(ctx, levelName) {
    const w = this.canvas.width, h = this.canvas.height;
    ctx.save();
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.textBaseline = 'top';

    // Top bar background
    const barH = 44;
    const grad = ctx.createLinearGradient(0, 0, 0, barH);
    grad.addColorStop(0, 'rgba(10,15,30,0.95)');
    grad.addColorStop(1, 'rgba(10,15,30,0.8)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, barH);
    ctx.strokeStyle = '#3a5a8c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, barH);
    ctx.lineTo(w, barH);
    ctx.stroke();

    // Level name (left)
    ctx.fillStyle = '#ffd700';
    ctx.fillText(levelName, 18, 8);

    // Timer (centre-left)
    ctx.fillStyle = '#a8c0e8';
    ctx.fillText('⏱', 18, 24);
    ctx.fillStyle = '#e8f0fe';
    ctx.fillText(this.formatTime(this.timeElapsed), 38, 24);

    // Score (centre)
    ctx.fillStyle = '#a8c0e8';
    ctx.fillText('★', w * 0.38, 8);
    ctx.fillStyle = '#ffd700';
    ctx.fillText(this.score.toLocaleString(), w * 0.38 + 18, 8);

    // Level progress dots (centre-right)
    const dotY = 12;
    const dotX = w * 0.55;
    for (let i = 0; i < this.total; i++) {
      const x = dotX + i * 18;
      ctx.fillStyle = i < this.found ? '#ffd700' : (i === this.found ? '#ffd70088' : '#3a5a8c');
      ctx.beginPath();
      ctx.arc(x, dotY, 5, 0, Math.PI * 2);
      ctx.fill();
      if (i < this.found) {
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(x, dotY, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Remaining counter big (right)
    const rem = this.remaining();
    ctx.fillStyle = '#ffd700';
    ctx.font = '800 28px system-ui, sans-serif';
    const remText = `${rem} LEFT`;
    const remW = ctx.measureText(remText).width;
    ctx.fillText(remText, w - remW - 18, 8);
    ctx.font = '700 11px system-ui, sans-serif';
    ctx.fillStyle = '#88a8d0';
    ctx.fillText('DIFFERENCES', w - remW - 18, 32);

    // Hints left (far right, under timer)
    ctx.fillStyle = '#c77dff';
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.fillText(`💡 ${this.hintsLeft}`, w - 70, 24);

    // Mistakes (small, under hints)
    if (this.mistakes > 0) {
      ctx.fillStyle = '#e63946';
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.fillText(`✕ ${this.mistakes}`, w - 65, 0);
    }

    // Careful toast drawn by main overlay
    ctx.restore();
  }

  // For shot modes: set fixed time/score
  setTimeScore(t, s) { this.timeElapsed = t; this.score = s; }
}
