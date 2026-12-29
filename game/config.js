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
  shell: { r: 20, hp: 2, speed: 45, gold: 18, pts: 25, color: "#7c3aed" },
  darter: { r: 11, hp: 1, speed: 125, gold: 18, pts: 25, color: "#06b6d4" },
  warden: { r: 44, hp: 18, speed: 22, gold: 0, pts: 300, color: "#0ea5e9", boss: true },
  rider: { r: 40, hp: 28, speed: 30, gold: 0, pts: 500, color: "#a855f7", boss: true },
  maw: { r: 50, hp: 42, speed: 26, gold: 0, pts: 800, color: "#e11d48", boss: true },
};

export const UPGRADES = {
  power: { name: "Stärkerer Bogen", base: 60, growth: 1.6, max: 5 },
  rate: { name: "Schnelleres Spannen", base: 70, growth: 1.6, max: 5 },
  tower: { name: "Turm verstärken (+1 Leben)", base: 90, growth: 1.8, max: 3 },
};

export const START_LIVES = 3;
