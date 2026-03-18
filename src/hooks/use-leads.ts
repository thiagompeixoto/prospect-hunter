'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Lead } from '@/types/lead';

interface LeadsResponse {
  data: Lead[];
  meta: { total: number };
}

interface UseLeadsOptions {
  status?: string;
  source?: string;
  search?: string;
  pollInterval?: number;
}

export function useLeads(options: UseLeadsOptions = {}) {
  const { status, source, search, pollInterval = 30000 } = options;
  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeads = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (status) params.set('status', status);
      if (source) params.set('source', source);
      if (search) params.set('search', search);

      const url = `/api/leads${params.toString() ? `?${params.toString()}` : ''}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch leads');
      const json = (await res.json()) as LeadsResponse;
      setLeads(json.data);
      setTotal(json.meta.total);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  }, [status, source, search]);

  useEffect(() => {
    setIsLoading(true);
    fetchLeads();
    const interval = setInterval(fetchLeads, pollInterval);
    return () => clearInterval(interval);
  }, [fetchLeads, pollInterval]);

  return { leads, total, isLoading, error, refetch: fetchLeads };
}
