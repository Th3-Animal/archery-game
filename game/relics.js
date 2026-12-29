// Original relic catalog. Each relic changes the neutral modifier set (see neutralMods).
export const neutralMods = () => ({
  extra: 0, pierce: 0, damage: 0, power: 1, charge: 1, splash: 0,
  foeSpeed: 1, scoreMul: 1, spawnGap: 1, lives: 0, actHeal: 0, emberPerWave: 0, frostPerWave: 0,
});

export const RARITY_WEIGHT = { common: 6, uncommon: 3, rare: 1 };

export const RELICS = {
  twin: { name: "Zwillingspfeil", text: "+1 Pfeil pro Schuss (Fächer)", rarity: "uncommon", apply: (m) => { m.extra += 1; } },
  pierce: { name: "Durchschlag", text: "Pfeile durchbohren +1 Gegner", rarity: "common", apply: (m) => { m.pierce += 1; } },
  heavy: { name: "Schwere Spitzen", text: "+1 Schaden", rarity: "rare", apply: (m) => { m.damage += 1; } },
  strong: { name: "Eschenbogen", text: "+12 % Schusskraft", rarity: "common", apply: (m) => { m.power *= 1.12; } },
  quick: { name: "Flinke Finger", text: "12 % schnelleres Spannen", rarity: "common", apply: (m) => { m.charge *= 0.88; } },
  heart: { name: "Turmherz", text: "+1 Leben", rarity: "common", apply: (m) => { m.lives += 1; } },
  shrapnel: { name: "Splitterspitzen", text: "Pfeile explodieren leicht", rarity: "uncommon", apply: (m) => { m.splash = Math.max(m.splash, 45); } },
  haze: { name: "Frostschleier", text: "Gegner 15 % langsamer", rarity: "uncommon", apply: (m) => { m.foeSpeed *= 0.85; } },
  gilded: { name: "Goldene Federn", text: "+25 % Punkte", rarity: "common", apply: (m) => { m.scoreMul *= 1.25; } },
  mend: { name: "Mauerkelle", text: "+1 Leben zu Beginn jedes Akts", rarity: "uncommon", apply: (m) => { m.actHeal += 1; } },
  embers: { name: "Glutköcher", text: "+4 Glutpfeile pro Welle", rarity: "uncommon", apply: (m) => { m.emberPerWave += 4; } },
  rime: { name: "Reifköcher", text: "+4 Frostpfeile pro Welle", rarity: "uncommon", apply: (m) => { m.frostPerWave += 4; } },
  lure: { name: "Nebelhorn", text: "Gegner kommen 20 % seltener", rarity: "rare", apply: (m) => { m.spawnGap *= 1.2; } },
};

export const RELIC_IDS = Object.keys(RELICS);

export function computeMods(relicIds, metaMods = {}) {
  const m = neutralMods();
  for (const id of relicIds) RELICS[id]?.apply(m);
  m.power *= metaMods.power ?? 1;
  m.lives += metaMods.lives ?? 0;
  return m;
}
