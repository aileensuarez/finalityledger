import type { Finality } from "../../../../core/backend/lib/domain.ts";
export type RiskResult =
  | {
      kind: "probability";
      probability: number;
      score: number;
      waitSeconds: number;
      note: string;
    }
  | {
      kind: "checkpoint";
      probability: null;
      score: number;
      waitSeconds: number;
      note: string;
    };
// Nakamoto's Poisson approximation, whitepaper section 11. q is an explicit attacker assumption.
export function risk(
  model: Finality,
  confirmations: number,
  q: number,
): RiskResult {
  if (
    !Number.isInteger(confirmations) ||
    confirmations < 1 ||
    confirmations > 1000 ||
    !Number.isFinite(q) ||
    q <= 0 ||
    q >= 0.5
  )
    throw new Error("Invalid risk inputs");
  const waitSeconds = confirmations * model.blockSeconds;
  if (model.model !== "pow")
    return {
      kind: "checkpoint",
      probability: null,
      score: model.model === "optimistic" ? 65 : 30,
      waitSeconds: Math.max(waitSeconds, model.checkpointSeconds),
      note: "No numerical reversal probability is inferred from PoS confirmations or rollup receipts. Observe the actual finalized checkpoint; outages and protocol assumptions remain relevant. Score is an illustrative model category, not a measured loss rate.",
    };
  const p = 1 - q,
    lambda = (confirmations * q) / p;
  let logFactorial = 0,
    sum = 0;
  for (let k = 0; k <= confirmations; k++) {
    if (k) logFactorial += Math.log(k);
    const poisson = Math.exp(-lambda + k * Math.log(lambda) - logFactorial);
    sum += poisson * (1 - Math.pow(q / p, confirmations - k));
  }
  const probability = Math.max(0, Math.min(1, 1 - sum));
  return {
    kind: "probability",
    probability,
    score: Math.min(100, Math.round(probability * 100)),
    waitSeconds,
    note: "Poisson catch-up approximation under constant, independent attacker hash share. Not an observed network probability; ignores eclipse attacks, custody failures and changing conditions. Expected block time is not a deadline.",
  };
}
