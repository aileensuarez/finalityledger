import Link from "next/link";
import {
  duration,
  label,
  type Chain,
  type Profile,
} from "../../backend/lib/domain";
export function ChainCard({ chain: c }: { chain: Chain }) {
  return (
    <article className="chain-card" data-model={c.finality_model}>
      <div className="card-top">
        <span className={`chain-mark ${c.slug}`}>{c.symbol}</span>
        <span className="badge" data-model={c.finality_model}>
          {label(c.finality_model)}
        </span>
      </div>
      <h3>
        <Link href={`/chains/${c.slug}`}>
          {c.name} <span>↗</span>
        </Link>
      </h3>
      <p>{c.summary}</p>
      <div className="card-bottom">
        <div>
          <span>Block interval</span>
          <strong>{duration(Number(c.block_seconds))}</strong>
        </div>
        <div>
          <span>Default depth</span>
          <strong>{c.parameters.defaultConfirmations}{" "}
            {c.parameters.defaultConfirmations === 1 ? "block" : "blocks"}</strong>
        </div>
        {c.parameters.checkpointSeconds > 0 && (
          <div>
            <span>Checkpoint</span>
            <strong>{duration(c.parameters.checkpointSeconds)}</strong>
          </div>
        )}
      </div>
    </article>
  );
}
export function ProfileCard({ profile: p }: { profile: Profile }) {
  return (
    <article className="profile-card">
      <span className="eyebrow">
        {p.chain_name} / {p.risk_tier}
      </span>
      <h3>
        <Link href={`/routes/${p.chain_slug}/${p.slug}`}>{p.title} ↗</Link>
      </h3>
      <p>{p.summary}</p>
      <div className="card-bottom">
        <div>
          <span>Scenario budget</span>
          <strong>{duration(Number(p.duration_seconds))}</strong>
        </div>
        <div>
          <span>Stages</span>
          <strong>{p.assumptions.stages.length}</strong>
        </div>
      </div>
    </article>
  );
}
export function Breadcrumb({
  items,
}: {
  items: { label: string; href?: string }[];
}) {
  return (
    <nav className="breadcrumb" aria-label="Breadcrumb">
      <ol>
        <li>
          <Link href="/">Atlas</Link>
        </li>
        {items.map((item, i) => (
          <li key={i}>
            {item.href ? (
              <Link href={item.href}>{item.label}</Link>
            ) : (
              <span aria-current="page">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
