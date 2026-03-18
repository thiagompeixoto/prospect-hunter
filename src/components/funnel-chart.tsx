'use client';

import type { LeadStatus } from '@/types/lead';

interface FunnelChartProps {
  counts: Record<LeadStatus, number>;
  conversions: {
    new_to_message_generated: number;
    message_generated_to_contacted: number;
    contacted_to_replied: number;
    replied_to_converted: number;
  };
}

const stages: { key: LeadStatus; label: string; color: string }[] = [
  { key: 'new', label: 'Novos', color: 'bg-blue-500' },
  { key: 'message_generated', label: 'Mensagens Geradas', color: 'bg-yellow-500' },
  { key: 'contacted', label: 'Contactados', color: 'bg-orange-500' },
  { key: 'replied', label: 'Responderam', color: 'bg-green-500' },
  { key: 'converted', label: 'Convertidos', color: 'bg-emerald-500' },
];

const conversionKeys = [
  'new_to_message_generated',
  'message_generated_to_contacted',
  'contacted_to_replied',
  'replied_to_converted',
] as const;

export function FunnelChart({ counts, conversions }: FunnelChartProps) {
  const maxCount = Math.max(...stages.map((s) => counts[s.key]), 1);

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium">Funil de Conversão</h3>
      <div className="space-y-2">
        {stages.map((stage, i) => {
          const count = counts[stage.key];
          const widthPct = Math.max((count / maxCount) * 100, 4);
          const conversionRate =
            i < conversionKeys.length
              ? conversions[conversionKeys[i]]
              : null;

          return (
            <div key={stage.key} className="space-y-1">
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <div
                    className={`${stage.color} h-6 rounded-r-md transition-all duration-500`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
                <div className="w-32 text-right text-sm">
                  <span className="font-mono font-medium">{count}</span>{' '}
                  <span className="text-muted-foreground">{stage.label}</span>
                </div>
              </div>
              {conversionRate !== null && (
                <div className="pl-4 text-xs text-muted-foreground">
                  → {conversionRate.toFixed(1)}% conversão
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
