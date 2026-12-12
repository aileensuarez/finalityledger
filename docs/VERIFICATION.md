# Local implementation verification

9 December 2026. Node 26.14.0, installed PostgreSQL 19.0, Next.js 16.4.6. GitHub CI is configured for Node 24 and PostgreSQL 18, but has not run because implementation has not been pushed.

## Passed

- Optimized `npm run build`, strict TypeScript / `noUncheckedIndexedAccess`, and starter ownership/manifest checks.
- Seven domain/engine tests: input boundaries and injection strings, finality discriminants, known PoW probability case, depth/hash-share behavior, large-depth numerical stability, no invented PoS probability, withdrawal stages, and half-open policy value bands.
- Real PostgreSQL rollback-only integration test: generated filtering fields, GiST exclusion rejecting overlap (SQLSTATE 23P01), acceptance of adjacent ranges, idempotent seed, keyset traversal without duplicate IDs, parameterized query injection resistance, and simulation insert.
- All four optional modules disabled, real production build: 15 core content routes render, comparison returns 404, comparison links disappear and public sitemap follows feature availability. Manifests restored afterward.
- All modules enabled: 21 content routes return 200 with distinct titles, canonical/description tags, one H1 each, and profile TechArticle/BreadcrumbList JSON-LD.
- Public indexing configuration on a test-only `.example` origin: chain/profile/comparison sitemap entries present; simulator excluded. Local default restored to private/noindex, with empty sitemap.
- Browser workflow: actual Server Action submits and PostgreSQL-persisted Bitcoin and OP canonical-withdrawal scenarios; result UUID links survive reload. OP result correctly distinguishes checkpoint risk from a seven-day challenge budget. Profile-specific confirmation defaults update on selection.
- Browser visits covered hub, chain, settlement profile, comparison, simulator and methodology. Compared settlement-path choices through the real GET form. No captured console errors.
- Desktop, 768px tablet and 390px phone checks on relevant hub/simulator/comparison views: no document-level horizontal overflow. Narrow layouts stack controls and cards. Focus styles and labeled native controls are present. Motion is finite and disabled by reduced-motion CSS.
- npm install audit reported zero known vulnerabilities at install time. This is not a comprehensive security audit.

## Limits and next deployment work

No live chain or fee feed. Timings, fees, category scores and policies are educational snapshots with explicit assumptions. No production host, DNS, production database or scheduler has been provisioned. The local cluster is isolated from other databases. Review protocol updates, configure HTTPS and SITE_URL/INDEXABLE deliberately, schedule the 30-day cleanup command, configure backups and hosting-level abuse controls, and run production smoke checks before public launch. The repository has an MIT license inherited from the starter.


## Subpath and optional-module checks — 11 December 2026

The production build passed with a deployment subpath. Twenty public content routes passed canonical, favicon/social-image URL and indexability checks; simulator pages stayed noindex and missing records returned 404. Request guard wiring imports only active modules. Core pages also built and served with every optional module disabled and physically removed; all manifests/folders were restored. Nine unit tests and the rollback-only PostgreSQL test passed. Clear stale .next route types before optional-module verification and stop any active preview first. Host showcase controls are not part of this source tree.

`npm run test:actions` submits both ordinary HTML and hydrated Server Actions, verifies persisted results and checks that redirects contain the configured mount path exactly once. Set TEST_ORIGIN to the running app URL and EXPECTED_PUBLIC_URL to its canonical public root when testing behind a proxy. It writes two anonymous numerical scenarios; use an isolated test database or a deliberate deployment smoke test.

## Responsive navigation, 12 December 2026

The public header now keeps the brand and a native Menu disclosure on one row at 800px and below, with the original horizontal links above that breakpoint. This is core shell functionality and uses the existing generated navigation list. Native details/summary supports pre-hydration and no-JavaScript navigation; the small client boundary adds Escape/outside-click dismissal, selection and route-change cleanup, and closing when returning to desktop.

Nine existing tests and the production build passed. Real browser checks at 375px and 320px had no horizontal overflow and retained 44px menu link targets. Keyboard Escape closed the dropdown and returned focus to its summary; outside click and selecting Simulator closed it, and desktop restored the horizontal links. The public application contains no CodigoAi dock or host adapter changes.
