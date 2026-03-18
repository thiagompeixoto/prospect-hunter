import { createStorage } from '@/lib/storage';
import type { Lead } from '@/types/lead';
import { deduplicateLeads } from './dedup';

const storage = createStorage();

export async function loadLeads(): Promise<Lead[]> {
  return storage.loadLeads();
}

export async function saveLeads(leads: Lead[]): Promise<void> {
  return storage.saveLeads(leads);
}

export async function appendLeads(
  newLeads: Lead[]
): Promise<{ added: number; duplicates: number }> {
  const existing = await storage.loadLeads();
  const combined = [...existing, ...newLeads];
  const { leads: deduped } = deduplicateLeads(combined);

  await storage.saveLeads(deduped);

  const added = deduped.length - existing.length;

  return {
    added: added > 0 ? added : 0,
    duplicates: newLeads.length - (added > 0 ? added : 0),
  };
}
