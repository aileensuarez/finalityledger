import { estimate } from "../../backend/lib/estimate";
import { duration, type Snapshot } from "../../../../core/backend/lib/domain";
export default function SettlementSimulatorResults({
  snapshot,
}: {
  snapshot: Snapshot;
}) {
  const r = estimate(snapshot.assumptions);
  return (
    <section className="panel result">
      <p className="eyebrow">02 / SETTLEMENT PATH</p>
      <h3>{duration(r.seconds)}</h3>
      <p className="metric-label">
        Additive scenario budget · ${r.feeUsd.toFixed(2)} assumed fees
      </p>
      <ol className="timeline">
        {r.stages.map((s, i) => (
          <li key={i}>
            <span>{s.name}</span>
            <strong>{duration(s.seconds)}</strong>
            <small>${s.feeUsd.toFixed(2)}</small>
          </li>
        ))}
      </ol>
      <p className="muted">
        The execution stage uses your chosen confirmation count. Stages are
        modeled serially; real stages can overlap. Values are assumptions, not
        live prices or a guaranteed completion time.
      </p>
    </section>
  );
}
