// Presentation-only juice (game-feel skill): trauma shake and hit-stop.
// Never touches sim state; hit-stop only scales the dt passed to update().
const TIERS = {
  hit: { trauma: 0.15, stop: 0 },
  kill: { trauma: 0.35, stop: 0.05 },
  leak: { trauma: 0.7, stop: 0.12 },
  over: { trauma: 1, stop: 0.15 },
};
const DECAY = 1.4;
const MAX_OFFSET = 10;

export function createFx() {
  return { trauma: 0, stopLeft: 0, strength: 1, reduced: false, t: 0 };
}

export function trigger(fx, type) {
  const tier = TIERS[type];
  if (!tier || fx.reduced) return;
  fx.trauma = Math.min(1, fx.trauma + tier.trauma);
  // Overlapping hits keep the longest remaining stop instead of stacking.
  fx.stopLeft = Math.max(fx.stopLeft, tier.stop);
}

// Returns the dt the simulation should use. Real time drives fx decay.
export function step(fx, realDt) {
  fx.t += realDt;
  fx.trauma = Math.max(0, fx.trauma - DECAY * realDt);
  if (fx.stopLeft > 0) {
    fx.stopLeft = Math.max(0, fx.stopLeft - realDt);
    return 0;
  }
  return realDt;
}

export function offset(fx) {
  if (fx.reduced || fx.trauma <= 0) return { x: 0, y: 0 };
  const k = fx.trauma * fx.trauma * fx.strength * MAX_OFFSET;
  return { x: Math.sin(fx.t * 51) * k, y: Math.sin(fx.t * 69) * k };
}
