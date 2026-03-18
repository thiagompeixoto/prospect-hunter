import type { Lead, LeadStatus } from './lead';

export interface LeadsResponse {
  leads: Lead[];
  total: number;
}

export interface LeadSummary {
  total: number;
  byStatus: Record<LeadStatus, number>;
  bySource: Record<string, number>;
}

export interface ScrapeRequest {
  sources: ('instagram' | 'linkedin')[];
  config?: Record<string, unknown>;
}

export interface ScrapeResponse {
  runIds: Record<string, string>;
}

export interface ScrapeStatusResponse {
  status: 'running' | 'succeeded' | 'failed';
  error?: string;
  report?: {
    source: string;
    total: number;
    new: number;
    duplicates: number;
  }[];
}

export interface GenerateMessageRequest {
  leadId: string;
  channel: 'instagram_dm' | 'linkedin_inmail';
}

export interface PatchLeadRequest {
  status?: LeadStatus;
  generatedMessage?: string;
  messageChannel?: 'instagram_dm' | 'linkedin_inmail';
}
