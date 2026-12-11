import type { Chain } from "../../../../core/backend/lib/domain.ts";
export function compare(a: Chain, b: Chain) {
  return [a, b].map((c) => ({
    name: c.name,
    blockSeconds: c.parameters.blockSeconds,
    checkpointSeconds: c.parameters.checkpointSeconds,
    withdrawalSeconds:
      c.parameters.model === "optimistic"
        ? c.parameters.challengeSeconds
        : null,
  }));
}
