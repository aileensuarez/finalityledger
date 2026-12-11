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
        <Link href="/compare/bitcoin-vs-ethereum">
          Bitcoin <span>vs</span> Ethereum ↗
        </Link>
        <Link href="/compare/ethereum-vs-optimism">
          Ethereum <span>vs</span> OP Mainnet ↗
        </Link>
        <Link href="/compare/optimism-vs-arbitrum">
          OP Mainnet <span>vs</span> Arbitrum ↗
        </Link>
      </div>
    </section>
  );
}
