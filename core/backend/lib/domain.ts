import { z } from "zod";
export const finalitySchema = z.discriminatedUnion("model", [
  z.object({
    model: z.literal("pow"),
    blockSeconds: z.number().positive(),
    defaultConfirmations: z.number().int().positive(),
    checkpointSeconds: z.number().nonnegative(),
  }),
  z.object({
    model: z.literal("checkpoint"),
    blockSeconds: z.number().positive(),
    defaultConfirmations: z.number().int().positive(),
    checkpointSeconds: z.number().positive(),
  }),
  z.object({
    model: z.literal("optimistic"),
    blockSeconds: z.number().positive(),
    defaultConfirmations: z.number().int().positive(),
    checkpointSeconds: z.number().positive(),
    challengeSeconds: z.number().positive(),
  }),
]);
export type Finality = z.infer<typeof finalitySchema>;
export const assumptionsSchema = z.object({
  riskTier: z.enum(["exploratory", "balanced", "cautious"]),
  durationSeconds: z.number().nonnegative(),
  stages: z
    .array(
      z.object({
        name: z.string(),
        seconds: z.number().nonnegative(),
        feeUsd: z.number().nonnegative(),
      }),
    )
    .min(1)
    .max(8),
});
export type Assumptions = z.infer<typeof assumptionsSchema>;
export const simulationSchema = z.object({
  profileId: z.coerce.number().int().positive().max(2147483647),
  confirmations: z.coerce.number().int().min(1).max(1000),
  attackerShare: z.coerce.number().min(0.001).max(0.49),
  valueUsd: z.coerce.number().min(0).max(1000000000),
  useCase: z.enum(["payment", "exchange", "treasury"]),
});
export type SimulationInput = z.infer<typeof simulationSchema>;
export const listSchema = z.object({
  after: z.coerce
    .number()
    .int()
    .nonnegative()
    .max(Number.MAX_SAFE_INTEGER)
    .default(0),
  model: z.enum(["pow", "checkpoint", "optimistic"]).optional(),
  risk: z.enum(["exploratory", "balanced", "cautious"]).optional(),
  maxDuration: z.coerce.number().min(0).max(31536000).optional(),
});
export type Chain = {
  id: string;
  slug: string;
  name: string;
  symbol: string;
  summary: string;
  parameters: Finality;
  finality_model: Finality["model"];
  block_seconds: string;
  reviewed_on: string;
  source_url: string;
};
export type Profile = {
  id: string;
  chain_id: string;
  slug: string;
  title: string;
  summary: string;
  notes: string;
  assumptions: Assumptions;
  risk_tier: string;
  duration_seconds: string;
  chain_slug: string;
  chain_name: string;
  parameters: Finality;
};
export type Rule = {
  confirmations: number;
  checkpoint: string;
  rationale: string;
  minimum_value: string;
  maximum_value: string;
  use_case: string;
};
export type Snapshot = {
  input: SimulationInput;
  parameters: Finality;
  assumptions: Assumptions;
  chainName: string;
  profileTitle: string;
  rules: Rule[];
};
export type SimulationState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "completed"; id: string; snapshot: Snapshot };
export function duration(seconds: number): string {
  if (seconds < 60) return `${Number(seconds.toFixed(2))}s`;
  if (seconds < 3600) return `${Number((seconds / 60).toFixed(1))} min`;
  if (seconds < 86400) return `${Number((seconds / 3600).toFixed(1))} hr`;
  return `${Number((seconds / 86400).toFixed(2))} days`;
}
export function label(model: string) {
  return (
    (
      {
        pow: "Probabilistic PoW",
        checkpoint: "Economic checkpoints",
        optimistic: "Optimistic rollup",
      } as Record<string, string>
    )[model] ?? model
  );
}
