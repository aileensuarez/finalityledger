import type { Finality } from "../../../../core/backend/lib/domain.ts";
export type RiskResult =
  | {
      kind: "probability";
      probability: number;
      logProbability: number;
      waitSeconds: number;
      note: string;
    }
  | {
      kind: "checkpoint";
      probability: null;
      logProbability: number;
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
      logProbability: Number.NEGATIVE_INFINITY,
      waitSeconds: Math.max(waitSeconds, model.checkpointSeconds),
      note: "No numerical reversal probability is inferred from PoS confirmations or rollup receipts. Observe the actual finalized checkpoint; outages and protocol assumptions remain relevant.",
    };
  const p = 1 - q,
    lambda = (confirmations * q) / p;
  // Sum nonnegative terms directly. For k >= z, catch-up has weight 1.
  // Starting the upper tail at z lets us sum relative to that term without underflow.
  let logPoisson = -lambda;
  let weightedLog = Number.NEGATIVE_INFINITY;
  const ratioLog = Math.log(q / p);
  const lambdaLog = Math.log(lambda);
  for (let k = 0; k < confirmations; k++) {
    weightedLog = logAdd(weightedLog, logPoisson + (confirmations - k) * ratioLog);
    logPoisson += lambdaLog - Math.log(k + 1);
  }
  let term = 1;
  let tail = 1;
  for (let k = confirmations + 1; term > Number.EPSILON * tail; k++) {
    term *= lambda / k;
    tail += term;
  }
  const logProbability = Math.min(0, logAdd(weightedLog, logPoisson + Math.log(tail)));
  return {
    kind: "probability",
    probability: Math.exp(logProbability),
    logProbability,
    waitSeconds,
    note: "Poisson catch-up approximation under constant, independent attacker hash share. Not an observed network probability; ignores eclipse attacks, custody failures and changing conditions. Expected block time is not a deadline.",
  };
}

function logAdd(a: number, b: number): number {
  return Math.max(a, b) + Math.log1p(Math.exp(-Math.abs(a - b)));
}

export function formatProbability(logProbability: number): string {
  const logPercent = logProbability / Math.LN10 + 2;
  if (logPercent >= -3) return `${(10 ** logPercent).toPrecision(3)}%`;
  const exponent = Math.floor(logPercent);
  const mantissa = Number((10 ** (logPercent - exponent)).toPrecision(3));
  return mantissa === 10 ? `1.00e${exponent + 1}%` : `${mantissa.toPrecision(3)}e${exponent}%`;
}
