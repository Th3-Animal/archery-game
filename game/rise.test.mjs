import test from "node:test";
import assert from "node:assert/strict";
import { makeRng, subRng, dailySeed } from "./rng.js";
import { planWave, relicOffer, createRun, ACT_COUNT, TOTAL_WAVES, isBossWave } from "./run.js";
import { RELIC_IDS, computeMods } from "./relics.js";
import { FOES } from "./config.js";
import { defaultProfile, buyMeta, endRun, unlockedRelics, metaMods, normalizeProfile, STARTER_RELICS } from "./meta.js";
import { createState, startRiseRun, startRun, update, beginDraw, release, pickRelic, maxPower } from "./sim.js";

const plans = (seed) => Array.from({ length: TOTAL_WAVES }, (_, i) => JSON.stringify(planWave(seed, i + 1)));

test("same seed gives the same plan, regardless of other rng use", () => {
  const a = plans("abc");
  subRng("abc", "play")(); // unrelated stream consumed in between
  assert.deepEqual(plans("abc"), a);
  assert.notDeepEqual(plans("abd"), a);
  assert.equal(makeRng("x")(), makeRng("x")());
});

test("500 seeds produce valid plans with one boss per act", () => {
  let bosses = 0;
  for (let i = 0; i < 500; i++) {
    for (let w = 1; w <= TOTAL_WAVES; w++) {
      const p = planWave(`s${i}`, w);
      assert.ok(p.queue.length >= 5 && p.queue.every((t) => FOES[t]));
      const b = p.queue.filter((t) => FOES[t].boss).length;
      assert.equal(b, isBossWave(w) ? 1 : 0);
      bosses += b;
    }
  }
  assert.equal(bosses, 500 * ACT_COUNT);
});

test("relic offers are distinct, unowned, unlocked and deterministic", () => {
  const run = createRun("o1", { unlocked: STARTER_RELICS });
  run.wave = 2;
  const offer = relicOffer(run);
  assert.equal(offer.length, 3);
  assert.equal(new Set(offer).size, 3);
  assert.deepEqual(relicOffer(run), offer);
  run.relics.push(offer[0]);
  assert.ok(!relicOffer(run).includes(offer[0]));
  assert.ok(offer.every((id) => STARTER_RELICS.includes(id)));
});

test("relic modifiers stack deterministically", () => {
  const m = computeMods(["strong", "strong", "twin", "heart"], { power: 1.04, lives: 1 });
  assert.equal(m.extra, 1);
  assert.equal(m.lives, 2);
  assert.ok(Math.abs(m.power - 1.12 * 1.12 * 1.04) < 1e-9);
  assert.equal(RELIC_IDS.length, 13);
});

test("run ends: profile gains essence, stays valid; run state is separate", () => {
  const p = defaultProfile();
  const before = JSON.stringify(p);
  const { gained } = endRun(p, { wave: 7, score: 900, bosses: 1, won: false });
  assert.equal(gained, 31);
  assert.equal(p.essence, 31);
  assert.notEqual(JSON.stringify(p), before);
  assert.equal(buyMeta(p, "unlockTwin"), true);
  assert.equal(buyMeta(p, "unlockTwin"), false);
  assert.ok(unlockedRelics(p).includes("twin"));
  assert.equal(buyMeta(p, "power"), false); // not enough essence left
  assert.deepEqual(normalizeProfile(JSON.parse(JSON.stringify(p))), p);
  assert.deepEqual(normalizeProfile("junk"), defaultProfile());
  assert.equal(metaMods(p).lives, 0);
  assert.match(dailySeed(new Date("2026-12-28T23:59:00Z")), /2026-12-28$/);
});

function playUntilPhase(s, phases, maxSteps = 60000) {
  for (let i = 0; i < maxSteps && !phases.includes(s.phase); i++) {
    if (i % 90 === 0) { beginDraw(s); s.charge = 1; release(s); }
    update(s, 1 / 60);
  }
}

test("rise run: clearing a wave offers relics, picking one applies it and starts the next wave", () => {
  const s = createState();
  startRiseRun(s, "t1", { unlocked: STARTER_RELICS });
  assert.equal(s.mode, "rise");
  s.lives = 99;
  const queue = s.plan.queue.length;
  assert.ok(queue >= 7);
  s.foes.length = 0;
  playUntilPhase(s, ["relic", "over"]);
  assert.equal(s.phase, "relic");
  assert.equal(s.offer.length, 3);
  assert.equal(pickRelic(s, "twin"), false);
  const id = s.offer[0];
  assert.equal(pickRelic(s, id), true);
  assert.equal(s.phase, "play");
  assert.equal(s.wave, 2);
  assert.deepEqual(s.run.relics, [id]);
});

test("heart relic adds a life once and extra arrows fan out", () => {
  const s = createState();
  startRiseRun(s, "t2", { unlocked: STARTER_RELICS, meta: { lives: 1, power: 1 } });
  assert.equal(s.lives, 4);
  s.mods = computeMods(["twin"]);
  beginDraw(s);
  s.charge = 1;
  release(s);
  assert.equal(s.arrows.length, 2);
  assert.ok(maxPower(s) > 800);
});

test("classic mode is unchanged by rise defaults", () => {
  const s = createState();
  startRun(s);
  assert.equal(s.mode, "classic");
  assert.equal(s.toSpawn, 6);
  assert.equal(s.plan, null);
});
