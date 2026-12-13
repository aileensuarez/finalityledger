import { formatProbability, risk } from "../../backend/lib/calculate";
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
          ? formatProbability(r.logProbability)
          : snapshot.parameters.model === "optimistic" ? "Ethereum checkpoint required" : "Validator checkpoint required"}
      </h3>
      <p className="metric-label">
        {r.kind === "probability"
          ? "Modeled catch-up probability"
          : "Probability not quantified"}
      </p>
      <dl className="metrics">
        <div>
          <dt>{r.kind === "probability" ? "Expected block time budget" : "Illustrative checkpoint budget"}</dt>
          <dd>{duration(r.waitSeconds)}</dd>
        </div>
      </dl>
      <p className="muted">{r.note}</p>
    </section>
  );
}
