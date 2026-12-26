import test from "node:test";
import assert from "node:assert/strict";
import { createState, startRun, update, beginDraw, release, buyUpgrade, buyAmmo, nextWave, upgradeCost, selectArrow } from "./sim.js";
import { BOW } from "./config.js";

const seeded = () => { let x = 7; return () => ((x = (x * 16807) % 2147483647) / 2147483647); };
const fresh = () => { const s = createState(seeded()); startRun(s); return s; };

test("starting a run begins wave 1 with 3 lives", () => {
  const s = fresh();
  assert.equal(s.phase, "play");
  assert.equal(s.wave, 1);
  assert.equal(s.lives, 3);
});

test("release needs a drawn bow and fires an arrow with gravity", () => {
  const s = fresh();
  assert.equal(release(s), false);
  beginDraw(s);
  update(s, 0.5);
  assert.equal(release(s), true);
  const a = s.arrows[0];
  const y0 = a.y;
  update(s, 0.1);
  assert.ok(s.arrows[0].vy > a.vy - 1 && s.arrows[0].x > BOW.x);
  assert.notEqual(s.arrows[0].y, y0);
});

test("an arrow kills a wisp, awarding score and gold", () => {
  const s = fresh();
  s.toSpawn = 0;
  s.foes.push({ type: "wisp", x: 400, y: 200, r: 16, hp: 1, ph: 0, vx: 0, slow: 0 });
  s.arrows.push({ x: 400, y: 200, vx: 0, vy: 0, type: "normal", done: false });
  update(s, 0.016);
  assert.equal(s.foes.length, 0);
  assert.equal(s.score, 10);
  assert.equal(s.gold, 8 + (s.phase === "shop" ? s.bonus : 0));
});

test("clearing a wave opens the shop with a bonus, then the next wave starts", () => {
  const s = fresh();
  s.toSpawn = 0;
  update(s, 0.016);
  assert.equal(s.phase, "shop");
  assert.equal(s.gold, 25);
  nextWave(s);
  assert.equal(s.phase, "play");
  assert.equal(s.wave, 2);
});

test("shop purchases spend gold and respect limits", () => {
  const s = fresh();
  s.phase = "shop";
  s.gold = 1000;
  assert.equal(buyUpgrade(s, "power"), true);
  assert.equal(s.gold, 1000 - upgradeCost("power", 0));
  assert.equal(s.up.power, 1);
  assert.equal(buyUpgrade(s, "tower"), true);
  assert.equal(s.lives, 4);
  assert.equal(buyAmmo(s, "ember"), true);
  assert.equal(s.ammo.ember, 5);
  s.gold = 0;
  assert.equal(buyUpgrade(s, "rate"), false);
  s.phase = "play";
  s.gold = 1000;
  assert.equal(buyAmmo(s, "frost"), false);
});

test("special arrows use ammo; frost slows, ember hits neighbours", () => {
  const s = fresh();
  s.ammo.ember = 1;
  selectArrow(s, "ember");
  beginDraw(s);
  release(s);
  assert.equal(s.ammo.ember, 0);
  assert.equal(s.selected, "normal");

  s.arrows = [];
  s.toSpawn = 5;
  s.foes.push({ type: "wisp", x: 500, y: 200, r: 16, hp: 1, ph: 0, vx: 0, slow: 0 });
  s.foes.push({ type: "wisp", x: 530, y: 200, r: 16, hp: 1, ph: 0, vx: 0, slow: 0 });
  s.arrows.push({ x: 500, y: 200, vx: 0, vy: 0, type: "ember", done: false });
  update(s, 0.016);
  assert.equal(s.foes.length, 0);

  s.foes.push({ type: "brute", x: 500, y: 200, r: 26, hp: 3, ph: 0, vx: -35, slow: 0 });
  s.arrows.push({ x: 500, y: 200, vx: 0, vy: 0, type: "frost", done: false });
  update(s, 0.016);
  assert.ok(s.foes[0].slow > 0);
});

test("leaking foes cost lives and end the run", () => {
  const s = fresh();
  s.lives = 1;
  s.foes.push({ type: "wisp", x: BOW.x, y: 300, r: 16, hp: 1, ph: 0, vx: -10, slow: 0 });
  update(s, 0.016);
  assert.equal(s.phase, "over");
});
