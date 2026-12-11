import { test } from "node:test";
import assert from "node:assert/strict";
import { estimate } from "./estimate.ts";
test("withdrawal includes challenge and claim, not just receipt time", () => {
  const r = estimate({
    riskTier: "cautious",
    durationSeconds: 604826,
    stages: [
      { name: "Execution", seconds: 2, feeUsd: 0.04 },
      { name: "Challenge", seconds: 604800, feeUsd: 0 },
      { name: "Claim", seconds: 24, feeUsd: 2.5 },
    ],
  });
  assert.equal(r.seconds, 604826);
  assert.equal(r.feeUsd, 2.54);
});
