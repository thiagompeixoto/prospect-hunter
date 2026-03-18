'use client';

import { Send, MessageCircle, Trophy, Archive } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import type { LeadStatus } from '@/types/lead';

interface StatusActionsProps {
  leadId: string;
  currentStatus: LeadStatus;
  onUpdate: () => void;
}

const nextActions: Partial<
  Record<LeadStatus, { label: string; newStatus: LeadStatus; icon: typeof Send }[]>
> = {
  new: [
    { label: 'Marcar como Contactado', newStatus: 'contacted', icon: Send },
  ],
  message_generated: [
    { label: 'Marcar como Contactado', newStatus: 'contacted', icon: Send },
  ],
  contacted: [
    {
      label: 'Marcar como Respondeu',
      newStatus: 'replied',
      icon: MessageCircle,
    },
  ],
  replied: [
    { label: 'Marcar como Convertido', newStatus: 'converted', icon: Trophy },
  ],
};

export function StatusActions({
  leadId,
  currentStatus,
  onUpdate,
}: StatusActionsProps) {
  const actions = nextActions[currentStatus] ?? [];

  const handleAction = async (newStatus: LeadStatus) => {
    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Falha ao atualizar');
      }

      toast.success('Status atualizado!');
      onUpdate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro ao atualizar');
    }
  };

  const handleArchive = async () => {
    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'archived' }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Falha ao arquivar');
      }

      toast.success('Lead arquivado!');
      onUpdate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro ao arquivar');
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((action) => (
        <Button
          key={action.newStatus}
          size="sm"
          onClick={() => handleAction(action.newStatus)}
        >
          <action.icon className="mr-1 size-3.5" />
          {action.label}
        </Button>
      ))}

      {currentStatus !== 'archived' && currentStatus !== 'converted' && (
        <Button variant="outline" size="sm" onClick={handleArchive}>
          <Archive className="mr-1 size-3.5" />
          Arquivar
        </Button>
      )}
    </div>
  );
}
