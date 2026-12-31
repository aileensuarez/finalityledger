import AtlasTool from '../components/AtlasTool';
import { Suspense } from "react";
import Link from "next/link";
import { listChains, listProfiles, atlasStats } from "../../backend/db/atlas";
import { listSchema } from "../../backend/lib/domain";
import { ChainCard, JsonLd, ProfileCard } from "../components/Atlas";
import { site } from "../../site";
import { absoluteUrl } from "../../urls";
import { aileenPerson, pageMetadata } from "../seo/metadata";
import { Slot } from "../../../generated/slots";
export const dynamic = "force-dynamic";
export const metadata = pageMetadata({
  title: "Blockchain finality & settlement atlas",
  description:
    "Explore Bitcoin, Ethereum and rollup finality. Compare confirmation checkpoints, settlement assumptions and cross-chain withdrawal stages.",
  path: "/",
});
async function loadListing(searchParams: Promise<Record<string, string | undefined>>) {
  const valid = listSchema.safeParse(await searchParams);
  const filters = valid.success ? valid.data : listSchema.parse({});
  return { filters, chains: await listChains(filters) };
}

export default function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  // Register before the streamed cards hydrate. The tool shares their filtered query.
  const listing = loadListing(searchParams);
  return (
    <>
      <AtlasTool listing={listing} />
      {site.mode === "public" && (
        <JsonLd data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              "@id": `${site.url}#website`,
              name: site.name,
              url: site.url,
              publisher: { "@id": aileenPerson["@id"] },
            },
            aileenPerson,
            {
              "@type": "WebApplication",
              "@id": absoluteUrl("/simulator#app"),
              name: "FinalityLedger settlement simulator",
              url: absoluteUrl("/simulator"),
              description: "Explore educational blockchain settlement scenarios for Bitcoin, Ethereum, OP Mainnet and Arbitrum One.",
              applicationCategory: "EducationalApplication",
              operatingSystem: "Any",
              browserRequirements: "Requires JavaScript",
              isAccessibleForFree: true,
              offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
              image: absoluteUrl("/social.png"),
              creator: { "@id": aileenPerson["@id"] },
              isPartOf: { "@id": `${site.url}#website` },
            },
          ],
        }} />
      )}
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="live-dot" /> A FIELD GUIDE TO SETTLEMENT
          </p>
          <h1>
            Blockchain finality
            <br />
            <em>and settlement</em>
          </h1>
          <p className="eyebrow">Included isn’t irreversible.</p>
          <p className="lead">
            Trace the space between a transaction landing and a settlement you
            can reason about. Models, checkpoints and trade-offs—made visible.
          </p>
          <div className="actions">
            <Link className="button primary" href="/simulator">
              Open the simulator <span>↗</span>
            </Link>
            <a className="button" href="#chains">
              Explore the atlas ↓
            </a>
          </div>
          <p className="micro">
            SOURCE-REVIEWED SNAPSHOTS · NO WALLET REQUIRED
          </p>
        </div>
        <div
          className="hero-visual"
          aria-label="Illustrative progression from inclusion through observation to finality"
        >
          <div className="visual-top">
            <span>SETTLEMENT TRACE</span>
            <span className="badge">ILLUSTRATIVE</span>
          </div>
          <ol className="depth-chart">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <li key={n} style={{ "--h": `${30 + n * 11}%` } as React.CSSProperties}>
                <b>{n === 6 ? "FINAL" : `${n} conf`}</b>
              </li>
            ))}
          </ol>
          <div className="trace-labels">
            <span>Execution</span>
            <span>Observation</span>
            <span>Settlement</span>
          </div>
          <div className="visual-metric">
            <span>CONFIDENCE IS A PROCESS</span>
            <strong>Not a timestamp.</strong>
          </div>
          <p>Different chains. Different guarantees.</p>
        </div>
      </section>
      <Suspense fallback={<div className="loading-state" role="status">Loading the atlas…</div>}>
        <AtlasContent listing={listing} />
      </Suspense>
    </>
  );
}

async function AtlasContent({ listing }: { listing: ReturnType<typeof loadListing> }) {
  const { filters, chains } = await listing;
  const profiles = await listProfiles({});
  const stats = await atlasStats();
  const shown = chains.slice(0, 20);
  return (
    <>
      <div className="stats-strip">
        <div>
          <strong>{String(stats.chains).padStart(2, "0")}</strong>
          <span>TRACKED CHAINS</span>
        </div>
        <div>
          <strong>{String(stats.models).padStart(2, "0")}</strong>
          <span>FINALITY MODELS</span>
        </div>
        <div>
          <strong>{String(stats.profiles).padStart(2, "0")}</strong>
          <span>SETTLEMENT PROFILES</span>
        </div>
        <div>
          <strong>∞</strong>
          <span>QUESTIONS WORTH ASKING</span>
        </div>
      </div>
      <section id="chains" className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">01 / THE ATLAS</p>
            <h2>Understand the guarantee.</h2>
          </div>
          <span className="muted">A receipt is only the beginning.</span>
        </div>
        <form className="filter-bar" method="get" {...{
          toolname: "filter_finality_atlas",
          tooldescription: "Select a finality model to narrow the visible chain cards. The user applies the filter.",
        }}>
          <label>
            Finality model
            <select name="model" defaultValue={filters.model ?? ""}>
              <option value="">All finality models</option>
              <option value="pow">Probabilistic PoW</option>
              <option value="checkpoint">Economic checkpoints</option>
              <option value="optimistic">Optimistic rollup</option>
            </select>
          </label>
          <button className="button">Filter atlas</button>
          <Link href="/" className="text-link">
            Reset
          </Link>
        </form>
        <div className="chain-grid">
          {shown.map((c) => (
            <ChainCard chain={c} key={c.id} />
          ))}
        </div>
        {!shown.length && (
          <p>No chains match this filter. Reset to explore the full atlas.</p>
        )}
        {chains.length > 20 && (
          <Link
            className="button"
            href={`/?after=${shown.at(-1)?.id}&${filters.model ? "model=" + filters.model : ""}#chains`}
          >
            Next chains →
          </Link>
        )}
      </section>
      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">02 / FOLLOW THE PATH</p>
            <h2>Settlement, stage by stage.</h2>
          </div>
          <Link className="text-link" href="/simulator">
            Test your assumptions ↗
          </Link>
        </div>
        <div className="profile-grid">
          {profiles.slice(0, 4).map((p) => (
            <ProfileCard profile={p} key={p.id} />
          ))}
        </div>
      </section>
      <section className="section split">
        <div>
          <p className="eyebrow">03 / THE IMPORTANT DISTINCTION</p>
          <h2>
            Fast execution.
            <br />
            Slower certainty.
          </h2>
          <p className="lead">
            A rollup receipt can arrive in seconds. A canonical withdrawal may
            require days. Both can be true.
          </p>
          <Link className="text-link" href="/methodology">
            Read the modeling notes ↗
          </Link>
        </div>
        <div className="panel checkpoints">
          <div>
            <span>01</span>
            <p>
              <strong>Included</strong>Your transaction appears in a block or
              sequencer receipt.
            </p>
          </div>
          <div>
            <span>02</span>
            <p>
              <strong>Observed</strong>Additional work, attestations or L1
              publication adds context.
            </p>
          </div>
          <div>
            <span>03</span>
            <p>
              <strong>Settled for a purpose</strong>A checkpoint meets an
              explicit policy and its assumptions.
            </p>
          </div>
        </div>
      </section>
      <Slot name="atlas.compare" />
      <aside className="notice">
        Educational scenario models, not live chain monitoring or transaction
        guarantees. Every network has failure modes outside a confirmation
        counter. <Link href="/methodology">See the assumptions.</Link>
      </aside>
    </>
  );
}
