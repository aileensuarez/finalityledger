import { notFound } from "next/navigation";
import Link from "next/link";
import { getChain, listProfiles, tiers } from "../../backend/db/atlas";
import { duration, label, listSchema } from "../../backend/lib/domain";
import { Breadcrumb, ProfileCard } from "../components/Atlas";
import { pageMetadata } from "../seo/metadata";
const guides: Record<string, { title: string; question: string; answer: string }> = {
  bitcoin: {
    title: "Bitcoin confirmations and finality",
    question: "How many confirmations does Bitcoin need?",
    answer: "Bitcoin has probabilistic finality. Each confirmation adds work an alternative chain would have to overtake. Six confirmations take about one hour at the modeled ten-minute interval. The appropriate depth depends on the transaction value, threat assumptions and your acceptance policy.",
  },
  ethereum: {
    title: "How long does Ethereum finality take?",
    question: "When is an Ethereum transaction finalized?",
    answer: "Two epochs total 12.8 minutes at 32 twelve-second slots per epoch. This is a baseline. Actual finality depends on which checkpoint includes the transaction and when validators finalize it.",
  },
  optimism: {
    title: "Optimism transaction finality on OP Mainnet",
    question: "When is an Optimism transaction final?",
    answer: "A sequencer receipt gives an early inclusion signal. Ethereum publication and finality provide a later checkpoint. An OP Mainnet bridge withdrawal has a separate proof and claim process.",
  },
  arbitrum: {
    title: "Arbitrum One transaction finality",
    question: "When is an Arbitrum One transaction final?",
    answer: "Arbitrum One receipts, Ethereum batch finality and the confirmed assertion used to claim a withdrawal are separate checkpoints. Choose the checkpoint that matches what you need to do next.",
  },
};
export const dynamic = "force-dynamic";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ chain: string }>;
}) {
  const c = await getChain((await params).chain);
  if (!c) notFound();
  return pageMetadata({
    title: guides[c.slug]?.title ?? `${c.name} finality & confirmation guide`,
    description: guides[c.slug]?.answer ?? c.summary,
    path: c ? `/chains/${c.slug}` : "/chains",
    indexable: !!c,
  });
}
export default async function ChainPage({
  params,
  searchParams,
}: {
  params: Promise<{ chain: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const c = await getChain((await params).chain);
  if (!c) notFound();
  const guide = guides[c.slug];
  const parsed = listSchema.safeParse(await searchParams);
  const f = parsed.success ? parsed.data : listSchema.parse({});
  const profiles = await listProfiles(f, c.id);
  const bands = await tiers(c.id);
  return (
    <>
      <Breadcrumb items={[{ label: c.name }]} />
      <header className="page-hero">
        <p className="eyebrow">CHAIN DOSSIER / {c.symbol}</p>
        <h1>
          {c.name}
          <em> finality.</em>
        </h1>
        <p className="lead">{guide?.answer ?? c.summary}</p>
        <div className="actions">
          <span className="badge">{label(c.finality_model)}</span>
          <Link
            className="button primary"
            href={`/simulator?profile=${profiles[0]?.id ?? ""}`}
          >
            Simulate a checkpoint ↗
          </Link>
        </div>
      </header>
      <dl className="metric-strip">
        <div>
          <dt>Block / execution assumption</dt>
          <dd>{duration(Number(c.block_seconds))}</dd>
        </div>
        <div>
          <dt>Default observation depth</dt>
          <dd>{c.parameters.defaultConfirmations}</dd>
        </div>
        <div>
          <dt>Checkpoint baseline</dt>
          <dd>
            {c.parameters.checkpointSeconds
              ? duration(c.parameters.checkpointSeconds)
              : "Probabilistic"}
          </dd>
        </div>
      </dl>
      <section className="section">
        <h2>{guide?.question ?? "Confirmation bands"}</h2>
        <p className="muted">
          Half-open ranges include the lower bound and exclude the upper bound.
          These are sample observation bands, not independently measured safety
          tiers.
        </p>
        <div className="table-wrap">
          <table>
            <caption className="sr-only">
              Confirmation bands for {c.name}
            </caption>
            <thead>
              <tr>
                <th>Observation</th>
                <th>Confirmations</th>
                <th>Policy band</th>
                <th>Interpretation</th>
              </tr>
            </thead>
            <tbody>
              {bands.map((b, i) => (
                <tr key={i}>
                  <th scope="row">{b.label}</th>
                  <td className="mono">{b.confirmations}</td>
                  <td>
                    <span className="badge">{b.risk_level}</span>
                  </td>
                  <td>{b.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="section">
        <h2>Choose a settlement path</h2>
        <form className="filter-bar">
          <label>
            Risk policy
            <select name="risk" defaultValue={f.risk ?? ""}>
              <option value="">All bands</option>
              <option value="balanced">Balanced</option>
              <option value="cautious">Cautious</option>
            </select>
          </label>
          <label>
            Maximum budget (seconds)
            <input
              name="maxDuration"
              type="number"
              min="0"
              max="31536000"
              defaultValue={f.maxDuration}
            />
          </label>
          <button className="button">Filter paths</button>
          <Link className="text-link" href={`/chains/${c.slug}`}>
            Reset
          </Link>
        </form>
        <div className="profile-grid">
          {profiles.slice(0, 20).map((p) => (
            <ProfileCard profile={p} key={p.id} />
          ))}
        </div>
        {!profiles.length && <p>No paths match these filters.</p>}
        {profiles.length > 20 && (
          <Link
            className="button"
            href={`?after=${profiles[19]?.id}${f.risk ? "&risk=" + f.risk : ""}${f.maxDuration !== undefined ? "&maxDuration=" + f.maxDuration : ""}`}
          >
            Next paths →
          </Link>
        )}
      </section>
      <aside className="source-note">
        <strong>Source & review</strong>
        <p>
          <a href={c.source_url} target="_blank" rel="noreferrer">
            Protocol documentation ↗
          </a>{" "}
          · Reviewed {String(c.reviewed_on).slice(0, 10)}. Operational timings
          and fees are explicit sample inputs.
        </p>
      </aside>
    </>
  );
}
