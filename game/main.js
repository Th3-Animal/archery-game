import { W, H, BOW, ARROWS, UPGRADES } from "./config.js";
import { createState, startRun, startRiseRun, pickRelic, update, beginDraw, release, setAim, selectArrow, buyUpgrade, buyAmmo, nextWave, upgradeCost } from "./sim.js";
import { render } from "./render.js";
import * as sound from "./audio.js";
import { loadBest, saveBest, loadProfile, saveProfile } from "./storage.js";
import { RELICS } from "./relics.js";
import { ACTS, actOf, waveInAct, WAVES_PER_ACT, TOTAL_WAVES } from "./run.js";
import { META_ITEMS, unlockedRelics, metaMods, buyMeta, endRun } from "./meta.js";
import { dailySeed, randomSeed } from "./rng.js";
import { createFx, trigger, step, offset } from "./fx.js";

const $ = (id) => document.getElementById(id);
const cv = $("c");
const ctx = cv.getContext("2d");
const s = createState();
const fx = createFx();
fx.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
let paused = false;
let best = loadBest();
const profile = loadProfile();
let dailyRun = false;

const ui = {
  score: $("score"), wave: $("wave"), gold: $("gold"), lives: $("lives"),
  menu: $("menu"), shop: $("shop"), start: $("start"), pause: $("pause"), mute: $("mute"),
  relic: $("relic"), relicInfo: $("relicInfo"), relicItems: $("relicItems"),
  meta: $("meta"), metaInfo: $("metaInfo"), metaItems: $("metaItems"), essence: $("essence"),
  startRise: $("startRise"), startDaily: $("startDaily"), openMeta: $("openMeta"), closeMeta: $("closeMeta"),
  waveLabel: $("waveLabel"), goldLabel: $("goldLabel"),
  title: $("title"), text: $("menuText"), shopInfo: $("shopInfo"), items: $("shopItems"), next: $("next"),
};

function hud() {
  ui.score.textContent = s.score;
  if (s.mode === "rise" && s.run) {
    ui.waveLabel.textContent = `Akt ${actOf(Math.max(1, s.wave)) + 1}`;
    ui.wave.textContent = `${waveInAct(Math.max(1, s.wave))}/${WAVES_PER_ACT}`;
    ui.goldLabel.textContent = "Relikte";
    ui.gold.textContent = s.run.relics.length;
  } else {
    ui.waveLabel.textContent = "Welle";
    ui.wave.textContent = Math.max(1, s.wave);
    ui.goldLabel.textContent = "Gold";
    ui.gold.textContent = s.gold;
  }
  ui.lives.textContent = "♥".repeat(Math.max(0, s.lives));
  ui.lives.setAttribute("aria-label", `${Math.max(0, s.lives)} Leben`);
  for (const b of document.querySelectorAll(".ammo-btn")) {
    const t = b.dataset.arrow;
    const n = s.ammo[t];
    b.setAttribute("aria-pressed", String(s.selected === t));
    b.disabled = t !== "normal" && n <= 0;
    b.textContent = `${b.textContent.replace(/ \(\d+\)$/, "")}${t === "normal" ? "" : ` (${n})`}`;
  }
}

function item(label, hint, cost, onBuy, disabled) {
  const row = document.createElement("div");
  row.className = "item";
  const txt = document.createElement("span");
  txt.innerHTML = `${label}<small>${hint}</small>`;
  const btn = document.createElement("button");
  btn.className = "btn small";
  btn.type = "button";
  btn.textContent = `${cost} Gold`;
  btn.disabled = disabled || s.gold < cost;
  btn.addEventListener("click", () => { if (onBuy()) { sound.play("kill"); renderShop(); hud(); } });
  row.append(txt, btn);
  return row;
}

function renderShop() {
  ui.shopInfo.textContent = `Welle ${s.wave} geschafft · Bonus ${s.bonus} Gold · Du hast ${s.gold} Gold`;
  ui.items.replaceChildren();
  for (const [key, u] of Object.entries(UPGRADES)) {
    const lvl = s.up[key];
    const maxed = lvl >= u.max;
    ui.items.append(item(u.name, `Stufe ${lvl}/${u.max}`, maxed ? "–" : upgradeCost(key, lvl), () => buyUpgrade(s, key), maxed));
  }
  for (const [key, a] of Object.entries(ARROWS)) {
    if (!a.packCost) continue;
    ui.items.append(item(`${a.name} ×${a.packSize}`, `Vorrat: ${s.ammo[key]}`, a.packCost, () => buyAmmo(s, key), false));
  }
}

function renderRelics() {
  const act = ACTS[actOf(s.wave)];
  ui.relicInfo.textContent = `${act.name} · Welle ${s.wave}/${TOTAL_WAVES} geschafft · Seed ${s.run.seed}`;
  ui.relicItems.replaceChildren();
  for (const id of s.offer) {
    const r = RELICS[id];
    const row = document.createElement("div");
    row.className = "item";
    const txt = document.createElement("span");
    txt.innerHTML = `${r.name}<small>${r.text}</small>`;
    const btn = document.createElement("button");
    btn.className = "btn small";
    btn.type = "button";
    btn.textContent = "Wählen";
    btn.addEventListener("click", () => { if (pickRelic(s, id)) { sound.play("kill"); showPhase(); } });
    row.append(txt, btn);
    ui.relicItems.append(row);
  }
}

function renderMeta() {
  ui.metaInfo.textContent = `Essenz: ${profile.essence} · Beste Welle: ${profile.bestWave} · Siege: ${profile.wins}`;
  ui.essence.textContent = profile.essence;
  ui.metaItems.replaceChildren();
  for (const [id, m] of Object.entries(META_ITEMS)) {
    const have = profile.bought[id] || 0;
    const max = m.max ?? 1;
    const row = document.createElement("div");
    row.className = "item";
    const txt = document.createElement("span");
    txt.innerHTML = `${m.name}<small>${have}/${max}</small>`;
    const btn = document.createElement("button");
    btn.className = "btn small";
    btn.type = "button";
    btn.textContent = have >= max ? "–" : `${m.cost} Essenz`;
    btn.disabled = have >= max || profile.essence < m.cost;
    btn.addEventListener("click", () => { if (buyMeta(profile, id)) { saveProfile(profile); sound.play("kill"); renderMeta(); } });
    row.append(txt, btn);
    ui.metaItems.append(row);
  }
}

function showPhase() {
  const menuPhase = s.phase === "menu" || s.phase === "over" || s.phase === "won";
  ui.menu.hidden = !menuPhase || metaOpen;
  ui.meta.hidden = !metaOpen;
  ui.shop.hidden = s.phase !== "shop";
  ui.relic.hidden = s.phase !== "relic";
  ui.essence.textContent = profile.essence;
  if (s.phase === "shop") { renderShop(); ui.next.focus(); }
  if (s.phase === "relic") { renderRelics(); ui.relicItems.querySelector("button")?.focus(); }
  if (metaOpen) { renderMeta(); ui.closeMeta.focus(); }
}

let metaOpen = false;
const FOE_NAMES = { wisp: "Irrlicht", brute: "Wolkenbulle", swift: "Windhuscher", shell: "Panzergeist", darter: "Blitzflitzer", warden: "Wolkenwächter", rider: "Sturmreiter", maw: "Sternenschlund" };

function beginRise(daily) {
  sound.unlock();
  paused = false;
  dailyRun = daily;
  const seed = daily ? dailySeed() : randomSeed();
  startRiseRun(s, seed, { unlocked: unlockedRelics(profile), meta: metaMods(profile), ascension: Math.min(profile.wins, 5) });
  ui.pause.textContent = "Pause";
  showPhase();
}

function finishRise(won) {
  const today = dailySeed().slice(6);
  const { gained } = endRun(profile, { wave: s.wave, score: s.score, bosses: s.bosses, won, daily: dailyRun, today });
  saveProfile(profile);
  ui.title.textContent = won ? "Himmel gerettet!" : "Turm gefallen";
  const cause = !won && s.cause ? ` · Besiegt von: ${FOE_NAMES[s.cause] ?? s.cause}` : "";
  ui.text.textContent = `Akt ${actOf(s.wave) + 1}, Welle ${s.wave} · Punkte ${s.score} · Relikte ${s.run.relics.length}${cause} · Seed ${s.run.seed} · +${gained} Essenz`;
  ui.start.textContent = "Klassik starten";
  showPhase();
  ui.startRise.focus();
}

function handleEvents() {
  for (const e of s.events.splice(0)) {
    sound.play(e.type);
    trigger(fx, e.type);
    if ((e.type === "over" || e.type === "won") && s.mode === "rise") {
      finishRise(e.type === "won");
    } else if (e.type === "over") {
      if (s.score > best) { best = s.score; saveBest(best); }
      ui.title.textContent = "Turm gefallen";
      ui.text.textContent = `Punkte: ${s.score} · Welle: ${s.wave} · Bestwert: ${best}`;
      ui.start.textContent = "Nochmal";
      showPhase();
      ui.start.focus();
    } else if (e.type === "cleared") {
      showPhase();
    }
  }
}

function aimAt(e) {
  const r = cv.getBoundingClientRect();
  const x = (e.clientX - r.left) * (W / r.width);
  const y = (e.clientY - r.top) * (H / r.height);
  setAim(s, Math.atan2(y - BOW.y, Math.max(20, x - BOW.x)));
}

const playing = () => s.phase === "play" && !paused;
cv.addEventListener("pointerdown", (e) => { if (!playing()) return; sound.unlock(); cv.setPointerCapture(e.pointerId); beginDraw(s); aimAt(e); });
cv.addEventListener("pointermove", (e) => { if (playing()) aimAt(e); });
cv.addEventListener("pointerup", () => { if (playing()) release(s); });
cv.addEventListener("pointercancel", () => { s.drawing = false; s.charge = 0; });

let keyAim = 0;
addEventListener("keydown", (e) => {
  if (e.repeat && e.key === " ") return;
  if (e.key === "ArrowUp") { keyAim = -1; e.preventDefault(); }
  else if (e.key === "ArrowDown") { keyAim = 1; e.preventDefault(); }
  else if (e.key === " " && playing() && e.target === document.body) { sound.unlock(); beginDraw(s); e.preventDefault(); }
  else if (e.key === "1") selectArrow(s, "normal");
  else if (e.key === "2") selectArrow(s, "ember");
  else if (e.key === "3") selectArrow(s, "frost");
  else if (e.key.toLowerCase() === "p") togglePause();
});
addEventListener("keyup", (e) => {
  if (e.key === "ArrowUp" || e.key === "ArrowDown") keyAim = 0;
  else if (e.key === " " && playing()) release(s);
});

for (const b of document.querySelectorAll(".ammo-btn")) b.addEventListener("click", () => selectArrow(s, b.dataset.arrow));

function togglePause() {
  if (s.phase !== "play") return;
  paused = !paused;
  ui.pause.textContent = paused ? "Weiter" : "Pause";
}
ui.pause.addEventListener("click", togglePause);
ui.mute.addEventListener("click", () => {
  const m = !sound.isMuted();
  sound.setMuted(m);
  ui.mute.textContent = m ? "Ton aus" : "Ton an";
  ui.mute.setAttribute("aria-pressed", String(m));
});
const motionBtn = $("motion");
const syncMotion = () => {
  motionBtn.textContent = fx.reduced ? "Effekte aus" : "Effekte an";
  motionBtn.setAttribute("aria-pressed", String(fx.reduced));
};
motionBtn.addEventListener("click", () => { fx.reduced = !fx.reduced; fx.trauma = 0; fx.stopLeft = 0; syncMotion(); });
syncMotion();
ui.startRise.addEventListener("click", () => beginRise(false));
ui.startDaily.addEventListener("click", () => beginRise(true));
ui.openMeta.addEventListener("click", () => { metaOpen = true; showPhase(); });
ui.closeMeta.addEventListener("click", () => { metaOpen = false; showPhase(); ui.openMeta.focus(); });
ui.start.addEventListener("click", () => { sound.unlock(); paused = false; startRun(s); ui.pause.textContent = "Pause"; showPhase(); });
ui.next.addEventListener("click", () => { nextWave(s); showPhase(); });
addEventListener("blur", () => { if (playing()) togglePause(); });
document.addEventListener("visibilitychange", () => { if (document.hidden && playing()) togglePause(); });

let last = 0;
function loop(ts) {
  const dt = Math.min(0.05, (ts - last) / 1000 || 0);
  last = ts;
  if (keyAim && playing()) setAim(s, s.aim + keyAim * dt * 1.2);
  const simDt = step(fx, dt);
  if (!paused && simDt > 0) update(s, simDt);
  handleEvents();
  render(ctx, s, offset(fx));
  hud();
  requestAnimationFrame(loop);
}

window.__game = s; // exposed for automated smoke tests
showPhase();
requestAnimationFrame(loop);
