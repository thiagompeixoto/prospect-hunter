import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { readFile, rm, mkdir } from 'fs/promises';
import path from 'path';
import { LocalStorage } from '@/lib/storage/local-storage';
import { LeadSchema } from '@/types/lead';
import type { Lead } from '@/types/lead';

function createTestLead(overrides: Partial<Lead> = {}): Lead {
  return LeadSchema.parse({
    id: crypto.randomUUID(),
    name: 'Maria Silva',
    source: 'instagram',
    profileUrl: 'https://instagram.com/mariasilva',
    status: 'new',
    collectedAt: new Date().toISOString(),
    ...overrides,
  });
}

describe('LocalStorage', () => {
  const testDataDir = path.join(process.cwd(), 'data');
  const testFile = path.join(testDataDir, 'leads.json');
  let storage: LocalStorage;

  beforeEach(async () => {
    storage = new LocalStorage();
    await mkdir(testDataDir, { recursive: true });
    await rm(testFile, { force: true });
  });

  afterEach(async () => {
    await rm(testFile, { force: true });
  });

  it('should return empty array when file does not exist', async () => {
    const leads = await storage.loadLeads();
    expect(leads).toEqual([]);
  });

  it('should save and load leads', async () => {
    const lead = createTestLead();
    await storage.saveLeads([lead]);

    const loaded = await storage.loadLeads();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].name).toBe('Maria Silva');
    expect(loaded[0].profileUrl).toBe('https://instagram.com/mariasilva');
  });

  it('should save leads with correct JSON format', async () => {
    const lead = createTestLead();
    await storage.saveLeads([lead]);

    const content = JSON.parse(await readFile(testFile, 'utf-8'));
    expect(content.version).toBe('1.0');
    expect(content.updatedAt).toBeDefined();
    expect(content.leads).toHaveLength(1);
  });

  it('should append leads without duplicates', async () => {
    const lead1 = createTestLead({
      name: 'Lead 1',
      profileUrl: 'https://instagram.com/lead1',
    });
    const lead2 = createTestLead({
      name: 'Lead 2',
      profileUrl: 'https://instagram.com/lead2',
    });
    await storage.saveLeads([lead1]);

    const duplicate = createTestLead({
      name: 'Lead 1 Duplicate',
      profileUrl: 'https://instagram.com/lead1',
    });
    const result = await storage.appendLeads([lead2, duplicate]);

    expect(result.added).toBe(1);
    expect(result.duplicates).toBe(1);

    const loaded = await storage.loadLeads();
    expect(loaded).toHaveLength(2);
    expect(loaded[0].name).toBe('Lead 1');
    expect(loaded[1].name).toBe('Lead 2');
  });

  it('should append to empty storage', async () => {
    const lead = createTestLead();
    const result = await storage.appendLeads([lead]);

    expect(result.added).toBe(1);
    expect(result.duplicates).toBe(0);

    const loaded = await storage.loadLeads();
    expect(loaded).toHaveLength(1);
  });
});

describe('LeadSchema validation', () => {
  it('should reject lead without required fields', () => {
    expect(() => LeadSchema.parse({})).toThrow();
  });

  it('should reject invalid source', () => {
    expect(() =>
      LeadSchema.parse({
        id: crypto.randomUUID(),
        name: 'Test',
        source: 'twitter',
        profileUrl: 'https://twitter.com/test',
        collectedAt: new Date().toISOString(),
      })
    ).toThrow();
  });

  it('should reject invalid email', () => {
    expect(() =>
      LeadSchema.parse({
        id: crypto.randomUUID(),
        name: 'Test',
        source: 'instagram',
        profileUrl: 'https://instagram.com/test',
        collectedAt: new Date().toISOString(),
        email: 'not-an-email',
      })
    ).toThrow();
  });

  it('should set default status to new', () => {
    const lead = LeadSchema.parse({
      id: crypto.randomUUID(),
      name: 'Test',
      source: 'instagram',
      profileUrl: 'https://instagram.com/test',
      collectedAt: new Date().toISOString(),
    });
    expect(lead.status).toBe('new');
  });

  it('should set default statusHistory to empty array', () => {
    const lead = LeadSchema.parse({
      id: crypto.randomUUID(),
      name: 'Test',
      source: 'instagram',
      profileUrl: 'https://instagram.com/test',
      collectedAt: new Date().toISOString(),
    });
    expect(lead.statusHistory).toEqual([]);
  });

  it('should accept valid lead with all optional fields', () => {
    const lead = LeadSchema.parse({
      id: crypto.randomUUID(),
      name: 'Maria Silva',
      source: 'instagram',
      sources: ['instagram', 'linkedin'],
      profileUrl: 'https://instagram.com/mariasilva',
      profileUrls: {
        instagram: 'https://instagram.com/mariasilva',
        linkedin: 'https://linkedin.com/in/mariasilva',
      },
      bio: 'CEO at Agência MK',
      company: 'Agência MK',
      role: 'CEO',
      sector: 'Marketing',
      location: 'São Paulo, SP',
      followers: 12500,
      email: 'maria@agenciamk.com',
      status: 'new',
      statusHistory: [],
      generatedMessage: 'Oi Maria!',
      messageChannel: 'instagram_dm',
      messageGeneratedAt: new Date().toISOString(),
      collectedAt: new Date().toISOString(),
      metadata: { raw: true },
    });
    expect(lead.name).toBe('Maria Silva');
    expect(lead.sources).toEqual(['instagram', 'linkedin']);
  });
});
