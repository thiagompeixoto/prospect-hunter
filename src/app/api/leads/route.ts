import { NextResponse } from 'next/server';
import { loadLeads } from '@/lib/leads/storage';
import { apiError } from '@/lib/api-error';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const source = searchParams.get('source');
    const search = searchParams.get('search')?.toLowerCase();
    const page = Math.max(1, Number(searchParams.get('page')) || 1);
    const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit')) || 25));

    let leads = await loadLeads();

    if (status) {
      leads = leads.filter((l) => l.status === status);
    }

    if (source) {
      leads = leads.filter((l) => l.source === source);
    }

    if (search) {
      leads = leads.filter(
        (l) =>
          l.name.toLowerCase().includes(search) ||
          l.company?.toLowerCase().includes(search) ||
          l.sector?.toLowerCase().includes(search)
      );
    }

    const total = leads.length;
    const totalPages = Math.ceil(total / limit);
    const offset = (page - 1) * limit;
    const paginated = leads.slice(offset, offset + limit);

    return NextResponse.json({
      data: paginated,
      meta: { total, page, limit, totalPages },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal error';
    return apiError(500, message);
  }
}
