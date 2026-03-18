import { readFile, writeFile, mkdir } from 'fs/promises';
import path from 'path';
import type { Lead } from '@/types/lead';
import type { IStorage, LeadsFile } from './interface';

const DATA_DIR = path.join(process.cwd(), 'data');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');

export class LocalStorage implements IStorage {
  async loadLeads(): Promise<Lead[]> {
    try {
      const content = await readFile(LEADS_FILE, 'utf-8');
      const data: LeadsFile = JSON.parse(content);
      return data.leads;
    } catch {
      return [];
    }
  }

  async saveLeads(leads: Lead[]): Promise<void> {
    await mkdir(DATA_DIR, { recursive: true });
    const data: LeadsFile = {
      version: '1.0',
      updatedAt: new Date().toISOString(),
      leads,
    };
    await writeFile(LEADS_FILE, JSON.stringify(data, null, 2), 'utf-8');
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
