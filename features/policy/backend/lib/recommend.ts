import type {
  Rule,
  SimulationInput,
} from "../../../../core/backend/lib/domain.ts";
export function recommend(rules: Rule[], input: SimulationInput) {
  return (
    rules.find(
      (r) =>
        r.use_case === input.useCase &&
        input.valueUsd >= Number(r.minimum_value) &&
        input.valueUsd < Number(r.maximum_value),
    ) ?? null
  );
}
