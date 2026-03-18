import { NextResponse } from 'next/server';
import { loadLeads } from '@/lib/leads/storage';
import { getStatusSummary } from '@/lib/leads/status';
import { apiError } from '@/lib/api-error';

export async function GET() {
  try {
    const leads = await loadLeads();
    const summary = getStatusSummary(leads);

    const bySource: Record<string, number> = {};
    for (const lead of leads) {
      bySource[lead.source] = (bySource[lead.source] ?? 0) + 1;
    }

    return NextResponse.json({
      data: { ...summary, bySource },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal error';
    return apiError(500, message);
  }
}
