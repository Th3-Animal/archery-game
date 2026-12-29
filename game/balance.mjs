// Balance bot: node balance.mjs [seeds=100] [ascension=0]
import { createState, startRiseRun, update, beginDraw, release, setAim, pickRelic, maxPower, chargeTime } from "./sim.js";
import { BOW, GROUND, GRAVITY, MIN_POWER, AIM_MIN, AIM_MAX } from "./config.js";
import { STARTER_RELICS } from "./meta.js";
import { makeRng } from "./rng.js";

function bestAim(s) {
  const power = maxPower(s);
  let best = null;
  for (let k = 0; k <= 40; k++) {
    const ang = AIM_MIN + ((AIM_MAX - AIM_MIN) * k) / 40;
    let x = BOW.x, y = BOW.y, vx = Math.cos(ang) * power, vy = Math.sin(ang) * power;
    for (let t = 0; t < 3; t += 1 / 60) {
      vy += GRAVITY / 60; x += vx / 60; y += vy / 60;
      if (y > GROUND) break;
      for (const f of s.foes) {
        const fx = f.x + f.vx * t;
        const d = Math.hypot(x - fx, y - f.y) - f.r;
        if (!best || d < best.d) best = { d, ang };
      }
    }
  }
  return best?.ang;
}

export function playBot(seed, ascension = 0, skill = 0.6) {
  const s = createState();
  startRiseRun(s, seed, { unlocked: STARTER_RELICS, ascension });
  const pick = makeRng(`bot${seed}`);
  let cool = 0;
  for (let i = 0; i < 60 * 60 * 40 && s.phase !== "over" && s.phase !== "won"; i++) {
    if (s.phase === "relic") { if (!s.offer.length) break; pickRelic(s, s.offer[Math.floor(pick() * s.offer.length)]); continue; }
    cool -= 1 / 60;
    if (cool <= 0 && s.foes.length) {
      const a = bestAim(s);
      if (a !== undefined) {
        setAim(s, a + (pick() - 0.5) * (1 - skill) * 0.2);
        beginDraw(s);
        s.charge = 1;
        release(s);
        cool = chargeTime(s) * 0.9;
      }
    }
    update(s, 1 / 60);
  }
  return { cause: s.cause, relics: s.run.relics.length, wave: s.wave, won: s.phase === "won", seconds: Math.round(s.t) };
}

if (process.argv[1]?.endsWith("balance.mjs")) {
  const n = Number(process.argv[2] ?? 100);
  const asc = Number(process.argv[3] ?? 0);
  const waves = [];
  let wins = 0, secs = 0;
  for (let i = 0; i < n; i++) {
    const r = playBot(`bal${i}`, asc);
    waves.push(r.wave);
    secs += r.seconds;
    if (r.won) wins++;
  }
  waves.sort((a, b) => a - b);
  console.log({ n, asc, wins, medianWave: waves[Math.floor(n / 2)], minWave: waves[0], maxWave: waves[n - 1], avgSeconds: Math.round(secs / n) });
}
