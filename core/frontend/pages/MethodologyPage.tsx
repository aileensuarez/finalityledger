import { pageMetadata } from "../seo/metadata";
export const metadata = pageMetadata({
  title: "Bitcoin double-spend probability and blockchain finality methodology",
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
          Blockchain finality methodology
          <br />
          <em>Calculations and assumptions</em>
        </h1>
        <p>FinalityLedger is a CodigoAi educational project by Aileen Suarez. It uses published protocol sources and seeded scenarios to explain how settlement works. Scenario values are illustrative.</p>
        <p className="lead">
          Finality is a property of a protocol under assumptions. Settlement is
          also a decision about what you need to do next.
        </p>
        <a href="#privacy">Read about simulator privacy</a>
      </header>
      <section>
        <h2>01 / Bitcoin double-spend probability model</h2>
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
        <h2>04 / Fees and example policies</h2>
        <p>
          Bitcoin results show a modeled probability, including scientific notation for small
          values. The proof-of-stake and rollup models identify the checkpoint to verify.
          USD fees, batch delays and transaction values are illustrative inputs.
          Policy examples are discussion aids, not safety guarantees or
          financial recommendations.
        </p>
      </section>
      <section className="methodology-privacy" id="privacy" aria-labelledby="privacy-title">
        <h2 id="privacy-title">05 / Simulator privacy</h2>
        <p>
          The simulator downloads public model data and calculates results in this browser tab.
          The last scenario is kept in the tab’s session storage when available. Scenario inputs
          and results stay off the server. Older shared scenario links have been retired.
        </p>
        <p>Hosting and network providers process ordinary requests to deliver and protect the service.</p>
        <p>
          Aileen Suarez operates FinalityLedger. For privacy questions or requests, email{' '}
          <a href="mailto:hello@codigoai.dev">hello@codigoai.dev</a>. When you use the project contact form, the{' '}
          <a href="https://codigoai.dev/privacy#enquiries">CodigoAi enquiry notice</a> applies.
        </p>
      </section>
    </article>
  );
}
