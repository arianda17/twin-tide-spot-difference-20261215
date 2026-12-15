// Audio manager: procedural WebAudio only.
export class Audio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = true;
    this._ensure();
  }

  _ensure() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.55;
      this.master.connect(this.ctx.destination);
    } catch (e) {
      this.enabled = false;
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.master) this.master.gain.value = this.enabled ? 0.55 : 0;
    return this.enabled;
  }

  _tone(freq, dur, type = 'sine', gain = 0.3, attack = 0.005, decay = 0.05) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gain, now + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  }

  playFound() {
    // chime arpeggio
    [659.25, 783.99, 987.77, 1318.51].forEach((f, i) => {
      setTimeout(() => this._tone(f, 0.28, 'sine', 0.22, 0.005, 0.12), i * 70);
    });
  }

  playWrong() {
    this._tone(160, 0.22, 'sawtooth', 0.25, 0.002, 0.05);
    setTimeout(() => this._tone(120, 0.26, 'sawtooth', 0.2, 0.002, 0.05), 90);
  }

  playHint() {
    this._tone(1046.5, 0.18, 'sine', 0.18, 0.005, 0.06);
    setTimeout(() => this._tone(1318.5, 0.22, 'sine', 0.16, 0.005, 0.08), 60);
    setTimeout(() => this._tone(1567.98, 0.26, 'sine', 0.14, 0.005, 0.10), 120);
  }

  playLevelComplete() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      setTimeout(() => this._tone(f, 0.32, 'triangle', 0.25, 0.008, 0.12), i * 110);
    });
  }

  playSparkle() {
    this._tone(1760, 0.12, 'sine', 0.12, 0.002, 0.04);
  }

  playClick() {
    this._tone(440, 0.06, 'sine', 0.1, 0.002, 0.02);
  }
}
