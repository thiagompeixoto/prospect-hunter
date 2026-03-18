'use client';

import { useEffect, useMemo, useCallback } from 'react';
import { Search, Users } from 'lucide-react';
import { FilterBar } from '@/components/filter-bar';
import { LeadsTable } from '@/components/leads-table';
import { BulkActions } from '@/components/bulk-actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useLeadsStore } from '@/hooks/use-leads-store';
import { toast } from 'sonner';

export default function LeadsPage() {
  const { leads, filters, isLoading, error, setLeads, setLoading, setError } =
    useLeadsStore();

  const fetchLeads = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/leads');
      if (!res.ok) throw new Error('Failed to fetch leads');
      const json = await res.json();
      setLeads(json.data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [setLeads, setLoading, setError]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const filteredLeads = useMemo(() => {
    let result = leads;

    if (filters.status) {
      result = result.filter((l) => l.status === filters.status);
    }
    if (filters.source) {
      result = result.filter((l) => l.source === filters.source);
    }
    if (filters.search) {
      const search = filters.search.toLowerCase();
      result = result.filter(
        (l) =>
          l.name.toLowerCase().includes(search) ||
          l.company?.toLowerCase().includes(search) ||
          l.sector?.toLowerCase().includes(search)
      );
    }

    return result;
  }, [leads, filters]);

  const handleGenerateMessage = async (leadId: string) => {
    try {
      const res = await fetch('/api/leads/generate-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId,
          channel: 'instagram_dm',
          force: false,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to generate message');
      }

      toast.success('Mensagem gerada com sucesso!');
      fetchLeads();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Erro ao gerar mensagem'
      );
    }
  };

  const handleScrape = async () => {
    try {
      const res = await fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sources: ['instagram', 'linkedin'] }),
      });

      if (!res.ok) throw new Error('Failed to start scraping');
      toast.success('Scraping iniciado! Os leads serão coletados em breve.');
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Erro ao iniciar scraping'
      );
    }
  };

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Leads</h1>
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-destructive">Erro ao carregar leads: {error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Leads</h1>

      <FilterBar />

      <BulkActions onRefresh={fetchLeads} />

      {isLoading ? (
        <Card>
          <CardContent className="py-8">
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="h-10 animate-pulse rounded bg-muted"
                />
              ))}
            </div>
          </CardContent>
        </Card>
      ) : filteredLeads.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-16">
            <div className="flex size-16 items-center justify-center rounded-full bg-muted">
              <Users className="size-8 text-muted-foreground" />
            </div>
            <div className="text-center">
              <h3 className="text-lg font-medium">Nenhum lead encontrado</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {leads.length === 0
                  ? 'Comece buscando leads nas redes sociais.'
                  : 'Tente ajustar os filtros de busca.'}
              </p>
            </div>
            {leads.length === 0 && (
              <Button onClick={handleScrape}>
                <Search className="mr-2 size-4" />
                Buscar Leads
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <LeadsTable
          leads={filteredLeads}
          onGenerateMessage={handleGenerateMessage}
        />
      )}
    </div>
  );
}
