// audio.js — fully synthesized sound (WebAudio, no files, no network).
// Gentle music-box arpeggios per chapter, chimes for finds, a soft thud
// for mistakes. Audio starts on the first user gesture, per browser rules.

const SCALES = [
  [523.25, 587.33, 659.25, 783.99, 880.0],   // conservatory — C major pentatonic
  [440.0, 523.25, 587.33, 659.25, 783.99],   // harbour — A minor warmth
  [587.33, 659.25, 739.99, 880.0, 987.77],   // alpine — bright D
  [392.0, 466.16, 523.25, 622.25, 698.46],   // oasis — G minor colour
  [349.23, 440.0, 523.25, 659.25, 783.99],   // observatory — F major dream
];

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.level = 0;
    this.ambientTimer = null;
    this.step = 0;
  }

  /** Create/resume the context. Must be called from a user gesture. */
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      // A soft feedback delay gives the music-box its gallery reverb.
      this.delay = this.ctx.createDelay(1);
      this.delay.delayTime.value = 0.34;
      const fb = this.ctx.createGain(); fb.gain.value = 0.32;
      const wet = this.ctx.createGain(); wet.gain.value = 0.22;
      this.delay.connect(fb); fb.connect(this.delay);
      this.delay.connect(wet); wet.connect(this.master);
      this.master.connect(this.ctx.destination);
      this.startAmbient();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.5;
  }

  setLevel(i) { this.level = i; }

  tone(freq, { type = 'sine', dur = 0.5, vol = 0.16, when = 0, slide = 0 } = {}) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    gain.connect(this.delay);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  /** Music-box ambient: a slow, sparse arpeggio that follows the chapter. */
  startAmbient() {
    const pattern = [0, 2, 4, 3, 1, 2, 0, 3, 4, 2, 1, 3];
    const tick = () => {
      if (!this.muted) {
        const scale = SCALES[this.level % SCALES.length];
        const idx = pattern[this.step % pattern.length];
        this.tone(scale[idx] * 2, { type: 'sine', dur: 1.6, vol: 0.045 });
        if (this.step % 4 === 0) this.tone(scale[0] / 2, { type: 'triangle', dur: 2.6, vol: 0.05 });
        this.step++;
      }
      this.ambientTimer = setTimeout(tick, 1350);
    };
    tick();
  }

  found(combo = 1) {
    const scale = SCALES[this.level % SCALES.length];
    const base = scale[Math.min(combo, 4)] * 2;
    this.tone(base, { dur: 0.7, vol: 0.2 });
    this.tone(base * 1.5, { dur: 0.9, vol: 0.14, when: 0.07 });
    this.tone(base * 2, { dur: 1.1, vol: 0.1, when: 0.14 });
  }

  wrong() {
    this.tone(196, { type: 'triangle', dur: 0.28, vol: 0.16, slide: -70 });
    this.tone(147, { type: 'sine', dur: 0.34, vol: 0.12, when: 0.05, slide: -40 });
  }

  hint() {
    this.tone(1174.66, { dur: 0.8, vol: 0.1 });
    this.tone(1567.98, { dur: 1.0, vol: 0.08, when: 0.12 });
  }

  click() { this.tone(880, { dur: 0.12, vol: 0.06 }); }

  fanfare(final = false) {
    const scale = SCALES[this.level % SCALES.length];
    const notes = final ? [0, 1, 2, 3, 4, 3, 4] : [0, 2, 4, 3, 4];
    notes.forEach((n, i) => {
      this.tone(scale[n] * 2, { dur: 1.0, vol: 0.16, when: i * 0.13 });
      this.tone(scale[n], { type: 'triangle', dur: 1.0, vol: 0.08, when: i * 0.13 });
    });
    if (final) this.tone(scale[0] * 4, { dur: 1.8, vol: 0.12, when: notes.length * 0.13 });
  }
}
