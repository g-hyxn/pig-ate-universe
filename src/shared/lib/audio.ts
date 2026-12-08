import { rand } from './math';

/** Web Audio 삑삑 효과음. AudioContext는 첫 사용자 입력 때 unlock()으로 생성. */
export const SND = {
  on: true,
  ctx: null as AudioContext | null,
  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      this.ctx = null;
    }
  },
  tone(f: number, dur: number, type: OscillatorType = 'square', vol = 0.06, f2 = 0, delay = 0) {
    if (!this.on || !this.ctx) return;
    try {
      const c = this.ctx, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(c.destination);
      o.start(t);
      o.stop(t + dur + 0.05);
    } catch { /* 소리 실패는 무시 */ }
  },
  noise(dur: number, vol = 0.2) {
    if (!this.on || !this.ctx) return;
    try {
      const c = this.ctx, n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
      const s = c.createBufferSource(), g = c.createGain();
      g.gain.value = vol;
      s.buffer = b;
      s.connect(g);
      g.connect(c.destination);
      s.start();
    } catch { /* noop */ }
  },
  /** combo 가 쌓일수록 음이 올라감 */
  lastEat: 0,
  eat(big: boolean, combo = 1) {
    const now = performance.now(); if (now - this.lastEat < 45) return; this.lastEat = now;
    const k = (big ? 0.6 : 1) * (1 + Math.min(combo - 1, 12) * 0.07);
    this.tone(rand(450, 600) * k, 0.09, 'square', 0.05, rand(900, 1200) * k);
  },
  /** 보스 공격 예고 */
  warn() { this.tone(980, 0.08, 'square', 0.05, 0); this.tone(980, 0.08, 'square', 0.05, 0, 0.14); },
  /** 보스 발사 */
  shoot() { this.tone(300, 0.18, 'sawtooth', 0.05, 120); },
  bump() { this.tone(160, 0.2, 'square', 0.08, 55); },
  clear() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.18, 'square', 0.06, 0, i * 0.11)); },
  crack() { this.noise(0.5, 0.35); this.tone(90, 0.4, 'sawtooth', 0.08, 40); },
  type() { this.tone(rand(650, 850), 0.025, 'square', 0.015); },
  siren() {
    for (let i = 0; i < 4; i++) {
      this.tone(620, 0.18, 'sawtooth', 0.04, 0, i * 0.36);
      this.tone(820, 0.18, 'sawtooth', 0.04, 0, i * 0.36 + 0.18);
    }
  },
  hurt() { this.tone(300, 0.12, 'sawtooth', 0.07, 120); this.noise(0.08, 0.15); },
  faint() { [600, 450, 300, 180].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.07, f * 0.8, i * 0.16)); },
  heart() { this.tone(70, 0.1, 'sine', 0.2, 50); this.tone(65, 0.1, 'sine', 0.15, 45, 0.16); },
  hot() { this.tone(1300, 0.35, 'sawtooth', 0.05, 250); },
  suck() { this.tone(900, 2.6, 'sine', 0.08, 30); this.tone(450, 2.6, 'triangle', 0.05, 20); },
  burp() {
    if (!this.on || !this.ctx) return;
    try {
      const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(120, t);
      o.frequency.exponentialRampToValueAtTime(55, t + 1.0);
      l.frequency.value = 28;
      lg.gain.value = 25;
      l.connect(lg);
      lg.connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.25, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      o.connect(g);
      g.connect(c.destination);
      o.start(t); l.start(t); o.stop(t + 1.2); l.stop(t + 1.2);
    } catch { /* noop */ }
  },
};
