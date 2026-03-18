import { describe, it, expect } from 'vitest';
import type { Lead, LeadStatus } from '@/types/lead';
import {
  isValidTransition,
  transitionStatus,
  getStatusSummary,
  STATUS_ORDER,
} from '@/lib/leads/status';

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

describe('isValidTransition', () => {
  it('should allow new → message_generated', () => {
    expect(isValidTransition('new', 'message_generated')).toBe(true);
  });

  it('should allow new → contacted (skip forward)', () => {
    expect(isValidTransition('new', 'contacted')).toBe(true);
  });

  it('should allow message_generated → contacted', () => {
    expect(isValidTransition('message_generated', 'contacted')).toBe(true);
  });

  it('should allow contacted → replied', () => {
    expect(isValidTransition('contacted', 'replied')).toBe(true);
  });

  it('should allow replied → converted', () => {
    expect(isValidTransition('replied', 'converted')).toBe(true);
  });

  it('should reject contacted → new (backward)', () => {
    expect(isValidTransition('contacted', 'new')).toBe(false);
  });

  it('should reject message_generated → new (backward)', () => {
    expect(isValidTransition('message_generated', 'new')).toBe(false);
  });

  it('should allow any status → archived', () => {
    for (const status of STATUS_ORDER) {
      expect(isValidTransition(status, 'archived')).toBe(true);
    }
  });

  it('should reject archived → any non-archived status', () => {
    for (const status of STATUS_ORDER) {
      expect(isValidTransition('archived', status)).toBe(false);
    }
  });

  it('should reject same status transition', () => {
    expect(isValidTransition('new', 'new')).toBe(false);
    expect(isValidTransition('contacted', 'contacted')).toBe(false);
  });
});

describe('transitionStatus', () => {
  it('should transition and update statusHistory', () => {
    const lead = createTestLead({ status: 'new' });
    const updated = transitionStatus(lead, 'message_generated');

    expect(updated.status).toBe('message_generated');
    expect(updated.statusHistory).toHaveLength(1);
    expect(updated.statusHistory[0].from).toBe('new');
    expect(updated.statusHistory[0].to).toBe('message_generated');
    expect(updated.statusHistory[0].at).toBeDefined();
  });

  it('should throw on invalid transition', () => {
    const lead = createTestLead({ status: 'new' });
    expect(() => transitionStatus(lead, 'replied')).not.toThrow();

    const lead2 = createTestLead({ status: 'contacted' });
    expect(() => transitionStatus(lead2, 'new')).toThrow(
      'Invalid status transition'
    );
  });

  it('should preserve existing statusHistory entries', () => {
    const lead = createTestLead({
      status: 'message_generated',
      statusHistory: [
        { from: 'new', to: 'message_generated', at: '2026-01-01T00:00:00.000Z' },
      ],
    });

    const updated = transitionStatus(lead, 'contacted');
    expect(updated.statusHistory).toHaveLength(2);
    expect(updated.statusHistory[0].from).toBe('new');
    expect(updated.statusHistory[1].from).toBe('message_generated');
    expect(updated.statusHistory[1].to).toBe('contacted');
  });

  it('should not mutate the original lead', () => {
    const lead = createTestLead({ status: 'new' });
    const updated = transitionStatus(lead, 'message_generated');

    expect(lead.status).toBe('new');
    expect(lead.statusHistory).toHaveLength(0);
    expect(updated.status).toBe('message_generated');
  });
});

describe('getStatusSummary', () => {
  it('should count leads by status', () => {
    const leads = [
      createTestLead({ status: 'new' }),
      createTestLead({ status: 'new' }),
      createTestLead({ status: 'message_generated' }),
      createTestLead({ status: 'contacted' }),
      createTestLead({ status: 'replied' }),
      createTestLead({ status: 'converted' }),
      createTestLead({ status: 'archived' }),
    ];

    const summary = getStatusSummary(leads);

    expect(summary.counts.new).toBe(2);
    expect(summary.counts.message_generated).toBe(1);
    expect(summary.counts.contacted).toBe(1);
    expect(summary.counts.replied).toBe(1);
    expect(summary.counts.converted).toBe(1);
    expect(summary.counts.archived).toBe(1);
    expect(summary.total).toBe(7);
  });

  it('should calculate conversion rates', () => {
    const leads = [
      createTestLead({ status: 'new' }),
      createTestLead({ status: 'new' }),
      createTestLead({ status: 'new' }),
      createTestLead({ status: 'new' }),
      createTestLead({ status: 'message_generated' }),
      createTestLead({ status: 'message_generated' }),
      createTestLead({ status: 'contacted' }),
      createTestLead({ status: 'replied' }),
      createTestLead({ status: 'converted' }),
    ];

    const summary = getStatusSummary(leads);

    // 2 message_generated / 4 new = 50%
    expect(summary.conversions.new_to_message_generated).toBe(50);
    // 1 contacted / 2 message_generated = 50%
    expect(summary.conversions.message_generated_to_contacted).toBe(50);
    // 1 replied / 1 contacted = 100%
    expect(summary.conversions.contacted_to_replied).toBe(100);
    // 1 converted / 1 replied = 100%
    expect(summary.conversions.replied_to_converted).toBe(100);
  });

  it('should handle empty leads array', () => {
    const summary = getStatusSummary([]);

    expect(summary.total).toBe(0);
    expect(summary.counts.new).toBe(0);
    expect(summary.conversions.new_to_message_generated).toBe(0);
  });

  it('should handle summary with 10 leads', () => {
    const statuses: LeadStatus[] = [
      'new', 'new', 'new',
      'message_generated', 'message_generated',
      'contacted', 'contacted',
      'replied',
      'converted',
      'archived',
    ];

    const leads = statuses.map((status) => createTestLead({ status }));
    const summary = getStatusSummary(leads);

    expect(summary.total).toBe(10);
    expect(summary.counts.new).toBe(3);
    expect(summary.counts.message_generated).toBe(2);
    expect(summary.counts.contacted).toBe(2);
    expect(summary.counts.replied).toBe(1);
    expect(summary.counts.converted).toBe(1);
    expect(summary.counts.archived).toBe(1);
  });
});
