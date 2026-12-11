import { test } from "node:test";
import assert from "node:assert/strict";
import { risk } from "./calculate.ts";
const pow = {
  model: "pow",
  blockSeconds: 600,
  defaultConfirmations: 6,
  checkpointSeconds: 0,
} as const;
test("PoW whitepaper scenario matches known 6-confirmation, 10% attacker case", () => {
  const r = risk(pow, 6, 0.1);
  assert.equal(r.kind, "probability");
  assert.ok(Math.abs((r.probability ?? 0) - 0.000242802745) < 1e-10);
  assert.equal(r.waitSeconds, 3600);
});
test("more depth reduces modeled risk; stronger attacker increases it", () => {
  assert.ok(
    (risk(pow, 12, 0.1).probability ?? 1) <
      (risk(pow, 6, 0.1).probability ?? 0),
  );
  assert.ok(
    (risk(pow, 6, 0.3).probability ?? 0) > (risk(pow, 6, 0.1).probability ?? 1),
  );
});
test("large depths stay finite and unsupported models never invent a probability", () => {
  const r = risk(pow, 1000, 0.49);
  assert.ok(
    r.probability !== null &&
      Number.isFinite(r.probability) &&
      r.probability < 1,
  );
  const c = risk(
    {
      model: "checkpoint",
      blockSeconds: 12,
      defaultConfirmations: 64,
      checkpointSeconds: 768,
    },
    1,
    0.1,
  );
  assert.equal(c.probability, null);
  assert.equal(c.waitSeconds, 768);
  assert.throws(() => risk(pow, 1, 0.5));
});
