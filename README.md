# FinalityLedger

**Included isn’t irreversible.** An educational blockchain finality, reorg-risk and cross-chain settlement atlas, built from [CodigoAi’s Next.js + PostgreSQL starter](https://github.com/codigoai-dev/starter-project-nextjs-postgres).

[Explore FinalityLedger’s blockchain finality atlas](https://finalityledger.codigoai.dev) · [Engineering notes](https://codigoai.dev/notes/finalityledger)

A server-rendered atlas for Bitcoin, Ethereum, OP Mainnet and Arbitrum One, with eight sample settlement paths and a PostgreSQL-backed simulator. No wallet connection, live RPC feed, third-party auth, queue, Redis, external search service or UI library.

[![FinalityLedger blockchain finality and settlement atlas](public/social.png)](https://finalityledger.codigoai.dev)

## Run locally

Requires Node 24+ and PostgreSQL with permission to install `btree_gist`. The application has five runtime packages: Next.js, React, React DOM, pg and zod.

```sh
npm ci
cp .env.example .env
# Set DATABASE_URL to a dedicated PostgreSQL database.
npm run migrate
npm run seed
npm run build
npm run start:local
```

Open **http://localhost:5193**. The production server loads the minified standalone build. The build prepares public assets and database maintenance scripts, and excludes private environment files from the deployment output. For editing, `npm run dev` is also available (the starter dev script uses port 3000 by default).

On the development Mac, `npm run db:local` can prepare an isolated PostgreSQL 19 cluster on loopback port 55439 **instead of copying .env.example**. It uses the already-installed `/Library/PostgreSQL/19/bin` binaries, generates a password, and writes ignored `.env` and `.local/` files. Set `PG_BIN` if your installed PostgreSQL binaries live elsewhere. It will not overwrite an existing .env. This is a local helper, not a production database provisioner.

Stop the local database with `PG_BIN/pg_ctl -D .local/postgres stop` (replace PG_BIN with the actual installation path). Stop Next.js with Ctrl+C.

## Architecture

```text
app/                    Next.js wiring: layouts, sitemap, robots, boundaries
core/
  backend/db/           pg pool, queries, migrations and idempotent seed
  backend/lib/          validated domain types and shared presentation helpers
  backend/actions.ts    validated, transactional simulation persistence
  frontend/pages/       hub, chain, settlement profile, simulator, methodology
features/
  risk/                 PoW catch-up approximation / checkpoint explanation
  settlement/           additive stage and fee estimator
  policy/               example value / use-case checkpoint selection
  comparator/           chain and settlement-path comparison pages
```

Core offers `simulator.results` and `atlas.compare` slots. Features consume core; core never imports feature implementations. Disable an add-on in its manifest and rebuild: its slot contributions disappear, and disabling comparator also removes its routes and sitemap entries. The atlas and saved scenario inputs still work with all add-ons disabled. Do not edit generated route files.

## Data integrity

- Normalized `chains`, `settlement_profiles`, `confirmation_tiers`, `policy_rules`, `simulation_runs` tables.
- JSONB contains versioned-by-code finality and timing/fee assumptions. Stored generated columns expose finality model, block interval, risk tier and duration to indexes.
- Chain and profile lists use ID keyset cursors (`after`), with bounded pages. Sitemap enumeration follows those cursors.
- `int4range` confirmation bands use `EXCLUDE USING gist (chain_id WITH =, risk_level WITH =, confirmations WITH &&)` backed by `btree_gist`. Adjacent half-open ranges can coexist; overlapping ranges for the same chain and risk band cannot.
- `npm run migrate` records transactional migrations under a PostgreSQL advisory lock. `npm run seed` is explicitly repeatable and updates the maintained sample snapshot without duplicating profiles.

## Modeling boundaries

Read `/methodology` before interpreting a result. The seed contains source-reviewed protocol context and **illustrative** execution budgets, batch delays, fees and policy bands. It is not a network monitor or transaction guarantee.

The risk engine implements the Bitcoin whitepaper section 11 Poisson approximation with an explicit attacker hash-share input. It never invents a PoS or L2 reversal probability. Fixed checkpoint/rollup scores are illustrative category markers, not measured risk or rankings. Economic finality and canonical bridge withdrawal eligibility are different checkpoints. Stage sums are a serial budget, not an SLA or a claim that stages never overlap.

Primary references (reviewed 9 December 2026):

- [Bitcoin payment processing](https://developer.bitcoin.org/devguide/payment_processing.html) and [whitepaper, section 11](https://bitcoin.org/bitcoin.pdf).
- [Ethereum proof of stake](https://ethereum.org/developers/docs/consensus-mechanisms/pos/).
- [OP Stack withdrawals](https://specs.optimism.io/protocol/withdrawals.html).
- [Arbitrum withdrawal monitoring](https://developer.arbitrum.io/arbitrum-bridge/withdrawal-monitoring).

Changing protocol versions or live conditions requires reviewing these assumptions. Arbitrum’s sample challenge is 45,818 parent blocks at 12 seconds (~6.4 days), with posting/assertion cadence separate. OP’s sample uses seven days after proving.

## Public simulator & privacy

Zod validates Server Action input and domain JSON. SQL values are parameterized. Next.js checks Server Action origins; API wiring retains the starter’s origin guard. The action body limit is 16 KB. Errors shown to visitors never expose database details.

Anonymous writes are capped globally at 60 accepted simulations per minute using a transaction-level advisory lock and indexed time query. This shared demo budget is intentionally simple: it prevents unbounded accepted writes but is not full distributed abuse protection. Consider per-client controls at your hosting boundary for an exposed service.

Scenarios retain their original input, policy data and model assumptions for reproducibility. No wallet address, IP address or user agent is stored by this application. Anyone with a scenario UUID link can read it. Do not enter sensitive values. Old runs are deleted on successful writes after 30 days; run `npm run cleanup` daily for maintenance even when there are no submissions. The app does not ship an external scheduler.

## SEO & deployment

Every public content page has server-rendered content, unique metadata, canonical URLs and social artwork. Settlement profiles include TechArticle and BreadcrumbList JSON-LD. Comparison pages share one normalized canonical for each pair. The simulator and its saved runs are noindex and excluded from the sitemap.

Local/default configuration is **private/noindex**. Before a deliberate public deployment, set `SITE_URL` to the real HTTPS origin and `INDEXABLE=true`, then rebuild and restart. Check `/robots.txt`, `/sitemap.xml`, canonicals and social-image URLs. Use persistent PostgreSQL, HTTPS, a narrowly privileged application role, backups and your host’s process supervision. No cloud resources or domain have been provisioned by this project.

## Verification

```sh
npm run check       # manifest, ownership and dependency contracts
npm run typecheck   # strict TypeScript + noUncheckedIndexedAccess
npm test            # domain and add-on algorithm tests
npm run test:db     # real PostgreSQL, rollback-only checks
npm run build       # optimized Next.js build
```

Database tests use your configured dedicated database and roll back their fixtures. They verify range exclusion and adjacent boundaries, generated columns, seed idempotence, keyset traversal, parameterized inputs and simulation inserts. Browser checks should cover all page types, form persistence/error states, keyboard navigation, narrow layouts and reduced motion. The initial local audit is recorded in `docs/VERIFICATION.md`.

## License

MIT. Original starter by Aileen Suarez / CodigoAi; preserve `LICENSE`. Protocol marks and referenced documentation remain their owners’ work. No third-party font, icon or diagram runtime is downloaded by the application.

GitHub Actions runs an isolated PostgreSQL-backed verification workflow on pushes and pull requests. It does not deploy the site. `node scripts/verify-feature-removal.mjs` also exercises an all-add-ons-disabled build and restores the manifests afterward; stop any running Next.js server first because it rebuilds `.next/`.

For a subpath deployment, set NEXT_PUBLIC_BASE_PATH (for example /atlas) before building. SITE_URL is the origin; metadata, assets and sitemap entries include the base path. Local previews remain noindex; explicitly set INDEXABLE=true only for a public deployment.

Feature manifests can declare `requestGuard`, naming an async `(path: string) => Promise<boolean>` export from their `backend/index.ts`. The registry generates guard wiring only for active modules; returning true means a missing record. Comparator owns its comparison guard. Core owns only chain/profile record checks. Root `proxy.ts` composes both without core importing optional features.

`npm run test:features -- --remove` additionally tests actual removal of all optional feature folders, restoring them afterward. Stop previews first; both feature verification modes rebuild `.next/`.

For production, deploy `.next/standalone/` with Node 24+, supply DATABASE_URL and SITE_URL through the service environment, and run `node server.js` with HOSTNAME=127.0.0.1 and PORT set behind your HTTPS proxy. INDEXABLE=true explicitly enables public indexing. Run database migrations before switching releases and schedule `node scripts/cleanup.mjs` daily; maintain PostgreSQL backups. `npm start` starts the same output from a source checkout, bound to loopback by default (override LISTEN_HOST when your host requires it).

The public header switches to a native Menu disclosure at 800px and below. Links remain usable without JavaScript. After hydration, Escape, outside clicks, route changes and returning to desktop close the menu; keyboard dismissal returns focus to its summary.

The footer’s Contact engineer link opens [CodigoAi’s enquiry form](https://codigoai.dev/contact?project=finalityledger) with FinalityLedger preselected. Form handling remains on CodigoAi; no contact form or email configuration is copied into this application.
