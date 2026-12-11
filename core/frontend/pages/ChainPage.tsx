import { notFound } from "next/navigation";
import Link from "next/link";
import { getChain, listProfiles, tiers } from "../../backend/db/atlas";
import { duration, label, listSchema } from "../../backend/lib/domain";
import { Breadcrumb, ProfileCard } from "../components/Atlas";
import { pageMetadata } from "../seo/metadata";
export const dynamic = "force-dynamic";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ chain: string }>;
}) {
  const c = await getChain((await params).chain);
  if (!c) notFound();
  return pageMetadata({
    title: c ? `${c.name} finality & confirmation guide` : "Chain not found",
    description: c?.summary ?? "This chain is not in the atlas.",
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
        <p className="lead">{c.summary}</p>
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
        <h2>Confirmation bands</h2>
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
