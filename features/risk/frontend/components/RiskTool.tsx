'use client';

import { useMemo } from 'react';
import type { Profile } from '../../../../core/backend/lib/domain';
import { usePublicTool } from '../../../../core/frontend/publicTool';
import { risk, formatProbability } from '../../backend/lib/calculate';

export default function RiskTool({ profiles }: { profiles: Profile[] }) {
  usePublicTool(useMemo(() => ({
    name: 'simulate_settlement',
    description: 'List settlement profiles or run the atlas model with explicit assumptions. No session data or wallet. Bitcoin requires an attacker share as a fraction.',
    fields: {
      profile: { type: 'string' as const, description: 'Profile ID returned by this tool', enum: profiles.map(p => String(p.id)) },
      confirmations: { type: 'integer' as const, minimum: 1, maximum: 1000, description: 'Number of confirmations' },
      attackerShare: { type: 'number' as const, minimum: 0.0001, maximum: 0.4999, description: 'Bitcoin only. Use 0.1 for ten percent.' },
    },
    execute({ profile, confirmations, attackerShare }: Record<string, unknown>) {
      if (!profile && confirmations === undefined && attackerShare === undefined)
        return { profiles: profiles.map(p => ({ id: String(p.id), title: p.title, chain: p.chain_name, model: p.parameters.model })) };
      const selected = profiles.find(p => String(p.id) === profile);
      if (!selected || typeof confirmations !== 'number') throw new TypeError('Provide a profile and confirmation count');
      const bitcoin = selected.parameters.model === 'pow';
      if (bitcoin !== (attackerShare !== undefined)) throw new TypeError('Only Bitcoin requires an attacker share');
      // The checkpoint branch ignores q. Never infer a probability for a checkpoint chain.
      const result = risk(selected.parameters, confirmations, Number(attackerShare ?? 0.1));
      return {
        title: selected.title, chain: selected.chain_name, confirmations, attackerShare,
        waitSeconds: result.waitSeconds, interpretation: result.note, parameters: selected.parameters,
        catchUpProbability: result.kind === 'probability' ? formatProbability(result.logProbability) : null,
        stages: selected.assumptions.stages, methodology: '/methodology',
      };
    },
  }), [profiles]));
  return null;
}
