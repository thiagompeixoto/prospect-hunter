import type { Lead, LeadStatus } from '@/types/lead';
import { loadLeads, saveLeads } from './storage';

export const STATUS_ORDER: LeadStatus[] = [
  'new',
  'message_generated',
  'contacted',
  'replied',
  'converted',
];

export function isValidTransition(from: LeadStatus, to: LeadStatus): boolean {
  if (to === 'archived') return true;
  if (from === 'archived') return false;
  const fromIndex = STATUS_ORDER.indexOf(from);
  const toIndex = STATUS_ORDER.indexOf(to);
  return toIndex > fromIndex;
}

export function transitionStatus(lead: Lead, newStatus: LeadStatus): Lead {
  if (!isValidTransition(lead.status, newStatus)) {
    throw new Error(
      `Invalid status transition: ${lead.status} → ${newStatus}`
    );
  }

  return {
    ...lead,
    status: newStatus,
    statusHistory: [
      ...lead.statusHistory,
      {
        from: lead.status,
        to: newStatus,
        at: new Date().toISOString(),
      },
    ],
  };
}

export async function updateLeadStatus(
  id: string,
  newStatus: LeadStatus
): Promise<Lead> {
  const leads = await loadLeads();
  const index = leads.findIndex((l) => l.id === id);

  if (index === -1) {
    throw new Error(`Lead not found: ${id}`);
  }

  const updated = transitionStatus(leads[index], newStatus);
  leads[index] = updated;
  await saveLeads(leads);
  return updated;
}

export async function getLeadsByStatus(status: LeadStatus): Promise<Lead[]> {
  const leads = await loadLeads();
  return leads.filter((l) => l.status === status);
}

export interface StatusSummary {
  counts: Record<LeadStatus, number>;
  conversions: {
    new_to_message_generated: number;
    message_generated_to_contacted: number;
    contacted_to_replied: number;
    replied_to_converted: number;
  };
  total: number;
}

export function getStatusSummary(leads: Lead[]): StatusSummary {
  const counts: Record<LeadStatus, number> = {
    new: 0,
    message_generated: 0,
    contacted: 0,
    replied: 0,
    converted: 0,
    archived: 0,
  };

  for (const lead of leads) {
    counts[lead.status]++;
  }

  const safeDiv = (a: number, b: number) => (b === 0 ? 0 : (a / b) * 100);

  return {
    counts,
    conversions: {
      new_to_message_generated: safeDiv(counts.message_generated, counts.new),
      message_generated_to_contacted: safeDiv(
        counts.contacted,
        counts.message_generated
      ),
      contacted_to_replied: safeDiv(counts.replied, counts.contacted),
      replied_to_converted: safeDiv(counts.converted, counts.replied),
    },
    total: leads.length,
  };
}
