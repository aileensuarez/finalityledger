import { test } from "node:test";
import assert from "node:assert/strict";
import { recommend } from "./recommend.ts";
const rules = [
  {
    minimum_value: "0",
    maximum_value: "10000",
    use_case: "payment",
    confirmations: 6,
    checkpoint: "Depth",
    rationale: "Example",
  },
  {
    minimum_value: "10000",
    maximum_value: "1000000",
    use_case: "payment",
    confirmations: 12,
    checkpoint: "More depth",
    rationale: "Example",
  },
];
test("value bands are half-open; missing use cases require manual review", () => {
  const input = {
    profileId: 1,
    confirmations: 6,
    attackerShare: 0.1,
    valueUsd: 10000,
    useCase: "payment",
  } as const;
  assert.equal(recommend(rules, input)?.confirmations, 12);
  assert.equal(recommend(rules, { ...input, useCase: "treasury" }), null);
});
