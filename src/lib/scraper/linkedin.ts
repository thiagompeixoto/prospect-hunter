import { runActor, waitForRun, getDatasetItems } from './apify-client';
import { mapLinkedInToLead } from './mapper';
import { appendLeads } from '@/lib/leads/storage';
import type { Lead } from '@/types/lead';

const DEFAULT_ACTOR_ID = 'anchor/linkedin-profile-scraper';

export interface LinkedInScrapeConfig {
  actorId?: string;
  searchQuery: string;
  location?: string;
  sector?: string;
  maxResults?: number;
}

export interface ScrapeResult {
  leads: Lead[];
  added: number;
  duplicates: number;
}

export async function scrapeLinkedIn(
  config: LinkedInScrapeConfig
): Promise<ScrapeResult> {
  const actorId = config.actorId || DEFAULT_ACTOR_ID;

  console.log(
    `[LinkedIn] Starting scrape: query="${config.searchQuery}", maxResults=${config.maxResults ?? 50}`
  );

  const input: Record<string, unknown> = {
    searchQuery: config.searchQuery,
    resultsLimit: config.maxResults ?? 50,
  };

  if (config.location) input.location = config.location;
  if (config.sector) input.industry = config.sector;

  const run = await runActor(actorId, input);
  const runId = run.data.id;
  const datasetId = run.data.defaultDatasetId;

  console.log(`[LinkedIn] Actor started, runId: ${runId}`);

  const result = await waitForRun(runId);

  if (result.data.status === 'FAILED') {
    throw new Error(`LinkedIn scraping failed for run ${runId}`);
  }

  const rawItems = await getDatasetItems(datasetId);

  const leads = rawItems.map((item) =>
    mapLinkedInToLead(item as Record<string, unknown>)
  );

  console.log(`[LinkedIn] Found ${leads.length} profiles`);

  const { added, duplicates } = await appendLeads(leads);

  console.log(
    `[LinkedIn] Saved: ${added} new, ${duplicates} duplicates skipped`
  );

  return { leads, added, duplicates };
}
