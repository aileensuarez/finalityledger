import { listProfiles, rules } from "../../backend/db/atlas";
import SimulatorForm from "../components/SimulatorForm";
import { pageMetadata } from "../seo/metadata";
export const dynamic = "force-dynamic";
export const metadata = pageMetadata({
  title: "Finality & settlement simulator",
  description:
    "Test confirmation depth, attacker hash-share assumptions and settlement stages. Run an educational scenario in your browser tab without connecting a wallet.",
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
  const policy = Object.fromEntries(await Promise.all(
    [...new Set(profiles.map(profile => profile.chain_id))]
      .map(async chainId => [chainId, await rules(chainId)] as const),
  ));
  const models = profiles.map(profile => ({
    id: profile.id,
    title: profile.title,
    chainName: profile.chain_name,
    parameters: profile.parameters,
    assumptions: profile.assumptions,
    rules: policy[profile.chain_id] ?? [],
  }));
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
      {params.run && (
        <p role="status" className="notice">
          Older shared links are no longer available. Run a new scenario in this tab.
        </p>
      )}
      <SimulatorForm
        key={params.profile ?? "new"}
        profiles={models}
        selected={profiles.find(profile => profile.id === params.profile)?.id ?? profiles[0]?.id ?? ""}
        requestedProfile={params.profile}
      >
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
      </SimulatorForm>
    </>
  );
}
