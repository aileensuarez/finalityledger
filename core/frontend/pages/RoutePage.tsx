import { notFound } from "next/navigation";
import Link from "next/link";
import { getProfile, getChain } from "../../backend/db/atlas";
import { duration } from "../../backend/lib/domain";
import { Breadcrumb, JsonLd } from "../components/Atlas";
import { pageMetadata } from "../seo/metadata";
import { absoluteUrl } from "../../urls";
import { site } from "../../site";
export const dynamic = "force-dynamic";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ chain: string; slug: string }>;
}) {
  const { chain, slug } = await params;
  const p = await getProfile(chain, slug);
  if (!p) notFound();
  return pageMetadata({
    title: p?.title ?? "Profile not found",
    description: p?.summary ?? "Settlement profile unavailable.",
    path: `/routes/${chain}/${slug}`,
    indexable: !!p,
  });
}
export default async function RoutePage({
  params,
}: {
  params: Promise<{ chain: string; slug: string }>;
}) {
  const { chain, slug } = await params;
  const p = await getProfile(chain, slug);
  const c = await getChain(chain);
  if (!p || !c) notFound();
  const url = absoluteUrl(`/routes/${chain}/${slug}`);
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        headline: p.title,
        description: p.summary,
        url,
        dateModified: String(c.reviewed_on).slice(0, 10),
        author: {
          "@type": "Person",
          name: "Aileen Suarez",
          url: "https://aileensuarez.dev",
        },
        about: { "@type": "Thing", name: c.name },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Atlas", item: site.url },
          { name: c.name, item: absoluteUrl(`/chains/${chain}`) },
          { name: p.title, item: url },
        ].map((x, i) => ({ "@type": "ListItem", position: i + 1, ...x })),
      },
    ],
  };
  return (
    <>
      <JsonLd data={data} />
      <Breadcrumb
        items={[
          { label: c.name, href: `/chains/${chain}` },
          { label: p.title },
        ]}
      />
      <header className="page-hero">
        <p className="eyebrow">SETTLEMENT PROFILE / {p.risk_tier}</p>
        <h1>{p.title}</h1>
        <p className="lead">{p.summary}</p>
        <Link className="button primary" href={`/simulator?profile=${p.id}`}>
          Run this scenario ↗
        </Link>
      </header>
      <dl className="metric-strip">
        <div>
          <dt>Additive scenario budget</dt>
          <dd>{duration(Number(p.duration_seconds))}</dd>
        </div>
        <div>
          <dt>Illustrative fees</dt>
          <dd>
            ${p.assumptions.stages.reduce((s, x) => s + x.feeUsd, 0).toFixed(2)}
          </dd>
        </div>
        <div>
          <dt>Policy band</dt>
          <dd>{p.risk_tier}</dd>
        </div>
      </dl>
      <section className="section split">
        <div>
          <h2>Follow the settlement timeline.</h2>
          <p>{p.notes}</p>
          <p>
            Execution uses this profile’s default observation count. The
            simulator lets you change it. The model adds the stages in sequence;
            it does not claim that every stage is independent or that outages
            are bounded.
          </p>
        </div>
        <ol className="timeline panel">
          {p.assumptions.stages.map((s, i) => (
            <li key={i}>
              <span>
                <small>STAGE {i + 1}</small>
                {s.name}
              </span>
              <strong>{duration(s.seconds)}</strong>
              <small>${s.feeUsd.toFixed(2)}</small>
            </li>
          ))}
        </ol>
      </section>
      <section className="section">
        <h2>What this profile does—and does not—say</h2>
        <div className="two-grid">
          <article className="panel">
            <h3>Explicit assumptions</h3>
            <p>
              Block intervals, fee budgets and publication delays are seeded
              examples. They let you compare a path consistently and reproduce a
              simulation.
            </p>
          </article>
          <article className="panel">
            <h3>Operational boundary</h3>
            <p>
              A time budget is not proof of finality. Verify checkpoint state,
              bridge eligibility and current protocol configuration before
              acting on a real transaction.
            </p>
          </article>
        </div>
      </section>
      <aside className="source-note">
        <strong>Primary source</strong>
        <p>
          <a href={c.source_url} target="_blank" rel="noreferrer">
            Read the protocol documentation ↗
          </a>{" "}
          · Source reviewed {String(c.reviewed_on).slice(0, 10)}.
        </p>
      </aside>
    </>
  );
}
