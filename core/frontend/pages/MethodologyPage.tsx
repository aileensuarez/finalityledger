import { pageMetadata } from "../seo/metadata";
export const metadata = pageMetadata({
  title: "Methodology, assumptions & sources",
  description:
    "How FinalityLedger models PoW catch-up probability, economic checkpoints and optimistic withdrawals. Learn the limits of each educational scenario.",
  path: "/methodology",
});
export default function MethodologyPage() {
  return (
    <article className="prose">
      <header className="page-hero">
        <p className="eyebrow">MODEL NOTES / VERSION 1</p>
        <h1>
          Know the limits.
          <br />
          <em>Then use the model.</em>
        </h1>
        <p className="lead">
          Finality is a property of a protocol under assumptions. Settlement is
          also a decision about what you need to do next.
        </p>
      </header>
      <section>
        <h2>01 / Probabilistic proof of work</h2>
        <p>
          The risk module implements the Poisson catch-up approximation in
          section 11 of the Bitcoin whitepaper. The attacker share q is an
          explicit scenario input. Confirmations add expected waiting time at
          the chosen mean interval. The result is not the measured probability
          that a real transaction will reverse.
        </p>
        <pre>
          p = 1 − q; λ = z × q / p
          {`
`}
          P ≈ 1 − Σ Poisson(k; λ) × [1 − (q/p)^(z−k)]
        </pre>
        <p>
          Constant independent hash rates, honest-chain growth and the
          attacker’s starting position are simplifying assumptions. Network
          partitioning, exchange custody and changing hash power are not
          captured.
        </p>
        <a href="https://bitcoin.org/bitcoin.pdf">
          Bitcoin whitepaper, section 11 ↗
        </a>
      </section>
      <section>
        <h2>02 / Economic checkpoint finality</h2>
        <p>
          Ethereum’s sample uses 12-second slots and a two-epoch baseline (768
          seconds). Transaction placement and validator participation affect the
          real wait. The simulator does not convert an arbitrary confirmation
          depth into a reversal percentage. Read an actual finalized checkpoint
          before operational use.
        </p>
        <a href="https://ethereum.org/developers/docs/consensus-mechanisms/pos/">
          Ethereum consensus documentation ↗
        </a>
      </section>
      <section>
        <h2>03 / Rollup publication is not withdrawal</h2>
        <p>
          The OP sample uses a seven-day challenge allowance after proving. The
          Arbitrum sample uses 45,818 L1 blocks at 12 seconds (~6.4 days), with
          posting and assertion cadence potentially extending eligibility. These
          are distinct from L1-finalized data publication and from
          liquidity-provider fast bridges.
        </p>
        <p>
          <a href="https://specs.optimism.io/protocol/withdrawals.html">
            OP withdrawal specification ↗
          </a>{" "}
          ·{" "}
          <a href="https://developer.arbitrum.io/arbitrum-bridge/withdrawal-monitoring">
            Arbitrum withdrawal monitoring ↗
          </a>
        </p>
      </section>
      <section>
        <h2>04 / Scores, fees & example policies</h2>
        <p>
          A PoW score is the modeled percentage rounded to an integer.
          Checkpoint/rollup scores are fixed, illustrative category markers
          (30/65), not measured risk or rankings between networks. USD fees,
          batch delays and transaction values are assumptions, not live quotes.
          Policy examples are discussion aids, not safety guarantees or
          financial recommendations.
        </p>
      </section>
      <section>
        <h2>05 / Data provenance & privacy</h2>
        <p>
          Protocol sources were reviewed on 9 December 2026. All operational
          budgets are seeded sample scenarios, with no live RPC monitoring.
          Simulation inputs and a snapshot of assumptions are stored for 30
          days. No wallet address, IP address or user agent is stored by this
          application. Anyone with a simulation link can read it; do not enter
          sensitive values. Simulator pages are excluded from indexing.
        </p>
      </section>
    </article>
  );
}
