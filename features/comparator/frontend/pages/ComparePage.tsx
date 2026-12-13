import { notFound } from "next/navigation";
import Link from "next/link";
import { getChain, listProfiles } from "../../../../core/backend/db/atlas";
import { duration, label } from "../../../../core/backend/lib/domain";
import { Breadcrumb } from "../../../../core/frontend/components/Atlas";
import { pageMetadata } from "../../../../core/frontend/seo/metadata";
import { compare } from "../../backend/lib/compare";
export const dynamic = "force-dynamic";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ pair: string }>;
}) {
  const pair = (await params).pair;
  const [left, right] = pair.split("-vs-");
  const a = await getChain(left ?? "");
  const b = await getChain(right ?? "");
  if (!a || !b || a.id === b.id) notFound();
  return pageMetadata({
    title:
      a && b
        ? `${a.name} vs ${b.name}: finality & settlement`
        : "Comparison unavailable",
    description:
      a && b
        ? `Compare ${a.name} and ${b.name} finality checkpoints, inclusion intervals and settlement paths.`
        : "Choose two different chains.",
    path:
      a && b
        ? `/compare/${Number(a.id) < Number(b.id) ? a.slug + "-vs-" + b.slug : b.slug + "-vs-" + a.slug}`
        : `/compare/${pair}`,
    indexable: !!a && !!b && a.id !== b.id,
  });
}
export default async function ComparePage({
  params,
  searchParams,
}: {
  params: Promise<{ pair: string }>;
  searchParams: Promise<{ leftProfile?: string; rightProfile?: string }>;
}) {
  const [left, right] = (await params).pair.split("-vs-");
  const a = await getChain(left ?? "");
  const b = await getChain(right ?? "");
  if (!a || !b || a.id === b.id) notFound();
  const rows = compare(a, b);
  const selections = await searchParams;
  const profilesA = await listProfiles({}, a.id);
  const profilesB = await listProfiles({}, b.id);
  const pa =
    profilesA.find((p) => p.slug === selections.leftProfile) ?? profilesA[0];
  const pb =
    profilesB.find((p) => p.slug === selections.rightProfile) ?? profilesB[0];
  return (
    <>
      <Breadcrumb
        items={[{ label: "Compare" }, { label: `${a.name} vs ${b.name}` }]}
      />
      <header className="page-hero">
        <p className="eyebrow">SIDE-BY-SIDE / DIFFERENT GUARANTEES</p>
        <h1>
          {a.name}
          <em> vs </em>
          {b.name} finality
        </h1>
        <p className="lead">
          A faster receipt is not a stronger finality guarantee. Compare the
          checkpoints and the purpose of each path.
        </p>
      </header>
      <div className="table-wrap">
        <table>
          <caption>Protocol and scenario comparison</caption>
          <thead>
            <tr>
              <th>Dimension</th>
              <th>{a.name}</th>
              <th>{b.name}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Finality model</th>
              {[a, b].map((c) => (
                <td key={c.id}>{label(c.finality_model)}</td>
              ))}
            </tr>
            <tr>
              <th scope="row">Execution interval assumption</th>
              {rows.map((c) => (
                <td key={c.name} className="mono">
                  {duration(c.blockSeconds)}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">Checkpoint baseline</th>
              {rows.map((c) => (
                <td key={c.name}>
                  {c.checkpointSeconds
                    ? duration(c.checkpointSeconds)
                    : "Probabilistic; no fixed finality"}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">Withdrawal challenge</th>
              {rows.map((c) => (
                <td key={c.name}>
                  {c.withdrawalSeconds
                    ? duration(c.withdrawalSeconds)
                    : "Not an optimistic withdrawal"}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <section className="section">
        <h2>Compare settlement paths</h2>
        <form className="filter-bar">
          <label>
            {a.name} path
            <select name="leftProfile" defaultValue={pa?.slug}>
              {profilesA.map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            {b.name} path
            <select name="rightProfile" defaultValue={pb?.slug}>
              {profilesB.map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.title}
                </option>
              ))}
            </select>
          </label>
          <button className="button">Compare paths</button>
        </form>
        <div className="two-grid">
          {[pa, pb].map(
            (p) =>
              p && (
                <article key={p.id} className="panel">
                  <h3>{p.title}</h3>
                  <strong className="big-metric">
                    {duration(Number(p.duration_seconds))}
                  </strong>
                  <p>{p.notes}</p>
                  <Link
                    className="text-link"
                    href={`/routes/${p.chain_slug}/${p.slug}`}
                  >
                    Inspect assumptions ↗
                  </Link>
                </article>
              ),
          )}
        </div>
      </section>
      <aside className="notice">
        Compare like-for-like purposes. The policy bands and numerical budgets
        are examples; they are not a ranking of network safety.
      </aside>
    </>
  );
}
