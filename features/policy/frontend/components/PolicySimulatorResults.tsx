import { recommend } from "../../backend/lib/recommend";
import type { Snapshot } from "../../../../core/backend/lib/domain";
export default function PolicySimulatorResults({
  snapshot,
}: {
  snapshot: Snapshot;
}) {
  const r = recommend(snapshot.rules, snapshot.input);
  return (
    <section className="panel result">
      <p className="eyebrow">03 / POLICY EXPLORER</p>
      <h3>{r?.checkpoint ?? "Manual review"}</h3>
      {r && (
        <p className="metric-label">
          Example depth: {r.confirmations} confirmations ·{" "}
          {snapshot.input.useCase}
        </p>
      )}
      <p>
        {r?.rationale ??
          "No matching example policy. Define a checkpoint and loss tolerance with your operations team."}
      </p>
      <p className="muted">
        Transaction value is your scenario input in USD, not an exchange-rate
        conversion. This is a sample policy, not financial advice or a guarantee
        of safe settlement.
      </p>
    </section>
  );
}
