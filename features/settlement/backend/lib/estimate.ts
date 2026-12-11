import type { Assumptions } from "../../../../core/backend/lib/domain.ts";
export function estimate(assumptions: Assumptions) {
  const stages = assumptions.stages;
  return {
    seconds: stages.reduce((s, x) => s + x.seconds, 0),
    feeUsd: stages.reduce((s, x) => s + x.feeUsd, 0),
    stages,
  };
}
