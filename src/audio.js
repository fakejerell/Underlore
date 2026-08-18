// Procedural Web Audio sound effects — zero external assets, fully offline
export class AudioManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.master = 0.22;
  }
  
  ensureContext() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  
  tone(freq, duration, type = 'sine', gain = 0.3, slide = 0) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), now + duration);
    amp.gain.setValueAtTime(gain * this.master, now);
    amp.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(amp).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }
  
  noise(duration = 0.12, gain = 0.25) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    const samples = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, samples, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < samples; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / samples);
    const src = ctx.createBufferSource();
    const amp = ctx.createGain();
    amp.gain.value = gain * this.master;
    src.buffer = buffer;
    src.connect(amp).connect(ctx.destination);
    src.start();
  }
  
  footstep() {
    this.tone(65, 0.05, 'triangle', 0.1, -15);
  }
  
  hit() {
    this.noise(0.08, 0.35);
    this.tone(120, 0.09, 'square', 0.18, -70);
  }
  
  miss() {
    this.tone(340, 0.08, 'sine', 0.12, 80);
  }
  
  pickup() {
    this.tone(440, 0.08, 'sine', 0.16, 220);
    setTimeout(() => this.tone(660, 0.12, 'sine', 0.12, 220), 60);
  }
  
  heal() {
    [330, 440, 550, 660].forEach((f, i) => setTimeout(() => this.tone(f, 0.2, 'sine', 0.12), i * 55));
  }
  
  descend() {
    [300, 240, 180, 120].forEach((f, i) => setTimeout(() => this.tone(f, 0.28, 'triangle', 0.14), i * 80));
  }
  
  death() {
    this.tone(180, 0.8, 'sawtooth', 0.2, -150);
  }
  
  victory() {
    [261, 329, 392, 523].forEach((f, i) => setTimeout(() => this.tone(f, 0.45, 'sine', 0.16), i * 100));
  }
}
