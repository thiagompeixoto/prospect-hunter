import { cn } from '@/lib/utils';
import type { LeadStatus } from '@/types/lead';

const statusConfig: Record<
  LeadStatus,
  { label: string; className: string }
> = {
  new: { label: 'Novo', className: 'bg-blue-500/10 text-blue-500' },
  message_generated: {
    label: 'Msg Gerada',
    className: 'bg-yellow-500/10 text-yellow-500',
  },
  contacted: {
    label: 'Contactado',
    className: 'bg-orange-500/10 text-orange-500',
  },
  replied: {
    label: 'Respondeu',
    className: 'bg-green-500/10 text-green-500',
  },
  converted: {
    label: 'Convertido',
    className: 'bg-emerald-500/10 text-emerald-500',
  },
  archived: {
    label: 'Arquivado',
    className: 'bg-gray-500/10 text-gray-500',
  },
};

interface StatusBadgeProps {
  status: LeadStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
}

export function getStatusLabel(status: LeadStatus): string {
  return statusConfig[status]?.label ?? status;
}
