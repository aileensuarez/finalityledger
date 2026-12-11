import { risk } from "../../backend/lib/calculate";
import { duration, type Snapshot } from "../../../../core/backend/lib/domain";
export default function RiskSimulatorResults({
  snapshot,
}: {
  snapshot: Snapshot;
}) {
  const r = risk(
    snapshot.parameters,
    snapshot.input.confirmations,
    snapshot.input.attackerShare,
  );
  return (
    <section className="panel result">
      <p className="eyebrow">01 / REORG RISK</p>
      <h3>
        {r.kind === "probability"
          ? `${(r.probability * 100).toPrecision(3)}%`
          : "Checkpoint required"}
      </h3>
      <p className="metric-label">
        {r.kind === "probability"
          ? "Modeled catch-up probability"
          : "Probability not quantified"}
      </p>
      <dl className="metrics">
        <div>
          <dt>Model score / 100</dt>
          <dd>{r.score}</dd>
        </div>
        <div>
          <dt>Expected observation</dt>
          <dd>{duration(r.waitSeconds)}</dd>
        </div>
      </dl>
      <p className="muted">{r.note}</p>
    </section>
  );
}
