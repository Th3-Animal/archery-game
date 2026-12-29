// Profile that survives death. Run state lives in sim.js and is discarded when a run ends.
import { RELICS } from "./relics.js";

export const STARTER_RELICS = ["pierce", "strong", "quick", "heart", "gilded", "haze"];

export const META_ITEMS = {
  unlockTwin: { name: "Relikt freischalten: Zwillingspfeil", cost: 25, relic: "twin" },
  unlockShrapnel: { name: "Relikt freischalten: Splitterspitzen", cost: 25, relic: "shrapnel" },
  unlockMend: { name: "Relikt freischalten: Mauerkelle", cost: 30, relic: "mend" },
  unlockEmbers: { name: "Relikt freischalten: Glutköcher", cost: 30, relic: "embers" },
  unlockRime: { name: "Relikt freischalten: Reifköcher", cost: 30, relic: "rime" },
  unlockHeavy: { name: "Relikt freischalten: Schwere Spitzen", cost: 60, relic: "heavy" },
  unlockLure: { name: "Relikt freischalten: Nebelhorn", cost: 60, relic: "lure" },
  lives: { name: "Stärkerer Turm (+1 Startleben)", cost: 40, max: 2, stat: "lives" },
  power: { name: "Geübter Arm (+4 % Schusskraft)", cost: 35, max: 3, stat: "power" },
};

export const defaultProfile = () => ({ essence: 0, bought: {}, bestWave: 0, bestScore: 0, wins: 0, daily: { date: "", wave: 0 } });

export function normalizeProfile(raw) {
  const p = defaultProfile();
  if (!raw || typeof raw !== "object") return p;
  for (const k of ["essence", "bestWave", "bestScore", "wins"]) if (Number.isFinite(raw[k])) p[k] = raw[k];
  if (raw.bought && typeof raw.bought === "object") {
    for (const id of Object.keys(META_ITEMS)) if (Number.isFinite(raw.bought[id])) p.bought[id] = raw.bought[id];
  }
  if (raw.daily && typeof raw.daily.date === "string") p.daily = { date: raw.daily.date, wave: Number(raw.daily.wave) || 0 };
  return p;
}

export function unlockedRelics(profile) {
  const ids = [...STARTER_RELICS];
  for (const [id, item] of Object.entries(META_ITEMS)) if (item.relic && profile.bought[id]) ids.push(item.relic);
  return ids.filter((id) => RELICS[id]);
}

export function metaMods(profile) {
  return { lives: profile.bought.lives || 0, power: 1 + 0.04 * (profile.bought.power || 0) };
}

export function buyMeta(profile, id) {
  const item = META_ITEMS[id];
  const have = profile.bought[id] || 0;
  if (!item || have >= (item.max ?? 1) || profile.essence < item.cost) return false;
  profile.essence -= item.cost;
  profile.bought[id] = have + 1;
  return true;
}

export const essenceFor = ({ wave, bosses, won }) => wave * 3 + bosses * 10 + (won ? 25 : 0);

// Applies a finished run to the profile and returns what the death screen shows.
export function endRun(profile, { wave, score, bosses, won, daily, today }) {
  const gained = essenceFor({ wave, bosses, won });
  profile.essence += gained;
  profile.bestWave = Math.max(profile.bestWave, wave);
  profile.bestScore = Math.max(profile.bestScore, score);
  if (won) profile.wins++;
  if (daily && today) profile.daily = { date: today, wave: Math.max(profile.daily.date === today ? profile.daily.wave : 0, wave) };
  return { gained };
}
