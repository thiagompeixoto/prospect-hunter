import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Lead } from '@/types/lead';

const mockGenerateContent = vi.fn();

vi.mock('@google/generative-ai', () => ({
  GoogleGenerativeAI: class {
    getGenerativeModel() {
      return { generateContent: mockGenerateContent };
    }
  },
}));

function createTestLead(overrides: Partial<Lead> = {}): Lead {
  return {
    id: crypto.randomUUID(),
    name: 'Maria Silva',
    source: 'instagram',
    profileUrl: 'https://instagram.com/mariasilva',
    bio: 'CEO at Agência MK',
    company: 'Agência MK',
    role: 'CEO',
    sector: 'Marketing',
    status: 'new',
    statusHistory: [],
    collectedAt: new Date().toISOString(),
    ...overrides,
  };
}

describe('generateMessagesForLeads', () => {
  beforeEach(() => {
    vi.stubEnv('GEMINI_API_KEY', 'test-key');
    mockGenerateContent.mockReset();
  });

  it('should generate messages for multiple leads', async () => {
    mockGenerateContent.mockResolvedValue({
      response: { text: () => 'Hello!' },
    });

    const { generateMessagesForLeads } = await import('@/lib/ai/gemini');
    const leads = [
      createTestLead({ name: 'Lead 1' }),
      createTestLead({ name: 'Lead 2' }),
    ];

    const results = await generateMessagesForLeads(leads, 'instagram_dm', {
      delayMs: 0,
    });

    expect(results).toHaveLength(2);
    expect(results[0].generatedMessage).toBe('Hello!');
    expect(results[1].generatedMessage).toBe('Hello!');
    expect(mockGenerateContent).toHaveBeenCalledTimes(2);
  });

  it('should update status to message_generated', async () => {
    mockGenerateContent.mockResolvedValue({
      response: { text: () => 'Hi there!' },
    });

    const { generateMessagesForLeads } = await import('@/lib/ai/gemini');
    const leads = [createTestLead()];

    const results = await generateMessagesForLeads(leads, 'instagram_dm', {
      delayMs: 0,
    });

    expect(results[0].status).toBe('message_generated');
    expect(results[0].messageChannel).toBe('instagram_dm');
    expect(results[0].messageGeneratedAt).toBeDefined();
    expect(results[0].statusHistory).toHaveLength(1);
    expect(results[0].statusHistory[0].from).toBe('new');
    expect(results[0].statusHistory[0].to).toBe('message_generated');
  });

  it('should skip leads with existing message', async () => {
    mockGenerateContent.mockResolvedValue({
      response: { text: () => 'New message' },
    });

    const { generateMessagesForLeads } = await import('@/lib/ai/gemini');
    const leads = [
      createTestLead({ generatedMessage: 'Existing message' }),
      createTestLead({ name: 'Lead 2' }),
    ];

    const results = await generateMessagesForLeads(leads, 'instagram_dm', {
      delayMs: 0,
    });

    expect(results[0].generatedMessage).toBe('Existing message');
    expect(results[1].generatedMessage).toBe('New message');
    expect(mockGenerateContent).toHaveBeenCalledTimes(1);
  });

  it('should regenerate when force is true', async () => {
    mockGenerateContent.mockResolvedValue({
      response: { text: () => 'Regenerated message' },
    });

    const { generateMessagesForLeads } = await import('@/lib/ai/gemini');
    const leads = [createTestLead({ generatedMessage: 'Old message' })];

    const results = await generateMessagesForLeads(leads, 'instagram_dm', {
      force: true,
      delayMs: 0,
    });

    expect(results[0].generatedMessage).toBe('Regenerated message');
    expect(mockGenerateContent).toHaveBeenCalledTimes(1);
  });

  it('should apply rate limiting delay between calls', async () => {
    mockGenerateContent.mockResolvedValue({
      response: { text: () => 'Hello!' },
    });

    const { generateMessagesForLeads } = await import('@/lib/ai/gemini');
    const leads = [
      createTestLead({ name: 'Lead 1' }),
      createTestLead({ name: 'Lead 2' }),
    ];

    const start = Date.now();
    await generateMessagesForLeads(leads, 'instagram_dm', { delayMs: 50 });
    const elapsed = Date.now() - start;

    // Should have at least 50ms delay between calls (only 1 delay for 2 leads)
    expect(elapsed).toBeGreaterThanOrEqual(40); // small margin
  });

  it('should handle empty leads array', async () => {
    const { generateMessagesForLeads } = await import('@/lib/ai/gemini');
    const results = await generateMessagesForLeads([], 'instagram_dm', {
      delayMs: 0,
    });

    expect(results).toHaveLength(0);
    expect(mockGenerateContent).not.toHaveBeenCalled();
  });
});
