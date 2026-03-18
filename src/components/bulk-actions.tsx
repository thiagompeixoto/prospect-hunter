'use client';

import { useState } from 'react';
import { MessageSquare, X, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useLeadsStore } from '@/hooks/use-leads-store';
import { toast } from 'sonner';

interface BulkActionsProps {
  onRefresh: () => void;
}

const statusOptions = [
  { value: 'new', label: 'Novo' },
  { value: 'message_generated', label: 'Msg Gerada' },
  { value: 'contacted', label: 'Contactado' },
  { value: 'replied', label: 'Respondeu' },
  { value: 'converted', label: 'Convertido' },
  { value: 'archived', label: 'Arquivado' },
];

type PendingAction =
  | { type: 'generate' }
  | { type: 'status'; status: string; label: string };

export function BulkActions({ onRefresh }: BulkActionsProps) {
  const { selectedIds, clearSelection } = useLeadsStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(
    null
  );

  if (selectedIds.length === 0) return null;

  const executeBulkGenerate = async () => {
    setIsProcessing(true);
    let success = 0;
    let failed = 0;

    for (const id of selectedIds) {
      try {
        const res = await fetch('/api/leads/generate-message', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            leadId: id,
            channel: 'instagram_dm',
            force: true,
          }),
        });
        if (res.ok) success++;
        else failed++;
      } catch {
        failed++;
      }
    }

    if (failed === 0) {
      toast.success(`${success} mensagem(ns) gerada(s) com sucesso`);
    } else {
      toast.warning(
        `Mensagens geradas: ${success} sucesso, ${failed} falha(s)`
      );
    }
    clearSelection();
    onRefresh();
    setIsProcessing(false);
  };

  const executeBulkStatus = async (status: string) => {
    setIsProcessing(true);
    let success = 0;
    let failed = 0;

    for (const id of selectedIds) {
      try {
        const res = await fetch(`/api/leads/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        });
        if (res.ok) success++;
        else failed++;
      } catch {
        failed++;
      }
    }

    if (failed === 0) {
      toast.success(`${success} lead(s) atualizado(s) com sucesso`);
    } else {
      toast.warning(
        `Status atualizado: ${success} sucesso, ${failed} falha(s)`
      );
    }
    clearSelection();
    onRefresh();
    setIsProcessing(false);
  };

  const confirmAction = async () => {
    if (!pendingAction) return;
    setPendingAction(null);
    if (pendingAction.type === 'generate') {
      await executeBulkGenerate();
    } else {
      await executeBulkStatus(pendingAction.status);
    }
  };

  const confirmationMessage =
    pendingAction?.type === 'generate'
      ? `Gerar mensagens para ${selectedIds.length} lead(s)?`
      : `Alterar status de ${selectedIds.length} lead(s) para "${(pendingAction as PendingAction & { type: 'status' })?.label ?? ''}"?`;

  return (
    <>
      <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
        <span className="text-sm font-medium">
          {selectedIds.length} selecionado(s)
        </span>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setPendingAction({ type: 'generate' })}
          disabled={isProcessing}
        >
          <MessageSquare className="mr-1 size-3.5" />
          Gerar Mensagens
        </Button>

        <Select
          onValueChange={(val) => {
            if (val) {
              const opt = statusOptions.find((o) => o.value === String(val));
              setPendingAction({
                type: 'status',
                status: String(val),
                label: opt?.label ?? String(val),
              });
            }
          }}
        >
          <SelectTrigger className="h-7 w-[160px]">
            <SelectValue placeholder="Alterar Status" />
          </SelectTrigger>
          <SelectContent>
            {statusOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button variant="ghost" size="icon-xs" onClick={clearSelection}>
          <X className="size-3.5" />
        </Button>
      </div>

      <Dialog
        open={pendingAction !== null}
        onOpenChange={(open) => {
          if (!open) setPendingAction(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="size-5 text-amber-500" />
              Confirmar ação em lote
            </DialogTitle>
            <DialogDescription>{confirmationMessage}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingAction(null)}>
              Cancelar
            </Button>
            <Button onClick={confirmAction} disabled={isProcessing}>
              {isProcessing ? 'Processando...' : 'Confirmar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
