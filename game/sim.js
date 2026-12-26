// Pure game logic: no DOM, no canvas. Rendering and input live elsewhere.
import { W, GROUND, GRAVITY, BOW, MIN_POWER, AIM_MIN, AIM_MAX, ARROWS, FOES, UPGRADES, START_LIVES } from "./config.js";

export function createState(rng = Math.random) {
  return {
    rng, phase: "menu", wave: 0, score: 0, gold: 0, lives: START_LIVES,
    up: { power: 0, rate: 0, tower: 0 },
    ammo: { normal: Infinity, ember: 0, frost: 0 }, selected: "normal",
    arrows: [], foes: [], parts: [], toSpawn: 0, spawnT: 0,
    aim: -0.35, charge: 0, drawing: false, t: 0, bonus: 0, events: [],
  };
}

export function startRun(s) {
  Object.assign(s, createState(s.rng), { phase: "play" });
  startWave(s);
}

export function startWave(s) {
  s.wave++;
  s.toSpawn = 4 + s.wave * 2;
  s.spawnT = 1;
  s.phase = "play";
  s.events.push({ type: "wave" });
}

export const maxPower = (s) => 820 + 60 * s.up.power;
export const chargeTime = (s) => 1.1 * Math.pow(0.88, s.up.rate);
export const upgradeCost = (key, level) => Math.round(UPGRADES[key].base * Math.pow(UPGRADES[key].growth, level));

export function pickFoeType(s) {
  const r = s.rng();
  if (s.wave >= 3 && r < 0.25) return "swift";
  if (s.wave >= 2 && r < 0.45) return "brute";
  return "wisp";
}

function spawn(s) {
  const type = pickFoeType(s);
  const d = FOES[type];
  s.foes.push({
    type, x: W + 30, y: 90 + s.rng() * 230, r: d.r, hp: d.hp, ph: s.rng() * 6.28,
    vx: -(d.speed + s.wave * 4), slow: 0,
  });
}

export function setAim(s, angle) {
  s.aim = Math.max(AIM_MIN, Math.min(AIM_MAX, angle));
}

export function beginDraw(s) {
  if (s.phase === "play") s.drawing = true;
}

export function selectArrow(s, type) {
  if (ARROWS[type] && (type === "normal" || s.ammo[type] > 0)) s.selected = type;
}

export function release(s) {
  if (!s.drawing || s.phase !== "play") return false;
  s.drawing = false;
  const power = MIN_POWER + s.charge * (maxPower(s) - MIN_POWER);
  const type = s.selected;
  s.arrows.push({ x: BOW.x, y: BOW.y, vx: Math.cos(s.aim) * power, vy: Math.sin(s.aim) * power, type, done: false });
  if (type !== "normal" && --s.ammo[type] <= 0) s.selected = "normal";
  s.charge = 0;
  s.events.push({ type: "shoot" });
  return true;
}

function burst(s, x, y, color) {
  for (let i = 0; i < 12; i++) {
    const a = s.rng() * 6.28, v = 60 + s.rng() * 140;
    s.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.5, color });
  }
}

function damage(s, f, amount) {
  if (f.dead) return;
  f.hp -= amount;
  if (f.hp <= 0) {
    const d = FOES[f.type];
    f.dead = true;
    s.score += d.pts;
    s.gold += d.gold;
    burst(s, f.x, f.y, "#22c55e");
    s.events.push({ type: "kill" });
  } else {
    burst(s, f.x, f.y, "#fff");
    s.events.push({ type: "hit" });
  }
}

function impact(s, a, foe) {
  const kind = ARROWS[a.type];
  if (foe) {
    damage(s, foe, 1);
    if (kind.slow) foe.slow = kind.slow;
  }
  if (kind.blast) {
    for (const f of s.foes) {
      if (f !== foe && Math.hypot(f.x - a.x, f.y - a.y) < kind.blast + f.r) damage(s, f, 1);
    }
    burst(s, a.x, a.y, "#f59e0b");
  }
  a.done = true;
}

export function update(s, dt) {
  if (s.phase !== "play") return;
  s.t += dt;
  if (s.drawing) s.charge = Math.min(1, s.charge + dt / chargeTime(s));

  if (s.toSpawn > 0 && (s.spawnT -= dt) <= 0) {
    spawn(s);
    s.toSpawn--;
    s.spawnT = Math.max(0.5, 1.6 - s.wave * 0.08);
  }

  for (const a of s.arrows) {
    a.vy += GRAVITY * dt;
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    const foe = s.foes.find((f) => !f.dead && Math.hypot(a.x - f.x, a.y - f.y) < f.r + 4);
    if (foe) impact(s, a, foe);
    else if (a.y > GROUND) impact(s, a, null);
    else if (a.x > W + 40 || a.x < -40) a.done = true;
  }
  s.arrows = s.arrows.filter((a) => !a.done);

  for (const f of s.foes) {
    if (f.dead) continue;
    f.slow = Math.max(0, f.slow - dt);
    f.x += f.vx * (f.slow > 0 ? 0.5 : 1) * dt;
    f.y += Math.sin(s.t * 2 + f.ph) * 30 * dt;
    if (f.x < BOW.x + 20) {
      f.dead = true;
      s.lives--;
      burst(s, f.x, f.y, "#dc2626");
      s.events.push({ type: "leak" });
    }
  }
  s.foes = s.foes.filter((f) => !f.dead);

  for (const p of s.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
  s.parts = s.parts.filter((p) => p.life > 0);

  if (s.lives <= 0) {
    s.phase = "over";
    s.drawing = false;
    s.events.push({ type: "over" });
  } else if (s.toSpawn === 0 && s.foes.length === 0) {
    s.bonus = 20 + s.wave * 5;
    s.gold += s.bonus;
    s.drawing = false;
    s.charge = 0;
    s.phase = "shop";
    s.events.push({ type: "cleared" });
  }
}

export function buyUpgrade(s, key) {
  const u = UPGRADES[key];
  const lvl = s.up[key];
  const cost = upgradeCost(key, lvl);
  if (s.phase !== "shop" || lvl >= u.max || s.gold < cost) return false;
  s.gold -= cost;
  s.up[key]++;
  if (key === "tower") s.lives++;
  return true;
}

export function buyAmmo(s, type) {
  const a = ARROWS[type];
  if (s.phase !== "shop" || !a.packCost || s.gold < a.packCost) return false;
  s.gold -= a.packCost;
  s.ammo[type] += a.packSize;
  return true;
}

export function nextWave(s) {
  if (s.phase === "shop") startWave(s);
}
