import test from "node:test";
import assert from "node:assert/strict";
import { createFx, trigger, step, offset } from "./fx.js";

test("trauma decays to zero in real time and hit-stop ends", () => {
  const fx = createFx();
  trigger(fx, "over");
  assert.equal(step(fx, 0.05), 0);
  for (let i = 0; i < 100; i++) step(fx, 0.02);
  assert.equal(fx.trauma, 0);
  assert.equal(fx.stopLeft, 0);
  assert.equal(step(fx, 0.016), 0.016);
  assert.deepEqual(offset(fx), { x: 0, y: 0 });
});

test("overlapping hits do not extend hit-stop beyond the longest tier", () => {
  const fx = createFx();
  trigger(fx, "leak");
  trigger(fx, "kill");
  trigger(fx, "kill");
  assert.equal(fx.stopLeft, 0.12);
  assert.ok(fx.trauma <= 1);
});

test("reduced motion disables shake and hit-stop", () => {
  const fx = createFx();
  fx.reduced = true;
  trigger(fx, "over");
  assert.equal(fx.trauma, 0);
  assert.equal(step(fx, 0.016), 0.016);
});
