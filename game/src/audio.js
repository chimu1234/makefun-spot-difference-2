// WebAudio sound: sea wash, find chime that climbs with the combo,
// naming fanfare, wrong-click thud, tide splash. All synthesized, so the
// game ships no audio files and stays fully offline.
let ctx = null;
let muted = false;
let seaNodes = null;

export function setMuted(value) {
  muted = value;
  if (seaNodes) seaNodes.gain.gain.value = muted ? 0 : 0.035;
}
export function isMuted() {
  return muted;
}

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function startSea() {
  if (seaNodes) return;
  const ac = ensure();
  if (!ac) return;
  const len = ac.sampleRate * 2;
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.94 + white * 0.06;
    data[i] = last * 2.4;
  }
  const src = ac.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 520;
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.14;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = 190;
  lfo.connect(lfoGain).connect(filter.frequency);
  const gain = ac.createGain();
  gain.gain.value = muted ? 0 : 0.035;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
  lfo.start();
  seaNodes = { gain };
}

// Combo pitch ladder: each chained find rings a step higher.
export function findChime(combo, triple) {
  const base = 523 * Math.pow(2, Math.min(combo, 8) / 12);
  tone(base, 0.34, 'triangle', 0.2);
  tone(base * 1.5, 0.4, 'sine', 0.14, null, 0.07);
  if (triple) tone(base * 2, 0.55, 'triangle', 0.18, null, 0.15);
}
export function nameFanfare(correct) {
  if (correct) {
    tone(659, 0.22, 'triangle', 0.16);
    tone(880, 0.34, 'triangle', 0.16, null, 0.09);
  } else {
    tone(330, 0.3, 'sine', 0.12, 262);
  }
}
export function wrongThud() {
  tone(150, 0.24, 'sine', 0.22, 82);
}
export function hintBell() {
  tone(1175, 0.5, 'sine', 0.1);
  tone(1568, 0.6, 'sine', 0.07, null, 0.12);
}
export function sceneClear() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, 'triangle', 0.17, null, i * 0.13));
}
export function tickUrgent() {
  tone(988, 0.09, 'square', 0.05);
}

// Gull squawk when it snatches a difference: two descending chirps.
export function gullSquawk() {
  tone(1480, 0.09, 'square', 0.045, 900, 0);
  tone(1180, 0.13, 'square', 0.045, 760, 0.11);
}
