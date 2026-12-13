import Link from "next/link";
export default function CompareLinks() {
  return (
    <section className="section">
      <div className="section-head">
        <div>
          <p className="eyebrow">04 / SIDE BY SIDE</p>
          <h2>Different paths. Clear trade-offs.</h2>
        </div>
      </div>
      <div className="compare-links">
        {[
          ["bitcoin-vs-ethereum", "Bitcoin vs Ethereum"],
          ["bitcoin-vs-optimism", "Bitcoin vs OP Mainnet"],
          ["bitcoin-vs-arbitrum", "Bitcoin vs Arbitrum One"],
          ["ethereum-vs-optimism", "Ethereum vs OP Mainnet"],
          ["ethereum-vs-arbitrum", "Ethereum vs Arbitrum One"],
          ["optimism-vs-arbitrum", "OP Mainnet vs Arbitrum One"],
        ].map(([slug, name]) => <Link key={slug} href={`/compare/${slug}`}>{name} finality ↗</Link>)}
      </div>
    </section>
  );
}
