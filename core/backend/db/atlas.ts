import { query } from "./client";
import {
  finalitySchema,
  assumptionsSchema,
  listSchema,
  type Chain,
  type Profile,
  type Rule,
} from "../lib/domain";
export async function listChains(raw: unknown = {}) {
  const f = listSchema.parse(raw);
  const rows = await query<Chain>(
    "SELECT * FROM chains WHERE id>$1 AND ($2::text IS NULL OR finality_model=$2) ORDER BY id LIMIT 21",
    [f.after, f.model ?? null],
  );
  return rows.map((c) => ({
    ...c,
    parameters: finalitySchema.parse(c.parameters),
  }));
}
export async function getChain(slug: string) {
  if (!/^[a-z0-9-]{1,60}$/.test(slug)) return null;
  const rows = await query<Chain>("SELECT * FROM chains WHERE slug=$1", [slug]);
  const c = rows[0];
  return c ? { ...c, parameters: finalitySchema.parse(c.parameters) } : null;
}
export async function listProfiles(
  raw: unknown = {},
  chainId: string | null = null,
) {
  const f = listSchema.parse(raw);
  const rows = await query<Profile>(
    `SELECT p.*,c.slug AS chain_slug,c.name AS chain_name,c.parameters FROM settlement_profiles p JOIN chains c ON c.id=p.chain_id WHERE p.id>$1 AND ($2::bigint IS NULL OR p.chain_id=$2) AND ($3::text IS NULL OR p.risk_tier=$3) AND ($4::numeric IS NULL OR p.duration_seconds<=$4) ORDER BY p.id LIMIT 21`,
    [f.after, chainId, f.risk ?? null, f.maxDuration ?? null],
  );
  return rows.map((p) => ({
    ...p,
    parameters: finalitySchema.parse(p.parameters),
    assumptions: assumptionsSchema.parse(p.assumptions),
  }));
}
export async function getProfile(chain: string, slug: string) {
  const rows = await query<Profile>(
    "SELECT p.*,c.slug AS chain_slug,c.name AS chain_name,c.parameters FROM settlement_profiles p JOIN chains c ON c.id=p.chain_id WHERE c.slug=$1 AND p.slug=$2",
    [chain, slug],
  );
  const p = rows[0];
  return p
    ? {
        ...p,
        parameters: finalitySchema.parse(p.parameters),
        assumptions: assumptionsSchema.parse(p.assumptions),
      }
    : null;
}
export async function profileById(id: number) {
  const rows = await query<{ chain_slug: string; slug: string }>(
    "SELECT c.slug AS chain_slug,p.slug FROM settlement_profiles p JOIN chains c ON c.id=p.chain_id WHERE p.id=$1",
    [id],
  );
  const r = rows[0];
  return r ? getProfile(r.chain_slug, r.slug) : null;
}
export async function rules(chainId: string) {
  return query<Rule>(
    "SELECT confirmations,checkpoint,rationale,minimum_value,maximum_value,use_case FROM policy_rules WHERE chain_id=$1 ORDER BY use_case,minimum_value,id LIMIT 100",
    [chainId],
  );
}
export async function tiers(chainId: string) {
  return query<{
    label: string;
    confirmations: string;
    risk_level: string;
    notes: string;
  }>(
    "SELECT label,confirmations::text,risk_level,notes FROM confirmation_tiers WHERE chain_id=$1 ORDER BY lower(confirmations),id LIMIT 100",
    [chainId],
  );
}
export async function sitemapRecords() {
  let after = 0;
  const chains: Chain[] = [];
  for (;;) {
    const batch = await listChains({ after });
    chains.push(...batch);
    if (batch.length < 21) break;
    after = Number(batch.at(-1)!.id);
  }
  let cursor = 0;
  const profiles: Profile[] = [];
  for (;;) {
    const batch = await listProfiles({ after: cursor });
    profiles.push(...batch);
    if (batch.length < 21) break;
    cursor = Number(batch.at(-1)!.id);
  }
  return { chains, profiles };
}

export async function atlasStats() {
  const rows = await query<{
    chains: number;
    models: number;
    profiles: number;
  }>(
    `SELECT (SELECT count(*)::int FROM chains) AS chains,(SELECT count(DISTINCT finality_model)::int FROM chains) AS models,(SELECT count(*)::int FROM settlement_profiles) AS profiles`,
  );
  return rows[0]!;
}
