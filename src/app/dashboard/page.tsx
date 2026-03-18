'use client';

import { useSummary } from '@/hooks/use-summary';
import { useLeads } from '@/hooks/use-leads';
import { MetricsCards } from '@/components/metrics-cards';
import { FunnelChart } from '@/components/funnel-chart';
import { SourceBreakdown } from '@/components/source-breakdown';
import { RecentLeads } from '@/components/recent-leads';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const defaultCounts = {
  new: 0,
  message_generated: 0,
  contacted: 0,
  replied: 0,
  converted: 0,
  archived: 0,
};

const defaultConversions = {
  new_to_message_generated: 0,
  message_generated_to_contacted: 0,
  contacted_to_replied: 0,
  replied_to_converted: 0,
};

export default function DashboardPage() {
  const { data: summary, isLoading: summaryLoading, error: summaryError } = useSummary();
  const { leads, isLoading: leadsLoading, error: leadsError } = useLeads();

  const counts = summary?.counts ?? defaultCounts;
  const conversions = summary?.conversions ?? defaultConversions;
  const total = summary?.total ?? 0;
  const bySource = summary?.bySource ?? {};

  if (summaryError || leadsError) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-destructive">
              Erro ao carregar dados: {summaryError || leadsError}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <MetricsCards counts={counts} total={total} isLoading={summaryLoading} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Funil</CardTitle>
          </CardHeader>
          <CardContent>
            {summaryLoading ? (
              <div className="h-48 animate-pulse rounded bg-muted" />
            ) : (
              <FunnelChart counts={counts} conversions={conversions} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Fontes</CardTitle>
          </CardHeader>
          <CardContent>
            {summaryLoading ? (
              <div className="h-48 animate-pulse rounded bg-muted" />
            ) : (
              <SourceBreakdown bySource={bySource} />
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Últimos Leads</CardTitle>
        </CardHeader>
        <CardContent>
          <RecentLeads leads={leads} isLoading={leadsLoading} />
        </CardContent>
      </Card>
    </div>
  );
}
