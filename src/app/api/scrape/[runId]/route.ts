import { NextResponse } from 'next/server';
import { waitForRun, getDatasetItems } from '@/lib/scraper/apify-client';
import { mapInstagramToLead, mapLinkedInToLead } from '@/lib/scraper/mapper';
import { appendLeads } from '@/lib/leads/storage';

interface RouteParams {
  params: Promise<{ runId: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const { runId } = await params;
  const { searchParams } = new URL(request.url);
  const source = searchParams.get('source') || 'instagram';

  try {
    const status = await waitForRun(runId, 5_000, 5_000);

    if (status.data.status === 'RUNNING') {
      return NextResponse.json({ status: 'running' }, { status: 202 });
    }

    if (status.data.status === 'FAILED') {
      return NextResponse.json(
        { status: 'failed', error: `Actor run ${runId} failed` },
        { status: 502 }
      );
    }

    const rawItems = await getDatasetItems(status.data.defaultDatasetId);
    const mapper = source === 'linkedin' ? mapLinkedInToLead : mapInstagramToLead;
    const leads = rawItems.map((item) => mapper(item as Record<string, unknown>));

    const { added, duplicates } = await appendLeads(leads);

    return NextResponse.json({
      status: 'succeeded',
      report: {
        source,
        total: leads.length,
        new: added,
        duplicates,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';

    if (message.includes('timed out')) {
      return NextResponse.json({ status: 'running' }, { status: 202 });
    }

    return NextResponse.json(
      { status: 'failed', error: 'Scraping operation failed' },
      { status: 500 }
    );
  }
}
