import type { Lead } from '@/types/lead';

export function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function areDuplicates(lead1: Lead, lead2: Lead): boolean {
  const name1 = normalizeName(lead1.name);
  const name2 = normalizeName(lead2.name);

  if (name1 !== name2) return false;

  // If both have company, must match
  if (lead1.company && lead2.company) {
    return normalizeName(lead1.company) === normalizeName(lead2.company);
  }

  // If only one has company, still consider duplicate by name
  return true;
}

export function mergeLeads(existing: Lead, incoming: Lead): Lead {
  const sources = Array.from(
    new Set([
      ...(existing.sources ?? [existing.source]),
      ...(incoming.sources ?? [incoming.source]),
    ])
  );

  const profileUrls: Record<string, string> = {
    ...(existing.profileUrls ?? { [existing.source]: existing.profileUrl }),
    ...(incoming.profileUrls ?? { [incoming.source]: incoming.profileUrl }),
  };

  return {
    ...existing,
    // Prefer filled values; if both filled, prefer incoming (more recent)
    bio: incoming.bio || existing.bio,
    company: incoming.company || existing.company,
    role: incoming.role || existing.role,
    sector: incoming.sector || existing.sector,
    location: incoming.location || existing.location,
    followers: incoming.followers ?? existing.followers,
    email: incoming.email || existing.email,
    sources,
    profileUrls,
    // Keep existing id, name, status, statusHistory
  };
}

export interface DedupReport {
  totalBefore: number;
  duplicatesFound: number;
  totalAfter: number;
}

export interface DedupResult {
  leads: Lead[];
  report: DedupReport;
}

export function deduplicateLeads(leads: Lead[]): DedupResult {
  const totalBefore = leads.length;
  const merged: Lead[] = [];

  for (const lead of leads) {
    const existingIndex = merged.findIndex((m) => areDuplicates(m, lead));

    if (existingIndex !== -1) {
      merged[existingIndex] = mergeLeads(merged[existingIndex], lead);
    } else {
      merged.push({ ...lead });
    }
  }

  return {
    leads: merged,
    report: {
      totalBefore,
      duplicatesFound: totalBefore - merged.length,
      totalAfter: merged.length,
    },
  };
}
