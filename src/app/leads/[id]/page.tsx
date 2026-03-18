'use client';

import { useEffect, useState, useCallback, use } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { LeadProfile } from '@/components/lead-detail';
import { MessageEditor } from '@/components/message-editor';
import { StatusTimeline } from '@/components/status-timeline';
import { StatusActions } from '@/components/status-actions';
import type { Lead } from '@/types/lead';

export default function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [lead, setLead] = useState<Lead | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [allLeadIds, setAllLeadIds] = useState<string[]>([]);

  const fetchLead = useCallback(async () => {
    try {
      const res = await fetch(`/api/leads/${id}`);
      if (!res.ok) {
        if (res.status === 404) throw new Error('Lead não encontrado');
        throw new Error('Erro ao carregar lead');
      }
      const json = await res.json();
      setLead(json.data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  const fetchAllIds = useCallback(async () => {
    try {
      const res = await fetch('/api/leads');
      if (res.ok) {
        const json = await res.json();
        setAllLeadIds(json.data.map((l: Lead) => l.id));
      }
    } catch {
      // Non-critical, ignore
    }
  }, []);

  useEffect(() => {
    fetchLead();
    fetchAllIds();
  }, [fetchLead, fetchAllIds]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-64 animate-pulse rounded-xl bg-muted" />
          <div className="h-64 animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    );
  }

  if (error || !lead) {
    return (
      <div className="space-y-6">
        <Link href="/leads">
          <Button variant="ghost" size="sm">
            <ChevronLeft className="mr-1 size-4" />
            Voltar para Leads
          </Button>
        </Link>
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-destructive">{error || 'Lead não encontrado'}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentIndex = allLeadIds.indexOf(id);
  const prevId = currentIndex > 0 ? allLeadIds[currentIndex - 1] : null;
  const nextId =
    currentIndex < allLeadIds.length - 1
      ? allLeadIds[currentIndex + 1]
      : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/leads">
          <Button variant="ghost" size="sm">
            <ChevronLeft className="mr-1 size-4" />
            Voltar para Leads
          </Button>
        </Link>

        <div className="flex gap-2">
          {prevId ? (
            <Link href={`/leads/${prevId}`}>
              <Button variant="outline" size="sm">
                <ArrowLeft className="mr-1 size-3.5" />
                Anterior
              </Button>
            </Link>
          ) : (
            <Button variant="outline" size="sm" disabled>
              <ArrowLeft className="mr-1 size-3.5" />
              Anterior
            </Button>
          )}
          {nextId ? (
            <Link href={`/leads/${nextId}`}>
              <Button variant="outline" size="sm">
                Próximo
                <ArrowRight className="ml-1 size-3.5" />
              </Button>
            </Link>
          ) : (
            <Button variant="outline" size="sm" disabled>
              Próximo
              <ArrowRight className="ml-1 size-3.5" />
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <LeadProfile lead={lead} />
        <MessageEditor
          leadId={lead.id}
          message={lead.generatedMessage}
          channel={lead.messageChannel}
          onUpdate={fetchLead}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardContent className="pt-6">
            <StatusTimeline
              history={lead.statusHistory}
              currentStatus={lead.status}
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center pt-6">
            <StatusActions
              leadId={lead.id}
              currentStatus={lead.status}
              onUpdate={fetchLead}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
