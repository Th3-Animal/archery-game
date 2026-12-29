// Pure run model: acts, wave plans and relic offers, all derived from one seed.
import { subRng } from "./rng.js";
import { RELICS, RELIC_IDS, RARITY_WEIGHT } from "./relics.js";

export const WAVES_PER_ACT = 5; // 4 regular waves + 1 boss wave
export const ACT_COUNT = 3;
export const TOTAL_WAVES = WAVES_PER_ACT * ACT_COUNT;

export const ACTS = [
  { name: "Wolkenpfad", boss: "warden", pool: { wisp: 6, brute: 2, shell: 1 } },
  { name: "Sturmgrat", boss: "rider", pool: { wisp: 3, swift: 3, shell: 2, darter: 2 } },
  { name: "Sternenspitze", boss: "maw", pool: { brute: 3, swift: 2, shell: 3, darter: 3 } },
];

export function createRun(seed, { unlocked = [], ascension = 0 } = {}) {
  return { seed, wave: 0, relics: [], ascension, pool: unlocked, bosses: 0 };
}

export const actOf = (wave) => Math.min(ACT_COUNT - 1, Math.floor((wave - 1) / WAVES_PER_ACT));
export const isBossWave = (wave) => wave > 0 && wave % WAVES_PER_ACT === 0;
export const waveInAct = (wave) => ((wave - 1) % WAVES_PER_ACT) + 1;

function weighted(rng, entries) {
  const total = entries.reduce((n, [, w]) => n + w, 0);
  let r = rng() * total;
  for (const [key, w] of entries) if ((r -= w) < 0) return key;
  return entries[entries.length - 1][0];
}

// Same seed and wave always give the same plan, whatever the player did before.
export function planWave(seed, wave, ascension = 0) {
  const act = actOf(wave);
  const def = ACTS[act];
  const rng = subRng(seed, "wave", wave);
  const queue = [];
  const regular = 5 + Math.round(wave * 1.5) + ascension;
  const entries = Object.entries(def.pool);
  if (isBossWave(wave)) {
    for (let i = 0; i < Math.floor(regular / 2); i++) queue.push(weighted(rng, entries));
    queue.splice(Math.floor(queue.length / 2), 0, def.boss);
  } else {
    for (let i = 0; i < regular; i++) queue.push(weighted(rng, entries));
  }
  return { wave, act, boss: isBossWave(wave), queue, speedBonus: wave * 2 + ascension * 3, gap: Math.max(0.8, 2.1 - wave * 0.07) };
}

export function relicOffer(run, count = 3) {
  const rng = subRng(run.seed, "offer", run.wave);
  const candidates = RELIC_IDS.filter((id) => run.pool.includes(id) && !run.relics.includes(id));
  const picks = [];
  const bag = candidates.map((id) => [id, RARITY_WEIGHT[RELICS[id].rarity]]);
  while (picks.length < count && bag.length) {
    const id = weighted(rng, bag);
    picks.push(id);
    bag.splice(bag.findIndex(([k]) => k === id), 1);
  }
  return picks;
}
