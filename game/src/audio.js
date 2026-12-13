// Golden Hour Angler — sound: every effect is synthesised with WebAudio.
// No audio files are shipped; the lake ambience, splashes and jingles are built here.

let ctx = null;
let master = null;
let muted = false;
let ambientTimer = null;

export function initAudio() {
  if (ctx) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    startAmbience();
  } catch (e) {
    ctx = null;
  }
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.value = m ? 0 : 0.5;
}
export function isMuted() { return muted; }

function tone(freq, dur, type, vol, when, slideTo) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + (when || 0);
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol || 0.15, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, filterFreq) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq || 1200;
  const g = ctx.createGain();
  g.gain.value = vol || 0.2;
  src.connect(filter);
  filter.connect(g);
  g.connect(master);
  src.start(t0);
}

export function soundCast() { noiseBurst(0.18, 0.12, 2400); tone(520, 0.12, 'sine', 0.06, 0, 900); }
export function soundSplash() { noiseBurst(0.35, 0.28, 900); tone(220, 0.2, 'sine', 0.08, 0, 90); }
export function soundPlip() { tone(880, 0.09, 'sine', 0.18, 0, 1400); tone(1320, 0.07, 'sine', 0.1, 0.05, 1800); }
export function soundReelTick() { tone(1900 + Math.random() * 300, 0.03, 'square', 0.035); }
export function soundSnap() { noiseBurst(0.12, 0.3, 3200); tone(300, 0.25, 'sawtooth', 0.1, 0, 60); }
export function soundCoin() { tone(990, 0.09, 'sine', 0.14); tone(1320, 0.16, 'sine', 0.14, 0.08); }
export function soundCatch() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.16, i * 0.09));
  noiseBurst(0.3, 0.1, 1500);
}
export function soundBuy() { tone(660, 0.1, 'triangle', 0.14); tone(880, 0.14, 'triangle', 0.14, 0.08); }
export function soundDeny() { tone(180, 0.18, 'square', 0.08, 0, 120); }

function startAmbience() {
  if (ambientTimer) return;
  // A slow lake lap every few seconds, plus the odd distant bird.
  const lap = () => {
    if (!muted) noiseBurst(1.6, 0.035, 420);
    ambientTimer = window.setTimeout(() => {
      if (Math.random() < 0.5 && !muted) {
        tone(2400 + Math.random() * 1200, 0.12, 'sine', 0.03, 0, 1800);
        tone(2600 + Math.random() * 1000, 0.1, 'sine', 0.025, 0.16, 2000);
      }
      lap();
    }, 3400 + Math.random() * 2600);
  };
  lap();
}
