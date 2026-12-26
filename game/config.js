// Original balance values for Skyfall Archer.
export const W = 960;
export const H = 540;
export const GROUND = 470;
export const GRAVITY = 900;
export const BOW = { x: 90, y: GROUND - 60 };
export const MIN_POWER = 250;
export const AIM_MIN = -1.4;
export const AIM_MAX = 0.1;

export const ARROWS = {
  normal: { name: "Holzpfeil", packCost: 0, packSize: Infinity, blast: 0, slow: 0 },
  ember: { name: "Glutpfeil", packCost: 60, packSize: 5, blast: 70, slow: 0 },
  frost: { name: "Frostpfeil", packCost: 50, packSize: 5, blast: 0, slow: 3 },
};

export const FOES = {
  wisp: { r: 16, hp: 1, speed: 55, gold: 8, pts: 10, color: "#dc2626" },
  brute: { r: 26, hp: 3, speed: 35, gold: 25, pts: 30, color: "#2563eb" },
  swift: { r: 12, hp: 1, speed: 95, gold: 15, pts: 20, color: "#f59e0b" },
};

export const UPGRADES = {
  power: { name: "Stärkerer Bogen", base: 60, growth: 1.6, max: 5 },
  rate: { name: "Schnelleres Spannen", base: 70, growth: 1.6, max: 5 },
  tower: { name: "Turm verstärken (+1 Leben)", base: 90, growth: 1.8, max: 3 },
};

export const START_LIVES = 3;
