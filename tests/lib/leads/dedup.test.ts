import { describe, it, expect } from 'vitest';
import type { Lead } from '@/types/lead';
import {
  normalizeName,
  areDuplicates,
  mergeLeads,
  deduplicateLeads,
} from '@/lib/leads/dedup';

function createTestLead(overrides: Partial<Lead> = {}): Lead {
  return {
    id: crypto.randomUUID(),
    name: 'Maria Silva',
    source: 'instagram',
    profileUrl: 'https://instagram.com/mariasilva',
    status: 'new',
    statusHistory: [],
    collectedAt: new Date().toISOString(),
    ...overrides,
  };
}

describe('normalizeName', () => {
  it('should lowercase names', () => {
    expect(normalizeName('MARIA SILVA')).toBe('maria silva');
  });

  it('should remove accents/diacritics', () => {
    expect(normalizeName('José')).toBe('jose');
    expect(normalizeName('François')).toBe('francois');
    expect(normalizeName('São Paulo')).toBe('sao paulo');
  });

  it('should trim whitespace', () => {
    expect(normalizeName('  Maria Silva  ')).toBe('maria silva');
  });

  it('should handle combined cases', () => {
    expect(normalizeName('  JOSÉ SILVA  ')).toBe('jose silva');
  });
});

describe('areDuplicates', () => {
  it('should detect exact name match', () => {
    const lead1 = createTestLead({ name: 'Maria Silva' });
    const lead2 = createTestLead({ name: 'Maria Silva' });
    expect(areDuplicates(lead1, lead2)).toBe(true);
  });

  it('should detect case-insensitive match', () => {
    const lead1 = createTestLead({ name: 'maria silva' });
    const lead2 = createTestLead({ name: 'MARIA SILVA' });
    expect(areDuplicates(lead1, lead2)).toBe(true);
  });

  it('should detect match with accents', () => {
    const lead1 = createTestLead({ name: 'José Silva' });
    const lead2 = createTestLead({ name: 'Jose Silva' });
    expect(areDuplicates(lead1, lead2)).toBe(true);
  });

  it('should not match different names', () => {
    const lead1 = createTestLead({ name: 'Maria Silva' });
    const lead2 = createTestLead({ name: 'João Santos' });
    expect(areDuplicates(lead1, lead2)).toBe(false);
  });

  it('should match same name with same company', () => {
    const lead1 = createTestLead({ name: 'Maria Silva', company: 'Acme' });
    const lead2 = createTestLead({ name: 'Maria Silva', company: 'Acme' });
    expect(areDuplicates(lead1, lead2)).toBe(true);
  });

  it('should not match same name with different company', () => {
    const lead1 = createTestLead({ name: 'Maria Silva', company: 'Acme' });
    const lead2 = createTestLead({ name: 'Maria Silva', company: 'Globex' });
    expect(areDuplicates(lead1, lead2)).toBe(false);
  });

  it('should match same name when only one has company', () => {
    const lead1 = createTestLead({ name: 'Maria Silva', company: 'Acme' });
    const lead2 = createTestLead({ name: 'Maria Silva' });
    expect(areDuplicates(lead1, lead2)).toBe(true);
  });
});

describe('mergeLeads', () => {
  it('should combine sources from both leads', () => {
    const existing = createTestLead({ source: 'instagram' });
    const incoming = createTestLead({ source: 'linkedin' });

    const merged = mergeLeads(existing, incoming);
    expect(merged.sources).toEqual(['instagram', 'linkedin']);
  });

  it('should combine profileUrls from both leads', () => {
    const existing = createTestLead({
      source: 'instagram',
      profileUrl: 'https://instagram.com/maria',
    });
    const incoming = createTestLead({
      source: 'linkedin',
      profileUrl: 'https://linkedin.com/in/maria',
    });

    const merged = mergeLeads(existing, incoming);
    expect(merged.profileUrls).toEqual({
      instagram: 'https://instagram.com/maria',
      linkedin: 'https://linkedin.com/in/maria',
    });
  });

  it('should prefer filled values over empty', () => {
    const existing = createTestLead({
      bio: 'CEO @AgenciaMK',
      company: undefined,
      role: undefined,
    });
    const incoming = createTestLead({
      bio: undefined,
      company: 'Agência MK',
      role: 'CEO',
    });

    const merged = mergeLeads(existing, incoming);
    expect(merged.bio).toBe('CEO @AgenciaMK');
    expect(merged.company).toBe('Agência MK');
    expect(merged.role).toBe('CEO');
  });

  it('should prefer incoming value when both have data', () => {
    const existing = createTestLead({ bio: 'Old bio' });
    const incoming = createTestLead({ bio: 'New bio' });

    const merged = mergeLeads(existing, incoming);
    expect(merged.bio).toBe('New bio');
  });

  it('should keep the existing lead id', () => {
    const existing = createTestLead();
    const incoming = createTestLead();

    const merged = mergeLeads(existing, incoming);
    expect(merged.id).toBe(existing.id);
  });
});

describe('deduplicateLeads', () => {
  it('should merge duplicate leads', () => {
    const leads = [
      createTestLead({
        name: 'Maria Silva',
        source: 'instagram',
        profileUrl: 'https://instagram.com/maria',
        bio: 'CEO @AgenciaMK',
      }),
      createTestLead({
        name: 'Maria Silva',
        source: 'linkedin',
        profileUrl: 'https://linkedin.com/in/maria',
        company: 'Agência MK',
        role: 'CEO',
      }),
    ];

    const { leads: deduped, report } = deduplicateLeads(leads);

    expect(deduped).toHaveLength(1);
    expect(report.totalBefore).toBe(2);
    expect(report.duplicatesFound).toBe(1);
    expect(report.totalAfter).toBe(1);
    expect(deduped[0].sources).toEqual(['instagram', 'linkedin']);
    expect(deduped[0].bio).toBe('CEO @AgenciaMK');
    expect(deduped[0].company).toBe('Agência MK');
  });

  it('should not merge different leads', () => {
    const leads = [
      createTestLead({ name: 'Maria Silva' }),
      createTestLead({ name: 'João Santos' }),
    ];

    const { leads: deduped, report } = deduplicateLeads(leads);

    expect(deduped).toHaveLength(2);
    expect(report.duplicatesFound).toBe(0);
  });

  it('should handle empty array', () => {
    const { leads: deduped, report } = deduplicateLeads([]);
    expect(deduped).toHaveLength(0);
    expect(report.totalBefore).toBe(0);
    expect(report.duplicatesFound).toBe(0);
    expect(report.totalAfter).toBe(0);
  });

  it('should handle accented name duplicates', () => {
    const leads = [
      createTestLead({ name: 'José Silva' }),
      createTestLead({ name: 'Jose Silva' }),
    ];

    const { leads: deduped } = deduplicateLeads(leads);
    expect(deduped).toHaveLength(1);
  });

  it('should handle case-insensitive duplicates', () => {
    const leads = [
      createTestLead({ name: 'MARIA SILVA' }),
      createTestLead({ name: 'maria silva' }),
    ];

    const { leads: deduped } = deduplicateLeads(leads);
    expect(deduped).toHaveLength(1);
  });

  it('should not mutate original array', () => {
    const leads = [
      createTestLead({ name: 'Maria Silva', source: 'instagram' }),
      createTestLead({ name: 'Maria Silva', source: 'linkedin' }),
    ];

    deduplicateLeads(leads);
    expect(leads).toHaveLength(2);
  });
});
