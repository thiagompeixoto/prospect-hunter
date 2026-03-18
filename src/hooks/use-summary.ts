'use client';

import { useState, useEffect, useCallback } from 'react';
import type { StatusSummary } from '@/lib/leads/status';

interface SummaryResponse {
  data: StatusSummary & {
    bySource?: Record<string, number>;
  };
}

export function useSummary(pollInterval = 30000) {
  const [data, setData] = useState<SummaryResponse['data'] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/leads/summary');
      if (!res.ok) throw new Error('Failed to fetch summary');
      const json = (await res.json()) as SummaryResponse;
      setData(json.data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, pollInterval);
    return () => clearInterval(interval);
  }, [fetchData, pollInterval]);

  return { data, isLoading, error, refetch: fetchData };
}
