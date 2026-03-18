'use client';

import {
  Users,
  Sparkles,
  MessageSquare,
  Send,
  MessageCircle,
  Trophy,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { LeadStatus } from '@/types/lead';

interface MetricsCardsProps {
  counts: Record<LeadStatus, number>;
  total: number;
  isLoading?: boolean;
}

const metrics = [
  { key: 'total' as const, label: 'Total Leads', icon: Users, color: 'text-foreground' },
  { key: 'new' as const, label: 'Novos', icon: Sparkles, color: 'text-blue-500' },
  { key: 'message_generated' as const, label: 'Mensagens Geradas', icon: MessageSquare, color: 'text-yellow-500' },
  { key: 'contacted' as const, label: 'Contactados', icon: Send, color: 'text-orange-500' },
  { key: 'replied' as const, label: 'Responderam', icon: MessageCircle, color: 'text-green-500' },
  { key: 'converted' as const, label: 'Convertidos', icon: Trophy, color: 'text-emerald-500' },
];

function SkeletonCard() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="h-4 w-24 animate-pulse rounded bg-muted" />
      </CardHeader>
      <CardContent>
        <div className="h-8 w-16 animate-pulse rounded bg-muted" />
        <div className="mt-1 h-3 w-12 animate-pulse rounded bg-muted" />
      </CardContent>
    </Card>
  );
}

export function MetricsCards({ counts, total, isLoading }: MetricsCardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {metrics.map((m) => (
          <SkeletonCard key={m.key} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
      {metrics.map((m) => {
        const value = m.key === 'total' ? total : counts[m.key];
        const pct = m.key === 'total' || total === 0 ? null : Math.round((value / total) * 100);

        return (
          <Card key={m.key}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                {m.label}
              </CardTitle>
              <m.icon className={`size-4 ${m.color}`} />
            </CardHeader>
            <CardContent>
              <div className="font-mono text-2xl font-bold">{value}</div>
              {pct !== null && (
                <p className="text-xs text-muted-foreground">{pct}% do total</p>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
