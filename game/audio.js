// Tiny WebAudio synth: original sounds, no audio files. Starts only after a user gesture.
let ac = null;
let muted = false;

export function unlock() {
  if (ac) { if (ac.state === "suspended") ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (AC) ac = new AC();
}

export const setMuted = (m) => { muted = m; };
export const isMuted = () => muted;

function tone(freq, dur, type = "square", vol = 0.05, slide = 0) {
  if (!ac || muted) return;
  const t = ac.currentTime;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.linearRampToValueAtTime(freq + slide, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + dur);
}

const SOUNDS = {
  shoot: () => tone(520, 0.12, "triangle", 0.06, -280),
  hit: () => tone(220, 0.08, "square"),
  kill: () => { tone(660, 0.1, "square"); tone(880, 0.12, "square", 0.04); },
  leak: () => tone(110, 0.3, "sawtooth", 0.07, -50),
  cleared: () => { tone(523, 0.12); setTimeout(() => tone(784, 0.2), 120); },
  won: () => { tone(523, 0.15); setTimeout(() => tone(659, 0.15), 150); setTimeout(() => tone(988, 0.35), 300); },
  over: () => tone(150, 0.6, "sawtooth", 0.07, -100),
};

export const play = (type) => SOUNDS[type]?.();
