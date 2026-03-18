import { NextResponse } from 'next/server';
import { z } from 'zod';
import { runActor } from '@/lib/scraper/apify-client';
import scrapingConfig from '../../../../config/scraping-config.json';

const ScrapeRequestSchema = z.object({
  sources: z.array(z.enum(['instagram', 'linkedin'])).min(1),
  config: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { sources, config } = ScrapeRequestSchema.parse(body);

    const runIds: Record<string, string> = {};
    const errors: Record<string, string> = {};

    for (const source of sources) {
      try {
        const sourceConfig = scrapingConfig[source];
        const input = {
          ...sourceConfig.defaultInput,
          ...(config ?? {}),
        };

        const result = await runActor(sourceConfig.actorId, input);
        runIds[source] = result.data.id;
      } catch (err) {
        errors[source] = err instanceof Error ? err.message : 'Unknown error';
      }
    }

    return NextResponse.json({ runIds, errors }, { status: 202 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request', details: err.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal error' },
      { status: 500 }
    );
  }
}
