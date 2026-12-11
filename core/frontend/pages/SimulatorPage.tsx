import { z } from "zod";
import { query } from "../../backend/db/client";
import { listProfiles } from "../../backend/db/atlas";
import type { Snapshot } from "../../backend/lib/domain";
import SimulatorForm from "../components/SimulatorForm";
import { pageMetadata } from "../seo/metadata";
import { Slot } from "../../../generated/slots";
export const dynamic = "force-dynamic";
export const metadata = pageMetadata({
  title: "Finality & settlement simulator",
  description:
    "Test confirmation depth, attacker hash-share assumptions and settlement stages. Save a reproducible educational scenario without connecting a wallet.",
  path: "/simulator",
  indexable: false,
});
export default async function SimulatorPage({
  searchParams,
}: {
  searchParams: Promise<{ run?: string; profile?: string }>;
}) {
  const params = await searchParams;
  const profiles = await listProfiles({});
  const valid = z.uuid().safeParse(params.run);
  const rows = valid.success
    ? await query<{ id: string; result: Snapshot; created_at: Date }>(
        "SELECT id,result,created_at FROM simulation_runs WHERE id=$1",
        [valid.data],
      )
    : [];
  const run = rows[0];
  return (
    <>
      <header className="page-hero compact">
        <p className="eyebrow">THE WORKBENCH / NO WALLET REQUIRED</p>
        <h1>
          Make the assumptions.
          <br />
          <em>See the trade-offs.</em>
        </h1>
        <p className="lead">
          A reproducible scenario, not a prediction. Change the inputs and
          inspect what each model can actually tell you.
        </p>
      </header>
      <div className="sim-layout">
        <section className="panel">
          <h2>Configure a scenario</h2>
          <SimulatorForm
            key={run?.id ?? params.profile ?? "new"}
            profiles={profiles.map((p) => ({
              id: p.id,
              title: p.title,
              confirmations: p.parameters.defaultConfirmations,
            }))}
            initial={run?.result.input}
            selected={
              run
                ? String(run.result.input.profileId)
                : (profiles.find((p) => p.id === params.profile)?.id ??
                  profiles[0]?.id ??
                  "")
            }
          />
        </section>
        <aside className="panel explainer">
          <p className="eyebrow">HOW TO READ THE RESULTS</p>
          <h2>
            Three views.
            <br />
            One set of assumptions.
          </h2>
          <p>
            <strong>Reorg risk</strong> estimates a PoW catch-up scenario or
            explains the relevant finality checkpoint.
          </p>
          <p>
            <strong>Settlement</strong> walks through the execution,
            publication, checkpoint and withdrawal stages.
          </p>
          <p>
            <strong>Policy</strong> matches your use case and value to an
            example operational checkpoint.
          </p>
          <p className="muted">
            Profiles are source-reviewed snapshots. Fees are illustrative. No
            live RPC, price feed or wallet is connected.
          </p>
        </aside>
      </div>
      {params.run && !run && (
        <p role="status" className="notice">
          This scenario does not exist or has expired. Run a new simulation
          above.
        </p>
      )}
      {run && (
        <section className="section" id="results">
          <div className="section-head">
            <div>
              <p className="eyebrow">SAVED SCENARIO</p>
              <h2>{run.result.profileTitle}</h2>
            </div>
            <span className="badge">COMPLETED</span>
          </div>
          <p className="mono muted">
            {run.id} · {new Date(run.created_at).toISOString()}
          </p>
          <div className="results-grid">
            <Slot name="simulator.results" snapshot={run.result} />
          </div>
          <p className="notice">
            Saved {run.result.input.confirmations} confirmations and $
            {run.result.input.valueUsd.toLocaleString()} of scenario value.
            Optional modules provide the result panels above. With modules
            disabled, this input record and the atlas remain available.
          </p>
        </section>
      )}
    </>
  );
}
