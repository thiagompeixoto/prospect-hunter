import { put, list } from '@vercel/blob';
import type { Lead } from '@/types/lead';
import type { IStorage, LeadsFile } from './interface';

const BLOB_PATH = 'leads/leads.json';

export class BlobStorage implements IStorage {
  async loadLeads(): Promise<Lead[]> {
    try {
      const { blobs } = await list({ prefix: BLOB_PATH });
      if (blobs.length === 0) return [];

      const response = await fetch(blobs[0].url);
      const data: LeadsFile = await response.json();
      return data.leads;
    } catch {
      return [];
    }
  }

  async saveLeads(leads: Lead[]): Promise<void> {
    const data: LeadsFile = {
      version: '1.0',
      updatedAt: new Date().toISOString(),
      leads,
    };

    await put(BLOB_PATH, JSON.stringify(data, null, 2), {
      access: 'public',
      addRandomSuffix: false,
      contentType: 'application/json',
    });
  }

  async appendLeads(
    newLeads: Lead[]
  ): Promise<{ added: number; duplicates: number }> {
    const existing = await this.loadLeads();
    const existingUrls = new Set(existing.map((l) => l.profileUrl));

    const toAdd = newLeads.filter((l) => !existingUrls.has(l.profileUrl));
    const duplicates = newLeads.length - toAdd.length;

    await this.saveLeads([...existing, ...toAdd]);

    return { added: toAdd.length, duplicates };
  }
}
