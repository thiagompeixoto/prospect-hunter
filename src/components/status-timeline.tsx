'use client';

import { getStatusLabel } from '@/components/status-badge';
import type { LeadStatus } from '@/types/lead';

interface StatusHistoryEntry {
  from: LeadStatus;
  to: LeadStatus;
  at: string;
}

interface StatusTimelineProps {
  history: StatusHistoryEntry[];
  currentStatus: LeadStatus;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const statusColor: Record<LeadStatus, string> = {
  new: 'bg-blue-500',
  message_generated: 'bg-yellow-500',
  contacted: 'bg-orange-500',
  replied: 'bg-green-500',
  converted: 'bg-emerald-500',
  archived: 'bg-gray-500',
};

export function StatusTimeline({ history, currentStatus }: StatusTimelineProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium">Timeline de Status</h3>

      <div className="relative space-y-4 pl-6">
        {/* Current status */}
        <div className="relative flex items-center gap-3">
          <div
            className={`absolute -left-6 size-3 rounded-full ring-2 ring-background ${statusColor[currentStatus]}`}
          />
          <div className="text-sm">
            <span className="font-medium">
              {getStatusLabel(currentStatus)}
            </span>
            <span className="text-muted-foreground"> (atual)</span>
          </div>
        </div>

        {/* History entries in reverse chronological order */}
        {[...history].reverse().map((entry, i) => (
          <div key={i} className="relative flex items-start gap-3">
            <div className="absolute -left-6 top-1 h-full w-px bg-border" />
            <div
              className={`absolute -left-6 size-3 rounded-full ring-2 ring-background ${statusColor[entry.to]}`}
            />
            <div className="text-sm">
              <span className="text-muted-foreground">
                {getStatusLabel(entry.from)}
              </span>
              <span className="text-muted-foreground"> → </span>
              <span className="font-medium">{getStatusLabel(entry.to)}</span>
              <span className="ml-2 font-mono text-xs text-muted-foreground">
                {formatDate(entry.at)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
