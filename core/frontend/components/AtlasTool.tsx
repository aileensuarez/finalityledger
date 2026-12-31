'use client';

import { useMemo } from 'react';
import { usePublicTool } from '../publicTool';
import type { Chain } from '../../backend/lib/domain';

export default function AtlasTool({ chains }: { chains: Chain[] }) {
  usePublicTool(useMemo(() => ({
    name: 'compare_finality_models',
    description: 'Compare the current atlas chains, checkpoint requirements, withdrawal delays and source review dates. Educational scenarios only.',
    fields: {},
    execute: () => ({
      chains: chains.map(chain => ({
        name: chain.name, slug: chain.slug, summary: chain.summary, model: chain.parameters,
        reviewed: chain.reviewed_on, source: chain.source_url, url: '/chains/' + chain.slug,
      })),
      simulator: '/simulator', methodology: '/methodology',
    }),
  }), [chains]));
  return null;
}
