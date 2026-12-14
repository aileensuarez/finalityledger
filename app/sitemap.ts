import type { MetadataRoute } from "next";
import { absoluteUrl } from "../core/urls";
import { site } from "../core/site";
import { pages, isEnabled } from "../generated/features";
import { sitemapRecords } from "../core/backend/db/atlas";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (site.mode === "private") return [];
  const { chains, profiles } = await sitemapRecords();
  const extra = [
    ...chains.map((c) => `/chains/${c.slug}`),
    ...profiles.map((p) => `/routes/${p.chain_slug}/${p.slug}`),
  ];
  if (isEnabled("comparator"))
    for (let i = 0; i < chains.length; i++)
      for (let j = i + 1; j < chains.length; j++)
        extra.push(`/compare/${chains[i]!.slug}-vs-${chains[j]!.slug}`);
  return [
    ...pages
      .filter((p) => p.indexable && !p.path.includes("["))
      .map((p) => p.path),
    ...extra,
  ].map((path) => ({
    url: absoluteUrl(path),
    ...(path === "/" ? { lastModified: "2026-12-14" } : {}),
  }));
}
