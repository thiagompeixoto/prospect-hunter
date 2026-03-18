import type { Lead } from '@/types/lead';

export interface LeadsFile {
  version: string;
  updatedAt: string;
  leads: Lead[];
}

export interface IStorage {
  loadLeads(): Promise<Lead[]>;
  saveLeads(leads: Lead[]): Promise<void>;
  appendLeads(newLeads: Lead[]): Promise<{ added: number; duplicates: number }>;
}
