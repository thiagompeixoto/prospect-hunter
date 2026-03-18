import { loadLeads } from '@/lib/leads/storage';
import { apiError } from '@/lib/api-error';
import type { Lead } from '@/types/lead';

function leadsToCSV(leads: Lead[]): string {
  const header = 'Nome,Fonte,Empresa,Cargo,Setor,Email,Status,Mensagem';
  const rows = leads.map((l) =>
    [
      l.name,
      l.source,
      l.company,
      l.role,
      l.sector,
      l.email,
      l.status,
      l.generatedMessage,
    ]
      .map((v) => `"${(v ?? '').replace(/"/g, '""')}"`)
      .join(',')
  );
  return [header, ...rows].join('\n');
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format') ?? 'json';
    const status = searchParams.get('status');

    let leads = await loadLeads();
    if (status) {
      leads = leads.filter((l) => l.status === status);
    }

    if (format === 'csv') {
      return new Response(leadsToCSV(leads), {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="leads.csv"',
        },
      });
    }

    return new Response(JSON.stringify(leads, null, 2), {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': 'attachment; filename="leads.json"',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal error';
    return apiError(500, message);
  }
}
