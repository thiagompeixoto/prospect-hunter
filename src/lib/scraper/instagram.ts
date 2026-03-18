import { runActor, waitForRun, getDatasetItems } from './apify-client';
import { mapInstagramToLead } from './mapper';
import { appendLeads } from '@/lib/leads/storage';
import type { Lead } from '@/types/lead';

const DEFAULT_ACTOR_ID = 'apify/instagram-profile-scraper';

export interface InstagramScrapeConfig {
  actorId?: string;
  searchQuery: string;
  location?: string;
  maxResults?: number;
  minFollowers?: number;
  maxFollowers?: number;
}

export interface ScrapeResult {
  leads: Lead[];
  added: number;
  duplicates: number;
}

export async function scrapeInstagram(
  config: InstagramScrapeConfig
): Promise<ScrapeResult> {
  const actorId = config.actorId || DEFAULT_ACTOR_ID;

  console.log(
    `[Instagram] Starting scrape: query="${config.searchQuery}", maxResults=${config.maxResults ?? 50}`
  );

  const input: Record<string, unknown> = {
    search: config.searchQuery,
    resultsLimit: config.maxResults ?? 50,
  };

  if (config.location) input.searchLocation = config.location;

  const run = await runActor(actorId, input);
  const runId = run.data.id;
  const datasetId = run.data.defaultDatasetId;

  console.log(`[Instagram] Actor started, runId: ${runId}`);

  const result = await waitForRun(runId);

  if (result.data.status === 'FAILED') {
    throw new Error(`Instagram scraping failed for run ${runId}`);
  }

  const rawItems = await getDatasetItems(datasetId);

  let leads = rawItems.map((item) =>
    mapInstagramToLead(item as Record<string, unknown>)
  );

  if (config.minFollowers) {
    leads = leads.filter(
      (l) => l.followers !== undefined && l.followers >= config.minFollowers!
    );
  }
  if (config.maxFollowers) {
    leads = leads.filter(
      (l) => l.followers !== undefined && l.followers <= config.maxFollowers!
    );
  }

  console.log(`[Instagram] Found ${leads.length} profiles after filtering`);

  const { added, duplicates } = await appendLeads(leads);

  console.log(
    `[Instagram] Saved: ${added} new, ${duplicates} duplicates skipped`
  );

  return { leads, added, duplicates };
}
