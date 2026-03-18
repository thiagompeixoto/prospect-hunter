import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GeminiError } from '@/lib/ai/gemini';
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

describe('generateMessage', () => {
  beforeEach(() => {
    vi.stubEnv('GEMINI_API_KEY', 'test-key');
    mockGenerateContent.mockReset();
  });

  it('should generate a message for Instagram DM', async () => {
    mockGenerateContent.mockResolvedValueOnce({
      response: { text: () => 'Oi Maria! Vi que você manda muito no marketing.' },
    });

    const { generateMessage } = await import('@/lib/ai/gemini');
    const lead = createTestLead();
    const result = await generateMessage(lead, 'instagram_dm');

    expect(result).toBe('Oi Maria! Vi que você manda muito no marketing.');
    expect(mockGenerateContent).toHaveBeenCalledOnce();
  });

  it('should generate a message for LinkedIn InMail', async () => {
    mockGenerateContent.mockResolvedValueOnce({
      response: { text: () => 'Prezada Maria, como CEO da Agência MK...' },
    });

    const { generateMessage } = await import('@/lib/ai/gemini');
    const lead = createTestLead();
    const result = await generateMessage(lead, 'linkedin_inmail');

    expect(result).toContain('Maria');
  });

  it('should throw GeminiError for invalid channel', async () => {
    const { generateMessage } = await import('@/lib/ai/gemini');
    const lead = createTestLead();
    await expect(
      generateMessage(lead, 'whatsapp' as 'instagram_dm')
    ).rejects.toThrow(GeminiError);
  });

  it('should truncate message exceeding maxChars', async () => {
    const longMessage = 'A'.repeat(500);
    mockGenerateContent.mockResolvedValueOnce({
      response: { text: () => longMessage },
    });

    const { generateMessage } = await import('@/lib/ai/gemini');
    const lead = createTestLead();
    const result = await generateMessage(lead, 'instagram_dm');

    expect(result.length).toBeLessThanOrEqual(300);
  });

  it('should throw GeminiError on API key invalid', async () => {
    mockGenerateContent.mockRejectedValueOnce(new Error('API_KEY_INVALID'));

    const { generateMessage } = await import('@/lib/ai/gemini');
    const lead = createTestLead();
    await expect(generateMessage(lead, 'instagram_dm')).rejects.toThrow(
      'Invalid GEMINI_API_KEY'
    );
  });

  it('should throw GeminiError on quota exceeded', async () => {
    mockGenerateContent.mockRejectedValueOnce(new Error('QUOTA exceeded'));

    const { generateMessage } = await import('@/lib/ai/gemini');
    const lead = createTestLead();
    await expect(generateMessage(lead, 'instagram_dm')).rejects.toThrow(
      'quota exceeded'
    );
  });
});

describe('generateMessagesForLeads', () => {
  beforeEach(() => {
    vi.stubEnv('GEMINI_API_KEY', 'test-key');
    mockGenerateContent.mockReset();
  });

  it('should skip leads that already have a generated message', async () => {
    mockGenerateContent.mockResolvedValue({
      response: { text: () => 'Nova mensagem gerada' },
    });

    const { generateMessagesForLeads } = await import('@/lib/ai/gemini');

    const leadWithMessage = createTestLead({
      generatedMessage: 'Mensagem existente',
      messageChannel: 'instagram_dm',
      messageGeneratedAt: new Date().toISOString(),
      status: 'message_generated',
    });
    const leadWithoutMessage = createTestLead({ name: 'João Santos' });

    const results = await generateMessagesForLeads(
      [leadWithMessage, leadWithoutMessage],
      'instagram_dm',
      { delayMs: 0 }
    );

    expect(results).toHaveLength(2);
    expect(results[0].generatedMessage).toBe('Mensagem existente');
    expect(results[1].generatedMessage).toBe('Nova mensagem gerada');
    expect(results[1].status).toBe('message_generated');
    expect(results[1].messageChannel).toBe('instagram_dm');
    expect(results[1].messageGeneratedAt).toBeDefined();
    expect(results[1].statusHistory).toHaveLength(1);
    expect(mockGenerateContent).toHaveBeenCalledOnce();
  });

  it('should regenerate messages when force is true', async () => {
    mockGenerateContent.mockResolvedValue({
      response: { text: () => 'Mensagem regenerada' },
    });

    const { generateMessagesForLeads } = await import('@/lib/ai/gemini');

    const leadWithMessage = createTestLead({
      generatedMessage: 'Mensagem antiga',
      messageChannel: 'instagram_dm',
      messageGeneratedAt: '2026-01-01T00:00:00.000Z',
      status: 'message_generated',
      statusHistory: [
        { from: 'new', to: 'message_generated', at: '2026-01-01T00:00:00.000Z' },
      ],
    });

    const results = await generateMessagesForLeads(
      [leadWithMessage],
      'instagram_dm',
      { force: true, delayMs: 0 }
    );

    expect(results).toHaveLength(1);
    expect(results[0].generatedMessage).toBe('Mensagem regenerada');
    expect(results[0].statusHistory).toHaveLength(2);
    expect(mockGenerateContent).toHaveBeenCalledOnce();
  });
});
