'use client';

import Link from 'next/link';
import { Instagram, Linkedin } from 'lucide-react';
import { StatusBadge } from '@/components/status-badge';
import type { Lead } from '@/types/lead';

interface RecentLeadsProps {
  leads: Lead[];
  isLoading?: boolean;
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `há ${minutes}min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `há ${hours}h`;
  const days = Math.floor(hours / 24);
  return `há ${days}d`;
}

export function RecentLeads({ leads, isLoading }: RecentLeadsProps) {
  const recent = [...leads]
    .sort(
      (a, b) =>
        new Date(b.collectedAt).getTime() - new Date(a.collectedAt).getTime()
    )
    .slice(0, 5);

  if (isLoading) {
    return (
      <div className="space-y-3">
        <h3 className="text-sm font-medium">Últimos Leads</h3>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="h-8 w-full animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
    );
  }

  if (recent.length === 0) {
    return (
      <div className="space-y-3">
        <h3 className="text-sm font-medium">Últimos Leads</h3>
        <p className="text-sm text-muted-foreground">
          Nenhum lead encontrado ainda.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium">Últimos Leads</h3>
      <div className="space-y-2">
        {recent.map((lead) => (
          <Link
            key={lead.id}
            href={`/leads/${lead.id}`}
            className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-muted/50"
          >
            <div className="flex size-8 items-center justify-center rounded-full bg-muted">
              {lead.source === 'instagram' ? (
                <Instagram className="size-4 text-pink-500" />
              ) : (
                <Linkedin className="size-4 text-blue-600" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-medium">{lead.name}</p>
              {lead.company && (
                <p className="truncate text-xs text-muted-foreground">
                  {lead.company}
                </p>
              )}
            </div>
            <StatusBadge status={lead.status} />
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              {timeAgo(lead.collectedAt)}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
