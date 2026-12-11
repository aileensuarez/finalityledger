import { test } from "node:test";
import assert from "node:assert/strict";
import {
  simulationSchema,
  finalitySchema,
  listSchema,
  duration,
} from "./domain.ts";
test("simulation rejects missing fields, injection, bounds and invalid use cases", () => {
  const good = {
    profileId: "1",
    confirmations: "6",
    attackerShare: "0.1",
    valueUsd: "2500",
    useCase: "payment",
  };
  assert.equal(simulationSchema.parse(good).confirmations, 6);
  for (const patch of [
    { confirmations: "0" },
    { confirmations: "1001" },
    { attackerShare: ".5" },
    { profileId: "1; DROP TABLE chains" },
    { valueUsd: "-1" },
    { useCase: "unknown" },
  ])
    assert.equal(
      simulationSchema.safeParse({ ...good, ...patch }).success,
      false,
    );
});
test("discriminated finality models require their own parameters", () => {
  assert.equal(
    finalitySchema.safeParse({
      model: "optimistic",
      blockSeconds: 2,
      defaultConfirmations: 1,
      checkpointSeconds: 768,
    }).success,
    false,
  );
  assert.equal(listSchema.safeParse({ after: "-1" }).success, false);
  assert.equal(listSchema.safeParse({ model: "made-up" }).success, false);
  assert.equal(duration(604800), "7 days");
});
